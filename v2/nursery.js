import { roundedFurniture } from './interior-art.js';

export function makeNursery(B, scene, bedroom, material) {
  const crib = new B.TransformNode('nursery crib', scene);
  crib.parent = bedroom.anchor;
  crib.position.set(3.08, 0, 1.64);
  const wood = material('warm ivory crib', '#e3ccaa', .52);
  const gold = material('nursery brass', '#ac804d', .3, .65);
  const linen = material('sage swaddle', '#8e9d87', .82);
  const skin = material('baby complexion', '#dfa98d', .72);
  const baby = new B.TransformNode('swaddled baby', scene);
  baby.parent = crib;
  function part(name, size, position, surface, parent = crib) {
    const mesh = roundedFurniture(B, scene, name, size, position, surface, Math.min(.06, ...size.map(x => x * .43)));
    mesh.parent = parent;
    mesh.metadata = { action: 'nursery' };
    mesh.receiveShadows = true;
    return mesh;
  }
  for (const x of [-.36,.36]) {
    for (const z of [-.63,.63]) {
      part('crib corner', [.075,1.04,.075], [x,.52,z], wood);
      part('brass cap', [.085,.045,.085], [x,1.04,z], gold);
    }
    for (const y of [.47,.94]) part('crib side rail', [.045,.065,1.28], [x,y,0], wood);
    for (let z=-.53;z<=.54;z+=.106) part('crib spindle', [.025,.46,.025], [x,.706,z], wood);
  }
  for (const z of [-.63,.63]) part('crib end panel', [.68,.44,.045], [0,.71,z], wood);
  part('crib mattress', [.67,.10,1.22], [0,.52,0], linen);
  const shape = (name, scale, position, surface) => {
    const mesh = B.MeshBuilder.CreateSphere(name, { diameter: 1, segments: 14 }, scene);
    mesh.parent = baby;
    mesh.scaling.set(...scale);
    mesh.position.set(...position);
    mesh.material = surface;
    mesh.metadata = { action: 'nursery' };
  };
  shape('wrapped newborn', [.24,.15,.43], [0,.645,.03], linen);
  shape('newborn head', [.15,.14,.16], [0,.65,.25], skin);
  for (const x of [-.029,.029]) shape('closed eyelid', [.026,.004,.01], [x,.713,.271], gold);
  const bottle = new B.TransformNode('feeding bottle', scene);
  bottle.parent = baby;
  bottle.position.set(.074,.708,.214);
  bottle.rotation.z = -.72;
  part('bottle body', [.045,.078,.045], [0,.035,0], wood, bottle);
  part('bottle cap', [.049,.019,.049], [0,.077,0], linen, bottle);
  bottle.setEnabled(false);

  const rocker = new B.TransformNode('nursery rocking chair', scene);
  rocker.parent = crib;
  rocker.position.set(0, 0, -1.56);
  part('rocker upholstered seat', [.54,.14,.48], [0,.47,0], linen, rocker);
  part('rocker upholstered back', [.48,.49,.12], [0,.76,.21], linen, rocker);
  for (const x of [-.22,.22]) {
    for (const z of [-.16,.16]) part('rocker leg', [.038,.39,.038], [x,.235,z], wood, rocker);
    for (const z of [-.24,-.12,0,.12,.24]) {
      const rail = part('curved rocker runner', [.047,.052,.145], [x,.046+Math.abs(z)*.25,z], wood, rocker);
      rail.rotation.x = -.93*z;
    }
    part('rocker armrest', [.057,.055,.40], [x,.66,.029], wood, rocker);
  }
  const chairFootprint = { minX:2.65,maxX:3.51,minZ:-.30,maxZ:.46 };
  const footprint = { minX:2.55,maxX:3.6,minZ:.84,maxZ:2.44 };
  let placed = false;
  let seconds = 0;
  let remaining = 0;
  let activity;
  crib.setEnabled(false);
  return {
    refresh(family) {
      const visible = Boolean(family?.dueAt || family?.baby);
      for (const obstacle of [footprint, chairFootprint]) {
        if (visible && !placed) bedroom.obstacles.push(obstacle);
        if (!visible && placed) bedroom.obstacles.splice(bedroom.obstacles.indexOf(obstacle), 1);
      }
      placed = visible;
      crib.setEnabled(visible);
      baby.setEnabled(Boolean(family?.baby));
    },
    care(action) {
      activity = action;
      remaining = 4;
      bottle.setEnabled(action === 'feed');
    },
    update(dt) {
      if (!baby.isEnabled()) return;
      seconds += dt;
      remaining = Math.max(0, remaining - dt);
      const rocking = activity === 'soothe' && remaining > 0 ? Math.sin(seconds * 4) * Math.min(.10,remaining*.10) : 0;
      baby.rotation.z = rocking * .8;
      rocker.rotation.x = rocking;
      baby.position.y = Math.sin(seconds * 2.8) * .004;
      if (activity === 'feed') {
        bottle.position.x = .074 + Math.sin(seconds * 2.6) * .005;
        if (remaining === 0) bottle.setEnabled(false);
      }
    }
  };
}
