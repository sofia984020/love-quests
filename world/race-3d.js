export function trackCenter(d){return 19*Math.sin(d/82)+11*Math.sin(d/43);}
export function trackSlope(d){return 19/82*Math.cos(d/82)+11/43*Math.cos(d/43);}
export async function createRaceScene(canvas){
 const B=window.BABYLON||await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/babylonjs@7.54.3/babylon.js';s.onload=()=>resolve(window.BABYLON);s.onerror=reject;document.head.append(s)});
 const engine=new B.Engine(canvas,true,{preserveDrawingBuffer:false,stencil:false});engine.setHardwareScalingLevel(Math.max(.75,Math.min(1.5,devicePixelRatio/2)));const scene=new B.Scene(engine);scene.clearColor=new B.Color4(.65,.24,.39,1);scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=.0030;scene.fogColor=new B.Color3(.52,.23,.39);
 const camera=new B.FreeCamera('chase',new B.Vector3(0,3.7,-8),scene);camera.setTarget(new B.Vector3(0,1,18));camera.fov=1.05;camera.minZ=.1;camera.maxZ=650;
 const hemi=new B.HemisphericLight('sky',new B.Vector3(0,1,0),scene);hemi.intensity=1.05;hemi.diffuse=new B.Color3(.72,.66,1);const light=new B.DirectionalLight('moon',new B.Vector3(-.4,-1,.5),scene);light.intensity=1.15;light.diffuse=new B.Color3(1,.55,.35);
 const glow=new B.GlowLayer('neon',scene,{mainTextureFixedSize:256,blurKernelSize:22});glow.intensity=.65;
 function mat(n,c,e=0,metal=0){const m=new B.StandardMaterial(n,scene);m.diffuseColor=B.Color3.FromHexString(c);m.emissiveColor=m.diffuseColor.scale(e);m.specularColor=new B.Color3(.8,.8,.9).scale(metal);m.specularPower=96;return m;}
 const asphalt=mat('asphalt','#252735'),stripe=mat('stripe','#e2d9ef',.25),pink=mat('pink neon','#ff269e',1),blue=mat('blue neon','#31dfff',1),dark=mat('rubber','#10121a'),glass=mat('glass','#243e60',.12,1),red=mat('tail lights','#ff173e',1),silver=mat('alloy','#b3bfd2',0,1);
 function box(n,w,h,d,x,y,z,m,parent){const o=B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene);o.position.set(x,y,z);o.material=m;if(parent)o.parent=parent;return o;}
 function car(n,color){const root=new B.TransformNode(n,scene),paint=new B.PBRMaterial(n+' metallic paint',scene),carbon=mat(n+' carbon','#121019',.04,.35),tint=mat(n+' tinted glass','#181c2b',.04,.8),lamp=mat(n+' LED','#ffecff',.9);paint.albedoColor=B.Color3.FromHexString(color);paint.metallic=.55;paint.roughness=.19;paint.clearCoat.isEnabled=true;paint.clearCoat.intensity=.85;paint.clearCoat.roughness=.14;
 function shell(name,sections,m){const p=[],idx=[];for(const [z,w,lo,hi,top] of sections){for(const [x,y] of [[-w,lo],[-w,hi-.12],[-top,hi],[top,hi],[w,hi-.12],[w,lo]])p.push(x,y,z);}for(let k=0;k<sections.length-1;k++)for(let j=0;j<6;j++){const a=k*6+j,b=k*6+(j+1)%6;idx.push(a,b,b+6,a,b+6,a+6);}for(let j=1;j<5;j++){idx.push(0,j+1,j);const q=(sections.length-1)*6;idx.push(q,q+j,q+j+1);}const mesh=new B.Mesh(name,scene),vd=new B.VertexData(),norm=[];B.VertexData.ComputeNormals(p,idx,norm);vd.positions=p;vd.indices=idx;vd.normals=norm;vd.applyToMesh(mesh);mesh.material=m;mesh.parent=root;return mesh;}
 shell('angular supercar body',[[-2.30,.86,.30,.63,.70],[-2.12,1.04,.27,.76,.83],[-1.78,1.12,.26,.89,.86],[-1.35,1.10,.25,.88,.85],[-.65,.98,.24,.75,.73],[.55,.97,.24,.69,.72],[1.38,1.08,.25,.62,.79],[1.85,1.01,.26,.49,.76],[2.25,.79,.29,.38,.66]],paint);
 shell('black glass canopy',[[-1.12,.67,.78,.82,.57],[-.55,.72,.78,1.26,.48],[.28,.69,.73,1.27,.48],[1.03,.65,.65,.72,.55]],tint);
 shell('black roof',[[-.48,.49,1.25,1.29,.43],[.24,.49,1.25,1.29,.43]],carbon);
 shell('sculpted rear haunches',[[-2.12,.91,.60,.70,.82],[-1.72,1.06,.64,.94,.86],[-1.28,1.06,.65,.95,.87],[-.83,.99,.65,.83,.81]],paint);box('rear black fascia',1.69,.28,.08,0,.52,-2.23,carbon,root);box('rear diffuser',1.83,.13,.38,0,.25,-2.05,carbon,root);
 for(let k=0;k<7;k++){box('engine cover louver',.88,.045,.085,0,.89,-1.12-k*.10,carbon,root);}box('rear center badge',.13,.07,.035,0,.69,-2.29,silver,root);box('front splitter',1.85,.09,.38,0,.25,2.04,carbon,root);box('active aero wing',2.12,.065,.38,0,1.02,-1.88,carbon,root);box('continuous rear LED',1.68,.045,.045,0,.73,-2.32,red,root);box('rear light housing',1.75,.10,.045,0,.67,-2.31,carbon,root);
 function bar(name,x,y,z,xx,yy,zz,m,w=.055){const v=new B.Vector3(xx-x,yy-y,zz-z),o=box(name,w,v.length(),w,(x+xx)/2,(y+yy)/2,(z+zz)/2,m,root);o.rotation.z=-Math.atan2(xx-x,yy-y);return o;}
 for(const side of [-1,1]){const x=side*.72;box('wing support',.08,.17,.14,x,.92,-1.88,carbon,root);box('side skirt',.13,.12,2.5,side*.98,.29,0,carbon,root);const intake=box('side intake',.055,.29,.68,side*.97,.58,-.62,carbon,root);intake.rotation.x=side*.12;const sill=box('pink aero blade',.09,.07,.82,side*1.01,.44,-.62,paint,root);sill.rotation.x=-.12;box('mirror',.24,.10,.23,side*.87,.94,.49,carbon,root);
 bar('Y tail outer',x,.59,-2.29,x+side*.19,.69,-2.29,red);bar('Y tail inner',x,.59,-2.29,x-side*.19,.69,-2.29,red);bar('Y tail stem',x,.59,-2.29,x,.49,-2.29,red);
 box('front LED',.47,.035,.10,x,.42,2.22,lamp,root);box('front intake',.48,.12,.07,x,.32,2.20,carbon,root);box('exhaust',.24,.12,.10,side*.16,.37,-2.29,silver,root);}
 for(let i=-3;i<=3;i++)box('diffuser fin',.045,.19,.36,i*.22,.23,-2.12,carbon,root);
 for(const x of [-.94,.94])for(const z of [-1.43,1.38]){const tire=B.MeshBuilder.CreateCylinder('tire',{diameter:.76,height:.32,tessellation:24},scene);tire.rotation.z=Math.PI/2;tire.position.set(x,.38,z);tire.material=dark;tire.parent=root;const rim=B.MeshBuilder.CreateCylinder('black alloy',{diameter:.55,height:.34,tessellation:20},scene);rim.rotation.z=Math.PI/2;rim.position.copyFrom(tire.position);rim.material=carbon;rim.parent=root;const disc=B.MeshBuilder.CreateCylinder('brake disc',{diameter:.43,height:.025,tessellation:24},scene);disc.rotation.z=Math.PI/2;disc.position.set(x+Math.sign(x)*.175,.38,z);disc.material=silver;disc.parent=root;box('pink brake caliper',.055,.16,.12,x+Math.sign(x)*.19,.40,z+.19,paint,root);for(let k=0;k<10;k++){const a=k*Math.PI*2/10;const spoke=box('alloy spoke',.035,.25,.045,x+Math.sign(x)*.18,.38+Math.cos(a)*.11,z+Math.sin(a)*.11,silver,root);spoke.rotation.x=a;spoke.material=carbon;}}
 const plate=box('custom rear plate',.49,.15,.035,0,.49,-2.30,carbon,root);const plateTex=new B.DynamicTexture(n+' plate',{width:256,height:64},scene,false);plateTex.drawText('LOVE ♡',null,47,'bold 42px sans-serif','#ffc3e8','#141019',true);const plateMat=mat(n+' plate material','#ffffff',.15);plateMat.diffuseTexture=plateTex;plate.material=plateMat;box('underglow',1.65,.035,3.1,0,.16,0,color==='#ff42a9'?pink:blue,root);return root;}
 const player=car('player','#ff42a9'),others=[car('rival1','#42cfff'),car('rival2','#ffbd45'),car('rival3','#b08cff')];
 // Neo Miami: procedural coastal city, recycled street blocks.
 // Environment lighting for PBR models; fallback cars remain visible until a valid model loads.
 const env=B.CubeTexture.CreateFromPrefilteredData('https://assets.babylonjs.com/environments/environmentSpecular.env',scene);scene.environmentTexture=env;scene.environmentIntensity=.65;
 const cars=[player,...others];
 const contactTexture=new B.DynamicTexture('soft tire contact',128,scene,false);
 const contactContext=contactTexture.getContext();
 const shade=contactContext.createRadialGradient(64,64,17,64,64,63);
 shade.addColorStop(0,'#170d23d9');
 shade.addColorStop(.56,'#170d2388');
 shade.addColorStop(1,'#170d2300');
 contactContext.fillStyle=shade;
 contactContext.fillRect(0,0,128,128);
 contactTexture.hasAlpha=true;
 contactTexture.update();
 const contact=new B.StandardMaterial('ambient contact shadow',scene);
 contact.diffuseTexture=contactTexture;
 contact.useAlphaFromDiffuseTexture=true;
 contact.disableLighting=true;
 contact.emissiveColor=new B.Color3(.16,.1,.2);
 const shadows=cars.map(car=>{
   const mesh=B.MeshBuilder.CreateGround('car contact shadow',{width:3.3,height:5.8},scene);
   mesh.material=contact;
   mesh.isPickable=false;
   return {car,mesh};
 });
 scene.onBeforeRenderObservable.add(()=>{
   for(const {car,mesh} of shadows){
     mesh.setEnabled(car.isEnabled());
     mesh.position.set(car.position.x,.025,car.position.z);
     mesh.rotation.y=car.rotation.y;
   }
 });
 (async()=>{try{
 if(!B.SceneLoader.IsPluginForExtensionAvailable('.glb'))await new Promise((ok,fail)=>{const t=document.createElement('script');t.src='https://cdn.jsdelivr.net/npm/babylonjs-loaders@7.54.3/babylonjs.loaders.min.js';t.onload=ok;t.onerror=fail;document.head.append(t)});
 // Free CC0 Electric Hypercar by Mint; preserve procedural fallback on load failure.
 (async()=>{try{
 const response=await fetch('https://cdn.mint.gg/owned-artifacts/1495d1869e98c9a1b51583a08fd4453417ec7c2b292acb8b7b286ff43016f111');if(!response.ok)throw Error('hypercar download '+response.status);
 const blob=URL.createObjectURL(await response.blob());let imported;try{imported=await B.SceneLoader.ImportMeshAsync('', '', blob,scene,undefined,'.glb');}finally{URL.revokeObjectURL(blob);}
 if(scene.isDisposed)return;
 const old=player.getChildMeshes(),model=new B.TransformNode('CC0 electric hypercar',scene);for(const mesh of imported.meshes)if(!mesh.parent)mesh.parent=model;
 const bounds=model.getHierarchyBoundingVectors(true),size=bounds.max.subtract(bounds.min),center=bounds.min.add(bounds.max).scale(.5),scale=4.4/Math.max(size.x,size.z);if(!Number.isFinite(scale)||scale<=0){model.dispose();return;}
 model.scaling.setAll(scale);model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);model.parent=player;
 // Tint bright neutral paint pixels, preserving dark tires and glass in baked textures.
 for(const mesh of model.getChildMeshes()){const m=mesh.material;if(!(m instanceof B.PBRMaterial))continue;m.environmentIntensity=.85;const tex=m.albedoTexture;if(tex){try{const pixels=await tex.readPixels();const dim=tex.getSize();if(pixels instanceof Uint8Array&&pixels.length===dim.width*dim.height*4){const dt=new B.DynamicTexture('pink hypercar livery',{width:dim.width,height:dim.height},scene,false),ctx=dt.getContext(),im=ctx.createImageData(dim.width,dim.height);im.data.set(pixels);for(let j=0;j<pixels.length;j+=4){const r=pixels[j],g=pixels[j+1],b=pixels[j+2],v=Math.max(r,g,b);if(v>105&&v-Math.min(r,g,b)<45){const a=Math.min(1,(v-105)/70);im.data[j]=r;im.data[j+1]=g*(1-.65*a);im.data[j+2]=b*(1-.12*a);}}ctx.putImageData(im,0,0);dt.update(false);m.albedoTexture=dt;}}catch(e){console.warn('Livery texture unchanged',e);}}}
 old.forEach(m=>m.setEnabled(false));
 }catch(e){console.warn('Free hypercar unavailable; using fallback',e);}})();
 const asset=await B.SceneLoader.LoadAssetContainerAsync('https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/CarConcept/glTF-Binary/','CarConcept.glb',scene);
 if(scene.isDisposed){asset.dispose();return;}
 const colors=['#f83b9c','#29bdf1','#ffb642','#a987ff'];
 for(let i=1;i<cars.length;i++){const host=cars[i],fallback=host.getChildMeshes(),pivot=new B.TransformNode('model pivot',scene),model=new B.TransformNode('model',scene);
 const instance=asset.instantiateModelsToScene(n=>'car '+i+' '+n,true,{doNotInstantiate:true});for(const n of instance.rootNodes)n.parent=model;
 const bounds=model.getHierarchyBoundingVectors(true),size=bounds.max.subtract(bounds.min),center=bounds.min.add(bounds.max).scale(.5),scale=4.4/Math.max(size.x,size.z);
 if(!Number.isFinite(scale)||scale<=0){pivot.dispose();model.dispose();continue;}
 model.scaling.setAll(scale);model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);model.parent=pivot;pivot.parent=host;if(size.x>size.z)pivot.rotation.y=Math.PI/2;
 for(const mesh of model.getChildMeshes()){const m=mesh.material;if(m instanceof B.PBRMaterial){m.environmentIntensity=.55;m.directIntensity=.7;if(/paint/i.test(m.name)){m.albedoColor=B.Color3.FromHexString(colors[i]);m.metallic=.35;m.roughness=.28;}m.emissiveColor=new B.Color3(0,0,0);}}
 fallback.forEach(m=>{if(!/tail light|underglow/.test(m.name))m.setEnabled(false);});
 }
 }catch(e){console.warn('Car asset unavailable',e);}})();
 const sky=B.MeshBuilder.CreateSphere('sunset sky',{diameter:900,segments:24,sideOrientation:B.Mesh.BACKSIDE},scene);
 const skyMat=new B.ShaderMaterial('sunset gradient',scene,{vertexSource:`precision highp float;attribute vec3 position;uniform mat4 worldViewProjection;varying vec3 v;void main(){v=position;gl_Position=worldViewProjection*vec4(position,1.);}`,fragmentSource:`precision highp float;varying vec3 v;void main(){float y=normalize(v).y;vec3 c=mix(vec3(1.,.56,.36),vec3(.59,.19,.47),smoothstep(-.05,.22,y));c=mix(c,vec3(.055,.045,.23),smoothstep(.22,.8,y));float a=sin(v.x*.035+sin(v.z*.05)*2.)*sin(v.z*.035+sin(v.x*.07));float cloud=smoothstep(.24,.68,a)*smoothstep(.04,.13,y)*(1.-smoothstep(.35,.65,y));c=mix(c,vec3(1.,.43,.56),cloud*.65);gl_FragColor=vec4(c,1.);}`},{attributes:['position'],uniforms:['worldViewProjection']});skyMat.backFaceCulling=false;sky.material=skyMat;sky.infiniteDistance=true;sky.applyFog=false;
 const sun=B.MeshBuilder.CreateSphere('setting sun',{diameter:34,segments:32},scene);sun.position.set(34,20,220);sun.material=mat('sun','#ffad62',1);sun.applyFog=false;
 const concrete=mat('pavement','#aa728d'),water=mat('ocean','#276b91',.24,1),sand=mat('sand','#d8a18d'),trunk=mat('palm bark','#69404b'),leaf=mat('palm leaves','#22685b',.12),warm=mat('hotel windows','#ffc28b',.85),facade=mat('art deco','#e4a9bc'),tower=mat('blue glass','#34446f',.15,1);
 asphalt.specularColor=new B.Color3(.65,.35,.55);asphalt.specularPower=48;
 const roadTex=new B.DynamicTexture('wet asphalt grain',{width:256,height:512},scene,false);const rc=roadTex.getContext();rc.fillStyle='#292638';rc.fillRect(0,0,256,512);let seed=17;const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};for(let i=0;i<15000;i++){let v=30+Math.floor(rand()*35);rc.fillStyle='rgba('+v+','+v+','+(v+8)+',.4)';rc.fillRect(rand()*256,rand()*512,1+rand()*2,1+rand()*3);}for(const [x,c] of [[12,'#d82791'],[240,'#27a8d8']]){const gr=rc.createLinearGradient(x-12,0,x+12,0);gr.addColorStop(0,'transparent');gr.addColorStop(.5,c);gr.addColorStop(1,'transparent');rc.fillStyle=gr;rc.globalAlpha=.45;rc.fillRect(x-12,0,24,512);}rc.globalAlpha=1;roadTex.update();roadTex.vScale=12;asphalt.diffuseTexture=roadTex;asphalt.diffuseColor=new B.Color3(.8,.8,.8);
 const roadPieces=[];for(let i=0;i<44;i++){const g=new B.TransformNode('curved road section',scene);box('road',12,.12,6.35,0,-.08,0,asphalt,g);box('sidewalk',5,.2,6.35,-8.5,-.03,0,concrete,g);box('promenade',5,.2,6.35,8.5,-.03,0,concrete,g);box('beach',8,.12,6.35,15,-.15,0,sand,g);roadPieces.push({mesh:g,z:i*6});}
 const finish=new B.TransformNode('finish gate',scene),white=mat('finish white','#ffffff',.5),black=mat('finish black','#15101f');
 for(let i=0;i<12;i++)for(let j=0;j<2;j++)box('checker',1,.025,1,-5.5+i,.015,j-.5,(i+j)%2?white:black,finish);
 for(const x of [-6.5,6.5])box('finish pillar',.4,5,.4,x,2.5,0,pink,finish);
 const banner=box('finish banner',13,1.5,.3,0,5,0,black,finish);const ft=new B.DynamicTexture('finish lettering',{width:1024,height:128},scene,false);ft.drawText('FINISH  ♡',null,92,'bold 85px sans-serif','#ffffff','#37143f',true);const fm=mat('finish sign','#ffffff',.8);fm.diffuseTexture=ft;fm.emissiveTexture=ft;banner.material=fm;
 const bay = box('bay',180,.08,550,110,-.25,180,water);
 const ripples = new B.DynamicTexture('Atlantic water reflections',{width:256,height:512},scene,true);
 const ocean = ripples.getContext();
 const wash = ocean.createLinearGradient(0,0,256,0);
 wash.addColorStop(0,'#486779');wash.addColorStop(.28,'#35476f');
 wash.addColorStop(.68,'#80536f');wash.addColorStop(1,'#3b456c');
 ocean.fillStyle=wash;ocean.fillRect(0,0,256,512);
 for(let i=0;i<950;i++){
   ocean.fillStyle=i%4?'#cac4f020':'#ffb68638';
   ocean.fillRect(rand()*256,rand()*512,3+rand()*29,.5+rand()*2);
 }
 ripples.update();ripples.uScale=3;ripples.vScale=7;
 water.diffuseTexture=ripples;water.diffuseColor=new B.Color3(.82,.84,.96);
 bay.isPickable=false;
 const strips=[],scenery=[];
 for(let i=0;i<35;i++){const z=i*6;for(const x of [-2,2])strips.push({mesh:box('lane',.10,.015,2.8,x,.01,z,stripe),z});for(const x of [-6,6])strips.push({mesh:box('edge',.12,.04,5.8,x,.03,z,x<0?pink:blue),z});}
 function palm(x,z,g){const t=B.MeshBuilder.CreateCylinder('palm trunk',{height:5,diameterTop:.17,diameterBottom:.36,tessellation:8},scene);t.parent=g;t.position.set(x,2.5,z);t.material=trunk;for(let k=0;k<7;k++){const a=k*Math.PI*2/7;const f=B.MeshBuilder.CreateSphere('palm frond',{diameter:1,segments:6},scene);f.parent=g;f.scaling.set(.55,.15,3.1);f.position.set(x+Math.sin(a)*1.05,5.05,z+Math.cos(a)*1.05);f.rotation.y=a;f.rotation.x=.25;f.material=leaf;}}
 for(let i=0;i<18;i++){const z=i*12,g=new B.TransformNode('coastal block',scene);g.position.z=z;const h=5+(i*7%13),x=-14;
 box('hotel',8,h,10,x,h/2,0,i%3===0?facade:tower,g);
 for(let j=1;j<h;j+=2){for(let k=-3;k<=3;k+=2)box('window',.85,.8,.04,x+k,j,-5.03,(j+i+k)%3?warm:glass,g);box('side glazing',.04,.7,7,x+4.03,j,0,glass,g);}
 for(const y of [.6,h-.15]){box('neon facade',8.1,.12,.12,x,y,-5.1,i%2?pink:blue,g);box('neon side',.12,.12,10,x+4.1,y,0,i%2?pink:blue,g);}
 box('hotel canopy',4,.18,4,-9.5,2.8,0,facade,g);
 for(let k=-3;k<=3;k+=2){box('storefront glass',.05,2.2,1.5,-9.96,1.3,k,glass,g);box('storefront trim',.15,.12,1.65,-9.85,2.5,k,warm,g);}
 for(let y=3;y<h;y+=2){box('balcony slab',1.15,.14,7,-9.5,y,0,facade,g);box('balcony rail',.08,.65,7,-8.98,y+.4,0,glass,g);}
 for(const zz of [-4,4])box('vertical neon',.15,h,.15,-9.88,h/2,zz,i%2?pink:blue,g);
 if(i%2===0){for(const zz of [-2,2]){box('cafe table',.8,.12,.8,-7.7,.8,zz,facade,g);box('table leg',.12,.8,.12,-7.7,.4,zz,silver,g);box('umbrella pole',.07,2,.07,-7.7,1,zz,silver,g);const u=B.MeshBuilder.CreateCylinder('cafe umbrella',{diameterTop:0,diameterBottom:2,height:.45,tessellation:12},scene);u.parent=g;u.position.set(-7.7,2.1,zz);u.material=i%4?pink:facade;}}
 const th=17+(i*11%27);box('skyline tower',7,th,8,-24,th/2,1,tower,g);box('tower crown',7.2,.15,8.2,-24,th,1,blue,g);
 for(let j=3;j<th;j+=4)box('tower illuminated floor',7.05,.13,.08,-24,j,-3.05,warm,g);
 palm(-8,-4,g);palm(9,2,g);
 for(const side of [-1,1]){box('lamp post',.10,4,.10,side*7,2,4,silver,g);box('lamp',.7,.12,.35,side*6.8,4,4,warm,g);}
 box('seafront rail',.13,.12,12,11,1,0,silver,g);for(const zz of [-5,0,5])box('rail post',.12,1,.12,11,.5,zz,silver,g);
 if(i%3===0){box('yacht hull',3,.6,8,25,.12,1,facade,g);box('yacht cabin',2,1,3,25,.9,0,glass,g);}
 // Merge static meshes by material to keep draw calls manageable on phones.
 const groups=new Map();for(const m of g.getChildMeshes()){const a=groups.get(m.material)||[];a.push(m);groups.set(m.material,a);}
 g.position.z=0;g.computeWorldMatrix(true);for(const a of groups.values()){if(a.length>1){a.forEach(m=>m.computeWorldMatrix(true));const merged=B.Mesh.MergeMeshes(a,true,true);if(merged)merged.parent=g;}}g.position.z=z;
 scenery.push({mesh:g,z});}
 for(let i=0;i<14;i++){const h=12+(i*17%35);box('distant skyline',8,h,8,35+i*9,h/2,205+(i%3)*14,tower);box('distant crown',8,.18,8,35+i*9,h,205+(i%3)*14,i%2?pink:blue);}
 const resize=()=>engine.resize();window.addEventListener('resize',resize);engine.resize();
 return {draw({x,distance,rivals,driver,boost}){const base=trackCenter(distance),heading=trackSlope(distance);const place=(m,z,offset=0)=>{m.position.z=z;m.position.x=trackCenter(distance+z)-base-heading*z+offset;m.rotation.y=Math.atan(trackSlope(distance+z)-heading);};player.position.x=x*5;player.rotation.y+=(Math.max(-.18,Math.min(.18,(player.position.x-camera.position.x)*.045))-player.rotation.y)*.1;camera.position.x+=(player.position.x*.45-camera.position.x)*.1;camera.setTarget(new B.Vector3(player.position.x*.35,1.2,18));camera.fov+=((boost?1.08:1.05)-camera.fov)*.08;for(const o of roadPieces)place(o.mesh,((o.z-distance)%264+264)%264-12);for(const o of strips){if(o.offset===undefined)o.offset=o.mesh.position.x;place(o.mesh,((o.z-distance)%210+210)%210-12,o.offset);}for(const o of scenery)place(o.mesh,((o.z-distance)%216+216)%216-12);const gap=1800-distance;finish.setEnabled(gap<210&&gap>-15);place(finish,gap);others.forEach((o,i)=>{const r=rivals[i];o.setEnabled(!!r&&r.d-distance>-10&&r.d-distance<180);if(r){place(o,r.d-distance,r.x*5);}});scene.render();},dispose(){window.removeEventListener('resize',resize);scene.dispose();engine.dispose();}};
}
