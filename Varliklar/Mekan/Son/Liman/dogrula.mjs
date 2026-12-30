// node Varliklar/Mekan/Son/Liman/dogrula.mjs
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {siteIds,siteNames,siteSizes,createSite,useArchitectureAtlas} from './modeller.mjs';
import {sizes} from './olcek.mjs';
import {chart,inWater} from '../../../Tarih/takvim.mjs';

const sheets={
 S09:["sinop-slip","sinop-alaeddin","sinop-pervane","ayasuluk-castle","ayasuluk-isa","ayasuluk-harbor"],
 S10:["smyrna-hisar","smyrna-cistern","smyrna-yard","acrocorinth-gate","acrocorinth-tower","acrocorinth-peirene"],
 S11:["methoni-bembo","methoni-seagate","methoni-john","koroni-gate","koroni-mary","koroni-borgo"],
 S12:["chilia-citadel","chilia-watergate","chilia-landing","akkerman-citadel","akkerman-gate","akkerman-middle"]
};
const cities=['sinop','ayasuluk','izmir','gordus','modon','koron','kili','akkirman'];
// Suya doğru ilk kıyı kesişimi, yerel +Z doğrultusunda ve metre cinsinden.
const distances={'ayasuluk-harbor':7.7,'smyrna-yard':24.1,'koroni-borgo':12.2,'chilia-landing':10.2};
for(const [i,id] of cities.entries()){
 const city=JSON.parse(await readFile(new URL('../../../Tarih/Sehirler/'+id+'.json',import.meta.url),'utf8'));
 const map=chart(city,city.epochs[0].year);
 for(const line of [...map.walls,...map.roads]){
  for(let j=1;j<line.coords.length;j++){
   const [x,z]=line.coords[j-1],[a,b]=line.coords[j];
   for(let i=0;i<=100;i++){
    const t=i/100;
    assert(!inWater(x+(a-x)*t,z+(b-z)*t,map.seas),id+' · suyu kesen yol ya da sur · '+line.name)
   }
  }
 }
 for(const model of Object.values(sheets).flat().slice(i*3,i*3+3)){
  const links=city.places.filter(p=>p.model===model);
  assert.equal(links.length,1,model+' bağları');
  const place=links[0];
  assert(place.point.length===2&&place.point.every(Number.isFinite)&&Number.isFinite(place.yaw),model+' koordinatı');
  const mark=map.places.find(p=>p.model===model);
  assert(mark&&!inWater(mark.x,mark.z,map.seas),model+' konum dayanağı karada olmalı');
  if(Object.hasOwn(distances,model)){
   const wet=d=>inWater(mark.x+map.scale*d*Math.sin(mark.yaw),mark.z+map.scale*d*Math.cos(mark.yaw),map.seas);
   const m=distances[model];
   for(let j=0;j<=m-.5;j+=.2)assert(!wet(j),model+' kara yönü');
   assert(wet(m+.5),model+' deniz yönü')
  }
  assert(place.sources.length>=2&&place.sources.every(s=>city.sources.some(x=>x.id===s)),model+' yer dayanağı');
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
 if(['acrocorinth-gate','methoni-seagate','koroni-gate','akkerman-gate','chilia-watergate'].includes(id)){
  const x=id==='chilia-watergate'?-1.81:0;
  for(let a of [-.214,0,.214])for(let y of [1.284,1.787,2.366])
   assert.equal(front(x+a,y),undefined,id+' açık geçit');
  assert(front(x,5.44)!==undefined,id+' kemer üstü')
 }
 if(id==='sinop-slip'){
  assert(high(0,0)<1.45&&front(0,4.1)>6,'Açık gövde ve yükselen baş bodoslama');
  assert(high(-4.59,-4.26)>.64&&high(4.6,4.22)>.64,'İki yanda istif')
 }
 if(id==='sinop-alaeddin'){
  assert(high(0,2.091)<.33,'Açık avlu');
  for(const x of [-5.79,-2.895,0,2.895,5.79])assert(high(x,-4.911)>4.668,'Beş kubbe');
  assert(high(-5.83,5.556)>2.9,'Avludaki türbe')
 }
 if(id==='sinop-pervane'){
  assert(high(0,0)>.77&&high(0,2.173)<.38,'Avlu ve şadırvan');
  for(let x of [-4.21,4.21])assert(high(x,0)>3.1,'İki hücre sırası')
 }
 if(id==='ayasuluk-castle'){
  assert(high(-1.588,-1.527)>4.73&&high(2.92,1.528)>2.5,'Mescit ile sarnıç');
  assert(high(0,4.28)<2,'İç kale alanı')
 }
 if(id==='ayasuluk-isa'){
  assert(high(0,-3.511)>6.784&&high(0,-6.738)>6.784,'Harimde iki kubbe');
  assert(high(0,1.629)<.393&&high(0,4.43)>.62,'Avlu ve çeşme');
  assert(high(-5.9,0)>7.4&&high(5.9,0)>7.4,'Yan minareler')
 }
 if(id==='ayasuluk-harbor'){
  assert(high(0,-4.87)>5.3&&high(0,7.22)>1.55,'Ambar ile kazıklı iskele');
  assert(front(3.443,.763)>4.614,'İskele yanındaki tekne')
 }
 if(id==='smyrna-hisar'){
  assert(high(0,0)<.423,'Kale avlusu');
  for(let x of [-4.722,4.722])assert(high(x,-4.41)>5.162,'Arka kuleler');
  assert(high(0,3.732)>4.92&&high(5.331,-1.344)<.7,'Üçüncü kule ve hendek')
 }
 if(id==='smyrna-cistern'){
  for(let x of [-2.913,-.97,.974,2.918])for(let row=-2;row<=2;row++){
   const z=row*2.498-.028,edge=ray(x+.682,1.38,z,-1,0,0,.9);
   assert(Math.abs(edge?.x-x-.197)<.015,'4 × 5 taşıyıcı ayak');
   assert.equal(ray(x+.632,1.54,z,0,0,1,.94),undefined,'Ayaklar arası boşluk');
   assert(high(x+.884,z+.986)>4.54,'Tonoz')
  }
 }
 if(id==='smyrna-yard'){
  assert(high(-4.61,0)>3.5&&high(0,-6.74)>5,'Revaklı depo ve sundurma');
  assert(high(0,7.791)<.4&&high(0,0)>2.7,'Kızak ve güverte')
 }
 if(id==='acrocorinth-tower')assert(high(-1.581,-.852)>8.5&&high(3.109,-.4)<2,'Tepe kulesi ve çevresi');
 if(id==='acrocorinth-peirene'){
  // Zemine oturtmadan sonra görünen basamakların taban ve yükseklikleri.
  const ks=.9594;
  for(let i=0;i<25;i++){
   const z=-.249+ks*(5.528-(i+.5)*.306),y=ks*(.354+(25-i)*.207);
   assert(Math.abs(ray(.542,y+.071,z,0,-1,0,.22)?.y-y)<.034,'Kuzeye inen basamak '+(i+1));
  }
  assert(high(0,.023)>3.592&&high(0,-3.35)>4,'Alınlık ve beşik tonoz')
 }
 if(id==='methoni-bembo')assert(high(0,0)>3.93&&high(0,0)<4.04,'Açık top platformu');
 if(id==='methoni-john'||id==='koroni-mary'){
  for(let x of [-3.821,3.821])assert(high(0,0)>high(x,0)+1.584,id+' yüksek orta nef');
  assert(high(0,-6.291)>3,id+' apsis');
  if(id==='methoni-john')assert(high(0,6.28)>10.583,'Açık çan gözü');
  else assert(high(0,6.28)<3.75,'Narteks')
 }
 if(id==='koroni-borgo'){
  assert(high(3.223,-.62)>high(-3.27,-.76)+.49,'Yan yana iki farklı ev');
  assert(high(0,4.743)>1&&high(0,4.743)<1.164,'Taş rıhtım')
 }
 if(id==='chilia-citadel'||id==='akkerman-citadel'){
  const kili=id==='chilia-citadel';
  assert(high(0,0)<.215,'Açık avlu');
  for(let x of [-1,1])for(let z of [-1,1])
   assert(high(x*(kili?4.65:5.08),z*(kili?4.23:5.07))>9.39,id+' dört köşe kulesi');
  assert.equal(front(0,1.32)>3.17,kili,'Kili kapalı, Akkirman açık iç kale girişi')
 }
 if(id==='chilia-watergate')assert(high(3.09,0)>10.49&&high(-1.762,3.08)<1,'Büyük yan kule ve taş basamaklar');
 if(id==='chilia-landing'){
  for(let x of [-2.22,0,2.22])assert(high(x,4.11)>.624&&high(x,5.55)>.624,'İskeleye paralel teknenin iki bordası');
  assert(high(0,-.39)>5.74&&high(0,2.414)<1.6,'Sundurma ve tahta döşeme')
 }
 if(id==='akkerman-gate'){
  for(let z of [1.792,3,4.76])assert(high(0,z)>.208&&high(0,z)<.318,'İndirilmiş köprü')
 }
 if(id==='akkerman-middle')assert(front(0,1.347)>1.907&&high(0,0)>6.581,'Kapalı çift kanat ve kule');
 for(const g of [root,plain])for(const m of g.children){m.geometry.dispose();m.material.dispose()}
}
texture.dispose();
console.log('Son/Liman · 8 kent · 4 pafta · '+siteIds.length+' model · '+total+
 ' üçgen · en çok '+peak+' · '+tests+' ışın kontrolü');
