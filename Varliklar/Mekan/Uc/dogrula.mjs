// U01–02. Oyun arayüzü ve GLB aktarımından bağımsız model denetimi.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {buildingIds} from '../modeller.mjs';
import {siteIds as donem} from '../Donem/modeller.mjs';
import {siteIds as ek} from '../Ek/modeller.mjs';
import {siteIds as avrupa} from '../Avrupa/modeller.mjs';
import {siteIds as sahil} from '../Sahil/modeller.mjs';
import {monuments,sites,createMonument} from '../tarih.mjs';
import {siteIds,siteNames,siteSizes,createSite,useArchitectureAtlas} from './modeller.mjs';

assert.equal(siteIds.length,12);
assert.equal(new Set(siteIds).size,12);
assert.deepEqual(Object.keys(siteNames),siteIds);
assert.deepEqual(Object.keys(siteSizes),siteIds);
const previous=new Set([...buildingIds,...donem,...ek,...avrupa,...sahil]);
assert.throws(()=>createSite(T,'bilinmeyen'),RangeError);
const file=path=>readFile(new URL(path,import.meta.url));
const prompts=JSON.parse(await file('paftalar.json'));
for(const id of ['U01','U02']){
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
  case 'karaca-gate':
   gate(-.238,0,1.169,-5,5.849);
   break;
  case 'karaca-cistern':
   assert.ok(Math.abs(height(0,-2.83)-2.4)<.001&&height(0,2.83)<1.05,id+' açık kesit');
   for(let x of [-7.94,-4.1,0,4.1,7.94])for(let z of [-1.832,0,1.832]){
    assert.ok(Math.abs(height(x,z)-.866)<.025,id+' iç su düzeyi');
   }
   assert.ok(height(8.832,.174)>2.35&&height(-8.832,.174)>2.35,id+' iki kısa duvar');
   break;
  case 'karaca-street':{
   const road=[5,3,1,-1,-3,-5].map(z=>height(0,z));
   assert.ok(road.every((v,i)=>i===0||v>road[i-1]+.209),id+' yokuş');
   for(let x of [-.578,0,.578])clear(x,2.817,-7);
   assert.ok(height(-4,0)>4.6&&height(4,0)>4.6,id+' bitişik ev dizisi');
   break;
  }
  case 'belekoma':
   gate(-1.315,2.967,.285,1.08,2.437);
   break;
  case 'bilecik-orhan':
   assert.ok(height(-5,-2)>9.1&&height(2,0)>9.1,id+' minare ve kubbe');
   for(let x of [-3.267,-2.862,-2.389])for(let y of [.835,1.447,3.378,6.54,9.004])clear(x,y,-8);
   break;
  case 'edebali':
   for(let x of [-4,-3,-2,-1,0,1,2]){
    clear(x,2.218,1.33);
    assert.ok(height(x,2)>4.048,id+' sofa saçakları');
   }
   assert.ok(height(5,0)>5.341&&height(-7,0)>3.029,id+' uçtaki türbeler');
   break;
  case 'cobankale':
   for(let x of [-.246,-.129,.011])for(let y of [3.784,4.023])clear(x,y,2.658);
   assert.ok(height(0,3)>4.66&&height(0,4)<3.31,id+' kapı eşiği');
   break;
  case 'gelibolu-breach':
   assert.ok(height(-4,0)>8&&height(2,0)<5.5,id+' kırık burç');
   clear(1.708,7.29,-5);
   break;
  case 'gelibolu-castle':
   gate(0,2.565,.719,.201,3.431);
   break;
  case 'saruca-port':{
   for(let x of [-6.113,6.113])assert.ok(height(x,0)>9.9,id+' liman kulesi');
   // Tam orta halka bir yandan bakıldığında iki kez kesilir.
   // Kesişen alt ve üst çeperleri tek zincir olarak say.
   const levels=[];
   for(let i=0;i<221;i++){
    const y=.49+.025*i;
    if(!ray(.004,y,12,0,0,-1,24).length)continue;
    if(!levels.length||y-levels.at(-1)[1]>.287)levels.push([y,y]);
    else levels.at(-1)[1]=y;
   }
   assert.equal(levels.length,3,id+' üç ayrı zincir');
   assert.ok(levels.every(([a,b],j)=>a>1.028+j*1.484&&b<1.421+j*1.537&&b-a>.154),id+' kıvrım ve kalınlık');
   for(let x of [-2.61,-1,0,1,2.61])for(let z of [-.977,1.437])assert.ok(Math.abs(height(x,z)-.211)<.011,id+' su üstü açık');
   break;
  }
  case 'gelibolu-yard':
   for(let x of [-5.421,0,5.421]){
    for(let t of [-1,0,1])clear(x+t,3.91,-3.619);
    assert.ok(height(x,0)>7.235,id+' beşik çatı');
    assert.ok(ray(x,5.308,14,0,0,-1,12).length,id+' kemer tepesi');
   }
   assert.ok(height(0,7)>2.33&&height(.079,5)<1.877,id+' tekne başı');
   break;
  case 'gelibolu-mosque':
   assert.ok(height(5,4)>10.2&&height(0,0)<8.1,id+' minare ve tek kırma çatı');
   for(let a of [-3.741,-.497,2.755])assert.ok(ray(a,.249,4.612,0,-1,0,.198).length,id+' basamaklı portal');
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
 assert.equal(record.references[0],'Mekan/Uc/Referanslar/U0'+(1+Math.floor(i/6))+'.png');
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
 console.log(['U0'+(1+Math.floor(i/6)),id,triangles,size.toArray().map(x=>x.toFixed(2)).join(' × '),siteNames[id]].join('\t'));
 for(const g of [model,plain])for(const part of g.children){part.geometry.dispose();part.material.dispose()}
}
texture.dispose();
console.log(siteIds.length+' yapı, 2 pafta ve '+rays+' ışın. '+total+' üçgen, en az '+min+', en çok '+max+'.');
