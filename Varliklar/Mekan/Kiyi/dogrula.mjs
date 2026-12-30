// node Varliklar/Mekan/Kiyi/dogrula.mjs
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {monuments,sites,createMonument} from '../tarih.mjs';
import {chart,traces,inWater,validAt,projection} from '../../Tarih/takvim.mjs';
import {resolve} from '../../Tarih/Maket/konum.mjs';
import {measurement} from '../../Tarih/Olcek/boyutlar.mjs';
import {siteIds,siteNames,siteSizes,createSite,useArchitectureAtlas} from './modeller.mjs';
import {sizes} from './olcek.mjs';

const read=path=>readFile(new URL(path,import.meta.url));
const json=async path=>JSON.parse(await read(path));
const prompts=await json('istemler.json');
assert.deepEqual(Object.keys(prompts),['C01','C02','C03','C04']);
for(const [code,prompt] of Object.entries(prompts)){
 const png=await read('Referanslar/'+code+'.png');
 assert.equal(png.readUInt32BE(0),0x89504e47);
 assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1536,1024]);
 assert(prompt.length>900);
}
assert.equal(siteIds.length,24);
assert.equal(new Set(siteIds).size,24);
assert.deepEqual(Object.keys(sizes).sort(),[...siteIds].sort());
assert.throws(()=>createSite(T,'bilinmeyen'),RangeError);

const texture=new T.Texture(),metrics=new Map();
const v=new T.Vector3(),b=v.clone(),c=v.clone();
let total=0,max=0,rays=0;
for(const [slot,id] of siteIds.entries()){
 const ref=monuments.find(m=>m.id===id);
 assert(sites.has(id)&&ref?.name===siteNames[id],id);
 assert.equal(ref.references[0],'Mekan/Kiyi/Referanslar/C0'+(1+Math.floor(slot/6))+'.png');
 assert.equal(ref.slot,slot%6+1);
 assert.deepEqual(ref.dimensions,siteSizes[id]);
 const rule=sizes[id];
 assert(rule.span>0&&rule.cap>0&&(!rule.breadth||rule.breadth>0&&rule.breadth<=rule.span),id);
 assert.equal(!!rule.url,!!rule.basis,id);
 if(rule.url)assert(new URL(rule.url).protocol==='https:'&&rule.basis.length>16,id);
 useArchitectureAtlas(texture);
 const root=createSite(T,id);
 useArchitectureAtlas(null);
 const plain=createSite(T,id);
 root.updateMatrixWorld(true);
 assert(root.children.length>0&&root.children.length<=2,id);
 const bounds=new T.Box3().setFromObject(root);
 const size=bounds.getSize(v.clone()),ctr=bounds.getCenter(v.clone());
 const [w,d]=siteSizes[id];
 assert(size.x>w*.6&&size.z>d*.6&&size.x<=w+.001&&size.z<=d+.001&&size.y>1,id+' sınır');
 assert(Math.hypot(ctr.x,ctr.z,bounds.min.y)<.00001,id+' yerel köken');
 metrics.set(id,{width:size.x,depth:size.z,height:size.y});
 let triangles=0;
 for(const [j,m] of root.children.entries()){
  const g=m.geometry,{position,normal,uv}=g.attributes;
  assert.equal(m.material.map,uv?texture:null,id);
  assert.deepEqual(position.array,plain.children[j].geometry.attributes.position.array,id);
  assert.deepEqual(g.index.array,plain.children[j].geometry.index.array,id);
  for(const attr of Object.values(g.attributes)){
   assert(attr.count===position.count&&attr.array.every(Number.isFinite),id);
  }
  if(uv)assert(uv.array.every(n=>n>=0&&n<=1),id+' doku sınırı');
  assert(g.index.array.every(n=>n>=0&&n<position.count),id);
  for(let i=0;i<normal.count;i++)
   assert(Math.abs(v.fromBufferAttribute(normal,i).length()-1)<1e-4,id+' normal '+i);
  for(let i=0;i<g.index.count;i+=3){
   v.fromBufferAttribute(position,g.index.getX(i));
   b.fromBufferAttribute(position,g.index.getX(i+1)).sub(v);
   c.fromBufferAttribute(position,g.index.getX(i+2)).sub(v);
   assert(b.cross(c).lengthSq()>1e-17,id+' üçgen '+i/3);
  }
  triangles+=g.index.count/3;
 }
 assert(triangles>1000&&triangles<=15000,id+' üçgen '+triangles);
 total+=triangles;max=Math.max(max,triangles);
 function hits(x,y,z,a,b,c,far=60){
  rays++;
  return new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(a,b,c),0,far).intersectObject(root,true);
 }
 if(id.endsWith('-gate')){
  for(let x of [-.483,0,.483])for(let y of [.853,1.411,1.892])
   assert.equal(hits(x,y,20,0,0,-1).length,0,id+' kapalı geçit '+[x,y]);
  assert(hits(0,id.startsWith('sofia')?3.917:4.903,20,0,0,-1).length,id+' kemer üstü');
 }
 if(id==='rhodes-john-gate')assert.equal(hits(3.777,.995,20,0,0,-1).length,0,'İkinci geçit');
 if(id==='rhodes-hospital-site')assert(hits(0,12,0,0,-1,0)[0].point.y<.25,'Hastane avlusu açık');
 if(id==='rhodes-mills')for(let z of [-6,0,5])assert(hits(0,14,z,0,-1,0)[0].point.y>4,'Değirmen gövdesi');
 if(id==='vienna-maria')assert(size.y>14&&size.z>size.x*2.6,'Kilise ve yedi kenarlı kule');
 for(let group of [root,plain])for(let mesh of group.children){mesh.geometry.dispose();mesh.material.dispose()}
}
texture.dispose();

// Saint Angelo ve De Guiral yaklaşık konumlarıyla aynı kıyıdadır.
// Köşe boşluklarını da hesaba katmak için fiziksel geometriye bak.
function coastClearance(map){
 const shape=id=>{
  const p=map.places.find(p=>p.id===id);
  const g=createMonument(T,p.model),v=new T.Box3().setFromObject(g).getSize(new T.Vector3());
  const q=resolve(p,map.scale,{width:v.x,depth:v.z,height:v.y},measurement(p));
  g.position.set(q.x/map.scale,0,q.z/map.scale);
  g.rotation.y=q.yaw;
  g.scale.set(q.kx/map.scale,q.ky/map.scale,q.kz/map.scale);
  g.updateMatrixWorld(true);
  return g;
 };
 const fort=shape('angelo'),battery=shape('batarya');
 const dir=new T.Vector3(0,-1,0);
 const box=new T.Box3().setFromObject(battery,true);
 let checked=0;
 for(let x=box.min.x;x<box.max.x;x+=.65)for(let z=box.min.z;z<box.max.z;z+=.65){
  const ray=new T.Raycaster(new T.Vector3(x,80,z),dir);
  if(!ray.intersectObject(battery,true).length)continue;
  checked++;
  assert.equal(ray.intersectObject(fort,true).length,0,'De Guiral ve Saint Angelo tabanı çakışıyor.');
 }
 assert(checked>200,'Batarya kontrolü için yeterli sayıda yüzey örneği yok.');
 for(const shape of [fort,battery])for(const mesh of shape.children){mesh.geometry.dispose();mesh.material.dispose()}
 return checked;
}

const {footprints}=await json('../../Tarih/izler.json');
const assigned=new Set(),epochs=new Map(),measured={};
let places=0,shore=0;
for(const cityId of ['rodos','malta','viyana','sofya']){
 const city=await json('../../Tarih/Sehirler/'+cityId+'.json');
 const refs=new Set(city.sources.map(q=>q.id));
 if(cityId==='viyana'){
  const gate=city.places.find(p=>p.id==='widmer');
  const entry=city.roads.find(r=>r.name==='Eski kale girişi');
  const court=city.roads.find(r=>r.name==='Saray ve Kohlmarkt');
  const wall=city.walls.find(r=>r.sources.includes('widmer'));
  const outside=[48.2069435,16.3648992],inside=[48.2070713,16.3651182];
  const midpoint=outside.map((v,i)=>(v+inside[i])/2);
  const project=projection(midpoint);
  assert(Math.hypot(...project(gate.point))<.01,'Widmertor geçit merkezi');
  assert(Math.abs(gate.yaw-Math.atan2(...project(outside)))<.001,'Widmertor geçit yönü');
  assert.deepEqual(entry.points.slice(0,2),[gate.point,inside]);
  assert.deepEqual(court.points.at(-1),inside);
  assert(wall.points.some(point=>Math.hypot(...project(point))<.01),'Widmertor sur bağlantısı');
  const measure=measurement(gate);
  assert.equal(measure.span,26);
  assert.equal(measure.url,city.sources.find(q=>q.id==='widmer').url);
 }
 for(const p of city.places){
  if(!metrics.has(p.model))continue;
  assert(p.sources.length&&p.sources.every(id=>refs.has(id)),p.id);
  assert(city.epochs.some(e=>validAt(p,e.year)),p.id);
  assigned.add(p.model);places++;
 }
 for(const {year} of city.epochs){
  const map=traces(chart(city,year),footprints,true);
  if(cityId==='malta'&&year===1565)shore=coastClearance(map);
  const models=Object.fromEntries(map.places.map(p=>[p.id,p.model]));
  epochs.set(cityId+'/'+year,models);
  for(let p of map.places){
   const m=metrics.get(p.model);
   if(!m)continue;
   const rule=measurement(p),plot=resolve(p,map.scale,m,rule);
   for(const key of ['span','breadth','trace','cap','url','basis'])
    assert.equal(rule[key],sizes[p.model][key],p.model+' ölçek '+key);
   assert(!inWater(p.x,p.z,map.seas),p.id+' su üzerinde');
   assert(plot.ky*m.height<=rule.cap*map.scale+.00001&&plot.width>0&&plot.depth>0,p.id);
   assert([plot.x,plot.z,plot.yaw,plot.ky,plot.kx,plot.kz].every(Number.isFinite),p.id);
   if(rule.basis)assert.equal(plot.method,'source');
   if(plot.method==='trace')assert(p.footprint&&rule.trace!==false);
   measured[plot.method]=(measured[plot.method]||0)+1;
  }
 }
}
assert.equal(places,25);
assert.equal(assigned.size,24);
assert.equal(epochs.get('rodos/1482')['hastane-insa'],'rhodes-hospital-site');
assert.equal(epochs.get('rodos/1482').konuk,undefined);
assert.equal(epochs.get('rodos/1522').konuk,'rhodes-hospice');
assert.equal(epochs.get('rodos/1522.5')['eski-katedral'],epochs.get('rodos/1522').katedral);
assert.equal(epochs.get('malta/1565').elmo,'st-elmo');
assert.equal(epochs.get('malta/1565.5')['elmo-sonra'],'malta-elmo-ruin');
assert.equal(epochs.get('sofya/1382').kuzey,epochs.get('sofya/1382').guney);
assert.equal(epochs.get('sofya/1382.5').bati,undefined);
assert.equal(epochs.get('sofya/1494').petka,'sofia-petka');
console.log('C01–04 ·',assigned.size,'yapı,',places,'yer,',epochs.size,'tarih kesiti,',rays,'ışın ve',shore,'kıyı örneği.');
console.log('Toplam',total,'üçgen. En yoğun model',max,'üçgen. Tekrarlarla ölçek yöntemleri',measured);
