function actionGame(game, root, ctx, done) {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 360;
  c.style.cssText = "width:100%;border-radius:16px;touch-action:none";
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
  let kickMessage = "Aim and shoot";
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function button(label, fn, hold) {
    const b = document.createElement("button");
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
    button("Aim left", () => (aim = clamp(aim - 1, -1, 1)));
    button("Aim right", () => (aim = clamp(aim + 1, -1, 1)));
    button("Shoot", () => {
      if (!ball && shots < 5) {
        ball = { t: 0, aim, keeper: Math.floor(Math.random() * 3) - 1 };
      }
    });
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
        image.src = `world/assets/${fight && name === "sofia" ? "sofia-fight" : name + "-0"}-${frame}.webp`;
        return image;
      }),
    ]),
  );
  const venue = new Image();
  venue.src = fight ? "world/assets/fight-stage.webp" : "beach.webp";
  const fighterArt = Object.fromEntries(
    ["sofia", "ismail"].map((name) => {
      const image = new Image();
      image.src = name + "-sprite.webp";
      return [name, image];
    }),
  );

  function person(p, female, face, walking = false, feet = 280, height = 128) {
    const name = female ? "sofia" : "ismail";
    const frame = walking ? [1, 2, 3, 2][Math.floor(elapsed * 9) % 4] : 0;
    const image =
      fight && p.attack && !female
        ? fighterArt[name]
        : spriteImages[name][fight && p.attack ? 1 : frame];
    if (!image.complete || !image.naturalWidth) return;
    const jump = p.jump ? Math.sin((p.jump / 0.8) * Math.PI) * 65 : 0;
    const w = (image.naturalWidth / image.naturalHeight) * height;
    ellipse(p.x, feet + 2, w * 0.22, 5, "#0007");
    g.save();
    g.translate(p.x + (p.attack ? face * 22 : 0), feet - jump);
    g.scale(face, 1);
    g.drawImage(image, -w / 2, -height, w, height);
    if (p.block) {
      g.strokeStyle = "#ffd6ff";
      g.lineWidth = 3;
      g.beginPath();
      g.arc(0, -height * 0.53, w * 0.42, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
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
    let sky = g.createLinearGradient(0, 0, 0, 360);
    sky.addColorStop(0, "#221334");
    sky.addColorStop(1, "#a34b76");
    rect(0, 0, 640, 360, sky);
    for (let i = 0; i < 15; i++) {
      let h = 45 + ((i * 43) % 120);
      rect(i * 45, 220 - h, 38, h, "#241a38");
      for (let j = 0; j < h - 10; j += 17)
        rect(i * 45 + 9, 225 - h + j, 4, 5, "#e4a875");
    }
    if ((fight || runner) && venue.complete && venue.naturalWidth) {
      g.drawImage(venue, 0, 0, 640, 360);
      rect(0, 0, 640, 360, "#1d103755");
    }
    rect(0, 280, 640, 80, "#30253890");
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
      rect(20, 20, 250, 14, "#38283f");
      rect(20, 20, (250 * me.hp) / 100, 14, "#f37bb4");
      rect(370, 20, 250, 14, "#38283f");
      rect(370, 20, (250 * rival.hp) / 100, 14, "#f5bd78");
      text(mine ? "THE DOLL" : "THE DON", 145, 55);
      text(mine ? "THE DON" : "THE DOLL", 495, 55);
      person(me, mine, Math.sign(rival.x - me.x) || 1, keys.size > 0);
      person(rival, !mine, Math.sign(me.x - rival.x) || -1, true);
      if (!me.hp || !rival.hp) {
        score = rival.hp === 0 ? 100 : 0;
        end();
        return;
      }
    } else if (runner) {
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
        rect(0, 220 + i * 36, 640, 34, i % 2 ? "#4c3651" : "#382b48");
        for (let x = 0; x < 640; x += 80)
          rect(
            (x - ((elapsed * 150) % 80) + 80) % 640,
            252 + i * 36,
            35,
            2,
            "#a68a9c",
          );
      }
      for (const o of obstacles) {
        o.x -= dt * (180 + elapsed * 3);
        text(
          o.heart ? "♥" : "▰",
          o.x,
          247 + o.lane * 36,
          28,
          o.heart ? "#ff8fbe" : "#e8ad70",
        );
        if (!o.hit && Math.abs(o.x - 110) < 22 && o.lane === me.lane) {
          o.hit = true;
          if (o.heart) score += 10;
          else if (!me.jump) {
            end();
            return;
          }
        }
      }
      obstacles = obstacles.filter((o) => o.x > -30);
      g.save();
      g.translate(0, me.lane * 36 - 42);
      person({ ...me, x: 110 }, mine, 1, true);
      g.restore();
      text("HEARTS " + score, 320, 45, 24);
    } else {
      rect(0, 190, 640, 170, "#27554c");
      rect(150, 65, 340, 140, "#b9a9c5");
      rect(160, 75, 320, 120, "#352c48");
      for (let i = 0; i < 320; i += 20)
        line(160 + i, 75, 160 + i, 195, 1, "#80768d");
      for (let i = 0; i < 120; i += 20)
        line(160, 75 + i, 480, 75 + i, 1, "#80768d");
      person(
        { x: 320 + (ball ? ball.keeper : 0) * 105 },
        !mine,
        -1,
        false,
        201,
        76,
      );
      person({ x: 274 }, mine, 1, false, 303, 128);
      ellipse(
        320 + (ball ? ball.aim * 105 * ball.t : 0),
        ball ? 315 - ball.t * 165 : 315,
        9,
        9,
        "#fff",
      );
      text("GOALS " + score + " / " + shots, 320, 30);
      text("Aim: " + ["LEFT", "CENTER", "RIGHT"][aim + 1], 320, 350);
      text(kickMessage, 320, 222, 17);
      if (ball) {
        ball.t += dt * 1.7;
        if (ball.t >= 1) {
          if (ball.aim !== ball.keeper) {
            score++;
            kickMessage = "Goal!";
          } else kickMessage = "Saved";
          shots++;
          ball = null;
          if (shots === 5) {
            end();
            return;
          }
        }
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
