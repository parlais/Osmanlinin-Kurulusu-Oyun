// Çevrimdışı model, dönem, ölçü ve yerleştirme denetimleri.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {siteIds,siteNames,siteSizes,createSite,useArchitectureAtlas} from './modeller.mjs';
import {sizes} from './olcek.mjs';
import {chart,traces,inWater} from '../../Tarih/takvim.mjs';
import {resolve,localGround} from '../../Tarih/Maket/konum.mjs';

const read=file=>readFile(new URL(file,import.meta.url));
const data=async file=>JSON.parse(await read(file));
const prompts=await data('istemler.json');
assert.deepEqual(Object.keys(prompts),['G01','G02','G03']);
for(const [id,description] of Object.entries(prompts)){
 const file=await read('Referanslar/'+id+'.png');
 assert.ok(description.length>500,id);
 assert.equal(file.subarray(0,8).toString('hex'),'89504e470d0a1a0a',id);
 assert.deepEqual([file.readUInt32BE(16),file.readUInt32BE(20)],[1536,1024],id);
 assert.equal(file.subarray(-8,-4).toString(),'IEND',id)
}
assert.equal(siteIds.length,18);
assert.equal(new Set(siteIds).size,18);
assert.throws(()=>createSite(T,'bilinmeyen'),RangeError);
for(const set of [siteNames,siteSizes,sizes])assert.deepEqual(new Set(Object.keys(set)),new Set(siteIds));
const atlas=new T.Texture(),metrics=new Map();
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
const ray=new T.Raycaster();
let total=0,largest=0,rays=0,draws=0,bindings=0;
function checkProfile(id,root){
 root.updateMatrixWorld(true);
 const hit=(from,dir)=>{
  rays++;
  ray.set(a.set(...from),b.set(...dir));
  return ray.intersectObject(root,true)[0]?.distance??Infinity
 };
 if(id.endsWith('-gate')){
  for(const x of [-.446,0,.446])for(const y of [.537,1.058,1.655]){
   const d=hit([x,y,12],[0,0,-1]);
   if(id==='bagdat-tilsim-gate'){
    const side=hit([12,y,x],[-1,0,0]);
    for(const t of [d,side])assert.ok(t>12&&t<17,id+' dirsekli geçit');
   }else assert.equal(d,Infinity,id+' kesintisiz yaya geçidi')
  }
 }
 if(id==='bagdat-mercan'){
  let previous=false,arches=0;
  for(let j=0;j<245;j++){
   const z=(j-122)*.045;
   const high=9-hit([.046,9,z],[0,-1,0])>5.6;
   if(high&&!previous)arches++;
   previous=high
  }
  assert.equal(arches,8,'Mercan Hanı örtüsünün enine kemerleri')
 }
 if(id==='bagdat-wharf'){
  for(const z of [-5.1,-3.1,0,4,6])assert.ok(hit([-1.15,1.07,z],[0,-1,0])<.4,'İskele döşemesi');
  assert.ok(hit([3.16,3,4],[0,-1,0])<1.91,'Tekne örtüsü');
  assert.equal(hit([3.16,3,-4],[0,-1,0]),Infinity,'İskele kara tarafı')
 }
 if(id.startsWith('bagdat-kazimiye')){
  for(const x of [-2,2])assert.ok(10-hit([x,10,-2],[0,-1,0])>5.796,id+' iki kubbe')
 }
}
for(const [index,id] of siteIds.entries()){
 const limits=sizes[id];
 assert.ok(limits.span>0&&limits.cap>0&&(!limits.breadth||limits.span>=limits.breadth),id);
 assert.equal(Boolean(limits.url),Boolean(limits.basis),id);
 if(limits.url)assert.equal(new URL(limits.url).protocol,'https:');
 useArchitectureAtlas(atlas);
 const model=createSite(T,id);
 useArchitectureAtlas(null);
 const flat=createSite(T,id);
 assert.equal(model.name,id);
 assert.equal(model.userData.asset,id);
 assert.equal(model.userData.level,1);
 assert.ok(model.children.length>0&&model.children.length<=2,id);
 const bounds=new T.Box3().setFromObject(model);
 const center=bounds.getCenter(a),v=bounds.getSize(b),[w,d]=siteSizes[id];
 assert.ok(Math.abs(center.x)+Math.abs(center.z)+Math.abs(bounds.min.y)<.0001,id+' merkez');
 assert.ok(v.x>0&&v.x<=w+.0001&&v.z>0&&v.z<=d+.0001&&v.y>0,id+' ölçü');
 metrics.set(id,{width:v.x,height:v.y,depth:v.z});
 checkProfile(id,model);
 let triangles=0;
 for(const [j,mesh] of model.children.entries()){
  const geom=mesh.geometry,{position,normal,uv,color}=geom.attributes,idx=geom.index.array;
  assert.equal(mesh.material.map,uv?atlas:null);
  assert.equal(flat.children[j].material.map,null);
  assert.deepEqual(position.array,flat.children[j].geometry.attributes.position.array,id+' sabit yerleşim');
  assert.deepEqual(idx,flat.children[j].geometry.index.array,id+' sabit sıra');
  for(const attr of Object.values(geom.attributes)){
   assert.equal(attr.count,position.count);
   assert.ok(attr.array.every(Number.isFinite),id);
  }
  for(const attr of [color,uv].filter(Boolean))assert.ok(attr.array.every(n=>n>=0&&n<=1),id);
  for(let i=0;i<normal.count;i++)assert.ok(Math.abs(a.fromBufferAttribute(normal,i).length()-1)<.0001,id+' normal');
  assert.equal(idx.length%3,0);
  assert.ok(idx.every(n=>n>=0&&n<position.count));
  for(let t=0;t<idx.length;t+=3){
   a.fromBufferAttribute(position,idx[t]);
   b.fromBufferAttribute(position,idx[t+1]).sub(a);
   c.fromBufferAttribute(position,idx[t+2]).sub(a);
   assert.ok(b.cross(c).lengthSq()>1e-17,id+' sıfır alanlı üçgen')
  }
  triangles+=idx.length/3;
  draws++
 }
 assert.ok(triangles>0&&triangles<=15000,id+' üçgen sınırı');
 total+=triangles;largest=Math.max(largest,triangles);
 console.log(['G0'+(Math.floor(index/6)+1),id,triangles,siteNames[id]].join('\t'));
 for(const group of [model,flat])for(const mesh of group.children){
  mesh.geometry.dispose();mesh.material.dispose()
 }
}
atlas.dispose();

const {footprints}=await data('../../Tarih/izler.json');
const bound=new Set();
for(const [id,expected] of Object.entries({bagdat:13,kahire:2,konya:11,ankara:2})){
 const city=await data('../../Tarih/Sehirler/'+id+'.json');
 const linked=city.places.filter(p=>metrics.has(p.model));
 assert.equal(linked.length,expected,id);
 bindings+=linked.length;
 for(const p of linked){
  bound.add(p.model);
  assert.ok(Number.isFinite(p.yaw)&&Math.abs(p.yaw)<=Math.PI,p.name);
  for(const key of p.sources)assert.ok(city.sources.some(s=>s.id===key),p.name+' · '+key)
 }
 for(const {year} of city.epochs){
  const map=traces(chart(city,year),footprints,false);
  const active=map.places.filter(p=>metrics.has(p.model));
  if(id==='bagdat'){
   for(const base of ['azamiye','geylani','kazimiye']){
    const names=active.filter(p=>p.model.startsWith('bagdat-'+base)).map(p=>p.model);
    assert.deepEqual(names,['bagdat-'+base+(year===1534?'-old':'')]);
    const [before,after]=linked.filter(p=>p.model.startsWith('bagdat-'+base));
    assert.deepEqual(before.point,after.point);assert.equal(before.yaw,after.yaw)
   }
   assert.equal(active.some(p=>p.id==='ic-kale'),year>=1534.5)
  }
  for(const p of active){
   const rule=sizes[p.model],plot=resolve(p,map.scale,metrics.get(p.model),rule);
   const wet=(x,z)=>inWater(...localGround(plot,x*plot.width,z*plot.depth),map.seas);
   if(rule.url)assert.equal(plot.method,'source',p.name);
   else assert.equal(plot.method,p.model==='ankara-alaaddin'?'trace':'estimate',p.name);
   if(['bagdat-mercan','ankara-alaaddin','cairo-nasr-gate','cairo-futuh-gate'].includes(p.model))assert.ok(plot.aligned,p.name);
   for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++){
    const water=p.model==='bagdat-wharf'&&v>0;
    assert.equal(wet(u/8,v/8),water,p.name+' · kara-su sınırı')
   }
   if(p.model==='bagdat-wharf'){
    assert.ok(map.roads.some(r=>r.coords.some(([x,z])=>x===p.x&&z===p.z)),'İskele yolu');
    assert.ok(wet(.394,.082)&&wet(.394,.48),'Teknenin iki ucu su üzerinde olmalı')
   }
  }
 }
}
assert.deepEqual(bound,new Set(siteIds));
console.log(siteIds.length+' model, '+bindings+' yer ve dönem bağlantısı, '+rays+' ışın, '+draws+' çizim çağrısı.');
console.log(total+' üçgen, model başına en çok '+largest+'.');
