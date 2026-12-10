export function makePersian(B, scene, material, shadows) {
  const root = new B.TransformNode('Persian cat', scene);
  const fur = material('espresso fur', '#211b19');
  const ruff = material('smoke chest ruff', '#51433e');
  const dark = material('cat nose and pupils', '#171315');
  const eyes = material('amber eyes', '#c77a37', .25);
  const whiskers = material('cat whiskers', '#c2b6b1');
  function oval(name, scale, position, mat, parent = root) {
    const mesh = B.MeshBuilder.CreateSphere(name, { diameter: 1, segments: 16 }, scene);
    mesh.parent = parent;
    mesh.scaling.set(...scale);
    mesh.position.set(...position);
    mesh.material = mat;
    mesh.metadata = { action: 'cat' };
    shadows.addShadowCaster(mesh);
    return mesh;
  }
  const body = oval('long-haired body', [.31, .32, .49], [0, .245, -.09], fur);
  oval('chest ruff', [.32, .29, .22], [0, .28, .105], ruff);
  const head = new B.TransformNode('Persian head', scene);
  head.parent = root;
  head.position.set(0, .43, .16);
  oval('round Persian face', [.34, .26, .23], [0, 0, 0], fur, head);
  oval('flat muzzle', [.18, .091, .055], [0, -.055, .105], fur, head);
  oval('nose', [.06, .03, .035], [0, -.024, .128], dark, head);
  // Layered cheek and chest tufts give the silhouette a long-haired Persian profile.
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const tuft=oval('cheek fur tuft',[.105,.14,.105],[side*(.105+i*.007),-.035-i*.015,.035],i%2?ruff:fur,head);
      tuft.rotation.z=side*.48;
    }
    for(let i=0;i<4;i++){
      const tuft=oval('chest fur tuft',[.105,.19,.12],[side*(.045+i*.027),.25-i*.025,.18],i%2?fur:ruff);
      tuft.rotation.z=side*.35;
    }
  }
  const lids = [];
  for (const side of [-1, 1]) {
    const x = side * .101;
    const ear = oval('small rounded ear', [.075, .082, .072], [x, .105, -.025], fur, head);
    ear.rotation.z = -side * .24;
    oval('inner ear', [.038, .043, .027], [x, .11, .012], ruff, head);
    const eye = oval('amber iris', [.064, .058, .043], [side * .077, .014, .109], eyes, head);
    const pupil = oval('pupil', [.027, .047, .024], [side * .077, .015, .128], dark, head);
    const glint=oval('eye catchlight',[.012,.012,.008],[side*.077-.012,.028,.141],whiskers,head);
    lids.push([eye, .058], [pupil, .047], [glint,.012]);
    for (let i = 0; i < 3; i++) {
      const whisker = oval('whisker', [.145, .0025, .003], [side * .13, -.055 - i * .013, .148], whiskers, head);
      whisker.rotation.z = side * (.2 - i * .15);
    }
  }
  const paws = [];
  for (const x of [-.105, .105]) for (const z of [-.23, .084]) {
    paws.push(oval('paw', [.103, .16, .135], [x, .08, z], fur));
  }
  const plume = new B.TransformNode('tail pivot', scene);
  plume.parent = root;
  plume.position.set(0, .247, -.225);
  const tail = oval('brush tail', [.17, .19, .34], [0, .056, -.125], fur, plume);
  const tip=oval('soft plume tip',[.145,.16,.22],[0,.13,-.27],fur,plume);tip.rotation.x=.65;
  tail.rotation.x = .42;
  let clock = 0;
  let reaction = 0;

  return {
    root,
    pet() { reaction = 1.7; },
    update(seconds) {
      clock += seconds;
      reaction = Math.max(0, reaction - seconds);
      body.scaling.y = .32 + Math.sin(clock * 2.5) * .006;
      plume.rotation.y = Math.sin(clock * (reaction ? 4 : 1.7)) * .3;
      const petBlend=Math.min(1,reaction*3,(1.7-reaction)*5);
      head.rotation.x = -.20*petBlend + Math.sin(clock*1.4)*.025;
      head.position.y=.43+.025*petBlend;
      plume.rotation.x=.12*Math.sin(clock*1.3)+.24*petBlend;
      head.rotation.y = Math.sin(clock * 1.1) * .11;
      const blink = Math.min(1, Math.abs(clock % 4.8 - 4.5) * 21 + .06);
      for (const [eye, height] of lids) eye.scaling.y = height * blink;
      for (const [i, paw] of paws.entries()) {
        paw.position.y = .08 + (reaction && i === 1 ? Math.max(0, Math.sin(reaction * 8)) * .046 : 0);
      }
    }
  };
}
