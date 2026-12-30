// L01–03. Oyun arayüzü ve GLB aktarımından bağımsız model denetimi.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {buildingIds} from '../modeller.mjs';
import {siteIds as donem} from '../Donem/modeller.mjs';
import {siteIds as ek} from '../Ek/modeller.mjs';
import {siteIds as avrupa} from '../Avrupa/modeller.mjs';
import {monuments,sites,createMonument} from '../tarih.mjs';
import {siteIds,siteNames,siteSizes,createSite,useArchitectureAtlas} from './modeller.mjs';

assert.equal(siteIds.length,18);
assert.equal(new Set(siteIds).size,18);
assert.deepEqual(Object.keys(siteNames),siteIds);
assert.deepEqual(Object.keys(siteSizes),siteIds);
const previous=new Set([...buildingIds,...donem,...ek,...avrupa]);
assert.throws(()=>createSite(T,'bilinmeyen'),RangeError);
const file=path=>readFile(new URL(path,import.meta.url));
const prompts=JSON.parse(await file('paftalar.json'));
for(const id of ['L01','L02','L03']){
 const png=await file('Referanslar/'+id+'.png');
 assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a',id+' PNG');
 assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1536,1024],id+' boyut');
 assert.ok(prompts.referanslar[id].length>200,id+' yönerge');
}
let rays=0;
function landmark(id,group){
 const ray=(x,y,z,dx,dy,dz,far=45)=>{
  rays++;
  return new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dx,dy,dz),0,far).intersectObject(group,true);
 };
 const height=(x,z)=>ray(x,30,z,0,-1,0)[0]?.point.y;
 // Her geçidin iki ayrı yükseklikte sağ, sol ve orta izini dene.
 function gate(x,y,half,Z,lintel){
  for(const a of [-half,0,half])for(const b of [.671,1.572]){
   assert.equal(ray(x+a,y+b,15,0,0,-1,15-Z).length,0,id+' kapı geçidi '+[x+a,y+b]);
  }
  assert.ok(ray(x,y+lintel,15,0,0,-1,15-Z).length>0,id+' kapı üstü');
 }
 if(id==='rhodes-palace'||id==='rhodes-hospital'){
  gate(0,0,.471,0,4.869);
  assert.ok(height(0,0)<.239,id+' avlu');
  assert.ok(height(-6,0)>5&&height(6,0)>5,id+' sarılı avlu');
 }
 if(id==='marine-gate'){
  gate(0,0,.549,-8,4.409);
  for(let x of [-3.812,3.812])assert.ok(height(x,0)>6,id+' çift burç');
 }
 if(id==='st-nicholas'){
  assert.ok(height(0,0)>6.5&&height(4.161,0)<3,id+' dış topçu platformu');
 }
 if(id==='amboise-gate'){
  gate(0,2.59,.53,-12,3.684);
  for(let z of [-1.382,1.262,4.043,6.731])for(const y of [.64,1.184]){
   assert.equal(ray(12,y,z,-1,0,0).length,0,id+' köprü kemeri '+z);
  }
  for(let z of [-2.621,-.137,2.601,5.372,8.091])assert.ok(ray(0,1,z,1,0,0).length,id+' köprü ayağı '+z);
  for(let x of [-.789,0,.789])for(let j=0;j<51;j++){
   const z=-2.396+10.333*j/50;
   assert.ok(Math.abs(height(x,z)-2.59)<.014,id+' yolun sürekliliği '+[x,z]);
  }
 }
 if(id==='heptapyrgion'){
  gate(-2.189,0,.426,0,3.431);
  assert.ok(height(0,0)<.599,id+' iç avlu');
 }
 if(id==='galerius-arch'){
  gate(-2.127,0,.987,-8,6.92);
  gate(3.772,0,.692,-8,5.172);
  for(let x of [-5.449,1.236,5.972])assert.ok(ray(x,1.828,12,0,0,-1).length,id+' taş ayak');
 }
 if(id==='thess-apostles'||id==='thess-sophia'){
  assert.ok(height(0,0)>10,id+' ana kubbe');
  for(let x of [-3.4,3.4])for(let z of [-3,4.1]){
   const v=height(x,z);
   assert.ok(id==='thess-apostles'?v>7.062:v<6.797,id+' köşe örtüsü '+[x,z]);
  }
 }
 if(id==='hagios-demetrios'){
  for(let side of [-1,1])assert.ok(height(0,0)>height(3*side,0)+1&&height(3*side,0)>height(5*side,0)+1,id+' nef kademeleri');
 }
 if(id==='buda-palace'){
  gate(-1.067,2.057,.46,5,3.249);
  assert.ok(height(4.289,-4.827)>14,id+' İstván Kulesi');
 }
 if(id==='buda-matthias')assert.ok(height(3.673,6.088)>height(-3.981,6.088)+3,id+' güney kulesi');
 if(id==='buda-magdalene')assert.ok(height(0,6.934)>14&&height(0,-.09)<10,id+' batı çan kulesi');
 if(id==='buda-dominican')assert.ok(height(2.671,0)<.279&&height(-3.529,0)>7,id+' manastır avlusu');
 if(id==='buda-saturday-gate')gate(0,0,.87,-8,5.677);
 if(id==='buda-synagogue'){
  gate(-2.059,0,.434,0,3.213);
  assert.ok(height(-2.062,0)>height(0,0)+2.41&&height(2.062,0)>height(0,0)+2.41,id+' iki nef');
 }
}
const texture=new T.Texture(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
let total=0,min=Infinity,max=0;
for(const [i,id] of siteIds.entries()){
 assert.ok(!previous.has(id),id+' başka bir modelle çakışıyor');
 assert.ok(siteNames[id].trim(),id+' ad');
 const record=monuments.find(row=>row.id===id);
 assert.ok(record&&sites.has(id),id+' ortak katalog');
 assert.equal(record.name,siteNames[id]);
 assert.deepEqual(record.dimensions,siteSizes[id]);
 assert.equal(record.slot,1+i%6);
 assert.equal(record.references[0],'Mekan/Sahil/Referanslar/L0'+(1+Math.floor(i/6))+'.png');
 useArchitectureAtlas(texture);
 const model=createMonument(T,id);
 useArchitectureAtlas(null);
 const plain=createSite(T,id);
 assert.ok(model.isGroup&&model.children.length>0&&model.children.length<=2,id+' yüzey grupları');
 assert.equal(model.name,id);
 assert.equal(model.userData.asset,id);
 const bounds=new T.Box3().setFromObject(model),origin=bounds.getCenter(new T.Vector3());
 const size=bounds.getSize(new T.Vector3()),feet=new T.Box3();
 const [w,d]=siteSizes[id];
 assert.ok(size.x<=w+.0001&&size.z<=d+.0001&&size.x>.6*w&&size.z>.6*d&&size.y>.1,id+' ölçü');
 assert.ok(Math.abs(origin.x)+Math.abs(origin.z)+Math.abs(bounds.min.y)<.0001,id+' köken');
 let triangles=0;
 for(const [j,part] of model.children.entries()){
  const {geometry:g,material:m}=part;
  const {position,normal,uv}=g.attributes;
  assert.equal(m.map,uv?texture:null);
  assert.equal(plain.children[j].material.map,null);
  assert.deepEqual(position.array,plain.children[j].geometry.attributes.position.array,id+' tekrar üretim');
  assert.deepEqual(g.index.array,plain.children[j].geometry.index.array,id+' tekrar üretim');
  assert.ok(Object.values(g.attributes).every(a=>a.count===position.count&&a.array.every(Number.isFinite)),id+' sonlu bileşen');
  if(uv)assert.ok(uv.array.every(t=>t>=0&&t<=1),id+' doku sınırı');
  assert.ok(g.index.count%3===0&&g.index.array.every(t=>t>=0&&t<position.count),id+' geçerli yüz');
  for(let j=0;j<position.count;j++){
   if(position.getY(j)<.021)feet.expandByPoint(a.fromBufferAttribute(position,j));
   assert.ok(Math.abs(a.fromBufferAttribute(normal,j).length()-1)<.0001,id+' normal');
  }
  for(let j=0;j<g.index.count;j+=3){
   a.fromBufferAttribute(position,g.index.getX(j));
   b.fromBufferAttribute(position,g.index.getX(j+1)).sub(a);
   c.fromBufferAttribute(position,g.index.getX(j+2)).sub(a);
   assert.ok(b.cross(c).lengthSq()>1e-17,id+' boş yüz');
  }
  triangles+=g.index.count/3;
 }
 // Tek bir süsleme veya sarkık parça taban yüksekliğini belirlememeli.
 const contact=feet.getSize(new T.Vector3());
 assert.ok(contact.x>size.x*.8&&contact.z>size.z*.8,id+' zemine basma');
 assert.ok(triangles>=1000&&triangles<=15000,id+' üçgen bütçesi '+triangles);
 landmark(id,model);
 total+=triangles;min=Math.min(min,triangles);max=Math.max(max,triangles);
 console.log(['L0'+(1+Math.floor(i/6)),id,triangles,size.toArray().map(x=>x.toFixed(2)).join(' × '),siteNames[id]].join('\t'));
 for(const g of [model,plain])for(const part of g.children){part.geometry.dispose();part.material.dispose()}
}
texture.dispose();
console.log(siteIds.length+' yapı, 3 pafta ve '+rays+' ışın. '+total+' üçgen, en az '+min+', en çok '+max+'.');
