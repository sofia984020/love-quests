import { furnishLivingRoom } from './furniture.js';
import { createCatalogDecor } from './catalog-decor.js';

const details = {
  'Velvet sofa': { file: 'sofa_02', size: [3.24,.79,1.13], heading: Math.PI, tint: [1,1,1] },
  'Beach parasol': { size: [2.1,2.25,2.1] },
  'Gold lamp': { size: [1,2,.52] },
  'Marble table': { size: [1.72,.55,.77] },
  'Burgundy bed': { size: [2.95,1.48,2.85] },
  'Monstera': { file: 'potted_plant_04', size: [.57,.88,.57] },
  'Wicker lounge': { size: [2.48,.91,.99] },
  'PlayStation setup': { size: [2.38,1.76,.62] },
  'Record player': { size: [1.86,1.25,.62], action: 'music' },
  'Marble dining table': { size: [1.8,1.03,1.8] },
  'Coffee machine': { size: [.69,1.22,.66] },
  'Luxury vanity': { size: [2.37,2.06,1.2] },
  'Balcony swing': { size: [1.8,1.88,.9] },
  'Persian cat bed': { size: [.74,.2,.59] },
  'Mint tea trolley': { size: [.84,1.06,.55], action: 'teaTrolley' },
  'Flower arranging table': { size: [.84,1.28,.55], action: 'flowers' },
  'Cast-iron fireplace': { size: [.94,1.05,.59], action: 'fireplace' },
  'Cream ottoman': { file: 'Ottoman_01', size: [.70, .46, .65], tint: [1, .87, .73], action: 'ottoman' },
  'Velvet accent chair': { size: [.91,1.01,.87], action: 'accentChair' },
  'Bookshelf': { size: [.95, 1.7, .38], action: 'bookshelf' },
  'Vintage radio': { file: 'vintage_radio_transceiver', size: [.64, .36, .35], action: 'radio' }
};

export function placementFootprint(name, x, y, turns = 0) {
  const [width, , depth] = details[name].size;
  const halfX = (turns % 2 ? depth : width) / 2 + .16;
  const halfZ = (turns % 2 ? width : depth) / 2 + .16;
  return { halfX, halfZ,
    centerX: Math.max(-4.15 + halfX, Math.min(4.15 - halfX, (450 - x) / 83)),
    centerZ: Math.max(-2.95 + halfZ, Math.min(3.15 - halfZ, (430 - y) / 24)) };
}

export function canRotatePlacedFurniture(name) {
  return Object.hasOwn(details, name);
}

export function createPlacedFurniture(B, scene, shadows, rooms, shouldInstantiate = () => true, showpieces, screenMaterial) {
  const sources = { 'Burgundy bed': rooms.bedroom, 'Wicker lounge': rooms.balcony,
    'Marble dining table': rooms.kitchen, 'Coffee machine': rooms.kitchen, 'Luxury vanity': rooms.bathroom };
  const build = createCatalogDecor(B, scene, name => (sources[name] ?? rooms.living).meshes, showpieces, screenMaterial);
  const entries = new Map();
  let save;
  let disposed = false;
  const refresh = (data = save) => {
    save = data;
    if (!save || disposed) return;
    const wanted = new Map((save.furniture ?? []).flatMap(item => {
      const room = Object.values(rooms).find(space => space.label === item.room);
      return room && canRotatePlacedFurniture(item.name) && shouldInstantiate(item.name, room)
        ? [[item.name, { item, room }]] : [];
    }));
    for (const [name, entry] of entries) {
      if (entry.footprint) {
        const index = entry.room.obstacles.indexOf(entry.footprint);
        if (index >= 0) entry.room.obstacles.splice(index, 1);
        entry.footprint = null;
      }
      entry.model?.setEnabled(false);
      if (!wanted.has(name) || !entry.model) continue;
      const { item, room } = wanted.get(name);
      entry.model.parent = room.anchor;
      const turns = Number.isInteger(item.turns) ? ((item.turns % 4) + 4) % 4 : 0;
      const {centerX: x, centerZ: z, halfX, halfZ} = placementFootprint(name, item.x, item.y, turns);
      entry.model.position.set(x, 0, z);
      entry.model.rotation.y = turns * Math.PI / 2;
      entry.footprint = { minX: x - halfX, maxX: x + halfX, minZ: z - halfZ, maxZ: z + halfZ };
      entry.room = room;
      room.obstacles.push(entry.footprint);
      entry.model.setEnabled(true);
    }
    for (const name of wanted.keys()) {
      if (entries.has(name)) continue;
      const entry = {};
      entries.set(name, entry);
      const spec = { ...details[name], center: [0, 0, 0] };
      const fallback = () => {
        const anchor = new B.TransformNode('furniture placement ' + name, scene);
        build(name, anchor);
        for (const mesh of anchor.getChildMeshes()) {
          mesh.receiveShadows = true;
          mesh.isPickable = true;
          mesh.metadata = { ...mesh.metadata, action: mesh.metadata?.action ?? spec.action, furnitureName: name };
          shadows.addShadowCaster(mesh);
        }
        entry.model = anchor;
        queueMicrotask(() => refresh());
      };
      if (!spec.file) { fallback(); continue; }
      // Keep these nodes separate from the room's fixed prop list. The save controls visibility.
      void furnishLivingRoom(B, scene, shadows, { meshes: [] }, { [name]: spec }, 'purchased prop ')
        .then(([result]) => {
          if (!result) { if (!disposed) fallback(); return; }
          if (disposed) { result.root.dispose(); return; }
          const normalized = result.root;
          const anchor = new B.TransformNode('furniture placement ' + name, scene);
          normalized.parent = anchor;
          normalized.setEnabled(true);
          for (const mesh of anchor.getChildMeshes()) {
            mesh.isPickable = true;
            mesh.metadata = { ...mesh.metadata, furnitureName: name };
          }
          entry.model = anchor;
          refresh();
        });
    }
  };

  return {
    refresh,
    get(name) { return entries.get(name)?.model; },
    dispose() { disposed = true; }
  };
}
