import { roundedFurniture } from './interior-art.js';

export function createCatalogDecor(B, scene, sources, showpieces, screenMaterial) {
  const materials = {};
  for (const [name, hex, metallic, roughness] of [
    ['gold', '#a5743d', .72, .32], ['wood', '#493026', .05, .4],
    ['cloth', '#72283f', 0, .91], ['cream', '#e7c9a9', 0, .72],
    ['iron', '#292330', .52, .43], ['glass', '#b8b9bc', .69, .18],
    ['rose', '#b34962', 0, .82], ['leaf', '#45683f', 0, .77],
    ['marble', '#e5d6ce', .04, .29]
  ]) {
    const material = new B.PBRMaterial('catalog ' + name, scene);
    material.albedoColor = B.Color3.FromHexString(hex);
    material.metallic = metallic;
    material.roughness = roughness;
    materials[name] = material;
  }
  const groups = {
    'Gold lamp': [/^(original gold lamp base|arched gold lamp|gold dome shade)$/, [-2.0, 0, 2.2]],
    'Marble table': [/^(original marble block table|table gold plinth|gold marble vein|coffee table book)/, [0, 0, .06]],
    'Burgundy bed': [/^(headboard|velvet headboard channel|tuft button|bed frame|mattress|quilt|pillow|velvet throw fold|hanging throw fold)$/i, [0, 0, 1.43]],
    'Wicker lounge': [/^(daybed |wicker back weave|accent pillow)/, [0, 0, 2.25]],
    'Marble dining table': [/^(dining surface|waterfall island|island recessed panel|marble vein|island warm light|chair cushion|chair back|slim brass chair leg)/, [.85, 0, -.12]],
    'Coffee machine': [/^coffee (machine|cup)/, [.52, .96, 2.64]],
    'Luxury vanity': [/^(vanity|vanity top|mirror)$/, [-2.65, 0, 2.77]]
  };
  // Capture references before the scene swaps some of these furnishings for external assets.
  const templates = new Map(Object.entries(groups).map(([name, [pattern, origin]]) =>
    [name, { origin, meshes: sources(name).filter(mesh => pattern.test(mesh.name)).map(mesh => {
      const template = mesh.clone('catalog template ' + mesh.name, null, true);
      template.setEnabled(false);
      return template;
    }) }]));
  return (name, parent) => {
    if (['PlayStation setup','Record player','Velvet accent chair','Bookshelf'].includes(name)) {
      showpieces(name, parent, screenMaterial);
      return;
    }
    const add = (mesh, surface, x, y, z) => {
      mesh.parent = parent;
      mesh.material = materials[surface];
      mesh.position.set(x, y, z);
      return mesh;
    };
    const box = (surface, dimensions, position, radius = .025) => {
      const mesh = roundedFurniture(B, scene, name, dimensions, position, materials[surface], Math.min(radius, ...dimensions.map(size => size * .45)));
      mesh.parent = parent;
      return mesh;
    };
    const cylinder = (surface, diameter, height, x, y, z, bottom = diameter) =>
      add(B.MeshBuilder.CreateCylinder(name, { diameterTop: diameter, diameterBottom: bottom, height, tessellation: 24 }, scene), surface, x, y, z);
    const template = templates.get(name);
    if (template?.meshes.length && template.meshes.every(mesh => !mesh.isDisposed())) {
      const offset = new B.Vector3(...template.origin);
      for (const mesh of template.meshes) {
        const copy = mesh.clone(name + ' ' + mesh.name, parent, true);
        copy.position.subtractInPlace(offset);
        copy.setEnabled(true);
      }
      if (name === 'Coffee machine') {
        box('wood', [.65,.76,.62], [0,.38,0]);
        box('marble', [.69,.045,.66], [0,.77,0]);
        for (const mesh of parent.getChildMeshes()) {
          if (mesh.name.startsWith('Coffee machine catalog template')) mesh.position.y += .80;
        }
      }
      return;
    }
    if (name === 'Cream ottoman') {
      cylinder('gold',.57,.055,0,.06,0);
      cylinder('cream',.65,.34,0,.235,0).scaling.z=.89;
      box('cream',[.63,.095,.57],[0,.423,0],.041);
      for(let i=0;i<16;i++){
        const angle=i*Math.PI/8;
        cylinder('cream',.092,.32,.30*Math.cos(angle),.235,.26*Math.sin(angle));
      }
    } else if (name === 'Monstera') {
      cylinder('gold',.36,.27,0,.135,0,.27);
      for(let i=0;i<8;i++){
        const angle=i*Math.PI*.76,h=.40+.057*i,x=.22*Math.cos(angle),z=.22*Math.sin(angle);
        const stem=cylinder('leaf',.017,h,.4*x,.23+h/2,.4*z);
        stem.rotation.z=-x;
        const leaf=add(B.MeshBuilder.CreateSphere(name,{diameter:1,segments:14},scene),'leaf',x,h+.22,z);
        leaf.scaling.set(.26,.035,.17);leaf.rotation.set(.40,angle,.28);
      }
    } else if (name === 'Velvet sofa') {
      box('cloth',[3.18,.31,.96],[0,.22,0],.11);
      box('cloth',[3.1,.57,.25],[0,.52,.39],.10);
      for (const x of [-.70,.70]) box('cloth',[1.34,.13,.75],[x,.43,-.06],.06);
      for (const x of [-1.48,1.48]) box('cloth',[.23,.35,1.01],[x,.47,0],.10);
      for (const x of [-1.39,1.39]) for (const z of [-.38,.38]) cylinder('gold',.065,.15,x,.075,z,.045);
    } else if (name === 'Vintage radio') {
      box('wood',[.64,.35,.34],[0,.175,0],.06);
      box('cream',[.53,.24,.03],[0,.19,-.16]);
      for(let i=0;i<7;i++)box('wood',[.26,.009,.012],[-.11,.11+i*.024,-.18]);
      for(const y of [.14,.23]) cylinder('gold',.053,.027,.21,y,-.18).rotation.x=Math.PI/2;
    } else if (name === 'Beach parasol') {
      cylinder('wood',.045,2.0,0,1,0);
      cylinder('marble',.35,.08,0,.04,0,.45);
      cylinder('cream',.075,.45,0,2.03,0,2.1);
      for (const [x,z] of [[-.72,-.72],[.72,-.72],[-.72,.72],[.72,.72]]) {
        cylinder('gold',.021,.12,x,1.80,z);
      }
    } else if (name === 'Wicker lounge' || name === 'Balcony swing') {
      const swing = name === 'Balcony swing';
      const y = swing ? .58 : .42;
      box('wood', [1.56,.12,.66], [0,y,0]);
      box('cream', [1.42,.13,.6], [0,y+.12,0], .06);
      for (let i = 0; i < 20; i++) cylinder('wood', .033,.46,-.72+i*.076,y+.29,.30);
      box('cloth', [1.4,.25,.13], [0,y+.34,.26], .06);
      for (const x of [-.82,.82]) {
        if (swing) {
          for (const z of [-.35,.35]) cylinder('gold',.056,1.86,x,.93,z).rotation.x=z*.48;
          for (const z of [-.23,.23]) cylinder('gold',.018,1.21,x*.84,1.19,z);
        } else for (const z of [-.25,.25]) cylinder('wood',.07,.39,x*.83,.2,z);
      }
      if (swing) cylinder('gold',.07,1.8,0,1.84,0).rotation.z=Math.PI/2;
    } else if (name === 'Persian cat bed') {
      cylinder('cloth',.72,.14,0,.074,0,.63).scaling.z=.77;
      cylinder('cream',.57,.082,0,.14,0).scaling.z=.77;
      const rim = add(B.MeshBuilder.CreateTorus(name,{diameter:.65,thickness:.085,tessellation:38},scene),'cloth',0,.14,0);
      rim.scaling.z=.77;
    } else if (name === 'Mint tea trolley' || name === 'Flower arranging table') {
      const tea = name === 'Mint tea trolley';
      for (const x of [-.36,.36]) for (const z of [-.22,.22]) {
        cylinder(tea ? 'gold' : 'wood',.04,.8,x,.43,z);
        if (tea) cylinder('iron',.093,.04,x,.055,z).rotation.z=Math.PI/2;
      }
      box('marble',[.84,.058,.55],[0,.84,0]);
      box('wood',[.81,.046,.52],[0,.25,0]);
      cylinder(tea ? 'glass' : 'cream',.12,.19,.12,.96,0,.19);
      for (const x of [-.22,-.03,.24]) {
        if (tea) cylinder('glass',.07,.085,x,.91,-.11,.054);
        else {
          cylinder('leaf',.017,.37,x,1.03,.025).rotation.z=x;
          add(B.MeshBuilder.CreateSphere(name,{diameter:.11,segments:12},scene),'rose',x,1.22,.025);
        }
      }
    } else if (name === 'Cast-iron fireplace') {
      box('iron',[.92,.11,.59],[0,.085,0]);
      box('iron',[.85,.7,.46],[0,.48,0],.065);
      box('iron',[.94,.1,.54],[0,.85,0],.04);
      box('glass',[.57,.45,.031],[0,.49,-.235],.014);
      for (const x of [-.31,.31]) cylinder('gold',.035,.52,x,.49,-.244);
      box('gold',[.13,.04,.04],[.24,.53,-.264]);
      cylinder('iron',.19,.17,0,.96,.10);
    }
  };
}
