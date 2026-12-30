// Ana envanter, dönem atölyeleri, coğrafya ve fiilî oynanış sahneleri.
// Salt okunur kaynaklar. Ürün dizini ve kök açılış sayfası buradan türetilir.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {periods as phases} from '../Mekan/evreler.mjs';
import {hasStudioVariant,variants} from '../Tripo/urunler.mjs';
import {monuments} from '../Mekan/tarih.mjs';
import {adapt} from './anitsahneleri.mjs';
import {suburbs} from '../Atolye/mahalle.mjs';
import {validAt} from '../Tarih/takvim.mjs';
import {campaigns} from '../Tarih/Seferler/menzil.mjs';

const base=new URL('../../',import.meta.url);
const file=p=>new URL(p,base);
const read=p=>fs.readFileSync(file(p),'utf8');
const json=p=>JSON.parse(read(p));
const record=(p,data)=>{
 if(process.argv.includes('--kontrol'))assert(read(p)===data,p+' güncel değil');
 else fs.writeFileSync(file(p),data)
};
const sha=raw=>createHash('sha256').update(raw).digest('hex');
const plan=json('Varliklar/Plan/plan.json'),layout=json('Varliklar/Plan/yerlesim.json');
const cast=json('Varliklar/Hareket/dizin.json');
const records=[...plan.assets,...monuments];
const dimensions=Object.fromEntries(records.filter(r=>r.dimensions).map(r=>[r.id,r.dimensions]));
const categories={mekan:'Yapı',donem:'Tarihî yapı',esya:'Nesne',kadro:'Kadro',hanedan:'Hükümdar çizimi'};
const models=new Set(),sheets=new Map();
function inspect(path,label,url){
 const raw=fs.readFileSync(file(path));
 assert.equal(raw.toString('ascii',0,4),'glTF',path);
 assert.equal(raw.readUInt32LE(4),2);
 assert.equal(raw.readUInt32LE(8),raw.length);
 const gltf=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)));
 let triangles=0;
 for(const mesh of gltf.meshes)for(const p of mesh.primitives){
  assert((p.mode??4)===4);
  triangles+=gltf.accessors[p.indices??p.attributes.POSITION].count/3
 }
 assert(Number.isInteger(triangles)&&triangles>0&&gltf.materials?.length,path);
 assert(!gltf.images?.some(q=>q.uri)||gltf.images.every(q=>!q.uri||q.uri.startsWith('data:')),path);
 assert(!models.has(path));models.add(path);
 return {label,path,url,triangles,textures:gltf.images?.length??0,bytes:raw.length,sha256:sha(raw)}
}
function sheet(path){
 if(!path.startsWith('Varliklar/'))path='Varliklar/'+path;
 if(!sheets.has(path)){
  const raw=fs.readFileSync(file(path));
  assert.equal(raw.toString('ascii',1,4),'PNG');
  sheets.set(path,{path,width:raw.readUInt32BE(16),height:raw.readUInt32BE(20),bytes:raw.length,sha256:sha(raw)})
 }
 return path
}
const collection=records.map(r=>{
 const {name,id,category,slot}=r,royal=category==='hanedan';
 const refs=r.references.map(sheet),files=[];
 const open='Varliklar/Sehirler.html#',key=encodeURIComponent(id);
 const preview=open+'a='+key,art=open+'r='+key;
 if(royal)assert(!r.model&&!r.targetModel&&r.portrait?.approval===false,id);
 else{
  files.push(inspect(r.category==='donem'?'Varliklar/GLB/Donem/'+id+'.glb':r.model,r.upgrades?.length?'1. kademe':id==='horse'?'Tripo':hasStudioVariant(id)?'Hafif':phases[id]?.names[0]||'Ana model',preview+(hasStudioVariant(id)?'&variant=local':'')));
  for(const {level,model} of r.upgrades||[])files.push(inspect(model,level+'. kademe',preview+'&level='+level));
  for(const [i,name] of (phases[id]?.names||[]).entries()){
   if(i)files.push(inspect('Varliklar/GLB/Evre/'+id+'-'+(i+1)+'.glb',name,preview+'&level='+(i+1)))
  }
  if(r.alternative)files.push(inspect(r.alternative.model,'Tripo',preview+'&variant=tripo'))
  if(hasStudioVariant(id)||id==='ali')files.reverse();
 }
 assert(refs.length&&categories[category],id);
 const motion=cast[id];
 if(motion)assert(category==='kadro' && motion.name===name && motion.id===id);
 return {id,name,category,group:categories[category],slot,refs,files,art,scenes:[],maps:[],
  ...(motion?{motion:{path:'Varliklar/Hareket/GLB/'+id+'.glb',studio:'Varliklar/Hareket/Studio/'+id+'.glb',
   url:'Varliklar/Hareketler.html#'+key,joints:motion.joints,clips:motion.clips,
   ...(motion.fittedFrom?{fittedFrom:motion.fittedFrom}:{})}}:{}),
  ...(royal?{portrait:r.portrait,status:'3B onayı bekleniyor'}:{})}
});
const index=new Map(collection.map(q=>[q.id,q]));
const scenes=plan.missions.map(({id,name,scene,period,area,landscape})=>{
 const adapted=adapt(scene,layout.scenes[scene],dimensions);
 for(const key of new Set([...adapted.placements.map(p=>p.asset),...(suburbs[scene]||[])])){
  assert(index.has(key),scene+' · '+key);
  index.get(key).scenes.push(scene)
 }
 return {id,name,scene,period,area,ref:sheet(landscape.sheet),slot:landscape.slot}
});
const loc='Varliklar/Tarih/Sehirler/';
const cities=Object.fromEntries(fs.readdirSync(file(loc)).filter(n=>n.endsWith('.json')).sort().map(n=>[n.slice(0,-5),json(loc+n)]));
const stopbook=campaigns(cities,plan);
const maps=Object.values(cities).map(c=>{
 const years=c.epochs.map(e=>e.year);
 for(const spot of c.places){
  if(!spot.model)continue;
  const dates=years.filter(y=>validAt(spot,y));
  assert(dates.length>0);
  index.get(spot.model).maps.push({city:c.id,spot:spot.id,name:spot.name,years:dates})
 }
 const scene=({bursa:'bursa-teslim',istanbul:'istanbul-1453',izmit:'izmit',iznik:'iznik-teslim',cimpe:'cimpe',edirne:'edirne-1451',amasya:'amasya',bagdat:'irakeyn',karacahisar:'karacahisar'})[c.id]||
  (scenes.some(q=>q.scene===c.id)?c.id:c.epochs.find(e=>scenes.some(s=>s.scene===e.scene))?.scene);
 assert(scenes.some(q=>q.scene===scene),c.id);
 const places=c.places.map(p=>({
  id:p.id,name:p.name,model:p.model||null,years:years.filter(y=>validAt(p,y)),
  ...(c.inset?.places.includes(p.id)?{inset:true}:{})
 }));
 return {name:c.name,id:c.id,...(c.inset?{inset:c.inset.label}:{}),years:c.epochs.map(e=>[e.year,e.label,scenes.some(q=>q.scene===e.scene)?e.scene:null]),scene,places}
});
const extras=['Arazi/Referans/A01','Arazi/Referans/Doku','Arazi/Referans/Su','Mekan/Referans/Doku','Esya/Referanslar/Doku','Esya/Referanslar/Yaprak','Esya/Referanslar/Marmara','Tarih/Referanslar/Kagit','Tarih/Referanslar/Deniz'];
for(const name of extras)sheet(name+'.png');
const periods=stopbook.epochs.map(e=>({name:e.label,year:e.year,id:e.period}));
for(const item of collection)assert(!item.files.length||item.maps.length||item.scenes.length,'Kullanılmayan model '+item.id);
const catalog={periods,scenes,maps,collection,sheets:[...sheets.values()].sort((a,b)=>a.path<b.path?-1:1)};
assert.equal(collection.length,616);
assert.equal(models.size,629+Object.keys(variants).length);
// Çizimler paralel gelebilir. Katalogda aynı plan anını esas al.
const single=Object.entries(json('Varliklar/Tripo/sira.json')).filter(([id,k])=>
 index.get(id).refs.includes('Varliklar/'+(k.startsWith('K')?'Kadro/Tekil/':'Esya/Referanslar/')+k+'.png'));
for(const id of Object.keys(variants))assert(single.some(([k])=>k===id),id+' tekil çizimi eksik');
assert.equal(sheets.size,137+single.length);
for(const p of fs.readdirSync(file('Varliklar/GLB/'),{recursive:true}).filter(p=>p.endsWith('.glb')))assert(models.has('Varliklar/GLB/'+p.replaceAll('\\','/')),p);
const serialized=JSON.stringify(catalog);
record('Varliklar/Plan/katalog.json',serialized+'\n');
const csv=[['Kimlik','Ad','Tür','Pafta','Sıra','Model','Çeşit','Üçgen','Doku','Bayt','Sahne','Şehir ve yıl','İncele','SHA-256']];
for(const p of collection)for(const m of p.files.length?p.files:[{}])csv.push([p.id,p.name,p.group,p.refs.join(' | '),p.slot,m.path,m.label||p.status,m.triangles,m.textures,m.bytes,p.scenes.join(' | '),p.maps.map(q=>q.city+' / '+q.name+' / '+q.years.join(' ')).join(' | '),m.url||p.art,m.sha256]);
record('Varliklar/Plan/katalog.csv','\ufeff'+csv.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\n')+'\n');
if(!process.argv.includes('--veri')){
 const page=read('Varliklar/Atolye/baslangic.tpl')
  .replaceAll('{{oyuncu}}',Object.keys(cast).length)
  .replaceAll('{{klip}}',Object.values(cast).reduce((n,q)=>n+q.clips.length,0))
  .replaceAll('{{kent}}',maps.length).replaceAll('{{kesit}}',maps.reduce((n,m)=>n+m.years.length,0))
  .replace('{{pafta}}',sheets.size).replace('{{glb}}',models.size)
  .replace('{{model}}',collection.filter(asset=>asset.files.length).length)
  .replace('/* KATALOG */',()=>serialized.replaceAll('<','\\u003c'));
 record('index.html',page)
}
console.log(collection.length,'kayıt,',models.size,'GLB,',sheets.size,'Codex paftası,',csv.length-1,'katalog satırı.');
