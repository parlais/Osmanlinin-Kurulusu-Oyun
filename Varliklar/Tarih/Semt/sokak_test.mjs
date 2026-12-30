// node Varliklar/Tarih/Semt/sokak_test.mjs [--duz]
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {chart,traces,inWater} from '../takvim.mjs';
import {measurement} from '../Olcek/boyutlar.mjs';
import {resolve,fitShore,foundation} from '../Maket/konum.mjs';
import {visibleRoads} from '../Maket/yollar.mjs';
import {district} from './semt.mjs';
import {courtyards} from './arka.mjs';
import {vicinity} from './cevre.mjs';
import {gardens} from './bahce.mjs';
import {alleyways} from './sokak.mjs';
import * as T from '../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {landform} from '../Kabarti/kabarti.mjs';
const json=file=>JSON.parse(readFileSync(new URL(file,import.meta.url),'utf8'));
const {footprints}=json('../izler.json');
const cities=readdirSync(new URL('../Sehirler/',import.meta.url)).filter(n=>n.endsWith('.json')).sort().map(n=>json('../Sehirler/'+n));
const {max,min,abs,hypot,cos,sin,ceil}=Math;
function sample(city,year,inset,relief){
 const m=traces(chart(city,year,inset),footprints,true),s=m.scale;
 // Uzun kenar atlas ölçüsünden, cephe eninin bilinmediği durumda sınama için temsilî 0,80 oranı.
 for(const p of m.places){
  const rule=measurement(p);
  const metric=p.model&&rule?{width:rule.span,depth:rule.breadth||rule.narrow||.8*rule.span,height:10}:null;
  p.plot=resolve(p,s,metric,rule);
  fitShore(m,p);
  p.symbolSize=p.plot.extent||8*s;
 }
 m.drawnRoads=visibleRoads(m);
 const base=district(m);
 if(!base.length)return {map:m,houses:[],trees:[]};
 if(relief){
  const grid=json('../Yukseklik/'+city.id+'.json');
  const {group,floor}=landform(T,m,inset?grid.inset:grid);
  m.floor=floor;
  group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}});
 }
 const valid=h=>!m.floor||foundation({...h,extent:max(h.width,h.depth)},h.model,m.floor,s).drop<=min(2.7*s,max(h.width,h.depth)*.24);
 const homes=base.filter(valid);
 homes.push(...courtyards(m,homes).filter(valid));
 const {stalls,lanes}=vicinity(m,homes);
 const shops=stalls.filter(valid);
 homes.push(...lanes.filter(valid));
 return {map:m,houses:[...shops,...homes],trees:gardens(m,homes,shops)};
}
// Yalın sahneler. unit=1, koordinatlar doğrudan metredir.
function examples(){
 const m={scale:1,seas:[],streams:[],walls:[],roads:[],places:[]};
 const front=(x,z=0,model='tas')=>({x,z:z-8.2,yaw:0,width:8,depth:8,model,front:[x,z]});
 const rear={x:0,z:0,yaw:0,width:8,depth:8,anchor:[0,-22],model:'koy'};
 const pair=[front(-10),front(10)];
 const test=(values,h=pair,t=[])=>alleyways({...m,...values},h,t);
 const skip=(values,label,h,t)=>assert.deepEqual(test(values,h,t),[],label);
 const polygon=[[-80,-80],[80,-80],[80,80],[-80,80]];
 const across={coords:[[0,-30],[0,30]]};
 const parallel=z=>({coords:[[-50,z],[50,z]]});
 const wet={seas:[polygon]};
 const marker={x:0,z:0,symbolSize:5};
 const building={x:0,z:4.8,yaw:Math.PI/4,width:12,depth:2};
 skip({},'Ev yok',[]);
 skip({scale:0},'Geçersiz metre ölçeği');
 skip({},'Ana konuta fazladan kapı yok',[building]);
 skip(wet,'Kıyıya değmeden tamamen su içinde');
 skip({seas:[[[0,-7],[6,-7],[6,7],[0,7]]]},'Gölün içinden geçiş');
 skip({streams:[{...across,width:5}]},'Akarsu');
 skip({streams:[{coords:[[0,5],[0,35]],width:12}]},'Yatak ucu');
 skip({walls:[across]},'Sur');
 skip({walls:[{coords:[[-600,-600],[600,600]]}]},'Çok sayıda hücreye yayılan sur');
 skip({places:[marker]},'Modeli olmayan tarihî konum');
 skip({places:[{...marker,x:100,z:100,plot:building}]},'Döndürülmüş ve ötelenmiş anıt');
 skip({places:[{...marker,x:100,z:100,plot:{axes:[across.coords]}}]},'Su kemeri');
 skip({places:[{...marker,x:100,z:100,footprint:{lines:[[...polygon,polygon[0]]]}}]},'Kapalı yapı izi');
 skip({},'Döndürülmüş konut köşesi',[...pair,building]);
 skip({},'Ağaç gövdesi',pair,[{x:0,z:1.9}]);
 skip({floor:x=>.32*x},'Dik eğim');
 skip({floor:x=>max(0,3-abs(x))},'İki düz nokta arasında sırt');
 skip({floor:()=>NaN},'Eksik yükseklik');
 assert.equal(test({floor:x=>.302*x}).length,1);
 assert.equal(test({},[front(-21.5),front(21.5)]).length,1);
 skip({},'43 m sokak sınırı',[front(-21.6),front(21.6)]);
 assert.equal(test({},[front(-10,0,'tezgah-0'),front(10,0,'tezgah-2')])[0].width,3.15);
 const one=[front(0)];
 skip({roads:[parallel(85)]},'84 m ana yol sınırı',one);
 skip({roads:[parallel(25)],drawnRoads:[]},'Örtülü yol',one);
 skip({roads:[{coords:[[0,13],[0,13]]}]},'Sıfır uzunluklu yol',one);
 for(const kind of ['bridge','portage','chain'])skip({roads:[{...parallel(10),kind}]},kind,one);
 const join=test({roads:[parallel(84)]},one);
 assert.deepEqual(join,[{coords:[[0,0],[0,84]],width:3.67,main:true}]);
 const branch=test({roads:[parallel(10),{coords:[[30,-18],[30,23]]}],walls:[parallel(5)]},one);
 assert.deepEqual(branch[0].coords,[[0,0],[30,0]],'Ulaşılabilir ikinci yol');
 const cut={...m,roads:[parallel(20)],places:[{model:'house',plot:{x:0,z:20,width:12,depth:8,yaw:0}}]};
 skip({...cut,drawnRoads:visibleRoads(cut)},'İki uç da anıtın arkasında',one);
 const clipped=test({...cut,drawnRoads:visibleRoads(cut)},[front(6)]);
 assert.equal(clipped.length,1);
 assert(abs(clipped[0].coords[1][0])>9,'Kesilen yolun görünen ucuna bağlan');
 assert.equal(test({roads:[across]}).length,1,'Caddeyi kesen sokağa ikinci bağlantı yok');
 skip({roads:[parallel(0)]},'Üst üste döşeme');
 const along=test({roads:[parallel(22)]},[rear]);
 assert.equal(along.length,2);
 assert(along[0].main&&along[1].door);
 skip({roads:[parallel(22)]},'Eşikte başka engel',[rear],[{x:0,z:3.693}]);
 const tie=[-30,30].map(x=>({coords:[[x,-21],[x,21]]}));
 const tieMap={roads:tie},sides=[front(-18),front(18)];
 assert.deepEqual(test(tieMap,sides),test({roads:tie.slice().reverse()},sides.slice().reverse()));
 // Aynı sahne farklı harita ölçeklerinde metre cinsinden aynı sokağı verir.
 for(const scale of [.001,.081,2.7]){
  const houses=pair.map(p=>({...p,x:p.x*scale,z:p.z*scale,width:p.width*scale,depth:p.depth*scale,
   front:p.front.map(x=>x*scale)}));
  const paths=test({scale,roads:[parallel(22*scale)]},houses);
  assert.equal(paths.length,2);
  assert(paths.some(p=>p.width===3.27&&!p.main));
  assert.equal(paths.find(p=>p.main).coords[1][1],22*scale);
 }
}
examples();

// Bağımsız çakışma testi. Üreticinin doğru kırpma işlevini çağırmadan
// iki döndürülmüş dikdörtgeni dört ayırıcı eksende karşılaştır.
const epsilon=1e-9;
function rect(x,z,c,s,w,d,owner=null){
 return {x,z,c,s,w,d,owner,rx:abs(c)*w+abs(s)*d,rz:abs(s)*w+abs(c)*d};
}
function strip([x,z],[u,v],width){
 const n=hypot(u-x,v-z);
 return rect((x+u)/2,(z+v)/2,(v-z)/n,(u-x)/n,width/2,n/2);
}
function overlap(a,b){
 const x=b.x-a.x,z=b.z-a.z;
 if(abs(x)>=a.rx+b.rx-epsilon||abs(z)>=a.rz+b.rz-epsilon)return false;
 const c=abs(a.c*b.c+a.s*b.s),s=abs(a.c*b.s-a.s*b.c);
 return abs(x*a.c-z*a.s)<a.w+c*b.w+s*b.d-epsilon&&
  abs(x*a.s+z*a.c)<a.d+c*b.d+s*b.w-epsilon&&
  abs(x*b.c-z*b.s)<b.w+c*a.w+s*a.d-epsilon&&
  abs(x*b.s+z*b.c)<b.d+c*a.d+s*a.w-epsilon;
}
function inspect(m,houses,trees,paths,tag){
 const unit=m.scale,blocks=[],roads=[],doors=new Map(),nodes=new Map(),segments=new Set();
 const pos=([x,z])=>x+','+z;
 const box=h=>rect(h.x,h.z,cos(h.yaw),sin(h.yaw),h.width/2,h.depth/2,h);
 const lines=(coords,w,bucket=blocks)=>{
  for(let i=1;i<coords.length;i++){
   const a=coords[i-1],b=coords[i];
   if(pos(a)!==pos(b))bucket.push(strip(a,b,w*unit));
  }
 };
 for(const h of houses){
  blocks.push(box(h));
  if(h.front)doors.set(pos(h.front),h);
  if(h.anchor){
   const t=h.depth*.5+3.42*unit;
   doors.set(pos([h.x+t*sin(h.yaw),h.z+t*cos(h.yaw)]),h);
  }
 }
 for(const t of trees)blocks.push(rect(t.x,t.z,1,0,.42*unit,.42*unit));
 for(const w of m.walls)lines(w.coords,6);
 for(const r of m.streams)lines(r.coords,(r.width||20)+2);
 for(const f of m.seas)if(f.length)lines([...f,f[0]],2);
 for(const p of m.places){
  if(p.plot.axes)for(const f of p.plot.axes)lines(f,12);
  else if(p.plot.width)blocks.push(box(p.plot));
  else blocks.push(rect(p.x,p.z,1,0,p.symbolSize/2,p.symbolSize/2));
  for(const f of p.footprint?.lines||[])lines(f,1);
 }
 for(const q of m.drawnRoads)if(!q.kind)lines(q.coords,6.4,roads);
 const onRoad=([x,z])=>roads.some(r=>abs((x-r.x)*r.c-(z-r.z)*r.s)<epsilon&&
  abs((x-r.x)*r.s+(z-r.z)*r.c)<=r.d+epsilon);
 function node(point){
  const key=pos(point);
  assert(doors.has(key),tag+' bilinmeyen cephe');
  if(!nodes.has(key))nodes.set(key,{neighbors:[],main:0,door:0,touches:false});
  return nodes.get(key);
 }
 for(const path of paths){
  const {coords:[a,b],width,main,door}=path;
  assert.equal(path.coords.length,2,tag);
  assert([width,...a,...b].every(Number.isFinite),tag+' sonlu koordinatlar');
  const key=[pos(a),pos(b)].sort().join('|');
  assert(!segments.has(key),tag+' tekrarlanan sokak');segments.add(key);
  const len=hypot(a[0]-b[0],a[1]-b[1]);
  assert(len>0&&len<=(main ? 84 : 43)*unit+epsilon,tag+' uzunluk');
  assert(!inWater(...a,m.seas)&&!inWater(...b,m.seas),tag+' su içinde');
  const way=strip(a,b,width*unit),owner=door&&doors.get(pos(b));
  for(const block of blocks){
   if(owner&&block.owner===owner)continue;
   if(overlap(way,block))assert.fail(tag+' engel '+pos(a)+' / '+pos(b));
  }
  if(m.floor){
   const n=2*ceil(len/(8*unit));
   let prev=m.floor(...a);
   for(let i=1;i<=n;i++){
    const t=i/n,y=m.floor((1-t)*a[0]+t*b[0],(1-t)*a[1]+t*b[1]);
    assert(abs(y-prev)<=.31*len/n+epsilon,tag+' yamaç');prev=y;
   }
  }
  if(door){
   assert(owner?.anchor&&!main&&width===1.55,tag+' eşik');
   node(b).door++;
  }else if(main){
   assert(onRoad(b),tag+' görünür yola bağlantı');
   assert(width===(doors.get(pos(a)).anchor ? 2.65 : 3.67),tag+' ana yol genişliği');
   node(a).main++;
  }else{
   const j=node(a),k=node(b);
   j.neighbors.push(k);k.neighbors.push(j);
   assert([2.37,3.15,3.27].includes(width),tag+' sokak genişliği');
   const axis=strip(a,b,0);
   if(roads.some(r=>overlap(axis,r)))j.touches=true;
  }
 }
 const visited=new Set();
 for(const [key,first] of nodes){
  assert(first.neighbors.length+first.main<=3,tag+' cephe kol sınırı');
  assert.equal(first.door,Number(!!doors.get(key).anchor),tag+' kapı yolu');
  if(visited.has(first))continue;
  const pending=[first];
  let count=0,degree=0,main=0,onStreet=false;
  while(pending.length){
   const n=pending.pop();
   if(visited.has(n))continue;
   visited.add(n);count++;main+=n.main;degree+=n.neighbors.length;
   onStreet||=n.touches;
   pending.push(...n.neighbors);
  }
  assert.equal(degree,2*(count-1),tag+' kapalı çevrim');
  assert(main<=1&&!(main&&onStreet),tag+' ikinci ana yol bağlantısı');
 }
}

// Varsayılan sınama gerçek yükseklik ızgaralarını kullanır. Düz zeminde
// aynı yerleşim kurallarını ayrıca denemek için --duz seçeneği vardır.
const relief=!process.argv.includes('--duz');
const totals={views:0,active:0,local:0,main:0,doors:0,houses:0};
let elapsed=0,largest;
for(const city of cities)for(const {year} of city.epochs)for(const inset of city.inset ? [false,true] : [false]){
 const tag=city.id+'/'+year+(inset ? '/iç' : '');
 const {map,houses,trees}=sample(city,year,inset,relief);
 totals.views++;
 if(!houses.length){
  assert.deepEqual(alleyways(map,houses,trees),[],tag);
  continue;
 }
 const snapshot=JSON.stringify([map,houses,trees]);
 const start=performance.now(),paths=alleyways(map,houses,trees);
 elapsed+=performance.now()-start;
 assert.equal(JSON.stringify([map,houses,trees]),snapshot,tag+' girdisi değişti');
 const reversed={...map};
 for(const key of ['walls','seas','places','streams','roads','drawnRoads'])reversed[key]=[...map[key]].reverse();
 assert.deepEqual(alleyways(reversed,[...houses].reverse(),[...trees].reverse()),paths,tag+' sıra');
 inspect(map,houses,trees,paths,tag);
 if(paths.length)totals.active++;
 totals.houses+=houses.length;
 for(const p of paths)totals[p.main ? 'main' : p.door ? 'doors' : 'local']++;
 if(!largest||houses.length>largest.houses.length)largest={map,houses,trees,paths,tag};
}
assert(totals.views>=180&&totals.active>100&&totals.doors>0&&totals.local>0&&totals.main>0);
// Donanıma bağlı bir zaman sınırı koymadan en yoğun kesitteki süreyi
// bildir. Yükseklik sorgularının sayısı için doğrulanabilir bir üst sınır kullan.
const {map,houses,trees,paths,tag}=largest,times=[];
let samples=0;
const floor=map.floor;
if(floor)map.floor=(x,z)=>{samples++;return floor(x,z)};
for(let i=0;i<7;i++){
 samples=0;
 const start=performance.now(),result=alleyways(map,houses,trees);
 times.push(performance.now()-start);
 assert.deepEqual(result,paths,tag+' aynı veride tekrar');
 assert(samples<=houses.length*60,tag+' aşırı yükseklik örneği');
}
const median=times.sort((a,b)=>a-b)[3];
console.log(totals);
console.log((relief ? 'Kabartı' : 'Düz zemin')+' · yol üretimi '+elapsed.toFixed(1)+' ms');
console.log(tag+' · '+houses.length+' yapı ve tezgâh, '+paths.length+' parça, '+samples+' kot örneği, ortanca '+median.toFixed(1)+' ms');
