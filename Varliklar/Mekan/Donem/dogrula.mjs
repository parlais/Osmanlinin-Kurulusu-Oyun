// Dönem atlası, ana yapı koleksiyonundan bağımsız sınanır.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {buildingIds,useArchitectureAtlas} from '../modeller.mjs';
import {siteIds,siteNames,siteSizes,createSite} from './modeller.mjs';

assert.equal(siteIds.length,54);
assert.deepEqual(Object.keys(siteNames),siteIds);
assert.deepEqual(Object.keys(siteSizes),siteIds);
assert.equal(new Set(siteIds).size,siteIds.length);
assert.throws(()=>createSite(T,'bilinmeyen'),RangeError);
// Üst kotta kalan köşeleri XZ düzleminde grupla. Yakın komşular aynı
// kubbe veya minareye ait, daha uzaktakiler ayrı düşey öğeler.
function countHighParts(model,cut,cell=.161){
 const points=new Set();
 for(const part of model.children){
  const pos=part.geometry.attributes.position;
  for(let i=0;i<pos.count;i++)if(pos.getY(i)>cut){
   const x=Math.round(pos.getX(i)/cell),z=Math.round(pos.getZ(i)/cell);
   points.add(x+512*z);
  }
 }
 let groups=0;
 while(points.size){
  const stack=[points.values().next().value];
  points.delete(stack[0]);
  groups++;
  while(stack.length){
   const xz=stack.pop();
   for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
    const near=xz+i+512*j;
    if(points.delete(near))stack.push(near);
   }
  }
 }
 return groups;
}
const silhouettes={
 'hippodrome':[[3.9,3]],
 'hagia-fatih':[[9,1]],
 'hagia-kanuni':[[9,2]],
 'fatih-old':[[9.934,2]],
 'yedikule':[[5.218,7,.269]],
 'edirne-old':[[5.79,11],[6.651,2]],
 'three-balconies':[[9.126,4]],
 'bursa-ulucami':[[5.766,21],[6.238,1]],
 'trabzon-sophia':[[8.061,2]],
 'cairo-azhar':[[12.311,3,.094]],
 'cairo-zuweila':[[11.6,2]]
};
// Taş köprülerin yolu Z boyunca uzanır. Önce her açıklıkla ayağı yatay,
// sonra yolun iki yanı ve ortasını sürekli bir geçit olarak düşey sına.
const bridges={
 'amasya-alcak':{half:7.279,base:1.752,rise:0,spans:[-5.16,-1.72,1.72,5.16],piers:[-6.9,-3.44,0,3.44,6.9]},
 'amasya-kunc':{half:8.761,base:2.743,rise:1.314,spans:[-5.898,0,5.898],piers:[-8.32,-3.303,3.303,8.32]},
 'trabzon-1467':{half:6.879,base:3.324,rise:.776,spans:[-4.6,0,4.6],piers:[-6.55,-2.73,2.73,6.55]}
};
function verifyBridge(id,model,{half,base,rise,spans,piers}){
 const hits=(z,y)=>new T.Raycaster(new T.Vector3(7,y,z),new T.Vector3(-1,0,0)).intersectObject(model,true).length;
 for(const z of spans)for(const y of [.69,1.053])assert.equal(hits(z,y),0,id+' kemer açıklığı '+z);
 for(const z of piers)assert.ok(hits(z,.7)>0,id+' ayak '+z);
 for(const x of [-.77,0,.77]){
  let previous=base;
  for(let i=-50;i<=50;i++){
   const z=i*(half-.095)/50;
   const [hit]=new T.Raycaster(new T.Vector3(x,8,z),new T.Vector3(0,-1,0)).intersectObject(model,true);
   const expected=base+rise*Math.cos(z*Math.PI/(2*half))**2;
   assert.ok(hit&&Math.abs(hit.point.y-expected)<.019,id+' yol kotu '+x+' '+z);
   assert.ok(Math.abs(hit.point.y-previous)<.127,id+' yol sürekliliği '+x+' '+z);
   previous=hit.point.y;
  }
 }
}
function verifyOpenings(id,model){
 for(const [cut,expected,cell] of silhouettes[id]??[]){
  assert.equal(countHighParts(model,cut,cell),expected,id+' üst kotta ayrılan öğeler');
 }
 if(id==='trabzon-bridge'){
  for(let i=-24;i<=24;i++){
   const [hit]=new T.Raycaster(new T.Vector3(0,8,i*.262),new T.Vector3(0,-1,0)).intersectObject(model,true);
   assert.ok(hit&&hit.point.y>3.21&&hit.point.y<3.41,id+' tabliye');
  }
  for(let z of [-4.565,0,4.565]){
   const ray=new T.Raycaster(new T.Vector3(7,1,z),new T.Vector3(-1,0,0));
   assert.equal(ray.intersectObject(model,true).length,0,id+' kemer açıklığı');
  }
 }
 if(bridges[id])verifyBridge(id,model,bridges[id]);
 const middle=[-.25,0,.25];
 const gates={topkapi:[0],yedikule:[-1.752,0,1.752],'cairo-zuweila':[0],'konya-aksaray':middle,
  'golden-gate':middle,'konya-ahmedek':middle,'iznik-first':middle};
 const court=id==='konya-ahmedek'||id==='iznik-first';
 for(const x of gates[id]??[])for(let y of [.65,1.43]){
  const ray=new T.Raycaster(new T.Vector3(x,y,12),new T.Vector3(0,0,-1),0,court?11.941:14);
  assert.equal(ray.intersectObject(model,true).length,0,id+' kapı açıklığı');
 }
 if(id==='golden-gate')for(const x of [-2.5,2.5]){
  const ray=new T.Raycaster(new T.Vector3(x,1.136,12),new T.Vector3(0,0,-1));
  assert.ok(ray.intersectObject(model,true).length>0,id+' örülü yan kapı');
 }
}
const materials=new T.Texture();
const epsilon=.0001;
const vec0=new T.Vector3(),vec1=new T.Vector3(),vec2=new T.Vector3();
const sheets=new Set();
let total=0,max=0;
for(const [i,id] of siteIds.entries()){
 const sheet='D'+String(1+Math.floor(i/6)).padStart(2,'0');
 if(!sheets.has(sheet)){
  const file=await readFile(new URL('./Referanslar/'+sheet+'.png',import.meta.url));
  assert.equal(file.readUInt32BE(0),0x89504e47,sheet+' PNG imzası');
  assert.equal(file.readUInt32BE(4),0x0d0a1a0a,sheet+' PNG imzası');
  assert.deepEqual([file.readUInt32BE(16),file.readUInt32BE(20)],[1536,1024],sheet+' boyutu');
  sheets.add(sheet);
 }
 assert.ok(!buildingIds.includes(id),id+' ana yapı kimliği ile çakışıyor');
 assert.equal(typeof siteNames[id],'string',id+' adı');
 assert.ok(siteNames[id].trim().length>0,id+' adı');
 const [w,d]=siteSizes[id];
 assert.ok([w,d].every(a=>Number.isFinite(a)&&a>=6&&a<=20),id+' ölçüsü');
 useArchitectureAtlas(materials);
 const mesh=createSite(T,id);
 useArchitectureAtlas(null);
 const plain=createSite(T,id);
 assert.equal(mesh.name,id);
 assert.equal(mesh.userData.asset,id);
 assert.ok(mesh.isGroup&&mesh.children.length>0&&mesh.children.length<=2,id+' yüzey grubu');
 const box=new T.Box3().setFromObject(mesh),size=box.getSize(new T.Vector3()),mid=box.getCenter(new T.Vector3());
 assert.ok(size.x<=w+epsilon&&size.z<=d+epsilon&&size.y>0,id+' yerleşim zarfı');
 assert.ok(Math.abs(mid.x)+Math.abs(mid.z)<epsilon&&Math.abs(box.min.y)<epsilon,id+' taban merkezi');
 verifyOpenings(id,mesh);
 let tris=0,bytes=0;
 for(const [j,part] of mesh.children.entries()){
  const {geometry:g,material:m}=part;
  const {normal,position,uv}=g.attributes;
  assert.equal(m.map,uv?materials:null,id+' atlas');
  assert.equal(plain.children[j].material.map,null,id+' düz renk');
  assert.deepEqual(position.array,plain.children[j].geometry.attributes.position.array,id+' tekrar üretilebilirlik');
  assert.ok(g.index.array.every(index=>index>=0&&index<position.count),id+' yüz indeksi');
  for(const a of Object.values(g.attributes)){
   assert.ok(a.count===position.count&&a.array.every(Number.isFinite),id+' öznitelik');
   bytes+=a.array.byteLength;
  }
  if(uv)assert.ok(uv.array.every(n=>n>=0&&n<=1),id+' UV alanı');
  for(let j=0;j<normal.count;j++)assert.ok(Math.abs(vec0.fromBufferAttribute(normal,j).length()-1)<epsilon,id+' birim normal');
  for(let j=0;j<g.index.count;j+=3){
   vec0.fromBufferAttribute(position,g.index.array[j]);
   vec1.fromBufferAttribute(position,g.index.array[j+1]).sub(vec0);
   vec2.fromBufferAttribute(position,g.index.array[j+2]).sub(vec0);
   assert.ok(vec1.cross(vec2).lengthSq()>1e-17,id+' sıfır alanlı yüz');
  }
  tris+=g.index.count/3;
  bytes+=g.index.array.byteLength;
 }
 assert.ok(tris>0&&tris<=15000,id+' üçgen sayısı '+tris);
 total+=tris;max=Math.max(max,tris);
 console.log([sheet,id,tris,Math.ceil(bytes/1024)+' KiB',size.toArray().map(x=>x.toFixed(2)).join(' × '),siteNames[id]].join('\t'));
 for(const root of [mesh,plain])for(const p of root.children){p.geometry.dispose();p.material.dispose()}
}
materials.dispose();
console.log(siteIds.length+' ek tarihî model ve '+sheets.size+' pafta doğrulandı. Toplam '+total+' üçgen, en yüksek '+max+'.');
