// Ağ, tarayıcı ve Three.js olmadan şehir kayıtlarıyla deneme.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {chart,traces,inWater} from '../takvim.mjs';
import {district} from './semt.mjs';
import {courtyards} from './arka.mjs';

const json=file=>JSON.parse(readFileSync(new URL(file,import.meta.url),'utf8'));
const cities=readdirSync(new URL('../Sehirler/',import.meta.url))
 .filter(file=>file.endsWith('.json')).sort().map(file=>json('../Sehirler/'+file));
const {footprints}=json('../izler.json');
const models=new Set(['house','house-bursa','house-iznik','house-izmit','cairo-house','vienna-house']);
const sizes=Object.fromEntries(json('../../Plan/plan.json').assets.filter(p=>models.has(p.id)).map(p=>[p.id,p.dimensions]));
assert.equal(cities.length,71);
assert.equal(cities.reduce((n,c)=>n+c.epochs.length,0),188);
assert.deepEqual(new Set(Object.keys(sizes)),models);
const {abs,min,max,hypot,sin,cos}=Math;
const epsilon=1e-7;
const never=['dimbos','bafeus','cimpe','sakarya','karacahisar','pelekanon','mohac','kosova',
 'cirmen','camurlu','deliorman','izladi','silistre','domanic','otlukbeli','caldiran','turnadag','kizilkaya','gordus','dabik'];
const placed=new Set(),used=new Set();
// Geniş kıyı haritalarında büyütülen kale ve iskele simgeleri sokağı
// kapatır. Konutlar ancak gerçek boydaki makette aralarına sığabilir.
const empty=({city:{id},year,inset,places})=>never.includes(id)||['ankara','vidin'].includes(id)&&!inset||
 id==='inegol'&&year<1469||id==='gumulcine'&&year<1383||
 ['varna','preveze','ayasuluk','kostendil'].includes(id)&&!places.some(p=>p.plot)||
 id==='zigetvar'&&year>1566||id==='sogut'&&year<1421||id==='gelibolu'&&year===1354;

// Üretim kodunun metre düzleminden bağımsız olarak harita birimlerinde,
// bir doğru parçasına en yakın noktayı hesapla.
function nearest(lot,coords,closed=false){
 let d=Infinity,u=0,v=0;
 for(let i=1;i<coords.length+(closed?1:0);i++){
  const [a,b]=coords[i-1],[x,z]=coords[i%coords.length];
  const dx=x-a,dz=z-b;
  const t=max(0,min(1,((lot.x-a)*dx+(lot.z-b)*dz)/(dx*dx+dz*dz||1)));
  const x1=a+dx*t-lot.x,z1=b+dz*t-lot.z,dist=hypot(x1,z1);
  if(dist<d){d=dist;u=x1;v=z1}
 }
 return {d,u,v};
}
const radius=p=>hypot(p.width,p.depth)/2;
function checkBoundary(m,lots,name){
 const check=(prefix,inside)=>{
  const wall=m.walls.find(w=>w.name.startsWith(prefix));
  assert.ok(wall,name+' sınır eksik '+prefix);
  assert.deepEqual(wall.coords[0],wall.coords.at(-1),name+' eksik çevrim');
  for(const p of lots)assert.equal(inWater(p.x,p.z,[wall.coords]),inside,name+' sınır '+prefix);
 };
 switch(m.city.id){
  case 'bilecik':check('Kaya üzerinde',false);break;
  case 'izmit':check('İçkale',false);break;
  case 'gelibolu':check('İç kale',false);break;
  case 'bursa':if(m.year<1340)check('Hisar çevresi',true);break;
  case 'filibe':if(m.year<1411)check('Üç Tepeler',true);break;
  case 'sofya':if(m.year<1382.5)check('Sredets',true);break;
  case 'iznik':check('Nikaia',true);break;
  case 'konya':check('İç kale',false);check('Selçuklu dış',true);break;
  case 'zigetvar':if(m.year===1566)check('Eski Şehir palankası',true);break;
  case 'viyana':check('Ringmauer',true);break;
 }
}
function inspect(m,street,rear=[]){
 const lots=street.concat(rear);
 const name=m.city.id+' '+m.year+(m.inset?' yakın':'');
 const s=m.scale;
 assert.equal(lots.length===0,empty(m),name+' görünürlük');
 assert.ok(street.length<=108&&rear.length<=420,name+' üst sınır');
 if(lots.length)placed.add(m.city.id);
 checkBoundary(m,lots,name);
 for(let i=0;i<lots.length;i++){
  const p=lots[i],tag=name+' / '+i;
  const r=radius(p);
  assert.ok([p.x,p.z,p.yaw,p.width,p.depth].every(Number.isFinite),tag+' sayı');
  if(p.anchor){
   assert.ok(p.width>=8*s&&p.width<=12*s&&p.depth>=7*s&&p.depth<=12*s,tag+' arka ev');
   assert.ok(street.some(a=>a.x===p.anchor[0]&&a.z===p.anchor[1]||hypot(a.x-p.anchor[0],a.z-p.anchor[1])<epsilon),tag+' ana konut');
  }else{
   assert.ok(models.has(p.model),tag);
   used.add(p.model);
   assert.deepEqual(Object.keys(p).sort(),['depth','model','width','x','yaw','z']);
   assert.ok(p.width>=8*s&&p.width<=15*s&&p.depth>=8*s&&p.depth<=15*s,tag+' boyut');
   const [w,d]=sizes[p.model];
   assert.ok(abs(p.width/p.depth-w/d)<epsilon,tag+' oran');
  }
  for(let j=0;j<i;j++){
   const q=lots[j];
   assert.ok(hypot(p.x-q.x,p.z-q.z)>=r+radius(q)+s-epsilon,tag+' ev aralığı');
  }
  assert.ok(!inWater(p.x,p.z,m.seas),tag+' karada olmalı');
  for(const poly of m.seas)assert.ok(nearest(p,poly,true).d>=r+2*s-epsilon,tag+' kıyı');
  for(const q of m.streams)assert.ok(nearest(p,q.coords).d>=r+((q.width||20)*.5+2)*s-epsilon,tag+' akarsu');
  for(const q of m.walls)assert.ok(nearest(p,q.coords).d>=r+7*s-epsilon,tag+' sur');
  for(const a of m.places){
   const keep=r+.71*a.symbolSize+2*s;
   assert.ok(hypot(a.x-p.x,a.z-p.z)>=keep-epsilon,tag+' konum '+a.id);
   if(/Cami|Mescit|Kilise|Katedral|Türbe|Saray/.test(a.name)){
    const core=r+.71*a.symbolSize+15*s;
    assert.ok(hypot(a.x-p.x,a.z-p.z)>=core-epsilon,tag+' avlu '+a.id);
   }
   if(a.plot?.extent>0)assert.ok(hypot(a.plot.x-p.x,a.plot.z-p.z)>=keep-epsilon,tag+' merkez '+a.id);
   for(const line of a.footprint?.lines||[])assert.ok(nearest(p,line).d>=r+2*s-epsilon,tag+' ölçülü iz '+a.id);
  }
  let best=Infinity,facing=Infinity;
  for(const road of m.roads){
   const {d,u,v}=nearest(p,road.coords);
   assert.ok(d>=r+5*s-epsilon,tag+' yol '+road.name);
   best=min(best,d);
   if(!road.kind&&(u*sin(p.yaw)+v*cos(p.yaw))/d>.996)facing=min(facing,d);
  }
  if(!p.anchor)assert.ok(best<18*s&&facing-best<=.005*s,tag+' cephenin yerleşim yoluna bakışı');
 }
}

// İkinci koşuda fiziksel boyutlar için bağımsız bir yük örneği kullan.
// Bunlar tarihî yapı ölçüsü değildir. Gerçek ölçüler Maket'te atanır.
function sample(city,year,inset){
 const m=traces(chart(city,year,inset),footprints,true);
 for(const [i,p] of m.places.entries()){
  const extent=p.model?(p.footprint?.span||22+i%6*4):8;
  p.symbolSize=extent*m.scale;
  if(p.model)p.plot={extent:p.symbolSize,x:p.x+(i%3-1)*4*m.scale,z:p.z+(i%5-2)*2*m.scale};
 }
 return m;
}
let cutCount=0,active=0,total=0,sampleTotal=0,peak=0;
for(const city of cities){
 const result=[];
 for(const {year} of city.epochs)for(const inset of city.inset?[false,true]:[false]){
  const m=chart(city,year,inset);
  const snapshot=JSON.stringify(m);
  const lots=district(m);
  assert.equal(JSON.stringify(m),snapshot,city.id+' girdisi değişti');
  assert.deepEqual(district(m),lots,city.id+' tekrarlanabilirlik');
  const reordered={...m,roads:[...m.roads].reverse(),walls:[...m.walls].reverse(),places:[...m.places].reverse()};
  assert.deepEqual(district(reordered),lots,city.id+' kayıt sırasından etkileniyor');
  inspect(m,lots);
  const withPlots=sample(city,year,inset);
  const proposal=district(withPlots);
  const rear=courtyards(withPlots,proposal);
  assert.deepEqual(rear,courtyards(withPlots,[...proposal].reverse()),city.id+' avlu sırası');
  inspect(withPlots,proposal,rear);
  peak=max(peak,lots.length,proposal.length);
  total+=lots.length;sampleTotal+=proposal.length;
  cutCount++;if(lots.length)active++;
  result.push(lots.length);
 }
 console.log(city.id.padEnd(14),result.join(' '));
}
assert.equal(placed.size,51);
assert.deepEqual(used,models);
assert.equal(cutCount,190);
const get=(id,year)=>chart(cities.find(c=>c.id===id),year);
const count=(id,year)=>district(get(id,year)).length;
assert.ok(count('bursa',1340)>count('bursa',1326));
assert.ok(count('bursa',1421)>count('bursa',1340));
assert.ok(count('izmit',1523)>count('izmit',1337));
assert.ok(count('filibe',1450)>count('filibe',1363));
assert.ok(count('edirne',1444)>count('edirne',1365));
assert.ok(count('istanbul',1557)>count('istanbul',1453));
assert.ok(count('inegol',1469)>count('inegol',1299));
assert.ok(count('gumulcine',1383)>count('gumulcine',1365));
assert.ok(count('adana',1501)>count('adana',1488));
assert.equal(get('vidin',1396).roads.length,0);
assert.ok(chart(cities.find(c=>c.id==='vidin'),1396,true).roads.some(r=>r.nearOnly));
const nicea=get('iznik',1331);
assert.deepEqual(district({...nicea,roads:[]}),[]);
assert.deepEqual(district({...nicea,walls:[]}),[]);
assert.deepEqual(district({...nicea,city:{...nicea.city,regional:true}}),[]);
assert.deepEqual(district({...nicea,roads:nicea.roads.map(r=>({...r,kind:'bridge'}))}),[]);
assert.deepEqual(district({...nicea,seas:[[[-80,-80],[80,-80],[80,80],[-80,80]]]}),[]);
// Maket merkezinin yer işaretinin dışına kayması ayrı bir tampon gerektirir.
const first=district(nicea)[0],s=nicea.scale;
const shifted={...nicea,places:[...nicea.places,{id:'ornek',name:'Konut deneyi',x:80,z:80,
 symbolSize:30*s,plot:{x:first.x,z:first.z,extent:30*s}}]};
for(const p of district(shifted)){
 assert.ok(hypot(p.x-first.x,p.z-first.z)>=radius(p)+(30*.71+2)*s-epsilon,'Kaymış yapıya çok yakın');
}
console.log(placed.size+' şehir, '+cutCount+' görünüm, '+active+' etkin. En çok '+peak+' konut.');
console.log('Simge ölçeğinde '+total+', deneme boyutlarında '+sampleTotal+' yerleşim denetlendi.');
