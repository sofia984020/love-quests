export async function createRaceScene(canvas){
 const B=window.BABYLON||await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/babylonjs@7.54.3/babylon.js';s.onload=()=>resolve(window.BABYLON);s.onerror=reject;document.head.append(s)});
 const engine=new B.Engine(canvas,true,{preserveDrawingBuffer:false,stencil:false});engine.setHardwareScalingLevel(Math.max(1,devicePixelRatio/1.5));const scene=new B.Scene(engine);scene.clearColor=new B.Color4(.055,.025,.13,1);scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=.009;scene.fogColor=new B.Color3(.13,.055,.23);
 const camera=new B.FreeCamera('chase',new B.Vector3(0,3.7,-8),scene);camera.setTarget(new B.Vector3(0,1,18));camera.fov=.9;camera.minZ=.1;camera.maxZ=230;
 const hemi=new B.HemisphericLight('sky',new B.Vector3(0,1,0),scene);hemi.intensity=.8;hemi.diffuse=new B.Color3(.72,.66,1);const light=new B.DirectionalLight('moon',new B.Vector3(-.4,-1,.5),scene);light.intensity=1.4;
 const glow=new B.GlowLayer('neon',scene,{mainTextureFixedSize:256,blurKernelSize:24});glow.intensity=.65;
 function mat(n,c,e=0,metal=0){const m=new B.StandardMaterial(n,scene);m.diffuseColor=B.Color3.FromHexString(c);m.emissiveColor=m.diffuseColor.scale(e);m.specularColor=new B.Color3(.8,.8,.9).scale(metal);m.specularPower=96;return m;}
 const asphalt=mat('asphalt','#252735'),stripe=mat('stripe','#e2d9ef',.25),pink=mat('pink neon','#ff269e',1),blue=mat('blue neon','#31dfff',1),dark=mat('rubber','#10121a'),glass=mat('glass','#243e60',.12,1),red=mat('tail lights','#ff173e',1),silver=mat('alloy','#b3bfd2',0,1);
 function box(n,w,h,d,x,y,z,m,parent){const o=B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene);o.position.set(x,y,z);o.material=m;if(parent)o.parent=parent;return o;}
 function car(n,color){const root=new B.TransformNode(n,scene),paint=mat(n+' paint',color,.06,1);
 const body=B.MeshBuilder.CreateSphere(n+' sculpted body',{diameter:1,segments:16},scene);body.scaling.set(1.98,.65,4.3);body.position.y=.61;body.material=paint;body.parent=root;
 box('lower aero',1.94,.22,3.8,0,.34,0,dark,root);const cabin=B.MeshBuilder.CreateSphere('curved cabin',{diameter:1,segments:16},scene);cabin.scaling.set(1.47,.68,1.95);cabin.position.set(0,1.01,.1);cabin.material=glass;cabin.parent=root;
 box('rear deck',1.77,.22,.75,0,.77,-1.38,paint,root);box('wing',1.94,.10,.42,0,1.04,-1.72,paint,root);for(const x of [-.68,.68]){box('wing support',.09,.25,.12,x,.9,-1.72,dark,root);box('tail light',.58,.11,.06,x,.66,-1.91,red,root);box('exhaust',.22,.12,.12,x,.36,-1.95,silver,root);}
 for(const x of [-.91,.91])for(const z of [-1.24,1.24]){const tire=B.MeshBuilder.CreateCylinder('tire',{diameter:.73,height:.31,tessellation:20},scene);tire.rotation.z=Math.PI/2;tire.position.set(x,.37,z);tire.material=dark;tire.parent=root;const rim=B.MeshBuilder.CreateCylinder('rim',{diameter:.46,height:.33,tessellation:12},scene);rim.rotation.z=Math.PI/2;rim.position.copyFrom(tire.position);rim.material=silver;rim.parent=root;}
 box('underglow',1.6,.04,2.9,0,.19,0,color==='#ff42a9'?pink:blue,root);return root;}
 const player=car('player','#ff42a9'),others=[car('rival1','#42cfff'),car('rival2','#ffbd45'),car('rival3','#b08cff')];
 // Car Concept: Eric Chadwick / Darmstadt Graphics Group GmbH, CC BY 4.0.
 const cars=[player,...others];
 try{
 if(!B.SceneLoader.IsPluginForExtensionAvailable('.glb'))await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/babylonjs-loaders@7.54.3/babylonjs.loaders.min.js';script.onload=resolve;script.onerror=reject;document.head.append(script)});
 const asset=await B.SceneLoader.LoadAssetContainerAsync('https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/CarConcept/glTF-Binary/','CarConcept.glb',scene);
 const colors=['#f83b9c','#29bdf1','#ffb642','#a987ff'];
 for(let i=0;i<cars.length;i++){
 const host=cars[i],fallback=host.getChildMeshes(),model=new B.TransformNode('concept car '+i,scene);
 const instance=asset.instantiateModelsToScene(n=>'race '+i+' '+n,true,{doNotInstantiate:true});
 for(const node of instance.rootNodes)node.parent=model;
 const bounds=model.getHierarchyBoundingVectors(true),size=bounds.max.subtract(bounds.min),center=bounds.min.add(bounds.max).scale(.5),scale=4.4/Math.max(size.x,size.z);
 model.scaling.setAll(scale);model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
 const pivot=new B.TransformNode('car orientation '+i,scene);model.parent=pivot;pivot.parent=host;if(size.x>size.z)pivot.rotation.y=Math.PI/2;
 for(const mesh of model.getChildMeshes()){const m=mesh.material;if(m&&/paint 1|paint 2/i.test(m.name)&&m.albedoColor){m.albedoColor=B.Color3.FromHexString(colors[i]);m.metallic=.65;m.roughness=.23;}}
 fallback.forEach(m=>m.setEnabled(false));
 }
 }catch(error){console.warn('Professional car asset unavailable; using fallback',error);}
 const road=box('road',12,.12,220,0,-.08,90,asphalt);const strips=[],scenery=[];const buildingMats=['#25203c','#34304e','#1c2941'].map((c,i)=>mat('tower'+i,c));
 for(let i=0;i<35;i++){const z=i*6;for(const x of [-2,2])strips.push({mesh:box('lane',.10,.015,2.8,x,.01,z,stripe),z});for(const x of [-6,6])strips.push({mesh:box('edge',.12,.04,5.8,x,.03,z,x<0?pink:blue),z});}
 for(let i=0;i<18;i++){const z=i*12;const group=new B.TransformNode('street block',scene);group.position.z=z;for(const side of [-1,1]){const x=side*(10+(i%3)*2),h=6+(i*7%17);box('tower',5,h,8,x,h/2,0,buildingMats[i%3],group);for(let j=1;j<h;j+=2)for(let k=-2;k<=2;k+=2)box('window',.65,.65,.03,x+k,j,-4.02,(i+j)%2?pink:blue,group);box('lamp post',.10,4,.10,side*7,2,0,silver,group);box('lamp',.8,.12,.35,side*6.7,4,0,blue,group);}scenery.push({mesh:group,z});}
 const resize=()=>engine.resize();window.addEventListener('resize',resize);engine.resize();
 return {draw({x,distance,rivals,driver,boost}){player.position.x=x*5;player.rotation.y=0;player.getChildMeshes().forEach(()=>{});camera.position.x+=(player.position.x*.45-camera.position.x)*.1;camera.setTarget(new B.Vector3(player.position.x*.35,1.2,18));camera.fov=boost?1.02:.9;for(const o of strips)o.mesh.position.z=((o.z-distance)%210+210)%210-12;for(const o of scenery)o.mesh.position.z=((o.z-distance)%216+216)%216-12;others.forEach((o,i)=>{const r=rivals[i];o.setEnabled(!!r&&r.d-distance>-10&&r.d-distance<180);if(r){o.position.x=r.x*5;o.position.z=r.d-distance;}});scene.render();},dispose(){window.removeEventListener('resize',resize);scene.dispose();engine.dispose();}};
}
