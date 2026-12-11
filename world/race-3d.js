export function trackCenter(d){return 19*Math.sin(d/82)+11*Math.sin(d/43);}
export function trackSlope(d){return 19/82*Math.cos(d/82)+11/43*Math.cos(d/43);}
export async function createRaceScene(canvas){
 const B=window.BABYLON||await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/babylonjs@7.54.3/babylon.js';s.onload=()=>resolve(window.BABYLON);s.onerror=reject;document.head.append(s)});
 const engine=new B.Engine(canvas,true,{preserveDrawingBuffer:false,stencil:false});engine.setHardwareScalingLevel(Math.max(.75,Math.min(1.5,devicePixelRatio/2)));const scene=new B.Scene(engine);scene.clearColor=new B.Color4(.65,.24,.39,1);scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=.0035;scene.fogColor=new B.Color3(.64,.24,.39);
 const camera=new B.FreeCamera('chase',new B.Vector3(0,3.7,-8),scene);camera.setTarget(new B.Vector3(0,1,18));camera.fov=1.05;camera.minZ=.1;camera.maxZ=650;
 const hemi=new B.HemisphericLight('sky',new B.Vector3(0,1,0),scene);hemi.intensity=1.05;hemi.diffuse=new B.Color3(.72,.66,1);const light=new B.DirectionalLight('moon',new B.Vector3(-.4,-1,.5),scene);light.intensity=1.15;light.diffuse=new B.Color3(1,.55,.35);
 const glow=new B.GlowLayer('neon',scene,{mainTextureFixedSize:256,blurKernelSize:24});glow.intensity=.8;
 function mat(n,c,e=0,metal=0){const m=new B.StandardMaterial(n,scene);m.diffuseColor=B.Color3.FromHexString(c);m.emissiveColor=m.diffuseColor.scale(e);m.specularColor=new B.Color3(.8,.8,.9).scale(metal);m.specularPower=96;return m;}
 const asphalt=mat('asphalt','#252735'),stripe=mat('stripe','#e2d9ef',.25),pink=mat('pink neon','#ff269e',1),blue=mat('blue neon','#31dfff',1),dark=mat('rubber','#10121a'),glass=mat('glass','#243e60',.12,1),red=mat('tail lights','#ff173e',1),silver=mat('alloy','#b3bfd2',0,1);
 function box(n,w,h,d,x,y,z,m,parent){const o=B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene);o.position.set(x,y,z);o.material=m;if(parent)o.parent=parent;return o;}
 function car(n,color){const root=new B.TransformNode(n,scene),paint=mat(n+' paint',color,.08,.35);
 const body=B.MeshBuilder.CreateSphere(n+' sculpted body',{diameter:1,segments:16},scene);body.scaling.set(1.98,.65,4.3);body.position.y=.61;body.material=paint;body.parent=root;
 box('lower aero',1.94,.22,3.8,0,.34,0,dark,root);const cabin=B.MeshBuilder.CreateSphere('curved cabin',{diameter:1,segments:16},scene);cabin.scaling.set(1.47,.68,1.95);cabin.position.set(0,1.01,.1);cabin.material=glass;cabin.parent=root;
 box('rear deck',1.77,.22,.75,0,.77,-1.38,paint,root);box('rear bumper',1.85,.27,.16,0,.43,-1.86,paint,root);box('rear diffuser',1.65,.17,.16,0,.25,-1.91,dark,root);box('rear window',1.22,.07,.68,0,1.03,-.58,glass,root);box('rear grille',.75,.19,.06,0,.62,-1.91,dark,root);box('wing',1.94,.10,.42,0,1.04,-1.72,paint,root);for(const x of [-.68,.68]){box('wing support',.09,.25,.12,x,.9,-1.72,dark,root);box('tail light',.58,.11,.09,x,.66,-1.99,red,root);box('exhaust',.22,.12,.12,x,.36,-1.95,silver,root);}
 for(const x of [-.91,.91])for(const z of [-1.24,1.24]){const tire=B.MeshBuilder.CreateCylinder('tire',{diameter:.73,height:.31,tessellation:20},scene);tire.rotation.z=Math.PI/2;tire.position.set(x,.37,z);tire.material=dark;tire.parent=root;const rim=B.MeshBuilder.CreateCylinder('rim',{diameter:.46,height:.33,tessellation:12},scene);rim.rotation.z=Math.PI/2;rim.position.copyFrom(tire.position);rim.material=silver;rim.parent=root;}
 box('underglow',1.6,.04,2.9,0,.19,0,color==='#ff42a9'?pink:blue,root);return root;}
 const player=car('player','#ff42a9'),others=[car('rival1','#42cfff'),car('rival2','#ffbd45'),car('rival3','#b08cff')];
 // Neo Miami: procedural coastal city, recycled street blocks.
 // Environment lighting for PBR models; fallback cars remain visible until a valid model loads.
 const env=B.CubeTexture.CreateFromPrefilteredData('https://assets.babylonjs.com/environments/environmentSpecular.env',scene);scene.environmentTexture=env;scene.environmentIntensity=.65;
 const cars=[player,...others];
 (async()=>{try{
 if(!B.SceneLoader.IsPluginForExtensionAvailable('.glb'))await new Promise((ok,fail)=>{const t=document.createElement('script');t.src='https://cdn.jsdelivr.net/npm/babylonjs-loaders@7.54.3/babylonjs.loaders.min.js';t.onload=ok;t.onerror=fail;document.head.append(t)});
 const asset=await B.SceneLoader.LoadAssetContainerAsync('https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/CarConcept/glTF-Binary/','CarConcept.glb',scene);
 if(scene.isDisposed){asset.dispose();return;}
 const colors=['#f83b9c','#29bdf1','#ffb642','#a987ff'];
 for(let i=0;i<cars.length;i++){const host=cars[i],fallback=host.getChildMeshes(),pivot=new B.TransformNode('model pivot',scene),model=new B.TransformNode('model',scene);
 const instance=asset.instantiateModelsToScene(n=>'car '+i+' '+n,true,{doNotInstantiate:true});for(const n of instance.rootNodes)n.parent=model;
 const bounds=model.getHierarchyBoundingVectors(true),size=bounds.max.subtract(bounds.min),center=bounds.min.add(bounds.max).scale(.5),scale=4.4/Math.max(size.x,size.z);
 if(!Number.isFinite(scale)||scale<=0){pivot.dispose();model.dispose();continue;}
 model.scaling.setAll(scale);model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);model.parent=pivot;pivot.parent=host;if(size.x>size.z)pivot.rotation.y=Math.PI/2;
 for(const mesh of model.getChildMeshes()){const m=mesh.material;if(m instanceof B.PBRMaterial){m.environmentIntensity=.55;m.directIntensity=.7;if(/paint/i.test(m.name)){m.albedoColor=B.Color3.FromHexString(colors[i]);m.metallic=.35;m.roughness=.28;}m.emissiveColor=new B.Color3(0,0,0);}}
 fallback.forEach(m=>{if(!/tail light|underglow/.test(m.name))m.setEnabled(false);});
 }
 }catch(e){console.warn('Car asset unavailable',e);}})();
 const sky=B.MeshBuilder.CreateSphere('sunset sky',{diameter:900,segments:24,sideOrientation:B.Mesh.BACKSIDE},scene);
 const skyMat=new B.ShaderMaterial('sunset gradient',scene,{vertexSource:`precision highp float;attribute vec3 position;uniform mat4 worldViewProjection;varying vec3 v;void main(){v=position;gl_Position=worldViewProjection*vec4(position,1.);}`,fragmentSource:`precision highp float;varying vec3 v;void main(){float y=normalize(v).y;vec3 c=mix(vec3(1.,.43,.27),vec3(.65,.12,.48),smoothstep(-.05,.22,y));c=mix(c,vec3(.13,.035,.32),smoothstep(.22,.8,y));float a=sin(v.x*.035+sin(v.z*.05)*2.)*sin(v.z*.035+sin(v.x*.07));float cloud=smoothstep(.24,.68,a)*smoothstep(.04,.13,y)*(1.-smoothstep(.35,.65,y));c=mix(c,vec3(1.,.43,.56),cloud*.65);gl_FragColor=vec4(c,1.);}`},{attributes:['position'],uniforms:['worldViewProjection']});skyMat.backFaceCulling=false;sky.material=skyMat;sky.infiniteDistance=true;sky.applyFog=false;
 const sun=B.MeshBuilder.CreateSphere('setting sun',{diameter:34,segments:32},scene);sun.position.set(34,20,220);sun.material=mat('sun','#ffad62',1);sun.applyFog=false;
 const concrete=mat('pavement','#aa728d'),water=mat('ocean','#276b91',.24,1),sand=mat('sand','#d8a18d'),trunk=mat('palm bark','#69404b'),leaf=mat('palm leaves','#22685b',.12),warm=mat('hotel windows','#ffc28b',.85),facade=mat('art deco','#e4a9bc'),tower=mat('blue glass','#34446f',.15,1);
 asphalt.specularColor=new B.Color3(.65,.35,.55);asphalt.specularPower=48;
 const roadTex=new B.DynamicTexture('wet asphalt grain',{width:256,height:512},scene,false);const rc=roadTex.getContext();rc.fillStyle='#292638';rc.fillRect(0,0,256,512);let seed=17;const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};for(let i=0;i<15000;i++){let v=30+Math.floor(rand()*35);rc.fillStyle='rgba('+v+','+v+','+(v+8)+',.4)';rc.fillRect(rand()*256,rand()*512,1+rand()*2,1+rand()*3);}for(const [x,c] of [[12,'#d82791'],[240,'#27a8d8']]){const gr=rc.createLinearGradient(x-12,0,x+12,0);gr.addColorStop(0,'transparent');gr.addColorStop(.5,c);gr.addColorStop(1,'transparent');rc.fillStyle=gr;rc.globalAlpha=.45;rc.fillRect(x-12,0,24,512);}rc.globalAlpha=1;roadTex.update();roadTex.vScale=12;asphalt.diffuseTexture=roadTex;asphalt.diffuseColor=new B.Color3(.8,.8,.8);
 const roadPieces=[];for(let i=0;i<44;i++){const g=new B.TransformNode('curved road section',scene);box('road',12,.12,6.35,0,-.08,0,asphalt,g);box('sidewalk',5,.2,6.35,-8.5,-.03,0,concrete,g);box('promenade',5,.2,6.35,8.5,-.03,0,concrete,g);box('beach',8,.12,6.35,15,-.15,0,sand,g);roadPieces.push({mesh:g,z:i*6});}
 const finish=new B.TransformNode('finish gate',scene),white=mat('finish white','#ffffff',.5),black=mat('finish black','#15101f');
 for(let i=0;i<12;i++)for(let j=0;j<2;j++)box('checker',1,.025,1,-5.5+i,.015,j-.5,(i+j)%2?white:black,finish);
 for(const x of [-6.5,6.5])box('finish pillar',.4,5,.4,x,2.5,0,pink,finish);
 const banner=box('finish banner',13,1.5,.3,0,5,0,black,finish);const ft=new B.DynamicTexture('finish lettering',{width:1024,height:128},scene,false);ft.drawText('FINISH  ♡',null,92,'bold 85px sans-serif','#ffffff','#37143f',true);const fm=mat('finish sign','#ffffff',.8);fm.diffuseTexture=ft;fm.emissiveTexture=ft;banner.material=fm;
box('bay',180,.08,550,110,-.25,180,water);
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
