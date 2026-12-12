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
    ...armsDown, Hips: at(89), Spine: at(-2), Spine2: at(Math.sin(phase * Math.PI * 2) * .65),
    LeftUpLeg: at(-3,0,-3), RightUpLeg: at(-4,0,3), LeftLeg: at(5), RightLeg: at(7), LeftForeArm: at(-12), RightForeArm: at(-15), Head: at(-5,4)
  }};
}

function embrace(phase, forehead) {
  const approach = Math.max(0, Math.min(1, phase / .22, (1 - phase) / .24));
  const weight = approach * approach * (3 - 2 * approach);
  const breath = Math.sin(phase * Math.PI * 2) * weight;
  return { height: -.008 * weight + breath * .004, joints: {
    ...armsDown, Spine: at((forehead?12:5) * weight), Spine2: at((forehead?15:6) * weight),
    Head: at((forehead ? 30 : -3) * weight + breath, (forehead ? -8 : -13) * weight),
    LeftArm: at(-55 * weight, 15 * weight, -23 + 15 * weight),
    RightArm: at(-53 * weight, -16 * weight, 23 - 15 * weight),
    LeftForeArm: at(-7 - 45 * weight, 0, -25 * weight),
    RightForeArm: at(-7 - 49 * weight, 0, 22 * weight)
  }};
}

function slowDance(phase, other) {
  const sway = Math.sin(phase * Math.PI * 2) * (other ? -1 : 1);
  const transfer = Math.abs(sway);
  return { height: -.016 + transfer * .011, sway: sway * .026, joints: {
    ...armsDown, Hips: at(0, 4 * sway, 2 * sway),
    Spine: at(4, -3 * sway, -3 * sway), Spine2: at(0, 3 * sway, sway),
    Head: at(-2 - transfer, 4 * sway, 2 * sway),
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

function social(phase, kind) {
  const envelope = Math.sin(Math.PI * phase);
  const beat = Math.sin(phase * Math.PI * (kind === 'laugh' ? 8 : 4)) * envelope;
  const pose = { height: 0, joints: { ...armsDown, Spine2: at(-beat * 3),
    Head: at(beat * 5, beat * 3) } };
  if (kind !== 'laugh') {
    pose.joints.RightArm = at(-25 * envelope, 0, 23 - 10 * envelope);
    pose.joints.RightForeArm = at(-9 - (kind === 'blow' ? 88 : 36) * envelope);
    pose.joints.RightHand = at(-12 * beat, 0, beat * 12);
  }
  return pose;
}

function kissPose(phase, cheek, giver) {
  const ease = Math.max(0, Math.min(1, phase / .27, (1 - phase) / .28));
  const amount = ease * ease * (3 - 2 * ease);
  return { height: giver ? -.065 * amount : 0, joints: {
    ...armsDown,
    Spine: at((giver ? 13 : -7) * amount),
    Spine2: at((giver ? 10 : 4) * amount),
    Head: at((giver ? 23 : -18) * amount, (giver ? -12 : cheek ? 37 : 12) * amount,
      (giver ? -8 : 7) * amount),
    LeftUpLeg: at(giver ? -28 * amount : 0), RightUpLeg: at(giver ? -28 * amount : 0),
    LeftLeg: at(giver ? 58 * amount : 0), RightLeg: at(giver ? 58 * amount : 0),
    LeftFoot: at(giver ? -30 * amount : 0), RightFoot: at(giver ? -30 * amount : 0),
    LeftArm: at(-15 * amount, 0, -23),
    RightArm: at(-9 * amount, 0, 23)
  }};
}

const clips = {
  wash: { duration: 1.1, pose: phase => {
    const rub = Math.sin(phase * Math.PI * 2);
    return { height: 0, joints: { ...armsDown, Spine: at(9), Head: at(18),
      LeftArm: at(-31, 10, -13), RightArm: at(-31, -10, 13),
      LeftForeArm: at(-56, 0, -9), RightForeArm: at(-56 + rub * 13, 0, 9),
      RightHand: at(0, rub * 18) } };
  } },
  talk: { duration: 4, pose: phase => social(phase, 'talk') },
  laugh: { duration: 3, pose: phase => social(phase, 'laugh') },
  blow: { duration: 2.7, pose: phase => social(phase, 'blow') },
  kiss: { duration: 3.1, pose: phase => kissPose(phase, false, true) },
  kissReceive: { duration: 3.1, pose: phase => kissPose(phase, false, false) },
  cheek: { duration: 3.1, pose: phase => kissPose(phase, true, true) },
  cheekReceive: { duration: 3.1, pose: phase => kissPose(phase, true, false) },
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

export function createRig(B, skeleton, avatarName) {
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

  // The imported left and right elbow bones do not share a local flex axis.
  // Derive each hinge from its actual forearm-to-wrist direction in the bind pose.
  const elbowHinges = new Map();
  for (const side of ['Left', 'Right']) {
    const name = side + 'ForeArm';
    const { node, inverseWorld } = bind.get(name);
    const wrist = joints.get(side + 'Hand');
    wrist.computeWorldMatrix(true);
    const direction = wrist.getAbsolutePosition().subtract(node.getAbsolutePosition()).normalize();
    const hinge = B.Vector3.Cross(direction, B.Axis.Z);
    if (hinge.lengthSquared() > 1e-6) {
      const matrix = B.Matrix.Identity();
      inverseWorld.toRotationMatrix(matrix);
      elbowHinges.set(name, B.Vector3.TransformNormal(hinge.normalize(), matrix).normalize());
    }
  }

  // Front-surface points sampled on each source mesh in glTF bind-space meters.
  const faceSamples = {
    Sofia: { lips: [.0015,.8785,.0607], cheek: [-.018,.8955,.0558], forehead: [.0005,.935,.0583] },
    Ismail: { lips: [0,.894,.0491], cheek: [-.0225,.9125,.0371], forehead: [.001,.9515,.0442] }
  };
  const head = joints.get('Head');
  const faceLocal = new Map();
  if (faceSamples[avatarName]) {
    const inverse = head.computeWorldMatrix(true).clone().invert();
    for (const [landmark, position] of Object.entries(faceSamples[avatarName])) {
      faceLocal.set(landmark, B.Vector3.TransformCoordinates(new B.Vector3(...position), inverse));
    }
  }
  function facePoint(landmark) {
    const local = faceLocal.get(landmark);
    return local ? B.Vector3.TransformCoordinates(local, head.computeWorldMatrix(true)) : null;
  }

  const hips = bind.get('Hips').node;
  const restHips = hips.position.clone();
  const parentInverse = hips.parent.computeWorldMatrix(true).clone().invert();
  const hipHeight = hips.getAbsolutePosition().y;
  const heightVector = B.Vector3.TransformNormal(B.Axis.Y, parentInverse);
  const swayVector = B.Vector3.TransformNormal(B.Axis.X, parentInverse);
  const footContacts = ['Left','Right'].map(side => joints.get(side+'ToeBase') ?? joints.get(side+'Foot'))
    .filter(Boolean).map(node => {
      const matrix = node.computeWorldMatrix(true);
      const point = matrix.getTranslation();
      point.y = 0;
      return {node, local: B.Vector3.TransformCoordinates(point, matrix.clone().invert())};
    });
  const floorActions = new Set(['idle','dance','dancePartner','slow','slowPartner','hug','holdLeft','holdRight',
    'forehead','kiss','kissReceive','cheek','cheekReceive']);
  let currentSway = 0;
  let previousSway = 0;
  let active = 'idle';
  let elapsed = 0;
  let blend = 1;
  let previous = new Map();
  let previousHeight = 0;
  let currentHeight = 0;

  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  function aimJoint(node, from, to, limit) {
    const normal = B.Vector3.Cross(from, to);
    if (normal.lengthSquared() < 1e-9) return;
    const angle = Math.min(limit, Math.atan2(normal.length(), B.Vector3.Dot(from, to)));
    const worldAxis = normal.normalize();
    const inverse = node.computeWorldMatrix(true).clone().invert();
    const localAxis = B.Vector3.TransformNormal(worldAxis, inverse).normalize();
    node.rotationQuaternion.multiplyInPlace(B.Quaternion.RotationAxis(localAxis, angle)).normalize();
  }

  function reachSofia(side, target, weight) {
    const upper = joints.get(side + 'Arm');
    const lower = joints.get(side + 'ForeArm');
    const wrist = joints.get(side + 'Hand');
    const shoulder = upper.computeWorldMatrix(true).getTranslation();
    const elbow = lower.computeWorldMatrix(true).getTranslation();
    const hand = wrist.computeWorldMatrix(true).getTranslation();
    const upperLength = B.Vector3.Distance(elbow, shoulder);
    const lowerLength = B.Vector3.Distance(hand, elbow);
    const goal = B.Vector3.Lerp(hand, target, clamp(weight, 0, 1));
    const delta = goal.subtract(shoulder);
    if (delta.lengthSquared() < 1e-8 || Math.min(upperLength, lowerLength) < 1e-4) return;
    const direction = delta.normalizeToNew();

    // Preserve the authored elbow plane. If the arm is nearly straight, use
    // the avatar's downward direction projected onto the reach plane.
    const project = vector => vector.subtract(direction.scale(B.Vector3.Dot(vector, direction)));
    const pole = project(elbow.subtract(shoulder));
    if (pole.lengthSquared() < 1e-5) pole.copyFrom(project(new B.Vector3(0, -1, 0)));
    if (pole.lengthSquared() < 1e-5) pole.copyFrom(project(B.Axis.Z));
    pole.normalize();

    // Keep flexion within the physical range, including at unreachable targets.
    const rayLength = angle => Math.sqrt(upperLength ** 2 + lowerLength ** 2
      + 2 * upperLength * lowerLength * Math.cos(angle));
    const distance = clamp(delta.length(), rayLength(2.24), rayLength(.12));
    const along = (upperLength ** 2 + distance ** 2 - lowerLength ** 2) / (2 * distance);
    const bend = Math.sqrt(Math.max(0, upperLength ** 2 - along ** 2));
    const desiredElbow = shoulder.add(direction.scale(along)).addInPlace(pole.scale(bend));
    const desiredWrist = shoulder.add(direction.scale(distance));
    aimJoint(upper, elbow.subtract(shoulder), desiredElbow.subtract(shoulder), .68);
    const movedElbow = lower.computeWorldMatrix(true).getTranslation();
    const movedHand = wrist.computeWorldMatrix(true).getTranslation();
    aimJoint(lower, movedHand.subtract(movedElbow), desiredWrist.subtract(movedElbow), .72);
  }

  return {
    hipHeight,
    facePoint,
    alignFace(landmark, target, weight) {
      for (const [name, limit] of [['Spine2', .22], ['Head', .13]]) {
        const node = joints.get(name);
        const point = facePoint(landmark);
        if (!point || !node?.rotationQuaternion) return;
        const matrix = node.computeWorldMatrix(true);
        const origin = node.getAbsolutePosition();
        const current = point.subtract(origin).normalize();
        const desired = target.subtract(origin).normalize();
        const normal = B.Vector3.Cross(current, desired);
        if (normal.lengthSquared() < 1e-7) continue;
        const angle = Math.min(limit, Math.acos(Math.min(1, Math.max(-1, B.Vector3.Dot(current, desired)))));
        const rotation = new B.Quaternion();
        matrix.decompose(undefined, rotation);
        const inverse = B.Matrix.Identity();
        rotation.conjugate().toRotationMatrix(inverse);
        const axis = B.Vector3.TransformNormal(normal.normalize(), inverse).normalize();
        node.rotationQuaternion.multiplyInPlace(B.Quaternion.RotationAxis(axis, angle * weight));
      }
    },
    jointPosition(name) { const n=joints.get(name); if(!n)return null; n.computeWorldMatrix(true); return n.getAbsolutePosition().clone(); },
    handPosition(side) { const n=joints.get(side+'Hand'); return n?.computeWorldMatrix(true) && n.getAbsolutePosition().clone(); },
    reachHand(side,target,weight=.65) {
      const hand=joints.get(side+'Hand');
      if(!hand||!target)return;
      if (avatarName === 'Sofia') { reachSofia(side, target, weight); return; }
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
        const hinge = elbowHinges.get(name);
        const physiological = hinge && (avatarName === 'Sofia' ||
          ['idle','walk','run','talk','laugh','blow','kiss','kissReceive','cheek','cheekReceive'].includes(active));
        const flexion = Math.min(112, Math.max(0, -degrees.x));
        const rotation = physiological
          ? rest.multiply(B.Quaternion.RotationAxis(hinge, flexion * Math.PI / 180))
          : rest.multiply(inverseWorld).multiply(target).multiply(world);
        node.rotationQuaternion.copyFrom(blend < 1
          ? B.Quaternion.Slerp(previous.get(name), rotation, eased) : rotation);
      }
      const grip = active==='play' || active==='cook' ? 1.4 : active==='wave' ? .25 : .48;
      for(const [node,{rest,axis,segment}] of fingers){
        const angle=(segment===1?12:segment===2?18:10)*grip*Math.PI/180;
        const target=rest.multiply(B.Quaternion.RotationAxis(axis,angle));
        node.rotationQuaternion.copyFrom(B.Quaternion.Slerp(node.rotationQuaternion,target,Math.min(1,seconds*8)));
      }
      currentHeight = previousHeight + (height + positionOffset - previousHeight) * eased;
      currentSway = previousSway + (sway - previousSway) * eased;
      hips.position.copyFrom(restHips).addInPlace(heightVector.scale(currentHeight))
        .addInPlace(swayVector.scale(currentSway));
      if (avatarName === 'Sofia' && floorActions.has(active) && footContacts.length === 2) {
        const floorError = Math.min(...footContacts.map(({node, local}) =>
          B.Vector3.TransformCoordinates(local, node.computeWorldMatrix(true)).y));
        const correction = new B.Vector3(0, -clamp(floorError, -.035, .035) * eased, 0);
        hips.position.addInPlace(B.Vector3.TransformNormal(correction, hips.parent.computeWorldMatrix(true).clone().invert()));
      }
    }
  };
}

export async function loadActor(B, { scene, name, url, height, spawn, shadows }) {
  const root = new B.TransformNode(name, scene);
  const result = await B.SceneLoader.ImportMeshAsync('', '', url, scene, undefined, '.glb');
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
  const rig = createRig(B, skeleton, name);
  const scale = height / size;
  asset.scaling.scaleInPlace(scale);
  asset.position.y -= bounds.min.y * scale;
  const faceTextures = new Set();
  for (const mesh of result.meshes) {
    mesh.isPickable = false;
    if (name === 'Sofia' && mesh.material?.albedoTexture) faceTextures.add(mesh.material.albedoTexture);
    if (mesh.getTotalVertices() > 0) {
      shadows.addShadowCaster(mesh);
      mesh.alwaysSelectAsActiveMesh = true;
    }
  }
  for (const texture of faceTextures) texture.anisotropicFilteringLevel = 8;
  root.position.copyFrom(spawn);
  return { name, root, rig, seatOffset: top => (top - asset.position.y) / scale - rig.hipHeight + .035,
    path: [], state: 'idle', arrival: null, seat: null };
}
