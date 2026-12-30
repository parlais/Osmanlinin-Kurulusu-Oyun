// Çevrimdışı. Bölüm sırasını, çift merkezleri ve harita katmanlarını denetle.
import assert from 'node:assert/strict';
import {monuments} from '../../Mekan/tarih.mjs';
import {regionalInland} from './cografya.mjs';
import {returnStop,missionRoute} from './menzil.mjs';
import fs from 'node:fs';
import {campaigns} from './menzil.mjs';
import {chart,validAt,separation} from '../takvim.mjs';
import {greatCircle,regionProjection,regionalGrid,regionalWater} from './cografya.mjs';
const read=path=>JSON.parse(fs.readFileSync(new URL(path,import.meta.url),'utf8'));
const plan=read('../../Plan/plan.json'),region=read('bolge.json');
const cities=Object.fromEntries(fs.readdirSync(new URL('../Sehirler/',import.meta.url)).filter(n=>n.endsWith('.json')).map(name=>[name.slice(0,-5),read('../Sehirler/'+name)]));
const book=campaigns(cities,plan);
const waters=read('sular.json');
const allowed=new Set([...plan.assets,...monuments].filter(a=>a.category!=='hanedan').map(a=>a.id));
const years=[1280,1326,1362,1389,1402,1413,1421,1451,1481,1512,1520];
const finite=point=>point.length===2&&point.every(Number.isFinite);
assert.deepEqual(book.epochs.map(e=>e.year),years);
assert.deepEqual(Object.keys(book.links).sort(),plan.missions.map(m=>m.scene).sort());
assert.equal(Object.keys(book.links).length,120);
assert.equal(new Set(book.places.map(p=>p.id)).size,book.places.length);
assert.equal(waters.lakes.length,28);
assert.equal(waters.rivers.length,56);
assert(!waters.rivers.some(([name])=>/canal|kanal/i.test(name)));
assert(!waters.lakes.some(([name])=>/baraj|reservoir/i.test(name)));
assert(Math.abs(greatCircle([0,180],[0,-179])-111195)<1);
function gridOK({rows,grid,radius}){
 assert(radius>0&&grid>100&&rows.length===grid);
 assert(rows.every(row=>row.length===grid&&row.every(Number.isFinite)));
 assert(rows.some(row=>row.some(h=>h>10)));
}
let links=0,pairs=0,deep=0;
for(const e of book.epochs){
 const map=chart(book,e.year),v=map.city;
 const project=regionProjection(v.center);
 const src=new Set(v.sources.map(s=>s.id));
 assert(v.regional&&v.id==='seferler'&&v.label===e.label);
 assert.deepEqual(map.places.map(p=>p.id),book.places.filter(p=>validAt(p,e.year)).map(p=>p.id));
 assert(map.places.some(p=>p.id===e.focus));
 assert(src.size===v.sources.length&&v.sources.every(s=>/^https?:/.test(new URL(s.url).protocol)));
 const seen=new Set();
 for(const [i,p] of map.places.entries()){
  assert(p.name&&p.note&&p.sources.length&&p.sources.every(s=>src.has(s)),p.name);
  assert(['konum','temsili','yaklaşık'].includes(p.accuracy));
  assert(!p.model||allowed.has(p.model),String(p.model));
  assert(finite(p.point)&&Math.abs(p.x)<32&&Math.abs(p.z)<32&&p.symbolSize>0);
  const xy=project(p.point),back=project.inverse(...xy);
  assert(greatCircle(back,p.point)<.001);
  assert(Math.abs(Math.hypot(...xy)-greatCircle(v.center,p.point))<.001);
  for(const q of map.places.slice(i+1)){
   const d=separation(map,p,q);
   assert(d>1000&&Math.abs(d-separation(map,q,p))<.001,p.name+' · '+q.name);
   pairs++
  }
  assert(p.chapters.length>0);
  for(const ref of p.chapters){
   const match=v.chapter.find(m=>m.scene===ref.scene);
   assert(match&&match.name===ref.name&&match.id===ref.number&&match.period===e.period);
   assert(book.links[ref.scene].some(r=>r.spot===p.id&&r.year===e.year&&r.name===p.name));
   assert(!seen.has(ref.scene+'|'+p.id));
   seen.add(ref.scene+'|'+p.id);
   links++;
   assert(ref.city&&ref.spot&&Number.isFinite(ref.year),ref.scene);
   const target=chart(cities[ref.city],ref.year);
   assert(target.epoch&&target.places.some(q=>q.id===ref.spot),ref.scene);
   const r=returnStop(book,ref.city,ref.year,ref.scene,ref.spot);
   assert.equal(r.spot,p.id);
   assert.equal(r.year,e.year);
   deep++
  }
 }
 assert.deepEqual(new Set(v.places.flatMap(p=>p.chapters.map(r=>r.scene))),new Set(v.chapter.map(m=>m.scene)));
 gridOK(regionalGrid(map,region.elevation));
 const sea=regionalWater(map,region.sheets);
 const {parts,streams,names}=regionalInland(map,waters);
 assert(sea.length&&streams.length&&parts.length);
 for(const {ring,holes} of [...parts,...sea]){
  for(const line of [ring,...holes])assert(line.length>=3&&line.every(finite))
 }
 for(const {coords} of streams)assert(coords.length>1&&coords.every(finite));
 if(e.year===1280){
  assert(parts.some(p=>p.name==='İznik Gölü')&&names.some(p=>p.name==='İznik Gölü'));
  assert(streams.some(f=>f.name==='Sakarya Nehri'));
 }
 if(e.year===1520){
  const point=id=>map.places.find(p=>p.id==='s10-'+id);
  assert(Math.abs(separation(map,point('viyana'),point('bagdat'))-2855000)<1500);
 }
}
assert(!returnStop(book,'bursa',1491,'bursa'));
for(const m of plan.missions){
 assert.equal(missionRoute(book,plan.missions,m.id,'sahne').s,m.scene);
 for(const key of ['harita','sefer']){
  const {h,y,spot}=missionRoute(book,plan.missions,m.id,key);
  const map=chart(h==='seferler'?book:cities[h],y);
  const p=map.places.find(p=>p.id===spot);
  assert(p&&(h!=='seferler'||p.chapters.some(c=>c.scene===m.scene)),m.id);
  if(key==='sefer')assert.equal(h,'seferler')
 }
}
for(const mission of ['sahkulu','manisa-haberi','sivas-amasya','iki-merkez','irakeyn','sina','modon-koron','kili-akkirman']){
 assert.equal(book.links[mission].length,2,mission)
}
assert.equal(links,128);
assert.equal(deep,links);
const vidin=chart(cities.vidin, cities.vidin.epochs[0].year, true);
assert(vidin.inset&&vidin.places.length===4&&vidin.epoch.focus==='babavida');
const vidinGrid=read('../Yukseklik/vidin.json');
gridOK(vidinGrid);gridOK(vidinGrid.inset);
assert.deepEqual(vidin.city.center,vidinGrid.inset.center);
const detail=chart(cities.ankara,1402,true);
assert(detail.inset&&detail.places.length===7&&detail.epoch.focus==='akkale');
const elevation=read('../Yukseklik/ankara.json');
gridOK(elevation);gridOK(elevation.inset);
assert.deepEqual(detail.city.center,elevation.inset.center);
console.log(years.length,'dönem,',book.places.length,'durak, 120 bölüm,',links,'bölüm bağlantısı,',deep,'ayrıntılı harita bağlantısı.');
console.log(pairs,'mesafe çifti, 11 yükseklik ızgarası, kıyı ve iç sular, Ankara ve Vidin iç planları doğrulandı.');
