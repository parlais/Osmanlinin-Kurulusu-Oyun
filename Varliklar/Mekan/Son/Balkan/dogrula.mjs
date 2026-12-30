// node Varliklar/Mekan/Son/Balkan/dogrula.mjs
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {siteIds,siteNames,siteSizes,createSite,useArchitectureAtlas} from './modeller.mjs';
import {sizes} from './olcek.mjs';

const sheets={
 S01:["komotini-fort","komotini-east","komotini-imaret","cirmen-castle","kyustendil-hisarlaka","kyustendil-george"],
 S02:["samokov-hammer","samokov-ruins","deliorman-oaks","cherven-tower","izladi-pass","pirdop-elenska"],
 S03:["vidin-baba-vida","vidin-sratsimir","vidin-albotin","silistra-citadel","silistra-south","silistra-port"],
 S04:["jajce-fort","jajce-royal","jajce-mary","jajce-bear","jajce-catacombs","jajce-falls"]
};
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
let total=0,peak=0,tests=0;
for(const id of siteIds){
 const rule=sizes[id];
 assert(rule.span>=rule.breadth&&rule.breadth>0&&rule.cap>0,id+' ölçüsü');
 assert.equal(!!rule.basis,!!rule.url,id);
 if(rule.url)assert(/^https?:$/.test(new URL(rule.url).protocol)&&rule.basis.length>24);
 assert(rule.note.length>20);
 const plain=createSite(T,id);
 useArchitectureAtlas(texture);
 const root=createSite(T,id);
 useArchitectureAtlas(null);
 root.updateMatrixWorld(true);
 assert.equal(root.name,id);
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
 const before=tests;
 const high=(x,z)=>ray(x,26,z,0,-1,0)?.y;
 const front=(x,y)=>ray(x,y,26,0,0,-1)?.z;
 // Paftanın siluetini ve tam açıklıkları farklı doğrultulardan sınar.
 if(['komotini-east','silistra-south','jajce-royal'].includes(id)){
  for(const x of [-.865,0,.865])for(const y of [.63,1.209,2.06]){
   assert.equal(front(x,y),undefined,id+' kapatılmış geçit');
   assert.equal(ray(x,y,-23,0,0,1),undefined,id+' arka yüz')
  }
  assert(front(0,5.11)!=null,id+' üst kemer');
  for(let s of [-1,1])assert(front(2.76*s,1.24)!=null,id+' yan ayak')
 }
 if(id==='komotini-fort'){
  assert(high(0,0)<.58&&high(7.21,7.21)>5.87,'Avlu ve köşe kulesi');
  assert(front(0,1.416)<-4&&front(2.6,1.416)>5,'Kapı ve gövde')
 }
 if(id==='komotini-imaret'){
  for(const x of [-1.307,0,1.307])assert(front(x,1.451)<-1.97,'İmaretin açık eyvanı');
  for(const x of [-4.349,4.349])assert(high(0,0)-high(x,0)>2.356&&high(x,0)>5,'Üç kubbe')
 }
 if(id==='cirmen-castle')assert(front(0,2.589)<-3&&front(2.164,2.58)>5,'Çirmen kapı geçişi');
 if(id==='kyustendil-hisarlaka')assert(high(0,0)<3&&high(0,-9.08)>4.83&&high(4.384,0)>4.55,'Hisarlık arazi ve burçlar');
 if(id==='kyustendil-george'){
  assert(high(0,0)>8.81&&high(0,-3.984)<4.632,'Kare içinde haç');
  for(const x of [-2.445,2.445])assert(high(x,-3.973)>2.422,'Küçük yan apsis')
 }
 if(id==='samokov-hammer'){
  assert(front(-1.227,1.157)<-2,'Açık atölye');
  assert(high(-2.334,0)>7&&high(2.013,-3.98)>4.2,'Ocak bacası ve çark oluğu');
  assert(high(3.45,1.019)<.411,'Açık su kanalı')
 }
 if(id==='samokov-ruins')assert(high(0,-3.944)>1.44&&high(0,1)<1,'Kale ve aşağı bazilika');
 if(id==='deliorman-oaks'){
  assert(high(0,0)<.511,'Patika boşluğu');
  for(const s of [-1,1])assert(high(3.013*s,0)>3.845,'Yaprak örtüsü')
 }
 if(id==='cherven-tower')assert(high(0,0)>7.641&&high(3.77,0)<4.226&&front(2.473,1.396)>1.64,'Gövde ve merdiven');
 if(id==='izladi-pass'){
  for(const x of [-4.68,4.68])assert(high(x,0)>high(0,0)+1.542,'Vadi kesiti');
  assert(high(0,-4.32)>high(0,4.329),'Geçit eğimi')
 }
 if(id==='pirdop-elenska')assert(front(0,1.375)<2.48&&front(1.55,1.375)>6&&high(0,-2.072)>7.644,'Avlu kapısı ve kubbe');
 if(id==='vidin-baba-vida')assert(front(0,1.321)<-1.173&&high(0,-3.61)>7.645&&high(-8.24,0)<.333,'İki kapı, konut ve hendek');
 if(id==='vidin-sratsimir')assert(high(0,0)>9.94&&front(3.65,1.381)<.54,'Yüksek kare kule ve alçak kanat');
 if(id==='vidin-albotin'){
  for(const y of [1.43,4.379])assert(front(-1.23,y)+.401<front(0,y),'İki katlı oyuk');
  assert(high(0,1.56)>3,'Teras')
 }
 if(id==='silistra-citadel')assert(front(0,1.397)<-3.877&&high(0,0)<.34&&high(0,6.45)>3.319,'İç kale ve geçit');
 if(id==='silistra-port')assert(high(0,-2.87)>5.433&&front(2.968,1.4)>1.73&&high(0,3.8)<.49,'Kıyı duvarı ve iskele önü');
 if(id==='jajce-fort')assert(s.y-high(0,0)>3.11&&high(0,0)>2.43&&high(0,9)<2.23,'Kale terası');
 if(id==='jajce-mary')assert(high(-2.14,-3.986)>12.3&&high(0,0)<8.251&&front(.01,4.537)>5.94,'Çan kulesi, nef ve gül pencere');
 if(id==='jajce-bear')assert(high(0,0)<.279&&high(-2.316,0)>5.641&&high(2.359,0)>5.641,'Açık kule içi');
 if(id==='jajce-catacombs')assert(front(0,1.481)<0&&front(0,4.501)<0&&front(.516,3.62)>1.772,'Açık iki katlı kesit');
 if(id==='jajce-falls')assert(high(0,-3.366)>4.768&&high(0,3.761)<.457&&front(0,1.382)>.612,'Şelale basamağı ve alt havuz');
 assert(tests>before,id+' kesit testi eksik');
 for(const g of [root,plain])for(const m of g.children){m.geometry.dispose();m.material.dispose()}
}
texture.dispose();
console.log('Balkanlar · 4 pafta · 24 model · '+total+' üçgen · en çok '+peak+' · '+tests+' ışın kontrolü');
