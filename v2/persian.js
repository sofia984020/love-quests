export function makePersian(B, scene, material, shadows) {
  const root = new B.TransformNode('Persian cat', scene);
  const fur = material('espresso fur', '#402e31');
  const ruff = material('smoke chest ruff', '#513a36');
  const dark = material('cat nose and pupils', '#211a24');
  const eyes = material('amber eyes', '#e9a841', .25);
  const whiskers = material('cat whiskers', '#ae9797');
  function oval(name, scale, position, mat, parent = root) {
    const mesh = B.MeshBuilder.CreateSphere(name, { diameter: 1, segments: 12 }, scene);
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
  oval('round Persian face', [.32, .245, .25], [0, 0, 0], fur, head);
  oval('flat muzzle', [.18, .091, .084], [0, -.055, .109], ruff, head);
  oval('nose', [.06, .03, .035], [0, -.024, .143], dark, head);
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
    lids.push([eye, .058], [pupil, .047]);
    for (let i = 0; i < 3; i++) {
      const whisker = oval('whisker', [.094, .004, .005], [side * .105, -.055 - i * .013, .148], whiskers, head);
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
  const tail = oval('brush tail', [.19, .20, .40], [0, .056, -.145], fur, plume);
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
      head.rotation.x = reaction ? -.18 + Math.sin(reaction * 10) * .08 : .02;
      head.rotation.y = Math.sin(clock * 1.1) * .11;
      const blink = Math.min(1, Math.abs(clock % 4.8 - 4.5) * 21 + .06);
      for (const [eye, height] of lids) eye.scaling.y = height * blink;
      for (const [i, paw] of paws.entries()) {
        paw.position.y = .08 + (reaction && i === 1 ? Math.max(0, Math.sin(reaction * 8)) * .046 : 0);
      }
    }
  };
}
