// R01–02. Oyun arayüzü ve GLB aktarımından bağımsız model denetimi.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {buildingIds} from '../modeller.mjs';
import {siteIds as donem} from '../Donem/modeller.mjs';
import {siteIds as ek} from '../Ek/modeller.mjs';
import {siteIds as avrupa} from '../Avrupa/modeller.mjs';
import {siteIds as kusatma} from '../Kusatma/modeller.mjs';
import {siteIds as orta} from '../Orta/modeller.mjs';
import {siteIds as uc} from '../Uc/modeller.mjs';
import {siteIds as irak} from '../Irak/modeller.mjs';
import {siteIds as sahil} from '../Sahil/modeller.mjs';
import {monuments,sites,createMonument} from '../tarih.mjs';
import {siteIds,siteNames,siteSizes,createSite,useArchitectureAtlas} from './modeller.mjs';

assert.equal(siteIds.length,12);
assert.equal(new Set(siteIds).size,12);
const sheets=[
 ['plovdiv-nebet','plovdiv-hisar','plovdiv-dzhumaya','plovdiv-imaret','sofia-george','sofia-sophia'],
 ['sofia-gate','sofia-buyuk','esztergom-palace','esztergom-adalbert','esztergom-water','esztergom-buda']
];
assert.deepEqual(siteIds,sheets.flat(),'Pafta sırasıyla üretim sırası uyuşmalı');
assert.deepEqual(Object.keys(siteNames),siteIds);
assert.deepEqual(Object.keys(siteSizes),siteIds);
const previous=new Set([...buildingIds,...donem,...ek,...avrupa,...sahil,...uc,...irak,...kusatma,...orta]);
assert.throws(()=>createSite(T,'bilinmeyen'),RangeError);
const file=path=>readFile(new URL(path,import.meta.url));
const prompts=JSON.parse(await file('paftalar.json'));
for(const id of ['R01','R02']){
 const png=await file('Referanslar/'+id+'.png');
 assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a',id+' PNG');
 assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1536,1024],id+' boyut');
 assert.ok(prompts.referanslar[id].length>200,id+' yönerge');
}
const cities=['filibe','sofya','estergon'];
for(const [j,city] of cities.entries()){
 const {places}=JSON.parse(await file('../../Tarih/Sehirler/'+city+'.json'));
 const ids=siteIds.slice(j*4,j*4+4);
 const selected=places.filter(x=>ids.includes(x.model));
 assert.deepEqual(new Set(selected.map(x=>x.model)),new Set(ids),city+' simge bağlantıları');
 if(city==='estergon'){
  const portal=selected.find(x=>x.model==='esztergom-adalbert');
  assert.ok(Math.abs(portal.yaw+Math.PI/2)<.08,'Porta Speciosa batı cephesi');
  assert.ok(selected.filter(x=>x.model==='esztergom-buda').every(x=>x.from>=1543.5),'Burç teslim sonrasında');
 }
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
 const range=(x,z,min,max)=>{
  const y=height(x,z);
  assert.ok(y>=min&&y<=max,id+' yükseklik '+[x,z]+' → '+y);
 };
 switch(id){
  case 'plovdiv-nebet':
   range(-3.8,-2,8,9.5);range(0,0,1.4,2);range(-7,0,1,2);
   break;
  case 'plovdiv-hisar':
   gate(-.826,.103,1.227,-4.33,5.992);
   clear(-.826,3.233,-4.33);
   break;
  case 'plovdiv-dzhumaya':
   // Ana nefte üç yüksek kubbe, yanlarda iki sıra alçak tonoz.
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const x=.604+3.76*i,z=-1.46+4.207*j;
    range(x,z,i===0?8.24:5.98,i===0?9:6.47);
    if(j<1)range(x,z+2.104,i===0?7:5,i===0?7.98:5.84);
   }
   for(const x of [-.17,.431,.87])clear(x,1.23,5.722);
   break;
  case 'plovdiv-imaret':
   range(0,-4,8.27,9.72);range(0,1,7,7.82);
   for(const x of [-3,4])range(x,0,4,5.3);
   for(const x of [.044,.48,.916])clear(x,1.46,4.573);
   break;
  case 'sofia-george':
   range(0,0,7.48,8.5);
   for(let i=0;i<8;i++)range(2*Math.sin(Math.PI*i/4),2*Math.cos(Math.PI*i/4),6.62,7.21);
   break;
  case 'sofia-sophia':
   range(0,-2,8.98,9.99);range(0,4,7,7.81);range(0,-6,4.2,5.1);
   for(const x of [-4,4])range(x,0,4.8,5.42);
   break;
  case 'sofia-gate':
   gate(0,.174,.888,-6,3.444);
   // İki yan geçit dış duvara kadar sürmez, içte avluya çıkar.
   for(const sign of [-1,1]){
    range(sign*4,0,7,8.5);
    for(const d of [-.3,0,.3])for(const y of [.68,1.5]){
     assert.equal(ray(sign*4.263+d,y,-11,0,0,1,8.73).length,0,id+' yan kemer');
    }
    assert.ok(ray(sign*4.263,3.32,-11,0,0,1,8.73).length,id+' iç duvar');
   }
   range(0,0,0,.29);
   break;
  case 'sofia-buyuk':
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const x=-.443+3.627*i,z=-1.051+3.627*j;
    range(x,z,7.96,8.34);
    if(i<1)range(x+1.814,z,6.34,7.32);
    if(j<1)range(x,z+1.814,6.37,7.84);
   }
   for(const x of [-.87,-.437,0])clear(x,1.421,5.118);
   break;
  case 'esztergom-palace':
   range(-4,0,11.67,13.1);range(4,0,9.37,11.2);
   for(const x of [.752,1.188]){
    clear(x,5.722,2.224);
    assert.ok(ray(x,5.722,15,0,0,-1,14).length,id+' galeri arka duvarı');
   }
   break;
  case 'esztergom-adalbert':
   // Batı kapısı +Z, iki yüksek kule −Z. Güney şapeli +X.
   for(const x of [-5,2])range(x,-6,11.1,12.9);
   range(5,4,5.64,6.9);range(-5,4,4.2,5.33);
   break;
  case 'esztergom-water':
   gate(3.386,.331,.737,-5.911,3.346);
   range(-3,0,8.78,9.5);range(0,2,.19,.27);
   // Kepçe, altında görünen su ve çarkın mili ayrı düzlemlerdir.
   range(-2.166,2.39,3.05,3.34);range(-2.166,2.72,.19,.27);range(-2.166,3.05,1.63,1.95);
   break;
  case 'esztergom-buda':
   range(-3,0,7,8.5);range(.3,.3,4.78,4.91);range(3,0,4.78,4.91);
   // On radyal mazgalın iç yüzeyi dış çeperin gerisinde olmalı.
   for(let j=0;j<10;j++)for(const offset of [.5,1.82]){
    const a=(4*j+offset)*Math.PI/20,x=Math.sin(a),z=Math.cos(a);
    const hit=ray(8*x-.986,3.66,8*z,-x,0,-z)[0];
    assert.ok(hit&&(offset===.5?hit.distance>3.7:hit.distance<3.48),id+' mazgal '+j);
   }
   // Sahanlık ile çekirdeğin üst yüzü aynı düzleme gelmemeli.
   for(const x of [-1.95,.525,1.26]){
    const hits=ray(x,30,1.211,0,-1,0);
    assert.ok(hits[1].distance-hits[0].distance>.062,id+' sahanlık');
   }
   break;
  default:assert.fail(id+' denetim eksik');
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
 assert.equal(record.references[0],'Mekan/Rumeli/Referanslar/R0'+(1+Math.floor(i/6))+'.png');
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
  assert.deepEqual(g.attributes.normal.array,plain.children[j].geometry.attributes.normal.array,id+' normal kararlılığı');
  if(uv)assert.deepEqual(uv.array,plain.children[j].geometry.attributes.uv.array,id+' doku koordinatı kararlılığı');
  assert.ok(Object.values(g.attributes).every(a=>a.count===position.count&&a.array.every(Number.isFinite)),id+' sonlu bileşen');
  if(uv)assert.ok(uv.array.every(t=>t>=0&&t<=1),id+' doku sınırı');
  assert.ok(g.index.count%3===0&&g.index.array.every(t=>t>=0&&t<position.count),id+' geçerli yüz');
  assert.ok(g.attributes.color.array.every(t=>t>=0&&t<=1.01),id+' renk aralığı');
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
 console.log(['R0'+(1+Math.floor(i/6)),id,triangles,size.toArray().map(x=>x.toFixed(2)).join(' × '),siteNames[id]].join('\t'));
 for(const g of [model,plain])for(const part of g.children){part.geometry.dispose();part.material.dispose()}
}
texture.dispose();
console.log(siteIds.length+' yapı, 2 pafta ve '+rays+' ışın. '+total+' üçgen, en az '+min+', en çok '+max+'.');
