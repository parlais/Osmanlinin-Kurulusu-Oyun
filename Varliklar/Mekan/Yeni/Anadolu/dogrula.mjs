// node Varliklar/Mekan/Yeni/Anadolu/dogrula.mjs
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {siteIds,siteNames,siteSizes,createSite,useArchitectureAtlas} from './modeller.mjs';
import {sizes} from './olcek.mjs';
import {chart,projection,validAt} from '../../../Tarih/takvim.mjs';
import {checkPlan} from '../../../Tarih/esleme.mjs';
const data=async path=>readFile(new URL(path,import.meta.url));
const json=async path=>JSON.parse(await data(path));
const cities=['kutahya','manisa','sivas','yenisehir'];
const prompts=await json('../istemler.json');
const maps={};
for(const [i,city] of cities.entries()){
 const id='Y0'+(i+1);
 const png=await data('../Referanslar/'+id+'.png');
 assert.equal(png.readUInt32BE(0),0x89504e47);
 assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1536,1024]);
 assert(prompts[id]?.length>500,id);
 maps[city]=await json('../../../Tarih/Sehirler/'+city+'.json');
 const reg=maps[city].registration;
 if(reg){
  const r=checkPlan(reg);
  assert(Math.abs(reg.rms-r.rms)<.051);
  assert(reg.anchors.length>=6&&r.predictiveRms<150);
  for(const [name,pixel] of Object.entries(reg.points)){
   const point=maps[city].places.find(p=>p.id===name).point;
   assert(Math.hypot(...projection(point)(r.fit(pixel)))<.2);
  }
 }
}
assert.equal(siteIds.length,24);
assert.equal(new Set(siteIds).size,24);
for(const set of [siteNames,siteSizes,sizes])assert.deepEqual(Object.keys(set).sort(),[...siteIds].sort());
assert.throws(()=>createSite(T,'olmayan'),RangeError);
const atlas=new T.Texture(),metrics={},stored=new Set();
let total=0,peak=0,rays=0,source=0,bound=0;
for(const [slot,id] of siteIds.entries()){
 const city=cities[Math.floor(slot/6)];
 assert(id.startsWith(city+'-'));
 assert(siteNames[id]?.includes(' · '));
 const placements=maps[city].places.filter(p=>p.model===id);
 assert(placements.length&&placements.every(p=>maps[city].epochs.some(e=>validAt(p,e.year))),id);
 bound+=placements.length;
 const rule=sizes[id];
 assert(rule.cap>0&&rule.span>=rule.breadth&&rule.breadth>0,id);
 assert.equal(!!rule.url,!!rule.basis,id);
 if(rule.url){assert.equal(new URL(rule.url).protocol,'https:');assert(rule.basis.length>24);source++}
 useArchitectureAtlas(atlas);
 const root=createSite(T,id);
 useArchitectureAtlas(null);
 const solid=createSite(T,id);
 root.updateMatrixWorld(true);
 assert.equal(root.children.length,2,id);
 assert.equal(root.name,id);assert.equal(root.userData.asset,id);
 const bounds=new T.Box3().setFromObject(root),ctr=bounds.getCenter(new T.Vector3());
 const d=bounds.getSize(new T.Vector3()),[w,b]=siteSizes[id];
 assert(d.x>w*.6&&d.z>b*.6&&d.x<=w+.001&&d.z<=b+.001&&d.y>1,id+' sınır');
 assert(Math.hypot(ctr.x,ctr.z,bounds.min.y)<1e-5,id+' taban');
 let triangles=0;
 for(const [i,mesh] of root.children.entries()){
  const g=mesh.geometry,q=solid.children[i].geometry;
  const {position,uv,normal,color}=g.attributes;
  assert.equal(mesh.material.map,uv?atlas:null,id);
  assert.deepEqual(position.array,q.attributes.position.array,id+' sabit geometri');
  assert.deepEqual(g.index.array,q.index.array,id+' sabit dizin');
  assert(g.index.array.every(v=>v>=0&&v<position.count),id);
  for(const attr of Object.values(g.attributes)){
   assert(attr.count===position.count&&attr.array.every(Number.isFinite),id);
  }
  for(const attr of [uv,color].filter(Boolean))assert(attr.array.every(u=>u>=0&&u<=1),id+' renk veya UV');
  const v=new T.Vector3(),a=v.clone(),b=v.clone();
  for(let j=0;j<normal.count;j++)assert(Math.abs(v.fromBufferAttribute(normal,j).length()-1)<1e-4,id+' normal '+j);
  for(let j=0;j<g.index.count;j+=3){
   v.fromBufferAttribute(position,g.index.getX(j));
   a.fromBufferAttribute(position,g.index.getX(j+1)).sub(v);
   b.fromBufferAttribute(position,g.index.getX(j+2)).sub(v);
   assert(a.cross(b).lengthSq()>1e-17,id+' alan '+j/3);
  }
  triangles+=g.index.count/3;
 }
 assert(triangles>1000&&triangles<=15000,id+' üçgen '+triangles);
 const signature=[triangles,d.x.toFixed(3),d.z.toFixed(3),d.y.toFixed(3)].join(',');
 assert(!stored.has(signature),id+' tekrarlanan kütle');
 stored.add(signature);
 metrics[id]=triangles;
 total+=triangles;peak=Math.max(peak,triangles);
 const ray=(origin,dir,far=60)=>{
  rays++;return new T.Raycaster(new T.Vector3(...origin),new T.Vector3(...dir),0,far).intersectObject(root,true);
 };
 const high=(x,z)=>ray([x,30,z],[0,-1,0])[0]?.point.y;
 // Ana avlular kapatılmamalı, üstteki ters yüzler de sınanır.
 if(['sivas-gok','sivas-cifte','sivas-buruciye','sivas-sifaiye','manisa-sifa'].includes(id)){
  for(const x of [-1,1])for(const z of [-1,1])assert(high(x,z)<.6,id+' avlu '+[x,z]);
  assert(high(.1,d.z*.418)>2,id+' revak');
 }
 if(['sivas-gok','sivas-cifte','manisa-sultan'].includes(id)){
  for(const side of [-1,1]){
   const p=root.children[0].geometry.attributes.position;
   let H=0;
   for(let j=0;j<p.count;j++)if(side*p.getX(j)>1)H=Math.max(H,p.getY(j));
   assert(Math.abs(d.y-H)<.18,id+' çift minare');
  }
 }
 if(id==='yenisehir-saray'){
  assert.equal(ray([-.691,1.08,12],[0,0,-1]).length,0,'Ahşap yapı altı açık');
  assert(high(0,0)>6,id+' köşk çatısı');
 }
 if(id==='yenisehir-postinpus'){
  assert.equal(ray([0,1.129,9],[0,0,-1],7.4).length,0,'Zâviye sofası açık');
  assert(high(0,0)>6,id+' merkez kubbe');
 }
 if(id==='kutahya-ulu')assert.equal(ray([-.231,1.245,10],[0,0,-1],7).length,0,'Ulucami kapı ekseni');
 for(const group of [root,solid])for(const child of group.children){child.geometry.dispose();child.material.dispose()}
}
atlas.dispose();
function expect(city,year,yes,no=[]){
 const places=chart(maps[city],year).places.map(p=>p.model);
 for(const model of yes)assert(places.includes(city+'-'+model),city+' '+year+' '+model);
 for(const model of no)assert(!places.includes(city+'-'+model),city+' '+year+' '+model);
}
expect('yenisehir',1302,['karargah','saray'],['ulu','postinpus','bali','cinarli']);
expect('yenisehir',1481,['ulu','postinpus'],['karargah','bali','cinarli']);
expect('yenisehir',1550,['bali','cinarli']);
expect('kutahya',1381,['vacidiye','kursunlu'],['ulu','yakub']);
expect('kutahya',1414,['ulu','yakub']);
expect('manisa',1390,['saruhan','ulu'],['saray','sultan','sifa']);
expect('manisa',1451,['saray'],['sultan','sifa']);
expect('manisa',1523,['sultan'],['sifa']);
expect('manisa',1539,['sifa']);
expect('sivas',1400,['kale','ulu','cifte']);
expect('sivas',1401,['gok','buruciye'],['kale','ulu','cifte']);
expect('sivas',1514,['kale','ulu','cifte']);
expect('sivas',1534,['sifaiye']);
if(process.argv.includes('--ayrinti'))console.table(metrics);
console.log(siteIds.length+' model, '+bound+' yer bağlantısı, '+source+' kaynaklı ölçü, '+rays+' ışın.');
console.log(total+' üçgen, en yüksek '+peak+'. Y01–Y04 kesitleri, konumlar, malzemeler ve geometri doğrulandı.');
