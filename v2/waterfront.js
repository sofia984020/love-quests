export function createWaterfront(B, scene, sea) {
  const ocean = B.MeshBuilder.CreateGround('Atlantic water', { width: 260, height: 190 }, scene);
  ocean.position.set(0, -1.9, 82);
  ocean.isPickable = false;
  ocean.material = sea;
  const ripple = new B.DynamicTexture('Atlantic wave texture', { width: 128, height: 128 }, scene, true);
  const ctx = ripple.getContext();
  ctx.fillStyle = '#444d64';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 150; i++) {
    ctx.fillStyle = i % 3 ? '#758197' : '#9f8b91';
    ctx.fillRect((i * 67) % 128, (i * 37) % 128, 3 + i % 14, 1);
  }
  ripple.update();
  ripple.uScale = 32;
  ripple.vScale = 37;
  sea.albedoTexture = ripple;
  sea.roughness = .76;

  const facade = new B.StandardMaterial('city facades', scene);
  facade.diffuseColor = B.Color3.FromHexString('#414058');
  facade.specularColor = B.Color3.Black();
  const lights = new B.StandardMaterial('warm skyline windows', scene);
  lights.disableLighting = true;
  lights.emissiveColor = B.Color3.FromHexString('#ffc17c');
  const buildings = [];
  const windows = [];
  const create = (name, w, h, d, x, y, z) => {
    const mesh = B.MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
    mesh.position.set(x, y, z);
    return mesh;
  };
  for (let i = 0; i < 38; i++) {
    const w = 1.45 + (i * 7 % 19) / 10;
    const h = 2.7 + (i * 11 % 21) / 2.6 + (i % 9 === 0 ? 3 : 0);
    const x = (i - 18.5) * 3.62;
    const depth = 2.8 + (i % 3) / 2;
    const z = 31 + (i * 13 % 9);
    buildings.push(create('tower', w, h, depth, x, h / 2 - 1.9, z));
    const columns = Math.max(2, Math.floor(w / .5));
    for (let row = .75; row < h - .3; row += .72) {
      for (let col = 0; col < columns; col++) {
        if ((Math.round(row * 20) + col * 7 + i * 3) % 5 >= 3) continue;
        windows.push(create('lit window', .15, .26, .035,
          x + w * ((col + .5) / columns - .5), row - 1.9, z - depth / 2 - .025));
      }
    }
  }
  buildings.push(create('coastal promenade', 146, .23, 16, 0, -1.82, 36));
  buildings.push(create('harbour seawall', 146, .43, .48, 0, -1.68, 28));
  const city = B.Mesh.MergeMeshes(buildings, true);
  city.name = 'Three-dimensional coastal skyline';
  city.material = facade;
  city.isPickable = false;
  const windowsMesh = B.Mesh.MergeMeshes(windows, true);
  windowsMesh.material = lights;
  windowsMesh.isPickable = false;
  const disc = B.MeshBuilder.CreateSphere('setting sun', { diameter: 6.3, segments: 12 }, scene);
  const glow = new B.StandardMaterial('sun disc', scene);
  glow.disableLighting = true;
  glow.emissiveColor = B.Color3.FromHexString('#ffbf84');
  disc.material = glow;
  disc.position.set(12, 5.2, 99);
  disc.isPickable = false;
  return [ocean, city, windowsMesh, disc];
}
