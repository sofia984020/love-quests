// Small, world-space place settings. Dimensions are in metres.
export function createDiningSetting(B, scene, x, material) {
  const parts = [];
  const surface = {
    crust: material('toasted crust', '#995323', .84),
    bread: material('toast crumb', '#e5ab62', .89),
    cream: material('whipped cream', '#fff0dc', .74),
    berry: material('strawberries', '#be2937', .57),
    leaf: material('salad greens', '#496a2d', .83),
    lightLeaf: material('tender greens', '#819b39', .82),
    pasta: material('tomato-coated pasta', '#dd872f', .69),
    tomato: material('roasted tomato', '#a93c22', .61),
    porcelain: material('ivory porcelain', '#fff4e6', .24),
    gold: material('gold rim', '#c99a4f', .32, .66)
  };
  const top = .785;
  function add(mesh, name, dx, dy, dz) {
    mesh.position.set(x + dx, top + dy, -.10 + dz);
    mesh.material = surface[name];
    mesh.isPickable = false;
    parts.push(mesh);
    return mesh;
  }
  function ellipsoid(name, dx, dy, dz, w, h, d, roll = 0) {
    const mesh = add(B.MeshBuilder.CreateSphere(name, { diameter: 1, segments: 8 }, scene),
      name, dx, dy, dz);
    mesh.scaling.set(w, h, d);
    mesh.rotation.z = roll;
    return mesh;
  }
  const profile = [[.002,.004],[.084,.004],[.112,.012],[.147,.026],[.151,.032],
    [.146,.038],[.127,.034],[.100,.021],[.002,.017]]
    .map(([radius,y]) => new B.Vector3(radius,y,0));
  const plate = add(B.MeshBuilder.CreateLathe('porcelain plate', { shape: profile, tessellation: 36, sideOrientation: B.Mesh.DOUBLESIDE },scene),
    'porcelain',0,0,0);
  const rim = add(B.MeshBuilder.CreateTorus('plate gilt edge',{diameter:.294,thickness:.0025,tessellation:32},scene),'gold',0,.036,0);
  const portions = {};
  function portion(name, make) {
    const first = parts.length;
    make();
    portions[name] = B.Mesh.MergeMeshes(parts.slice(first), true, true, undefined, false, true);
    portions[name].name = name + ' serving';
    portions[name].isPickable = false;
  }
  portion('breakfast', () => {
    ellipsoid('crust',0,.033,0,.204,.037,.143);
    ellipsoid('bread',0,.052,0,.184,.024,.123);
    ellipsoid('cream',0,.069,0,.153,.017,.098);
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      const fruit = ellipsoid('berry',.055*Math.cos(angle),.080,.033*Math.sin(angle),.041,.018,.032);
      fruit.rotation.y = angle;
      ellipsoid('cream',fruit.position.x-x+.006,.089,fruit.position.z+.10,.004,.002,.004);
    }
  });
  portion('lunch', () => {
    for (let i = 0; i < 17; i++) {
      const angle = i * 2.4, r = .017 * Math.sqrt(i);
      const leaf = ellipsoid(i % 3 ? 'leaf' : 'lightLeaf',r*Math.cos(angle),.045+(i%4)*.009,r*Math.sin(angle),.048,.012,.027,.37*Math.sin(angle));
      leaf.rotation.y = angle;
    }
    for (let i = 0; i < 5; i++) {
      const angle = i * 1.24;
      ellipsoid('tomato',.064*Math.cos(angle),.072,.064*Math.sin(angle),.035,.029,.035);
    }
  });
  portion('dinner', () => {
    for (let i = 0; i < 8; i++) {
      const path = [];
      for (let j = 0; j < 19; j++) {
        const angle = j*.33 + i*1.8, r = .034 + .006*i + .009*Math.sin(j*.63+i);
        path.push(new B.Vector3(r*Math.cos(angle),.005*Math.sin(j*.75+i),r*Math.sin(angle)));
      }
      add(B.MeshBuilder.CreateTube('pasta strand',{path,radius:.004,tessellation:5,cap:B.Mesh.CAP_ALL},scene),
        'pasta',0,.042+(i%3)*.012,0);
    }
    for(let i=0;i<7;i++){
      const angle=i*2.4;
      ellipsoid(i%3?'tomato':'leaf',.048*Math.cos(angle),.055+i%2*.013,.048*Math.sin(angle),.023,.014,.020);
    }
  });
  return { plate, rim, portions };
}
