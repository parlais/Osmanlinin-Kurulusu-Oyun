// node Varliklar/Plan/anit_test.mjs
// Gerçek modeller, özgün görev bağları ve tarihî haritalarla tutarlılık testi.
import assert from 'node:assert/strict';
import {readdir,readFile} from 'node:fs/promises';
import * as T from '../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {adapt} from './anitsahneleri.mjs';
import {suburbs} from '../Atolye/mahalle.mjs';
import {survey} from '../Arazi/alan.mjs';
import {chart,historyFor,validAt} from '../Tarih/takvim.mjs';
import {phaseCount} from '../Mekan/evreler.mjs';
import {buildingSizes,createBuilding} from '../Mekan/modeller.mjs';
import {monuments,createMonument} from '../Mekan/tarih.mjs';

const here=import.meta.url;
const json=async path=>JSON.parse(await readFile(new URL(path,here),'utf8'));
const {scenes}=await json('yerlesim.json');
const {missions,assets}=await json('plan.json');
const cityPath='../Tarih/Sehirler/',cities={};
for(const name of await readdir(new URL(cityPath,here))){
 if(!name.endsWith('.json'))continue;
 const c=await json(cityPath+name);
 cities[c.id]=c;
}
const dimensions=Object.fromEntries(assets.map(a=>[a.id,a.dimensions]));
const factory=Object.fromEntries(Object.keys(buildingSizes).map(id=>[id,createBuilding]));
// Her seri için [sahnedeki toplam kullanım, farklı model sayısı].
const expectedSeries={Payitaht:[24,14],Tuna:[10,10],Dogu:[6,6],Kiyi:[8,8],Trakya:[12,10],Yeni:[42,38],Son:[56,56]};
// Bazı sahnelerin tüm yapıları görev odağıdır. Ana girişleri ve askeri
// düzeni korumak için belirli modeller çevredeki boşta kalan yerlere oturur.
const craft=new Set(['euripus-pontoon','preveza-bastarda','preveza-fusta']);
const artillery=new Set(['caldiran-top','dabik-guns']);
const earlier=new Set(['iki-yaka','anadolu-haber','anadolu-gorusme']);
const edges=new Map([
 ['otranto-olive-1','otranto-castle'],
 ['nigbolu-oak-3','nikopol-peter'],
 ['kosova-oak-6','kosova-gracanica'],['kosova-divan-oak-8','kosova-gracanica'],
 ['kosova-divan-boulder-2','balkan-reeds'],['kosova-1448-oak-5','kosova-gracanica'],
 ['kosova-1448-oak-1','kosova-wagon'],['varna-oak-1','varna-mound'],
 ['mohac-reed-14','balkan-reeds'],['mohac-oak-5','mohac-church'],
 ['yaylak-pine-11','domanic-mizik'],['rumeli-mahalle-oak-1','deliorman-oaks'],
 ['mora-olive-3','acrocorinth-gate'],['bosna-oak-1','jajce-catacombs'],
 ['kili-akkirman-oak-3','chilia-watergate'],['kili-akkirman-oak-4','akkerman-gate'],
 ['modon-koron-olive-3','methoni-john'],['modon-koron-olive-4','methoni-seagate'],
 ['modon-koron-olive-7','koroni-gate'],['ege-onarim-olive-7','smyrna-yard'],
 ['mercidabik-oak-4','dabik-tell']
]);
const years={
 egriboz:1470,kefe:1475,otranto:1480,preveze:1538,
 yenisehir:1302,'yenisehir-haber':1481,kutahya:1381,sahkulu:1511,
 'bati-anadolu':1390,'manisa-haberi':1451,
 'sivas-amasya':1398,'dogu-menzil':1400,'dogu-yolu':1514,
 nigbolu:1396,kosova:1389,'kosova-divan':1389,'kosova-1448':1448,varna:1444,mohac:1526,
 yaylak:1280,'uc-koprusu':1280,'iki-yaka':1362,'rumeli-ucu':1365,cirmen:1371,'anadolu-haber':1373,
 hamid:1382,'balkan-ittifaki':1389,'tuna-kaleleri':1396,camurlu:1413,'ege-ticaret':1416,
 'rumeli-mahalle':1416,'anadolu-gorusme':1423,'tuna-iase':1443,'balkan-kisi':1443,mora:1458,
 bosna:1463,otlukbeli:1473,'kili-akkirman':1484,cukurova:1488,tersane:1495,'modon-koron':1500,
 'ege-onarim':1503,caldiran:1514,turnadag:1515,mercidabik:1516,sina:1516,'dogu-kisi':1553
};
const touched=new Set(),usedEdges=new Set();
const series=new Map(),addedScenes=new Set(),uses=[];
for(const m of monuments){
 assert.ok(!Object.hasOwn(dimensions,m.id),m.id+' model kimliği yineleniyor');
 dimensions[m.id]=m.dimensions;
 factory[m.id]=createMonument;
 const group=m.references[0].split('/')[1];
 if(Object.hasOwn(expectedSeries,group))series.set(m.id,group);
}
const sizeMap=new Map(Object.entries(dimensions));
// Doğrulamada yazma denemelerini de yakala. Salt okunur nesneler çalışma zamanında
// paylaşılan planı ve tekrar tekrar açılan sahneleri temsil ediyor.
function readOnly(data){
 if(!data||typeof data!=='object'||Object.isFrozen(data))return data;
 for(const value of Object.values(data))readOnly(value);
 return Object.freeze(data);
}
readOnly(scenes);
readOnly(dimensions);
assert.equal(missions.length,120);
assert.equal(Object.keys(scenes).length,120);
assert.equal(new Set(missions.map(m=>m.scene)).size,120);
for(const [id,size] of Object.entries(buildingSizes))assert.deepEqual(size,dimensions[id],id+' ölçü kaydı');
const bounds=new Map();
function realSize(id){
 if(bounds.has(id))return bounds.get(id);
 assert.equal(typeof factory[id],'function','Eksik model '+id);
 const root=factory[id](T,id);
 assert.equal(root.name,id);
 const b=new T.Box3().setFromObject(root),v=b.getSize(new T.Vector3());
 assert.ok(v.x>0&&v.y>0&&v.z>0,id+' boş geometri');
 assert.ok(Math.abs(b.min.y)<.0001,id+' yükseklik');
 root.traverse(mesh=>{
  if(mesh.isMesh){mesh.geometry.dispose();mesh.material.dispose()}
 });
 bounds.set(id,b);
 return b;
}
let byDate=0;
function dateCheck(id,p,h){
 assert.ok(h,id+' tarihî şehir ve yıl eşleşmesi bulunamadı');
 // Bursa iaşesi, erken İznik vakfı ve eski nehir geçidi genel yapılardır.
 if(['market','bakery','bridge'].includes(p.asset))return;
 // Haber güzergâhı iki merkezden geçiyorsa her yapı kendi şehrinde sınanır.
 let city=h.city,year=h.epoch.year;
 if(id==='iki-merkez'&&p.asset==='edirne-palace')city=cities.edirne;
 if(id==='manisa-haberi')city=p.asset==='manisa-saray'?cities.manisa:cities.edirne;
 if(id==='sivas-amasya')city=p.asset==='amasya-fort'?cities.amasya:cities.sivas;
 if(id==='sahkulu'&&p.asset.startsWith('kizilkaya-'))city=cities.kizilkaya;
 if(id==='kili-akkirman'&&p.asset.startsWith('akkerman-'))city=cities.akkirman;
 if(id==='modon-koron'&&p.asset.startsWith('koroni-'))city=cities.koron;
 // Arîş'in su durağı bir sonraki takvim yılındadır.
 if(id==='sina'&&p.asset.startsWith('arish-')){city=cities.aris;year=1517}
 if(series.get(p.asset)==='Son')assert.ok(city.epochs.some(e=>e.year===year),id+' eksik ikinci dönem');
 byDate++;
 assert.ok(city.places.some(site=>site.model===p.asset&&validAt(site,year)),
   id+' · '+city.id+' '+year+' kesitinde '+p.asset+' bulunamadı');
 // Sfendon'un sütun sayısı gibi yerinde değişen ayrıntılarda yalnızca
 // kimliği sınamak yetmez. Şehir haritasıyla aynı görünüm seçilmeli.
 if(phaseCount(p.asset)>1){
  const map=chart(city,year);
  assert.ok(map.places.some(site=>site.model===p.asset&&(site.level??1)===(p.level??1)),
   id+' · '+p.asset+' · '+year+' yanlış yapı evresi');
 }
}
// Özgün yapı tabanını aşmamanın yanında suyu, yol kenarlarını ve
// birbirine döndürülmüş komşu dikdörtgenleri de denetle.
function footprint(p){
 const [w,d]=dimensions[p.asset],c=Math.cos(p.yaw),s=Math.sin(p.yaw);
 const radius=([a,b])=>(Math.abs(a*c-b*s)*w+Math.abs(a*s+b*c)*d)*p.scale*.5;
 return {axes:[[c,-s],[s,c]],radius,w:w*p.scale,d:d*p.scale}
}
function terrainCheck(id,p,scene,area){
 const base=footprint(p),{x,z,yaw}=p,c=Math.cos(yaw),s=Math.sin(yaw);
 for(const a of [-.5,0,.5])for(const b of [-.5,0,.5]){
  const X=x+a*base.w*c+b*base.d*s,Z=z-a*base.w*s+b*base.d*c;
  assert(Math.abs(X)<32&&Math.abs(Z)<26,p.id+' görev alanı dışı');
  if(craft.has(p.asset)){
   assert(area.depth(X,Z)>0,p.id+' karaya oturdu');
   continue
  }
  assert(area.depth(X,Z)<-.35,p.id+' su çizgisi');
  assert(area.road(X,Z)>0,p.id+' yol açıklığı');
  assert(Math.abs(area.height(X,Z))<.0001,p.id+' taban kotu')
 }
 for(const q of scene.placements){
  if(p===q||q.support)continue;
  const other=footprint(q);
  const free=[...base.axes,...other.axes].some(axis=>
   Math.abs((x-q.x)*axis[0]+(z-q.z)*axis[1])>=base.radius(axis)+other.radius(axis));
  assert(free,p.id+' ile '+q.id+' iç içe geçti')
 }
 if(p.asset==='kosova-gracanica'||p.asset==='balkan-reeds'&&id==='mohac')
  assert(x>0&&z>0,p.id+' güneydoğu yönü');
 if(p.asset==='kosova-wagon'||p.asset==='balkan-reeds'&&id==='kosova-divan')
  assert(x<0&&z<0,p.id+' kuzeybatı yönü');
 if(p.asset==='nikopol-peter')assert(x>0&&z<0,p.id+' kuzeydoğu yönü');
 if(p.asset==='mohac-church')assert(x<0&&z>0,p.id+' güneybatı yönü');
 if(/^(chilia|methoni)-/.test(p.asset))assert(x<0,p.id+' batı kesimi');
 if(/^(akkerman|koroni)-/.test(p.asset))assert(x>0,p.id+' doğu kesimi');
 if(p.asset==='smyrna-yard'||p.asset==='chilia-watergate')
  assert(area.depth(x,z)>-4,p.id+' kızak ve kapı kıyı kesiminde olmalı')
}
const changed=new Set(),byScene={};
const targets=new Map([
 ['karacahisar-gate-1','karaca-gate'],
 ['estergon-fort-1','esztergom-palace'],
 ['irakeyn-gate-1','bagdat-wastani'],
 ['gelibolu-deniz-tower-1','saruca-port'],
 ['bursa-abluka-gate-1','bursa-hisar'],['bursa-teslim-gate-1','bursa-hisar'],
 ['iznik-school-1','iznik-first'],['iznik-imaret-1','bakery'],
 ['izmit-dock-1','izmit-wharf'],['edirne-edirne-bridge-1','bridge'],
 ['bursa-onarim-bazaar-1','bursa-bedesten'],['suleymaniye-aqueduct-1','valens'],
 ['sina-well-1','arish-well']
]);
let count=0,originalCount=0,appointments=0,dates=0;
const eps=.0001;
for(const m of missions){
 const id=m.scene,base=scenes[id],next=adapt(id,base,dimensions);
 assert.notEqual(next,base);
 assert.notEqual(next.placements,base.placements);
 assert.deepEqual({...next,placements:base.placements},base,id+' sahne verisi');
 assert.deepEqual(adapt(id,base,sizeMap),next,id+' Map ölçüleri');
 assert.deepEqual(adapt(id,next,dimensions),next,id+' tekrar açılış');
 assert.deepEqual(adapt(id,base,{}),base,id+' eksik ölçülerde yedek');
 assert.equal(next.placements.length,base.placements.length,id+' toplam konum');
 const slots=new Map(next.placements.map(p=>[p.id,p]));
 assert.equal(slots.size,base.placements.length,id+' yinelenen yerleşim');
 assert.ok(slots.has(next.focusId)&&next.focusId===m.focusId,id+' ilk odak');
 byScene[id]=new Set(next.placements.map(p=>p.asset));
 const h=historyFor(cities,id);
 const area=years[id]&&survey(next,{dimensions});
 if(area)assert.equal(h?.epoch.year,years[id],id+' görev yılı');
 const seen=new Set();
 for(const [i,p] of next.placements.entries()){
  const old=base.placements[i];
  originalCount++;
  assert.notEqual(p,old,id+' konum kopyası');
  if(!p.landmark){assert.deepEqual(p,old);continue}
  assert.equal(p.landmark,true,id+' dönem işareti');
  count++;changed.add(id);
  const {original,landmark,asset,scale,...other}=p;
  if(series.has(asset)||earlier.has(id)){
   if(edges.has(p.id)){
    assert.equal(asset,edges.get(p.id));
    assert.equal(p.layer,'cevre',p.id+' çevre katmanı');
    usedEdges.add(p.id)
   }else assert.equal(p.layer,craft.has(asset)||artillery.has(asset)?'esya':'mekan',p.id+' yerleşim katmanı');
   if(area&&(series.get(asset)==='Yeni'||series.get(asset)==='Son'||earlier.has(id))){
    terrainCheck(id,p,next,area);
    touched.add(id)
   }
   if(p.id==='sina-well-1'){
    assert.equal(asset,'arish-well');
    assert.equal(original,'well');
    assert.equal(next.focusId,p.id);
    assert.equal(m.tasks[0].placementId,p.id);
    assert.equal(m.tasks[0].id,'9.06.1')
   }else{
    assert.notEqual(p.id,next.focusId,p.id+' ilk odak değişti');
    assert.ok(!m.tasks.some(t=>t.placementId===p.id),p.id+' görev hedefi değişti')
   }
   assert.ok(!base.placements.some(q=>q.support===p.id),p.id+' taşıyıcı değişti');
   assert.ok(!seen.has(asset),id+' içinde yinelenen '+asset);
   seen.add(asset);
   if(series.has(asset)){addedScenes.add(id);uses.push(asset)}
   // Tek model eksikse yalnız bu konumun özgün varlığına dönülür.
   const missing=new Map(sizeMap);
   missing.delete(asset);
   const fallback=adapt(id,base,missing).placements;
   assert.deepEqual(fallback,next.placements.map(q=>q.id===p.id?old:q),p.id+' tekil yedek');
  }
  assert.deepEqual({...other,asset:original,scale:old.scale},old,id+' sabit görev konumu');
  assert.notEqual(original,asset,p.id+' etkisiz değişiklik');
  assert.ok(Number.isFinite(scale)&&scale>0&&scale<=old.scale,p.id+' ölçek');
  const [width,depth]=dimensions[old.asset].map(n=>n*old.scale);
  const [w,d]=dimensions[asset].map(n=>n*scale);
  assert.ok(w<=width+eps&&d<=depth+eps,p.id+' oyun tabanı büyüdü');
  const box=realSize(asset);
  // Merkez ve dönüş aynı kaldığından yerel sınır doğrulaması dünyada da geçerli.
  for(const edge of [box.min,box.max]){
   assert.ok(Math.abs(edge.x*scale)<=width*.5+eps&&Math.abs(edge.z*scale)<=depth*.5+eps,
     p.id+' model eski sınırı aşıyor');
  }
  dateCheck(id,p,h);
  dates++;
 }
 for(const task of m.tasks){
  const p=slots.get(task.placementId);
  assert.ok(p,task.name+' odak noktası kayıp');
  assert.equal(p.original??p.asset,task.asset,task.name+' özgün varlık');
  if(p.landmark){
   assert.equal(p.asset,targets.get(p.id),task.name+' görevdeki model değişti');
   targets.delete(p.id);
  }
  appointments++;
 }
}
assert.equal(targets.size,0,'Dönüşmemiş görev yeri '+[...targets.keys()].join(', '));
assert.equal(appointments,480);
assert.equal(originalCount,8036);
assert.deepEqual(usedEdges,new Set(edges.keys()));
assert.deepEqual(touched,new Set(Object.keys(years)));
assert.equal(changed.size,107);
assert.equal(count,364);
assert.equal(bounds.size,262);
assert.equal(byDate,360);
assert.equal(dates-byDate,4);
assert.equal([...bounds.keys()].filter(id=>!series.has(id)).length,120,'Önceki modellerin kapsamı');
assert.equal(addedScenes.size,78);
assert.equal(uses.length,158);
assert.equal(new Set(uses).size,142);
for(const [group,expected] of Object.entries(expectedSeries)){
 const models=uses.filter(id=>series.get(id)===group);
 assert.deepEqual([models.length,new Set(models).size],expected,group+' kullanımı');
}
// S01–S15'in her gözünü bir kez açıkla. Çeperdeki bir yer merkezde
// yeniden sayılmaz. Dönem dışı yapılar kendi haritalarında kalır.
const latest=id=>series.get(id)==='Son';
const onRim=Object.values(suburbs).flat().filter(latest);
const deployed=[...uses.filter(latest),...onRim];
assert.equal(onRim.length,21);
assert.equal(new Set(deployed).size,77);
const deferred=[
 ['gumulcine',1365,'komotini-imaret'],
 ['beysehir',1382,'beysehir-bedesten'],
 ['inegol',1280,'inegol-ishak','inegol-medrese','inegol-turbe'],
 ['adana',1488,'adana-yag','adana-konak','adana-medrese','adana-ulu'],
 ['sam',1516,'damascus-salim','damascus-takiyya'],
 ['aris',1517,'arish-castle']
];
for(const [place,year,...names] of deferred)for(const model of names){
 const entries=cities[place].places.filter(q=>q.model===model);
 assert(entries.length&&entries.every(q=>q.from>year),model+' dönem denetimi');
 assert(!deployed.includes(model),model+' erken kullanım')
}
assert.equal(scenes.cukurova.water.length,0,'Seyhan geçişi yeniden değerlendirilmeli');
assert(!deployed.includes('adana-kopru'));
assert.deepEqual(new Set([...series.keys()].filter(latest)),
 new Set([...deployed,...deferred.flatMap(row=>row.slice(2)),'adana-kopru']));
// Aynı ölçü zarfı çeperde de geçerlidir. Çarpışma testi için kullanılan
// her taban gerçekten oluşturulan ağın dört kenarını kapsamalı.
const centralCount=bounds.size;
for(const asset of new Set(Object.values(suburbs).flat())){
 const box=realSize(asset),[w,d]=dimensions[asset];
 for(const edge of [box.min,box.max]){
  assert.ok(Math.abs(edge.x)<=w*.5+eps&&Math.abs(edge.z)<=d*.5+eps,asset+' dış yerleşim sınırı')
 }
}
assert.equal(bounds.size,321);
assert.equal(new Set([...changed,...Object.keys(suburbs)]).size,111);
function expect(id,yes,no=[]){
 for(const asset of yes)assert.ok(byScene[id].has(asset),id+' eksik '+asset);
 for(const asset of no)assert.ok(!byScene[id].has(asset),id+' erken veya geç '+asset);
}
expect('yaylak',['domanic-agil','domanic-mizik','pass','tent','sheep']);
expect('uc-koprusu',['inegol-kulaca','bridge']);
expect('iki-yaka',['gelibolu-castle','gelibolu-mosque','camp'],['saruca-port','gelibolu-yard']);
expect('rumeli-ucu',['komotini-fort','komotini-east','camp','pass']);
expect('cirmen',['cirmen-castle','camp','reed']);
expect('anadolu-haber',['bursa-palace','bursa-gumus'],['bursa-ulucami']);
expect('hamid',['beysehir-esref','beysehir-hamam','beysehir-kumbet','pass']);
expect('balkan-ittifaki',['kyustendil-hisarlaka','kyustendil-george','camp']);
expect('tuna-kaleleri',['vidin-baba-vida','vidin-sratsimir','vidin-albotin','gate','fort','dock']);
expect('camurlu',['samokov-hammer','camp','watchtower']);
expect('ege-ticaret',['ayasuluk-castle','ayasuluk-isa','dock','cog']);
expect('rumeli-mahalle',['deliorman-oaks','cherven-tower','mill','house']);
expect('anadolu-gorusme',['iznik-mosque','iznik-imaret','iznik-suleyman'],['iznik-sophia']);
expect('tuna-iase',['silistra-citadel','silistra-south','boat','barn','dock']);
expect('balkan-kisi',['izladi-pass','pass','cart','snow-pine']);
expect('mora',['acrocorinth-gate','acrocorinth-tower','acrocorinth-peirene','pass','fort']);
expect('bosna',['jajce-royal','jajce-catacombs','jajce-bear','jajce-mary','bridge']);
expect('otlukbeli',['otlukbeli-ordugah','pass','watchtower']);
expect('kili-akkirman',['chilia-citadel','chilia-watergate','akkerman-citadel','akkerman-middle','akkerman-gate','fort','dock']);
expect('cukurova',['adana-akca','camp','pass']);
expect('tersane',['sinop-slip','sinop-alaeddin','slipway','galley']);
expect('modon-koron',['methoni-seagate','methoni-john','koroni-gate','koroni-mary','galley','dock']);
expect('ege-onarim',['smyrna-yard','smyrna-hisar','smyrna-cistern','slipway','shipyard']);
expect('sahkulu',['kizilkaya-incir','kutahya-yakub','kutahya-kale']);
expect('caldiran',['caldiran-top','caldiran-siper','cannon','watchtower']);
expect('turnadag',['turnadag-hazine','pass','camp']);
expect('mercidabik',['dabik-guns','dabik-tent','dabik-tell','cannon','camp']);
expect('sina',['arish-well','arish-mosque','waterskin','camel'],['well']);
expect('dogu-kisi',['aleppo-antakya','aleppo-umayyad','barn','tent']);
for(const id of ['bursa','bursa-teslim']){
 expect(id,['bursa-palace','bursa-gumus','bursa-hisar'],['mosque','imaret','green-imaret','bursa-ulucami','bursa-orhan','bursa-emirhan']);
}
for(const id of ['iznik','iznik-teslim']){
 expect(id,['iznik-mosque','iznik-first'],['iznik-sophia','iznik-suleyman','iznik-imaret','iznik-yesil']);
}
expect('yenisehir',['yenisehir-karargah','yenisehir-saray','town','barn'],['yenisehir-ulu','yenisehir-postinpus']);
expect('yenisehir-haber',['yenisehir-postinpus','market','camp'],['yenisehir-karargah','yenisehir-cinarli']);
expect('kutahya',['kutahya-kale','kutahya-balikli','kutahya-kursunlu','kutahya-vacidiye'],['kutahya-yakub','kutahya-ulu']);
expect('sahkulu',['kutahya-kale','kutahya-yakub','tent']);
expect('bati-anadolu',['manisa-kale','manisa-ulu','manisa-saruhan','fort'],['manisa-saray']);
expect('manisa-haberi',['manisa-saray','edirne-palace','three-balconies','edirne-old','edirne-tower'],['manisa-sultan','manisa-sifa']);
expect('sivas-amasya',['sivas-cifte','amasya-fort']);
expect('dogu-menzil',['sivas-kale','sivas-sifaiye','tent']);
expect('dogu-yolu',['sivas-buruciye','camp']);
expect('egriboz',['euripus-gate','euripus-pontoon','camp']);
expect('kefe',['caffa-crisco','caffa-clement','caffa-constantine','caffa-dock','caffa-sarkis','caffa-angels']);
expect('otranto',['otranto-cathedral','otranto-castle','camp']);
expect('preveze',['preveza-bouka','preveza-fusta','preveza-bastarda','galley']);
expect('nigbolu',['fort','gate','camp','nikopol-stakes','nikopol-peter']);
for(const id of ['kosova','kosova-divan'])expect(id,['camp','tent','kosova-gracanica'],['kosova-wagon']);
expect('kosova-divan',['balkan-reeds']);
expect('kosova-1448',['camp','watchtower','kosova-wagon','kosova-gracanica']);
expect('varna',['camp','varna-mound','varna-castle','varna-tabur'],['varna-galata']);
expect('mohac',['bridge','reed','balkan-reeds','mohac-church']);
expect('edirne',['bridge','edirne-tower','edirne-first-site'],['edirne-bridge','edirne-palace']);
expect('sofya',['sofia-triangle','tent','pass']);
expect('karaman',['konya-carsi-gate','camp']);
expect('karaman-sinir',['konya-yol-gate','konya-aksaray','camp']);
expect('ortak-defter',['edirne-old-site','edirne-palace'],['edirne-old','edirne-first-site']);
for(const id of ['edirne-devir','edirne-ulufe']){
 expect(id,['edirne-palace','edirne-three-site'],['three-balconies','edirne-new']);
}
expect('edirne-1451',['three-balconies','edirne-site'],['edirne-new','edirne-three-site']);
expect('halic',['galata','halic-haul','kastellion','slipway','chain','chain-tower'],['galata-late','galata-vault']);
expect('top-yolu',['foundry','forge','bridge','bombard'],['valens']);
for(const id of ['istanbul-1422','istanbul-1453'])expect(id,['hagia-sophia'],['hagia-fatih','hagia-kanuni']);
expect('istanbul-iase',['hagia-fatih','galata','galata-vault','holy-apostles'],['hagia-sophia','hagia-kanuni','galata-late','chain-tower']);
expect('venedik-barisi',['sphendone','beyazit-palace','galata-vault'],['holy-apostles']);
expect('istanbul-deprem',['galata','hagia-fatih'],['galata-late','hagia-kanuni']);
expect('selim-culus',['galata-late','hagia-kanuni'],['galata','hagia-fatih']);
expect('belgrad-1456',['despot-gate','despot-castle'],['nebojsa','jaksic']);
expect('belgrad-1521',['nebojsa','despot-castle','danube-port','jaksic','metropolitan-house','belgrade-east-gate']);
expect('karacahisar',['karaca-gate','karaca-cistern','karaca-street']);
expect('bilecik',['belekoma'],['bilecik-orhan','edebali']);
expect('bafeus',['cobankale']);
expect('gelibolu',['gelibolu-breach'],['saruca-port','gelibolu-yard','gelibolu-castle']);
expect('selanik',['heptapyrgion','hagios-demetrios','thess-rotunda','thess-acheiro','thess-sea-tower'],['thess-eskicuma']);
expect('rodos-elciler',['rhodes-palace','marine-gate','rhodes-hospital-site'],['amboise-gate','rhodes-hospital','rhodes-hospice']);
expect('rodos',['st-nicholas','rhodes-hospice'],['rhodes-hospital-site']);
expect('budin',['buda-saturday-gate','buda-matthias','buda-damaged','buda-fair','buda-rondella'],['buda-synagogue']);
expect('irakeyn',['bagdat-wastani','bagdat-khulafa','bagdat-mercan','bagdat-tilsim-gate'],['bagdat-citadel','bagdat-geylani','bagdat-azamiye']);
expect('gelibolu-deniz',['gelibolu-yard','saruca-port'],['gelibolu-breach']);
expect('estergon',['esztergom-palace','esztergom-adalbert','esztergom-water','stephen-chapel','esztergom-gate'],['esztergom-buda','esztergom-ruin']);
expect('malta',['st-elmo','malta-postmill','camp'],['malta-elmo-ruin']);
expect('zigetvar',['sziget-tower','sziget-bridge','sziget-gate','sziget-palisade','sziget-town-gate','sziget-south-gate'],['sziget-battery','sziget-ashes']);
expect('viyana',['stephansdom','hofburg','vienna-house','vienna-stuben-gate','vienna-neuer']);
expect('trabzon',['trabzon-sophia','trabzon-panagia'],['trabzon-1467']);
expect('konya',['konya-aksaray']);
expect('ridaniye',['cairo-nasr-gate','camp','tent'],['cairo-zuweila']);
expect('kahire',['cairo-azhar','cairo-citadel','cairo-zuweila','cairo-futuh-gate']);
expect('donanma',['shipyard','halic-arsenal','galata-vault'],['barbaros-tomb']);
expect('amasya',['amasya-fort','amasya-rock','amasya-bayezid']);
expect('bati-elcileri',['sehzade-site','barbaros-tomb','ibrahim-palace'],['sehzade','haseki-bath']);
expect('suleymaniye-temel',['suleymaniye-site','sehzade','mihrimah-port'],['suleymaniye','sehzade-site','haseki-bath']);
expect('suleymaniye',['suleymaniye','valens','mihrimah-port','haseki-bath'],['suleymaniye-site']);
console.log(missions.length+' sahne, '+originalCount+' özgün yer ve '+appointments+' görev bağlantısı korundu.');
console.log(changed.size+' sahnede '+count+' uyarlama ve '+centralCount+' farklı model, dış yerleşimlerle '+bounds.size+' model doğrulandı.');
console.log('S01–S15 paftaları · '+deployed.length+' modelden '+onRim.length+' tanesi dış yerleşimde.');
console.log(byDate+' tarihî harita eşleşmesi ve '+(dates-byDate)+' genel yapı.');
console.log(Object.keys(expectedSeries).length+' seriden '+new Set(uses).size+' farklı model, '+addedScenes.size+' sahnede '+uses.length+' kullanım.');
console.log(touched.size+' görevde su, yol, arazi kotu ve komşu sınırları doğrulandı.');
