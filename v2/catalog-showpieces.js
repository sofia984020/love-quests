import { roundedFurniture } from './interior-art.js';

function makeMaterials(B, scene) {
  const palette = {};
  for (const [name, color, metallic, roughness] of [
    ['walnut', '#865236', .02,.54], ['edge', '#593523', .03,.53],
    ['inside', '#392117', .02,.76], ['brass', '#c6974c', .68,.29],
    ['black', '#18141d', .07,.62], ['vinyl', '#201b26', .17,.24],
    ['ivory', '#e3e2ea', .08,.38], ['velvet', '#522147', 0,.83],
    ['cream velvet', '#e9d7c0', 0,.86], ['cream piping', '#bb9e7b', 0,.74], ['piping', '#773a65', 0,.76], ['leaf', '#48602c', 0,.61],
    ['lightLeaf', '#789141', 0,.60], ['glass', '#d3bdc7', .02,.24],
    ['violet', '#703c80', .13,.5], ['ochre', '#b38b63', 0,.62],
    ['indigo', '#4b536e', 0,.69], ['rose', '#885a5d', 0,.67]
  ]) {
    const m = new B.PBRMaterial('furnishing ' + name, scene);
    m.albedoColor = B.Color3.FromHexString(color);
    m.metallic = metallic;
    m.roughness = roughness;
    palette[name] = m;
  }
  palette.velvet.sheen.isEnabled = true;
  palette.velvet.sheen.color = B.Color3.FromHexString('#a25688');
  palette.velvet.sheen.roughness = .65;
  palette.velvet.backFaceCulling = false;
  palette['cream velvet'].backFaceCulling = false;
  palette.glass.alpha = .42;
  palette.glass.backFaceCulling = false;
  if (typeof document !== 'undefined') {
    const grain = new B.DynamicTexture('walnut grain', {width:256,height:128}, scene, true);
    const ctx = grain.getContext();
    ctx.fillStyle = '#d3b389';
    ctx.fillRect(0,0,256,128);
    for(let i=0;i<135;i++){
      ctx.beginPath();
      ctx.strokeStyle = i%5 ? 'rgba(96,45,16,.13)' : 'rgba(65,30,12,.23)';
      const y=i*.96;
      ctx.moveTo(0,y);
      ctx.bezierCurveTo(68,y+Math.sin(i)*5,172,y+Math.cos(i*.71)*4,256,y+Math.sin(i*.21)*3);
      ctx.stroke();
    }
    grain.update();
    palette.walnut.albedoTexture = grain;
  }
  return palette;
}

export function createShowpieces(B, scene) {
  const palette = makeMaterials(B, scene);
  return function build(name, root, screenMaterial, { cream = false } = {}) {
    const batches = new Map();
    function add(mesh, key, position, action) {
      mesh.parent = root;
      mesh.position.set(...position);
      const finish = cream && (key === 'velvet' || key === 'piping')
        ? (key === 'velvet' ? 'cream velvet' : 'cream piping') : key;
      mesh.material = palette[finish];
      mesh.isPickable = Boolean(action);
      mesh.metadata = action ? {action} : null;
      const batch = key + ':' + (action ?? 'decor');
      const group = batches.get(batch) ?? [];
      group.push(mesh);
      batches.set(batch, group);
      return mesh;
    }
    function box(key, dimensions, position, action, radius=.025) {
      const maxRadius = Math.min(...dimensions)*.43;
      const solid=roundedFurniture(B,scene,name+' '+key,dimensions,[0,0,0],palette[key],Math.min(radius,maxRadius));
      return add(solid,key,position,action);
    }
    function ball(key, shape, position, action) {
      const mesh=add(B.MeshBuilder.CreateSphere(name+' '+key,{diameter:1,segments:12},scene),key,position,action);
      mesh.scaling.set(...shape);
      return mesh;
    }
    function cylinder(key, diameter, height, position, action, bottom=diameter) {
      return add(B.MeshBuilder.CreateCylinder(name+' '+key,{diameterTop:diameter,diameterBottom:bottom,height,tessellation:20},scene),key,position,action);
    }
    function line(key, points, radius, action) {
      return add(B.MeshBuilder.CreateTube(name+' '+key,{path:points.map(p=>new B.Vector3(...p)),radius,tessellation:6,cap:B.Mesh.CAP_ALL},scene),key,[0,0,0],action);
    }
    function planter(x,y,z) {
      cylinder('brass',.21,.19,[x,y+.095,z],null,.16);
      for(let i=0;i<15;i++){
        const a=i*2.4, r=.11+(i%4)*.036;
        const leaf=ball(i%3?'leaf':'lightLeaf',[.14,.019,.24],[x+Math.cos(a)*r,y+.25+(i%4)*.07,z+Math.sin(a)*r]);
        leaf.rotation.set(.40+i%3*.33,a,.2);
      }
    }
    function cabinet(width, mode) {
      const action = mode;
      const side = width/2;
      box('inside',[width-.11,.52,.39],[0,.42,-.035],action);
      box('walnut',[width,.058,.53],[0,.71,0],action);
      box('walnut',[width,.065,.52],[0,.151,0],action);
      for(const x of [-side+.045,side-.045]){
        box('walnut',[.09,.53,.52],[x,.428,0],action);
        for(const z of [-.17,.17]){
          const foot=cylinder('edge',.085,.15,[x*.92,.075,z],action,.053);
          foot.rotation.z=Math.sign(x)*-.13;
        }
      }
      for(const hand of [-1,1]){
        const x=hand*side*.68;
        box('edge',[width*.292,.48,.045],[x,.425,.251],action);
        box('walnut',[width*.27,.435,.032],[x,.425,.275],action);
        box('brass',[.022,.13,.026],[x-hand*width*.105,.445,.3],action,.009);
        if(mode==='tv')for(let i=0;i<15;i++)
          box('walnut',[.015,.40,.011],[x+(i-7)*width*.015,.421,.295],action,.004);
      }
      if(mode==='tv'){
        box('walnut',[width*.36,.042,.41],[0,.44,.039],action);
        for(let i=0;i<3;i++)box(i===2?'violet':'indigo',[.3-i*.035,.035,.19],[-.09,.473+i*.037,.08],action);
        box('edge',[.44,.13,.23],[.06,.257,.075],action);
        box('brass',[.08,.015,.018],[.06,.281,.2],action);
      }else{
        for(let i=0;i<20;i++){
          const disc=box(['ivory','ochre','violet','indigo','rose'][i%5]||'ivory',
            [.019,.35-(i%4)*.014,.26],[(i-9.5)*.032,.36,.085],action,.003);
          disc.rotation.z=.13+(i%3)*.019;
        }
      }
    }
    if(name==='PlayStation setup'){
      cabinet(2.38,'tv');
      const body=box('black',[1.66,.96,.061],[-.25,1.28,-.025],'tv',.02);
      body.name='catalog television bezel';
      const screen=box('black',[1.57,.865,.018],[-.25,1.28,.013],'tv',.004);
      if(screenMaterial)screen.material=screenMaterial;
      screen.name='catalog television screen';
      for(const x of [-.88,.36])line('black',[[x,.81,-.02],[x+Math.sign(x)*.085,.74,.123]],.02,'tv');
      box('black',[.114,.49,.225],[.846,.985,.008],'play',.03);
      for(const x of [.77,.922]){
        const wing=box('ivory',[.033,.53,.25],[x,.995,.014],'play',.02);
        wing.rotation.z=(x<.8?.06:-.06);
      }
      line('violet',[[.79,1.23,.127],[.894,1.23,.127]],.007,'play');
      for(const x of [.48,.73]){
        box('black',[.159,.033,.092],[x,.764,.22],'play');
        for(const sign of [-1,1]){
          const grip=ball('ivory',[.061,.044,.1],[x+sign*.060,.762,.237],'play');
          grip.rotation.y=sign*.28;
        }
        for(const dx of [-.026,.026])cylinder('black',.021,.014,[x+dx,.786,.22],'play');
      }
      planter(-1.02,.74,.14);
    }else if(name==='Record player'){
      cabinet(1.86,'music');
      box('edge',[.71,.089,.46],[0,.785,.035],'music');
      box('black',[.67,.025,.426],[0,.838,.035],'music');
      cylinder('vinyl',.416,.018,[-.065,.859,.045],'music');
      cylinder('violet',.103,.006,[-.065,.871,.045],'music');
      cylinder('brass',.011,.012,[-.065,.877,.045],'music');
      for(const r of [.14,.177,.193]){
        const ring=B.MeshBuilder.CreateTorus('record groove',{diameter:r*2,thickness:.002,tessellation:42},scene);
        add(ring,'black',[-.065,.869,.045],'music');
      }
      line('brass',[[.25,.875,-.077],[.25,.899,.032],[.165,.88,.096]],.009,'music');
      const lid=box('glass',[.69,.013,.43],[0,1.04,-.128],'music',.004);
      lid.rotation.x=1.25;
      for(const x of [-.604,.604]){
        box('walnut',[.249,.368,.255],[x,.923,0],'music');
        box('black',[.212,.326,.021],[x,.923,.137],'music');
        for(const [y,diameter] of [[.872,.13],[1.016,.062]]){
          cylinder('black',diameter,.025,[x,y,.153],'music').rotation.x=Math.PI/2;
          cylinder('brass',diameter*.63,.024,[x,y,.17],'music').rotation.x=Math.PI/2;
        }
      }
      planter(-.81,.74,.14);
    } else if (name==='Bookshelf') {
      const action='bookshelf';
      box('inside',[.89,1.57,.04],[0,.86,-.176],action);
      for(const x of [-.45,.45]) {
        box('walnut',[.055,1.61,.34],[x,.87,0],action);
        box('edge',[.024,1.56,.023],[x,.856,.182],action);
      }
      for(const y of [.12,.49,.86,1.23,1.64]) {
        box('walnut',[.92,.048,.35],[0,y,0],action);
        box('brass',[.85,.008,.009],[0,y+.015,.18],action);
      }
      for(let row=0;row<4;row++){
        const y=.145+row*.37;
        for(let i=0;i<12;i++){
          if((i+row*2)%7===0)continue;
          const h=.17+((i*7+row*3)%8)*.013;
          const x=-.385+i*.067;
          box(['ivory','ochre','violet','indigo','rose'][i%5],[.051,h,.19],[x,y+h*.5,.052],action,.003);
          box('brass',[.034,.007,.003],[x,y+h*.67,.148],action,.001);
        }
      }
      for(const x of [-.38,.38]) for(const z of [-.117,.117])
        cylinder('edge',.061,.095,[x,.0475,z],action,.046);
    }else if(name==='Velvet accent chair'){
      const action='accentChair';
      ball('velvet',[.83,.19,.76],[0,.38,.018],action);
      ball('velvet',[.74,.125,.66],[0,.487,.035],action);
      const piping=[];
      for(let j=0;j<=48;j++){
        const a=j*Math.PI/24;
        piping.push([Math.sin(a)*.344,.466,.03+Math.cos(a)*.303]);
      }
      line('piping',piping,.005,action);
      for(const x of [-.27,.27])for(const z of [-.22,.22]){
        line('brass',[[x,.35,z],[x*1.27,.028,z*1.28]],.018,action);
        ball('brass',[.047,.019,.046],[x*1.27,.021,z*1.28],action);
      }
      // Two continuous backs. The inner surface carries the modeled tuft depressions.
      const steps=68, rows=25;
      function sample(t,v,inside){
        const top=.72+.29*Math.pow(Math.max(0,Math.cos(t*.65)),.75);
        const row=v*6, column=(t+1.95)*3.6+(Math.floor(row)%2)*.5;
        const dent=inside ? .019*Math.pow(Math.abs(Math.cos(column*Math.PI)*Math.cos(row*Math.PI)),16)*Math.sin(v*Math.PI) : 0;
        const radius=(inside?.365:.422)+.026*Math.sin(v*Math.PI)+dent;
        return [Math.sin(t)*radius,.36+(top-.36)*v,-Math.cos(t)*radius+.014];
      }
      const positions=[], indices=[], uvs=[];
      for(let layer=0;layer<2;layer++){
        for(let j=0;j<=rows;j++)for(let i=0;i<=steps;i++){
          positions.push(...sample(-1.95+3.9*i/steps,j/rows,layer===1));
          uvs.push(i/steps,j/rows);
        }
        const offset=layer*(steps+1)*(rows+1);
        for(let j=0;j<rows;j++)for(let i=0;i<steps;i++){
          const a=offset+j*(steps+1)+i,b=a+steps+1;
          indices.push(...(layer?[a,b,a+1,a+1,b,b+1]:[a,a+1,b,a+1,b+1,b]));
        }
      }
      const normals=[];
      B.VertexData.ComputeNormals(positions,indices,normals);
      const shell=new B.Mesh('tufted barrel chair',scene);
      Object.assign(new B.VertexData(),{positions,indices,normals,uvs}).applyToMesh(shell);
      add(shell,'velvet',[0,0,0],action);
      const rim=[];
      for(let i=0;i<=steps;i++){
        const t=-1.95+3.9*i/steps;
        const a=sample(t,1,true), b=sample(t,1,false);
        rim.push(a.map((value,k)=>(value+b[k])*.5));
      }
      line('velvet',rim,.032,action);
      for(const t of [-1.95,1.95]){
        const edge=[];
        for(let i=0;i<=15;i++){
          const a=sample(t,i/15,true),b=sample(t,i/15,false);
          edge.push(a.map((value,k)=>(value+b[k])*.5));
        }
        line('piping',edge,.029,action);
      }
      for(let row=1;row<6;row++)for(let col=1;col<14;col++){
        const t=(col-(row%2)*.5)/3.6-1.95;
        const p=sample(t,row/6,true);
        p[0]*=.97;p[2]*=.97;
        ball('piping',[.015,.015,.015],p,action);
      }
    }
    // Group static parts by material and action to limit draw calls on mobile.
    for(const group of batches.values()){
      const parts=group.filter(mesh=>mesh.name!=='catalog television screen');
      if(parts.length<2)continue;
      const sample=parts[0];
      const metadata=sample.metadata;
      const materialName=sample.material.name;
      const merged=B.Mesh.MergeMeshes(parts,true,true);
      if(!merged)continue;
      merged.parent=root;
      merged.name=name+' '+materialName;
      merged.metadata=metadata;
      merged.isPickable=Boolean(metadata?.action);
    }
  };
}
