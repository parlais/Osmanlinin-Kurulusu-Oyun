// node Varliklar/Mekan/Son/Guney/dogrula.mjs
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {siteIds,siteNames,siteSizes,createSite,useArchitectureAtlas} from './modeller.mjs';
import {sizes} from './olcek.mjs';
import {chart} from '../../../Tarih/takvim.mjs';
const sheets={
 S13:['damascus-umayyad','damascus-citadel','damascus-saladin','damascus-east','damascus-salim','damascus-takiyya'],
 S14:['aleppo-citadel','aleppo-umayyad','aleppo-sabun','aleppo-antakya','aleppo-hammam','aleppo-husrev'],
 S15:['dabik-tell','dabik-guns','dabik-tent','arish-castle','arish-mosque','arish-well']
};
const epochs={sam:[[1516,4],[1518,5],[1559,6]],halep:[[1516,5],[1553,6]],dabik:[[1516,3]],aris:[[1517,2],[1560,3]]};
const available=new Set();
for(const [id,dates] of Object.entries(epochs)){
 const data=JSON.parse(await readFile(new URL('../../../Tarih/Sehirler/'+id+'.json',import.meta.url),'utf8'));
 for(const [year,n] of dates){
  const cut=chart(data,year);
  const active=cut.places.filter(p=>siteIds.includes(p.model));
  assert.equal(active.length,n,id+' · '+year);
  for(const p of active)available.add(p.model);
  assert(active.some(p=>p.id===cut.epoch.focus));
  if(id==='sam'){
   assert.equal(active.some(p=>p.id==='selim'),year>=1518);
   assert.equal(active.some(p=>p.id==='tekke'),year>=1559)
  }
  if(id==='halep')assert.equal(active.some(p=>p.id==='husrev'),year>=1546);
  if(id==='aris')assert.equal(active.some(p=>p.id==='kale'),year>=1560)
 }
}
assert.deepEqual(available,new Set(siteIds));
for(const code of Object.keys(sheets)){
 const image=await readFile(new URL('../Referanslar/'+code+'.png',import.meta.url));
 assert.equal(image.readUInt32BE(0),0x89504e47);
 assert.deepEqual([image.readUInt32BE(16),image.readUInt32BE(20)],[1536,1024],code)
}
assert.deepEqual(siteIds,Object.values(sheets).flat());
for(const table of [siteNames,siteSizes,sizes])assert.deepEqual(Object.keys(table),siteIds);
assert.equal(new Set(Object.values(siteNames)).size,18);
assert.throws(()=>createSite(T,'bilinmeyen'),RangeError);

const texture=new T.Texture(),a=new T.Vector3(),b=a.clone(),c=a.clone();
let total=0,peak=0,tests=0;
for(const id of siteIds){
 const level=1;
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
 const i=siteIds.indexOf(id);
 assert.equal(root.userData.slot,i%6+1);
 assert.equal(root.userData.sheet,'S'+(13+Math.floor(i/6)));
 // Gerçek açıklıklar, gölgeli yüzeylerden ayrı sınanır.
 if(id==='damascus-umayyad'){
  assert(high(0,-3.69)>6);
  for(const x of [-8.53,8.53])assert(high(x,-5.81)>7.6);
  assert(high(0,5.79)>6);
  assert(high(5.54,3.79)>2.8);
  assert(high(-4.01,2.25)<.3)
 }
 if(id==='damascus-east'){
  for(const y of [.82,1.45,1.99]){
   assert(front(0,y)!==undefined);
   assert(front(-4.26,y)!==undefined);
   assert(front(4.26,y)===undefined)
  }
 }
 if(id==='aleppo-citadel'){
  // Dış sınırlara göre model birimlerine dön. Eğimli tabliye
  // yükselirken hem ayağın hem de her gözün altını ayrı ayrı sına.
  const q=20/(12.0685+9.81);
  const z=x=>10-q*(12.0685-x);
  let previous=.2;
  for(let j=0;j<7;j++){
   const center=z(9.56-j),y=q*(.188+j*.28);
   for(const offs of [-.204,0,.204])assert(!ray(-1.54,y,center+offs,1,0,0,3.08),'Köprü gözü '+(j+1));
   assert(ray(-1.54,y,z(10.06-j),1,0,0,3.08),'Köprü ayağı '+(j+1));
   const top=high(0,center);
   assert(top>previous+.126,'Yükselen yol '+j);previous=top
  }
 }
 if(id==='aleppo-umayyad'){
  assert(high(7.34,5.5)>8);
  assert(high(0,-.09)<.29);
  for(const [x,z] of [[-3.71,-.02],[3.82,2.718]])assert(high(x,z)>2.1,'Şadırvan')
 }
 if(id==='aleppo-antakya'){
  for(const x of [-1.294,0,1.294]){
   assert(front(x,5.72)>1.9);
   for(const y of [.659,1.845,3.135])assert(front(x,y)===undefined,'Taşıt geçişi')
  }
 }
 if(id==='aleppo-sabun')assert(high(0,.02)<.4&&high(0,5.561)>6,'Avlu ve taçkapı');
 if(id==='aleppo-husrev'){
  for(let i=-2;i<=2;i++)assert(high(i*2.59,3.425)>4.517,'Beş kubbeli revak');
  assert(high(0,-1.31)>9);
  assert(high(5.92,-3.24)>12)
 }
 if(id==='arish-castle'){
  for(const x of [-7.32,7.32])for(const z of [-4.77,4.77])assert(high(x,z)>4.8);
  for(const x of [-1.72,1.72])assert(high(x,4.93)>4.16);
  assert(high(0,0)<.39);
  for(const x of [-.543,0,.543])assert(!ray(x,1.32,7,0,0,-1,4))
 }
 if(id==='dabik-tent')assert(high(0,0)>6.4);
 if(id==='arish-well')assert(high(-1.336,.844)>2.82);
 for(const g of [plain,root])for(const mesh of g.children){
  mesh.geometry.dispose();mesh.material.dispose()
 }
}
texture.dispose();
console.log(siteIds.length,'model,',available.size,'bağ,',tests,'ışın,',total,'üçgen, en çok',peak);
