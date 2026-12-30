// node Varliklar/Atolye/mahalle_test.mjs [sahne ...]
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import * as T from '../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {createProp,draft} from '../Esya/modeller.mjs';
import {propSizes} from '../Esya/olculer.mjs';
import {createTerrain,WATER_LEVEL} from '../Arazi/arazi.mjs';
import {neighbours,suburbs} from './mahalle.mjs';
import {monuments,createMonument} from '../Mekan/tarih.mjs';
import {adapt} from '../Plan/anitsahneleri.mjs';
import {validAt,historyFor,projection} from '../Tarih/takvim.mjs';

const json=async name=>JSON.parse(await readFile(new URL(name,import.meta.url)));
const {scenes}=await json('../Plan/yerlesim.json'),{assets}=await json('../Plan/plan.json');
const dimensions=Object.fromEntries([...assets,...monuments].filter(a=>a.dimensions).map(a=>[a.id,a.dimensions]));
const cities={},models=new Map();
for(const f of await readdir(new URL('../Tarih/Sehirler/',import.meta.url))){
 if(!f.endsWith('.json'))continue;
 const city=await json('../Tarih/Sehirler/'+f);cities[city.id]=city
}
const tree=id=>{
 if(!models.has(id))models.set(id,createProp(T,id));
 return models.get(id)
};
const ids=process.argv.length>2?process.argv.slice(2):Object.keys(scenes);
const {cos,sin,hypot,abs,min,max}=Math;
// Atlas dayanağı, atlas hedefi ve gerektiğinde ikinci şehrin kimliği.
// Höyükler aynı modeli kullanır. İki işaret ayrı ayrı doğrulanır.
const directions={
 'yenisehir-haber':[['postinpus','ulu']],
 sahkulu:[['yakub','ulu'],['incir','susuz','kizilkaya']],
 'manisa-haberi':[['saray','ulu'],['saray','kale']],
 'sivas-amasya':[['cifte','sifaiye']],
 'dogu-menzil':[['sifaiye','cifte'],['sifaiye','buruciye'],['sifaiye','ulu']],
 'dogu-yolu':[['buruciye','kale-onarim'],['buruciye','gok']],
 nigbolu:[['kilise','kale']],
 kosova:[['gracanica','batak']],
 'kosova-1448':[['gracanica','batak']],
 varna:[['hoyuk','trak']],
 yaylak:[['yaylak','mizik']],
 'iki-yaka':[['ic','buyuk']],
 'rumeli-ucu':[['kale','kapi']],
 'anadolu-haber':[['bey','hudavendigar'],['bey','emir'],['emir','orhan']],
 hamid:[['esref','kapi'],['esref','kumbet'],['esref','hamam'],['kumbet','medrese']],
 'balkan-ittifaki':[['hisarlik','kolusa']],
 'tuna-kaleleri':[['babavida','sratsimir'],['babavida','albotin']],
 camurlu:[['ocak','kale']],
 'ege-ticaret':[['isabey','kale'],['isabey','iskele']],
 'rumeli-mahalle':[['cerven','agacdenizi']],
 'anadolu-gorusme':[['ayasofya','istanbul'],['nilufer','yesil'],['ayasofya','yenisehir']],
 'tuna-iase':[['kale','guney']],
 'balkan-kisi':[['medet','elenska']],
 mora:[['ikinci','frank'],['frank','kaynak']],
 bosna:[['ayi','kale'],['kale','selale'],['ayi','meryem'],['yeralti','kale']],
 'kili-akkirman':[['ic','orta','akkirman'],['orta','buyuk','akkirman']],
 tersane:[['kizak','alaeddin'],['alaeddin','pervane']],
 'modon-koron':[['yuhanna','deniz'],['yuhanna','bembo'],['kuzey','meryem','koron'],['kuzey','borgo','koron']],
 'ege-onarim':[['hisar','kalafat'],['hisar','sarnic']],
 caldiran:[['top','siper']],
 mercidabik:[['top','memluk'],['top','hoyuk']],
 sina:[['emevi','kale'],['emevi','turbe'],['emevi','sark']],
 'dogu-kisi':[['ulu','sabun'],['ulu','kale'],['kale','hamam'],['kale','husrev']]
};
// Z sınırları yerel derinliğin kesri. Modellerin arkasında kara, ön
// kenarında su aranır. Üçüncü değer su çizgisi, son ikisi küçük
// kayığın gövdesinden ya da şelale çanağından geçen yerel kesittir.
const quays={
 'ayasuluk-harbor':[-.13,.045,.19,3.54,3.35],
 'chilia-landing':[-.125,.16,.285,.159,4.8],
 'silistra-port':[-.315,-.105,.24,-.221,2.962],
 'jajce-falls':[-.21,.08,.26,0,2.2]
};
function verifyWaterline(ground,p,bank){
 const {x,y,z,yaw,scale,asset}=p,[,,,u,v]=bank;
 const model=createMonument(T,asset),ray=new T.Raycaster();
 model.updateMatrixWorld();
 ray.set(new T.Vector3(u,-2,v),new T.Vector3(0,1,0));
 const levels=ray.intersectObject(model,true).map(hit=>hit.point.y);
 const a=x+scale*(u*cos(yaw)+v*sin(yaw)),b=z+scale*(v*cos(yaw)-u*sin(yaw));
 const water=ground.getObjectByName('Akarsu')||ground.getObjectByName('Kıyı suyu');
 assert(water&&ground.waterDepth(a,b)>.48,asset+' su kesiti');
 water.updateWorldMatrix(true,false);
 ray.set(new T.Vector3(a,6,b),new T.Vector3(0,-1,0));
 const wave=ray.intersectObject(water)[0]?.point.y;
 assert(Number.isFinite(wave),asset+' su yüzeyi');
 const line=(wave-y)/scale+draft[asset];
 if(asset==='jajce-falls'){
  assert(Math.abs(line-levels[1])<.05,asset+' şelale ile nehir aralığı')
 }else{
  // Silistre'de ilk iki kesişim modelin kendi su levhasıdır.
  const [keel,floor]=asset==='silistra-port'?[levels[2],levels[5]]:[levels[0],levels[2]];
  assert(keel+.04<line&&line+.025<floor,asset+' kayık omurgası ve döşemesi')
 }
 model.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
}
const villages={
 yenisehir:'Karargâh çevresi','yenisehir-haber':'Yenişehir yolu',
 kutahya:'Hisarın doğu eteği',sahkulu:'Kütahya yolu',
 'bati-anadolu':'Saruhan ili','manisa-haberi':'Kale yamacı',
 'dogu-menzil':'Topraktepe çevresi','dogu-yolu':'Sivas menzili',
 nigbolu:'Niğbolu eteği',kosova:'Priştine yönü','kosova-divan':'Priştine yönü',
 'kosova-1448':'Priştine yönü',varna:'Varna yolu',mohac:'Mohaç yönü'
};
// Temsilî yapıların türü ve ait oldukları kenar. Tarihî odakların
// yerine eklenemezler ve çift merkezde öteki kente taşamazlar.
const groups={
 yaylak:['Yaz otlakları','tent',-1,0],
 'balkan-ittifaki':['Koluşa çevresi','house',-1,1],
 'rumeli-mahalle':['Çerven çevresi','house',-1,0],
 'anadolu-haber':['Hanların çevresi','house-bursa',1,0],
 hamid:['Beyşehir çarşısı','market',0,-1],
 'anadolu-gorusme':['İznik sur içi','house-iznik',1,0],
 bosna:['Yayça kale eteği','house',0,-1],
 'ege-ticaret':['Ayasuluk eteği','house-izmit',1,-1],
 tersane:['Sinop liman çevresi','warehouse',1,0],
 'ege-onarim':['İzmir liman çevresi','warehouse',-1,0],
 'dogu-kisi':['Halep kışlağı','tent',-1,-1],
 sina:['Arîş menzili','tent',-1,0]
};
function history(id,other){
 const timeline=historyFor(cities,id);
 if(other){
  const city=cities[other],epoch=city.epochs.find(e=>e.year===timeline.epoch.year);
  assert(epoch,id+' · '+other+' · ikinci dönem');
  return {city,epoch}
 }
 return id==='sivas-amasya'?{...timeline,city:cities.sivas}:timeline
}
function verifyDirections(id,scene,extras){
 if(groups[id]){
  const [group,asset,sx,sz]=groups[id],rows=extras.filter(p=>p.group===group);
  assert(rows.length>=2&&rows.some(p=>p.asset===asset),id+' · '+group);
  for(const p of rows){
   assert(!p.designated&&!p.landmark,p.id+' temsili yapı');
   if(sx)assert(p.x*sx>0,p.id+' doğu-batı');
   if(sz)assert(p.z*sz>0,p.id+' kuzey-güney')
  }
 }
 if(villages[id]){
  const houses=extras.filter(p=>p.group===villages[id]);
  assert(houses.length>=2,id+' yalnız ev');
  assert(houses.some(p=>p.asset==='house'),id+' kır evi');
  for(const p of houses){
   if(id.startsWith('kosova'))assert(p.x>0&&p.z>0,id+' Priştine yönü');
   if(id==='mohac')assert(p.x>0&&p.z<0,id+' Mohaç yönü');
   if(id==='varna'||id==='kutahya')assert(p.x>0,id+' doğu yönü');
   if(id==='nigbolu')assert(p.z<0,id+' kuzey eteği')
  }
 }
 if(!directions[id])return 0;
 for(const [from,to,other] of directions[id]){
  const {city,epoch}=history(id,other);
  const pick=key=>city.places.find(r=>r.id===key&&validAt(r,epoch.year));
  const a=pick(from),b=pick(to);
  assert(a?.model&&b?.model,id+' dayanak '+from+' veya '+to);
  const main=model=>scene.placements.find(p=>p.asset===model);
  const rim=model=>extras.find(p=>p.designated&&p.asset===model);
  const begin=main(a.model)||rim(a.model),end=rim(b.model)||main(b.model);
  assert(begin&&end,id+' sahne konumu '+from+' veya '+to);
  assert.notEqual(begin,end,id+' iki ayrı yer gerekli');
  const [east,south]=projection(a.point)(b.point),dx=end.x-begin.x,dz=end.z-begin.z;
  // Her iki konumun WGS84 yönüyle sahne yönü arasındaki açı 37° altında kalır.
  const similarity=(east*dx+south*dz)/(hypot(east,south)*hypot(dx,dz));
  assert(similarity>.8,id+' yönü '+from+' → '+to+' · '+similarity);
  if(abs(east)>abs(south)*.22)assert.equal(Math.sign(dx),Math.sign(east),id+' doğu-batı');
  if(abs(south)>abs(east)*.22)assert.equal(Math.sign(dz),Math.sign(south),id+' kuzey-güney');
 }
 return directions[id].length
}
for(const compact of [false,true]){
 let count=0,landmarks=0,ships=0,oriented=0,shore=0;
 const issues=[];
 for(const id of ids){
  const scene=adapt(id,scenes[id],dimensions);
  const ground=createTerrain(T,scene,{dimensions,tree,compact});
  const extras=neighbours(id,scene,ground,dimensions,compact);
  assert.deepEqual(extras,neighbours(id,scene,ground,dimensions,compact),id+' yinelenemedi');
  oriented+=verifyDirections(id,scene,extras);
  const actual=extras.filter(p=>p.designated).map(p=>p.asset);
  const expected=suburbs[id]||[];
  if(expected.join()!==actual.join())issues.push({id,missing:expected.filter(k=>!actual.includes(k)),compact});
  const occupied=[...ground.obstacles],unique=new Set(scene.placements.map(p=>p.id));
  for(const p of extras){
   const {asset,x,y,z,yaw,scale}=p;
   assert.ok(!unique.has(p.id),p.id);
   unique.add(p.id);
   assert.ok([x,y,z,yaw,scale].every(Number.isFinite)&&scale>0,p.id);
   const [w,d]=dimensions[asset],r=hypot(w,d)*scale*.5;
   assert.ok(abs(x)>=32.5+r||abs(z)>=26.5+r,p.id);
   assert.ok(occupied.every(q=>hypot(x-q.x,z-q.z)>=q.r+r+.2),p.id);
   occupied.push({x,z,r});
   const heights=[],water=['boat','raft','galley','cog'].includes(asset),bank=quays[asset];
   const rows=bank?[-.5,bank[0],bank[1],.5]:[-.5,0,.5];
   for(const u of bank?[-.5,-.25,0,.25,.5]:[-.5,0,.5])for(const v of rows){
    const a=x+scale*(u*w*cos(yaw)+v*d*sin(yaw)),b=z+scale*(v*d*cos(yaw)-u*w*sin(yaw));
    const depth=ground.waterDepth(a,b);
    if(bank&&v>=bank[1]){
     assert.ok(depth>=.16,p.id+' kıyının suya açılan yüzü');
     continue
    }
    assert.ok(water?depth>=.48:depth<=-.33&&ground.roadDistance(a,b)>=.35,p.id);
    heights.push(ground.heightAt(a,b))
   }
   if(water){ships++;assert.equal(y,WATER_LEVEL)}
   else if(bank){
    shore++;
    assert.equal(y,WATER_LEVEL);
    assert.equal(draft[asset],bank[2],asset+' su kotu');
    verifyWaterline(ground,p,bank);
    if(asset==='ayasuluk-harbor'){
     const floor=y+scale*(1.668-draft[asset]);
     assert(floor-max(...heights)>.2*scale,asset+' iskele döşemesi');
    }else{
     assert(max(...heights)<=.22,asset+' kara tarafı');
     assert(max(...heights)-min(...heights)<=.235,asset+' kıyı eğimi')
    }
    if(asset==='jajce-falls')assert(cos(yaw)<0,'Pliva görev arazisinde kuzeye dökülür');
    else assert(x<0&&cos(yaw)>0,asset+' açık kıyı yönü')
   }
   else{
    assert.ok(max(...heights)-min(...heights)<=.235,p.id);
    assert.equal(p.layer,propSizes[asset]?'cevre':'mekan',p.id);
    const base=propSizes[asset]?ground.heightAt(x,z):min(...heights)-.015;
    assert.ok(abs(y-base)<1e-6,p.id)
   }
   if(p.landmark){
    const other=asset==='koroni-borgo'?'koron':asset==='kizilkaya-susuz'?'kizilkaya':null;
    const {city,epoch}=history(id,other);
    assert.ok(city.places.some(row=>row.model===asset&&validAt(row,epoch.year)),p.id+' · '+asset+' · '+epoch.year);
    landmarks++
   }
  }
  count+=extras.length;
  ground.traverse(o=>{
   if(o.isInstancedMesh)o.dispose();
   else if(o.isMesh){o.geometry.dispose();for(const m of [o.material].flat())m.dispose()}
  });
 }
 console.log(compact?'Mobil':'Masaüstü',ids.length,'sahne',count,'ek yerleşim',landmarks,'tarihî yer',ships,'tekne',shore,'kıyı kesiti',oriented,'yön kontrolü');
 if(process.argv.length<=2){
  assert.equal(ids.length,120);
  assert.equal(shore,4);
  assert.equal(landmarks,83);
  assert.equal(oriented,63)
 }
 assert.deepEqual(issues,[])
}
