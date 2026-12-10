import {loadActor} from '../v2/rig.js';
import {rooms,furniture} from './save.js';
export async function mountOriginal3D(stage,context,state,starters){
 if(!window.BABYLON) await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/babylonjs@7.54.3/babylon.js';s.onload=resolve;s.onerror=reject;document.head.append(s)});
 const B=window.BABYLON;
 if(!B.SceneLoader.IsPluginForExtensionAvailable('.glb'))await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/babylonjs-loaders@7.54.3/babylonjs.loaders.min.js';s.onload=resolve;s.onerror=reject;document.head.append(s)});
 const canvas=document.createElement('canvas');canvas.style.cssText='width:100%;height:100%;touch-action:none;display:block';stage.append(canvas);
 const engine=new B.Engine(canvas,true),scene=new B.Scene(engine);scene.useRightHandedSystem=true;
 const V=(x,y,z)=>new B.Vector3(x,y,z);
 const camera=new B.ArcRotateCamera('room camera',-Math.PI/2,1.15,11,V(0,1,0),scene);camera.attachControl(canvas,true);camera.lowerRadiusLimit=6;camera.upperRadiusLimit=15;
 new B.HemisphericLight('ambient',V(0,1,0),scene).intensity=.8;
 const light=new B.DirectionalLight('window light',V(-.4,-1,.4),scene);light.position=V(4,6,-4);const shadows=new B.ShadowGenerator(1024,light);
 const mat=(name,color)=>{const m=new B.StandardMaterial(name,scene);m.diffuseColor=B.Color3.FromHexString(color);return m};
 const velvet=mat('burgundy velvet','#65152F'),gold=mat('gold','#C69748'),wood=mat('dark wood','#35202F'),cream=mat('cream','#E9D6BE');
 let meshes=[],actors=[],disposed=false,mode='idle',elapsed=0,destination=null,seat=null;
 function box(name,w,h,d,x,y,z,m){const a=B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);a.position.set(x,y,z);a.material=m;meshes.push(a);return a}
 function refresh(save){if(disposed)return;meshes.forEach(m=>m.dispose());meshes=[];
 const floor=box('floor',9,.12,7,0,-.06,0,wood);floor.receiveShadows=true;
 const wall=B.MeshBuilder.CreatePlane('original room artwork',{width:9,height:5.4,sideOrientation:B.Mesh.DOUBLESIDE},scene);wall.position.set(0,2.7,3.51);const art=new B.StandardMaterial('original room',scene);art.disableLighting=true;art.emissiveTexture=new B.Texture('world/assets/room-'+(save.room==='Kitchen'?'kitchen-refined':rooms[save.room])+'.webp',scene);wall.material=art;meshes.push(wall);
 const placed=save.furniture.filter(i=>i.room===save.room);for(const item of [...starters.filter(i=>i.room===save.room&&!placed.some(p=>p.name===i.name)),...placed]){
 const w=(furniture.find(f=>f.name===item.name)?.width||100)/100,x=(item.x-450)/100,z=(450-item.y)/35;
 if(/sofa|chair|lounge|swing/i.test(item.name)){box(item.name,w,.38,.85,x,.25,z,velvet);box('back',w,.65,.16,x,.65,z+.36,velvet);for(const side of [-1,1])box('arm',.14,.38,.85,x+side*(w/2-.07),.48,z,velvet);}
 else if(/bed$/i.test(item.name)&&!/cat/i.test(item.name)){box(item.name,w,.48,2.2,x,.24,z,velvet);box('headboard',w,1.2,.15,x,.6,z+1,velvet);for(const side of [-1,1])box('pillow',w*.35,.14,.45,x+side*w*.23,.57,z+.7,cream);}
 else if(/lamp|parasol/i.test(item.name)){box('base',.4,.08,.4,x,.04,z,gold);box('stem',.05,1.6,.05,x,.8,z,gold);box('shade',.5,.3,.5,x,1.6,z,cream);}
 else {box(item.name,w,.65,.65,x,.325,z,wood);box('gold trim',w,.04,.67,x,.66,z,gold);}
 }
 }
 refresh(state);
 function action(name,item){
  mode=name||'idle';elapsed=0;destination=null;seat=null;
  if(item){seat=V((item.x-450)/100,0,(450-item.y)/35);const a=actors.find(a=>a.name===context.name());if(a)a.root.position.copyFrom(seat);}
  if(['hug','dance','holdHands','kiss'].includes(mode)&&actors.length===2){const center=actors[0].root.position.clone();actors[0].root.position.copyFrom(center.add(V(-.24,0,0)));actors[1].root.position.copyFrom(center.add(V(.24,0,0)));actors[0].root.rotation.y=Math.PI/2;actors[1].root.rotation.y=-Math.PI/2;}
 }
 function walk(x,y){mode='idle';seat=null;destination=V((x-450)/100,0,(450-y)/35);}
 scene.onPointerObservable.add(p=>{if(p.type===B.PointerEventTypes.POINTERTAP&&p.pickInfo?.hit&&p.pickInfo.pickedMesh?.name==='floor'){const v=p.pickInfo.pickedPoint;destination=V(v.x,0,v.z);mode='idle';seat=null;}});
 engine.runRenderLoop(()=>{const dt=Math.min(.05,engine.getDeltaTime()/1000);elapsed+=dt;for(const a of actors){let clip='idle',offset=0;const own=a.name===context.name();if(own&&destination){const delta=destination.subtract(a.root.position);delta.y=0;const distance=delta.length();if(distance>.05){a.root.rotation.y=Math.atan2(delta.x,delta.z);a.root.position.addInPlace(delta.scale(Math.min(distance,dt*1.35)/distance));clip='walk';}else destination=null;}else if(['hug','dance','holdHands','kiss'].includes(mode)){clip=mode==='dance'?'dancePartner':mode==='kiss'?'kiss':mode;}else if(own){clip=mode==='dine'?'eat':mode;if(seat&&mode==='sit')offset=a.seatOffset(.44);}a.rig.update(clip,dt,offset,elapsed);}scene.render();});const resize=()=>engine.resize();window.addEventListener('resize',resize);
 try{const {data,error}=await context.db.storage.from('lq-v2-avatars').createSignedUrls(['v2/assets/sofia.glb','v2/assets/ismail.glb'],120);if(error)throw error;actors=await Promise.all(data.map((d,i)=>loadActor(B,{scene,name:i?'Ismail':'Sofia',url:d.signedUrl,height:i?1.79:1.59,spawn:V(i?1:-1,0,-1),shadows})));}catch(e){console.warn('3D avatars unavailable',e)}
 return {refresh,action,walk,dispose(){disposed=true;window.removeEventListener('resize',resize);engine.dispose();canvas.remove()}};
}
