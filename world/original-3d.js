// Our Little World 3D renderer.
// Mounts the full Babylon.js home (v2: skeletal Sofia/Ismail, interiors, lighting, cat)
// inside the original game's stage and keeps it in sync with the world's room tabs and activities.
const ROOM_KEYS = {
  'Living room': 'living', Kitchen: 'kitchen', Bedroom: 'bedroom',
  Bathroom: 'bathroom', Balcony: 'balcony', 'Hotel balcony': 'balcony'
};
const ACTION_MAP = {
  hug: 'hug', dance: 'dance', slow: 'slow', kiss: 'forehead', forehead: 'forehead',
  holdHands: 'hold', hold: 'hold', cuddle: 'cuddle', wave: 'wave', run: 'run', idle: 'stand', stand: 'stand',
  ottoman: 'ottoman', accentChair: 'accentChair', sleep: 'sleep', dine: 'eat', eat: 'eat', cook: 'cook', coffee: 'coffee', sit: 'sit', tv: 'tv', play: 'play', cat: 'cat'
};

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const timeout = setTimeout(() => {
      script.remove();
      reject(new Error('The 3D engine took too long to download.'));
    }, 12000);
    script.src = src;
    script.onload = () => { clearTimeout(timeout); resolve(); };
    script.onerror = () => { clearTimeout(timeout); reject(new Error('The 3D engine could not download.')); };
    document.head.append(script);
  });
}

const CONTROLS = `
<div class="lq3d-hidden" hidden>
  <h1 id="room-title"></h1>
  <button data-room="living"></button><button data-room="kitchen"></button><button data-room="bedroom"></button>
  <button data-room="bathroom"></button><button data-room="balcony"></button><button data-room="garden"></button>
  ${['cook', 'coffee', 'eat', 'sleep', 'unwind', 'view', 'sunbathe', 'grill'].map(n => `<button data-station="${n}"></button>`).join('')}
  <select id="recipe"><option value="breakfast"></option><option value="lunch"></option><option value="dinner"></option></select>
  ${['sit', 'tv', 'play', 'cuddle', 'hold', 'dance', 'slow', 'hug', 'forehead', 'stand', 'wave', 'cat', 'run'].map(n => `<button data-action="${n}"></button>`).join('')}
  <button data-character="0"></button><button data-character="1"></button>
  <div id="arcade" hidden><button data-direction="-1"></button><output id="arcade-score"></output><button data-direction="1"></button></div>
  <output id="house-clock"></output><p id="graphics-help"></p><a id="compatibility-link"></a><aside></aside>
</div>
<select id="lighting" class="lq3d-light" aria-label="Lighting">
  <option value="auto">Day &amp; night</option><option value="day">Daylight</option>
  <option value="sunset">Sunset</option><option value="night">Night</option>
</select>`;

export function supports3DRoom(room) {
  return Object.hasOwn(ROOM_KEYS, room);
}

export async function mountOriginal3D(stage, context, state, onFloor, onContext) {
  if (!window.BABYLON) await loadScript('https://cdn.jsdelivr.net/npm/babylonjs@7.54.3/babylon.js');
  const B = window.BABYLON;
  if (!B.SceneLoader.IsPluginForExtensionAvailable('.glb')) {
    await loadScript('https://cdn.jsdelivr.net/npm/babylonjs-loaders@7.54.3/babylonjs.loaders.min.js');
  }
  window.__LQ_EMBEDDED__ = true;

  const host = document.createElement('div');
  host.className = 'lq3d-host';
  host.style.cssText = 'position:absolute;inset:0;z-index:2';
  host.innerHTML = CONTROLS + '<canvas style="width:100%;height:100%;display:block;touch-action:none"></canvas><p class="lq3d-status" role="status">Loading the 3D room…</p>';
  const style = document.createElement('style');
  style.textContent = '.lq3d-light{position:absolute;top:8px;right:8px;font:12px system-ui;color:#fff;background:#2b1d2fcc;border:1px solid #7d5a72;border-radius:8px;padding:4px 6px}' +
    '.lq3d-status{position:absolute;left:8px;bottom:6px;right:8px;margin:0;font:12px system-ui;color:#f4d6e4;text-shadow:0 1px 3px #000;pointer-events:none}.lq3d-hidden{display:none}';
  host.append(style);
  stage.append(host);
  const canvas = host.querySelector('canvas');
  const status = host.querySelector('.lq3d-status');

  let handle;
  try {
    const { mountHome } = await import('../v2/room.js?v=controls5');
    handle = await mountHome({ root: host, canvas, status, db: context.db, onFloor, onContext });
  } catch (error) {
    host.remove();
    throw error;
  }
  if (!handle) { host.remove(); throw new Error("This browser could not start 3D."); }
  const selectActor = () => handle.setActive(context.name() === 'Ismail' ? 1 : 0);
  selectActor();
  const syncRoom = save => {
    const key = ROOM_KEYS[save?.room];
    if (key && handle.roomKey() !== key) handle.changeRoom(key);
    handle.setWorldState(save);
  };
  syncRoom(state);
  const toolbar = document.createElement('div');
  toolbar.style.cssText = 'position:absolute;top:8px;left:8px;display:flex;gap:5px;z-index:3';
  const originalOverflow = document.body.style.overflow;
  let expanded = false;
  function addControl(label, glyph, select) {
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = glyph;
    control.setAttribute('aria-label', label);
    control.style.cssText = 'min-width:38px;min-height:38px;padding:4px 8px;border:1px solid #825c78;border-radius:8px;background:#2b1d2f;color:#fff';
    control.addEventListener('click', select);
    toolbar.append(control);
    return control;
  }
  addControl('Zoom in', '+', () => handle.zoom(.8));
  addControl('Zoom out', '−', () => handle.zoom(1.25));
  const expand = addControl('Expand 3D room', '⛶', () => setExpanded(!expanded));
  function setExpanded(value) {
    expanded = value;
    host.style.cssText = value
      ? 'position:fixed;inset:0;z-index:1000;background:#130e1b' : 'position:absolute;inset:0;z-index:2';
    document.body.style.overflow = value ? 'hidden' : originalOverflow;
    expand.setAttribute('aria-label', value ? 'Close expanded 3D room' : 'Expand 3D room');
    expand.setAttribute('aria-pressed', String(value));
    handle.resize();
  }
  const escape = event => { if (event.key === 'Escape' && expanded) setExpanded(false); };
  document.addEventListener('keydown', escape);
  host.append(toolbar);


  return {
    refresh(save) { selectActor(); syncRoom(save); },
    action(name) {
      selectActor();
      const mapped = ACTION_MAP[name];
      if (mapped) { try { handle.selectAction(mapped); } catch (e) { console.warn('3D action unavailable here', name, e.message); } }
    },
    walk() { /* floor taps are handled directly by the 3D scene */ },
    dispose() {
      document.removeEventListener('keydown', escape);
      if (expanded) document.body.style.overflow = originalOverflow;
      handle.dispose();
      host.remove();
    }
  };
}
