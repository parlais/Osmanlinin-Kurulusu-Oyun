// node Varliklar/Mekan/Yeni/Balkan/dogrula.mjs
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {siteIds,siteNames,siteSizes,createSite,useArchitectureAtlas} from './modeller.mjs';
import {sizes} from './olcek.mjs';

const sheets={
 Y05:['nikopol-castle','turnu-tower','nikopol-peter','kosova-gracanica','varna-castle','varna-galata'],
 Y06:['nikopol-stakes','kosova-wagon','varna-tabur','varna-mound','mohac-church','balkan-reeds']
};
for(const code of Object.keys(sheets)){
 const image=await readFile(new URL('../Referanslar/'+code+'.png',import.meta.url));
 assert.equal(image.readUInt32BE(0),0x89504e47);
 assert.deepEqual([image.readUInt32BE(16),image.readUInt32BE(20)],[1536,1024],code)
}
assert.deepEqual(siteIds,Object.values(sheets).flat());
for(const table of [siteNames,siteSizes,sizes])assert.deepEqual(Object.keys(table),siteIds);
assert.equal(new Set(Object.values(siteNames)).size,12);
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
 const high=(x,z)=>ray(x,26,z,0,-1,0)?.y;
 const front=(x,y)=>ray(x,y,26,0,0,-1)?.z;
 if(id.endsWith('castle')){
  const [x,z,y]=id==='varna-castle'?[-4.35,7.553,.115]:[.942,5.514,3.45];
  for(let u of [-.236,0,.236])for(let v of [.279,.733,1.151])
   assert.equal(ray(x+u,y+v,z+1.72,0,0,-1,2.406),undefined,id+' geçit açıklığı');
  assert(ray(x,y+1.919,z+1.72,0,0,-1,2.406),id+' kapı üstü')
 }
 if(id==='turnu-tower'){
  assert(high(0,0)>8.3&&high(0,0)<8.56,'Düz ahşap döşeme');
  assert(high(0,4.021)>9.4,'Üst siper');
  for(const x of [-5.832,5.832])assert(high(x,0)<.21,'Açık hendek');
  assert(high(0,5.831)>1.5,'Ahşap geçiş')
 }
 if(id==='nikopol-peter'||id==='kosova-gracanica'){
  assert(front(1.013,1.21)-front(0,1.21)>1.274,'Batı revağının ardındaki kapı');
  if(id==='nikopol-peter'){
   assert(high(0,0)>8.55);
   assert(high(0,-4.138)>4.12,'Tek apsis')
  }else{
   assert(high(0,0)>13.6,'Merkez kubbe');
   for(let x of [-3.021,3.021])for(let z of [-4.034,3.211]){
    const y=high(x,z);
    assert(y>9.6&&y<10.5,'Köşe kubbesi')
   }
  }
 }
 if(id==='varna-galata'){
  assert(high(-7.405,2.229)>2&&high(7.356,-2.16)>2,'Bağlama babaları');
  assert.equal(high(3,2),undefined,'Rıhtımın içi suya açılır');
  assert(high(-.81,.32)<.82,'Tekne sintinesi');
  assert(high(0,-2.21)>1.24,'Taş tabliye')
 }
 if(id==='nikopol-stakes'){
  for(let i=0;i<10;i++){
   const x=8.209*(i/9-.5);
   assert(front(x,1.68)!==undefined,'Kazık gövdesi '+i)
  }
 }
 if(id==='kosova-wagon'){
  const muzzle=z=>ray(-3.1,2.413,z,1,0,0)?.x;
  assert(muzzle(0)-muzzle(.222)>.423,'İçi oyuk namlu');
  for(let x of [-1.311,1.311])assert(front(x,2.66)<.5,'Kalkan yarığı');
  assert(front(1.55,2.66)>1.1,'Kalkan ahşabı')
 }
 if(id==='varna-tabur'){
  assert.equal(high(0,0),undefined,'Ayrı arabalar');
  assert(front(0,1.252)>1.127,'Ara bağlantı zinciri');
  assert(high(1.1,0)<1.26&&high(-1.1,0)<1.26,'İki açık sandık')
 }
 if(id==='varna-mound')for(const x of [-4,4])assert(high(0,0)>high(x,0)+1,'Doğal tümsek');
 if(id==='mohac-church')assert(high(0,0)>8.7&&high(2,0)<6.8&&high(0,-4.844)<6.7,'Dik çatı ve alçak koro');
 if(id==='balkan-reeds'){
  let plumes=0;
  const p=root.children[0].geometry.attributes.position;
  for(let i=0;i<p.count;i++)if(p.getY(i)>2.34)plumes++;
  assert(plumes>60,'Saz başakları')
 }
 for(const g of [root,plain])for(const m of g.children){m.geometry.dispose();m.material.dispose()}
}
texture.dispose();
console.log('Rumeli · 2 pafta · 12 model · '+total+' üçgen · en çok '+peak+' · '+tests+' ışın kontrolü');
