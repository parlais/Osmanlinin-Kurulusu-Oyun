// Bağdat'ın iki imar evresini ve B01 modellerini çevrimdışı denetler.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {chart,inWater,historyFor} from '../../Tarih/takvim.mjs';
import {evidence,shifts} from '../../Tarih/okuma.mjs';
import {siteIds,siteNames,siteSizes,createSite,useArchitectureAtlas} from './modeller.mjs';
const load=path=>readFile(new URL(path,import.meta.url));
const city=JSON.parse(await load('../../Tarih/Sehirler/bagdat.json'));
const image=await load('Referanslar/B01.png');
assert.deepEqual([image.readUInt32BE(16),image.readUInt32BE(20)],[1536,1024]);
assert.equal(image.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
assert.equal(image.subarray(-8,-4).toString(),'IEND');
assert.ok((await load('Referanslar/B01.txt')).length>100);
assert.equal(city.id,'bagdat');
assert.deepEqual(city.epochs.map(e=>e.year),[1534,1534.5]);
assert.equal(new Set(siteIds).size,6);
assert.deepEqual(Object.keys(siteSizes),siteIds);
assert.deepEqual(Object.keys(siteNames),siteIds);
assert.throws(()=>createSite(T,'bilinmeyen-yapi'),RangeError);
const refs=new Set(city.sources.map(s=>s.id)),used=new Set();
assert.equal(refs.size,city.sources.length);
for(const r of city.sources){
 assert.ok(r.title&&r.note&&/^https?:$/.test(new URL(r.url).protocol),r.id);
}
assert.equal(new Set(city.places.map(p=>p.id)).size,city.places.length);
for(const item of [...city.places,...city.roads,...city.rivers,...city.walls,...city.waterNotes,city.method]){
 assert.ok(item.sources.length>=1);
 for(const r of item.sources){
  assert.ok(refs.has(r),r);
  used.add(r);
 }
 if(item!==city.method)assert.ok(['konum','yaklaşık','temsili'].includes(item.accuracy));
 if(item.point){
  assert.ok(item.note&&item.name&&Number.isFinite(item.yaw),item.id);
  if(item.accuracy==='konum')assert.match(item.osm,/^(way|relation)\/\d+$/);
  if(siteIds.includes(item.model))assert.equal(item.name,siteNames[item.model]);
 }
}
assert.deepEqual(used,refs);
const entry=historyFor({bagdat:city},'irakeyn');
assert.equal(entry?.epoch.year,1534,'Irakeyn girişi');
const change=shifts(chart(city,1534.5));
assert.equal(change.changes.length,4);
assert.equal(change.changes.filter(k=>k.was).length,3);
assert.equal(change.before.length,0);
for(const epoch of city.epochs){
 assert.equal(epoch.scene,'irakeyn');
 const map=chart(city,epoch.year);
 const [caption,keys]=evidence(city,epoch.year);
 assert.match(caption,epoch.year===1534?/Matrakçı.*Dicle/:/Kış.*imar/);
 assert.ok(keys.split(' ').includes('minyatur'));
 if(epoch.year===1534.5)assert.ok(keys.split(' ').includes('imar'));
 for(const key of keys.split(' '))assert.ok(refs.has(key),key);
 assert.ok(map.places.some(p=>p.id===epoch.focus));
 assert.equal(new Set(map.places.map(p=>p.point.join(','))).size,map.places.length);
 const modeled=map.places.filter(p=>siteIds.includes(p.model)).map(p=>p.model);
 assert.equal(modeled.length,siteIds.length);
 assert.deepEqual(new Set(modeled),new Set(siteIds));
 for(const p of map.places)assert.equal(inWater(p.x,p.z,map.seas),p.id==='kopru',p.id);
 for(const p of map.names)assert.ok(inWater(p.x,p.z,map.seas),p.name);
 for(const polygon of map.seas){
  const v=polygon.map(([x,y])=>new T.Vector2(x,y));
  assert.equal(T.ShapeUtils.triangulateShape(v,[]).length,v.length-2,'Dicle çokgeni');
 }
 const crossing=map.places.find(p=>p.id==='kopru');
 // Tabliyenin iki ucu kıyıda, ekseni yolun Dicle'yi kesen adımı ile çakışık.
 for(const sign of [-1,1]){
  const half=crossing.symbolSize*.493*sign;
  assert.equal(inWater(crossing.x+half*Math.sin(crossing.yaw),crossing.z+half*Math.cos(crossing.yaw),map.seas),false,'Köprü ucu karaya değmiyor');
 }
 let crossings=0;
 for(const path of [...map.roads,...map.walls,...map.streams]){
  const onBridge=path.coords.some(([x,z])=>x===crossing.x&&z===crossing.z);
  let touches=false;
  for(let i=1;i<path.coords.length;i++){
   const [a,b]=path.coords[i-1],[x,z]=path.coords[i];
   const length=Math.hypot(x-a,z-b)/map.scale;
   assert.ok(length>0&&Number.isFinite(length));
   const steps=Math.ceil(length/2);
   for(let j=0;j<=steps;j++){
    const t=j/steps;
    const u=a+(x-a)*t,v=b+(z-b)*t;
    if(!inWater(u,v,map.seas))continue;
    assert.ok(onBridge,path.name);
    const lateral=(u-crossing.x)*Math.cos(crossing.yaw)-(v-crossing.z)*Math.sin(crossing.yaw);
    assert.ok(Math.abs(lateral)/map.scale<1.5,'Köprü ekseni');
    touches=true;
   }
  }
  if(touches)crossings++;
 }
 assert.equal(crossings,1);
 const after=epoch.year!==1534;
 assert.equal(map.places.some(p=>p.id==='ic-kale'),after);
 for(const id of ['geylani','azamiye','kazimiye']){
  assert.equal(map.places.some(p=>p.id===id),after);
  assert.equal(map.places.some(p=>p.id===id+'-ilk'),!after);
 }
 console.log(epoch.label+' • '+map.places.length+' nokta, '+map.roads.length+' yol, '+map.walls.length+' duvar, '+map.streams.length+' hendek');
}

const mat=new T.Texture();
const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),epsilon=.0001;
const ray=new T.Raycaster(),dir=new T.Vector3(),point=new T.Vector3();
let tests=0,bytes=0,triangles=0,max=0,drawCalls=0;
function openings(id,model,size){
 model.updateMatrixWorld(true);
 const hit=(a,d)=>{
  tests++;
  ray.set(point.set(...a),dir.set(...d));
  return ray.intersectObject(model,true)[0]?.distance??Infinity;
 };
 if(id==='bagdat-wastani'){
  // Geçit burcun ortasında 90° döner. İki açıklık da merkezde birleşir.
  const x=3.462-size.x*.5,z=3.462-size.z*.5;
  for(const delta of [-.48,0,.48])for(const y of [1.57,2.14,2.79]){
   const front=hit([x+delta,y,7],[0,0,-1]);
   const side=hit([7,y,z+delta],[-1,0,0]);
   assert.ok(front>7-z&&front<11-z,'Dış köprüden burca giriş');
   assert.ok(side>7-x&&side<11-x,'İç köprüden burca giriş');
  }
 }
 if(id==='bagdat-bridge'){
  // Kayık pruvalarına uzanan bir eksende sekiz ayrı gövde görülmeli.
  let boats=0,prev=false;
  for(let i=0;i<800;i++){
   const next=hit([1.972,4,i*.025-10],[0,-1,0])<4;
   if(next&&!prev)boats++;
   prev=next;
  }
  assert.equal(boats,8,'Pontondaki kayık sayısı');
  for(const x of [-.57,0,.57]){
   assert.equal(hit([x,1.27,-11],[0,0,1]),Infinity,'Tabliye boyunca geçiş');
   for(let i=0;i<83;i++){
    const z=size.z*.992*((i+.5)/83-.5);
    const deck=hit([x,3,z],[0,-1,0]);
    assert.ok(deck>1.93&&deck<2.02,'Kalaslı tabliye');
   }
  }
 }
 if(['bagdat-mustansir','bagdat-palace'].includes(id)){
  for(const x of [-2,0,2])for(const z of [-1,0,1]){
   const height=8-hit([x,8,z],[0,-1,0]);
   assert.ok(height>0&&height<.18,'Üstü açık avlu');
  }
 }
}
for(const id of siteIds){
 const [w,d]=siteSizes[id],sheet='B01';
 useArchitectureAtlas(mat);
 const model=createSite(T,id);
 useArchitectureAtlas(null);
 const flat=createSite(T,id);
 assert.equal(model.name,id);
 assert.equal(model.userData.asset,id);
 assert.equal(model.userData.level,1);
 assert.ok(model.isGroup&&model.children.length>0&&model.children.length<=2,id+' yüzey grubu');
 const bounds=new T.Box3().setFromObject(model);
 const center=bounds.getCenter(new T.Vector3()),dimensions=bounds.getSize(new T.Vector3());
 assert.ok(dimensions.x<=w+epsilon&&dimensions.z<=d+epsilon&&dimensions.y>0,id+' taban sınırı');
 assert.ok(Math.abs(center.x)+Math.abs(center.z)+Math.abs(bounds.min.y)<epsilon,id+' merkez');
 openings(id,model,dimensions);
 let tris=0,ram=0;
 for(const [j,mesh] of model.children.entries()){
  const g=mesh.geometry,a=g.attributes,{position,normal,uv}=a,indices=g.index.array;
  assert.equal(mesh.material.map,uv?mat:null,id+' atlas malzemesi');
  assert.equal(flat.children[j].material.map,null,id+' düz renk');
  assert.deepEqual(position.array,flat.children[j].geometry.attributes.position.array,id+' yeniden üretim');
  assert.deepEqual(indices,flat.children[j].geometry.index.array,id+' üçgen sırası');
  assert.equal(indices.length%3,0,id+' üçgen indeksi');
  assert.ok(indices.every(n=>n>=0&&n<position.count),id+' geçersiz tepe');
  for(const attr of Object.values(a)){
   assert.ok(attr.count===position.count&&attr.array.every(Number.isFinite),id+' öznitelik');
   ram+=attr.array.byteLength;
  }
  if(uv)assert.ok(uv.array.every(n=>n>=0&&n<=1),id+' UV sınırları');
  for(let v=0;v<normal.count;v++)assert.ok(Math.abs(A.fromBufferAttribute(normal,v).length()-1)<epsilon,id+' birim normal');
  for(let t=0;t<indices.length;t+=3){
   A.fromBufferAttribute(position,indices[t]);
   B.fromBufferAttribute(position,indices[t+1]).sub(A);
   C.fromBufferAttribute(position,indices[t+2]).sub(A);
   assert.ok(B.cross(C).lengthSq()>1e-17,id+' sıfır alanlı üçgen');
  }
  tris+=indices.length/3;
  ram+=indices.byteLength;
  drawCalls++;
 }
 assert.ok(tris>0&&tris<=15000,id+' üçgen bütçesi '+tris);
 triangles+=tris;
 max=Math.max(max,tris);
 bytes+=ram;
 const extent=dimensions.toArray().map(n=>n.toFixed(2)).join(' × ');
 console.log([sheet,id,tris,Math.ceil(ram/1024)+' KiB',extent,siteNames[id]].join('\t'));
 for(const root of [model,flat])for(const mesh of root.children){
  mesh.geometry.dispose();
  mesh.material.dispose();
 }
}
mat.dispose();

console.log(siteIds.length+' model, '+refs.size+' kaynak, '+tests+' ışın doğrulandı.');
console.log('Toplam '+triangles+' üçgen, en yüksek '+max+'. '+drawCalls+' çizim çağrısı. Doku hariç '+(bytes/1048576).toFixed(2)+' MiB.');
