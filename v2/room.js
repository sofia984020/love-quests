import { makeNursery } from './nursery.js?v=evening-home1';
import { mountCameraDrag } from './camera-drag.js';
import { housePlan, roomPath, passageCandidates } from './house-plan.js';
import { mountCameraControls } from './camera-controls.js';
import { placementFootprint, createPlacedFurniture } from './placed-furniture.js?v=evening-home1';
import { createShowpieces } from './catalog-showpieces.js?v=room-finish1';
import { furnishLivingRoom } from './furniture.js?v=room-finish1';
import { createWaterfront } from './waterfront.js';
import { roundedFurniture, finishSurfaces, addReferenceInterior } from './interior-art.js?v=waterfront2';
import { initLighting } from './lighting.js';
import { loadActor } from './rig.js?v=evening-home1';
import { route } from './navigation.js?v=controls5';
import { avatarUrls, catUrl } from './avatar-access.js?v=waterfront2';
import { makePersian } from './persian.js?v=cat94';
import { buildRooms } from './rooms.js?v=room-finish1';
import { createTelevision } from './television.js?v=showpieces1';

async function start(host = {}) {
  const root = host.root ?? document;
  const canvas = host.canvas ?? root.querySelector('#world');
  const status = host.status ?? root.querySelector('#status');
  const B = window.BABYLON;
  if (!B?.SceneLoader) throw new Error('The 3D engine could not start.');
  const basicGraphics = new URLSearchParams(location.search).get('graphics') === 'basic';
  let engine;
  try {
    engine = new B.Engine(canvas, !basicGraphics, {
      adaptToDeviceRatio: false,
      disableWebGL2Support: basicGraphics,
      failIfMajorPerformanceCaveat: false
    });
  } catch (cause) {
    if (!/webgl|context/i.test(cause?.message ?? '')) throw cause;
    status.textContent = 'This browser could not start the 3D renderer.';
    root.querySelector('#graphics-help').hidden = false;
    root.querySelector('#compatibility-link').hidden = basicGraphics;
    root.querySelector('aside').hidden = true;
    return;
  }
  const reducedGraphics = basicGraphics || engine.webGLVersion < 2;
  engine.setHardwareScalingLevel(reducedGraphics ? 1 : 1 / Math.min(devicePixelRatio, 1.5));
  const scene = new B.Scene(engine);
  scene.useRightHandedSystem = true;
  scene.clearColor = new B.Color4(.62, .45, .54, 1);
  const V = (x, y, z) => new B.Vector3(x, y, z);
  const overview = { alpha: -.72, beta: 1.08, radius: 30, target: V(2.5, .4, -2.6) };
  const roomRadius = 13.4;
  const camera = new B.ArcRotateCamera('camera', -1.16, 1.03, roomRadius, V(0, .8, .25), scene);
  camera.inputs.removeByType('ArcRotateCameraPointersInput');
  camera.attachControl(canvas, true);
  camera.lowerRadiusLimit = 2.5;
  camera.pinchPrecision = 65;
  camera.pinchDeltaPercentage = .013;
  camera.wheelDeltaPercentage = .035;
  camera.inertia = .72;
  camera.lowerBetaLimit = .48;
  camera.upperRadiusLimit = 49;
  camera.upperBetaLimit = 1.47;
  camera.panningSensibility = 0;
  canvas.style.touchAction = 'none';

  const ambient = new B.HemisphericLight('interior fill', V(0, 1, 0), scene);
  ambient.intensity = .68;
  ambient.groundColor = new B.Color3(.36, .29, .36);
  const sun = new B.DirectionalLight('sunset', V(-1, -1.7, -1), scene);
  sun.position = V(4, 7, 6);
  sun.diffuse = new B.Color3(1, .78, .63);
  sun.intensity = 1.4;
  const portraitFill = new B.HemisphericLight('soft avatar fill', V(.32, .65, -.7), scene);
  portraitFill.diffuse = B.Color3.FromHexString('#FFEBDD');
  portraitFill.groundColor = B.Color3.FromHexString('#827386');
  portraitFill.intensity = .40;
  portraitFill.setEnabled(false);
  const shadows = new B.ShadowGenerator(reducedGraphics ? 512 : 1024, sun);
  if (reducedGraphics) shadows.usePoissonSampling = true;
  else {
    shadows.usePercentageCloserFiltering = true;
  }
  shadows.bias = .0015;
  shadows.normalBias = .025;
  const material = (name, color, roughness = .8, metallic = 0) => {
    const mat = new B.PBRMaterial(name, scene);
    mat.albedoColor = B.Color3.FromHexString(color);
    mat.metallic = metallic;
    mat.roughness = roughness;
    return mat;
  };
  const oak = material('glazed espresso parquet', '#563047', .48);
  const bouclé = material('cream upholstery', '#E8D9CA', .65);
  const plaster = material('Parisian ivory wall', '#F0E4DC');
  const bronze = material('brushed bronze', '#C69748', .32, .75);
  const walnut = material('walnut', '#38202B');
  const slate = material('ivory woven rug', '#eee0cf');
  const pillow = material('rose velvet cushions', '#9B284D');
  const glass = material('warm glazing', '#DBCBD8', .18, .15);
  glass.alpha = .14;
  const bezel = material('TV bezel', '#171721', .42);
  const screen = material('TV screen', '#191725', .26);
  const sea = material('Atlantic', '#446D8B', 1);
  const marble = material('original black gold marble', '#FFFFFF', .24);
  finishSurfaces(B, scene, oak, bouclé, slate, marble);
  const updateLighting = initLighting({ B, scene, ambient, sun, sea,
    selector: root.querySelector('#lighting'), clock: root.querySelector('#house-clock') });
  const box = (name, width, height, depth, x, y, z, mat) => {
    const mesh = B.MeshBuilder.CreateBox(name, { width, height, depth }, scene);
    mesh.position.set(x, y, z);
    mesh.material = mat;
    mesh.receiveShadows = true;
    mesh.isPickable = false;
    return mesh;
  };
  const floor = box('floor', 9, .16, 7, 0, -.081, 0, oak);
  floor.metadata = { isFloor: true };
  floor.isPickable = true;
  box('side wall', .13, 3, 7, -4.5, 1.5, 0, plaster);
  box('walnut wall panel', .045, 2.95, 2.7, -4.414, 1.49, 1.76, walnut);
  for (let i = 0; i < 11; i++) box('wall slat', .055, 2.88, .052, -4.378, 1.49, .54 + i * .24, oak);
  box('skirting board', .085, .14, 6.95, -4.41, .07, 0, bronze);
  const trimStart = scene.meshes.length;
  box('window sill', 9, .17, .2, 0, .085, 3.5, bronze);
  box('window header', 9, .15, .2, 0, 3, 3.5, bronze);
  box('glazing', 9, 2.85, .02, 0, 1.52, 3.52, glass);
  for (const x of [-4.45, -2.22, 0, 2.22, 4.45]) box('mullion', .06, 2.9, .12, x, 1.54, 3.5, bronze);
  const curtain=material('ivory drapery','#EFE3DC',.85);
  for(const edge of [-1,1])for(let i=0;i<8;i++){
    const fold=B.MeshBuilder.CreateCylinder('velvet curtain fold',{height:2.85,diameter:.14,tessellation:12},scene);
    fold.position.set(edge*(4.42-i*.105),1.5,3.34);fold.material=curtain;fold.isPickable=false;
  }
  const windowTrim = scene.meshes.slice(trimStart);
  const waterfront = createWaterfront(B, scene, sea);
  addReferenceInterior(B, scene, { box, bronze, walnut });
  const amber = material('amber ceiling trim', '#EB844F', .5);
  amber.emissiveColor = B.Color3.FromHexString('#943725');
  box('warm ceiling light', 8.95, .026, .068, 0, 2.955, 3.37, amber);
  box('warm wall light', .065, .022, 6.93, -4.39, 2.955, 0, amber);
  const rugTrim = material('woven rug binding', '#b39583', .88);
  box('ivory living room rug', 4.55, .018, 3.22, .37, .012, .94, slate);
  for (const x of [-1.87, 2.61]) box('rug binding', .038, .021, 3.2, x, .018, .94, rugTrim);
  for (const z of [-.64, 2.52]) box('rug binding', 4.49, .021, .038, .37, .018, z, rugTrim);
  const furniture = (action, mesh) => {
    mesh.metadata = { action };
    mesh.isPickable = true;
    shadows.addShadowCaster(mesh);
    return mesh;
  };
  const soft = (name, dims, position, surface, radius) =>
    roundedFurniture(B, scene, name, dims, position, surface, radius);
  let seatTop = .46;
  const seatDepth = 1.94;
  const sofaApproach = 1.35;
  const layout = new Map();
  const sofaOffset = { x: 0, z: 0 };
  const sofaFallbackStart = scene.meshes.length;
  furniture('sit', soft('sofa base', [3.24, .27, 1.04], [0, .24, 2.2], bouclé, .11));
  furniture('sit', soft('sofa back', [3.24, .72, .24], [0, .62, 2.68], bouclé, .11));
  for (const x of [-.64, .64]) {
    furniture('sit', soft('sofa cushion', [1.25, .12, .96], [x, seatTop - .06, 2.15], bouclé, .055));
    const cushion = furniture('sit', soft('throw cushion', [.37, .35, .16], [x * 1.75, .65, 2.47], pillow, .072));
    cushion.rotation.z = x < 0 ? -.22 : .22;
  }
  for (const x of [-1.48, 1.48]) {
    furniture('sit', soft('sofa arm', [.23, .39, 1.08], [x, .46, 2.2], bouclé, .105));
    for (const z of [1.83, 2.54]) box('sofa leg', .075, .11, .075, x, .055, z, bronze);
  }
  for(let i=0;i<9;i++){
    const x=-1.28+i*.32;
    furniture('sit',soft('velvet channel tuft',[.32,.73,.25],[x,.72,2.62],bouclé,.12));
  }
  for(const x of [-1.48,1.48]){
    furniture('sit',soft('rounded velvet arm',[.29,.43,1.03],[x,.52,2.2],bouclé,.13));
    box('gold sofa base rail',.055,.065,1.04,x,.14,2.2,bronze);
  }
  box('gold sofa front rail',3.15,.065,.065,0,.14,1.69,bronze);
  const sofaFallback = scene.meshes.slice(sofaFallbackStart);
  shadows.addShadowCaster(soft('original marble block table',[1.72,.31,.72],[0,.185,.06],marble,.035));
  box('table gold plinth',1.62,.055,.64,0,.035,.06,bronze);
  for(let i=0;i<9;i++){
    const vein=box('gold marble vein',.003,.009,.34,-.75+i*.18,.32,.425,bronze);
    vein.rotation.x=.7;vein.rotation.z=.55;
  }
  const lampBase=B.MeshBuilder.CreateCylinder('original gold lamp base',{diameter:.48,height:.075,tessellation:32},scene);
  lampBase.position.set(-2.35,.04,2.2);lampBase.material=bronze;lampBase.isPickable=false;
  const points=[V(-2.35,.08,2.2),V(-2.35,1.65,2.2)];
  for(let i=0;i<=20;i++){const a=Math.PI-i*Math.PI/20;points.push(V(-1.98+.37*Math.cos(a),1.65+.37*Math.sin(a),2.2));}
  const stem=B.MeshBuilder.CreateTube('arched gold lamp',{path:points,radius:.025,tessellation:12},scene);stem.material=bronze;stem.isPickable=false;
  const shade=B.MeshBuilder.CreateSphere('gold dome shade',{diameter:.52,slice:.5,segments:24},scene);
  shade.position.set(-1.61,1.65,2.2);shade.material=bronze;shade.isPickable=false;
  box('coffee table book', .28, .065, .2, -.36, .395, .03, pillow).rotation.y = .16;
  box('coffee table book pages', .265, .04, .186, -.36, .395, .03, plaster).rotation.y = .16;
  const ceramics = material('glazed forest ceramic', '#497568', .26);
  const foliage = material('rubber plant leaves', '#547150', .68);
  for (const [x, z] of [[-3.37, 2.58], [3.45, 2.44]]) {
    const pot = B.MeshBuilder.CreateCylinder('floor planter', {
      diameterTop: .48, diameterBottom: .34, height: .46, tessellation: 16
    }, scene);
    pot.position.set(x, .23, z); pot.material = ceramics; pot.isPickable = false;
    shadows.addShadowCaster(pot);
    for (let i = 0; i < 7; i++) {
      const angle = i * 2.4;
      const leaf = B.MeshBuilder.CreateSphere('rubber plant leaf', { segments: 8 }, scene);
      leaf.scaling.set(.29, .055, .51);
      leaf.rotation.set(.52, angle, .29);
      leaf.position.set(x + Math.cos(angle) * .25, .64 + i * .069, z + Math.sin(angle) * .22);
      leaf.material = foliage; leaf.isPickable = false;
    }
  }
  const showpieces = createShowpieces(B, scene);
  const mediaCenter = new B.TransformNode('living room PlayStation setup', scene);
  showpieces('PlayStation setup', mediaCenter, screen);
  const mediaDefault = { x: -3.38, z: -.96, yaw: 1.30 };
  mediaCenter.position.set(mediaDefault.x, 0, mediaDefault.z);
  mediaCenter.rotation.y = mediaDefault.yaw;
  const accent = new B.TransformNode('living cream reading chair', scene);
  accent.position.set(2.71, 0, 1.14);
  accent.rotation.y = -1.24;
  showpieces('Velvet accent chair', accent, undefined, { cream: true });
  const record = new B.TransformNode('living walnut record cabinet', scene);
  record.position.set(3.41, 0, -.93);
  record.rotation.y = -Math.PI / 2;
  showpieces('Record player', record);
  for (const mesh of [...accent.getChildMeshes(), ...record.getChildMeshes()]) {
    mesh.receiveShadows = true;
    shadows.addShadowCaster(mesh);
  }
  for (const mesh of mediaCenter.getChildMeshes()) {
    mesh.receiveShadows = true;
    shadows.addShadowCaster(mesh);
  }

  // Decorative Victorian details, kept within the existing room footprint.
  const ivory = material('ivory trim', '#F5EAE0', .64);
  const antiqueGold = material('antique gold trim', '#C6A46C', .35, .55);
  const rose = material('original red roses', '#8F102A', .76);
  for (const z of [-2.25,-.55]) {
    for (const y of [.23,2.65]) box('wall panel horizontal molding',.035,.055,1.35,-4.405,y,z,ivory);
    for (const dz of [-.675,.675]) box('wall panel vertical molding',.035,2.42,.055,-4.405,1.44,z+dz,ivory);
  }
  box('gold picture rail',.055,.045,6.8,-4.37,2.79,0,antiqueGold);
  // A small floral arrangement on the coffee table.
  const vase=B.MeshBuilder.CreateCylinder('porcelain vase',{height:.20,diameterTop:.09,diameterBottom:.14,tessellation:20},scene);
  vase.position.set(.45,.455,.06);vase.material=antiqueGold;vase.isPickable=false;
  for(let i=0;i<5;i++){
    const a=i*2.4, x=.45+Math.cos(a)*.065,z=.06+Math.sin(a)*.065;
    const stem=B.MeshBuilder.CreateCylinder('flower stem',{height:.19,diameter:.009,tessellation:6},scene);
    stem.position.set(x,.615,z);stem.material=foliage;stem.isPickable=false;
    for(let j=0;j<5;j++){
      const angle=j*Math.PI*2/5;
      const petal=B.MeshBuilder.CreateSphere('rose petal',{segments:6},scene);
      petal.scaling.set(.055,.026,.055);
      petal.position.set(x+Math.cos(angle)*.024,.72,z+Math.sin(angle)*.024);
      petal.material=rose;petal.isPickable=false;
    }
  }
  const livingObstacles = [
    { minX: -3.83, maxX: -2.91, minZ: 2.12, maxZ: 3.04 },
    { minX: 2.99, maxX: 3.91, minZ: 1.98, maxZ: 2.90 },
    { minX: -1.79, maxX: 1.79, minZ: 1.47, maxZ: 2.98 },
    { minX: -1.05, maxX: 1.05, minZ: -.5, maxZ: .64 },
    { minX: -3.95, maxX: -2.78, minZ: -2.31, maxZ: .39 }
  ];
  const living = { label: 'Living room', obstacles: livingObstacles, stations: {},
    meshes: scene.meshes.filter(mesh => !waterfront.includes(mesh)) };
  const accentFootprint = { minX:2.13,maxX:3.28,minZ:.51,maxZ:1.76 };
  const recordFootprint = { minX:2.94,maxX:3.88,minZ:-2.02,maxZ:.16 };
  livingObstacles.push(accentFootprint, recordFootprint);
  const rooms = { living, ...buildRooms({ scene, box, soft, material, furniture }) };
  const deckMaterial = material('floating house limestone fascia', '#9a7262', .55);
  box('continuous floating house foundation', 37.55,.53,14.96,4.74,-.415,-3.74,deckMaterial);
  box('floating house brass reveal', 37.56,.035,14.97,4.74,-.24,-3.74,bronze);
  for(const [key,space] of Object.entries(rooms)){
    const [x,z]=housePlan[key];
    space.key=key;
    space.anchor=new B.TransformNode(key+' room anchor',scene);
    for(const mesh of space.meshes){
      if(!mesh.parent)mesh.parent=space.anchor;
      mesh.setEnabled(true);
    }
    space.anchor.position.set(x,0,z);
  }
  const actorLayer = new B.TransformNode('active occupants',scene);
  const thresholds = new Set();
  for(const [key,space] of Object.entries(rooms)){
    const [x,z]=housePlan[key];
    for(const adjacent of Object.keys(rooms)){
      if(roomPath(key,adjacent).length!==2)continue;
      const [nx,nz]=housePlan[adjacent];
      const tag=[key,adjacent].sort().join('/');
      if(thresholds.has(tag))continue;
      thresholds.add(tag);
      if (nx!==x) box('brass-trimmed timber threshold',.51,.16,7,(x+nx)/2,-.081,z,oak);
      else box('brass-trimmed timber threshold',9,.16,.51,x,-.081,(z+nz)/2,oak);
    }
  }
  const placeholders = {
    sofa: mesh => sofaFallback.includes(mesh) && mesh.name !== 'throw cushion',
    table: mesh => /^(original marble block table|table gold plinth|gold marble vein)$/.test(mesh.name),
    pillows: mesh => mesh.name === 'throw cushion',
    leftPlant: mesh => /^(floor planter|rubber plant leaf)$/.test(mesh.name) && mesh.position.x < 0,
    rightPlant: mesh => /^(floor planter|rubber plant leaf)$/.test(mesh.name) && mesh.position.x > 0,

  };
  const preview = B.MeshBuilder.CreateGround('furniture placement preview', { width: 1, height: 1 }, scene);
  preview.position.y = .014;
  preview.isPickable = false;
  const previewMaterial = new B.StandardMaterial('furniture placement preview material', scene);
  previewMaterial.emissiveColor = B.Color3.FromHexString('#efad9e');
  previewMaterial.disableLighting = true;
  previewMaterial.alpha = .54;
  preview.material = previewMaterial;
  preview.setEnabled(false);
  accent.parent = living.anchor;
  record.parent = living.anchor;
  const nursery = makeNursery(B, scene, rooms.bedroom, material);
  const props = furnishLivingRoom(B, scene, shadows, living);
  const cat = makePersian(B, scene, material, shadows);
  cat.root.parent = actorLayer;
  cat.root.position.set(3.05, 0, .62);
  cat.root.rotation.y = -1.28;
  cat.root.getChildMeshes().forEach(mesh => mesh.setEnabled(false));
  let catLoaded = false;
  let catAdopted = !host.db;
  let disposed = false;
  let room = living;
  const placedFurniture = createPlacedFurniture(B, scene, shadows, rooms, (name, space) => space !== living || (name !== 'PlayStation setup' && !layout.has(name)), showpieces, screen);
  const actors = [];
  let active = 0;
  let running = false;
  let media = 'off';
  let activityId = 0;
  let cameraMove = null;
  const cameraDrag = mountCameraDrag(canvas, camera, () => { cameraMove = null; });
  let dance = null;
  const activityQueue = [];
  const utensils = ['Sofia', 'Ismail'].map(name => {
    const utensil = box(name + ' dinner utensil', .026,.014,.15, 0,0,0, bronze);
    utensil.isPickable = false;
    utensil.setEnabled(false);
    return utensil;
  });
  const television = createTelevision(B, scene, screen, root.querySelector('#arcade'),
    root.querySelector('#arcade-score'));
  const say = message => { status.textContent = message; };
  const setMedia = mode => {
    const wasWatching = media !== 'off';
    media = mode;
    television.setMode(mode);
    if (mode !== 'off' || wasWatching) {
      cameraMove = mode === 'off'
        ? { ...overview, radius: roomRadius, target: living.anchor.position.add(V(0, 1.12, .1)) }
        : { alpha: -.92, beta: 1.13, radius: 7.6, target: living.anchor.position.add(V(-.72, .91, .63)) };
    }
  };

  function stand(actor) {
    actor.arrival = null;
    actor.path = [];
    actor.waveTime = 0;
    actor.state = 'idle';
    if (actor.station) {
      actor.root.position.set(actor.station.approach[0], 0, actor.station.approach[1]);
      actor.station = null;
    }
    if (actor.seat) {
      actor.root.position.set(actor.seat.x, 0, actor.seat.approach);
      actor.seat = null;
      actor.seating = null;
    }
  }

  function walkTo(actor, point, arrival = null) {
    const [x, z] = actor.station?.approach ?? [actor.root.position.x, actor.root.position.z];
    const start = actor.seat ? { x: actor.seat.x, z: actor.seat.approach } : { x, z };
    const path = route(start, point, room.obstacles);
    if (!path) return false;
    stand(actor);
    actor.path = path;
    actor.arrival = arrival;
    return true;
  }

  const sofaActions = {
    sit: { label: 'Sitting together.', media: 'off', gap: .63, poses: ['sit', 'sit'] },
    tv: { label: 'Watching TV together.', media: 'tv', gap: .63, poses: ['sit', 'sit'] },
    play: { label: 'Playing console together.', media: 'play', gap: .63, poses: ['play', 'play'] },
    cuddle: { label: 'Cuddling together.', media: 'off', gap: .23, poses: ['cuddleRight', 'cuddleLeft'] }
  };

  function finishSeating(mode, activity) {
    if (activity !== activityId || !actors.every(person =>
      person.seat?.activity === activity && !person.seating)) return;
    setMedia(sofaActions[mode].media);
    if (sofaActions[mode].media === 'off')
      cameraMove = { alpha: -1.17, beta: 1.18, radius: 5.8,
        target: living.anchor.position.add(V(sofaOffset.x, .94, 1.70 + sofaOffset.z)) };
    say(sofaActions[mode].label);
  }

  function useSofa(mode) {
    cancelDance();
    const activity = ++activityId;
    const { gap, poses } = sofaActions[mode];
    if (actors.every(actor => actor.seat && !actor.seating && Math.abs(Math.abs(actor.seat.x - sofaOffset.x) - gap) < .001)) {
      for (const [index, actor] of actors.entries()) {
        actor.seat.activity = activity;
        actor.state = poses[index];
      }
      finishSeating(mode, activity);
      return;
    }
    setMedia('off');
    say('Heading to the sofa…');
    actors.forEach((actor, index) => {
      const x = sofaOffset.x + (index === 0 ? -gap : gap);
      const approach = sofaApproach + sofaOffset.z;
      walkTo(actor, { x, z: approach }, () => {
        if (activity !== activityId) return;
        actor.seat = { x, activity, approach, depth: seatDepth + sofaOffset.z };
        actor.seating = { elapsed: 0, yaw: actor.root.rotation.y, mode, activity, clip: poses[index] };
      });
    });
  }

  const coupleActions = {
    hold: { label: 'Holding hands.', poses: ['holdLeft', 'holdRight'], gap: .28, sideBySide: true },
    dance: { label: 'Dancing together.', poses: ['dance', 'dancePartner'], gap: .30 },
    slow: { label: 'Slow dancing.', poses: ['slow', 'slowPartner'], gap: .29 },
    hug: { label: 'Sharing a hug.', poses: ['hug', 'hug'], gap: .19, duration: 3.15 },
    talk: { label: 'Talking together.', poses: ['talk', 'idle'], gap: .54, duration: 4 },
    laugh: { label: 'Laughing together.', poses: ['laugh', 'laugh'], gap: .54, duration: 3 },
    compliment: { label: 'Sharing a compliment.', poses: ['talk', 'laugh'], gap: .54, duration: 3.8 },
    blow: { label: 'Blowing a kiss.', poses: ['blow', 'idle'], gap: .56, duration: 2.7 },
    kiss: { label: 'Sharing a kiss.', poses: ['kissReceive', 'kiss'], gap: .24, duration: 3.1, contact: 'lips' },
    cheek: { label: 'A kiss on the cheek.', poses: ['cheekReceive', 'cheek'], gap: .23, duration: 3.1, contact: 'cheek' },
    forehead: { label: 'A forehead kiss.', poses: ['hug', 'forehead'], gap: .19, duration: 2.86, contact: 'forehead' }
  };

  function startDance(mode) {
    const interaction = coupleActions[mode];
    if (actors.length !== 2) return;
    const closing = mode === 'hug' || mode === 'forehead' || interaction.contact;
    const gap = closing ? .34 : interaction.gap;
    const currentPositions = actors.map(actor => actor.station
      ? { x: actor.station.approach[0], z: actor.station.approach[1] }
      : actor.seat ? { x: actor.seat.x, z: actor.seat.approach ?? 1.35 }
        : actor.root.position);
    const centers = [[0, 1.04], [0, -1.35], [-2.2, .7], [2.2, .7],
      [0, .15], [-2.2, -1.4], [2.2, -1.4], [0, -2.1]];
    const stage = centers.map(([x, z]) => ({
      x, z, points: [{ x: x - gap, z }, { x: x + gap, z }]
    })).find(candidate => candidate.points.every((point, i) =>
      route(currentPositions[i], point, room.obstacles)));
    if (!stage) {
      say('There is not enough clear floor for this activity.');
      return;
    }
    cancelDance();
    const activity = ++activityId;
    setMedia('off');
    const poses = active === 1 && ['talk','compliment','blow'].includes(mode) ? [...interaction.poses].reverse() : interaction.poses;
    dance = { activity, elapsed: 0, ready: new Set(), arrived: new Set(), stage, gap, closing, ...interaction, poses };
    say('Moving together…');
    actors.forEach((actor, index) => {
      walkTo(actor, stage.points[index], () => {
        if (dance?.activity === activity) dance.arrived.add(index);
      });
    });
  }

  function turnAngle(from, to) {
    return Math.atan2(Math.sin(to - from), Math.cos(to - from));
  }

  function updateCouple(seconds) {
    if (!dance || dance.arrived.size !== actors.length) return;
    if (dance.ready.size < actors.length) {
      actors.forEach((person, i) => {
        const target = dance.sideBySide ? 0 : (i === 0 ? Math.PI / 2 : -Math.PI / 2);
        const remaining = turnAngle(person.root.rotation.y, target);
        const turn = Math.min(Math.abs(remaining), seconds * 5.6);
        person.root.rotation.y += Math.sign(remaining) * turn;
        if (Math.abs(remaining) <= .04) dance.ready.add(i);
      });
      if (dance.ready.size === actors.length) {
        actors.forEach((person, i) => { person.state = dance.poses[i]; });
        say(dance.label);
      }
      return;
    }
    dance.elapsed += seconds;
    if (dance.duration && dance.elapsed >= dance.duration) {
      cancelDance();
      const next = activityQueue.shift();
      if (next) startDance(next);
      else say('Tap the floor to move.');
    }
  }

  function cancelDance() {
    if (!dance) return;
    const poses = dance.poses;
    dance = null;
    for (const actor of actors) {
      if (poses.includes(actor.state) || actor.path.length) actor.state = 'idle';
      actor.path = [];
      actor.arrival = null;
    }
  }

  function changeRoom(key, arrivals) {
    const next = rooms[key];
    if (!next || room === next) return;
    activityId++;
    activityQueue.length = 0;
    cancelDance();
    setMedia('off');
    room = next;
    actorLayer.position.copyFrom(room.anchor.position);
    placedFurniture.refresh();
    cameraMove = { ...overview, radius: arrivals ? 17 : roomRadius,
      target: room.anchor.position.add(V(0, 1.12, .1)) };
    cat.root.position.set(3.05, 0, room.label === 'Bathroom' ? -.14 : .62);
    actors.forEach((actor, i) => {
      stand(actor);
      const landing = arrivals?.[i];
      actor.root.position.set(landing?.x ?? (i === 0 ? -2 : 2.65), 0, landing?.z ?? -1.64);
      if (!landing) actor.root.rotation.y = 0;
    });
    root.querySelector('#room-title').textContent =
      room === living ? 'Oceanview Living Room' : room.label;
    for (const button of root.querySelectorAll('[data-room]')) {
      button.setAttribute('aria-pressed', String(button.dataset.room === key));
    }
    for (const button of root.querySelectorAll('[data-station]')) {
      button.hidden = !room.stations[button.dataset.station];
    }
    root.querySelector('#recipe').hidden = key !== 'kitchen';
    for (const action of Object.keys(sofaActions)) {
      const button = root.querySelector(`[data-action="${action}"]`);
      if (button) button.hidden = room !== living;
    }
    say(`${room.label}. Tap the floor or select a furniture action.`);
  }

  function useStation(action, choice, finish) {
    const station = room.stations[action];
    if (!station) return;
    if (station.check && !station.check()) {
      say('Cook a meal first.');
      return;
    }
    const actor = actors[active];
    if (actors.some(person => person !== actor && person.station?.definition === station)) {
      say('Your partner is using this spot.');
      return;
    }
    const recipe = action === 'cook' ? (choice ?? root.querySelector('#recipe').value) : null;
    const [x, z] = station.approach;
    cancelDance();
    const activity = ++activityId;
    if (!walkTo(actor, { x, z }, () => {
      if (activity !== activityId) return;
      actor.station = { definition: station, approach: station.approach, elapsed: 0,
        done: false, recipe, finish, activity, start: [x, z] };
      actor.root.rotation.y = station.yaw;
      actor.state = station.clip;
      say(`${station.label} · ${actor.name}`);
    })) say('That spot is blocked.');
    else say(`${actor.name} is heading over…`);
  }

  function approachSharedSpots(party, seats, message, arrived) {
    const points = seats.map(seat => ({ x: seat.approach[0], z: seat.approach[1] }));
    const reachable = party.every((actor, index) => {
      const start = actor.station?.approach ?? (actor.seat
        ? [actor.seat.x, actor.seat.approach] : [actor.root.position.x, actor.root.position.z]);
      return route({ x: start[0], z: start[1] }, points[index], room.obstacles);
    });
    if (!reachable) { say('A path to the furniture is blocked.'); return; }
    cancelDance();
    const activity = ++activityId;
    let ready = 0;
    say(message);
    party.forEach((actor, index) => {
      const definition = { ...seats[index] };
      walkTo(actor, points[index], () => {
        if (activity !== activityId) return;
        actor.station = { definition, approach: definition.approach, elapsed: 0, done: true,
          start: definition.approach, startYaw: actor.root.rotation.y };
        actor.state = definition.clip ?? 'sit';
        if (++ready === party.length) arrived(actor);
      });
    });
  }

  function useSharedFurniture(action) {
    const seats = room.stations[action]?.pair;
    if (!seats || actors.length !== seats.length) return;
    approachSharedSpots(actors, seats, 'Heading over together…', () =>
      say(action === 'sleep' ? 'Resting together.' : 'Relaxing on the balcony together.'));
  }

  function useDining(mode, recipe, finish) {
    const station = room.stations.eat;
    if (!station?.table) return;
    const { table } = station;
    const eat = mode === 'dinner';
    if (eat && !table.served() && !recipe) { say('Cook a meal at the stove first.'); return; }
    const party = eat ? actors : [actors[active]];
    const seats = party.map(actor => ({ ...table.seats[actors.indexOf(actor)], dining: true }));
    approachSharedSpots(party, seats, eat ? 'Heading to the table together…' : 'Heading to the dining chair…', actor => {
      if (eat) {
        if (recipe) table.serve(recipe);
        cameraMove = { alpha: -1.24, beta: 1.20, radius: 4.65, target: room.anchor.position.add(V(.85, .81, .05)) };
        for (const person of party) person.state = 'eat';
        actor.station.done = false;
        actor.station.elapsed = 0;
        actor.station.definition.seconds = 7;
        actor.station.finish = finish;
        actor.station.activity = activityId;
        actor.station.definition.complete = () => {
          for (const person of party) if (person.state === 'eat') person.state = 'sit';
          return station.complete();
        };
      }
      say(eat ? 'Eating together.' : `${actor.name} is sitting at the table.`);
    });
  }

  function selectAction(action, details) {
    if (action === 'queue') {
      if (!coupleActions[details]?.duration) return;
      if (!dance?.duration) { startDance(details); return; }
      if (activityQueue.length >= 4) { say('The activity queue is full.'); return; }
      activityQueue.push(details);
      say(`Added to the activity queue · ${activityQueue.length} waiting.`);
      return;
    }
    activityQueue.length = 0;
    if (action === 'sleepTogether' || action === 'viewTogether') {
      useSharedFurniture(action === 'sleepTogether' ? 'sleep' : 'view');
    } else if (action === 'evening') {
      useStation('cook', details, () => useDining('dinner', undefined, () => {
        walkBetweenRooms(living, { x: -1.5, z: -1.65 }, () => {
          startDance('slow');
          if (dance) host.onEveningMusic?.();
        });
      }));
    } else if (action === 'cookTogether') {
      useStation('cook', details, () => useDining('dinner'));
    } else if (action === 'dinner' || action === 'diningSit') {
      useDining(action, details);
    } else if (action === 'clearTable') {
      for (const actor of actors) if (actor.station?.definition.dining) stand(actor);
      room.stations.eat?.table?.serve(null);
      say('The table is clear.');
    } else if (action === 'cat') {
      if (!catLoaded || !catAdopted) { say('Your Persian cat is unavailable here.'); return; }
      const actor = actors[active];
      const { x, z } = cat.root.position;
      cancelDance();
      activityId++;
      setMedia('off');
      if (walkTo(actor, { x, z: z - .55 }, () => {
        actor.root.rotation.y = 0;
        cat.pet();
        say('Your Persian cat purrs.');
      })) say(`${actor.name} is going to see the cat…`);
      else say('The cat is out of reach.');
    } else if (action === 'ottoman' || action === 'accentChair') {
      const placed = placedFurniture.get(action === 'ottoman' ? 'Cream ottoman' : 'Velvet accent chair');
      const prop = placed?.isEnabled() ? placed : action === 'accentChair' && room === living ? accent : null;
      if (!prop?.isEnabled()) return;
      const actor = actors[active];
      const { x, z } = prop.position;
      const heading = prop.rotation.y + (action === 'accentChair' ? 0 : Math.PI);
      const distance = action === 'accentChair' ? .72 : .66;
      const approach = [x + Math.sin(heading) * distance, z + Math.cos(heading) * distance];
      if (!walkTo(actor, { x: approach[0], z: approach[1] }, () => {
        actor.root.rotation.y = heading;
        actor.state = 'sit';
        actor.station = { approach, start: approach, elapsed: 0, done: true,
          definition: { at: [x, z], height: action === 'ottoman' ? .43 : .51,
            prop, yaw: prop.rotation.y } };
        say(`${actor.name} is sitting.`);
      })) say('There is no clear path to this seat.');
    } else if (room.stations[action]) {
      useStation(action, details);
    } else if (action === 'run') {
      running = !running;
      root.querySelector('[data-action="run"]').setAttribute('aria-pressed', running);
    } else if (coupleActions[action]) {
      startDance(action);
    } else if (action === 'wave') {
      cancelDance();
      activityId++;
      const actor = actors[active];
      stand(actor);
      setMedia('off');
      actor.state = 'wave';
      actor.waveTime = 2;
      say(`${actor.name} is waving.`);
    } else if (action === 'stand') {
      cancelDance();
      activityId++;
      actors.forEach(stand);
      setMedia('off');
      say('Tap the floor to move.');
    } else if (room === living && sofaActions[action]) {
      useSofa(action);
    }
  }

  function walkBetweenRooms(destination, point, onArrival) {
    const keys = roomPath(room.key, destination.key);
    if (keys.length < 2) return;
    const next = rooms[keys[1]];
    const leader = actors[active];
    const direction = next.anchor.position.subtract(room.anchor.position);
    const crossing = passageCandidates(room.key, next.key).find(({ exit, entry }) =>
      route(entry, {x:entry.x*.79,z:entry.z*.78}, next.obstacles)
      && actors.every(actor => {
        const start = actor.station?.approach ?? (actor.seat
          ? [actor.seat.x, actor.seat.approach] : [actor.root.position.x,actor.root.position.z]);
        return route({x:start[0],z:start[1]},exit,room.obstacles);
      }));
    if (!crossing) { say('There is no clear path through this doorway.'); return; }
    activityQueue.length=0;
    cancelDance();
    const trip = ++activityId;
    let reached=0;
    const arrive = () => {
      if (trip!==activityId || ++reached!==actors.length) return;
      changeRoom(next.key, actors.map(actor => ({
        x:actor.root.position.x-direction.x,z:actor.root.position.z-direction.z
      })));
      if (next!==destination) { walkBetweenRooms(destination,point,onArrival); return; }
      host.onRoomWalk?.(destination.label);
      if (!walkTo(leader, point, onArrival)) onArrival?.();
      const partner=actors.find(actor=>actor!==leader);
      if (partner) walkTo(partner,{x:crossing.entry.x*.79,z:crossing.entry.z*.78});
    };
    actors.forEach(actor=>{
      const trailing=actor===leader?0:.28;
      if (!walkTo(actor,crossing.exit,arrive)) return;
      const across = {x:crossing.entry.x+direction.x, z:crossing.entry.z+direction.z};
      if(Math.abs(direction.x)>0) across.z+=across.z>1.6?-trailing:trailing;
      else across.x+=across.x>2.8?-trailing:trailing;
      actor.path.push(across);
    });
    say('Walking to the '+destination.label.toLowerCase()+'…');
  }

  scene.onPointerObservable.add(({ type, pickInfo, event }) => {
    if (!actors.length || type !== B.PointerEventTypes.POINTERTAP || cameraDrag.didDrag() || event?.button === 2) return;
    const rect = canvas.getBoundingClientRect();
    const x = Number.isFinite(event?.clientX) ? event.clientX - rect.left : scene.pointerX;
    const y = Number.isFinite(event?.clientY) ? event.clientY - rect.top : scene.pointerY;
    const hit = event?.pointerType === 'touch' ? scene.pick(x, y) : pickInfo;
    if (!hit?.hit) return;
    const surface = hit.pickedMesh.metadata?.isFloor ? hit.pickedPoint
      : scene.pick(x, y, mesh => mesh.isEnabled() && mesh.metadata?.isFloor)?.pickedPoint;
    const { action, character, furnitureName } = hit.pickedMesh.metadata ?? {};
    const pickedRoom = character !== undefined ? room : Object.values(rooms).find(space =>
      Math.abs(hit.pickedPoint.x-space.anchor.position.x)<=4.53 && Math.abs(hit.pickedPoint.z-space.anchor.position.z)<=3.53);
    const localPoint = hit.pickedPoint.subtract((pickedRoom ?? room).anchor.position);
    if (pickedRoom && pickedRoom !== room) {
      host.onContext?.(null,event);
      const destination = localPoint;
      destination.x=Math.max(-4.08,Math.min(4.08,destination.x));
      destination.z=Math.max(-2.9,Math.min(3.1,destination.z));
      walkBetweenRooms(pickedRoom,destination,action ? () => {
        if (!host.onContext?.(action,event)) selectAction(action);
      } : undefined);
      return;
    }
    if (surface && host.onFloor?.(surface.x-room.anchor.position.x, surface.z-room.anchor.position.z)) return;
    if (furnitureName && host.onContext?.('furniture:' + furnitureName, event)) return;
    if (character !== undefined && host.onContext) {
      host.onContext(character === 0 ? 'sofia' : 'ismail', event);
    } else if (action) {
      if (!host.onContext?.(action, event)) selectAction(action);
    } else {
      host.onContext?.(null, event);
      activityQueue.length = 0;
      cancelDance();
      if (!walkTo(actors[active], localPoint)) return;
      activityId++;
      actors.forEach((actor, index) => { if (index !== active) actor.arrival = null; });
      if (media !== 'off') setMedia('off');
      say(`Moving ${actors[active].name}.`);
    }
  });

  engine.runRenderLoop(() => {
    const seconds = Math.min(.05, engine.getDeltaTime() / 1000);
    updateCouple(seconds);
    actors.forEach((actor, index) => {
      if (actor.waveTime > 0) {
        actor.waveTime -= seconds;
        if (actor.waveTime <= 0) {
          actor.state = 'idle';
          say('Tap the floor to move.');
        }
      }
      const position = actor.root.position;
      const next = actor.path[0];
      if (next) {
        const dx = next.x - position.x;
        const dz = next.z - position.z;
        const distance = Math.hypot(dx, dz);
        const move = seconds * (running ? 2.65 : 1.35);
        actor.state = running ? 'run' : 'walk';
        if (distance > .001) {
          const yaw = Math.atan2(dx, dz);
          const turn = Math.atan2(Math.sin(yaw - actor.root.rotation.y), Math.cos(yaw - actor.root.rotation.y));
          actor.root.rotation.y += turn * Math.min(1, seconds * 12);
        }
        if (distance <= move) {
          position.set(next.x, 0, next.z);
          actor.path.shift();
          if (!actor.path.length) {
            actor.state = 'idle';
            const arrive = actor.arrival;
            actor.arrival = null;
            arrive?.();
          }
        } else {
          position.x += dx * move / distance;
          position.z += dz * move / distance;
        }
      }
      let seatOffset = actor.seat ? actor.seatOffset(seatTop) : 0;
      if (actor.station) {
        const station = actor.station;
        const definition = station.definition;
        station.elapsed += seconds;
        if (definition.at) {
          const fraction = Math.min(1, station.elapsed / (definition.clip === 'sleep' ? 1.15 : .34));
          const ease = fraction * fraction * (3 - 2 * fraction);
          if (station.startYaw !== undefined) {
            actor.root.rotation.y = station.startYaw + turnAngle(station.startYaw, definition.yaw) * ease;
          }
          const [fromX, fromZ] = station.start;
          const [toX, toZ] = definition.at;
          actor.root.position.set(fromX + (toX - fromX) * ease, 0, fromZ + (toZ - fromZ) * ease);
          seatOffset = actor.seatOffset(definition.height) * (definition.clip === 'sleep' ? ease : 1);
        }
        if (!station.done && definition.seconds && station.elapsed >= definition.seconds) {
          station.done = true;
          const message = definition.complete?.(station.recipe);
          if (actor.state === 'eat') actor.state = 'sit';
          else stand(actor);
          if (message) say(message);
          if (station.finish) queueMicrotask(() => {
            if (!disposed && station.activity === activityId) station.finish();
          });
        }
      }
      if (actor.seating) {
        const transition = actor.seating;
        transition.elapsed += seconds;
        const turn = Math.min(1, transition.elapsed / .36);
        const slide = Math.min(1, Math.max(0, (transition.elapsed - .24) / .65));
        actor.root.rotation.y = transition.yaw + (Math.PI - transition.yaw) * turn;
        actor.root.position.z = actor.seat.approach + (actor.seat.depth - actor.seat.approach) * slide * slide * (3 - 2 * slide);
        actor.state = slide > .2 ? transition.clip : 'idle';
        seatOffset *= slide * slide * (3 - 2 * slide);
        if (slide === 1) {
          actor.seating = null;
          finishSeating(transition.mode, transition.activity);
        }
      }
      const time = dance?.ready.size === actors.length ? dance.elapsed : null;
      actor.rig.update(actor.state, seconds, seatOffset, time);
      const utensil = utensils[actors.indexOf(actor)];
      const hand = actor.state === 'eat' ? actor.rig.handPosition('Right') : null;
      utensil.setEnabled(Boolean(hand));
      if (hand) {
        utensil.position.copyFrom(hand);
        utensil.rotation.set(-.30, actor.root.rotation.y, 0);
        utensil.position.x += .06 * Math.sin(actor.root.rotation.y);
        utensil.position.z += .06 * Math.cos(actor.root.rotation.y);
      }
    });
    if (actors.length===2 && dance?.ready.size===2 && actors[0].state==='holdLeft' && actors[1].state==='holdRight') {
      const a=actors[0].rig,b=actors[1].rig;
      const p=a.handPosition('Left'),q=b.handPosition('Right');
      if(p&&q){const target=B.Vector3.Lerp(p,q,.5);a.reachHand('Left',target);b.reachHand('Right',target);}
    }
    if(actors.length===2 && dance?.ready.size===2){
      if(dance.closing){
        const t=Math.max(0,Math.min(1,dance.elapsed/.65,(dance.duration-dance.elapsed)/.55));
        const ease=t*t*(3-2*t);
        actors.forEach((actor, i) => {
          actor.root.position.x = dance.stage.x + (i === 0 ? -1 : 1) *
            (dance.gap + (dance.gap * (dance.contact ? .64 : .58) - dance.gap) * ease);
        });
      }
      if (dance.contact) {
        const receiver = actors[0];
        const giver = actors[1];
        const target = receiver.rig.facePoint(dance.contact);
        const lip = giver.rig.facePoint('lips');
        const weight = Math.max(0, Math.min(1, (dance.elapsed - .32) / .56,
          (dance.duration - dance.elapsed - .28) / .55));
        if (target && lip && weight > 0) {
          giver.rig.alignFace('lips', target, weight);
          const adjusted = giver.rig.facePoint('lips');
          const difference = target.x - adjusted.x;
          giver.root.position.x += Math.max(-.095, Math.min(.06, difference)) * weight;
        }
      }
      const romantic=['hug','forehead','slow','slowPartner'];
      if(actors.every(a=>romantic.includes(a.state))){
        const envelope=dance.duration?Math.min(1,dance.elapsed/.5,Math.max(0,(dance.duration-dance.elapsed)/.5)):1;
        for(let i=0;i<2;i++){
          const a=actors[i],b=actors[1-i];
          for(const side of ['Left','Right']){
            const opposite=side==='Left'?'Right':'Left';
            const shoulder=b.rig.jointPosition(opposite+'Arm');
            const torso=b.rig.jointPosition('Spine2');
            if(shoulder&&torso){
              const hugging=a.state==='hug'&&b.state==='hug';
              const kissing=actors.some(person=>person.state==='forehead');
              const target=B.Vector3.Lerp(shoulder,torso,hugging?.62:.38);
              if(hugging){
                const back=B.Vector3.TransformNormal(new B.Vector3(0,0,-1),b.root.getWorldMatrix()).normalize();
                target.addInPlace(back.scale(.13));
                target.y-=a.name==='Sofia'?.12:.22;
              }
              if(kissing){target.y-=.20; const back=B.Vector3.TransformNormal(new B.Vector3(0,0,-1),b.root.getWorldMatrix()).normalize();target.addInPlace(back.scale(.10));}
              a.rig.reachHand(side,target,(hugging?.95:kissing?.4:.55)*envelope);
            }
          }
        }
      }
    }
    if(actors.length===2 && actors.every(a=>a.state.startsWith('cuddle'))){
      const man=actors.find(a=>a.name==='Ismail'),woman=actors.find(a=>a.name==='Sofia');
      const side=man.root.position.x<woman.root.position.x?'Left':'Right';
      const shoulder=woman.rig.jointPosition(side+'Arm');
      if(shoulder)man.rig.reachHand(side,shoulder,.85);
    }
    if(actors.length===2 && dance?.ready.size===2 && actors[0].state==='dance' && actors[1].state==='dancePartner'){
      const a=actors[0],b=actors[1];
      const p=a.rig.handPosition('Left'),q=b.rig.handPosition('Right');
      if(p&&q){const target=B.Vector3.Lerp(p,q,.5);a.rig.reachHand('Left',target,.8);b.rig.reachHand('Right',target,.8);}
    }
    if (cameraMove) {
      const delta = Math.min(1, seconds * 5);
      camera.alpha += turnAngle(camera.alpha, cameraMove.alpha) * delta;
      camera.beta += (cameraMove.beta - camera.beta) * delta;
      camera.radius += (cameraMove.radius - camera.radius) * delta;
      camera.target = B.Vector3.Lerp(camera.target, cameraMove.target, delta);
      if (Math.abs(camera.radius - cameraMove.radius) < .01 && B.Vector3.Distance(camera.target,cameraMove.target)<.03) cameraMove = null;
    }
    rooms.kitchen.stations.cook.effects?.(seconds, room===rooms.kitchen ? actors.map(actor=>actor.station?.definition) : []);
    updateLighting(seconds);
    cat.update(seconds);
    nursery.update(seconds);
    for (const trim of windowTrim) trim.isVisible = camera.position.z < 3.42 && camera.radius < 19;
    for(const space of Object.values(rooms)){
      if(space.sideWall)space.sideWall.isVisible=camera.radius<19 && camera.position.x>space.anchor.position.x-4.35
        && !Object.values(rooms).some(other=>other.anchor.position.x===space.anchor.position.x-9.48 && other.anchor.position.z===space.anchor.position.z);
    }
    television.update(seconds);
    const shadowMap = shadows.getShadowMap();
    const shadowRate = canvas.clientWidth < 600 && camera.radius > 13 ? 2 : 1;
    if (shadowMap.refreshRate !== shadowRate) shadowMap.refreshRate = shadowRate;
    scene.render();
  });
  const onResize = () => engine.resize();
  window.addEventListener('resize', onResize);
  const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(onResize) : null;
  resizeObserver?.observe(canvas);

  root.querySelectorAll('[data-room]').forEach(button => {
    button.disabled=false;
    button.addEventListener('click',()=>changeRoom(button.dataset.room));
  });
  // Load decorative assets only after the character downloads finish.
  say('Loading Sofia and Ismail…');
  try {
    const urls = await avatarUrls(host.db);

    const loaded = await Promise.allSettled([
      loadActor(B, { scene, name: 'Sofia', url: urls[0], height: 1.59, spawn: V(-2, 0, -.8), shadows }),
      loadActor(B, { scene, name: 'Ismail', url: urls[1], height: 1.79, spawn: V(2, 0, -.8), shadows })
    ]);
    if (loaded.some(result => result.status === 'rejected')) {
      for (const result of loaded) if (result.status === 'fulfilled') result.value.root.dispose();
      throw loaded.find(result => result.status === 'rejected').reason;
    }
    actors.push(...loaded.map(result => result.value));
    for (const actor of actors) actor.root.parent = actorLayer;
    actors.forEach((actor, index) => {
      actor.root.rotation.y = Math.PI;
      for (const mesh of actor.root.getChildMeshes()) {
        if (!mesh.getTotalVertices() || !host.onContext) continue;
        mesh.isPickable = true;
        mesh.metadata = { character: index };
      }
    });
    portraitFill.includedOnlyMeshes = actors.flatMap(actor => actor.root.getChildMeshes());
    portraitFill.setEnabled(true);
    const delivered = await props;
    for (const { key, root: prop } of delivered) {
      for (const mesh of living.meshes.filter(placeholders[key])) mesh.dispose();
      living.meshes = living.meshes.filter(mesh => !mesh.isDisposed());
      prop.parent = living.anchor;
      prop.setEnabled(true);
    }
    const livingProp = key => delivered.find(prop => prop.key === key)?.root;
    const tableDecor = living.meshes.filter(mesh => /^(coffee table book|porcelain vase|flower stem|rose petal)/.test(mesh.name));
    const addLayoutItem = (name, key, children, center, extents, obstacle) => {
      const prop = livingProp(key);
      const fixtures = prop ? [prop] : living.meshes.filter(placeholders[key]);
      const parts = [...new Set([...fixtures, ...children.filter(Boolean)])].map(node => ({ node, home: node.position.clone(), yaw: node.rotation.y }));
      layout.set(name, { parts, center, extents, obstacle, previous: { x: 0, z: 0 } });
    };
    addLayoutItem('Velvet sofa', 'sofa', [livingProp('pillows')], [0, 2.2], [1.79, .78], 2);
    addLayoutItem('Marble table', 'table', tableDecor, [0, .06], [1.05, .59], 3);
  } catch (error) {
    console.error('Avatar load failed', error.name);
    resizeObserver?.disconnect();
    window.removeEventListener('resize', onResize);
    engine.dispose();
    throw new Error((error?.message || 'Could not load the 3D room.') + ' The 2D world is still available.');
  }
  root.querySelectorAll('[data-station]').forEach(button => {
    button.disabled = false;
    button.addEventListener('click', () => {
      useStation(button.dataset.station);
    });
  });
  root.querySelectorAll('button[data-action]').forEach(button => {
    button.disabled = false;
    button.addEventListener('click', () => selectAction(button.dataset.action));
  });
  root.querySelectorAll('button[data-character]').forEach(button => {
    button.disabled = false;
    button.addEventListener('click', () => {
      active = Number(button.dataset.character);
      root.querySelectorAll('button[data-character]').forEach(option =>
        option.setAttribute('aria-pressed', option === button));
      say(`Controlling ${actors[active].name} in this local preview.`);
    });
  });
  say('Drag to move the view. Tap the floor to walk or furniture to interact.');
  async function loadPrivateCat() {
    let asset;
    try {
      const url = await catUrl(host.db);
      if (disposed) return;
      asset = await B.SceneLoader.LoadAssetContainerAsync('', url, scene, undefined, '.glb');
      if (disposed) { asset.dispose(); return; }
      const model = asset.createRootMesh();
      const bounds = model.getHierarchyBoundingVectors(true);
      const scale = .50 / (bounds.max.y - bounds.min.y);
      if (!Number.isFinite(scale) || scale <= 0) throw new Error('Invalid cat model bounds');
      asset.addAllToScene();
      model.parent = cat.root;
      model.scaling.scaleInPlace(scale);
      model.position.set(-(bounds.min.x + bounds.max.x) * scale / 2,
        -bounds.min.y * scale, -(bounds.min.z + bounds.max.z) * scale / 2);
      for (const mesh of asset.meshes) {
        if (!mesh.getTotalVertices()) continue;
        mesh.metadata = { action: 'cat' };
        mesh.isPickable = true;
        shadows.addShadowCaster(mesh);
      }
      catLoaded = true;
      cat.root.setEnabled(catAdopted);
    } catch (error) {
      asset?.dispose();
      if (!disposed) console.warn('The private Persian cat could not be loaded.');
    }
  }
  void loadPrivateCat();
  function setWorldState(save) {
    if (!save) return;
    placedFurniture.refresh(save);
    nursery.refresh(save.family);
    for (const [prop, name, footprint] of [[accent,'Velvet accent chair',accentFootprint],[record,'Record player',recordFootprint]]) {
      const show = !save.furniture?.some(item => item.name === name);
      prop.setEnabled(show);
      const index = livingObstacles.indexOf(footprint);
      if (!show && index >= 0) livingObstacles.splice(index, 1);
      if (show && index < 0) livingObstacles.push(footprint);
    }
    const mediaPlacement = save.furniture?.find(entry => entry.name === 'PlayStation setup');
    const mediaHere = mediaPlacement?.room === living.label;
    const turns = mediaHere && Number.isInteger(mediaPlacement.turns) ? (mediaPlacement.turns % 4 + 4) % 4 : 0;
    const halfX = mediaHere ? (turns % 2 ? .46 : 1.35) : .60;
    const halfZ = mediaHere ? (turns % 2 ? 1.35 : .46) : 1.35;
    const mx = mediaHere ? Math.max(-4.15 + halfX, Math.min(4.15 - halfX, (450 - mediaPlacement.x) / 83)) : mediaDefault.x;
    const mz = mediaHere ? Math.max(-2.95 + halfZ, Math.min(3.15 - halfZ, (430 - mediaPlacement.y) / 24)) : mediaDefault.z;
    mediaCenter.position.set(mx, 0, mz);
    mediaCenter.rotation.y = mediaHere ? turns * Math.PI / 2 : mediaDefault.yaw;
    const mediaVisible = !mediaPlacement || mediaHere;
    for(const mesh of mediaCenter.getChildMeshes()) {
      mesh.isVisible = mediaVisible;
      if (mesh.metadata) mesh.metadata.furnitureName = mediaHere ? 'PlayStation setup' : undefined;
    }
    livingObstacles[4] = mediaVisible
      ? {minX:mx-halfX,maxX:mx+halfX,minZ:mz-halfZ,maxZ:mz+halfZ}
      : {minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity};
    for (const actor of actors) {
      const station = actor.station?.definition;
      const prop = station?.prop;
      if (!prop) continue;
      if (!prop.isEnabled() || prop.position.x !== station.at[0] ||
        prop.position.z !== station.at[1] || prop.rotation.y !== station.yaw) stand(actor);
    }
    catAdopted = Boolean(save.pet);
    cat.root.setEnabled(catLoaded && catAdopted);
    for (const [name, item] of layout) {
      const stored = save.furniture?.find(item => item.room === 'Living room' && item.name === name);
      const [cx, cz] = item.center;
      const turns = stored && name !== 'Velvet sofa' ? stored.turns || 0 : 0;
      const angle = turns * Math.PI / 2;
      const cos = Math.round(Math.cos(angle)), sin = Math.round(Math.sin(angle));
      const [halfX, halfZ] = turns % 2 ? [...item.extents].reverse() : item.extents;
      const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
      const x = stored ? clamp((450 - stored.x) / 83, -4.15 + halfX, 4.15 - halfX) - cx : 0;
      const z = stored ? clamp((430 - stored.y) / 24, -2.95 + halfZ, 3.15 - halfZ) - cz : 0;
      if (x === item.previous.x && z === item.previous.z && turns === (item.previous.turns ?? 0)) continue;
      if (name === 'Velvet sofa') {
        if (room === living) { activityId++; actors.forEach(stand); }
        Object.assign(sofaOffset, { x, z });
      }
      for (const { node, home, yaw } of item.parts) {
        node.position.set(cx + x + (home.x - cx) * cos + (home.z - cz) * sin,
          home.y, cz + z + (home.z - cz) * cos - (home.x - cx) * sin);
        node.rotation.y = yaw + angle;
      }
      livingObstacles[item.obstacle] = {
        minX: cx + x - halfX, maxX: cx + x + halfX,
        minZ: cz + z - halfZ, maxZ: cz + z + halfZ
      };
      item.previous = { x, z, turns };
    }
  }

  return {
    scene, camera, engine, actors,
    changeRoom, selectAction, useStation, setWorldState,
    viewHouse() {
      cameraMove={alpha:-1.33,beta:.65,radius:37,target:V(3.3,.35,-3.1)};
    },
    previewFurniture(item, x, y, turns) {
      if (!item) { preview.setEnabled(false); return; }
      const { centerX, centerZ, halfX, halfZ } = placementFootprint(item, x, y, turns);
      preview.parent = room.anchor;
      preview.position.x = centerX;
      preview.position.z = centerZ;
      preview.scaling.set(halfX * 2, 1, halfZ * 2);
      preview.setEnabled(true);
    },
    nurseryCare: action => nursery.care(action),
    resize() { engine.resize(); },
    zoom(factor) {
      cameraMove = null;
      camera.radius = Math.min(camera.upperRadiusLimit,
        Math.max(camera.lowerRadiusLimit, camera.radius * factor));
    },
    get active() { return active; },
    setActive(i) { active = i; },
    walk(x, z) {
      cancelDance();
      activityQueue.length = 0;
      if (actors[active] && walkTo(actors[active], { x, z })) activityId++;
    },
    roomKey: () => Object.keys(rooms).find(k => rooms[k] === room),
    dispose() {
      disposed = true;
      cameraDrag.dispose();
      placedFurniture.dispose();
      resizeObserver?.disconnect();
    window.removeEventListener('resize', onResize);
      engine.stopRenderLoop();
      scene.dispose();
      engine.dispose();
    }
  };
}

export function mountHome(options) {
  return start(options);
}

const standaloneCanvas = document.querySelector('#world');
if (standaloneCanvas && !window.__LQ_EMBEDDED__) {
  const launch = () => start().then(handle => {
    if (handle) mountCameraControls(document.body, handle, { standalone: true });
  }).catch(error => {
    document.querySelector('#status').textContent = error.message || 'The living room could not start.';
  });
  if (document.readyState !== 'loading') launch();
  else document.addEventListener('DOMContentLoaded', launch, { once: true });
}
