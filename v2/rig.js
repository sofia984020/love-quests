// Original in-place clips in glTF world axes: +Y up, +Z forward.
// Angles are degrees. Each rig converts these deltas into its own bind axes.
const at = (x = 0, y = 0, z = 0) => ({ x, y, z });
const armsDown = {
  LeftArm: at(1, 0, -23), RightArm: at(1, 0, 23),
  LeftForeArm: at(-7, 0, -5), RightForeArm: at(-7, 0, 5)
};

function idle(phase) {
  const breath = Math.sin(phase * Math.PI * 2);
  return { height: breath * .003, joints: {
    ...armsDown, Spine2: at(breath * 1.2), Head: at(breath * .8, breath * 2)
  }};
}

function locomotion(phase, running) {
  const angle = phase * Math.PI * 2;
  const swing = Math.sin(angle);
  const stride = running ? 38 : 23;
  const knee = running ? 58 : 38;
  return { height: Math.abs(Math.cos(angle)) * (running ? .035 : .012), joints: {
    ...armsDown, Spine: at(running ? 12 : 3, -swing * 5), Spine2: at(0, swing * 4),
    LeftUpLeg: at(swing * stride), RightUpLeg: at(-swing * stride),
    LeftLeg: at(Math.max(0, swing) * knee), RightLeg: at(Math.max(0, -swing) * knee),
    LeftFoot: at(-Math.max(0,swing)*knee*.45 - swing*5), RightFoot: at(-Math.max(0,-swing)*knee*.45 + swing*5),
    LeftArm: at(-swing * stride * .65, 0, -18), RightArm: at(swing * stride * .65, 0, 18),
    LeftForeArm: at(running ? -65 : -13), RightForeArm: at(running ? -65 : -13)
  }};
}

function seated(phase, playing) {
  return { height: 0, joints: {
    ...armsDown, LeftUpLeg: at(-86), RightUpLeg: at(-86),
    LeftLeg: at(92), RightLeg: at(92), LeftFoot: at(-6), RightFoot: at(-6),
    Spine: at(playing ? 9 : 4), Head: at(playing ? 6 : -3, Math.sin(phase * Math.PI * 2) * 2),
    LeftArm: at(-10, 0, -19), RightArm: at(-10, 0, 19),
    LeftForeArm: at(playing ? -65 : -43, 0, -10),
    RightForeArm: at((playing ? -65 : -43) + Math.sin(phase * Math.PI * 2) * 4, 0, 10)
  }};
}

function wave(phase) {
  const swing = Math.sin(phase * Math.PI * 8);
  return { height: 0, joints: {
    ...armsDown, Head: at(-3, 8), Spine2: at(-3, 7),
    RightArm: at(-18, 0, -61), RightForeArm: at(-66, -12, -16),
    RightHand: at(swing * 18, swing * 8)
  }};
}

function cook(phase) {
  const stir = Math.sin(phase * Math.PI * 2);
  return { height: 0, joints: {
    ...armsDown, Spine: at(8, stir * 4), Head: at(15),
    LeftArm: at(-28, 3, -16), RightArm: at(-36, stir * 9, 14),
    LeftForeArm: at(-47, 0, -12), RightForeArm: at(-49 + stir * 12, 0, 12),
    RightHand: at(stir * 8, stir * 12, stir * 9)
  }};
}

function eat(phase) {
  const pose = seated(phase, false);
  const lift = Math.min(1,(1 - Math.cos(phase * Math.PI * 2)) * .75);
  pose.joints.RightForeArm = at(-43 - lift * 78, 0, 12);
  pose.joints.RightArm = at(-10 - lift * 30, lift * 9, 19);
  pose.joints.Head = at(5 + lift * 6);
  return pose;
}

function sleep(phase) {
  return { height: 0, joints: {
    ...armsDown, Hips: at(89), Spine2: at(Math.sin(phase * Math.PI * 2) * .9),
    LeftUpLeg: at(-5,0,-4), RightUpLeg: at(-8,0,4), LeftLeg: at(9), RightLeg: at(13), LeftForeArm: at(-22,0,-8), RightForeArm: at(-28,0,8), Head: at(-3,8)
  }};
}

function embrace(phase, forehead) {
  const weight = Math.min(1, Math.sin(Math.PI * phase) * 3);
  return { height: -.008 * weight, joints: {
    ...armsDown, Spine: at((forehead?12:5) * weight), Spine2: at((forehead?15:6) * weight),
    Head: at((forehead ? 30 : -3) * weight, (forehead ? -8 : -13) * weight),
    LeftArm: at(-55 * weight, 15 * weight, -23 + 15 * weight),
    RightArm: at(-53 * weight, -16 * weight, 23 - 15 * weight),
    LeftForeArm: at(-7 - 45 * weight, 0, -25 * weight),
    RightForeArm: at(-7 - 49 * weight, 0, 22 * weight)
  }};
}

function slowDance(phase, other) {
  const sway = Math.sin(phase * Math.PI * 2) * (other ? -1 : 1);
  return { height: -.014, sway: sway * .018, joints: {
    ...armsDown, Hips: at(0, 4 * sway, 2 * sway),
    Spine: at(4, -3 * sway, -2 * sway), Head: at(-2, 5 * sway, 2 * sway),
    LeftArm: at(-34, 8, -3 + 3 * sway), RightArm: at(-34, -8, 3 + 3 * sway),
    LeftForeArm: at(-43, 0, -19), RightForeArm: at(-43, 0, 19),
    LeftUpLeg: at(-4, 0, -3 * sway), RightUpLeg: at(-4, 0, -3 * sway),
    LeftLeg: at(8 + 5 * Math.max(0, sway)), RightLeg: at(8 + 5 * Math.max(0, -sway))
  }};
}

function holdHands(phase, side) {
  const breath = Math.sin(phase * Math.PI * 2);
  const inwardArm = side > 0 ? 'LeftArm' : 'RightArm';
  const inwardElbow = side > 0 ? 'LeftForeArm' : 'RightForeArm';
  return { height: .002 * breath, joints: {
    ...armsDown, Head: at(-2, side * 10), Spine2: at(0, side * 3, -side * 3),
    [inwardArm]: at(-15, side * 7, -side * 12),
    [inwardElbow]: at(-19 + breath * 2, 0, side * 6)
  }};
}

function coupleStep(phase, other) {
  const t=phase*Math.PI*2;
  const sway=Math.sin(t)*(other?-1:1);
  const left=Math.max(0,Math.sin(t)),right=Math.max(0,-Math.sin(t));
  const l=other?right:left,r=other?left:right;
  return {height:-.018+.012*Math.abs(sway),sway:.035*sway,joints:{
    ...armsDown,Hips:at(0,5*sway,3*sway),Spine:at(2,-3*sway,-2*sway),Head:at(-2,3*sway),
    LeftArm:at(-25,8,-30),RightArm:at(-25,-8,30),
    LeftForeArm:at(-35,0,-12),RightForeArm:at(-35,0,12),
    LeftUpLeg:at(-9*l,0,-5*sway),RightUpLeg:at(-9*r,0,-5*sway),
    LeftLeg:at(5+19*l),RightLeg:at(5+19*r),
    LeftFoot:at(-10*l),RightFoot:at(-10*r)
  }};
}

function cuddle(phase, side) {
  const pose = seated(phase, false);
  const inwardArm = side > 0 ? 'LeftArm' : 'RightArm';
  const inwardElbow = side > 0 ? 'LeftForeArm' : 'RightForeArm';
  pose.joints.Spine = at(4, side * 6, -side * 9);
  pose.joints.Spine2 = at(0, 0, -side * 6);
  pose.joints.Head = at(-4, side * 5, -side * 18);
  pose.joints[inwardArm] = side > 0 ? at(-12, 8, -48) : at(-8, -5, 12);
  pose.joints[inwardElbow] = side > 0 ? at(-25, 0, -20) : at(-25, 0, 5);
  return pose;
}

const clips = {
  idle: { duration: 3.8, pose: idle },
  walk: { duration: .9, pose: phase => locomotion(phase, false) },
  run: { duration: .65, pose: phase => locomotion(phase, true) },
  sit: { duration: 4, pose: phase => seated(phase, false) },
  play: { duration: 1.2, pose: phase => seated(phase, true) },
  cook: { duration: 1.3, pose: cook },
  eat: { duration: 2.4, pose: eat },
  sleep: { duration: 4.5, pose: sleep },
  wave: { duration: 2, pose: wave },
  dance: { duration: 2.4, pose: phase => coupleStep(phase, false) },
  dancePartner: { duration: 2.4, pose: phase => coupleStep(phase, true) },
  hug: { duration: 3.3, pose: phase => embrace(phase, false) },
  forehead: { duration: 3, pose: phase => embrace(phase, true) },
  slow: { duration: 2.6, pose: phase => slowDance(phase, false) },
  slowPartner: { duration: 2.6, pose: phase => slowDance(phase, true) },
  holdLeft: { duration: 4, pose: phase => holdHands(phase, 1) },
  holdRight: { duration: 4, pose: phase => holdHands(phase, -1) },
  cuddleLeft: { duration: 4, pose: phase => cuddle(phase, 1) },
  cuddleRight: { duration: 4, pose: phase => cuddle(phase, -1) }
};

export function createRig(B, skeleton) {
  const jointNames = new Set(Object.values(clips).flatMap(clip => Object.keys(clip.pose(.2).joints)));
  const joints = new Map(skeleton.bones.map(bone => [bone.name.split(':').pop(), bone.getTransformNode()]));
  // Optional finger joints: use each finger's actual bind direction to curl toward the palm.
  const fingers = new Map();
  for (const side of ['Left','Right']) {
    const hand = joints.get(side+'Hand');
    const middle = joints.get(side+'HandMiddle1');
    const index = joints.get(side+'HandIndex1');
    const pinky = joints.get(side+'HandPinky1');
    if (!hand || !middle || !index || !pinky) continue;
    for(const n of [hand,middle,index,pinky]) n.computeWorldMatrix(true);
    const forward=middle.getAbsolutePosition().subtract(hand.getAbsolutePosition()).normalize();
    const across=index.getAbsolutePosition().subtract(pinky.getAbsolutePosition()).normalize();
    const normal=B.Vector3.Cross(forward,across).normalize().scale(side==='Left'?1:-1);
    for(const finger of ['Index','Middle','Ring','Pinky']) for(let i=1;i<=3;i++){
      const node=joints.get(side+'Hand'+finger+i);
      const next=joints.get(side+'Hand'+finger+(i+1));
      if(!node?.rotationQuaternion)continue;
      node.computeWorldMatrix(true);
      next?.computeWorldMatrix(true);
      const direction=next?next.getAbsolutePosition().subtract(node.getAbsolutePosition()).normalize():forward;
      const axis=B.Vector3.Cross(direction,normal);
      if(axis.lengthSquared()<.00001)continue;
      const q=new B.Quaternion();node.getWorldMatrix().decompose(undefined,q);
      const matrix=new B.Matrix(); q.conjugate().toRotationMatrix(matrix);
      const local=B.Vector3.TransformNormal(axis.normalize(),matrix);
      fingers.set(node,{rest:node.rotationQuaternion.clone(),axis:local,segment:i});
    }
  }
  const bind = new Map();
  for (const name of [...jointNames, 'Hips']) {
    const node = joints.get(name);
    if (!node?.rotationQuaternion) throw new Error(`Missing skinned joint ${name}`);
    node.computeWorldMatrix(true);
    const world = new B.Quaternion();
    node.getWorldMatrix().decompose(undefined, world);
    bind.set(name, { node, world, inverseWorld: world.conjugate(), rest: node.rotationQuaternion.clone() });
  }

  const hips = bind.get('Hips').node;
  const restHips = hips.position.clone();
  const parentInverse = hips.parent.computeWorldMatrix(true).clone().invert();
  const hipHeight = hips.getAbsolutePosition().y;
  const heightVector = B.Vector3.TransformNormal(B.Axis.Y, parentInverse);
  const swayVector = B.Vector3.TransformNormal(B.Axis.X, parentInverse);
  let currentSway = 0;
  let previousSway = 0;
  let active = 'idle';
  let elapsed = 0;
  let blend = 1;
  let previous = new Map();
  let previousHeight = 0;
  let currentHeight = 0;

  return {
    hipHeight,
    jointPosition(name) { const n=joints.get(name); if(!n)return null; n.computeWorldMatrix(true); return n.getAbsolutePosition().clone(); },
    handPosition(side) { const n=joints.get(side+'Hand'); return n?.computeWorldMatrix(true) && n.getAbsolutePosition().clone(); },
    reachHand(side,target,weight=.65) {
      const hand=joints.get(side+'Hand');
      if(!hand||!target)return;
      // Damped CCD: rotate elbow and shoulder toward a shared world-space contact.
      for(let pass=0;pass<4;pass++)for(const suffix of ['ForeArm','Arm']){
        const n=joints.get(side+suffix);if(!n?.rotationQuaternion)continue;
        n.computeWorldMatrix(true);hand.computeWorldMatrix(true);
        const origin=n.getAbsolutePosition();const a=hand.getAbsolutePosition().subtract(origin);const b=target.subtract(origin);
        if(a.lengthSquared()<1e-8||b.lengthSquared()<1e-8)continue;
        a.normalize();b.normalize();const axis=B.Vector3.Cross(a,b);if(axis.lengthSquared()<1e-8)continue;
        const angle=Math.min(.22,Math.acos(Math.max(-1,Math.min(1,B.Vector3.Dot(a,b)))))*weight;
        const q=new B.Quaternion();n.getWorldMatrix().decompose(undefined,q);
        const m=new B.Matrix();q.conjugate().toRotationMatrix(m);
        const local=B.Vector3.TransformNormal(axis.normalize(),m).normalize();
        n.rotationQuaternion.multiplyInPlace(B.Quaternion.RotationAxis(local,angle));
      }
    },
    update(action, seconds, positionOffset = 0, synchronizedTime = null) {
      if (action !== active) {
        previous = new Map([...bind].map(([name, { node }]) => [name, node.rotationQuaternion.clone()]));
        previousHeight = currentHeight;
        previousSway = currentSway;
        active = action;
        elapsed = blend = 0;
      }
      const clip = clips[active] ?? clips.idle;
      elapsed += seconds;
      blend = Math.min(1, blend + seconds / (['sit','play','sleep','cuddleLeft','cuddleRight'].includes(active) ? .42 : .26));
      const eased = blend * blend * (3 - 2 * blend);
      const time = synchronizedTime ?? elapsed;
      const { height, sway = 0, joints: pose } = clip.pose((time / clip.duration) % 1);
      for (const name of jointNames) {
        const { node, rest, world, inverseWorld } = bind.get(name);
        const degrees = pose[name] ?? at();
        const target = B.Quaternion.RotationYawPitchRoll(
          degrees.y * Math.PI / 180, degrees.x * Math.PI / 180, degrees.z * Math.PI / 180);
        const rotation = rest.multiply(inverseWorld).multiply(target).multiply(world);
        node.rotationQuaternion.copyFrom(blend < 1
          ? B.Quaternion.Slerp(previous.get(name), rotation, eased) : rotation);
      }
      const grip = active==='play' || active==='cook' ? 1.4 : active==='wave' ? .25 : .7;
      for(const [node,{rest,axis,segment}] of fingers){
        const angle=(segment===1?12:segment===2?18:10)*grip*Math.PI/180;
        const target=rest.multiply(B.Quaternion.RotationAxis(axis,angle));
        node.rotationQuaternion.copyFrom(B.Quaternion.Slerp(node.rotationQuaternion,target,Math.min(1,seconds*8)));
      }
      currentHeight = previousHeight + (height + positionOffset - previousHeight) * eased;
      currentSway = previousSway + (sway - previousSway) * eased;
      hips.position.copyFrom(restHips).addInPlace(heightVector.scale(currentHeight))
        .addInPlace(swayVector.scale(currentSway));
    }
  };
}

export async function loadActor(B, { scene, name, url, height, spawn, shadows }) {
  const root = new B.TransformNode(name, scene);
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),60000);
  let blobUrl;let result;
  try{const response=await fetch(url,{signal:controller.signal});if(!response.ok)throw Error('Model download failed: '+response.status);blobUrl=URL.createObjectURL(await response.blob());result=await B.SceneLoader.ImportMeshAsync('', '', blobUrl, scene, undefined, '.glb');}
  finally{clearTimeout(timer);if(blobUrl)URL.revokeObjectURL(blobUrl);}
  const asset = result.meshes[0];
  asset.parent = root;
  const bounds = asset.getHierarchyBoundingVectors();
  const size = bounds.max.y - bounds.min.y;
  const skeleton = result.skeletons[0];
  if (!Number.isFinite(size) || size <= 0 || !skeleton
    || !result.meshes.some(mesh => mesh.skeleton === skeleton && mesh.numBoneInfluencers > 0)) {
    throw new Error(`${name} has no valid skin`);
  }
  // Measure the bind pose before scaling or moving the actor.
  const rig = createRig(B, skeleton);
  const scale = height / size;
  asset.scaling.scaleInPlace(scale);
  asset.position.y -= bounds.min.y * scale;
  for (const mesh of result.meshes) {
    mesh.isPickable = false;
    if (mesh.getTotalVertices() > 0) {
      shadows.addShadowCaster(mesh);
      mesh.alwaysSelectAsActiveMesh = true;
    }
  }
  root.position.copyFrom(spawn);
  return { name, root, rig, seatOffset: top => (top - asset.position.y) / scale - rig.hipHeight + .035,
    path: [], state: 'idle', arrival: null, seat: null };
}
