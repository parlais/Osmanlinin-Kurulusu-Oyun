// Dönemler [from, to) aralığında. 1453.5 fethin sonrasını ayırır.
// Enlem ve boylam WGS84 derecesidir. Kuzey -Z, doğu +X ekseninde.
import {regionProjection,greatCircle} from './Seferler/cografya.mjs';
export const validAt=(item,year)=>(item.from??-Infinity)<=year&&(item.to==null||year<item.to);
export const decimalYear=y=>Number.isInteger(y)?String(y):Math.floor(y)+' · '+({1534:'Kış ayları',1541:'Şehir idaresi',1565:'Yaz',1566:'Kuşatma sonu'}[Math.floor(y)]||'Fetih sonrası');
export function projection([phi,lon]){
 const rad=Math.PI/180;
 const lat=phi*rad, e2=.0066943799901413165;
 const ratio=1-e2*Math.sin(lat)**2;
 const x=6378137*rad*Math.cos(lat)/Math.sqrt(ratio);
 const z=6378137*rad*(1-e2)/ratio**1.5;
 return ([p,l])=>[(l-lon)*x,(phi-p)*z]
}
// Bir şehirde oran sabittir. Yıllar değişirken işaretlerin gerçek yeri kaymaz.
export function chart(city,year,inset=false){
 if(city.volumes)city=city.volumes[year];
 const section=inset&&city.inset;
 if(section){
  const keep=rows=>rows.map(r=>({...r,points:r.points.filter(([p,l])=>Math.abs(p-section.center[0])<.025&&Math.abs(l-section.center[1])<.033)})).filter(r=>r.points.length>1);
  city={...city,center:section.center,note:section.note,places:city.places.filter(p=>section.places.includes(p.id)),
   water:section.water??city.water,waterLabels:section.waterLabels??city.waterLabels,
   roads:keep(city.roads),rivers:keep(city.rivers),epochs:city.epochs.map(e=>({...e,focus:section.focus,label:section.label}))}
 }
 const meters=(city.regional?regionProjection:projection)(city.center);
 const within=row=>validAt(row,year);
 const {places:all}=city;
 const max=Math.max(350,...all.map(p=>Math.max(...meters(p.point).map(Math.abs))));
 const scale=31/max;
 const xy=point=>meters(point).map(d=>d*scale);
 const convert=p=>{const [x,z]=xy(p.point);return {...p,x,z}};
 const route=r=>({...r,coords:r.points.map(xy)});
 const places=all.filter(within).map(convert);
 const walls=(city.walls||[]).filter(within).map(route);
 const streams=(city.rivers||[]).filter(within).map(route);
 const roads=(city.roads||[]).filter(row=>within(row)&&(!row.nearOnly||section)).map(route);
 const seas=(city.water||[]).map(area=>area.map(xy));
 const names=(city.waterLabels||[]).map(convert);
 const ext=(k)=>[Math.min(...places.map(p=>p[k])),Math.max(...places.map(p=>p[k]))];
 const [left,right]=ext('x'),[top,bottom]=ext('z');
 const cx=(left+right)*.5,cz=(top+bottom)*.5;
 const w=Math.max(22,right-left+12),h=Math.max(20,bottom-top+11);
 const nearest=(p)=>Math.min(20,...places.filter(q=>q!==p).map(q=>Math.hypot(q.x-p.x,q.z-p.z)));
 const istanbul=city.id==='istanbul';
 const strait=istanbul&&[1395,1452].includes(year);
 const symbolLimit=istanbul?460:city.id==='bursa'?240:420;
 const ideal=city.regional?4.65:Math.min(Math.max(1.9,scale*symbolLimit),6.1,Math.max(2.85,Math.hypot(w,h)*.087));
 for(const p of places){
  // Erken XV. yy. gezgini ile Gilles'in anlattığı iki durum. 1505 ve 1550
  // sahne kesitleridir. Tek tek sütunların söküm yılı bilinmiyor.
  if(p.model==='sphendone')p.level=year>=1550?3:year>=1500?2:1;
  p.symbolSize=Math.max(.35,Math.min(ideal,nearest(p)*.698));
 }
 const epoch=city.epochs.find(t=>t.year===year);
 // Boğaz'ın iki hisarı ile Suriçi aynı metre ölçeğini kullanır. İlk
 // bakış dönemin ana kesitine yaklaşır. Tüm haritaya tek tuşla dönülür.
 const core=city.id==='bursa'&&year!==1366;
 const firstView=section?{
  target:xy(section.center),width:section.width*scale,height:section.height*scale
 }:core?{
  target:xy(year<1400?[40.18512,29.05648]:[40.18484,29.0617]),
  width:(year<1400?1700:2660)*scale,height:(year<1400?1070:1610)*scale
 }:city.id==='gelibolu'&&year>=1390?{
  target:xy([40.40708,26.67134]),width:645*scale,height:557*scale
 }:city.id==='inegol'&&year>=1469?{
  target:xy([40.0792,29.51195]),width:440*scale,height:358*scale
 }:city.id==='aris'?{
  target:xy([31.12357,33.79934]),width:773*scale,height:565*scale
 }:city.id==='sam'&&year===1516?{
  target:xy([33.51061,36.30934]),width:2020*scale,height:1180*scale
 }:city.id==='bagdat'?{
  target:xy([33.3401,44.3909]),width:4620*scale,height:3720*scale
 }:!istanbul?null:{
  target:xy(strait?[41.0837,29.0615]:[41.0182,28.955]),
  width:(strait?2450:7080)*scale,height:(strait?2080:5800)*scale
 };
 return {city,year,epoch,places,roads,walls,streams,seas,names,scale,xy,cx,cz,w,h,firstView,inset:!!section}
}
// Ölçüm yapı simgelerinin veya etiketlerin uçları arasında yapılmaz.
// Semboller büyütülse bile daima coğrafi işaretlerin merkezlerini kullan.
export function separation(map,a,b){
 if(map.city.regional)return greatCircle(a.point,b.point);
 return Math.hypot(a.x-b.x,a.z-b.z)/map.scale
}
export function traces(map,footprints,symbols){
 map.symbols=symbols;
 for(const p of map.places){
  if(!map.city.regional&&p.accuracy==='konum'&&Object.hasOwn(footprints,p.osm)){
   const f=footprints[p.osm];
   p.footprint={span:f.span,lines:f.lines.map(line=>line.map(map.xy))}
  }
  if(!symbols){
   p.symbolSize=p.footprint?Math.max(.22,p.footprint.span*map.scale):.55;
   p.dot=p.footprint?Math.min(.18,p.symbolSize*.28):.43;
  }
 }
 return map
}
export function inWater(x,z,seas){
 return seas.some(poly=>{
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   const a=poly[i],b=poly[j];
   if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;
  }
  return inside
 })
}
export function historyFor(cities,scene){
 const special={
  'yaylak':['domanic',1280],
  'uc-koprusu':['inegol',1280],
  'iki-yaka':['gelibolu',1362],
  'rumeli-ucu':['gumulcine',1365],
  'cirmen':['cirmen',1371],
  'anadolu-haber':['bursa',1373],
  'hamid':['beysehir',1382],
  'balkan-ittifaki':['kostendil',1389],
  'tuna-kaleleri':['vidin',1396],
  'camurlu':['camurlu',1413],
  'ege-ticaret':['ayasuluk',1416],
  'rumeli-mahalle':['deliorman',1416],
  'anadolu-gorusme':['iznik',1423],
  'tuna-iase':['silistre',1443],
  'balkan-kisi':['izladi',1443],
  'mora':['gordus',1458],
  'bosna':['yayca',1463],
  'otlukbeli':['otlukbeli',1473],
  'kili-akkirman':['kili',1484],
  'cukurova':['adana',1488],
  'tersane':['sinop',1495],
  'modon-koron':['modon',1500],
  'ege-onarim':['izmir',1503],
  'caldiran':['caldiran',1514],
  'turnadag':['turnadag',1515],
  'mercidabik':['dabik',1516],
  'sina':['sam',1516],
  'dogu-kisi':['halep',1553],
  'sogut':['sogut',1280],'sogut-pazari':['sogut',1300],yenisehir:['yenisehir',1302],
  'yenisehir-haber':['yenisehir',1481],kutahya:['kutahya',1381],sahkulu:['kutahya',1511],
  'bati-anadolu':['manisa',1390],'dogu-menzil':['sivas',1400],'dogu-yolu':['sivas',1514],
  kosova:['kosova',1389],'kosova-divan':['kosova',1389],'kosova-1448':['kosova',1448],
  nigbolu:['nigbolu',1396],varna:['varna',1444],mohac:['mohac',1526],
  egriboz:['egriboz',1470],kefe:['kefe',1475],otranto:['otranto',1480],preveze:['preveze',1538],
  karacahisar:['karacahisar',1288],bilecik:['bilecik',1299],bafeus:['bafeus',1302],gelibolu:['gelibolu',1354],
  'bursa':['bursa',1326],'bursa-abluka':['bursa',1325],'bursa-teslim':['bursa',1326],
  'iki-merkez':['bursa',1400],'bursa-onarim':['bursa',1413],'bursa-imar':['bursa',1421],'bursa-culus':['bursa',1421],
  'iznik-kesif':['iznik',1302],'iznik-teslim':['iznik',1331],iznik:['iznik',1336],izmit:['izmit',1337],
  'pelekanon':['pelekanon',1329],'dimbos':['dimbos',1303],sakarya:['sakarya',1305],
  karesi:['cimpe',1348],bogaz:['cimpe',1350],'gece-gecisi':['cimpe',1352],cimpe:['cimpe',1353],trakya:['cimpe',1357],
  cubuk:['ankara',1402],ankara:['ankara',1402],
  'gelibolu-deniz':['gelibolu',1416],'bogaz-trafigi':['gelibolu',1422],
  'edirne':['edirne',1365],'edirne-ulak':['edirne',1420],'edirne-devir':['edirne',1444],'edirne-ulufe':['edirne',1446],
  'manisa-haberi':['manisa',1451],'edirne-1451':['edirne',1451],
  'bogaz-kontrol':['istanbul',1395],'istanbul-1422':['istanbul',1422],'rumeli-hisari':['istanbul',1452],
  'top-yolu':['istanbul',1453],halic:['istanbul',1453],'istanbul-1453':['istanbul',1453],
  'istanbul-iase':['istanbul',1453.5],'venedik-barisi':['istanbul',1479],'istanbul-deprem':['istanbul',1509],
  karaman:['konya',1387],konya:['konya',1397],'karaman-sinir':['konya',1415],'ortak-defter':['edirne',1413],irakeyn:['bagdat',1534],'sivas-amasya':['amasya',1398],'amasya-yolu':['amasya',1402],amasya:['amasya',1555],
  'belgrad-1456':['belgrad',1456],'belgrad-1521':['belgrad',1521],trabzon:['trabzon',1461],
  'rodos-elciler':['rodos',1482],rodos:['rodos',1522],selanik:['selanik',1430],budin:['budin',1541],
  filibe:['filibe',1363],sofya:['sofya',1382],estergon:['estergon',1543],
  malta:['malta',1565],zigetvar:['zigetvar',1566],
  viyana:['viyana',1529],kahire:['kahire',1517.5],ridaniye:['kahire',1517],
  'selim-devir':['istanbul',1512],'selim-culus':['istanbul',1512],'kanuni-divan':['istanbul',1520],
  donanma:['istanbul',1534],'bati-elcileri':['istanbul',1547],'suleymaniye-temel':['istanbul',1550],
  suleymaniye:['istanbul',1557],'kanuni-mirasi':['istanbul',1566]
 };
 const [id,y]=special[scene]||[],city=cities[id];
 if(!city)return;
 const epoch=city.epochs.filter(e=>e.year<=y).at(-1);
 if(epoch)return {city,epoch};
}
