function actionGame(game, root, ctx, done) {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 360;
  c.className = "arcade-playfield";
  c.setAttribute("aria-label", game + " playfield");
  root.dataset.actionGame = game;
  root.append(c);
  const g = c.getContext("2d");
  const controls = document.createElement("div");
  controls.className = "arcade-controls";
  root.append(controls);
  let active = true,
    raf,
    last = 0,
    elapsed = 0,
    score = 0,
    shots = 0,
    ball = null,
    obstacles = [],
    spawn = 0;
  const fight = game === "The Doll vs The Don",
    runner = game === "Love Rush";
  const me = { x: 150, hp: 100, jump: 0, attack: 0, block: 0, lane: 1 },
    rival = { x: 490, hp: 100, jump: 0, attack: 0, block: 0 };
  const mine = ctx.name() === "Sofia";
  const keys = new Set();
  let aim = 0;
  let shooterX = 274;
  let runnerLane = 1, heartStreak = 0;
  const penaltyInput = [];
  let timingTrack, timingNeedle, timingStatus;
  let timingStart = 0;
  const shotTiming = () => ((elapsed - timingStart) % 1.55) / 1.55;
  const ease = t => t * t * (3 - 2 * t);
  const mix = (from, to, t) => from + (to - from) * t;
  let kickMessage = "Aim and shoot";
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function button(label, fn, hold) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    controls.append(b);
    if (hold) {
      b.onpointerdown = (e) => {
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        keys.add(hold);
      };
      b.onpointerup =
        b.onpointercancel =
        b.onlostpointercapture =
          () => keys.delete(hold);
    } else b.onclick = fn;
    return b;
  }
  function attack(d) {
    if (me.attack > 0) return;
    me.attack = 0.35;
    if (Math.abs(me.x - rival.x) < 105) rival.hp = Math.max(0, rival.hp - d);
  }
  if (fight) {
    button("Left", null, "left");
    button("Right", null, "right");
    button("Jump", () => {
      if (!me.jump) me.jump = 0.8;
    });
    button("Punch", () => attack(12));
    button("Kick", () => attack(18));
    button("Block", () => (me.block = 0.7));
  } else if (runner) {
    button("Lane left", () => (me.lane = clamp(me.lane - 1, 0, 2)));
    button("Lane right", () => (me.lane = clamp(me.lane + 1, 0, 2)));
    button("Jump", () => {
      if (!me.jump) me.jump = 0.75;
    });
  } else {
    for (const [label, direction] of [["Left", -1], ["Center", 0], ["Right", 1]]) {
      const control = button(label, () => {
        aim = direction;
        kickMessage = "Ready to shoot";
        timingStart = elapsed;
        penaltyInput.slice(0, 3).forEach((item, index) =>
          item.setAttribute("aria-pressed", String(index === aim + 1)));
      });
      control.setAttribute("aria-label", "Aim " + label.toLowerCase());
      control.setAttribute("aria-pressed", String(direction === aim));
      penaltyInput.push(control);
    }
    timingTrack = document.createElement("div");
    timingTrack.className = "penalty-timing";
    timingTrack.setAttribute("aria-hidden", "true");
    timingNeedle = document.createElement("span");
    timingTrack.append(timingNeedle);
    controls.append(timingTrack);
    timingStatus = document.createElement("p");
    timingStatus.className = "penalty-timing-status";
    timingStatus.setAttribute("aria-live", "polite");
    timingStatus.textContent = "Shoot when the marker reaches the green zone.";
    controls.append(timingStatus);
    penaltyInput.push(button("Shoot", () => {
      if (ball || shots >= 5) return;
      const keeper = Math.floor(Math.random() * 3) - 1;
      const timing = shotTiming();
      const quality = timing < .39 ? "Early" : timing <= .61 ? "Clean strike" : "Late";
      const wide = quality === "Late";
      ball = { age: 0, aim, keeper, quality, wide, saved: !wide && aim === keeper, startX: shooterX, counted: false };
      timingStatus.textContent = quality;
      penaltyInput.forEach(control => { control.disabled = true; });
    }));
  }
  function line(x, y, X, Y, w, col) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(X, Y);
    g.stroke();
  }
  function ellipse(x, y, rx, ry, col) {
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, 7);
    g.fill();
  }
  function rect(x, y, w, h, col) {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
  }
  function text(t, x, y, size = 16, col = "#fff") {
    g.fillStyle = col;
    g.font = "bold " + size + "px system-ui";
    g.textAlign = "center";
    g.fillText(t, x, y);
  }
  const spriteImages = Object.fromEntries(
    ["sofia", "ismail"].map((name) => [
      name,
      Array.from({ length: 4 }, (_, frame) => {
        const image = new Image();
        const file = `${name}-0-${frame}.webp`;
        image.src = ctx.artURL(file, "world/assets/" + file);
        return image;
      }),
    ]),
  );
  const venue = new Image();
  venue.src = fight ? "world/assets/fight-stage.webp" : "beach.webp";
  function person(p, female, face, walking = false, feet = 280, height = 128) {
    const name = female ? "sofia" : "ismail";
    const frame = walking ? [1, 2, 3, 2][Math.floor(elapsed * 9) % 4] : 0;
    const image = spriteImages[name][fight && p.attack ? 1 : frame];
    if (!image.complete || !image.naturalWidth) return;
    const jump = p.jump ? Math.sin((p.jump / 0.8) * Math.PI) * 65 : 0;
    const w = (image.naturalWidth / image.naturalHeight) * height;
    ellipse(p.x, feet + 2, w * (p.tilt ? .35 : .22), 5, "#0007");
    g.save();
    g.translate(p.x + (p.attack ? face * 22 : 0), feet - jump - (p.lift ?? 0));
    g.rotate(p.tilt ?? 0);
    g.scale(face, 1);
    if (p.kick) {
      const cut = Math.floor(image.naturalHeight * .66);
      const top = height * cut / image.naturalHeight;
      g.drawImage(image, 0, 0, image.naturalWidth, cut, -w / 2, -height, w, top);
      g.save();
      g.translate(0, -height + top);
      g.rotate(-p.kick);
      g.drawImage(image, 0, cut, image.naturalWidth, image.naturalHeight - cut, -w / 2, 0, w, height - top);
      g.restore();
    } else g.drawImage(image, -w / 2, -height, w, height);
    if (p.block) {
      g.strokeStyle = "#ffd6ff";
      g.lineWidth = 3;
      g.beginPath();
      g.arc(0, -height * 0.53, w * 0.42, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  }
  function paintStadium() {
    const sky = g.createLinearGradient(0, 0, 0, 200);
    sky.addColorStop(0, "#121a35");
    sky.addColorStop(.62, "#475375");
    sky.addColorStop(1, "#ba7d74");
    rect(0, 0, 640, 360, sky);
    let seed = 27;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const crowd = ["#8e8aa1", "#dbc6b6", "#b65768", "#465271", "#bbb4bd"];
    for (let row = 0; row < 11; row++) {
      const y = 74 + row * 10;
      rect(0, y, 640, 9, row % 2 ? "#313952" : "#3b425b");
      for (let x = 3; x < 640; x += 6) {
        const jitter = random();
        ellipse(x + jitter * 5, y + 4 + random() * 4, 1.8 + jitter, 2.1, crowd[Math.floor(random() * crowd.length)]);
      }
    }
    for (const x of [62, 580]) {
      line(x, 135, x, 45, 3, "#828dab");
      const glow = g.createRadialGradient(x, 44, 2, x, 44, 78);
      glow.addColorStop(0, "#fff1e0b9");
      glow.addColorStop(1, "#ffd9be00");
      ellipse(x, 44, 78, 78, glow);
      for (let i = -2; i <= 2; i++) rect(x + i * 6 - 2, 40, 4, 7, "#fff1e0");
    }
    const grass = g.createLinearGradient(0, 180, 0, 360);
    grass.addColorStop(0, "#38684f");
    grass.addColorStop(1, "#14352f");
    rect(0, 183, 640, 177, grass);
    for (let i = 0; i < 9; i++) {
      const y = 184 + (i / 9) ** 1.6 * 176;
      const to = 184 + ((i + 1) / 9) ** 1.6 * 176;
      if (i % 2) rect(0, y, 640, to - y, "#b0ffd213");
    }
    for (let i = 0; i < 3600; i++) {
      const y = 185 + random() * 175;
      rect(random() * 640, y, 1 + (y - 185) / 55, .6, i % 2 ? "#9bcda62a" : "#142e2780");
    }
    line(150, 201, 490, 201, 2, "#d9e7d0");
    line(150, 201, 72, 279, 2, "#d9e7d0");
    line(490, 201, 568, 279, 2, "#d9e7d0");
    line(72, 279, 568, 279, 2, "#d9e7d0");
  }
  let stadium;
  function drawStadium() {
    if (!stadium) {
      paintStadium();
      stadium = document.createElement("canvas");
      stadium.width = c.width;
      stadium.height = c.height;
      stadium.getContext("2d").drawImage(c, 0, 0);
    }
    g.drawImage(stadium, 0, 0);
  }
  function scorePanel(label, x, y, width, accent) {
    g.beginPath();
    g.roundRect(x, y, width, 32, 9);
    g.fillStyle = "#161325d9";
    g.fill();
    g.strokeStyle = accent + "90";
    g.lineWidth = 1;
    g.stroke();
    text(label, x + width / 2, y + 21, 15, "#fff5ef");
  }
  function drawFootball(x, y, radius) {
    ellipse(x, y + radius * .85, radius * 1.26, radius * .38, "#111c22a0");
    const leather = g.createRadialGradient(x - radius * .4, y - radius * .4, 1, x, y, radius);
    leather.addColorStop(0, "#ffffff");
    leather.addColorStop(1, "#92a7b1");
    ellipse(x, y, radius, radius, leather);
    for (let patch = 0; patch < 4; patch++) {
      const theta = patch * Math.PI / 2 + (ball?.age ?? 0) * 12;
      ellipse(x + Math.cos(theta) * radius * .54, y + Math.sin(theta) * radius * .54, radius * .2, radius * .18, "#34414d");
    }
  }
  function end() {
    active = false;
    cancelAnimationFrame(raf);
    done(score);
  }
  function frame(t) {
    if (!active || !c.isConnected) return;
    let dt = Math.min(0.04, (t - (last || t)) / 1000);
    last = t;
    elapsed += dt;
    me.jump = Math.max(0, me.jump - dt);
    me.attack = Math.max(0, me.attack - dt);
    me.block = Math.max(0, me.block - dt);
    if (fight || runner) {
      const backdrop = g.createLinearGradient(0, 0, 0, 360);
      backdrop.addColorStop(0, "#27213f");
      backdrop.addColorStop(1, "#a95c74");
      rect(0, 0, 640, 360, backdrop);
      if (venue.complete && venue.naturalWidth) {
        const width = Math.min(venue.naturalWidth, venue.naturalHeight * 640 / 360);
        const height = width * 360 / 640;
        g.drawImage(venue, (venue.naturalWidth - width) / 2, (venue.naturalHeight - height) / 2,
          width, height, 0, 0, 640, 360);
      }
      const shade = g.createLinearGradient(0, 0, 0, 360);
      shade.addColorStop(0, "#160c26d0");
      shade.addColorStop(.34, "#17122e10");
      shade.addColorStop(.8, "#10091b18");
      shade.addColorStop(1, "#10091bb5");
      rect(0, 0, 640, 360, shade);
    } else drawStadium();
    if (fight) {
      if (keys.has("left")) me.x -= dt * 190;
      if (keys.has("right")) me.x += dt * 190;
      me.x = clamp(me.x, 30, 610);
      rival.x +=
        Math.sign(me.x - rival.x) *
        dt *
        (Math.abs(me.x - rival.x) > 65 ? 90 : 0);
      if (Math.abs(me.x - rival.x) < 90 && Math.random() < dt * 0.8) {
        rival.attack = 0.3;
        me.hp = Math.max(0, me.hp - (me.block ? 2 : 9));
      }
      rival.attack = Math.max(0, rival.attack - dt);
      scorePanel(mine ? "THE DOLL" : "THE DON", 20, 15, 205, "#ef91b1");
      scorePanel(mine ? "THE DON" : "THE DOLL", 415, 15, 205, "#ffd1a0");
      rect(20, 52, 250, 6, "#231725");
      rect(20, 52, (250 * me.hp) / 100, 6, "#f37bb4");
      rect(370, 52, 250, 6, "#38283f");
      rect(620 - (250 * rival.hp) / 100, 52, (250 * rival.hp) / 100, 6, "#f5bd78");

      person(me, mine, Math.sign(rival.x - me.x) || 1, keys.size > 0);
      person(rival, !mine, Math.sign(me.x - rival.x) || -1, true);
      if (!me.hp || !rival.hp) {
        score = rival.hp === 0 ? 100 : 0;
        end();
        return;
      }
    } else if (runner) {
      runnerLane += (me.lane - runnerLane) * (1 - Math.exp(-14 * dt));
      spawn += dt;
      if (spawn > Math.max(0.4, 1.1 - elapsed / 90)) {
        spawn = 0;
        obstacles.push({
          x: 680,
          lane: Math.floor(Math.random() * 3),
          heart: Math.random() < 0.45,
        });
      }
      for (let i = 0; i < 3; i++) {
        const y = 220 + i * 36;
        const path = g.createLinearGradient(0, y, 0, y + 36);
        path.addColorStop(0, i === me.lane ? "#405251ef" : "#263846eb");
        path.addColorStop(1, "#141e2bed");
        rect(0, y, 640, 36, path);
        for (let x = -80; x < 640; x += 80) {
          const stripe = x - ((elapsed * 150) % 80);
          rect(stripe, y + 33, 31, 1, "#ffd0a36f");
        }
      }
      for (const o of obstacles) {
        o.x -= dt * (180 + elapsed * 3);
        if (!o.hit) {
          const y = 246 + o.lane * 36;
          if (o.heart) {
            ellipse(o.x, y - 9, 13, 13, "#5f2a49");
            text("♥", o.x, y - 3, 20, "#ff9fbe");
          } else {
            ellipse(o.x, y, 17, 3, "#0e151ac0");
            g.beginPath();
            g.roundRect(o.x - 14, y - 15, 28, 14, 2);
            g.fillStyle = "#bb804e";
            g.fill();
            line(o.x - 12, y - 13, o.x + 11, y - 13, 2, "#ffd093");
            line(o.x - 7, y - 3, o.x + 8, y - 13, 2, "#6c4b39");
          }
        }
        if (!o.hit && Math.abs(o.x - 110) < 22 && Math.abs(o.lane - runnerLane) < .5) {
          o.hit = true;
          if (o.heart) {
            heartStreak++;
            score += heartStreak % 3 === 0 ? 20 : 10;
          }
          else if (!me.jump) {
            end();
            return;
          }
        }
      }
      if (obstacles.some(o => o.heart && !o.hit && o.x <= 88 && !o.passed)) {
        heartStreak = 0;
        for (const o of obstacles) if (o.x <= 88) o.passed = true;
      }
      obstacles = obstacles.filter((o) => o.x > -30);
      g.save();
      g.translate(0, runnerLane * 36 - 42);
      person({ ...me, x: 110 }, mine, 1, true);
      g.restore();
      scorePanel("HEARTS  " + score, 248, 17, 144, "#ff97bc");
    } else {
      const runUp = .70;
      const shot = ball;
      const impact = shot?.quality === "Early" ? 1.53 : 1.31;
      const reset = impact + .97;
      if (shot) shot.age += dt;
      const age = shot?.age ?? 0;
      const flight = shot ? clamp((age - runUp) / (impact - runUp), 0, 1) : 0;
      const recovery = ease(clamp((age - 1.68) / (reset - 1.68), 0, 1));
      const target = shot?.wide ? 320 + ((shot.aim || 1) * 200) : 320 + (shot?.aim ?? aim) * 105;
      if (!shot) timingNeedle.style.left = (shotTiming() * 100) + "%";

      rect(155, 70, 330, 131, "#171f3a49");
      const ripple = shot && !shot.saved && !shot.wide && age >= impact
        ? Math.sin((age - impact) * 23) * Math.exp(-(age - impact) * 7) * 8 : 0;
      for (let x = 162; x < 485; x += 13) {
        const curve = ripple * Math.max(0, 1 - Math.abs(x - target) / 70);
        line(x, 72, x + curve, 149, 1, "#ddddea6c");
        line(x + curve, 149, x, 201, 1, "#ddddea6c");
      }
      for (let y = 79; y < 201; y += 10)
        line(155, y, 485, y, 1, "#ddddea6c");
      line(153, 202, 153, 68, 6, "#f2ede6");
      line(153, 68, 487, 68, 6, "#f2ede6");
      line(487, 68, 487, 202, 6, "#f2ede6");

      if (!shot) {
        const desired = 274 - aim * 29;
        const shift = Math.abs(desired - shooterX);
        shooterX += (desired - shooterX) * Math.min(1, dt * 8);
        person({ x: shooterX, tilt: shift > 2 ? .08 : 0 }, mine, 1, shift > 2, 303, 128);
        ellipse(target, 152, 19, 19, "#f2d5a933");
        g.strokeStyle = "#ffe3bd";
        g.lineWidth = 1.4;
        g.beginPath();
        g.arc(target, 152, 18, 0, Math.PI * 2);
        g.stroke();
      } else {
        const approach = clamp(age / runUp, 0, 1);
        const retreatX = 274 - aim * 29;
        const x = mix(mix(shot.startX, 304, approach ** 1.38), retreatX, recovery);
        const swing = clamp((age - .53) / .34, 0, 1);
        const kick = Math.sin(swing * Math.PI) * .94;
        person({ x, tilt: .14 * Math.sin(approach * Math.PI) + kick * .23, kick },
          mine, 1, (age < .57 || recovery > 0) && recovery < 1,
          mix(mix(303, 318, approach), 303, recovery), 128);
        shooterX = x;
      }

      const dive = shot ? ease(clamp((age - .81) / .43, 0, 1)) : 0;
      const reach = dive * (1 - recovery);
      person({ x: 320 + (shot?.keeper ?? 0) * 105 * reach,
        tilt: (shot?.keeper ?? 0) * -1.05 * reach,
        lift: Math.sin(dive * Math.PI) * 20 + reach * 9 },
        !mine, -1, false, 201, 76);
      const ballX = mix(320, target, flight) - (shot?.saved ? (target - 320) * recovery : 0);
      const ballY = mix(315, shot?.saved ? 164 : 150, flight)
        - Math.sin(Math.PI * flight) * 27 + (shot?.saved ? recovery * 31 : 0);
      if (recovery < .9) drawFootball(ballX, ballY, 10 - flight * 4);

      if (shot && age >= impact && !shot.counted) {
        shot.counted = true;
        shots++;
        if (!shot.saved && !shot.wide) score++;
        kickMessage = shot.wide ? "Wide!" : shot.saved ? "Saved" : "Goal!";
        timingStatus.textContent = shot.quality + " · " + kickMessage;
      }
      const label = !shot || shot.counted ? kickMessage : age < runUp ? "Run-up" : "Shot on target";
      scorePanel("GOALS  " + score + " / " + shots, 243, 14, 154, "#a6dec3");
      scorePanel(label, 247, 218, 146, "#f1cca2");

      if (shot && age >= reset) {
        if (shots === 5) {
          end();
          return;
        }
        ball = null;
        timingStart = elapsed;
        penaltyInput.forEach(control => { control.disabled = false; });
      }
    }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  return () => {
    active = false;
    cancelAnimationFrame(raf);
  };
}
