// node Varliklar/Mekan/Yeni/Liman/dogrula.mjs
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {siteIds,siteNames,siteSizes,createSite,useArchitectureAtlas} from './modeller.mjs';
import {sizes} from './olcek.mjs';

const sheets={
 Y07:['euripus-church','euripus-bailo','euripus-crossing','euripus-gate','euripus-quay','euripus-pontoon'],
 Y08:['caffa-crisco','caffa-clement','caffa-constantine','caffa-dock','caffa-sarkis','caffa-angels'],
 Y09:['otranto-cathedral','otranto-pietro','otranto-castle','otranto-gate','otranto-quay','otranto-breach'],
 Y10:['preveza-bouka','preveza-battery','preveza-quay','preveza-bastarda','preveza-fusta','preveza-galleon']
};
const cities=['egriboz','kefe','otranto','preveze'];
const levels={'euripus-church':2,'otranto-cathedral':3};
for(const [i,id] of cities.entries()){
 const city=JSON.parse(await readFile(new URL('../../../Tarih/Sehirler/'+id+'.json',import.meta.url),'utf8'));
 const sheet=Object.values(sheets)[i];
 for(const model of sheet){
  const entries=city.places.filter(p=>p.model===model);
  assert.equal(entries.length,levels[model]||1,model+' bağları');
  for(const place of entries)assert(place.point.length===2&&place.point.every(Number.isFinite),model+' koordinatı')
 }
}
for(const code of Object.keys(sheets)){
 const image=await readFile(new URL('../Referanslar/'+code+'.png',import.meta.url));
 assert.equal(image.readUInt32BE(0),0x89504e47);
 assert.deepEqual([image.readUInt32BE(16),image.readUInt32BE(20)],[1536,1024],code)
}
assert.deepEqual(siteIds,Object.values(sheets).flat());
for(const table of [siteNames,siteSizes,sizes])assert.deepEqual(Object.keys(table),siteIds);
assert.equal(new Set(Object.values(siteNames)).size,24);
assert.throws(()=>createSite(T,'bilinmeyen'),RangeError);

const texture=new T.Texture(),a=new T.Vector3(),b=a.clone(),c=a.clone();
let total=0,peak=0,tests=0,variations=0;
for(const id of siteIds)for(let level=1;level<=(levels[id]||1);level++){
 variations++;
 const rule=sizes[id];
 assert(rule.span>=rule.breadth&&rule.breadth>0&&rule.cap>0,id+' ölçüsü');
 assert.equal(!!rule.basis,!!rule.url,id);
 if(rule.url)assert(/^https?:$/.test(new URL(rule.url).protocol)&&rule.basis.length>24);
 assert(rule.note.length>20);
 const plain=createSite(T,id,level);
 useArchitectureAtlas(texture);
 const root=createSite(T,id,level);
 useArchitectureAtlas(null);
 root.updateMatrixWorld(true);
 assert.equal(root.name,id);
 assert.equal(root.userData.level,level);
 assert.equal(root.children.length,2);
 const bounds=new T.Box3().setFromObject(root),center=bounds.getCenter(a.clone()),s=bounds.getSize(a.clone());
 const [w,d]=siteSizes[id];
 assert(s.x>.6*w&&s.x<=w+.001&&s.z>.6*d&&s.z<=d+.001&&s.y>1,id+' sınırları');
 assert(Math.hypot(center.x,center.z,bounds.min.y)<1e-5,id+' yerel kökeni');
 let tris=0;
 for(const [j,m] of root.children.entries()){
  const {attributes,index}=m.geometry,{position,normal,color,uv}=attributes;
  assert.equal(m.material.map,uv?texture:null);
  assert.deepEqual(position.array,plain.children[j].geometry.attributes.position.array);
  assert.deepEqual(index.array,plain.children[j].geometry.index.array);
  for(const attr of Object.values(attributes)){
   assert.equal(attr.count,position.count);
   assert(attr.array.every(Number.isFinite),id+' sayısal öznitelik')
  }
  for(const attr of [uv,color].filter(Boolean))assert(attr.array.every(t=>0<=t&&t<=1),id+' renk veya doku aralığı');
  assert(index.array.every(i=>i>=0&&i<position.count),id+' indis');
  for(let i=0;i<normal.count;i++)assert(Math.abs(a.fromBufferAttribute(normal,i).length()-1)<1e-4,id+' birim normal');
  const seen=new Set();
  for(let i=0;i<index.count;i+=3){
   a.fromBufferAttribute(position,index.getX(i));
   b.fromBufferAttribute(position,index.getX(i+1));
   c.fromBufferAttribute(position,index.getX(i+2));
   const key=[a.toArray(),b.toArray(),c.toArray()].sort().join('/');
   assert(!seen.has(key),id+' yinelenen üçgen '+i/3);
   seen.add(key);
   assert(b.sub(a).cross(c.sub(a)).lengthSq()>1e-17,id+' çökük üçgen '+i/3)
  }
  tris+=index.count/3;
 }
 assert(tris>1000&&tris<=15000,id+' üçgen sayısı '+tris);
 total+=tris;peak=Math.max(tris,peak);
 function ray(x,y,z,dx,dy,dz,far=50){
  tests++;
  return new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dx,dy,dz),0,far).intersectObject(root,true)[0]?.point
 }
 const high=(x,z)=>ray(x,26,z,0,-1,0)?.y;
 const front=(x,y)=>ray(x,y,26,0,0,-1)?.z;
 if(['euripus-gate','caffa-dock','otranto-gate'].includes(id)){
  const h=id==='otranto-gate'?1.335:.164;
  for(let x of [-.369,0,.369])for(let y of [.169,.728,1.429])
   assert.equal(front(x,h+y),undefined,id+' açık geçit');
  assert(front(0,h+4.545)!==undefined,id+' kemer üstü')
 }
 if(id==='euripus-church'||id==='otranto-cathedral'){
  const w=id==='euripus-church'?3.118:3.726;
  assert(high(0,0)>high(w,0)+2,'Yüksek orta nef');
  assert(high(0,-s.z*.457)<5,'Arkadaki apsis');
  if(id==='euripus-church')assert.equal(s.y>10.7,level===1,'Küçük çan cephesi');
  else {
   assert.equal(s.y<8,level===2,'Garnizon görünümü');
   assert.equal(front(0,4.1)>8.55,level===3,'Onarım iskelesi')
  }
 }
 if(id==='euripus-bailo'){
  assert.equal(high(0,2),undefined,'L kanadının ortasındaki açık alan');
  assert(high(3.71,2.32)>7.3&&high(-3.56,-1.538)>7.4,'İki kiremitli çatı')
 }
 if(id==='euripus-crossing'){
  for(let x of [-7.636,-4.668,-1.716])assert.equal(front(x,.851),undefined,'Taş kemer açıklığı');
  assert(high(.978,0)>7.78,'Boğaz kulesi');
  assert(high(6.194,0)>3.193,'Kalkmış köprü');
  assert.equal(high(7.974,0),undefined,'Açık su kanalı')
 }
 if(id==='euripus-pontoon'){
  for(let i=0;i<20;i++){
   const x=(i-9.5)*.866*.995;
   assert(high(x,.078)>1.212,id+' tabliye');
   assert(high(x,1.694)>.645&&high(x,-1.7)>.645,id+' kayık')
  }
 }
 if(id==='caffa-crisco'){
  assert(high(0,0)>10.6,'Çan örtüsü');
  assert(front(.62,1)<-1.5,'Ahşap döşeme altı açık')
 }
 if(id==='caffa-clement')assert(front(.942,1.07)>2.751&&front(.942,7.382)>3,'Üç kat ve kitabe');
 if(id==='caffa-constantine')assert(high(0,0)>10&&high(0,0)<11,'Kule üstü seyirdim yolu');
 if(id==='caffa-sarkis')assert(high(0,0)>6.72&&high(0,-4.997)<4,'Beşik çatı ve apsis');
 if(id==='caffa-angels')assert(high(-2.959,2.92)>8.034&&high(0,-1.531)>9.81,'Çanlık ve sekizgen kasnak');
 if(id==='otranto-pietro')assert(high(0,0)>8.1&&high(0,2.576)<6.1,'Haç planlı kollar');
 if(id==='otranto-castle')assert(high(0,0)<.78&&high(0,-2.54)>5,'Kale avlusu ve iç yapı');
 if(id==='otranto-breach')assert(high(5.21,0)>4.71&&high(-5.21,0)>4.71&&high(0,0)===undefined,'Duvar gediği');
 if(id==='preveza-bouka'){
  assert(high(0,0)<.18,'Avlu');
  for(let x of [-6.683,6.683])for(let z of [-5.282,5.282])assert(high(x,z)>4.426,'Dört köşe kulesi')
 }
 if(id==='preveza-battery'){
  assert(high(0,0)<.471,'Mevzi ortası açık');
  for(let x of [-2.326,2.326])assert(high(x,1.702)>1.32,'İki top')
 }
 if(id.endsWith('quay')){
  if(id==='otranto-quay')assert(high(0,-3.83)>5.431&&high(0,1.913)<1.8,'Depo kara tarafında');
  else {
   assert(high(0,-3.218)>2.19,'Ahşap tabliye');
   assert.equal(ray(.847,.521,0,0,-1,0),undefined,'Ayaklar altında boşluk');
   assert(high(-.61,2.861)>2.15,'Vinç su tarafında')
  }
 }
 const draft={
  'euripus-crossing':[1.1,.376],'euripus-pontoon':[.55,.275],
  'preveza-bastarda':[1.6,.647],'preveza-fusta':[.85,.469],'preveza-galleon':[3.4,1.293]
 }[id];
 if(draft){
  const k=Math.min(rule.span/Math.max(s.x,s.z),rule.cap/s.y);
  assert(Math.abs(draft[0]/k-draft[1])<.002,id+' su hattı');
  if(id.startsWith('preveza')){
   const edge=ray(12,draft[1],0,-1,0,0);
   assert(edge?.x>.54&&edge?.x<2.37,'Su kesiminde tekne enine kesiti');
   assert(high(0,0)>s.y*.713,'Direk ve donanım');
   if(id==='preveza-bastarda')assert(high(0,-s.z*.457)>3.667,'Kıç köşkü');
   if(id==='preveza-galleon')assert(high(0,-s.z*.15)>14&&high(0,s.z*.15)>11,'Pruva ve grandi direkleri')
  }
 }
 for(const g of [root,plain])for(const m of g.children){m.geometry.dispose();m.material.dispose()}
}
texture.dispose();
console.log('Liman · 4 pafta · '+siteIds.length+' model · '+variations+' görünüm · '+total+
 ' üçgen · en çok '+peak+' · '+tests+' ışın kontrolü');
