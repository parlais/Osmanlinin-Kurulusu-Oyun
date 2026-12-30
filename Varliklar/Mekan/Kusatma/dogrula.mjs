// K01–02. Oyun arayüzü ve GLB aktarımından bağımsız model denetimi.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {buildingIds} from '../modeller.mjs';
import {siteIds as donem} from '../Donem/modeller.mjs';
import {siteIds as ek} from '../Ek/modeller.mjs';
import {siteIds as avrupa} from '../Avrupa/modeller.mjs';
import {siteIds as uc} from '../Uc/modeller.mjs';
import {siteIds as irak} from '../Irak/modeller.mjs';
import {siteIds as sahil} from '../Sahil/modeller.mjs';
import {monuments,sites,createMonument} from '../tarih.mjs';
import {siteIds,siteNames,siteSizes,createSite,useArchitectureAtlas} from './modeller.mjs';

assert.equal(siteIds.length,12);
assert.equal(new Set(siteIds).size,12);
assert.deepEqual(Object.keys(siteNames),siteIds);
assert.deepEqual(Object.keys(siteSizes),siteIds);
const previous=new Set([...buildingIds,...donem,...ek,...avrupa,...sahil,...uc,...irak]);
assert.throws(()=>createSite(T,'bilinmeyen'),RangeError);
const file=path=>readFile(new URL(path,import.meta.url));
const prompts=JSON.parse(await file('paftalar.json'));
for(const id of ['K01','K02']){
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
 const clear=(x,y,until)=>assert.equal(ray(x,y,15,0,0,-1,15-until).length,0,id+' açık alan '+[x,y,until]);
 switch(id){
  case 'st-elmo':
   for(let x of [-.31,0,.31])for(let y of [1.423,1.752])clear(x,y,-1.41);
   assert.ok(ray(0,2.216,13,0,0,-1,13).length,id+' kemer tepesi');
   for(let x of [-4.614,4.614])for(let z of [-6.022,1.439])assert.ok(height(x,z)>2.358,id+' dört köşe');
   assert.ok(height(0,7.238)>.793&&height(1.5,4.963)===undefined,id+' ayrık ön tabya');
   break;
  case 'st-angelo':
   for(let x of [1.647,1.861,2.087])for(let y of [6.55,7.212])clear(x,y,-.772);
   assert.ok(ray(1.861,7.894,14,0,0,-1,14).length,id+' iç kale üst eşiği');
   assert.ok(height(0,-4)>height(0,0)&&height(0,0)>height(0,4)&&height(0,4)>height(0,6),id+' kademeli burun');
   break;
  case 'st-michael':
   assert.ok(height(0,5)>2.367&&height(3.682,5)===undefined,id+' sivri çıkıntı');
   for(let x of [-1.26,0,1.26])assert.ok(height(x,-1.378)<.59,id+' avlu');
   break;
  case 'castile-post':
   assert.ok(height(0,0)>4.5&&height(1.5,3)<2.241&&height(0,4)<.38,id+' gedik ve kuru hendek');
   break;
  case 'birgu-auberge':
   gate(0,.158,.54,-.876,3.542);
   for(let x of [-1.317,0,1.317])for(let z of [-.982,0,.982])assert.ok(height(x,z)<.204,id+' açık avlu');
   break;
  case 'birgu-hospital':
   for(let x of [-.817,-.726,.833])for(let y of [.816,1.618])clear(x,y,3.831);
   assert.ok(height(0,5.75)<.341&&height(0,7)>.917,id+' avlu ve kuyu');
   for(let z of [-7,-3,1])assert.ok(height(-1,z)>5.321,id+' uzun koğuş');
   break;
  case 'sziget-tower':
   gate(-1.047,.246,.411,.82,2.496);
   assert.ok(height(4.483,2)>14.91&&height(-3,0)<5.581,id+' kule ve kale yükseklikleri');
   break;
  case 'sziget-manor':{
   const stairs=[3.12,3.5,3.84,4.24,4.83,5.1].map(z=>height(0,z));
   assert.ok(stairs.every((a,j)=>j===0||stairs[j-1]>a+.132),id+' suya inen basamaklar');
   assert.ok(height(2,0)>height(0,0)+1.5,id+' yüksek baca');
   break;
  }
  case 'sziget-gate':
   gate(0,1.32,.721,-7,3.633);
   for(let z of [-5.824,-2.419,.933,3.146,5.964]){
    const y=ray(0,1.747,z,0,-1,0,.75)[0]?.point.y;
    assert.ok(y>1.196&&y<1.412,id+' kapı ile köprü döşemesi');
   }
   break;
  case 'sziget-bridge':
   for(let x of [-1.017,0,1.017]){
    for(let y of [2.358,3.103,4.301])clear(x,y,-11);
    // Derz aralığına rastlayan ışın alttaki kirişi görebilir.
    // Bu yüzden döşeme doğrultusunda ikinci bir iz de alınır.
    for(let j=0;j<34;j++){
     const z=-9.531+j*.578;
     const y=Math.max(height(x,z)??0,height(x,z+.033)??0);
     assert.ok(y>2.184&&y<2.331,id+' kesintisiz köprü hattı');
    }
   }
   break;
  case 'sziget-palisade':
   assert.ok(height(-.331,4)>5.089&&height(.211,.157)>4.006,id+' kazıklar ve dolgu');
   for(let x of [-2.411,0,2.411])assert.ok(height(x,6)<.28,id+' su hendeği');
   break;
  case 'sziget-battery':
   for(let i=-2;i<=2;i++)assert.ok(height(i*1.704,3.15)>2.638,id+' örme sepet');
   assert.ok(height(0,-.116)<1.51,id+' iki araba arası');
   for(let t of [-1,1])assert.ok(height(t*2.113,-.1)>3.381,id+' araba silueti');
   break;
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
 assert.equal(record.references[0],'Mekan/Kusatma/Referanslar/K0'+(1+Math.floor(i/6))+'.png');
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
 console.log(['K0'+(1+Math.floor(i/6)),id,triangles,size.toArray().map(x=>x.toFixed(2)).join(' × '),siteNames[id]].join('\t'));
 for(const g of [model,plain])for(const part of g.children){part.geometry.dispose();part.material.dispose()}
}
texture.dispose();
console.log(siteIds.length+' yapı, 2 pafta ve '+rays+' ışın. '+total+' üçgen, en az '+min+', en çok '+max+'.');
