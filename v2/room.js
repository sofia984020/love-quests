import * as B from 'https://cdn.jsdelivr.net/npm/@babylonjs/core@7.54.3/+esm';
import 'https://cdn.jsdelivr.net/npm/@babylonjs/loaders@7.54.3/glTF/+esm';
const canvas=document.querySelector('#world'), status=document.querySelector('#status');
const engine=new B.Engine(canvas,true,{adaptToDeviceRatio:false});engine.setHardwareScalingLevel(Math.max(1,devicePixelRatio/1.5));
const scene=new B.Scene(engine);scene.clearColor=new B.Color4(.14,.19,.25,1);
const V=(x,y,z)=>new B.Vector3(x,y,z);
const camera=new B.ArcRotateCamera('camera',-Math.PI/2,1.05,12,V(0,1,0),scene);camera.attachControl(canvas,true);camera.lowerRadiusLimit=6;camera.upperRadiusLimit=16;camera.upperBetaLimit=1.45;
new B.HemisphericLight('ambient',V(0,1,0),scene).intensity=.85;
const sun=new B.DirectionalLight('sun',V(-1,-2,1),scene);sun.position=V(4,7,-4);sun.intensity=1.5;
const shadows=new B.ShadowGenerator(512,sun);shadows.useBlurExponentialShadowMap=true;
function mat(n,c){const m=new B.StandardMaterial(n,scene);m.diffuseColor=B.Color3.FromHexString(c);return m}
const wood=mat('oak','#A57D59'), cream=mat('linen','#D8C9B5'), wall=mat('plaster','#EAE0D3'), dark=mat('walnut','#48362D'), rug=mat('rug','#87918D');
function box(n,w,h,d,x,y,z,m,parent){const a=B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene);a.parent=parent||null;a.position=V(x,y,z);a.material=m;a.receiveShadows=true;return a}
const floor=box('floor',9,.15,7,0,-.075,0,wood);box('back',9,3,.15,0,1.5,3.5,wall);box('side',.15,3,7,-4.5,1.5,0,wall);
box('rug',4.8,.025,3.6,0,.02,.1,rug);
const sofa=box('sofa seat',3.2,.35,1.05,0,.48,2.15,cream);box('sofa back',3.2,.85,.22,0,.9,2.65,cream);for(const x of [-1.48,1.48])box('arm',.25,.65,1.1,x,.65,2.15,cream);
box('table',1.7,.12,.8,0,.48,.15,dark);for(const x of [-.7,.7])for(const z of [-.15,.45])box('leg',.09,.45,.09,x,.225,z,dark);
box('media console',2.8,.5,.5,0,.25,-2.85,dark);box('TV',2.3,1.25,.09,0,1.3,-2.85,mat('screen','#202632'));
const obstacles=[{x0:-1.75,x1:1.75,z0:1.5,z1:2.9},{x0:-1.05,x1:1.05,z0:-.45,z1:.75},{x0:-1.6,x1:1.6,z0:-3.3,z1:-2.4}];
function clear(x,z){return Math.abs(x)<4.15&&Math.abs(z)<3.15&&!obstacles.some(o=>x>o.x0&&x<o.x1&&z>o.z0&&z<o.z1)}
// Rigged character assets; no placeholder geometry.
async function actor(name,x,z,height){
 const root=new B.TransformNode(name,scene);root.position=V(x,0,z);
 const result=await B.SceneLoader.ImportMeshAsync("", "./assets/", name.toLowerCase()+".glb",scene);
 const imported=result.meshes[0];imported.parent=root;
 for(const m of result.meshes){m.isPickable=false; if(m.getTotalVertices()>0)shadows.addShadowCaster(m);}
 const bounds=imported.getHierarchyBoundingVectors();const size=bounds.max.y-bounds.min.y;
 if(!Number.isFinite(size)||size<=0||!result.skeletons.length)throw Error(name+" has no valid rig");
 const scale=height/size;imported.scaling.scaleInPlace(scale);imported.position.y-=bounds.min.y*scale;
 return {root,skeleton:result.skeletons[0],animations:result.animationGroups};
}
for(const id of ['sit','outfit','dance']){const b=document.querySelector('#'+id);if(b){b.disabled=true;b.title='Requires compatible animation or wardrobe assets';}}
engine.runRenderLoop(()=>scene.render());window.addEventListener('resize',()=>engine.resize());
status.textContent='Loading rigged Sofia and Ismail…';
try{
 const [player,partner]=await Promise.all([actor('Sofia',-2,-.8,1.65),actor('Ismail',2,-.8,1.8)]);
 status.textContent='Both rigged avatars loaded • orbit to inspect • animation library pending';
}catch(e){console.error(e);status.textContent='Avatar loading failed: '+e.message;}
