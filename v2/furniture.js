// Original scans from Poly Haven. The glTF manifests pin the published 1K maps.
const catalog = {
  sofa: { file: 'sofa_02', center: [0, .04, 2.2], size: [3.24, .79, 1.13],
    heading: Math.PI, action: 'sit', tint: [1, 1, 1] },
  table: { file: 'modern_coffee_table_02', center: [0, 0, .06], size: [1.69, .475, .77] },
  pillows: { file: 'throw_pillows_01', center: [0, .46, 2.51], size: [1.43, .3, .29],
    heading: Math.PI, action: 'sit', tint: [.78, .52, .7] },
  leftPlant: { file: 'potted_plant_04', center: [-3.37, 0, 2.58], size: [.56, .88, .55] },
  rightPlant: { file: 'potted_plant_04', center: [3.45, 0, 2.44], size: [.49, .72, .48] },
};

async function loadManifest(file) {
  const response = await fetch(new URL('./furniture/' + file + '.gltf', import.meta.url));
  if (!response.ok) throw new Error('Missing furniture manifest: ' + file);
  const manifest = await response.json();
  for (const image of manifest.images ?? []) {
    if (image.uri) image.uri = new URL(image.uri, response.url).href;
  }
  return JSON.stringify(manifest);
}

export async function furnishLivingRoom(B, scene, shadows, living, specs = catalog, prefix = "living prop ") {
  const containers = new Map();
  for (const { file } of Object.values(specs)) {
    if (!containers.has(file)) {
      containers.set(file, loadManifest(file).then(doc =>
        B.SceneLoader.LoadAssetContainerAsync('', 'data:' + doc, scene, undefined, '.gltf')));
    }
  }
  const results = await Promise.allSettled(Object.entries(specs).map(async ([key, spec]) => {
    const container = await containers.get(spec.file);
    const root = new B.TransformNode(prefix + key, scene);
    const instance = container.instantiateModelsToScene(name => key + ': ' + name, true);
    const content = new B.TransformNode(key + ' model', scene);
    content.parent = root;
    instance.rootNodes.forEach(node => { node.parent = content; });
    content.rotation.y = spec.heading ?? 0;
    const meshes = root.getChildMeshes();
    const boundedMeshes = meshes.filter(mesh => mesh.getTotalVertices?.());
    const { min, max } = content.getHierarchyBoundingVectors(true, mesh => mesh.getTotalVertices?.());
    const span = max.subtract(min);
    if (Math.min(span.x, span.y, span.z) <= 0 || !boundedMeshes.length) {
      root.dispose();
      throw new Error('Empty prop: ' + key);
    }
    const scale = spec.size.map((size, i) => size / span.asArray()[i]);
    root.scaling.set(...scale);
    const middle = min.add(max).scale(.5);
    root.position.set(spec.center[0] - middle.x * scale[0], spec.center[1] - min.y * scale[1],
      spec.center[2] - middle.z * scale[2]);
    for (const mesh of boundedMeshes) {
      mesh.receiveShadows = true;
      mesh.isPickable = Boolean(spec.action);
      mesh.metadata = spec.action ? { action: spec.action } : null;
      if (spec.tint && mesh.material?.albedoColor) mesh.material.albedoColor.set(...spec.tint);
      shadows.addShadowCaster(mesh);
    }
    living.meshes.push(root);
    root.setEnabled(false);
    return { key, root };
  }));
  for (const container of await Promise.allSettled(containers.values())) {
    if (container.status === 'fulfilled') {
      // Clones keep the source geometry and textures. The detached container adds no scene nodes.
      container.value.removeAllFromScene();
    }
  }

  return results.filter(outcome => outcome.status === 'fulfilled').map(outcome => outcome.value);
}
