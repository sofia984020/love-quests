import { furnishLivingRoom } from './furniture.js';

const details = {
  'Cream ottoman': { file: 'Ottoman_01', size: [.70, .46, .65], tint: [1, .87, .73], action: 'ottoman' },
  'Velvet accent chair': { file: 'modern_arm_chair_01', size: [.78, .94, .79],
    tint: [.75, .38, .49], heading: Math.PI, action: 'accentChair' },
  'Bookshelf': { file: 'wooden_bookshelf_worn', size: [.95, 1.7, .38], action: 'bookshelf' },
  'Vintage radio': { file: 'vintage_radio_transceiver', size: [.64, .36, .35], action: 'radio' }
};

export function canRotatePlacedFurniture(name) {
  return Object.hasOwn(details, name);
}

export function createPlacedFurniture(B, scene, shadows, currentRoom) {
  const entries = new Map();
  let save;
  let disposed = false;
  const refresh = (data = save) => {
    save = data;
    if (!save || disposed) return;
    const room = currentRoom();
    const wanted = new Map((save.furniture ?? [])
      .filter(item => item.room === room.label && canRotatePlacedFurniture(item.name))
      .map(item => [item.name, item]));
    for (const [name, entry] of entries) {
      if (entry.footprint) {
        const index = entry.room.obstacles.indexOf(entry.footprint);
        if (index >= 0) entry.room.obstacles.splice(index, 1);
        entry.footprint = null;
      }
      entry.model?.setEnabled(false);
      if (!wanted.has(name) || !entry.model) continue;
      const item = wanted.get(name);
      const spec = details[name];
      const turns = Number.isInteger(item.turns) ? ((item.turns % 4) + 4) % 4 : 0;
      const halfX = spec.size[turns % 2 ? 2 : 0] / 2 + .16;
      const halfZ = spec.size[turns % 2 ? 0 : 2] / 2 + .16;
      const x = Math.max(-4.15 + halfX, Math.min(4.15 - halfX, (450 - item.x) / 83));
      const z = Math.max(-2.95 + halfZ, Math.min(3.15 - halfZ, (430 - item.y) / 24));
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
      // Keep these nodes separate from the room's fixed prop list. The save controls visibility.
      void furnishLivingRoom(B, scene, shadows, { meshes: [] }, { [name]: spec }, 'purchased prop ')
        .then(([result]) => {
          if (!result) return;
          if (disposed) { result.root.dispose(); return; }
          const normalized = result.root;
          const anchor = new B.TransformNode('furniture placement ' + name, scene);
          normalized.parent = anchor;
          normalized.setEnabled(true);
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
