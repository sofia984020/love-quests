import { createDiningSetting } from './dining-food.js';
export function buildRooms({ scene, box, soft, material, furniture }) {
  const stone = material('travertine', '#cbb3a0');
  const walnut = material('room walnut', '#674334');
  const linen = material('warm linen', '#e8d2ba');
  const tile = material('ceramic', '#f1e8e4', .4);
  const metal = material('brass', '#936341', .36, .4);
  const plum = material('original burgundy velvet', '#65152F',.68);
  const dark = material('cast iron', '#33313a');
  const water = material('bath water', '#7bb7b7', .24);
  const plant = material('foliage', '#49684a');
  const ivory = material('painted ivory', '#f4e5d5');
  const blush = material('blush velvet', '#e6b9c9');
  const gold = material('champagne brass', '#c6a46c', .35, .5);
  const rooms = {};
  const B=window.BABYLON;
  const nightWall=material('bedroom espresso wood','#382d29',.35);
  const nightCurtain=material('ivory curtains','#f1eae1',.72);

  function surfaceTexture(mat,name,kind){
    const tex=new B.DynamicTexture(name,{width:512,height:512},scene,true);
    const c=tex.getContext();let seed=217;
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    c.fillStyle=kind==='wood'?'#b9a18a':'#f6f3ef';c.fillRect(0,0,512,512);
    if(kind==='wood'){
      for(let y=0;y<512;y+=64){c.fillStyle=['#bda58e','#c8b29d','#a9917d'][Math.floor(rand()*3)];c.fillRect(0,y,512,63);c.fillStyle='#786351';c.fillRect(0,y,512,1);c.fillRect((y*3)%512,y,1,64);}
      for(let i=0;i<1800;i++){c.fillStyle=i%2?'#60452c18':'#ffffff25';c.fillRect(rand()*512,rand()*512,15+rand()*100,.8);}
    }else{
      for(let i=0;i<32;i++){let x=rand()*512;c.strokeStyle=i%2?'#a29a9433':'#bdb1a966';c.lineWidth=.4+rand()*1.6;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x-100,160,x+100,320,x+60,512);c.stroke();}
    }
    tex.update();mat.albedoTexture=tex;mat.albedoColor=B.Color3.White();return tex;
  }
  const parquet=material('natural oak parquet','#ffffff',.62);
  const floorTex=surfaceTexture(parquet,'oak plank grain','wood');floorTex.uScale=3;floorTex.vScale=3;
  function room(id, label, create) {
    const before = new Set(scene.meshes);
    const obstacles = [];
    const stations = {};
    const put = (name, width, height, depth, x, y, z, mat, action) => {
      const upholstered = /cushion|pillow|quilt|headboard|mattress|bed frame|upholstered back|chair back|linen shade|daybed arm|vanity top|dining surface|coffee machine body/.test(name);
      const mesh = upholstered ? soft(name,[width,height,depth],[x,y,z],mat,Math.min(width,height,depth)*.42) : box(name, width, height, depth, x, y, z, mat);
      return action ? furniture(action, mesh) : mesh;
    };
    const block = (minX, maxX, minZ, maxZ) => obstacles.push({ minX, maxX, minZ, maxZ });
    const ground = put(label + ' floor', 9, .16, 7, 0, -.081, 0, ['bedroom','kitchen'].includes(id) ? parquet : stone);
    ground.isPickable = true;
    ground.metadata = { isFloor: true };
    const sideWall = put(label + ' side wall', .13, 3, 7, -4.5, 1.5, 0, id==='bedroom'?ivory:stone);
    create(put, block, stations);
    if (['bedroom','bathroom'].includes(id)) {
      const cx=0, cz=-.65;
      const crystal=material(id+' chandelier crystal','#fff1df',.18);
      crystal.emissiveColor=new B.Color3(.25,.18,.12);
      put('chandelier ceiling rose',.38,.08,.38,cx,2.91,cz,gold).isPickable=false;
      put('chandelier stem',.035,.48,.035,cx,2.66,cz,gold).isPickable=false;
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4, x=cx+.42*Math.cos(a), z=cz+.42*Math.sin(a);
        const arm=B.MeshBuilder.CreateTube('curved chandelier arm',{path:[new B.Vector3(cx,2.43,cz),new B.Vector3(cx+.23*Math.cos(a),2.30,cz+.23*Math.sin(a)),new B.Vector3(x,2.43,z)],radius:.018,tessellation:8},scene);
        arm.material=gold;arm.isPickable=false;
        const lamp=B.MeshBuilder.CreateSphere('warm chandelier bulb',{diameter:.105,segments:10},scene);
        lamp.position.set(x,2.49,z);lamp.scaling.y=1.5;lamp.material=crystal;lamp.isPickable=false;
        const drop=B.MeshBuilder.CreateSphere('faceted crystal pendant',{diameter:.085,segments:4},scene);
        drop.position.set(x,2.23,z);drop.scaling.y=1.8;drop.material=crystal;drop.isPickable=false;
      }
    }
    const meshes = scene.meshes.filter(mesh => !before.has(mesh));
    meshes.forEach(mesh => mesh.setEnabled(false));
    rooms[id] = { label, obstacles, stations, meshes, sideWall };
  }

  room('kitchen', 'Kitchen', (put, block, stations) => {
    const charcoal=material('kitchen espresso walnut','#342820',.36);
    const marble=material('kitchen ivory marble','#f8f5ef',.24);
    surfaceTexture(marble,'white marble veining','marble');
    surfaceTexture(charcoal,'walnut cabinet grain','wood');charcoal.albedoColor=new B.Color3(.43,.35,.29);
    const glow=material('warm gold light','#ffb66a',.3);
    glow.emissiveColor=glow.albedoColor?.scale(.65) ?? glow.diffuseColor?.scale(.65);
    put('cabinet fronts', 5.6, .87, .67, 0, .44, 2.55, charcoal, 'cook');
    for(let i=0;i<7;i++){
      const x=-2.4+i*.8;
      put('paneled walnut cabinet door',.77,.78,.045,x,.46,2.19,charcoal,'cook');
      put('recessed cabinet panel',.61,.57,.025,x,.44,2.16,walnut,'cook');
      put('brass handle',.19,.035,.055,x,.72,2.12,gold);
    }
    put('backsplash', 5.6, .95, .1, 0, 1.45, 2.92, marble);
    put('worktop', 5.65, .09, .76, 0, .91, 2.53, marble, 'cook');
    put('cooktop', .9, .04, .57, -1.3, .98, 2.45, dark, 'cook');
    for (const x of [-1.52, -1.08]) {
      put('burner', .31, .017, .32, x, 1.005, 2.44, metal, 'cook');
    }
    put('coffee machine body', .38, .42, .32, .52, 1.16, 2.64, dark, 'coffee');
    put('coffee machine head', .36, .12, .18, .52, 1.27, 2.39, metal, 'coffee');
    put('coffee machine tray', .38, .035, .23, .52, .978, 2.37, dark, 'coffee');
    const cup = put('coffee cup', .105, .10, .1, .52, 1.045, 2.34, linen);
    cup.isVisible = false;
    put('sink', .8, .018, .48, 1.54, .966, 2.48, metal, 'kitchenSink');
    put('tap', .045, .34, .048, 1.54, 1.11, 2.72, metal, 'kitchenSink');
    for(let i=0;i<5;i++){
      const x=-2.24+i*1.12;
      put('upper cabinet',1.06,.68,.34,x,2.35,2.77,charcoal);
      put('upper inset',.87,.51,.025,x,2.35,2.585,charcoal);
      put('upper brass pull',.14,.035,.04,x,2.1,2.55,gold);
    }
    put('crown molding',5.7,.10,.43,0,2.74,2.77,charcoal);
    // Segmented circular pendant rings, using the existing mesh factory.
    for(const [cx,cy,cz,radius] of [[.85,2.48,-.45,.58],[.85,2.24,-.45,.38]]){
      for(let i=0;i<32;i++){
        const a=i*Math.PI/16;
        const segment=put('pendant ring',.12,.035,.045,cx+radius*Math.cos(a),cy,cz+radius*Math.sin(a),glow);
        segment.rotation.y=-a-Math.PI/2;
        segment.isPickable=false;
      }
      for(const dx of [-.25,.25])put('pendant suspension',.012,2.94-cy,.012,cx+dx,(2.94+cy)/2,cz,dark);
    }
    put('under cabinet warm light',5.5,.035,.06,0,1.99,2.58,glow);
    put('toe kick warm light',5.5,.035,.045,0,.075,2.17,glow);
    put('extractor chimney',.48,.62,.32,-1.3,2.39,2.69,dark);
    put('extractor hood',1.02,.10,.55,-1.3,2.05,2.51,dark);
    put('stainless fridge',.86,2.05,.69,3.48,1.025,2.55,metal,'fridge');
    put('fridge door seam',.82,.018,.025,3.48,.65,2.19,dark);
    put('fridge handle',.045,.62,.06,3.19,1.36,2.15,gold);
    block(2.95,4.02,1.95,3.05);
    put('dining surface', 1.8, .09, 1.12, .85, .74, -.45, marble, 'eat');
    put('waterfall island left',.12,.72,1.12,.01,.36,-.45,marble);
    put('waterfall island right',.12,.72,1.12,1.69,.36,-.45,marble);
    const islandWalnut = material('fluted dining walnut', '#5b382c', .56);
    put('island recessed panel',1.55,.56,.08,.85,.35,-.84,islandWalnut);
    for(let i=0;i<23;i++) put('walnut island flute',.041,.47,.031,.16+i*.062,.355,-.892,islandWalnut);
    put('island brass inset',1.48,.025,.027,.85,.105,-.916,gold);
    // Subtle diagonal stone inlays on the visible waterfall sides.
    const vein=material('marble fine vein','#b9a7ae',.38);
    for(const x of [-.052,1.752])for(let i=0;i<5;i++){
      const strip=put('marble vein',.006,.012,.38,x,.15+i*.115,-.72+i*.095,vein);
      strip.rotation.x=.55+(i%2)*.3;strip.isPickable=false;
    }
    put('island warm light',1.55,.035,.04,.85,.63,-.78,glow);
    const velvetSeat = material('mulberry dining velvet', '#643049', .91);
    const piping = material('rosewood dining piping', '#a87689', .83);
    for (const x of [.35, 1.35]) {
      put('chair cushion', .52, .115, .54, x, .42, .47, velvetSeat, 'eat');
      put('chair cushion piping', .49, .022, .53, x, .459, .47, piping, 'eat');
      put('chair back', .49, .53, .105, x, .66, .74, velvetSeat, 'eat').rotation.x = .10;
      for (const dx of [-.12, 0, .12]) {
        put('chair back velvet channel', .104, .39, .055, x + dx, .69, .687, velvetSeat, 'eat').rotation.x = .10;
        put('chair back tuft', .024, .024, .018, x + dx, .70, .654, piping, 'eat');
      }
    }
    for(const x of [.35,1.35])for(const dx of [-.18,.18])for(const dz of [-.18,.18])
      put('slim brass chair leg',.035,.36,.035,x+dx,.18,.47+dz,gold);
    block(-3, 3, 1.9, 3.1);
    block(-.28, 1.98, -1.26, .11);
    block(-.02, 1.72, .16, .93);
    // Countertop details and moving kitchen props share the room transform.
    const porcelain=material('kitchen porcelain','#f3e3d4',.24);
    const terracotta=material('copper cookware','#a86447',.35,.51);
    const espresso=material('coffee stream','#714034',.3);
    const steamMat=new B.StandardMaterial('soft kitchen steam',scene);
    steamMat.diffuseColor=B.Color3.FromHexString('#f2dbcd');
    steamMat.emissiveColor=B.Color3.FromHexString('#4e3226');
    steamMat.alpha=.20;
    steamMat.disableLighting=true;
    function vessel(name, diameter, height, x, y, z, mat, bottom=diameter) {
      const mesh=B.MeshBuilder.CreateCylinder(name,{diameterTop:diameter,diameterBottom:bottom,height,tessellation:24},scene);
      mesh.position.set(x,y,z);mesh.material=mat;mesh.isPickable=false;return mesh;
    }
    vessel('copper saute pan',.31,.052,-1.48,1.05,2.44,terracotta,.265);
    vessel('pan dark interior',.273,.008,-1.48,1.08,2.44,dark);
    const panHandle=put('copper pan handle',.235,.024,.035,-1.245,1.067,2.44,metal,'cook');
    panHandle.rotation.y=.25;
    const board=put('walnut chopping board',.42,.035,.26,-.54,.982,2.43,walnut,'cook');
    board.rotation.y=-.16;
    for(let i=0;i<5;i++){
      const x=-.68+i*.061,z=2.43+(i%2)*.056;
      vessel('tomato slices',.059,.015,x,1.009,z,plum);
    }
    vessel('ivory utensils crock',.18,.23,-2.38,1.082,2.56,porcelain,.15);
    for(let i=0;i<4;i++){
      const tool=vessel('wooden utensil handle',.017,.26,-2.44+i*.045,1.28,2.56,walnut);
      tool.rotation.z=(i-1.5)*.14;
    }
    vessel('ceramic herb planter',.24,.16,2.42,1.041,2.6,porcelain,.19);
    for(let i=0;i<7;i++){
      const a=i*2.4;
      const leaf=B.MeshBuilder.CreateSphere('fresh herb leaf',{diameter:1,segments:8},scene);
      leaf.material=plant;leaf.isPickable=false;leaf.scaling.set(.055,.025,.095);
      leaf.position.set(2.42+.098*Math.cos(a),1.19+i*.016,2.6+.083*Math.sin(a));
      leaf.rotation.set(.72,a,.35);
    }
    for(let i=0;i<3;i++){
      const x=-2.7+i*.128;
      vessel('pressed-glass pantry jar',.091,.16,x,1.046,2.75,porcelain,.088);
      vessel('brass pantry jar lid',.10,.017,x,1.13,2.75,gold);
    }
    const puffs=Array.from({length:5},(_,i)=>{
      const p=B.MeshBuilder.CreateSphere('rising cookware steam '+i,{diameter:1,segments:7},scene);
      p.material=steamMat;p.isPickable=false;p.isVisible=false;return p;
    });
    const flow=vessel('running sink water',.014,.174,1.54,1.073,2.54,water);
    const drip=vessel('espresso pouring',.012,.096,.52,1.12,2.345,espresso);
    flow.isVisible=drip.isVisible=false;
    let effectClock=0;
    stations.cook = { approach: [-1.3, 1.64], yaw: 0, clip: 'cook', seconds: 4, label: 'Cooking' };
    stations.eat = { approach: [.35, 1.13], at: [.35, .5], yaw: Math.PI,
      clip: 'eat', height: .48, seconds: 5, label: 'Eating' };
    const settings = [.35, 1.35].map(x => {
      const { portions } = createDiningSetting(B, scene, x, material);
      const glass = B.MeshBuilder.CreateCylinder('dining glass',
        { diameterTop: .075, diameterBottom: .054, height: .105, tessellation: 18 }, scene);
      glass.position.set(x + .22, .841, -.21);
      glass.material = water;
      glass.isPickable = false;
      put('dining utensil', .019, .009, .14, x - .185, .795, -.09, metal);
      return { portions };
    });
    const labels = { breakfast: 'Strawberry toast', lunch: 'Garden salad', dinner: 'Tomato pasta' };
    let served = null;
    const serve = key => {
      served = Object.hasOwn(labels, key) ? key : null;
      for (const { portions } of settings) {
        for (const [recipe, portion] of Object.entries(portions)) portion.isVisible = recipe === served;
      }
    };
    serve(null);
    stations.cook.complete = key => {
      serve(key ?? 'breakfast');
      return `${labels[served]} is served for two.`;
    };
    stations.eat.check = () => Boolean(served);
    stations.eat.complete = () => { serve(null); return 'Meal finished.'; };
    stations.eat.table = { serve, served: () => served,
      seats: [.35, 1.35].map(x => ({ approach: [x, 1.15], at: [x, .49], height: .48, yaw: Math.PI })) };
    stations.wash = { approach: [1.54, 1.55], yaw: 0, clip: 'wash', seconds: 3,
      label: 'Washing hands', complete: () => 'Hands washed.' };
    stations.coffee = { approach: [.52, 1.55], yaw: 0, clip: 'cook', seconds: 2.5,
      label: 'Brewing coffee', complete: () => {
        cup.isVisible = true;
        return 'Fresh coffee is ready on the counter.';
      } };
    stations.cook.effects=(dt, active)=>{
      effectClock+=dt;
      const cooking=active.includes(stations.cook);
      const coffee=active.includes(stations.coffee);
      flow.isVisible=active.includes(stations.wash);
      drip.isVisible=coffee;
      if(coffee)cup.isVisible=true;
      for(let i=0;i<puffs.length;i++){
        const p=puffs[i];
        p.isVisible=cooking||coffee;
        if(!p.isVisible)continue;
        const phase=(effectClock*.86+i/puffs.length)%1;
        p.position.set((cooking?-1.48:.52)+Math.sin(phase*6+i)*.036,
          (cooking?1.10:1.11)+phase*.39,cooking?2.44:2.34);
        p.scaling.set(.046+phase*.044,.055+phase*.040,.046+phase*.044);
      }
    };
  });

  room('bedroom', 'Bedroom', (put, block, stations) => {
    for(const x of [-4.35,-2.18,0,2.18,4.35])put('dark window frame',.075,2.9,.10,x,1.5,3.4,nightWall);
    for(const edge of [-1,1])for(let i=0;i<8;i++){
      const x=edge*(4.35-i*.105);
      put('purple curtain fold',.14,2.85,.19,x,1.5,3.27,nightCurtain);
    }
    put('gold window header',8.9,.07,.13,0,2.94,3.36,gold);
    put('gold window sill',8.9,.07,.13,0,.08,3.36,gold);
    const outline=[new B.Vector3(-1.45,.08,0),new B.Vector3(1.45,.08,0),new B.Vector3(1.45,1.28,0)];
    for(let i=0;i<=24;i++){const x=1.45-i*2.9/24;outline.push(new B.Vector3(x,1.36+.27*Math.cos(x/1.45*Math.PI/2),0));}
    outline.push(new B.Vector3(-1.45,.08,0));
    const backing=B.MeshBuilder.ExtrudeShape('sculpted Victorian headboard',{shape:outline,path:[new B.Vector3(0,0,2.72),new B.Vector3(0,0,2.86)],cap:B.Mesh.CAP_ALL,sideOrientation:B.Mesh.DOUBLESIDE},scene);
    backing.material=ivory;furniture('sleep',backing);
    for(let i=0;i<9;i++){
      const x=-1.28+i*.32;
      put('velvet headboard channel',.29,1.13,.085,x,.79,2.65,ivory,'sleep');
      for(const y of [.55,.96])put('tuft button',.045,.045,.035,x,y,2.59,gold);
    }
    for(let i=0;i<25;i++){
      const x=-1.44+i*.12;
      const y=1.43+.25*Math.cos(x/1.44*Math.PI/2);
      const crest=put('Victorian curved crown',.145,.085,.19,x,y,2.76,gold);
      crest.rotation.z=-.25*Math.PI/2/1.44*Math.sin(x/1.44*Math.PI/2);
    }
    for(const x of [-1.38,1.38]){
      const finial=B.MeshBuilder.CreateSphere('brass bed finial',{diameter:.15,segments:12},scene);
      finial.position.set(x,1.48,2.76);finial.material=gold;
    }
    for (const x of [-1.39, 1.39]) {
      put('rounded velvet headboard wing', .19, 1.25, .30, x, .76, 2.63, ivory, 'sleep');
      put('brass bed foot', .12, .13, .12, x * .87, .065, .32, gold);
    }
    put('upholstered footboard', 2.76, .28, .16, 0, .30, .22, ivory, 'sleep');
    put('brass footboard trim', 2.64, .025, .025, 0, .22, .13, gold);
    for (const x of [-.65,.65]) {
      const cushion = put('decorative blush pillow', .46,.19,.29,x,.77,2.12,blush,'sleep');
      cushion.rotation.y = x < 0 ? -.12 : .12;
    }

    put('bed frame', 2.75, .36, 2.46, 0, .23, 1.43, ivory, 'sleep');
    put('mattress', 2.68, .24, 2.37, 0, .51, 1.44, linen, 'sleep');
    put('quilt', 2.66, .055, 1.21, 0, .65, .91, blush, 'sleep');
    put('folded ivory top sheet', 2.62, .032, .25, 0, .656, 1.49, linen, 'sleep');
    for (const x of [-.65, .65]) put('pillow', .8, .11, .45, x, .68, 2.38, ivory, 'sleep');
    for (const x of [-2.13, 2.13]) {
      put('bedside table', .63, .58, .63, x, .29, 2.34, dark);
      put('lamp stem', .045, .33, .045, x, .74, 2.34, metal);
      put('linen shade', .31, .24, .28, x, .96, 2.34, linen);
    }
    for(const x of [-2.13,2.13]){
      for(const y of [.17,.42]){
        put('ivory nightstand drawer',.56,.20,.035,x,y,2.005,dark);
        put('drawer pull',.13,.035,.045,x,y,1.97,gold);
      }
    }
    for(let i=0;i<12;i++){const x=-.85+i*.12;put('velvet throw fold',.13,.065,1.65,x,.71,.77,ivory,'sleep');put('hanging throw fold',.13,.48,.065,x,.38,.0,ivory,'sleep');}
    for(const x of [-3.65,3.65]){
      for(const y of [.62,1.95]){
        for(const dx of [-.55,.55])put('wall panel vertical molding',.035,1.05,.035,x+dx,y,3.32,ivory);
        for(const dy of [-.52,.52])put('wall panel horizontal molding',1.13,.035,.035,x,y+dy,3.32,ivory);
      }
    }
    put('cream bedroom rug',3.7,.018,2.9,0,.012,.28,linen).isPickable=false;
    // Preserve navigation and sleep stations.
    block(-1.68, 1.68, .04, 3.1);
    block(-2.68, -1.67, 1.8, 2.9);
    block(1.67, 2.68, 1.8, 2.9);
    stations.sleep = { approach: [-1.88, .95], at: [-.65, 1.42], yaw: 0, clip: 'sleep',
      height: .76, label: 'Resting' };
    stations.sleep.pair = [-1, 1].map(side => ({ ...stations.sleep, pair: undefined,
      approach: [side * 1.88, .95], at: [side * .65, 1.42] }));
  });

  room('bathroom', 'Bathroom', (put, block, stations) => {
    put('tile feature wall', 8.6, 2.85, .14, 0, 1.43, 3.45, tile);
    put('vanity', 2.3, .88, .56, -2.65, .44, 2.77, ivory);
    put('vanity top', 2.37, .09, .62, -2.65, .91, 2.77, linen);
    for(const x of [-3.2,-2.1]){
      const frame=B.MeshBuilder.CreateDisc('oval brass mirror frame',{radius:.48,tessellation:48},scene);
      frame.scaling.y=1.25;frame.position.set(x,1.68,3.31);frame.rotation.y=Math.PI;frame.material=gold;
      const mirror=B.MeshBuilder.CreateDisc('oval mirror',{radius:.445,tessellation:48},scene);
      mirror.scaling.y=1.25;mirror.position.set(x,1.68,3.29);mirror.rotation.y=Math.PI;mirror.material=metal;furniture('bathMirror',mirror);
    }
    put('porcelain basin', .56, .06, .35, -2.65, .978, 2.68, ivory, 'bathSink');
    put('basin tap', .05, .18, .05, -2.65, 1.06, 2.87, metal, 'bathSink');
    stations.wash = { approach: [-2.65, 1.98], yaw: 0, clip: 'wash', seconds: 3,
      label: 'Washing hands', complete: () => 'Hands washed.' };
    // Revolved elliptical porcelain shell, with a continuous curved inner basin.
    const tubProfile=[[0,.15],[.48,.15],[.76,.19],[.91,.31],[1,.56],[1.015,.60],[.97,.63],[.90,.60],[.86,.53],[.72,.29],[.42,.24],[0,.24]];
    const tub=B.MeshBuilder.CreateLathe('Victorian porcelain bath',{
      shape:tubProfile.map(([r,y])=>new B.Vector3(r,y,0)),tessellation:64,sideOrientation:B.Mesh.DOUBLESIDE
    },scene);
    tub.scaling.set(1.22,1,.64);tub.position.set(1.72,0,2.08);tub.material=ivory;furniture('unwind',tub);
    const bathWater=B.MeshBuilder.CreateDisc('elliptical bath water',{radius:1,tessellation:48,sideOrientation:B.Mesh.DOUBLESIDE},scene);
    bathWater.rotation.x=Math.PI/2;bathWater.scaling.set(.98,.48,1);bathWater.position.set(1.72,.48,2.08);bathWater.material=water;furniture('unwind',bathWater);
    for(const x of [.77,2.67])for(const z of [1.57,2.59]){
      const foot=B.MeshBuilder.CreateSphere('rose gold bath foot',{diameter:.17,segments:12},scene);
      foot.position.set(x,.09,z);foot.scaling.y=1.3;foot.material=gold;
    }
    for(const x of [-3.65,-1.65]){
      put('vanity brass trim',.035,.84,.035,x,.46,2.46,gold);
    }
    for(let i=0;i<9;i++)for(let j=0;j<6;j++){
      const accent=put('bath floor diamond inlay',.105,.006,.105,-3.6+i*.85,.006,-2.7+j*.85,(i+j)%2?gold:dark);
      accent.rotation.y=Math.PI/4;accent.isPickable=false;
    }
    put('blush bath rug',1.75,.025,.83,1.72,.02,.65,blush).isPickable=false;
    put('bath bench', 1.44, .46, .54, 1.7, .23, -.53, walnut, 'unwind');
    block(.25, 3.18, 1.13, 3);
    block(-4.05, -1.23, 2.21, 3.15);
    block(.73, 2.67, -1.04, -.05);
    stations.unwind = { approach: [1.7, .23], at: [1.7, -.55], yaw: 0, clip: 'sit',
      height: .46, label: 'Taking a moment to relax' };
  });

  room('balcony', 'Balcony', (put, block, stations) => {
    for (const x of [-4.3, -2.2, 0, 2.2, 4.3]) put('railing post', .07, 1.17, .07, x, .59, 3.39, metal);
    put('handrail east',5.28,.075,.085,1.76,1.16,3.39,metal);
    put('handrail west',2.09,.075,.085,-3.35,1.16,3.39,metal);
    put('lower rail east',5.28,.055,.065,1.76,.22,3.39,metal);
    put('lower rail west',2.09,.055,.065,-3.35,.22,3.39,metal);
    for(let i=0;i<35;i++){
      const x=-4.25+i*.25;
      if (x > -2.3 && x < -.88) continue;
      put('slender balcony baluster',.035,.89,.035,x,.69,3.39,metal);
    }
    const seats = [-.94,.94].map(x => {
      const yaw = Math.PI + x * .19;
      function chair(name,w,h,d,dx,y,dz,mat) {
        const angle=x*.19;
        const piece=put(name,w,h,d,x+dx*Math.cos(angle)+dz*Math.sin(angle),y,
          2.18+dz*Math.cos(angle)-dx*Math.sin(angle),mat,'view');
        piece.rotation.y=angle;
      }
      chair('terrace chair cushion',.74,.14,.72,0,.42,0,linen);
      chair('terrace chair base',.76,.12,.73,0,.33,0,gold);
      chair('terrace chair upholstered back',.74,.43,.14,0,.67,.34,ivory);
      chair('terrace chair pillow',.34,.23,.12,0,.62,.24,plum);
      for(const dx of [-.34,.34]){
        chair('terrace chair arm',.075,.045,.67,dx,.62,0,gold);
        for(const dz of [-.28,.28])chair('chair leg',.044,.29,.044,dx,.17,dz,gold);
      }
      block(x-.51,x+.51,1.67,2.77);
      return { approach:[x,1.46], at:[x,2.13], yaw, clip:'sit', height:.49, label:'Relaxing on the balcony' };
    });
    const pedestal=B.MeshBuilder.CreateCylinder('brass terrace pedestal',{diameterTop:.08,diameterBottom:.37,height:.49,tessellation:24},scene);
    pedestal.position.set(0,.245,2.23);pedestal.material=gold;pedestal.isPickable=false;
    const top=B.MeshBuilder.CreateCylinder('round balcony table',{diameter:.57,height:.065,tessellation:36},scene);
    top.position.set(0,.52,2.23);top.material=ivory;top.isPickable=false;
    block(-.40,.40,1.86,2.58);
    const lanternGlass=material('amber lantern light','#ffbd6b',.47);
    lanternGlass.emissiveColor=B.Color3.FromHexString('#cc713b').scale(.75);
    for(const x of [-2.56,2.56]){
      put('lantern base',.26,.065,.26,x,.088,2.52,gold);
      put('lantern glow',.14,.27,.14,x,.245,2.52,lanternGlass);
      put('lantern cornice',.27,.06,.27,x,.41,2.52,gold);
      for(const dx of [-.104,.104])for(const dz of [-.104,.104])put('lantern brass frame',.025,.29,.025,x+dx,.24,2.52+dz,gold);
    }
    // Keep the original exposed terrace stone.
    for (const x of [-3.65, 3.65]) {
      put('planter', .57, .44, .56, x, .22, 2.52, stone);
      put('plant', .41, .62, .43, x, .64, 2.52, plant);
    }
    block(-4, -3.05, 1.95, 3);
    block(3.05, 4, 1.95, 3);
    stations.view = { ...seats[0], pair: seats };
  });

  room('garden', 'Garden & pool', (put, block, stations) => {
    const grass=material('garden lawn','#6b8559');
    put('lawn',8.8,.025,6.8,0,.012,0,grass).isPickable=true;
    put('pool coping',3.5,.12,3.1,1.9,.07,1.4,linen);
    put('pool surface',3.2,.035,2.8,1.9,.145,1.4,water);
    for(const x of [-2.9,-1.7]){
      put('lounger base',.72,.30,1.7,x,.15,1.6,walnut,'sunbathe');
      put('lounger cushion',.68,.12,1.65,x,.36,1.6,linen,'sunbathe');
    }
    put('barbecue cabinet',1.15,.88,.65,-3.25,.44,-2.3,dark,'grill');
    put('grill lid',1.15,.22,.65,-3.25,.99,-2.3,metal,'grill');
    block(.05,3.75,-.22,3.02);
    block(-3.4,-1.2,.55,2.55);
    block(-3.95,-2.55,-2.8,-1.8);
    stations.sunbathe={approach:[-1.7,.35],at:[-1.7,1.6],yaw:0,clip:'sit',height:.42,label:'Relaxing by the pool'};
    stations.grill={approach:[-3.25,-1.55],yaw:Math.PI,clip:'cook',seconds:5,label:'Grilling',complete:()=> 'Barbecue is ready.'};
  });
  room('gothic', 'Gothic lounge', (put, block, stations) => {
    const ebony=material('gothic ebony','#211923',.42);
    const velvet=material('gothic wine velvet','#50152e',.7);
    const candle=material('candle flame','#ffcb83',.25);
    candle.emissiveColor=new B.Color3(.8,.35,.08);
    put('gothic dark floor',8.95,.025,6.95,0,.012,0,ebony).isPickable=false;
    put('gothic paneled wall',8.9,2.95,.12,0,1.48,3.39,ebony);
    for(const x of [-3.3,-1.1,1.1,3.3]){
      for(const dx of [-.94,.94])put('gilded vertical molding',.035,2.35,.04,x+dx,1.48,3.30,gold);
      for(const y of [.30,2.65])put('gilded horizontal molding',1.9,.035,.04,x,y,3.30,gold);
    }
    put('gothic chaise base',2.6,.31,.94,0,.21,2.14,velvet,'view');
    put('gothic chaise cushion',2.52,.18,.88,0,.43,2.14,velvet,'view');
    for(let i=0;i<13;i++)put('gothic upholstered back cushion',.21,.73,.22,-1.2+i*.2,.76,2.56,velvet,'view');
    for(const x of [-1.22,1.22]){
      put('gothic daybed arm',.25,.42,.89,x,.59,2.14,velvet,'view');
      for(const z of [1.8,2.48])put('gilded chaise foot',.10,.13,.10,x,.065,z,gold);
    }
    const mirror=B.MeshBuilder.CreateDisc('gothic oval mirror',{radius:.65,tessellation:48,sideOrientation:B.Mesh.DOUBLESIDE},scene);
    mirror.scaling.y=1.3;mirror.position.set(0,1.99,3.28);mirror.material=metal;
    const rim=B.MeshBuilder.CreateTorus('ornate mirror rim',{diameter:1.34,thickness:.055,tessellation:48},scene);
    rim.rotation.x=Math.PI/2;rim.scaling.z=1.3;rim.position.copyFrom(mirror.position);rim.material=gold;
    for(const x of [-2.5,2.5]){
      put('gothic side table',.65,.58,.65,x,.29,2.2,ebony);
      for(let i=0;i<3;i++){
        const xx=x+(i-1)*.16,h=.17+i*.07;
        const wax=B.MeshBuilder.CreateCylinder('ivory candle',{diameter:.065,height:h,tessellation:12},scene);
        wax.position.set(xx,.58+h/2,2.2);wax.material=ivory;
        const flame=B.MeshBuilder.CreateSphere('candle glow',{diameter:.045,segments:8},scene);
        flame.scaling.y=1.8;flame.position.set(xx,.61+h,2.2);flame.material=candle;flame.isPickable=false;
      }
    }
    put('wine velvet rug',3.4,.018,2.1,0,.03,.1,velvet).isPickable=false;
    block(-1.55,1.55,1.55,2.85);
    block(-2.9,-2.1,1.8,2.6);block(2.1,2.9,1.8,2.6);
    stations.view={approach:[0,1.25],at:[0,2.05],yaw:Math.PI,clip:'sit',height:.52,label:'Relaxing in the gothic lounge'};
    stations.view.pair=[-.56,.56].map(x=>({...stations.view,pair:undefined,approach:[x,1.25],at:[x,2.05]}));
  });
  return rooms;
}
