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
      const light = 85 + 35 * random();
      ctx.fillStyle = `rgb(${light},${light * .58},${light * .82})`;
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
    ctx.fillStyle = '#d7a7b4'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 3) {
      ctx.fillStyle = random() < .5 ? '#e4b8c4' : '#a77b8a';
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
    ctx.fillStyle = '#171019'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) {
      const x = random() * w;
      ctx.strokeStyle = i % 3 ? '#d6a45c88' : '#b27b3caa';
      ctx.lineWidth = .35 + random() * 1.4;
      ctx.beginPath(); ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x - 60, h * .33, x + 115, h * .7, x + 70, h);
      ctx.stroke();
    }
  });
}

export function addReferenceInterior(B, scene, { box, bronze, walnut }) {
  function artMaterial(name, url) {
    const picture = new B.StandardMaterial(name, scene);
    picture.disableLighting = true;
    picture.diffuseColor = B.Color3.Black();
    picture.specularColor = B.Color3.Black();
    picture.emissiveColor = B.Color3.FromHexString('#241227');
    picture.emissiveTexture = new B.Texture(url, scene);
    return picture;
  }

  for (const [z, image, name] of [[.32, new URL('../sofia.webp',import.meta.url).href, 'Sofia'], [-.92, new URL('../ismail.webp',import.meta.url).href, 'Ismail']]) {
    box(name + ' portrait frame', .09, 1.26, .9, -4.37, 1.75, z, bronze);
    box(name + ' portrait mount', .035, 1.2, .84, -4.307, 1.75, z, walnut);
    const art = B.MeshBuilder.CreatePlane(name + ' portrait art', {
      width: .75, height: 1.11, sideOrientation: B.Mesh.DOUBLESIDE
    }, scene);
    art.position.set(-4.276, 1.75, z);
    art.rotation.y = -Math.PI / 2;
    art.isPickable = false;
    art.material = artMaterial(name + ' original portrait', image);
  }
}
