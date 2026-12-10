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
  const stride = running ? 38 : 25;
  const knee = running ? 58 : 34;
  return { height: Math.abs(Math.cos(angle)) * (running ? .045 : .022), joints: {
    ...armsDown, Spine: at(running ? 12 : 3, -swing * 5), Spine2: at(0, swing * 4),
    LeftUpLeg: at(swing * stride), RightUpLeg: at(-swing * stride),
    LeftLeg: at(Math.max(0, swing) * knee), RightLeg: at(Math.max(0, -swing) * knee),
    LeftFoot: at(-swing * 9), RightFoot: at(swing * 9),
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

const clips = {
  idle: { duration: 3.8, pose: idle },
  walk: { duration: .9, pose: phase => locomotion(phase, false) },
  run: { duration: .65, pose: phase => locomotion(phase, true) },
  sit: { duration: 4, pose: phase => seated(phase, false) },
  play: { duration: 1.2, pose: phase => seated(phase, true) }
};

export function createRig(B, skeleton) {
  const jointNames = new Set(Object.values(clips).flatMap(clip => Object.keys(clip.pose(.2).joints)));
  const joints = new Map(skeleton.bones.map(bone => [bone.name.split(':').pop(), bone.getTransformNode()]));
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
  let active = 'idle';
  let elapsed = 0;
  let blend = 1;
  let previous = new Map();
  let previousHeight = 0;
  let currentHeight = 0;

  return {
    hipHeight,
    update(action, seconds, positionOffset = 0) {
      if (action !== active) {
        previous = new Map([...bind].map(([name, { node }]) => [name, node.rotationQuaternion.clone()]));
        previousHeight = currentHeight;
        active = action;
        elapsed = blend = 0;
      }
      const clip = clips[active];
      elapsed += seconds;
      blend = Math.min(1, blend + seconds / .26);
      const eased = blend * blend * (3 - 2 * blend);
      const { height, joints: pose } = clip.pose((elapsed / clip.duration) % 1);
      for (const name of jointNames) {
        const { node, rest, world, inverseWorld } = bind.get(name);
        const degrees = pose[name] ?? at();
        const target = B.Quaternion.RotationYawPitchRoll(
          degrees.y * Math.PI / 180, degrees.x * Math.PI / 180, degrees.z * Math.PI / 180);
        const rotation = rest.multiply(inverseWorld).multiply(target).multiply(world);
        node.rotationQuaternion.copyFrom(blend < 1
          ? B.Quaternion.Slerp(previous.get(name), rotation, eased) : rotation);
      }
      currentHeight = previousHeight + (height + positionOffset - previousHeight) * eased;
      hips.position.copyFrom(restHips).addInPlace(heightVector.scale(currentHeight));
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
