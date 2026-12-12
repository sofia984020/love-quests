import { familyStage, startFamily, welcomeBaby, careForBaby } from './family.js?v=evening-home1';
import { canRotatePlacedFurniture } from '../v2/placed-furniture.js?v=evening-home1';
import {mountOriginal3D, supports3DRoom} from './original-3d.js?v=evening-home1';
import { dishArt, recipes, mountCooking } from "./cooking.js?v=room-polish";
import { roomRadio, radioStations } from "./radio.js?v=evening-home1";
import { furnitureFootprints, planWalk, stepWalk } from "./movement.js";
import {
  rooms,
  furniture,
  wardrobeFor,
  outfitRow,
  catalogItem,
  worldStorage,
} from "./save.js?v=evening-home1";

const assets = "world/assets/";
const extraFurniture = [
  "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22180%22%20height%3D%22160%22%20viewBox%3D%220%200%20180%20160%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22m%22%3E%3Cstop%20stop-color%3D%22%23fff7eb%22%2F%3E%3Cstop%20offset%3D%22.5%22%20stop-color%3D%22%23c6b9ae%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23fff%22%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%22g%22%3E%3Cstop%20stop-color%3D%22%2340383c%22%2F%3E%3Cstop%20offset%3D%22.5%22%20stop-color%3D%22%23b4a69a%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23342b30%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Cpath%20d%3D%22M35%2065V145M145%2065V145M12%2095V150M168%2095V150%22%20stroke%3D%22%23a78348%22%20stroke-width%3D%227%22%2F%3E%3Crect%20x%3D%225%22%20y%3D%2240%22%20width%3D%2230%22%20height%3D%2265%22%20rx%3D%2210%22%20fill%3D%22%2370283e%22%2F%3E%3Crect%20x%3D%22145%22%20y%3D%2240%22%20width%3D%2230%22%20height%3D%2265%22%20rx%3D%2210%22%20fill%3D%22%2370283e%22%2F%3E%3Cellipse%20cx%3D%2290%22%20cy%3D%2265%22%20rx%3D%2268%22%20ry%3D%2225%22%20fill%3D%22url(%23m)%22%20stroke%3D%22%23b99b61%22%20stroke-width%3D%223%22%2F%3E%3Cellipse%20cx%3D%2265%22%20cy%3D%2265%22%20rx%3D%2215%22%20ry%3D%228%22%20fill%3D%22%23fff%22%2F%3E%3Cellipse%20cx%3D%22115%22%20cy%3D%2265%22%20rx%3D%2215%22%20ry%3D%228%22%20fill%3D%22%23fff%22%2F%3E%3C%2Fsvg%3E",
  "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22180%22%20height%3D%22160%22%20viewBox%3D%220%200%20180%20160%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22m%22%3E%3Cstop%20stop-color%3D%22%23fff7eb%22%2F%3E%3Cstop%20offset%3D%22.5%22%20stop-color%3D%22%23c6b9ae%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23fff%22%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%22g%22%3E%3Cstop%20stop-color%3D%22%2340383c%22%2F%3E%3Cstop%20offset%3D%22.5%22%20stop-color%3D%22%23b4a69a%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23342b30%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20x%3D%2230%22%20y%3D%2220%22%20width%3D%22120%22%20height%3D%22125%22%20rx%3D%2214%22%20fill%3D%22url(%23g)%22%2F%3E%3Crect%20x%3D%2245%22%20y%3D%2250%22%20width%3D%2290%22%20height%3D%2275%22%20rx%3D%225%22%20fill%3D%22%2329232a%22%2F%3E%3Crect%20x%3D%2265%22%20y%3D%2288%22%20width%3D%2245%22%20height%3D%2230%22%20rx%3D%228%22%20fill%3D%22%23fff%22%2F%3E%3Ccircle%20cx%3D%2290%22%20cy%3D%2235%22%20r%3D%226%22%20fill%3D%22%23b99b61%22%2F%3E%3C%2Fsvg%3E",
  "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22180%22%20height%3D%22160%22%20viewBox%3D%220%200%20180%20160%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22m%22%3E%3Cstop%20stop-color%3D%22%23fff7eb%22%2F%3E%3Cstop%20offset%3D%22.5%22%20stop-color%3D%22%23c6b9ae%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23fff%22%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%22g%22%3E%3Cstop%20stop-color%3D%22%2340383c%22%2F%3E%3Cstop%20offset%3D%22.5%22%20stop-color%3D%22%23b4a69a%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23342b30%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20x%3D%2225%22%20y%3D%2275%22%20width%3D%22130%22%20height%3D%2238%22%20rx%3D%225%22%20fill%3D%22url(%23m)%22%2F%3E%3Cpath%20d%3D%22M35%20110V155M145%20110V155%22%20stroke%3D%22%23b99b61%22%20stroke-width%3D%228%22%2F%3E%3Cellipse%20cx%3D%2290%22%20cy%3D%2243%22%20rx%3D%2238%22%20ry%3D%2240%22%20fill%3D%22%23aabac5%22%20stroke%3D%22%23b99b61%22%20stroke-width%3D%227%22%2F%3E%3C%2Fsvg%3E",
  "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22180%22%20height%3D%22160%22%20viewBox%3D%220%200%20180%20160%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22m%22%3E%3Cstop%20stop-color%3D%22%23fff7eb%22%2F%3E%3Cstop%20offset%3D%22.5%22%20stop-color%3D%22%23c6b9ae%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23fff%22%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%22g%22%3E%3Cstop%20stop-color%3D%22%2340383c%22%2F%3E%3Cstop%20offset%3D%22.5%22%20stop-color%3D%22%23b4a69a%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23342b30%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20x%3D%2225%22%20y%3D%225%22%20width%3D%22130%22%20height%3D%22150%22%20rx%3D%225%22%20fill%3D%22%2349302a%22%20stroke%3D%22%23b99b61%22%20stroke-width%3D%224%22%2F%3E%3Crect%20x%3D%2234%22%20y%3D%2220%22%20width%3D%22112%22%20height%3D%2235%22%20fill%3D%22%23241b20%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2224%22%20width%3D%2212%22%20height%3D%2229%22%20rx%3D%222%22%20fill%3D%22%2370283e%22%2F%3E%3Crect%20x%3D%2255%22%20y%3D%2224%22%20width%3D%2212%22%20height%3D%2229%22%20rx%3D%222%22%20fill%3D%22%23b99b61%22%2F%3E%3Crect%20x%3D%2272%22%20y%3D%2224%22%20width%3D%2212%22%20height%3D%2229%22%20rx%3D%222%22%20fill%3D%22%23d8c5aa%22%2F%3E%3Crect%20x%3D%2289%22%20y%3D%2224%22%20width%3D%2212%22%20height%3D%2229%22%20rx%3D%222%22%20fill%3D%22%2370283e%22%2F%3E%3Crect%20x%3D%22106%22%20y%3D%2224%22%20width%3D%2212%22%20height%3D%2229%22%20rx%3D%222%22%20fill%3D%22%23b99b61%22%2F%3E%3Crect%20x%3D%22123%22%20y%3D%2224%22%20width%3D%2212%22%20height%3D%2229%22%20rx%3D%222%22%20fill%3D%22%23d8c5aa%22%2F%3E%3Crect%20x%3D%2234%22%20y%3D%2265%22%20width%3D%22112%22%20height%3D%2235%22%20fill%3D%22%23241b20%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%2269%22%20width%3D%2212%22%20height%3D%2229%22%20rx%3D%222%22%20fill%3D%22%2370283e%22%2F%3E%3Crect%20x%3D%2255%22%20y%3D%2269%22%20width%3D%2212%22%20height%3D%2229%22%20rx%3D%222%22%20fill%3D%22%23b99b61%22%2F%3E%3Crect%20x%3D%2272%22%20y%3D%2269%22%20width%3D%2212%22%20height%3D%2229%22%20rx%3D%222%22%20fill%3D%22%23d8c5aa%22%2F%3E%3Crect%20x%3D%2289%22%20y%3D%2269%22%20width%3D%2212%22%20height%3D%2229%22%20rx%3D%222%22%20fill%3D%22%2370283e%22%2F%3E%3Crect%20x%3D%22106%22%20y%3D%2269%22%20width%3D%2212%22%20height%3D%2229%22%20rx%3D%222%22%20fill%3D%22%23b99b61%22%2F%3E%3Crect%20x%3D%22123%22%20y%3D%2269%22%20width%3D%2212%22%20height%3D%2229%22%20rx%3D%222%22%20fill%3D%22%23d8c5aa%22%2F%3E%3Crect%20x%3D%2234%22%20y%3D%22110%22%20width%3D%22112%22%20height%3D%2235%22%20fill%3D%22%23241b20%22%2F%3E%3Crect%20x%3D%2238%22%20y%3D%22114%22%20width%3D%2212%22%20height%3D%2229%22%20rx%3D%222%22%20fill%3D%22%2370283e%22%2F%3E%3Crect%20x%3D%2255%22%20y%3D%22114%22%20width%3D%2212%22%20height%3D%2229%22%20rx%3D%222%22%20fill%3D%22%23b99b61%22%2F%3E%3Crect%20x%3D%2272%22%20y%3D%22114%22%20width%3D%2212%22%20height%3D%2229%22%20rx%3D%222%22%20fill%3D%22%23d8c5aa%22%2F%3E%3Crect%20x%3D%2289%22%20y%3D%22114%22%20width%3D%2212%22%20height%3D%2229%22%20rx%3D%222%22%20fill%3D%22%2370283e%22%2F%3E%3Crect%20x%3D%22106%22%20y%3D%22114%22%20width%3D%2212%22%20height%3D%2229%22%20rx%3D%222%22%20fill%3D%22%23b99b61%22%2F%3E%3Crect%20x%3D%22123%22%20y%3D%22114%22%20width%3D%2212%22%20height%3D%2229%22%20rx%3D%222%22%20fill%3D%22%23d8c5aa%22%2F%3E%3C%2Fsvg%3E",
  "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22180%22%20height%3D%22160%22%20viewBox%3D%220%200%20180%20160%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22m%22%3E%3Cstop%20stop-color%3D%22%23fff7eb%22%2F%3E%3Cstop%20offset%3D%22.5%22%20stop-color%3D%22%23c6b9ae%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23fff%22%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%22g%22%3E%3Cstop%20stop-color%3D%22%2340383c%22%2F%3E%3Cstop%20offset%3D%22.5%22%20stop-color%3D%22%23b4a69a%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23342b30%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Cpath%20d%3D%22M15%20155L45%208H135L165%20155M55%208V95M125%208V95%22%20stroke%3D%22%23b99b61%22%20stroke-width%3D%226%22%20fill%3D%22none%22%2F%3E%3Crect%20x%3D%2242%22%20y%3D%2265%22%20width%3D%2296%22%20height%3D%2252%22%20rx%3D%2220%22%20fill%3D%22%2370283e%22%2F%3E%3Crect%20x%3D%2235%22%20y%3D%22105%22%20width%3D%22110%22%20height%3D%2220%22%20rx%3D%2210%22%20fill%3D%22%23a54a61%22%2F%3E%3C%2Fsvg%3E",
  "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22180%22%20height%3D%22160%22%20viewBox%3D%220%200%20180%20160%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22m%22%3E%3Cstop%20stop-color%3D%22%23fff7eb%22%2F%3E%3Cstop%20offset%3D%22.5%22%20stop-color%3D%22%23c6b9ae%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23fff%22%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%22g%22%3E%3Cstop%20stop-color%3D%22%2340383c%22%2F%3E%3Cstop%20offset%3D%22.5%22%20stop-color%3D%22%23b4a69a%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23342b30%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Cellipse%20cx%3D%2290%22%20cy%3D%22110%22%20rx%3D%2280%22%20ry%3D%2238%22%20fill%3D%22%2370283e%22%2F%3E%3Cellipse%20cx%3D%2290%22%20cy%3D%2298%22%20rx%3D%2263%22%20ry%3D%2226%22%20fill%3D%22%23d8c5aa%22%2F%3E%3Cpath%20d%3D%22M12%20110Q90%20150%20168%20110%22%20fill%3D%22none%22%20stroke%3D%22%23b99b61%22%20stroke-width%3D%224%22%2F%3E%3C%2Fsvg%3E",
];
const furnitureArt = (index) =>
  furniture[index].name === "Marble dining table"
    ? assets + "furniture-dining.webp"
    : extraFurniture[index - 11] || assets + "furniture-" + index + ".webp";
const interactiveDecor = new Set([
  "Marble dining table",
  "Mint tea trolley",
  "Flower arranging table",
  "Cast-iron fireplace",
  "Vintage radio",
  "Record player",
]);
const bouquetTints = { Rose: 0xffffff, Peach: 0xffcc9e, Lavender: 0xc7b6ff };
const width = 900;
const height = 540;
const seats = new Set([
  "Velvet sofa",
  "Cream ottoman",
  "Wicker lounge",
  "Velvet accent chair",
]);
const seatAnchors = {
  "Velvet sofa": { x: -0.06, y: 0.38 },
  "Cream ottoman": { x: 0, y: 0.8 },
  "Wicker lounge": { x: 0.1, y: 0.43 },
  "Velvet accent chair": { x: 0.02, y: 0.48 },
};
const starterFurniture = [
  { name: "Velvet sofa", room: "Living room", x: 260, y: 405 },
  { name: "Burgundy bed", room: "Bedroom", x: 425, y: 419 },
  { name: "Marble dining table", room: "Kitchen", x: 295, y: 462 },
  { name: "Wicker lounge", room: "Balcony", x: 245, y: 402 },
];
const poses = {
  "sofia-sit": [0, 1],
  "ismail-sit": [2, 3],
  "sofia-sleep": [4, 5],
  "ismail-sleep": [6, 7],
  hug: [8, 9],
  dance: [10, 11],
};
let engine;
function loadEngine() {
  if (window.Phaser) return Promise.resolve();
  engine ||= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src =
      "https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js";
    script.integrity =
      "sha384-AvQiDMZAVLda3VtAoU5MCfBz8pzXhteb2CiUJeKBmPlWzpXj1uJ96Km11+YuFNu/";
    script.crossOrigin = "anonymous";
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      engine = undefined;
      reject(new Error("The game engine could not load. Try again."));
    };
    document.head.append(script);
  });
  return engine;
}

export function mountWorld(root, context) {
  const shell = document.createElement("section");
  shell.className = "little-world";
  shell.innerHTML = `
    <header class="world-header"><h2>Our Little World</h2><output class="wallet"></output></header>
    <button type="button" class="family-entry" hidden></button>
    <nav class="room-nav" aria-label="Locations"></nav>
    <div class="world-stage" aria-label="Walkable room"><p class="world-location-sign" hidden>TAGHAZOUT</p></div>
    <p class="world-hint" aria-live="polite"></p>
    <div class="world-interactions" aria-label="Character interactions"></div>
    <div class="world-tools" aria-label="World tools"></div>
    <section class="world-drawer"></section>`;
  root.prepend(shell);
  const query = (selector) => shell.querySelector(selector);
  const stage = query(".world-stage");
  const nav = query(".room-nav");
  const familyEntry = query(".family-entry");
  const sign = query(".world-location-sign");
  const interactions = query(".world-interactions");
  const tools = query(".world-tools");
  const drawer = query(".world-drawer");
  const hint = query(".world-hint");
  const wallet = query(".wallet");
  const transact = worldStorage(context);
  let state,
    scene,
    game,
    accountKey,
    selected,
    playingUntil = 0,
    busy = false;
  let tab = "Wardrobe";
  let lastIdentity = "";
  let television;
  let visible = false;
  let view3d;
  let pending3d = false;
  let familyTimer;
  familyEntry.addEventListener('click', openFamily);

  function openFamily() {
    if (!state) return;
    selected = undefined;
    tab = 'Family';
    render();
    drawer.scrollIntoView({ block: 'center', behavior: 'instant' });
    drawer.querySelector('button')?.focus({ preventScroll: true });
  }

  function updateFamilyClock() {
    clearTimeout(familyTimer);
    const phase = familyStage(state?.family);
    familyEntry.hidden = !state;
    familyEntry.textContent = {
      none: 'Family · Start an in-game pregnancy', expecting: 'Family · Pregnancy in progress',
      ready: 'Family · Your baby is ready', baby: 'Family · Visit your baby'
    }[phase];
    if (phase !== 'expecting') return;
    const clock = drawer.querySelector('.family-countdown');
    if (clock) {
      const total = Math.max(0, Math.ceil((state.family.dueAt - Date.now()) / 1000));
      clock.textContent = `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
    }
    familyTimer = setTimeout(() => {
      if (!visible) return;
      if (familyStage(state?.family) === 'ready' && tab === 'Family') render();
      else updateFamilyClock();
    }, clock ? 1000 : Math.min(60_000, Math.max(1000, state.family.dueAt - Date.now())));
  }
  let furniturePreview;
  let placementUndo;
  function updateSwitch() {
    const toggle = tools.querySelector('[data-renderer-switch]');
    if (!toggle) return;
    toggle.disabled = pending3d;
    toggle.textContent = pending3d ? 'Loading 3D…' : view3d ? 'Switch to 2D' : 'Switch to 3D';
    toggle.setAttribute('aria-pressed', String(Boolean(view3d)));
  }

  function returnTo2D() {
    radio.stop();
    view3d?.dispose();
    view3d = null;
    stage.querySelectorAll('canvas').forEach(canvas => { canvas.style.display = ''; });
    game?.loop.wake();
    updateSwitch();
    renderInteractions();
  }

  async function toggle3d() {
    if (pending3d) return;
    if (view3d) { returnTo2D(); return; }
    if (!supports3DRoom(state?.room)) {
      status('This location is available in 2D while its 3D environment is being built.');
      return;
    }
    pending3d = true;
    updateSwitch();
    status('Loading the 3D room and both avatars…');
    const token = open.token;
    const previous = [...stage.querySelectorAll('canvas')];
    try {
      const view = await mountOriginal3D(stage, context, state, (x, z) => {
        if (!selected) return false;
        previewPlacement(450 - x * 83, 430 - z * 24);
        return true;
      }, show3DActions, () => {
        selected = undefined;
        tab = 'Furniture';
        render();
        drawer.scrollIntoView({ block: 'nearest' });
      }, room => {
        if (!state || state.room === room || !Object.hasOwn(rooms,room)) return;
        selected=undefined;
        void change(save => { save.room=room; }, room);
      }, () => { void radio.play(radioStations[1]).catch(() => radio.stop()); });
      if (!visible || open.token !== token || !supports3DRoom(state?.room)) { view.dispose(); return; }
      view3d = view;
      previous.forEach(canvas => { canvas.style.display = 'none'; });
      game?.loop.sleep();
      view3d.refresh(state);
      renderInteractions();
      status('Tap a room’s floor to walk there. Drag to orbit or pinch to zoom.');
    } catch (error) {
      status('3D unavailable: ' + error.message);
    } finally {
      pending3d = false;
      updateSwitch();
    }
  }

  function show3DActions(action, point, showMenu) {
    if (action?.startsWith('furniture:')) {
      const name = action.slice(10);
      const entry = state.furniture.find(item => item.name === name && item.room === state.room);
      if (!entry) return false;
      const rotate = delta => change(save => {
        const item = save.furniture.find(item => item.name === name && item.room === save.room);
        if (item) item.turns = ((item.turns || 0) + delta + 4) % 4;
      }, name + ' rotated.');
      const use = {'Cream ottoman':'ottoman','Velvet accent chair':'accentChair','Vintage radio':'radio','Record player':'music','Mint tea trolley':'teaTrolley','Flower arranging table':'flowers','Cast-iron fireplace':'fireplace','PlayStation setup':'play'}[name];
      const choices = [];
      if (use) choices.push(['Use furniture', () => view3d?.context(use)]);
      choices.push(['Move', () => { selected = name; status('Tap the floor to move ' + name + '.'); }],
        ['Rotate left', () => rotate(-1)], ['Rotate right', () => rotate(1)],
        ['Put away', () => change(save => {
          save.furniture = save.furniture.filter(item => item.name !== name || item.room !== save.room);
          selected = undefined;
        }, name + ' returned to inventory.')]);
      showMenu(name, [[null, choices]], point);
      return true;
    }
    if (action === 'nursery') {
      openFamily();
      return true;
    }
    const decor = { radio: 'Vintage radio', music: 'Record player', teaTrolley: 'Mint tea trolley',
      flowers: 'Flower arranging table', fireplace: 'Cast-iron fireplace' };
    if (decor[action]) {
      showDecorActions({ item: { name: decor[action] } });
      return true;
    }
    const act = (label, name, details) => [label, () => view3d?.action(name, details)];
    const dinner = () => view3d?.action('dinner', state.lastDinner?.recipe);
    const wardrobe = () => { tab = 'Wardrobe'; render(); drawer.scrollIntoView({ block: 'nearest' }); };
    const roomActivities = {
      'Living room': [act('Watch a movie', 'tv'), act('Play PlayStation', 'play'), act('Cuddle', 'cuddle')],
      Kitchen: [['Have dinner', dinner], act('Drink coffee', 'coffee')],
      Bedroom: [act('Go to sleep together', 'sleepTogether')],
      Balcony: [act('Sit together on the balcony', 'viewTogether')]
    };
    const character = { sofia: 'Sofia', ismail: 'Ismail' }[action];
    if (character) {
      const together = [...(roomActivities[state.room] ?? []), act('Dance', 'dance')];
      const groups = character === context.name()
        ? [['Personal', [act('Wave', 'wave'), act('Stop activity', 'stand'), ['Open wardrobe', wardrobe]]],
           ['Nearby activities', together]]
        : [['Romantic', [act('Hug', 'hug'), act('Kiss on the lips', 'kiss'), act('Kiss on the cheek', 'cheek'),
           act('Kiss on the forehead', 'forehead'), act('Hold hands', 'hold'), act('Slow dance', 'slow'),
           act('Compliment', 'compliment'), act('Blow a kiss', 'blow')]],
           ['Friendly', [act('Talk', 'talk'), act('Tell a joke', 'laugh'), act('Wave', 'wave'), act('Laugh together', 'laugh')]],
           ['Activities together', together],
           ['Queue an interaction', [act('Queue a hug', 'queue', 'hug'), act('Queue a kiss', 'queue', 'kiss'),
             act('Queue a conversation', 'queue', 'talk')]], [null, [act('Stop activity', 'stand')]]];
      showMenu(character, groups, point);
      return true;
    }
    const cook = (label, recipe) => act(label, 'cook', recipe);
    const eat = (label, recipe) => act(label, 'dinner', recipe);
    const contexts = {
      ottoman: ['Ottoman', [act('Sit on the ottoman', 'ottoman')]],
      accentChair: ['Accent chair', [act('Sit in the accent chair', 'accentChair')]],
      sit: ['Sofa', roomActivities['Living room']],
      tv: ['Television', [act('Watch a movie', 'tv')]],
      play: ['PlayStation', [act('Play together', 'play'), ['Open the arcade', context.openArcade]]],
      cook: ['Stove', [cook('Cook breakfast', 'breakfast'), cook('Cook lunch', 'lunch'), cook('Cook dinner', 'dinner'),
        act('Cook and eat dinner together', 'cookTogether', 'dinner'),
        ['Dinner and slow dance', startEvening],
        ['Open recipe challenges', cookDinner]]],
      fridge: ['Refrigerator', [cook('Prepare breakfast', 'breakfast'), cook('Prepare lunch', 'lunch'),
        cook('Prepare dinner', 'dinner')]],
      kitchenSink: ['Kitchen sink', [act('Wash hands', 'wash')]],
      coffee: ['Coffee machine', [act('Make coffee', 'coffee')]],
      sleep: ['Bed', [act('Take a nap', 'sleep'), act('Sleep together', 'sleepTogether'), act('Wake up', 'stand')]],
      eat: ['Dining table', [act('Sit down', 'diningSit'), eat('Have breakfast together', 'breakfast'),
        eat('Have lunch together', 'lunch'), ['Have dinner together', dinner],
        act('Drink coffee', 'coffee'), act('Clear the table', 'clearTable')]],
      unwind: ['Bath and bench', [act('Sit and unwind', 'unwind')]],
      bathSink: ['Bathroom sink', [act('Wash hands', 'wash')]],
      bathMirror: ['Mirror', [['Open wardrobe', wardrobe]]],
      view: ['Balcony seating', [act('Sit together', 'viewTogether'), act('Admire the view', 'view'), act('Talk together', 'talk')]],
      cat: ['Persian cat', [act('Pet our cat', 'cat')]]
    };
    const menu = contexts[action];
    if (!menu) return false;
    showMenu(menu[0], [[null, menu[1].filter(([, callback]) => callback)]], point);
    return true;
  }

  const radio = roomRadio();
  const cooking = mountCooking({
    onStage: (recipe, stage) => scene?.showStoveArt(recipe, stage),
    onPlate: (recipe) => {
      if (state?.room !== "Kitchen") return false;
      const guest = context.name() === "Sofia" ? "Ismail" : "Sofia";
      const meal = { recipe, for: guest, at: new Date().toISOString() };
      return change(
        (save) => {
          save.lastDinner = meal;
        },
        recipes[recipe].name + " is plated for " + guest + ".",
      );
    },
  });

  function button(parent, label, action, pressed) {
    const element = document.createElement("button");
    element.type = "button";
    element.textContent = label;
    if (pressed !== undefined)
      element.setAttribute("aria-pressed", String(pressed));
    element.onclick = action;
    parent.append(element);
    return element;
  }

  function status(message) {
    hint.textContent = message;
  }

  async function change(edit, message) {
    if (!state || busy) return;
    busy = true;
    shell.setAttribute("aria-busy", "true");
    try {
      state = await transact(edit);
      const announcement = typeof message === "function" ? message() : message;
      render();
      status(announcement);
      return true;
    } catch (error) {
      status(error.message);
      return false;
    } finally {
      busy = false;
      shell.removeAttribute("aria-busy");
    }
  }

  function watchTV() {
    if (television?.open) return;
    const channels = [
      ["Agadir Coast", "room-beach.webp"],
      ["Taghazout After Dark", "room-taghazout.webp"],
      ["Balcony Nights", "room-hotel-balcony.webp"],
    ];
    television = document.createElement("dialog");
    television.className = "world-tv";
    television.setAttribute("aria-label", "Apartment television");
    const screen = document.createElement("div");
    screen.className = "tv-screen";
    const caption = document.createElement("strong");
    caption.setAttribute("aria-live", "polite");
    screen.append(caption);
    const controls = document.createElement("div");
    controls.className = "tv-controls";
    let channel = 0;
    function tune() {
      const [title, file] = channels[channel];
      screen.style.backgroundImage = `url("${assets + file}")`;
      caption.textContent = title;
    }
    button(controls, "Change channel", () => {
      channel = (channel + 1) % channels.length;
      tune();
    });
    button(controls, "Turn off TV", () => television.close());
    television.append(screen, controls);
    document.body.append(television);
    television.addEventListener(
      "close",
      () => {
        television.remove();
        television = undefined;
      },
      { once: true },
    );
    tune();
    television.showModal();
  }

  function startEvening() {
    try { void radio.prepare().catch(() => {}); } catch { /* Silent mode still plays the scene. */ }
    view3d?.action('evening', 'dinner');
  }

  function previewPlacement(x, y) {
    const name = selected;
    if (!name) return;
    furniturePreview = {
      name, room: state.room,
      x: Math.max(90, Math.min(810, x)), y: Math.max(354, Math.min(501, y)),
      turns: state.furniture.find(item => item.name === name)?.turns ?? 0
    };
    renderInteractions();
    status('Previewing ' + name + '. Confirm placement when it fits.');
  }

  async function undoPlacement() {
    const undo = placementUndo;
    if (!undo || undo.account !== accountKey) return;
    await change(save => {
      const item = save.furniture.find(entry => entry.name === undo.after.name);
      if (!item || ['room','x','y','turns'].some(key => item[key] !== undo.after[key]))
        throw new Error('This piece changed after it was placed.');
      save.furniture = save.furniture.filter(entry => entry.name !== item.name);
      if (undo.before) save.furniture.push(undo.before);
      if (undo.cost) {
        save.items = save.items.filter(name => name !== item.name);
        save.coins += undo.cost;
      }
    }, () => {
      placementUndo = undefined;
      return 'Placement undone.';
    });
  }

  function renderInteractions() {
    interactions.replaceChildren();
    if (!scene || !state) return;
    const draft = furniturePreview?.name === selected && furniturePreview?.room === state.room
      ? furniturePreview : null;
    view3d?.previewFurniture(draft?.name, draft?.x, draft?.y, draft?.turns);
    if (selected) {
      if (view3d && draft) {
        if (!(state.room === 'Living room' && selected === 'Velvet sofa')) button(interactions, 'Rotate preview', () => {
          draft.turns = (draft.turns + 1) % 4;
          renderInteractions();
        });
        button(interactions, 'Confirm placement', () => floor(draft.x, draft.y, true, draft.turns));
      } else if (view3d) {
        button(interactions, 'Preview here', () => previewPlacement(previewPosition().x, previewPosition().y));
      } else {
        button(interactions, 'Place here', () => floor(previewPosition().x, previewPosition().y));
      }
      button(interactions, "Cancel placement", () => {
        selected = undefined;
        render();
        furniturePreview = undefined;
        status("Placement canceled.");
      });
      return;
    }
    if (view3d) {
      const actions = [
        ['Hug', 'hug'], ['Dance', 'dance'], ['Slow dance', 'slow'],
        ['Hold hands', 'hold'], ['Forehead kiss', 'forehead']
      ];
      if (state.room === 'Living room') actions.push(['Cuddle', 'cuddle']);
      for (const [label, action] of actions)
        button(interactions, label, () => view3d?.action(action));
      button(interactions, 'Stop activity', () => { radio.stop(); view3d?.action('stand'); });
      if (placementUndo?.account === accountKey) button(interactions, 'Undo furniture placement', undoPlacement);
      if (state.room === 'Bedroom') button(interactions, 'Sleep', () => view3d?.action('sleep'));
      if (state.room === 'Kitchen') {
        button(interactions, 'Cook dinner', cookDinner);
        button(interactions, 'Dining table', () => view3d?.context('eat'));
        button(interactions, 'Dinner and slow dance', startEvening);
      }
      if (context.openPenalties && (state.room === 'Beach' ||
          scene.props.some(({ item }) => item.name === 'PlayStation setup'))) {
        button(interactions, 'Penalty Showdown', context.openPenalties);
      }
      return;
    }
    if (scene.activity) {
      const labels = {
        sit: "Stand up",
        sleep: "Wake up",
        hug: "Stop hug",
        dance: "Stop dancing",
        dine: "Leave the table",
      };
      button(interactions, labels[scene.activity.name], () =>
        scene.stopActivity(),
      );
      return;
    }
    if (state.room === "Kitchen") {
      button(
        interactions,
        "Cook dinner for my " +
          (context.name() === "Sofia" ? "husband" : "wife"),
        cookDinner,
      );
    }
    const seat = scene.props.find(({ item }) => seats.has(item.name));
    const bed = scene.props.find(({ item }) => item.name === "Burgundy bed");
    if (seat) button(interactions, "Sit", () => scene.interact("sit", seat));
    if (bed) button(interactions, "Sleep", () => scene.interact("sleep", bed));
    button(interactions, "Hug", () => scene.interact("hug"));
    button(interactions, "Dance", () => scene.interact("dance"));
    if (
      state.room === "Beach" ||
      scene.props.some(({ item }) => item.name === "PlayStation setup")
    )
      button(interactions, "Penalty Showdown", context.openPenalties);
    const props = scene.props.filter(({ item }) =>
      interactiveDecor.has(item.name),
    );
    if (props.length) {
      const menu = document.createElement("select");
      menu.className = "world-prop-menu";
      menu.setAttribute("aria-label", "Use furniture");
      menu.add(new Option("Use furniture…", ""));
      props.forEach(({ item }) => menu.add(new Option(item.name, item.name)));
      menu.onchange = () => {
        const prop = props.find(({ item }) => item.name === menu.value);
        if (prop) showDecorActions(prop);
      };
      interactions.append(menu);
    }
  }

  function render() {
    if (!state) return;
    wallet.textContent = state.coins + " Love Coins";
    nav.replaceChildren();
    sign.hidden = state.room !== "Taghazout";
    for (const room of Object.keys(rooms))
      button(
        nav,
        room === "Beach" ? "Agadir Beach" : room,
        () => {
          selected = undefined;
          change((save) => {
            save.room = room;
          }, room);
        },
        state.room === room,
      );
    if (nav.dataset.room !== state.room) {
      nav.dataset.room = state.room;
      const active = nav.querySelector('[aria-pressed="true"]');
      if (active) {
        const bounds = nav.getBoundingClientRect();
        const target = active.getBoundingClientRect();
        if (target.left < bounds.left || target.right > bounds.right)
          nav.scrollLeft +=
            (target.left + target.right - bounds.left - bounds.right) / 2;
      }
    }
    tools.replaceChildren();
    button(tools, 'Switch to 3D', toggle3d).dataset.rendererSwitch = '';
    updateSwitch();
    if (view3d && !supports3DRoom(state.room)) returnTo2D();
    view3d?.refresh(state);
    for (const name of ["Wardrobe", "Furniture", "Cat"])
      button(
        tools,
        name,
        () => {
          selected = undefined;
          tab = name;
          render();
          status("Tap the floor to walk.");
        },
        name === tab,
      );
    button(tools, "Daily coins", () => {
      const today = new Intl.DateTimeFormat("sv-SE", {
        timeZone: "Africa/Casablanca",
      }).format(new Date());
      change((save) => {
        if (save.daily === today)
          throw new Error("Today’s 10 Love Coins have already been claimed.");
        save.daily = today;
        save.coins += 10;
      }, "10 Love Coins added.");
    });
    drawer.replaceChildren();
    drawer.removeAttribute("aria-label");
    if (tab === "Family") {
      drawer.className = "world-drawer family-drawer";
      drawer.setAttribute("aria-label", "Family and pregnancy");
      const title = document.createElement("h3");
      title.textContent = "Family";
      drawer.append(title);
      const family = state.family;
      const phase = familyStage(family);
      const summary = document.createElement("p");
      drawer.append(summary);
      if (phase === "none") {
        summary.textContent = "Start an optional family story. The in-game pregnancy lasts 15 real minutes, even while the game is closed.";
        button(drawer, "Start pregnancy", async () => {
          if (await change(save => startFamily(save), "Pregnancy started. Your baby will be ready in 15 minutes.")) return;
          const error = document.createElement("p");
          error.setAttribute("role", "alert");
          error.textContent = hint.textContent;
          drawer.querySelector('[role="alert"]')?.remove();
          drawer.append(error);
        });
      } else if (phase === "expecting") {
        summary.textContent = "Pregnancy in progress. The crib is in the bedroom.";
        const clock = document.createElement("time");
        clock.className = "family-countdown";
        clock.setAttribute("aria-label", "Time remaining");
        drawer.append(clock);
        button(drawer, "Go to bedroom", () => change(save => { save.room = 'Bedroom'; }, "Bedroom"));
        button(drawer, "Check for arrival", render);
      } else if (phase === "ready") {
        summary.textContent = "Your baby is ready to come home.";
        const name = document.createElement("input");
        name.maxLength = 30;
        name.placeholder = "Baby’s name";
        name.setAttribute("aria-label", name.placeholder);
        drawer.append(name);
        button(drawer, "Welcome baby", () => change(save => welcomeBaby(save, name.value), "Welcome home, baby."));
      } else {
        const baby = family.baby;
        summary.textContent = `${baby.name} is resting in the bedroom crib.`;
        for (const [action, label, message] of [
          ["feed", "Feed", "Feeding finished."], ["soothe", "Soothe", "Your baby settled."],
          ["change", "Change diaper", "Diaper changed."],
        ]) {
          button(drawer, label, async () => {
            if (await change(save => careForBaby(save, action), message)) view3d?.nurseryCare(action);
          });
        }
        const album = document.createElement('details');
        const heading = document.createElement('summary');
        heading.textContent = 'Family milestones';
        const list = document.createElement('ul');
        for (const [label, at] of [['Came home', baby.bornAt], ['First bottle', baby.milestones?.firstBottle], ['First smile', baby.milestones?.firstSmile]]) {
          if (!Number.isFinite(at)) continue;
          const entry = document.createElement('li');
          entry.textContent = label + ' · ' + new Date(at).toLocaleDateString();
          list.append(entry);
        }
        album.append(heading, list);
        drawer.append(album);
        const lastCare = Object.values(baby.care ?? {}).filter(Number.isFinite);
        if (lastCare.length) {
          const note = document.createElement("small");
          note.textContent = "Last cared for " + new Date(Math.max(...lastCare)).toLocaleTimeString([], {hour:"numeric", minute:"2-digit"});
          drawer.append(note);
        }
      }
    } else if (tab === "Cat") {
      const petInfo = document.createElement("p");
      petInfo.textContent = state.pet
        ? `${state.pet} · Meals ${state.fed} · Play sessions ${state.played}`
        : "Adopt a chocolate Persian to keep you company at home.";
      const portrait = document.createElement("img");
      portrait.src = assets + "persian-3.webp";
      portrait.alt = "Dark brown Persian cat with amber eyes";
      portrait.className = "persian-portrait";
      drawer.append(portrait, petInfo);
      if (state.pet) {
        button(drawer, "Feed", () =>
          change((save) => {
            save.fed++;
          }, "Dinner is served."),
        );
        button(drawer, "Play", () =>
          change(
            (save) => {
              save.played++;
            },
            () => {
              playingUntil = performance.now() + 5000;
              return "Your cat is following you.";
            },
          ),
        );
      } else {
        const name = document.createElement("input");
        name.maxLength = 40;
        name.placeholder = "Cat’s name";
        name.setAttribute("aria-label", "Cat’s name");
        drawer.append(name);
        button(drawer, "Adopt", () => {
          const value = name.value.trim();
          if (!value) return status("Give your cat a name.");
          change(
            (save) => {
              save.pet ||= value;
            },
            "Welcome home, " + value + ".",
          );
        });
      }
    } else {
      const clothes = tab === "Wardrobe";
      drawer.className = "world-drawer world-catalog";
      const items = clothes
        ? wardrobeFor(context.name()).filter(
            (item) => (item.name === "Swimwear") === (state.room === "Beach"),
          )
        : furniture;
      if (!clothes)
        button(
          drawer,
          "Walk",
          () => {
            selected = undefined;
            render();
            status("Tap the floor to walk.");
          },
          !selected,
        );
      items.forEach((item, index) => {
        const owned = state.items.includes(item.name) || item.price === 0;
        const active = clothes
          ? item.row ===
            outfitRow(context.name(), state.outfits[context.name()], state.room)
          : selected === item.name;
        const action = button(
          drawer,
          active
            ? clothes
              ? "Wearing"
              : "Placing"
            : owned
              ? clothes
                ? "Wear"
                : state.furniture.some(prop => prop.name === item.name && prop.room === state.room) ? "Move or edit" : "Place"
              : item.price + " coins",
          () => {
            if (clothes && item.name === "Swimwear") return;
            if (clothes)
              change((save) => {
                purchase(save, item);
                save.outfits[context.name()] = item.name;
              }, item.label + " equipped.");
            else {
              scene?.stopActivity(false);
              view3d?.action('idle');
              selected = item.name;
              furniturePreview = undefined;
              render();
              stage.scrollIntoView({ block: "center", behavior: "instant" });
              status(
                view3d ? "Tap the floor to preview this piece before placing it." : "Tap the floor or choose Place here. Coins are spent only when the item is saved.",
              );
            }
          },
          active,
        );
        const img = document.createElement("img");
        img.alt = "";
        const file =
          (clothes
            ? context.name().toLowerCase() + "-" + item.row + "-0"
            : "furniture-" + index) + ".webp";
        img.src = clothes
          ? context.artURL(file, assets + file)
          : furnitureArt(index);
        const label = document.createElement("strong");
        label.textContent = item.label || item.name;
        action.prepend(img, label);
      });
      if (
        !clothes &&
        selected &&
        state.furniture.some(
          (item) => item.name === selected && item.room === state.room,
        )
      ) {
        const itemName = selected;
        if (view3d && canRotatePlacedFurniture(itemName)) {
          button(drawer, "Rotate " + itemName.toLowerCase(), () =>
            change(save => {
              const entry = save.furniture.find(item => item.name === itemName && item.room === save.room);
              if (entry) entry.turns = ((Number.isInteger(entry.turns) ? entry.turns : 0) + 1) % 4;
            }, itemName + " rotated."));
        }
        button(drawer, "Put away " + itemName.toLowerCase(), () =>
          change((save) => {
            save.furniture = save.furniture.filter(
              (item) => item.name !== itemName || item.room !== save.room,
            );
            selected = undefined;
          }, "Furniture returned to storage."),
        );
      }
    }
    if (tab === "Cat") drawer.className = "world-drawer cat-drawer";
    updateFamilyClock();
    scene?.refresh();
    renderInteractions();
  }

  function purchase(save, item) {
    if (!item.price || save.items.includes(item.name)) return;
    if (save.coins < item.price)
      throw new Error(
        "You need " + (item.price - save.coins) + " more Love Coins.",
      );
    save.coins -= item.price;
    save.items.push(item.name);
  }

  function previewPosition() {
    return { x: 620, y: 445 };
  }

  function cookDinner() {
    if (!scene || state?.room !== "Kitchen") return;
    scene.walk(715, 425);
    cooking.open();
  }

  function showDecorActions(prop) {
    interactions.replaceChildren();
    const { name } = prop.item;
    status(name);
    const edit = (fn, message) => change(fn, message);
    if (name === "Marble dining table") {
      const meal = state.lastDinner;
      const recipe = recipes[meal?.recipe]?.name ?? "Dinner";
      if (!meal || meal.eatenAt)
        status("Cook dinner at the stove to bring a dish to the table.");
      else if (!meal.servedAt)
        button(interactions, "Serve " + recipe, () =>
          edit((save) => {
            if (save.lastDinner?.at !== meal.at)
              throw new Error("The meal changed. Open the table again.");
            save.lastDinner = {
              ...save.lastDinner,
              servedAt: new Date().toISOString(),
            };
          }, recipe + " is on the table."),
        );
      else
        button(interactions, "Eat dinner together", () =>
          scene.interact("dine", null, {
            item: prop.item,
            height: prop.image.displayHeight,
            width: prop.image.displayWidth,
            meal,
          }),
        );
    } else if (name === "Mint tea trolley") {
      button(interactions, "Pour mint tea for two", () =>
        edit((save) => {
          save.teaAt = new Date().toISOString();
        }, "Mint tea is poured for two."),
      );
    } else if (name === "Flower arranging table") {
      for (const color of Object.keys(bouquetTints))
        button(
          interactions,
          "Arrange " + color.toLowerCase() + " bouquet",
          () =>
            edit((save) => {
              save.bouquetColor = color;
            }, color + " bouquet arranged."),
          state.bouquetColor === color,
        );
    } else if (name === "Cast-iron fireplace") {
      const light = !state.fireplaceLit;
      button(interactions, light ? "Light fire" : "Put out fire", () =>
        edit(
          (save) => {
            save.fireplaceLit = light;
          },
          light ? "The fire is lit." : "The fire is out.",
        ),
      );
    } else {
      if (view3d && name === 'Record player') button(interactions, 'Play a record and slow dance', () => {
        void radio.play(radioStations[1]).catch(() => radio.stop());
        view3d?.action('slow');
      });
      for (const station of radioStations)
        button(interactions, "Play " + station, async () => {
          try {
            await radio.play(station);
            status("Now playing " + station + ".");
          } catch (error) {
            radio.stop();
            status(error.message);
          }
        });
      button(interactions, "Stop music", () => {
        radio.stop();
        status("Music stopped.");
      });
    }
    button(interactions, "Back to room", renderInteractions);
  }

  const extraActions = {
    "Marble dining table": "Eat dinner together",
    "Coffee machine": "Make coffee",
    "Luxury vanity": "Get ready",
    Bookshelf: "Read a book",
    "Balcony swing": "Relax together",
    "Persian cat bed": "Pet the cat",
  };
  function useFurniture(prop) {
    const label = extraActions[prop.item.name];
    scene.walk(prop.item.x, prop.item.y + 30);
    status(label + " ♥");
    const current = scene;
    scene.time.delayedCall(1600, () => {
      if (scene !== current || state.room !== prop.item.room) return;
      const heart = scene.add
        .text(prop.item.x, prop.item.y - 90, "♥", {
          fontSize: "30px",
          color: "#e6a1b8",
        })
        .setDepth(700);
      scene.tweens.add({
        targets: heart,
        y: heart.y - 40,
        alpha: 0,
        duration: 1800,
        onComplete: () => heart.destroy(),
      });
    });
  }
  function floor(x, y, in3d = Boolean(view3d), turns) {
    if (!state) return;
    if (!selected) {
      if (
        state.room === "Kitchen" &&
        x >= 650 &&
        x <= 785 &&
        y >= 235 &&
        y <= 380
      ) {
        interactions.replaceChildren();
        button(
          interactions,
          "Cook dinner for my " +
            (context.name() === "Sofia" ? "husband" : "wife"),
          cookDinner,
        );
        button(interactions, "Cancel", renderInteractions);
        status("Stove · Choose an activity.");
        return;
      }
      const prop = scene.props.findLast(
        ({ image, item }) =>
          (interactiveDecor.has(item.name) ||
            extraActions[item.name] ||
            seats.has(item.name) ||
            item.name === "Burgundy bed" ||
            item.name === "PlayStation setup") &&
          window.Phaser.Geom.Rectangle.Contains(image.getBounds(), x, y),
      );
      if (prop && interactiveDecor.has(prop.item.name))
        return showDecorActions(prop);
      if (prop && extraActions[prop.item.name]) return useFurniture(prop);
      if (prop?.item.name === "PlayStation setup") {
        interactions.replaceChildren();
        button(interactions, "Watch TV together", watchTV);
        button(interactions, "Play PS5 together", context.openArcade);
        button(interactions, "Penalty Showdown", context.openPenalties);
        button(interactions, "Cancel", renderInteractions);
        return;
      }
      if (prop)
        return scene.interact(
          prop.item.name === "Burgundy bed" ? "sleep" : "sit",
          prop,
        );
      if (y >= 336) scene.walk(x, y);
      return;
    }
    if (!in3d && y < 336) return status("Tap the floor below the furniture preview.");
    const name = selected;
    const account = accountKey;
    let undo;
    change(
      save => {
        const item = catalogItem(name);
        const cost = save.items.includes(name) ? 0 : item.price;
        purchase(save, item);
        const before = save.furniture.find(item => item.name === name);
        const after = {
          name, room: save.room,
          x: Math.max(90, Math.min(810, x)),
          y: in3d ? Math.max(354, Math.min(501, y)) : Math.min(510, y),
          turns: turns ?? before?.turns ?? 0
        };
        save.furniture = save.furniture.filter(item => item.name !== name);
        save.furniture.push(after);
        undo = { account, before, after, cost };
      },
      () => {
        selected = undefined;
        furniturePreview = undefined;
        placementUndo = undo;
        return name + " placed.";
      }
    );
  }

  function launch() {
    const Phaser = window.Phaser;
    if (!Phaser)
      throw new Error(
        "The game engine could not load. Reload the page to try again.",
      );
    class Apartment extends Phaser.Scene {
      preload() {
        for (const file of ["tea-tray", "bouquet", "fire-0", "fire-1"])
          this.load.image(file, assets + "decor-" + file + ".webp");
        for (const recipe of Object.keys(recipes))
          for (let stage = 0; stage < 4; stage++)
            this.load.image(`cook-${recipe}-${stage}`, dishArt(recipe, stage));
        for (const file of Object.values(rooms)) {
          if (file === "kitchen")
            this.load.image(file, assets + "room-kitchen-refined.webp");
          else this.load.image(file, assets + "room-" + file + ".webp");
        }
        for (const identity of ["Sofia", "Ismail"])
          for (const { row } of wardrobeFor(identity)) {
            const name = identity.toLowerCase();
            for (let col = 0; col < 4; col++) {
              const key = `${name}-${row}-${col}`;
              this.load.image(
                key,
                context.artURL(key + ".webp", assets + key + ".webp"),
              );
            }
          }
        furniture.forEach((_, index) =>
          this.load.image("f" + index, furnitureArt(index)),
        );
        for (const identity of ["Sofia", "Ismail"])
          for (const { row } of wardrobeFor(identity))
            for (let frame = 0; frame < 3; frame++) {
              const key = `${identity.toLowerCase()}-pair-${row}-${frame}`;
              const url = context.artURL(key + ".webp");
              if (url) this.load.image(key, url);
            }
        for (const identity of ["Sofia", "Ismail"])
          for (const { row } of wardrobeFor(identity))
            for (let frame = 0; frame < 4; frame++) {
              const key = `${identity.toLowerCase()}-motion-${row}-${frame}`;
              const url = context.artURL(key + ".webp");
              if (url) this.load.image(key, url);
            }
        for (let i = 0; i < 12; i++)
          this.load.image(
            "pose" + i,
            context.artURL(
              "pose-" + i + ".webp",
              assets + "pose-" + i + ".webp",
            ),
          );
        for (let i = 0; i < 4; i++)
          this.load.image("cat" + i, assets + "persian-" + i + ".webp");
      }
      create() {
        this.back = this.add
          .image(width / 2, height / 2, "living-room")
          .setDisplaySize(width, height);
        this.props = [];
        this.decor = [];
        this.dinnerPlates = [];
        this.activityLayers = [];
        this.stoveArt = this.add
          .sprite(715, 289, "cook-tagine-0")
          .setDepth(600)
          .setVisible(false);
        this.anims.create({
          key: "fire-flicker",
          frames: [{ key: "fire-0" }, { key: "fire-1" }],
          frameRate: 5,
          repeat: -1,
        });

        this.preview = this.add
          .image(620, 445, "f0")
          .setOrigin(0.5, 1)
          .setAlpha(0.54)
          .setVisible(false)
          .setDepth(550);
        this.shadow = this.add.ellipse(0, 0, 65, 17, 0x1e1429, 0.4);
        this.sprite = this.add.sprite(450, 470, "sofia-0-0").setOrigin(0.5, 1);
        this.pose = this.add
          .sprite(0, 0, "pose0")
          .setOrigin(0.5, 1)
          .setVisible(false);
        this.companion = this.add
          .sprite(0, 0, "ismail-0-0")
          .setOrigin(0.5, 1)
          .setVisible(false);
        this.pet = this.add.sprite(290, 490, "cat0").setOrigin(0.5, 1);
        this.motion = { route: [], speed: 0 };
        this.partnerMotion = { route: [], speed: 0 };
        this.footprints = [];
        this.keys = this.input.keyboard.createCursorKeys();
        this.input.keyboard.disableGlobalCapture();
        this.input.on("pointerdown", (pointer) =>
          floor(pointer.worldX, pointer.worldY),
        );
        this.anims.create({
          key: "cat-walk",
          frames: [0, 1, 2, 1].map((i) => ({ key: "cat" + i })),
          frameRate: 7,
          repeat: -1,
        });
        for (const identity of ["Sofia", "Ismail"])
          for (const { row } of wardrobeFor(identity)) {
            const name = identity.toLowerCase();
            const key = name + "-" + row;
            this.anims.create({
              key,
              frames: [1, 2, 3, 2].map((i) => ({ key: key + "-" + i })),
              frameRate: 8,
              repeat: -1,
            });
          }
        for (const [key, frames] of Object.entries(poses)) {
          this.anims.create({
            key: "activity-" + key,
            frames: frames.map((i) => ({ key: "pose" + i })),
            frameRate: key.endsWith("sleep") ? 1 : key === "dance" ? 2 : 3,
            repeat: key.endsWith("sleep") || key === "dance" ? -1 : 0,
          });
        }
        scene = this;
        this.refresh();
        renderInteractions();
      }
      refresh() {
        if (!state) return;
        if (this.room !== state.room) {
          this.stopActivity(false);
          if (!view3d) radio.stop();
          this.showStoveArt(null);
          this.room = state.room;
          this.back.setTexture(rooms[this.room]);
          const scale = Math.max(
            width / this.back.width,
            height / this.back.height,
          );
          this.back.setScale(scale);
          this.sprite.setPosition(450, 470);
          this.pet.setPosition(290, 490);
          this.motion = { route: [], speed: 0 };
        }
        this.props.forEach(({ image }) => image.destroy());
        const placed = state.furniture.filter(
          (item) => item.room === this.room,
        );
        const starters = starterFurniture.filter(
          (item) =>
            item.room === this.room &&
            !placed.some((prop) => prop.name === item.name),
        );
        this.props = [
          ...starters.map((item) => ({ ...item, starter: true })),
          ...placed,
        ].map((item) => {
          const index = furniture.findIndex(
            (entry) => entry.name === item.name,
          );
          const image = this.add
            .image(item.x, item.y, "f" + index)
            .setOrigin(0.5, 1)
            .setDepth(item.y);
          image.setScale(furniture[index].width / image.width);
          if (item.starter) image.setTint(0xe4cfb9);
          return { item, image };
        });
        this.refreshDecor();
        this.footprints = furnitureFootprints(this.props);
        if (this.room === "Kitchen")
          this.footprints.push({
            left: 455,
            right: 850,
            top: 300,
            bottom: 365,
          });
        const destination = this.motion.route.at(-1);
        if (destination)
          this.motion.route = planWalk(
            this.sprite,
            destination,
            this.footprints,
          );
        const choice = furniture.findIndex((item) => item.name === selected);
        this.preview.setVisible(choice >= 0);
        if (choice >= 0) {
          const anchor = previewPosition();
          this.preview.setTexture("f" + choice).setPosition(anchor.x, anchor.y);
          this.preview.setScale(furniture[choice].width / this.preview.width);
        }
        this.pet.setVisible(Boolean(state.pet));
      }
      showStoveArt(recipe, stage) {
        this.stoveArt.setVisible(Boolean(recipe));
        if (!recipe) return;
        this.stoveArt.setTexture(`cook-${recipe}-${stage}`);
        this.stoveArt.setOrigin(0.5, 0.84).setScale(63 / this.stoveArt.width);
        this.tweens.killTweensOf(this.stoveArt);
        this.stoveArt.setY(242).setAlpha(0.6);
        this.tweens.add({
          targets: this.stoveArt,
          y: 237,
          alpha: 1,
          duration: 220,
          ease: "Sine.out",
        });
      }
      refreshDecor() {
        this.decor.forEach((item) => item.destroy());
        this.decor = [];
        for (const { item, image } of this.props) {
          let texture,
            tint,
            raised = 0.62,
            size = 55;
          if (item.name === "Mint tea trolley" && state.teaAt) {
            texture = "tea-tray";
            raised = 0.68;
          } else if (
            item.name === "Flower arranging table" &&
            Object.hasOwn(bouquetTints, state.bouquetColor)
          ) {
            texture = "bouquet";
            tint = bouquetTints[state.bouquetColor];
            raised = 0.64;
          } else if (
            item.name === "Cast-iron fireplace" &&
            state.fireplaceLit
          ) {
            texture = "fire-0";
            raised = 0.28;
            size = 58;
          } else if (
            item.name === "Marble dining table" &&
            state.lastDinner?.servedAt &&
            !state.lastDinner.eatenAt
          ) {
            this.decor.push(
              ...this.plateSettings(
                item,
                image.displayWidth,
                image.displayHeight,
                state.lastDinner.recipe,
              ),
            );
            continue;
          }
          if (!texture || !this.textures.exists(texture)) continue;
          const overlay = this.add
            .sprite(
              item.x + (texture === "fire-0" ? image.displayWidth * 0.1 : 0),
              item.y - image.displayHeight * raised,
              texture,
            )
            .setOrigin(0.5, 0.85)
            .setDepth(item.y + 0.5);
          overlay.setScale(size / overlay.width);
          if (tint) overlay.setTint(tint);
          if (texture === "fire-0") overlay.play("fire-flicker");
          else
            this.tweens.add({
              targets: overlay,
              alpha: { from: 0.2, to: 1 },
              duration: 330,
              ease: "Sine.out",
            });
          this.decor.push(overlay);
        }
      }
      plateSettings(item, width, height, recipe) {
        const key = Object.hasOwn(recipes, recipe) ? recipe : "tagine";
        return [-1, 1].map((side) => {
          const plate = this.add.image(
            item.x + side * width * 0.185,
            item.y - height * 0.697,
            `cook-${key}-3`,
          );
          return plate
            .setDisplaySize(width * 0.153, width * 0.071)
            .setDepth(item.y + 4);
        });
      }
      foregroundSurface(item, width, height, depth, draw) {
        const key =
          "f" + furniture.findIndex((entry) => entry.name === item.name);
        const texture = this.add
          .image(item.x, item.y, key)
          .setOrigin(0.5, 1)
          .setDisplaySize(width, height)
          .setDepth(depth);
        const source = this.props.find(
          (prop) => prop.item.name === item.name,
        )?.image;
        if (source?.isTinted) texture.setTint(source.tintTopLeft);
        const geometry = this.make.graphics({ add: false });
        geometry.fillStyle(0xffffff, 1);
        draw(geometry);
        const mask = geometry.createGeometryMask();
        texture.setMask(mask);
        this.activityLayers.push(texture, mask, geometry);
      }
      restOnBed(action, elapsed) {
        const {
          identity,
          item,
          furnitureWidth: width,
          furnitureHeight: height,
        } = action;
        if (!this.activityLayers.length) {
          const left = item.x - width * 0.5;
          const top = item.y - height;
          this.foregroundSurface(
            item,
            width,
            height,
            item.y + 3,
            (geometry) => {
              geometry.fillPoints(
                [
                  { x: left + width * 0.5, y: top + height * 0.37 },
                  { x: left + width * 0.78, y: top + height * 0.31 },
                  { x: left + width * 0.96, y: top + height * 0.46 },
                  { x: left + width * 0.99, y: top + height * 0.69 },
                  { x: left + width * 0.53, y: top + height * 0.79 },
                ],
                true,
              );
            },
          );
        }
        const blend = Math.min(1, elapsed / 270);
        this.sprite.setVisible(blend < 1).setAlpha(1 - blend);
        this.pose
          .setVisible(true)
          .setOrigin(0.5, 1)
          .setPosition(item.x - width * 0.02, item.y - height * 0.438)
          .setRotation(-0.065)
          .setFlipX(false)
          .setDepth(item.y + 2)
          .setAlpha(blend)
          .play("activity-" + identity + "-sleep", true);
        this.pose.setScale((width * 0.69) / this.pose.width);
      }
      stopActivity(announce = true, easeOut = announce) {
        this.exitTween?.remove();
        this.exitTween = undefined;
        const current = this.activity;
        this.activity = undefined;
        this.dinnerPlates.forEach((plate) => plate.destroy());
        this.dinnerPlates = [];
        this.activityLayers.forEach((layer) => layer.destroy());
        this.activityLayers = [];
        if (current?.name === "sleep" && current.approach)
          this.sprite.setPosition(current.approach.x, current.approach.y);
        if (current?.name === "sit" && current.approach) {
          const back = current.seatTexture;
          if (easeOut && back) {
            this.pose
              .setTexture(back)
              .setPosition(this.sprite.x, this.sprite.y)
              .setFlipX(this.sprite.flipX)
              .setScale(this.sprite.displayHeight / this.pose.height)
              .setDepth(this.sprite.depth)
              .setAlpha(1)
              .setVisible(true);
          }
          this.sprite.setPosition(current.approach.x, current.approach.y);
        }
        const rise =
          current &&
          easeOut &&
          this.pose.visible &&
          this.pose.alpha > 0.5 &&
          ["sit", "sleep", "dance"].includes(current.name);
        this.companion.stop().setRotation(0).setVisible(false);
        this.sprite
          .setRotation(0)
          .setVisible(true)
          .setAlpha(rise ? 0 : 1);
        this.pose.stop().setRotation(0).setVisible(Boolean(rise));
        if (!current) return;
        if (rise) {
          if (current.name === "sit" && !current.seatTexture)
            this.pose.setTexture(
              current.identity === "sofia" ? "pose0" : "pose2",
            );
          this.exitTween = this.tweens.addCounter({
            from: 0,
            to: 1,
            duration: 230,
            ease: "Sine.inOut",
            onUpdate: (tween) => {
              this.sprite.setAlpha(tween.getValue());
              this.pose.setAlpha(1 - tween.getValue());
            },
            onComplete: () => {
              this.pose.setVisible(false);
              this.sprite.setAlpha(1);
              this.exitTween = undefined;
            },
          });
        }
        this.motion = { route: [], speed: 0 };
        if (announce) {
          renderInteractions();
          status("Tap the floor to walk.");
        }
      }
      interact(name, prop, dinner) {
        view3d?.action(arguments[0],arguments[1]?.item);
        this.stopActivity(false);
        const actor = this.sprite;
        const identity = context.name().toLowerCase();
        const other = identity === "sofia" ? "ismail" : "sofia";
        if (prop) {
          const { x, y } = prop.item;
          this.walk(x, y + 24);
          const approach = this.motion.route.at(-1) ?? actor;
          if (
            Math.hypot(
              approach.x - x,
              approach.y - Phaser.Math.Clamp(y + 24, 340, 515),
            ) > 38
          ) {
            this.motion = { route: [], speed: 0 };
            renderInteractions();
            status("Move nearby furniture to clear a path.");
            return;
          }
          this.activity = {
            name,
            identity,
            item: prop.item,
            furnitureHeight: prop.image.displayHeight,
            furnitureWidth: prop.image.displayWidth,
          };
          status(
            name === "sit" ? "Walking to the seat…" : "Walking to the bed…",
          );
        } else {
          const center = Phaser.Math.Clamp(dinner?.item.x ?? actor.x, 130, 770);
          const y = dinner ? Math.min(515, dinner.item.y + 23) : actor.y;
          const gap = dinner ? 66 : 38;
          const side = identity === "sofia" ? -1 : 1;
          this.walk(center + side * gap, y);
          this.companion
            .setPosition(center - side * 158, y)
            .setAlpha(1)
            .setVisible(true)
            .setFlipX(side < 0);
          this.partnerMotion = {
            speed: 0,
            route: planWalk(
              this.companion,
              { x: center - side * gap, y },
              this.footprints,
            ),
          };
          const otherName = other === "sofia" ? "Sofia" : "Ismail";
          const partnerKey =
            other +
            "-" +
            outfitRow(otherName, state.outfits[otherName], state.room);
          this.activity = { name, identity, center, y, partnerKey, dinner };
          status("Moving both characters into position…");
        }
        renderInteractions();
      }
      animateActivity(time, dt, moving) {
        const action = this.activity;
        if (!action) return;
        const { name, identity, item, center, y } = action;
        if (action.started === undefined) {
          if (!item) {
            const companion = this.companion;
            const approaching = stepWalk(companion, this.partnerMotion, dt);
            this.animateWalker(
              companion,
              action.partnerKey,
              approaching,
              this.partnerMotion.speed,
            );
            if (approaching || moving) return;
          } else if (moving) return;
          action.started = time;
          if (name === "sit" || name === "sleep")
            action.approach = { x: this.sprite.x, y: this.sprite.y };
          if (!item) {
            this.sprite.setFlipX(identity === "ismail");
            this.companion.setFlipX(identity === "sofia");
          }
          this.pose.setVisible(false);
          status(
            name === "sit"
              ? "Sitting. Tap the floor to stand."
              : name === "sleep"
                ? "Asleep in bed. Tap the floor to wake up."
                : name === "hug"
                  ? "Sharing a hug."
                  : "Slow dancing. Tap the floor to stop.",
          );
        }
        if (action.dinner) {
          this.animateDinner(action, time - action.started);
          return;
        }
        const actor = this.sprite;
        const beat = (time - action.started) / 540;
        actor.setVisible(true).setAlpha(1);
        if (name === "sit") {
          this.sitOnFurniture(action, time - action.started);
        } else if (name === "sleep") {
          this.restOnBed(action, time - action.started);
        } else {
          const side = identity === "sofia" ? -1 : 1;
          const elapsed = time - action.started;
          const dancing = name === "dance";
          const embrace = Math.min(
            1,
            elapsed / 450,
            Math.max(0, (3000 - elapsed) / 450),
          );
          const sway = dancing
            ? Math.sin(beat) * 13
            : Math.sin(beat) * 2 * embrace;
          const spacing = dancing ? 32 + Math.cos(beat) * 5 : 40 - 22 * embrace;
          const lift = dancing ? Math.sin(beat * 2) * 4 : 0;
          actor.setPosition(center + side * spacing + sway, y + lift);
          actor
            .setFlipX(side > 0)
            .setRotation(
              dancing ? Math.sin(beat) * 0.045 : -side * 0.09 * embrace,
            );
          this.companion
            .setPosition(center - side * spacing + sway, y - lift)
            .setVisible(true)
            .setAlpha(1)
            .setFlipX(side < 0);
          this.animateWalker(this.companion, action.partnerKey, false, 0);
          this.companion.setRotation(
            dancing ? Math.sin(beat) * 0.045 : side * 0.09 * embrace,
          );
          actor.setDepth(y + (side > 0 ? 2 : 1));
          this.companion.setDepth(y + (side > 0 ? 1 : 2));
          const alternate = dancing
            ? Math.floor(elapsed / 360) % 2 === 1
            : elapsed >= 850 && elapsed < 2200;
          const frame = dancing ? 2 : elapsed < 450 || elapsed > 2550 ? 0 : 1;
          for (const [sprite, name] of [
            [actor, identity],
            [this.companion, identity === "sofia" ? "ismail" : "sofia"],
          ]) {
            const label = name === "sofia" ? "Sofia" : "Ismail";
            const row = outfitRow(label, state.outfits[label], state.room);
            const extra = `${name}-motion-${row}-${dancing ? 2 : 3}`;
            const texture =
              alternate && this.textures.exists(extra)
                ? extra
                : `${name}-pair-${row}-${frame}`;
            if (!this.textures.exists(texture)) continue;
            const height = sprite.displayHeight;
            sprite
              .setTexture(texture)
              .setFlipX(false)
              .setScale(height / sprite.height);
          }
        }
        if (name === "hug" && time - action.started >= 3000)
          this.stopActivity();
      }
      animateDinner(action, elapsed) {
        const { meal, item, height, width } = action.dinner;
        if (!this.dinnerPlates.length) {
          status("Dinner together.");
          this.dinnerPlates = this.plateSettings(
            item,
            width,
            height,
            meal.recipe,
          );
          this.foregroundSurface(
            item,
            width,
            height,
            item.y + 3,
            (geometry) => {
              geometry.fillEllipse(
                item.x,
                item.y - height * 0.684,
                width * 0.765,
                height * 0.28,
              );
            },
          );
        }
        const pairs = [
          [this.sprite, action.identity],
          [this.companion, action.identity === "sofia" ? "ismail" : "sofia"],
        ];
        for (const [sprite, identity] of pairs) {
          const name = identity === "sofia" ? "Sofia" : "Ismail";
          const side = identity === "sofia" ? -1 : 1;
          const row = outfitRow(name, state.outfits[name], state.room);
          const key = `${identity}-motion-${row}-1`;
          const texture = this.textures.exists(key)
            ? key
            : identity === "sofia"
              ? "pose1"
              : "pose3";
          const tilt = Math.max(0, Math.sin(elapsed / 550)) * side * 0.055;
          sprite
            .stop()
            .setTexture(texture)
            .setVisible(true)
            .setAlpha(1)
            .setPosition(item.x + side * width * 0.366, item.y - height * 0.105)
            .setFlipX(false)
            .setRotation(tilt)
            .setDepth(item.y + 2);
          sprite.setScale((width * 0.84) / sprite.height);
        }
        this.dinnerPlates.forEach((plate) =>
          plate.setAlpha(1 - Math.max(0, elapsed - 2300) / 2500),
        );
        if (elapsed < 4500 || busy) return;
        this.stopActivity(false);
        change((save) => {
          if (save.lastDinner?.at !== meal.at || save.lastDinner.eatenAt)
            throw new Error("This meal is already finished.");
          save.lastDinner = {
            ...save.lastDinner,
            eatenAt: new Date().toISOString(),
          };
        }, "Dinner together. ♥");
      }
      sitOnFurniture(action, elapsed) {
        const { item, identity, approach, furnitureHeight, furnitureWidth } =
          action;
        const name = identity === "sofia" ? "Sofia" : "Ismail";
        const row = outfitRow(name, state.outfits[name], state.room);
        const lowering = `${identity}-motion-${row}-0`;
        const seated = `${identity}-motion-${row}-1`;
        const texture = elapsed < 310 ? lowering : seated;
        const actor = this.sprite;
        const anchor = seatAnchors[item.name] ?? { x: 0, y: 0.4 };
        const progress = Math.min(1, elapsed / 460);
        const ease = progress * progress * (3 - 2 * progress);
        const height = (155 + (item.y - 350) * 0.39) * 1.25;
        const goalX = item.x + anchor.x * furnitureWidth;
        const goalY = item.y - anchor.y * furnitureHeight + height * 0.29;
        if (this.textures.exists(texture)) {
          action.seatTexture = lowering;
          actor.setTexture(texture);
        } else {
          const base = identity === "sofia" ? 0 : 2;
          actor.setTexture("pose" + (base + (elapsed < 310 ? 0 : 1)));
        }
        actor
          .setPosition(
            approach.x + (goalX - approach.x) * ease,
            approach.y + (goalY - approach.y) * ease,
          )
          .setRotation(0)
          .setFlipX(false)
          .setDepth(item.y + 12);
        actor.setScale(height / actor.height);
      }
      walk(x, y) {
        view3d?.walk(arguments[0],arguments[1]);
        if (this.activity) {
          this.stopActivity(false, true);
          renderInteractions();
          status("Tap the floor to walk.");
        }
        this.motion.route = planWalk(this.sprite, { x, y }, this.footprints);
      }
      animateWalker(actor, key, moving, speed) {
        if (moving) {
          actor.play(key, true);
          actor.anims.timeScale = Math.max(0.5, speed / 160);
        } else actor.stop().setTexture(key + "-0");
        const height =
          (155 + (actor.y - 350) * 0.39) *
          ([
            "Living room",
            "Kitchen",
            "Bedroom",
            "Bathroom",
            "Balcony",
          ].includes(state?.room)
            ? 1.25
            : 1);
        actor.setScale(height / actor.height).setDepth(actor.y);
      }
      update(time, delta) {
        if (!state) return;
        const dt = Math.min(delta, 50) / 1000;
        const actor = this.sprite;
        const focused = document.activeElement === stage;
        if (
          focused &&
          time >= (this.nextKeyboardWalk ?? 0) &&
          (this.keys.left.isDown ||
            this.keys.right.isDown ||
            this.keys.up.isDown ||
            this.keys.down.isDown)
        ) {
          this.nextKeyboardWalk = time + 75;
          this.walk(
            actor.x + 32 * (this.keys.right.isDown - this.keys.left.isDown),
            actor.y + 32 * (this.keys.down.isDown - this.keys.up.isDown),
          );
        }
        const name = context.name();
        const key =
          name.toLowerCase() +
          "-" +
          outfitRow(name, state.outfits[name], state.room);
        const moving = stepWalk(actor, this.motion, dt);
        this.animateWalker(actor, key, moving, this.motion.speed);
        this.animateActivity(time, dt, moving);
        this.shadow
          .setPosition(actor.x, actor.y - 4)
          .setDepth(actor.y - 1)
          .setAlpha(actor.alpha)
          .setVisible(actor.visible);
        if (state.pet) {
          const cat = this.pet;
          const follow = performance.now() < playingUntil;
          const tx = follow ? actor.x - 52 : 282 + Math.sin(time / 1700) * 76;
          const ty = follow ? actor.y + 12 : 485;
          const dx = tx - cat.x,
            dy = ty - cat.y,
            distance = Math.hypot(dx, dy);
          if (distance > 8) {
            const step = Math.min(distance, dt * (follow ? 165 : 55));
            cat.setPosition(
              cat.x + (dx / distance) * step,
              cat.y + (dy / distance) * step,
            );
            cat.setFlipX(dx < 0).play("cat-walk", true);
          } else cat.stop().setTexture("cat3");
          cat.setScale(64 / cat.width).setDepth(cat.y);
        }
      }
    }
    stage.tabIndex = 0;
    stage.addEventListener("keydown", (event) => {
      if (event.key.startsWith("Arrow")) event.preventDefault();
    });
    game = new Phaser.Game({
      type: Phaser.AUTO,
      width,
      height,
      parent: stage,
      transparent: true,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      scene: Apartment,
      input: { touch: { capture: true } },
    });
  }

  async function open() {
    visible = true;
    let key;
    try {
      key = context.user()?.id + ":" + context.partner();
    } catch {
      key = "";
    }
    if (key && key === accountKey && game) {
      if (!view3d) game?.loop.wake();
      game?.scale.refresh();
      try {
        const latest = await transact();
        if (accountKey !== key) return;
        state = latest;
        if (visible) render();
      } catch (error) {
        if (visible) status(error.message);
        if (lastIdentity !== context.name()) render();
      }
      lastIdentity = context.name();
      return;
    }
    const token = Symbol();
    open.token = token;
    state = undefined;
    clearTimeout(familyTimer);
    familyEntry.hidden = true;
    accountKey = "";
    scene = undefined;
    if (game) {
      game.destroy(true);
      game = undefined;
    }
    nav.replaceChildren();
    tools.replaceChildren();
    interactions.replaceChildren();
    sign.hidden = true;
    drawer.replaceChildren();
    wallet.textContent = "";
    selected = undefined;
    status("Loading your world…");
    try {
      const [loaded] = await Promise.all([transact(), loadEngine()]);
      if (open.token !== token || !visible) return;
      state = loaded;
      accountKey = key;
      lastIdentity = context.name();
      render();
      launch();
      status(
        "Tap the floor to walk, or focus the room and use the arrow keys.",
      );
    } catch (error) {
      if (open.token !== token) return;
      status(error.message);
      button(tools, "Try again", open);
    }
  }
  return {
    open,
    async open3D() {
      await open();
      if (!visible || !state) return;
      shell.scrollIntoView({ block: 'start' });
      if (!view3d) await toggle3d();
    },
    close: () => {
      visible = false;
      clearTimeout(familyTimer);
      view3d?.dispose();view3d=null;
      open.token = undefined;
      television?.close();
      cooking.close();
      radio.stop();
      game?.destroy(true);
      game = scene = state = accountKey = undefined;
      drawer.replaceChildren();
    },
    pause: () => {
      visible = false;
      clearTimeout(familyTimer);
      view3d?.dispose();view3d=null;
      stage.querySelectorAll('canvas').forEach(c=>c.style.display='');
      cooking.close();
      radio.stop();
      game?.loop.sleep();
    },
  };
}
