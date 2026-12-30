// node Varliklar/Mekan/Trakya/dogrula.mjs
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {monuments,sites,createMonument} from '../tarih.mjs';
import {chart,traces,inWater,validAt} from '../../Tarih/takvim.mjs';
import {resolve} from '../../Tarih/Maket/konum.mjs';
import {measurement} from '../../Tarih/Olcek/boyutlar.mjs';
import {siteIds,siteNames,siteSizes,createSite,useArchitectureAtlas} from './modeller.mjs';
import {sizes} from './olcek.mjs';

const read=path=>readFile(new URL(path,import.meta.url));
const json=async path=>JSON.parse(await read(path));
const prompts=await json('istemler.json');
assert.deepEqual(Object.keys(prompts),['T01','T02','T03','T04']);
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
 assert.equal(ref.references[0],'Mekan/Trakya/Referanslar/T0'+(1+Math.floor(slot/6))+'.png');
 assert.equal(ref.slot,slot%6+1);
 assert.deepEqual(ref.dimensions,siteSizes[id]);
 const rule=sizes[id];
 assert(rule.span>0&&rule.cap>0&&(!rule.breadth||rule.breadth>0&&rule.breadth<=rule.span),id);
 assert.equal(!!rule.url,!!rule.basis,id);
 if(rule.url)assert(['https:','http:'].includes(new URL(rule.url).protocol)&&rule.basis.length>16,id);
 useArchitectureAtlas(texture);
 const root=createMonument(T,id);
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
  for(let x of [-.479,0,.479])for(let y of [.62,1.421,1.958])
   assert.equal(hits(x,y,20,0,0,-1).length,0,id+' kapalı geçit '+[x,y]);
  assert(hits(0,id==='thess-golden-gate'?5.66:id==='thess-anna-gate'?3.264:4.426,20,0,0,-1).length,id+' kemer üstü');
 }
 const high=(x,z)=>hits(x,26,z,0,-1,0)[0]?.point.y;
 if(id==='gelibolu-azeb'){
  for(const x of [-2,0,2])for(const z of [-2,0,2])assert(high(x,z)<.61,'Mermer sofa açık kalmalı');
  assert(high(4.417,-4.31)>5,'Batı minberi örtüsü');
  assert(high(-4.417,-4.31)<3,'Doğu minberi açık');
  for(const x of [-2.431,2.431])assert.equal(hits(x,2.151,-2,0,0,-1).length,0,'Kıble duvarı penceresi');
  assert.equal(hits(0,1.426,20,0,0,-1,20).length,0,'Kapı açıklığı');
 }
 if(id==='thess-acheiro'||id==='thess-eskicuma'){
  assert(high(0,0)>7.11,'Yükseltilmiş orta nef');
  for(const x of [-4,4])assert(high(x,0)<5.176,'Yan nef');
 }
 if(id==='thess-chalkeon'){
  assert(high(0,-.52)>9.1,'Ana kubbe');
  for(const x of [-2.778,2.778])assert(high(x,4.528)>7,'Narteks kubbeleri');
 }
 if(id==='edirne-first-site')assert(high(0,0)<.2,'Açık inşa alanı');
 if(id==='edirne-three-site')assert(high(0,3.157)<.4,'Avlu açıklığı');
 if(id==='plovdiv-bridge'){
  for(let z of [-8,-2,1,6])assert(high(0,z)>2&&high(0,z)<2.5,'Sürekli ahşap tabliye');
  assert.equal(hits(-9,.624,1.48,1,0,0).length,0,'Meriç geçidi');
 }
 if(id==='plovdiv-bazaar')assert(high(0,0)<.18,'Çarşı yolu açık kalmalı');
 if(id==='trabzon-atik')assert(size.y<8.4,'İlk evreye geç minare eklenmemeli');
 for(let group of [root,plain])for(let mesh of group.children){mesh.geometry.dispose();mesh.material.dispose()}
}
texture.dispose();

const {footprints}=await json('../../Tarih/izler.json');
const assigned=new Set(),epochs=new Map(),measured={};
let places=0;
for(const cityId of ['selanik','edirne','gelibolu','filibe','trabzon']){
 const city=await json('../../Tarih/Sehirler/'+cityId+'.json');
 const refs=new Set(city.sources.map(q=>q.id));
 for(const p of city.places){
  if(!metrics.has(p.model))continue;
  assert(p.sources.length&&p.sources.every(id=>refs.has(id)),p.id);
  assert(city.epochs.some(e=>validAt(p,e.year)),p.id);
  assigned.add(p.model);places++;
 }
 for(const {year} of city.epochs){
  const map=traces(chart(city,year),footprints,true);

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
assert.equal(places,26);
assert.equal(assigned.size,24);
const at=(city,year)=>epochs.get(city+'/'+year);
assert.equal(at('selanik',1430).acheiro,'thess-acheiro');
assert.equal(at('selanik',1430.5).eskicuma,'thess-eskicuma');
assert.equal(at('selanik',1430.5).acheiro,undefined);
assert.equal(at('selanik',1430.5)['bakircilar-sonra'],at('selanik',1430).bakircilar);
assert.equal(at('selanik',1430).lytaia,at('selanik',1430)['yeni-altin']);
assert.equal(at('edirne',1365)['saray-insa'],'edirne-first-site');
assert.equal(at('edirne',1368).saray,'edirne-palace');
assert.equal(at('edirne',1413)['ulu-insa'],'edirne-old-site');
assert.equal(at('edirne',1414).ulu,'edirne-old');
assert.equal(at('edirne',1446)['yeni-insa'],'edirne-three-site');
assert.equal(at('edirne',1447).yeni,'three-balconies');
assert.equal(at('gelibolu',1390).azeb,undefined);
assert.equal(at('gelibolu',1416).azeb,'gelibolu-azeb');
assert.equal(at('filibe',1363)['eski-kale'],undefined);
assert.equal(at('filibe',1450)['eski-kale'],'plovdiv-nebet-ruin');
assert.equal(at('trabzon',1461).panagia,'trabzon-panagia');
assert.equal(at('trabzon',1461.5).fatih,'trabzon-atik');
assert.equal(at('trabzon',1461.5).panagia,undefined);
const church=metrics.get('thess-acheiro'),mosque=metrics.get('thess-eskicuma');
assert.equal(church.width,mosque.width);
assert.equal(church.depth,mosque.depth);
assert(church.height>mosque.height);
console.log(siteIds.length+' model, '+places+' yer, '+epochs.size+' kesit, '+rays+' ışın.');
console.log(total+' üçgen, en yüksek '+max+'. Ölçü yöntemi',measured);
