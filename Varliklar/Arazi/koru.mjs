import {abs,cos,floor,max,min,sin,sequence,tau} from './alan.mjs';

// Referansları E05, E12. Ek gruplar aktif 64 × 52 metrelik alanın dışında
// kalır. Mevsime ve iklime göre yoğunluk ve karışım değişir.
const mixtures={
 forest:[24,'pine pine pine oak oak cypress'],
 steppe:[15,'oak oak cypress pine'],
 coast:[22,'pine cypress cypress olive'],
 mediterranean:[19,'olive olive cypress cypress pine'],
 marsh:[20,'oak oak pine cypress'],
 winter:[24,'snow-pine snow-pine snow-pine pine'],
 desert:[7,'palm']
};
const radius={pine:1.78,'snow-pine':1.76,cypress:.89,palm:1.77,oak:2.7,olive:1.95,boulder:1.6,rock:1};

export function grove(T,area,options){
 if(!options.tree)return [];
 const [target,selection]=mixtures[area.biome]||mixtures.forest;
 const rand=sequence(area.seed+668),choices=selection.split(' ');
 const pick=list=>list[floor(rand()*list.length)];
 const cache=new Map(),points=[],batches=new Map();
 function source(id){
  if(cache.has(id))return cache.get(id);
  const prototype=options.tree(id);
  const parts=[];
  let cost=0;
  if(prototype){
   prototype.updateMatrixWorld(true);
   prototype.traverse(m=>{
    if(!m.isMesh)return;
    cost+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;
    parts.push(m);
   });
  }
  const entry={parts,cost,box:prototype?new T.Box3().setFromObject(prototype,true):null};
  cache.set(id,entry);
  return entry;
 }
 const compact=!!options.compact;
 const maxCount=compact?Math.ceil(target/3):target;
 const maxExtra=compact?47500:129500;
 let triangles=0;
 function place(id,x,z,scale,stone){
  const r=radius[id]*scale;
  const outer=max(abs(x)-32,abs(z)-26);
  if(outer<r+.12||outer>18||area.depth(x,z)>-r-.8||area.road(x,z)<r+.32)return false;
  for(const p of points)if((p.x-x)**2+(p.z-z)**2<((p.r+r)*.78)**2)return false;
  for(const p of area.outcrops)if((p.x-x)**2+(p.z-z)**2<(p.r*.7+r*.36)**2)return false;
  const asset=source(id);
  if(!asset.cost||triangles+asset.cost>maxExtra)return false;
  triangles+=asset.cost;
  const ground=area.floor(x,z),y=ground-(stone?.21:.09)*scale;
  const m=new T.Matrix4().makeRotationY(tau*rand());
  m.scale(new T.Vector3(scale,scale*(.91+rand()*.18),scale));
  m.setPosition(x,y,z);
  if(!batches.has(id))batches.set(id,[]);
  batches.get(id).push(m);
  const frame=asset.box.clone().applyMatrix4(m);
  points.push({id,x,z,r,frame});
  area.dark(x,z,r*(stone?1.7:1.35),stone?.25:.32);
  return true;
 }
 // Birbirine denk aralıklı bir kuşak yerine sırt boyunca değişen kümeler.
 // Güneyde boş bir görüş koridoru bırak. Su ve yolun uzantıları korunur.
 const pointsOfInterest=[
  [-21,-31],[-38,8],[37,-13],[17,32],[14,-33],[36,12],[-39,-15],[-19,32],
  [1,-35],[27,-34],[-32,-31],[-35,24],[33,29],[-36,1],[41,-7],[10,-29]
 ];
 function spawn(rocks,limit){
  const start=rocks?floor(rand()*5):0;
  let made=0;
  for(let i=0;i<42&&made<limit;i++){
   const [x,z]=pointsOfInterest[(i+start)%pointsOfInterest.length];
   const centreX=x+rand()*8-4,centreZ=z+rand()*6-3;
   const variety=pick(choices),desired=compact?1:rocks?2:2+floor(rand()*4);
   const height=(z>25?.9:1.11)*(.82+rand()*.43);
   let n=0;
   for(let k=0;k<17&&made<limit&&n<desired;k++){
    const distance=k===0?0:1.2+rand()*(rocks?3.6:7);
    const theta=k*2.4+rand();
    const px=centreX+sin(theta)*distance,pz=centreZ+cos(theta)*distance;
    const id=rocks?rand()>.5?'rock':'boulder':(rand()<.42?pick(choices):variety);
    const scale=(.74+rand()*.51)*height;
    if(place(id,px,pz,scale,rocks)){n++;made++}
   }
  }
 }
 spawn(true,compact?3:8);
 spawn(false,maxCount);
 area.grove=points;
 const out=[];
 for(const [id,matrices] of batches){
  for(const base of source(id).parts){
   const mesh=new T.InstancedMesh(base.geometry,base.material,matrices.length);
   mesh.name='Dış çevre · '+id;
   mesh.castShadow=mesh.receiveShadow=true;
   for(let i=0;i<matrices.length;i++)mesh.setMatrixAt(i,matrices[i].clone().multiply(base.matrixWorld));
   mesh.instanceMatrix.needsUpdate=true;
   mesh.computeBoundingBox();mesh.computeBoundingSphere();
   out.push(mesh);
  }
 }
 return out;
}
