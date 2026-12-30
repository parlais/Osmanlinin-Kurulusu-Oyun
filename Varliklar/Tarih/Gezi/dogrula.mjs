// Çevrimdışı denetim. Kent, yakın görünüm ve seferler oyunla aynı chart yolundan geçer.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {chart} from '../takvim.mjs';
import {evidence,journal} from '../okuma.mjs';
import {campaigns} from '../Seferler/menzil.mjs';
import {tours} from './turlar.mjs';

const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
const cityFiles=readdirSync(new URL('../Sehirler/',import.meta.url)).filter(f=>f.endsWith('.json'));
const cities=Object.fromEntries(cityFiles.map(f=>[f.slice(0,-5),read('../Sehirler/'+f)]));
const owners=new Map(),seen=new Set();
const captions=new Set(),sources=new Set();
const counts={epochs:0,insets:0,choices:0,stops:0,places:0,paired:0,insetChoices:0,insetStops:0,insetPlaces:0};
for(const city of Object.values(cities)){
 for(const {year} of city.epochs){
  for(const inset of city.inset?[false,true]:[false]){
   const map=chart(city,year,inset),label=city.id+' '+year+(inset?' • yakın görünüm':'');
   const visible=new Set(map.places.map(p=>p.id));
   Object.freeze(map.places);
   Object.freeze(map);
   const rows=tours(map);
   assert.deepEqual(rows,tours(map),label);
   const [caption,refs]=evidence(map.city,year),ids=refs.split(' ');
   assert(caption&&caption!=='Şehir araştırması'&&!captions.has(caption),label+' • kesite özel okuma');
   captions.add(caption);
   assert(ids.length>=2&&new Set(ids).size===ids.length,label+' • kaynak seçimi');
   for(const id of ids){
    assert(city.sources.some(s=>s.id===id),label+' • kaynaksız öneri '+id);
    sources.add(city.id+'/'+id);
   }
   const html=journal(map,text=>text,labels=>labels.join(' '));
   assert(html.includes('<summary>'+caption+'</summary>')&&html.includes(refs),label+' • defterdeki okuma');
   const limit=city.id==='istanbul'?(year>=1547?6:5):3;
   assert(rows.length>=1&&rows.length<=limit,label);
   assert(rows[0].stops.includes(map.epoch.focus),label+' • ilk tur dönemin odağını içermeli');
   assert.equal(new Set(rows.map(t=>t.id)).size,rows.length,label);
   assert.equal(new Set(rows.map(t=>t.title)).size,rows.length,label);
   const used=new Set();
   for(const row of rows){
    const {id,title,note,stops}=row;
    assert.deepEqual(Object.keys(row).sort(),['id','note','stops','title'],label);
    assert.match(id,/^[a-z0-9]+(?:-[a-z0-9]+)*$/,label);
    assert.equal(owners.get(id)??city.id,city.id,id+' • başka kente ait kimlik');
    owners.set(id,city.id);
    assert(title.trim()===title&&title.length>0&&title.length<=38,title);
    assert.match(note,/^[^.!?\n]+[.!?]$/u,note);
    assert(note.trim()===note&&note.length<=120,note);
    assert(Array.isArray(stops)&&stops.length>=2&&stops.length<=7,label+' • '+id);
    for(const key of stops){
     assert(typeof key==='string'&&visible.has(key),label+' • görünmeyen durak '+key);
     assert(!used.has(key),label+' • iki kez gösterilen durak '+key);
     used.add(key);
     seen.add(city.id+'/'+key);
    }
    if(!inset&&stops.length===2)counts.paired++;
   }
   assert.deepEqual(used,visible,label+' • her görünür durak bir turda yer almalı');
   // Süzülen görünümde tek kalan durak bir tur oluşturmaz.
   assert.deepEqual(tours({...map,places:[map.places[0]]}),[],label);
   assert.deepEqual(tours({...map,city:{...city,regional:true}}),[],label);
   if(inset){
    counts.insets++;
    counts.insetChoices+=rows.length;
    counts.insetStops+=used.size;
    counts.insetPlaces+=visible.size;
    continue
   }
   counts.epochs++;
   counts.choices+=rows.length;
   counts.stops+=used.size;
   counts.places+=visible.size;
  }
 }
 for(const p of city.places)assert(seen.has(city.id+'/'+p.id),city.id+' • hiçbir turda yok '+p.id);
}

const route=(city,year,id,inset=false)=>tours(chart(cities[city],year,inset)).find(t=>t.id===id);
assert.deepEqual(route('vidin',1396,'vidin-kale',true).stops,['babavida','sratsimir']);
assert.deepEqual(route('vidin',1396,'vidin-emanet',true).stops,['petka','panteleimon']);
assert.equal(route('vidin',1396,'vidin-cevre',true),undefined);
assert.deepEqual(route('vidin',1396,'vidin-cevre').stops,['albotin','kalafat']);
assert.deepEqual(route('gumulcine',1365,'gumulcine-dogu').stops,['kapi','dere']);
assert(route('gumulcine',1383,'gumulcine-dogu').stops.includes('imaret'));
assert.deepEqual(route('inegol',1280,'inegol-ova').stops,['kulaca','hisar']);
assert.deepEqual(route('inegol',1487,'inegol-kulliye').stops,['medrese','ishak','turbe']);
assert(route('beysehir',1382,'beysehir-vakif').stops.includes('carsi'));
assert(route('beysehir',1551,'beysehir-vakif').stops.includes('bedesten'));
for(const [year,key] of [[1488,'kilise'],[1501,'eski'],[1541,'eski'],[1558,'yag']])
 assert(route('adana',year,'adana-pazar').stops.includes(key),year+' • çarşıdaki işlev');
assert.equal(route('sam',1518,'sam-tekke'),undefined);
assert.deepEqual(route('sam',1559,'sam-tekke').stops,['selim','tekke']);
assert(!route('halep',1516,'halep-kuzey').stops.includes('kis'));
assert(route('halep',1553,'halep-kuzey').stops.includes('kis'));
assert(!route('aris',1517,'aris-menzil').stops.includes('kale'));
assert(route('aris',1560,'aris-menzil').stops.includes('kale'));
assert.deepEqual(route('akkirman',1484,'akkirman-giris').stops,['tyras','buyuk','sapel','sivil','orta']);
assert.deepEqual(route('iznik',1302,'iznik-kapilar').stops,['istanbul','lefke','yenisehir','gol']);
assert(route('bursa',1491,'bursa-hanlar').stops.includes('koza'));
assert.equal(route('ankara',1402,'cubuk-ova',true),undefined);
assert(route('selanik',1430,'selanik-mese').stops.includes('acheiro'));
assert(route('selanik',1430.5,'selanik-mese').stops.includes('eskicuma'));
assert(route('istanbul',1453,'istanbul-bogaz').stops.includes('zincir'));
assert(!route('istanbul',1453.5,'istanbul-bogaz').stops.includes('zincir'));
assert(route('istanbul',1453.5,'istanbul-merkez').stops.includes('aya-fatih'));
assert.equal(route('istanbul',1534,'istanbul-sinan'),undefined);
for(const year of [1547,1550,1557,1566]){
 const map=chart(cities.istanbul,year);
 assert.deepEqual(tours(map).map(t=>t.id).sort(),['istanbul-bogaz','istanbul-merkez','istanbul-pazar','istanbul-saray','istanbul-sinan','istanbul-sur']);
 const center=route('istanbul',year,'istanbul-merkez');
 assert.deepEqual(center.stops,['kadirga','sfendon','sarnic']);
 assert.equal(center.note.includes('Gilles'),map.places.find(p=>p.id==='sfendon').level===2);
 assert.deepEqual(route('istanbul',year,'istanbul-saray').stops,['kucuk-cami','atmeydani','ibrahim','aya-son','cephane-saray','cinili','saray']);
}
assert(route('istanbul',1547,'istanbul-sinan').stops.includes('sehzade-insa'));
assert(route('istanbul',1550,'istanbul-sinan').stops.includes('suleyman-insa'));
assert.deepEqual(route('istanbul',1557,'istanbul-sinan').stops,['barbaros','mihrimah','haseki','sehzade','suleyman']);
const regional=campaigns(cities,read('../../Plan/plan.json'));
for(const {year} of regional.epochs)assert.deepEqual(tours(chart(regional,year)),[],year+' • bölgesel görünüm');

console.log(cityFiles.length+' coğrafya, '+counts.epochs+' dönem, '+counts.insets+' yakın görünüm, '+regional.epochs.length+' bölgesel görünüm doğrulandı.');
console.log(owners.size+' tur kimliği, '+counts.choices+' dönem seçeneği ('+counts.paired+' ikili), '+counts.stops+'/'+counts.places+' görünür durak, '+seen.size+' ayrı yer kaydı.');
console.log('Yakın görünümlerde '+counts.insetChoices+' tur seçeneği, '+counts.insetStops+'/'+counts.insetPlaces+' görünür durak.');
console.log(captions.size+' okuma başlığı, '+sources.size+' ayrı şehir ve kaynak eşleşmesi.');
