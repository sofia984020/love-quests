export function roundedFurniture(B, scene, name, dimensions, position, material, radius) {
  const mesh = new B.Mesh(name, scene);
  const half = dimensions.map(size => size / 2);
  const inner = half.map(size => size - radius);
  const positions = [], normals = [], uvs = [], indices = [];
  for (let axis = 0; axis < 3; axis++) {
    const u = (axis + 1) % 3;
    const v = (axis + 2) % 3;
    for (const sign of [-1, 1]) {
      const base = positions.length / 3;
      const edge = dimension => [-half[dimension], -inner[dimension] - radius * .6,
        -inner[dimension], inner[dimension], inner[dimension] + radius * .6, half[dimension]];
      const columns = edge(u);
      const rows = edge(v);
      rows.forEach((y, row) => columns.forEach((x, column) => {
        const raw = [];
        raw[axis] = sign * half[axis]; raw[u] = x; raw[v] = y;
        const core = raw.map((value, i) => Math.min(inner[i], Math.max(-inner[i], value)));
        const delta = raw.map((value, i) => value - core[i]);
        const length = Math.hypot(...delta);
        const normal = delta.map(value => value / length);
        positions.push(...core.map((value, i) => value + normal[i] * radius));
        normals.push(...normal);
        uvs.push(column / 5, row / 5);
      }));
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
        const a = base + y * 6 + x, b = a + 1, c = a + 6, d = c + 1;
        indices.push(...(sign === 1 ? [a, c, b, b, c, d] : [a, b, c, b, d, c]));
      }
    }
  }
  const data = new B.VertexData();
  Object.assign(data, { positions, normals, uvs, indices });
  data.applyToMesh(mesh);
  mesh.position.set(...position);
  mesh.material = material;
  mesh.receiveShadows = true;
  mesh.isPickable = false;
  return mesh;
}

function paint(B, scene, name, width, height, draw) {
  const texture = new B.DynamicTexture(name, { width, height }, scene, true);
  const ctx = texture.getContext();
  let state = 34567;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  draw(ctx, random, width, height);
  texture.update();
  return texture;
}

export function finishSurfaces(B, scene, oak, fabric, rug, marble) {
  oak.albedoTexture = paint(B, scene, 'oak grain', 512, 256, (ctx, random, w, h) => {
    for (let row = 0; row < 8; row++) {
      const light = 128 + 42 * random();
      ctx.fillStyle = `rgb(${light},${light * .76},${light * .53})`;
      ctx.fillRect(0, row * 32, w, 32);
      ctx.fillStyle = '#32251e';
      ctx.fillRect(0, row * 32, w, 1);
      ctx.fillRect((row * 123) % w, row * 32, 2, 32);
    }
    for (let i = 0; i < 2200; i++) {
      const x = random() * w, y = random() * h;
      ctx.fillStyle = i % 3 ? '#26191123' : '#ffedbf36';
      ctx.fillRect(x, y, 10 + random() * 82, .6);
    }
  });
  oak.albedoTexture.uScale = 2;
  oak.albedoTexture.vScale = 2;
  fabric.albedoTexture = paint(B, scene, 'boucle weave', 128, 128, (ctx, random, w, h) => {
    ctx.fillStyle = '#e9dac1'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 3) {
      ctx.fillStyle = random() < .5 ? '#fff3e1' : '#bca78e';
      ctx.fillRect(x + y % 3, y, 2, 1.4);
    }
  });
  fabric.albedoTexture.uScale = 3;
  fabric.albedoTexture.vScale = 3;
  rug.albedoTexture = paint(B, scene, 'woven rug', 256, 256, (ctx, random, w, h) => {
    ctx.fillStyle = '#b1a4a6'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      ctx.fillStyle = y % 2 ? '#15122a27' : '#fff0db2e'; ctx.fillRect(0, y, w, 1);
    }
    ctx.strokeStyle = '#f3dbc9'; ctx.lineWidth = 3;
    ctx.strokeRect(9, 9, w - 18, h - 18);
    ctx.strokeStyle = '#6b515e'; ctx.lineWidth = 1;
    ctx.strokeRect(15, 15, w - 30, h - 30);
  });
  marble.albedoTexture = paint(B, scene, 'coffee table stone', 256, 256, (ctx, random, w, h) => {
    ctx.fillStyle = '#eee2cf'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) {
      const x = random() * w;
      ctx.strokeStyle = i % 3 ? '#aa795e25' : '#5344474c';
      ctx.lineWidth = .35 + random() * 1.4;
      ctx.beginPath(); ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x - 60, h * .33, x + 115, h * .7, x + 70, h);
      ctx.stroke();
    }
  });
}

export function addOceanView(B, scene) {
  const panorama = B.MeshBuilder.CreatePlane('Atlantic coastline panorama', {
    width: 200, height: 78, sideOrientation: B.Mesh.DOUBLESIDE
  }, scene);
  panorama.position.set(0, -13, 37);
  panorama.isPickable = false;
  const material = new B.StandardMaterial('Atlantic dusk backdrop', scene);
  material.disableLighting = true;
  material.diffuseColor = B.Color3.Black();
  material.specularColor = B.Color3.Black();
  material.emissiveColor = B.Color3.Black();
  material.emissiveTexture = paint(B, scene, 'Atlantic dusk', 1024, 512, (ctx, random, w, h) => {
    const horizon = 197;
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, '#202842');
    sky.addColorStop(.55, '#93617c');
    sky.addColorStop(1, '#f3b383');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, horizon);
    const glow = ctx.createRadialGradient(574, 164, 7, 574, 164, 86);
    glow.addColorStop(0, '#ffdfb8'); glow.addColorStop(1, '#ffc49b00');
    ctx.fillStyle = glow; ctx.fillRect(480, 66, 190, 132);
    ctx.beginPath(); ctx.arc(574, 164, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe0b4'; ctx.fill();
    const water = ctx.createLinearGradient(0, horizon, 0, h);
    water.addColorStop(0, '#776881');
    water.addColorStop(1, '#263c53');
    ctx.fillStyle = water; ctx.fillRect(0, horizon, w, h);
    for (let i = 0; i < 1900; i++) {
      const y = horizon + random() * (h - horizon);
      const spread = (y - horizon) / 14;
      const x = i % 4 ? random() * w : 574 + (random() - .5) * (30 + spread * 3);
      ctx.fillStyle = i % 4 ? '#a9b0d129' : '#f8b18d42';
      ctx.fillRect(x, y, 2 + random() * (7 + spread), .6 + spread * .045);
    }
    ctx.beginPath(); ctx.moveTo(0, horizon - 67);
    for (let x = 0; x < 295; x += 3) {
      ctx.lineTo(x, horizon - (1 - x / 295) * (61 + 11 * Math.sin(x * .04) + 4 * Math.sin(x * .13)));
    }
    ctx.lineTo(0, horizon + 18); ctx.closePath(); ctx.fillStyle = '#44415d'; ctx.fill();
  });
  panorama.material = material;
  return panorama;
}
