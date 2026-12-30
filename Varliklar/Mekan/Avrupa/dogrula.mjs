// Yapıların çizimle bağlantısı, doku sınırları, taşıyıcılar, kapı açıklıkları.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {siteIds,siteSizes,siteNames,createSite,useArchitectureAtlas} from './modeller.mjs';
import {sites,monuments} from '../tarih.mjs';

assert.equal(new Set(siteIds).size,12);
assert.throws(()=>createSite(T,'tanimlanmamis'),RangeError);
const texture=new T.Texture();
const atlas=new Set(),v=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
let count=0,total=0,peak=0,rays=0;
for(const id of siteIds){
 const record=monuments.find(r=>r.id===id);
 assert.ok(record&&sites.has(id)&&siteNames[id]);
 assert.equal(record.name,siteNames[id]);
 const sheet=record.references[0];
 if(!atlas.has(sheet)){
  const data=await readFile(new URL('../../'+sheet,import.meta.url));
  assert.equal(data.readUInt32BE(0),0x89504e47);
  assert.deepEqual([data.readUInt32BE(16),data.readUInt32BE(20)],[1536,1024]);
  atlas.add(sheet)
 }
 useArchitectureAtlas(texture);
 const group=createSite(T,id);
 group.updateMatrixWorld(true);
 const bounds=new T.Box3().setFromObject(group);
 const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
 const [w,d]=siteSizes[id];
 assert.ok(size.x>w*.6&&size.z>d*.6&&size.x<w+.001&&size.z<d+.001&&size.y>.2,id+' sınır');
 assert.ok(Math.abs(center.x)+Math.abs(center.z)+Math.abs(bounds.min.y)<.0001,id+' köken');
 assert.ok(group.children.length<=2,id+' çizim sayısı');
 let tris=0;
 useArchitectureAtlas(null);
 const plain=createSite(T,id);
 for(const [n,mesh] of group.children.entries()){
  const {geometry:g,material:m}=mesh;
  const {normal,position,uv}=g.attributes;
  assert.equal(m.map,uv?texture:null);
  assert.deepEqual(position.array,plain.children[n].geometry.attributes.position.array);
  assert.ok(Object.values(g.attributes).every(a=>a.count===position.count&&a.array.every(Number.isFinite)),id);
  assert.ok(g.index.array.every(index=>index<position.count));
  if(uv)assert.ok(uv.array.every(u=>0<=u&&u<=1),id+' UV');
  for(let i=0;i<normal.count;i++)assert.ok(Math.abs(v.fromBufferAttribute(normal,i).length()-1)<1e-4,id+' normal '+i);
  for(let i=0;i<g.index.count;i+=3){
   v.fromBufferAttribute(position,g.index.getX(i));
   b.fromBufferAttribute(position,g.index.getX(i+1)).sub(v);
   c.fromBufferAttribute(position,g.index.getX(i+2)).sub(v);
   assert.ok(b.cross(c).lengthSq()>1e-17,id+' yüz '+i/3)
  }
  tris+=g.index.count/3
 }
 assert.ok(tris>1000&&tris<=15000,id+' üçgen sınırı '+tris);
 const hits=(x,y,z,dx,dy,dz,far=60)=>{
  rays++;
  return new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dx,dy,dz),0,far).intersectObject(group,true)
 };
 if(['despot-gate','zindan-gate','despot-castle','karntnertor','schottentor','hofburg'].includes(id)){
  for(const x of [-.41,0,.41])for(const y of [.712,1.29,1.68]){
   assert.equal(hits(x,y,20,0,0,-1,['despot-castle','hofburg'].includes(id)?19:40).length,0,id+' geçiş '+[x,y])
  }
  assert.ok(hits(0,id==='hofburg'?3.991:4.196,20,0,0,-1).length,id+' kemer üstü')
 }
 if(id==='danube-port'){
  for(const x of [-4.595,0,4.595])assert.ok(hits(x,12,5.55,0,-1,0)[0].point.y<.54,'Sur dışında açık su');
  assert.ok(hits(0,12,-5.17,0,-1,0)[0].point.y>3,'Yükleme çatısı')
 }
 if(id==='stephansdom'){
  const peakX=bounds.max.x;
  assert.ok(hits(0,30,0,0,-1,0).at(0).point.y>9);
  assert.ok(hits(4.7,30,-.82,0,-1,0).at(0).point.y>12&&peakX>5);
  assert.ok(hits(-4.7,30,-.82,0,-1,0).at(0).point.y<10.2)
 }
 if(id==='hofburg'){
  const heights=[];
  for(const x of [-6.72,6.72])for(const z of [-6.72,6.72])heights.push(hits(x,20,z,0,-1,0)[0].point.y);
  assert.equal(heights.filter(h=>h>8).length,3,'Üç tam kule');
  assert.equal(heights.filter(h=>h<7).length,1,'Hasarlı kuzey kulesi');
  assert.ok(heights[1]<7,'-2,34 radyanda kuzey köşesi ön soldadır');
  assert.ok(hits(0,12,0,0,-1,0)[0].point.y<.2,'Hofburg avlusu')
 }
 total+=tris;count++;peak=Math.max(peak,tris);
 console.log(id+' · '+tris+' üçgen');
 for(const o of [group,plain])o.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})
}
assert.equal(atlas.size,2);texture.dispose();
console.log(count+' yapı, '+rays+' ışın, '+total+' üçgen, üst sınır '+peak+'.');
