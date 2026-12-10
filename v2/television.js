// Original living-room TV content, rendered to a low-resolution texture.
export function createTelevision(B, scene, material, controls, scoreLabel) {
  const width = 384;
  const height = 216;
  const texture = new B.DynamicTexture('living room channels', { width, height }, scene, false);
  const ctx = texture.getContext();
  const held = new Set();
  let mode = 'off';
  let clock = 0;
  let frame = 0;
  let player;
  let opponent;
  let ball;
  let scores;

  function serve(direction) {
    ball = { x: width / 2, y: height / 2, vx: direction * 132, vy: 64 };
  }

  function setMode(next) {
    mode = next;
    controls.hidden = mode !== 'play';
    held.clear();
    if (mode === 'play') {
      player = opponent = height / 2;
      scores = [0, 0];
      scoreLabel.textContent = '0 – 0';
      serve(-1);
    }
    material.emissiveTexture = mode === 'off' ? null : texture;
    material.emissiveColor = mode === 'off' ? B.Color3.Black() : B.Color3.White();
    frame = 1;
  }

  controls.querySelectorAll('button').forEach(button => {
    const direction = Number(button.dataset.direction);
    const release = () => held.delete(direction);
    button.addEventListener('pointerdown', event => {
      button.setPointerCapture(event.pointerId);
      held.add(direction);
      player += direction * 10;
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(event, release);
    }
    button.addEventListener('keydown', event => {
      if (event.key === ' ' || event.key === 'Enter') held.add(direction);
    });
    button.addEventListener('keyup', release);
    button.addEventListener('blur', release);
  });

  function channel() {
    const gradient = ctx.createLinearGradient(0, 0, 0, 130);
    gradient.addColorStop(0, '#44275f');
    gradient.addColorStop(1, '#f59773');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#fff0b1';
    ctx.beginPath();
    ctx.arc(260, 91, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#294962';
    ctx.fillRect(0, 120, width, height - 120);
    for (let y = 126; y < height; y += 6) {
      ctx.fillStyle = y % 12 ? '#4a6385' : '#677994';
      ctx.fillRect(230 + Math.sin(clock * 2 + y) * 12, y, 54 - (y % 20), 1.5);
    }
    ctx.font = 'bold 13px sans-serif';
    ctx.fillStyle = '#fff4e5';
    ctx.fillText('ATLANTIC · AGADIR', 16, 191);
  }

  function step(dt) {
    const clamp = value => Math.max(23, Math.min(height - 23, value));
    player = clamp(player + ([...held].reduce((sum, direction) => sum + direction, 0)) * dt * 175);
    opponent = clamp(opponent + Math.sign(ball.y - opponent) * Math.min(Math.abs(ball.y - opponent), dt * 91));
    ball.x += dt * ball.vx;
    ball.y += dt * ball.vy;
    if (ball.y <= 7 || ball.y >= height - 7) {
      ball.y = Math.min(height - 7, Math.max(7, ball.y));
      ball.vy *= -1;
    }
    const hit = (left, paddle) => {
      ball.x = left ? 29 : width - 29;
      ball.vx = (left ? 1 : -1) * Math.min(280, Math.abs(ball.vx) * 1.08);
      ball.vy = (ball.y - paddle) * 5;
    };
    if (ball.vx < 0 && ball.x <= 29 && ball.x > 14 && Math.abs(ball.y - player) < 24) hit(true, player);
    if (ball.vx > 0 && ball.x >= width - 29 && ball.x < width - 14 && Math.abs(ball.y - opponent) < 24) hit(false, opponent);
    if (ball.x < 0 || ball.x > width) {
      scores[ball.x < 0 ? 1 : 0]++;
      scoreLabel.textContent = scores.join(' – ');
      serve(ball.x < 0 ? -1 : 1);
    }
  }

  function arcade() {
    ctx.fillStyle = '#10172c';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#414a6a';
    ctx.strokeRect(6, 6, width - 12, height - 12);
    ctx.fillStyle = '#414a6a';
    for (let y = 8; y < height - 10; y += 12) ctx.fillRect(width / 2 - 1, y, 2, 6);
    ctx.fillStyle = '#ffc89d';
    ctx.fillRect(18, player - 19, 7, 38);
    ctx.fillStyle = '#9ed8ff';
    ctx.fillRect(width - 25, opponent - 19, 7, 38);
    ctx.fillStyle = '#fff4e5';
    ctx.fillRect(ball.x - 4, ball.y - 4, 8, 8);
    ctx.font = 'bold 18px monospace';
    ctx.fillText(scores.join(' : '), width / 2 - 26, 29);
  }

  return {
    setMode,
    update(dt) {
      if (mode === 'off') return;
      clock += dt;
      frame += dt;
      if (mode === 'play') step(dt);
      if (frame < 1 / 24) return;
      frame = 0;
      if (mode === 'play') arcade();
      else channel();
      texture.update();
    }
  };
}
