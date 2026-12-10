import * as B from 'https://cdn.jsdelivr.net/npm/@babylonjs/core@7.54.3/+esm';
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
function actor(name,x,z,skinColor,shirtColor,hairColor){const root=new B.TransformNode(name,scene);root.position=V(x,0,z);const skin=mat(name+' skin',skinColor),shirt=mat(name+' shirt',shirtColor),pants=mat(name+' pants','#333947'),hair=mat(name+' hair',hairColor);
function joint(n,p,x,y,z){const j=new B.TransformNode(name+n,scene);j.parent=p;j.position=V(x,y,z);return j}
function ell(n,p,x,y,z,sx,sy,sz,m){const a=B.MeshBuilder.CreateSphere(name+n,{diameter:1,segments:12},scene);a.parent=p;a.position=V(x,y,z);a.scaling=V(sx,sy,sz);a.material=m;a.isPickable=false;shadows.addShadowCaster(a);return a}
const hip=joint('hip',root,0,.92,0), torso=joint('spine',hip,0,.12,0);ell('body',torso,0,.27,0,.43,.62,.28,shirt);ell('head',torso,0,.75,0,.29,.37,.29,skin);ell('hair',torso,0,.84,-.025,.32,.25,.32,hair);
const limbs=[];for(const side of [-1,1]){const shoulder=joint('shoulder'+side,torso,side*.25,.47,0), elbow=joint('elbow'+side,shoulder,0,-.27,0);ell('upper arm',shoulder,0,-.135,0,.13,.30,.13,shirt);ell('forearm',elbow,0,-.13,0,.105,.29,.105,skin);const thigh=joint('thigh'+side,hip,side*.12,0,0),knee=joint('knee'+side,thigh,0,-.43,0);ell('thigh mesh',thigh,0,-.215,0,.18,.47,.18,pants);ell('shin',knee,0,-.20,0,.15,.43,.15,pants);ell('shoe',knee,0,-.41,.05,.16,.13,.27,hair);limbs.push({shoulder,elbow,thigh,knee})}
return {root,hip,torso,limbs,shirt,mode:'idle',target:null}}
const player=actor('Sofia',-2,-.8,'#C28D70','#8E344D','#30221F'),partner=actor('Ismail',2,-.8,'#B78361','#304E65','#29211D');
function pose(a,t,dt){const sitting=a.mode==='sit',walking=a.mode==='walk',dance=a.mode==='dance';const blend=1-Math.exp(-dt*12);const lerp=(o,k,v)=>o[k]+=(v-o[k])*blend;a.hip.position.y+=( (sitting?.79:.92)-a.hip.position.y)*blend;for(let i=0;i<2;i++){const l=a.limbs[i],wave=Math.sin(t*8+i*Math.PI);lerp(l.thigh.rotation,'x',sitting?-Math.PI/2:walking?wave*.55:dance?wave*.13:0);lerp(l.knee.rotation,'x',sitting?Math.PI/2:walking?Math.max(0,-wave)*.8:0);lerp(l.shoulder.rotation,'x',walking?-wave*.45:dance?-.7:sitting?-.3:0);lerp(l.shoulder.rotation,'z',dance?(i?1:-1)*(.7+.25*wave):0);lerp(l.elbow.rotation,'x',dance?-1:sitting?-.6:0)}lerp(a.torso.rotation,'z',dance?Math.sin(t*5)*.12:0)}
function move(a,x,z){if(!clear(x,z))return false;a.target=V(x,0,z);a.mode='walk';return true}
scene.onPointerObservable.add(e=>{if(e.type!==B.PointerEventTypes.POINTERPICK)return;const hit=e.pickInfo;if(hit?.pickedMesh===floor&&hit.pickedPoint)move(player,hit.pickedPoint.x,hit.pickedPoint.z)});
document.querySelector('#sit').onclick=()=>{player.target=null;if(player.mode==='sit'){player.root.position=V(-.7,0,1.2);player.mode='idle'}else{player.root.position=V(-.7,0,2.05);player.root.rotation.y=Math.PI;player.mode='sit'}};
document.querySelector('#outfit').onclick=()=>{player.shirt.diffuseColor=B.Color3.FromHexString(player.shirt.diffuseColor.r>.4?'#315D78':'#8E344D')};
document.querySelector('#dance').onclick=()=>{if(player.mode==='sit')return;player.target=null;player.mode=player.mode==='dance'?'idle':'dance'};
let t=0;engine.runRenderLoop(()=>{const dt=Math.min(engine.getDeltaTime()/1000,.05);t+=dt;for(const a of [player,partner]){if(a.target){const delta=a.target.subtract(a.root.position),dist=delta.length();if(dist<.05){a.target=null;a.mode='idle'}else{const step=delta.scale(Math.min(dist,1.8*dt)/dist),next=a.root.position.add(step);if(clear(next.x,next.z)){a.root.position.copyFrom(next);a.root.rotation.y=Math.atan2(step.x,step.z)}else{a.target=null;a.mode='idle'}}}pose(a,t,dt)}scene.render()});window.addEventListener('resize',()=>engine.resize());status.textContent='Local prototype • tap bare floor to walk • partner is a placeholder';
