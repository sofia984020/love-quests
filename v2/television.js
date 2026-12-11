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
    material.emissiveTexture = texture;
    material.emissiveColor = mode === 'off' ? new B.Color3(.64,.59,.71) : B.Color3.White();
    if (mode === 'off') {
      stadium();
      texture.update();
    }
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

  function stadium() {
    const sky = ctx.createLinearGradient(0,0,0,height);
    sky.addColorStop(0,'#17102f');
    sky.addColorStop(.52,'#382171');
    sky.addColorStop(1,'#131c29');
    ctx.fillStyle=sky;
    ctx.fillRect(0,0,width,height);
    for(let row=0;row<4;row++){
      ctx.strokeStyle=['#513186','#603994','#6e489e','#3d2c61'][row];
      ctx.lineWidth=10;
      ctx.beginPath();
      ctx.ellipse(width/2,90+row*11,217,49,0,0,2*Math.PI);
      ctx.stroke();
    }
    for(let i=0;i<30;i++){
      const x=14+i*12.2,y=49+17*Math.sin(i*Math.PI/29);
      const light=ctx.createRadialGradient(x,y,0,x,y,11);
      light.addColorStop(0,'#fff5ff');
      light.addColorStop(.24,'#eabeff');
      light.addColorStop(1,'rgba(154,75,255,0)');
      ctx.fillStyle=light;
      ctx.fillRect(x-11,y-11,22,22);
    }
    const field = ctx.createLinearGradient(0,111,0,216);
    field.addColorStop(0,'#91ae50');
    field.addColorStop(1,'#3b652d');
    ctx.fillStyle=field;
    ctx.beginPath();
    ctx.moveTo(124,115);ctx.lineTo(260,115);ctx.lineTo(381,205);ctx.lineTo(3,205);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#cde3b8';ctx.lineWidth=1.4;ctx.stroke();
    ctx.beginPath();ctx.moveTo(192,115);ctx.lineTo(192,205);ctx.stroke();
    ctx.beginPath();ctx.ellipse(192,157,35,15,0,0,2*Math.PI);ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(101,132);ctx.lineTo(146,132);ctx.lineTo(120,186);ctx.lineTo(29,186);
    ctx.moveTo(283,132);ctx.lineTo(238,132);ctx.lineTo(264,186);ctx.lineTo(355,186);ctx.stroke();
  }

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

  setMode('off');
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
