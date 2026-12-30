// Tarihî atlasın kayıtlarını ve her takvim geçişini ağ olmadan sına.
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from '../../Kaynak/oyun3d/node_modules/esbuild/lib/main.js';
import {chart,traces,historyFor,validAt,projection,separation,inWater} from './takvim.mjs';
import {monuments} from '../Mekan/tarih.mjs';
import {evidence,shifts} from './okuma.mjs';
import {matchPlan,checkPlan,plansFor} from './esleme.mjs';

const here=fileURLToPath(new URL('.',import.meta.url));
const json=async path=>JSON.parse(await readFile(new URL(path,import.meta.url),'utf8'));
const files=async dir=>(await readdir(here+dir)).filter(p=>p.endsWith('.json')).map(f=>f.slice(0,-5)).sort();
// Tarayıcıdaki paketleyicinin gerçek JSON kayıtlarını denetle.
async function readModule(name){
 const result=await build({entryPoints:[here+name],bundle:true,format:'esm',write:false});
 return import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'))
}
const {cities,preferred}=await readModule('sehirler.mjs'),{dataset,intervals}=await readModule('kot.mjs');
const {footprints,credit}=await json('izler.json');
const {assets,missions}=await json('../Plan/plan.json');
const catalog=new Set([...assets.filter(a=>a.category!=='hanedan'),...monuments].map(a=>a.id));
const scenes=new Set(missions.map(m=>m.scene));
const names=Object.keys(cities).sort();
assert.deepEqual(await files('Sehirler'),names);
assert.deepEqual(await files('Yukseklik'),names);
for(const bag of [preferred,dataset,intervals])assert.deepEqual(Object.keys(bag).sort(),names);
assert.match(credit,/OpenStreetMap.*ODbL/);
const counts={maps:0,dates:0,places:0,known:0,rough:0,symbols:0,links:0,lines:0,plans:0,anchors:0};
const models=new Set(),boundaries=new Set(),urls=new Set();
const finite=Number.isFinite;
function point(p,label){
 assert.ok(Array.isArray(p)&&p.length===2&&p.every(finite)&&p[0]>0&&p[0]<90&&p[1]>0&&p[1]<180,label)
}
function distinct(items,who){
 const indices=new Set();
 for(const {id} of items){
  assert.match(id,/^[\w-]+$/,who+' '+id);
  assert.ok(!indices.has(id),who+' yinelenen '+id);
  indices.add(id)
 }
 return indices
}
function registrations(city,ids){
 const estimates=new Map();
 for(const reg of plansFor(city)){
  assert.ok(ids.has(reg.source));
  assert.ok(reg.method==='affine'&&reg.unit==='px'&&reg.anchors.length>=3);
  counts.plans++;counts.anchors+=reg.anchors.length;
  const {fit,rms,skipped,predictiveRms}=checkPlan(reg);
  assert.ok(reg.frame&&reg.anchors.every(p=>p.name&&p.point.every(Number.isFinite)&&p.pixel.every(Number.isFinite)));
  assert.ok(reg.anchors.length>=4&&Number.isFinite(predictiveRms)&&skipped.every(Number.isFinite),city.id+' · çapraz kontrol');
  assert.ok(predictiveRms+1e-6>=rms,city.id+' · kestirim hatası');
  assert.ok(Math.abs(rms-reg.rms)<.051,city.id+' · '+rms);
  for(const [id,pixel] of Object.entries(reg.points)){
   if(!estimates.has(id))estimates.set(id,[]);
   estimates.get(id).push(fit(pixel))
  }
 }
 for(const [id,points] of estimates){
  const mid=[0,1].map(i=>points.reduce((a,b)=>a+b[i],0)/points.length);
  const p=city.places.find(p=>p.id===id);
  assert.ok(p&&Math.hypot(...projection(mid)(p.point))<.25,city.id+' · '+id+' plan dönüşümü')
 }
}
const waterModels=new Set(['sziget-bridge','bagdat-bridge','maiden-fort','euripus-crossing','euripus-pontoon',
 'preveza-bastarda','preveza-fusta','preveza-galleon','adana-kopru']);
for(const [id,city] of Object.entries(cities)){
 assert.equal(city.id,id);
 counts.maps++;
 assert.ok(city.name&&city.note&&city.epochs.length>0&&city.places.length>0,id);
 point(city.center,id);
 const ids=distinct(city.sources,id+' kaynak');
 for(const s of city.sources){
  assert.ok(s.title&&['https:','http:'].includes(new URL(s.url).protocol),id+' · '+s.id);
  urls.add(s.url)
 }
 const checkRefs=(refs,label)=>{
  assert.ok(refs?.length>0,label+' dayanağı eksik');
  for(const ref of refs)assert.ok(ids.has(ref),label+' · '+ref)
 };
 registrations(city,ids);
 distinct(city.places,id+' konum');
 for(const p of city.places){
  const label=id+' · '+p.id;
  point(p.point,label);checkRefs(p.sources,label);
  assert.ok(p.name&&p.note&&finite(p.yaw),label);
  assert.ok(['konum','yaklaşık','temsili'].includes(p.accuracy),label);
  counts.places++;counts[({'konum':'known','yaklaşık':'rough','temsili':'symbols'})[p.accuracy]]++;
  if(p.osm)assert.match(p.osm,/^(node|relation|way)\/\d+$/,label);
  if(p.model){
   assert.ok(catalog.has(p.model),label+' · '+p.model);
   models.add(p.model)
  }
  assert.ok(city.epochs.some(e=>validAt(p,e.year)),label+' takvimde yok');
  if(p.from!=null)assert.ok(finite(p.from)&&validAt(p,p.from)&&!validAt(p,p.from-.01),label);
  if(p.to!=null)assert.ok(finite(p.to)&&!validAt(p,p.to)&&validAt(p,p.to-.01),label);
 }
 for(const line of [...city.roads||[],...city.rivers||[],...city.walls||[]]){
  counts.lines++;
  assert.ok(line.name&&line.points.length>1,id);
  line.points.forEach(p=>point(p,id+' · '+line.name));
  assert.ok(city.epochs.some(e=>validAt(line,e.year)),id+' · '+line.name+' takvimde yok');
  checkRefs(line.sources,id+' · '+line.name)
 }
 for(const area of city.water||[]){
  assert.ok(area.length>=3);area.forEach(p=>point(p,id))
 }
 for(const line of city.waterNotes||[])checkRefs(line.sources,id);
 const dem=dataset[id];
 assert.equal(dem.city,id);
 assert.deepEqual(dem.center,city.center);
 assert.ok(dem.tiles.length&&dem.credit.includes('Mapzen')&&intervals[id]>0,id);
 assert.equal(dem.grid,221);assert.equal(dem.rows.length,dem.grid);
 for(const row of dem.rows)assert.ok(row.length===dem.grid&&row.every(v=>finite(v)&&v>=-500&&v<9000),id);
 assert.ok(city.epochs.some(e=>e.year===preferred[id]),id+' başlangıcı');
 let last=-Infinity;
 for(const e of city.epochs){
  counts.dates++;
  const title=id+' · '+e.year;
  assert.ok(e.label&&e.year>last&&scenes.has(e.scene),title+' → '+e.scene);
  const map=traces(chart(city,e.year),footprints,true);
  const outlines=traces(chart(city,e.year),footprints,false);
  assert.ok(Math.abs(dem.radius*map.scale-89)<.001,title+' arazi ölçüsü');
  assert.deepEqual(map.epoch,e);
  assert.ok(map.places.some(p=>p.id===e.focus),title+' odak');
  assert.equal(map.places.length,outlines.places.length);
  const unique=new Set();
  map.places.forEach((p,i)=>{
   const q=outlines.places[i];
   const info=title+' · '+p.id;
   const key=p.point.join(',');
   assert.ok(!unique.has(key),info+' çakışan işaret');unique.add(key);
   assert.ok(p.id===q.id&&p.x===q.x&&p.z===q.z,info);
   assert.ok([p.x,p.z].every(x=>finite(x)&&Math.abs(x)<=31.001)&&p.symbolSize>0,info);
   if(p.model&&inWater(p.x,p.z,map.seas))assert.ok(waterModels.has(p.model),info+' su üzerinde');
   if(q.footprint){
    assert.equal(q.accuracy,'konum',info);
    assert.ok(q.footprint.span>0&&q.footprint.lines.length>0,info);
    boundaries.add(p.osm)
   }
   assert.equal(separation(map,map.places[0],p),separation(outlines,outlines.places[0],q))
  });
  const [,ref]=evidence(city,e.year);checkRefs(ref.split(' '),title);
  const changes=shifts(map);
  if(finite(last)){
   assert.equal(changes.previous.year,last);
   for(const {place,was} of changes.changes){
    assert.ok(validAt(place,e.year)&&!validAt(place,last));
    if(was){assert.ok(!validAt(was,e.year)&&validAt(was,last));assert.deepEqual(was.point,place.point)}
   }
  }else assert.equal(changes,undefined);
  last=e.year
 }
}
for(const {id} of monuments)assert.ok(models.has(id),id+' haritalarda yer almıyor');
assert.deepEqual([...boundaries].sort(),Object.keys(footprints).sort());
for(const {scene} of missions)if(historyFor(cities,scene))counts.links++;
assert.throws(()=>matchPlan({anchors:[0,1,2].map(n=>({pixel:[n,n],point:[0,n]}))}),/aynı doğru/);
const corners=[[0,0],[0,1],[1,0],[1,1]].map(([x,y],i)=>({pixel:[x,y],point:[30+x,41-y+(i===3?.03:0)]}));
const testPlan=checkPlan({anchors:corners,meters:[100,100]});
assert(Math.abs(testPlan.predictiveRms-3)<1e-8&&Math.abs(testPlan.rms-.75)<1e-8);
assert.equal(checkPlan({anchors:corners.slice(0,3),meters:[1,1]}).predictiveRms,null);
function expect(id,y,yes,no=[]){
 const map=chart(cities[id],y);
 assert.ok(map.epoch,id+' · '+y);
 const ids=new Set(map.places.map(p=>p.id));
 for(const p of yes)assert.ok(ids.has(p),id+' · '+y+' konum eksik '+p);
 for(const p of no)assert.ok(!ids.has(p),id+' · '+y+' erken/geç yapı '+p);
 return map
}
expect('bursa',1326,['gumus','bey'],['ulu','turbe','yesil','koza']);
expect('bursa',1400,['ulu'],['yesil']);
const bursa=expect('bursa',1421,['ulu','yesil','turbe'],['koza']);
const meters=separation(bursa,...['ulu','yesil'].map(id=>bursa.places.find(p=>p.id===id)));
assert.ok(Math.abs(meters-1104)<1,'Bursa mesafesi '+meters);
expect('iznik',1302,['kilise'],['ayasofya','nilufer']);
const shoreGate=cities.iznik.places.find(p=>p.id==='gol');
const coastRoad=cities.iznik.roads.find(p=>p.name==='Göl–Lefke yolu').points;
assert.deepEqual(shoreGate.point,coastRoad[0]);
assert(cities.iznik.walls[0].points.some(point=>point.every((d,i)=>d===shoreGate.point[i])));
const refs=plansFor(cities.iznik).map(r=>matchPlan(r).fit(r.points.gol));
assert.equal(refs.length,2);
const between=Math.hypot(...projection(refs[0])(refs[1]));
assert(between>14&&between<15);
expect('iznik',1336,['ayasofya','medrese'],['kilise','nilufer']);
expect('gelibolu',1354,['gedik'],['zincir','cekek']);
expect('gelibolu',1422,['zincir','cekek','azeb'],['gedik']);
expect('istanbul',1452,['rumeli','anadolu'],['zincir','nakil']);
const siege=expect('istanbul',1453,['zincir','nakil','aya'],['aya-fatih','fatih']);
for(const kind of ['chain','portage'])assert.ok(siege.roads.some(r=>r.kind===kind));
const after=expect('istanbul',1453.5,['aya-fatih'],['aya','zincir','nakil']);
assert.ok(after.roads.every(r=>!['chain','portage'].includes(r.kind)));
expect('istanbul',1463,['fatih-insa'],['fatih','suleyman']);
expect('istanbul',1520,['tersane'],['ibrahim','mihrimah','haseki']);
expect('istanbul',1534,['ibrahim'],['barbaros','mihrimah']);
expect('istanbul',1547,['barbaros','mihrimah'],['haseki']);
expect('istanbul',1550,['suleyman-insa'],['suleyman','haseki']);
expect('istanbul',1557,['suleyman','haseki'],['suleyman-insa']);
function checkLevel(city,model,stages){
 for(const [year,level] of stages){
  const point=chart(cities[city],year).places.find(p=>p.model===model);
  assert.ok(point,city+' · '+year+' · '+model);
  assert.equal(point.level??1,level,model+' · '+year+' · dönem görünümü')
 }
}
checkLevel('istanbul','sphendone',[[1422,1],[1479,1],[1505,2],[1547,2],[1550,3],[1566,3]]);
checkLevel('belgrad','belgrade-church',[[1456,1],[1521,1],[1521.5,2]]);
for(const id of ['buda-matthias','buda-dominican'])checkLevel('budin',id,[[1541,1],[1541.5,2]]);
expect('belgrad',1456,['zindan'],['liman-kule']);
expect('belgrad',1521,['liman-kule'],['kilise-cami']);
expect('bagdat',1534,['kopru','geylani-ilk'],['ic-kale']);
expect('bagdat',1534.5,['ic-kale','geylani'],['geylani-ilk']);
console.log(counts.maps+' coğrafya, '+counts.dates+' kesit, '+counts.places+' kayıt ('+counts.known+' bilinen, '+counts.rough+' yaklaşık, '+counts.symbols+' temsilî), '+counts.lines+' çizgi.');
console.log(counts.plans+' plan, '+counts.anchors+' dayanak, '+boundaries.size+' yapı izi, '+urls.size+' farklı kaynak adresi.');
console.log(counts.links+' sahne bağlantısı, '+models.size+' farklı model, Ulu Cami – Yeşil Cami '+meters.toFixed(1)+' m.');
