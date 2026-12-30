// Test, tarayıcıyla aynı üreticileri ve bütün coğrafya verilerini yükler.
// Görüntü dosyası çözmeden çalışmak için yalnız piksel kaynakları boş bırakılır.
import {build} from '../../../Kaynak/oyun3d/node_modules/esbuild/lib/main.js';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {resolve,rectangle,localGround} from './konum.mjs';
import {inWater} from '../takvim.mjs';
import {wallSites,visibleIntervals} from './surlar.mjs';
import {interval,obstacles,visibleRoads} from './yollar.mjs';

const here=fileURLToPath(new URL('.',import.meta.url));
const modules=fileURLToPath(new URL('../../../Kaynak/oyun3d/node_modules',import.meta.url));
const a=.3,c=Math.cos(a),s=Math.sin(a);
const line=[[-4,1],[-4,-1],[4,-1],[4,1],[-4,1]].map(([x,z])=>[c*x+s*z+11,c*z-s*x+4]);
const box=rectangle([line]);
assert(Math.abs(box.long-8)<1e-7&&Math.abs(box.short-2)<1e-7&&Math.abs(box.area-16)<1e-7);
const mock={footprint:{lines:[line]},x:11,z:4,model:'örnek',yaw:.45};
const metric={width:4,depth:1};
const q=resolve(mock,.1,metric,{span:70});
assert(q.aligned&&q.method==='trace'&&Math.abs(q.span-80)<1e-5&&Math.abs(q.yaw-a)<1e-7);
assert.equal(resolve(mock,.1,metric,{span:70,basis:'ölçü',url:'kaynak'}).span,70);
assert.equal(resolve(mock,.1,metric,{span:70,trace:false}).method,'estimate');
const example={scale:.1,places:[{id:'konak',model:'house',plot:{x:0,z:0,width:3,depth:6,yaw:Math.PI/2}}],
 roads:[{coords:[[-7,0],[0,0],[7,0]]},{coords:[[-3,-2],[4,-2]]}]};
const segments=visibleRoads(example).map(p=>p.coords);
assert.equal(segments.length,3);
assert(Math.abs(segments[0][1][0]+3.328)<1e-8&&Math.abs(segments[1][0][0]-3.328)<1e-8);
assert.deepEqual(segments[2],example.roads[1].coords);
const aGate={x:3,z:0,s:0,c:1,w:1,d:2};
assert.deepEqual(visibleIntervals([0,0],[10,0],[{...aGate,x:4},aGate]),[[0,.2],[.5,1]]);
assert.deepEqual(visibleIntervals([0,0],[10,0],[{...aGate,w:12}]),[]);
assert.deepEqual(visibleIntervals([0,0],[10,0],[{...aGate,x:5,z:2}]),[[0,1]]);
function clearOfAqueduct(map,channel,building){
 const half=.5*Math.hypot(building.plot.width,building.plot.depth);
 const center=building.plot;
 const sections=channel.plot.axes;
 let distance=Infinity;
 for(const axis of sections)for(let j=1;j<axis.length;j++){
  const [x,z]=axis[j-1],u=axis[j][0]-x,v=axis[j][1]-z;
  const factor=Math.max(0,Math.min(1,((center.x-x)*u+(center.z-z)*v)/(u*u+v*v)));
  distance=Math.min(distance,Math.hypot(center.x-x-u*factor,center.z-z-v*factor))
 }
 return distance>half+4*map.scale
}
const js=await build({
 stdin:{contents:`
 import * as T from 'three';
 import {Depot} from '../../Atolye/depo.mjs';
 import {assemble,disposeAtlas} from '../harita.mjs';
 import {cities} from '../sehirler.mjs';
 export {T,Depot,assemble,disposeAtlas,cities};
 `,resolveDir:here},nodePaths:[modules],format:'esm',bundle:true,write:false
});
async function verify(){
 const {T,Depot,cities,assemble,disposeAtlas}=await import('data:text/javascript;base64,'+Buffer.from(js.outputFiles[0].contents).toString('base64'));
 const depot=new Depot();
 depot.texture=async()=>new T.Texture();
 let total=0,homeCount=0,treeCount=0,homeMaps=0,biggest=0,allShops=0;
 const affected=new Set(),align=new Set(),models=new Set(),warnings=new Set();
 const measured={source:0,trace:0,estimate:0,point:0};
 const args=process.argv.slice(2);
 const selected=args.filter(v=>!v.startsWith('--'));
 for(const city of Object.values(cities)){
  if(selected.length&&!selected.includes(city.id))continue;
  for(const {year} of city.epochs)for(const inset of city.inset?[false,true]:[false]){
   const world=await assemble(depot,city,year,{maket:true,dwellings:true,inset});
   const {group,map,lot,labels}=world;
   const label=city.id+'/'+year+(inset?'/iç':'');
   const protectedLots=obstacles(map);
   const openings=wallSites(map);
   for(const {coords} of map.walls)for(let i=1;i<coords.length;i++){
    const [x,z]=coords[i-1],dx=coords[i][0]-x,dz=coords[i][1]-z;
    const pos=t=>[x+t*dx,z+t*dz];
    const visible=visibleIntervals(coords[i-1],coords[i],openings);
    for(const [start,end] of visible){
     if(end-start<1e-9)continue;
     assert(start>=0&&end<=1&&start<end,label);
     for(const o of openings)assert.equal(interval(pos(start),pos(end),o,-1e-8),null,label+' · sur ve '+o.id)
    }
   }
   for(const r of map.drawnRoads){
    if(r.kind)continue;
    assert(r.coords.length>1,label+' · yol');
    for(let j=1;j<r.coords.length;j++)for(const o of protectedLots)
     assert.equal(interval(r.coords[j-1],r.coords[j],o,map.scale*3.2),null,label+' · '+r.name+' / '+o.id)
   }
   assert(map.miniature&&map.places.length===labels.size&&group.userData.unitMeters>0,label);
   assert(map.backCount<=420&&map.streetCount<=340&&map.homeCount-map.backCount-map.streetCount<=108&&(!map.homeCount||map.dwellings),label);
   assert(map.stallCount<=61&&(!map.stallCount||map.dwellings),label);
   allShops+=map.stallCount;
   if(map.dwellings)assert.deepEqual(group.userData.representative,{houses:map.homeCount,stalls:map.stallCount,trees:map.treeCount});
   assert(map.treeCount<=42&&map.treeCount<=map.homeCount&&Number.isFinite(group.userData.datumMeters),label);
   treeCount+=map.treeCount;
   group.updateMatrixWorld(true);
   let count=0;
   group.traverse(o=>{
    if(!o.isMesh)return;
    const g=o.geometry;
    assert(o.matrixWorld.elements.every(Number.isFinite),label+' · '+o.name);
    for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite),label+' · '+o.name);
    if(g.attributes.color)assert(g.attributes.color.array.every(k=>k>=0&&k<=1),label+' · renk · '+o.name);
    if(o.isInstancedMesh)assert(o.count>0&&o.instanceMatrix.array.every(Number.isFinite),label+' · '+o.name);
    count+=(g.index?.count||g.attributes.position.count)/3*(o.count||1)
   });
   biggest=Math.max(count,biggest);
   assert(Number.isInteger(count)&&count>0,label);
   for(const [i,p] of map.places.entries()){
    const id=label+'/'+p.id;
    const plot=p.plot;
    assert([plot.x,plot.z,p.base,p.y,p.altitude,p.top,plot.span,plot.yaw].every(Number.isFinite),id);
    assert(p.top>=p.y&&Math.abs(p.base-map.floor(p.x,p.z))<.00001,id);
    measured[plot.method]++;
    if(!p.model)continue;
    models.add(p.model);
    if(plot.aligned)align.add(p.model);
    if(plot.method==='source')assert(plot.rule.basis&&/^https?:/.test(plot.rule.url),id);
    if(plot.method==='trace')assert(p.accuracy==='konum'&&p.footprint&&plot.rule.trace!==false,id);
    const slot=lot.children.find(o=>o.userData.id===p.id);
    if(p.model==='adana-kopru'){
     // Güncel kıyılar arasındaki köprü kesiti. Uçlar kıyıya ulaşır.
     for(const a of [-.49,-.37,0,.37,.49]){
      const wet=inWater(...localGround(plot,plot.width*a,0),map.seas);
      assert.equal(wet,Math.abs(a)<.45,id+' · Seyhan kıyısı '+a)
     }
    }
    if(['silistra-port','chilia-landing','ayasuluk-harbor','smyrna-yard','koroni-borgo'].includes(p.model)){
     for(const x of [-.21,0,.21]){
      const wet=b=>inWater(...localGround(plot,plot.width*x,plot.depth*b),map.seas);
      assert(wet(.433)&&!wet(-.43),id+' · rıhtımın kara ve su uçları '+x)
     }
     if(['silistra-port','chilia-landing','ayasuluk-harbor'].includes(p.model)){
      const level=p.y+slot.userData.draftMeters*map.scale;
      assert(Math.abs(level-map.waterLevel)<1e-6,id+' · kayık su çizgisi')
     }
    }
    if(p.model==='jaksic')assert(Math.abs(plot.width/map.scale-10.36)<.01,id+' · kule genişliği');
    if(p.model==='chain-tower'){
     const chain=map.roads.find(r=>r.kind==='chain');
     const [[x,z],[u,v]]=chain.coords;
     assert(Math.abs(Math.atan2(u-x,v-z)-plot.yaw)<1e-6,id);
     assert(plot.chainReach/map.scale>16&&plot.chainReach/map.scale<17,id);
     const links=group.getObjectByName('Haliç zinciri · halkalar');
     assert(links?.isInstancedMesh&&links.count>1000,id+' · demir halkalar');
     const first=new T.Matrix4();
     links.getMatrixAt(0,first);
     const a=first.elements[12]-x,b=first.elements[14]-z;
     assert(Math.abs(Math.hypot(a,b)-plot.chainReach)<map.scale*.45,id+' · bağlantı')
    }
    if(p.model==='kontoskalion'){
     assert(plot.anchored&&plot.method==='estimate'&&plot.parts.length===4,id);
     assert.equal(slot.userData.guardTowers,year>=1462?2:0);
     const bays=slot.userData.parts.flatMap(r=>r.slips);
     assert.equal(bays.length,10);
     assert.equal(bays.filter(Boolean).length,year>=1515?3:year>=1462?8:6);
     assert(map.walls.some(w=>w.name==='Kadırga mendireği'));
     const harbor=plot.parts[1];
     assert(Math.abs(map.altitude(harbor.x,harbor.z))<.01,id+' · iç havza')
    }
    if(['kontoskalion','halic-arsenal'].includes(p.model))assert((p.y-p.base)/map.scale<.81,id+' · kızak yüksekliği');
    if(p.model==='basilica-cistern'){
     assert(plot.underground&&p.top<p.base-.8*map.scale&&slot.userData.underground,id);
     assert(Math.abs(plot.width/map.scale-65)<.001&&Math.abs(plot.depth/map.scale-140)<.001,id);
    }
    if(p.model==='sphendone')assert.equal(slot.children[0].userData.columns,year>=1550?0:year>=1500?17:30);
    if(plot.anchored){
     assert(plot.edge.length>0&&plot.edge.flat().every(Number.isFinite)&&plot.look.every(Number.isFinite),id);
     const parts=slot.userData.parts;
     if(p.model==='rumeli-fort'){
      assert.deepEqual(parts.slice(0,3).map(x=>x.height),[28,22,21]);
      const [a,b,c]=parts.map(obj=>obj.origin?.[1]);
      assert(a>b+18&&c>b+18&&b>=-.1,id+' · kuleler')
     }
     if(p.model==='hippodrome'){
      assert(Math.abs(plot.span-74.6)<.2,id);
      for(const [n,obj] of parts.entries()){
       const bb=new T.Box3().setFromObject(slot.children[n],true);
       assert(Math.abs((bb.max.y-bb.min.y)/map.scale-obj.height)<.001,id+' · '+obj.id)
      }
     }
     if(plot.linear){
      assert.equal(parts.length,2,id);
      for(const [i,d] of [592.4,199.28].entries())assert(Math.abs(parts[i].arcLength/d-1)<.12,id+' · hat '+i)
     }
    }
    const b=new T.Box3().setFromObject(slot,true);
    assert(Math.abs(b.min.y-p.y)<.0001&&Math.abs(b.max.y-p.top)<.0001,id+' · taban');
    assert(Math.abs(plot.span*map.scale-p.symbolSize)<.00001,id+' · ölçek');
    if(args.includes('--ayrinti'))console.log(id,p.model,plot.method,Math.round(plot.span)+' m',Math.round((p.y-p.base)/map.scale)+' m taban farkı');
    for(const r of map.places.slice(i+1)){
     if(!r.model||plot.underground||r.plot.underground)continue;
     if(plot.linear&&clearOfAqueduct(map,p,r)||r.plot.linear&&clearOfAqueduct(map,r,p))continue;
     if(Math.hypot(plot.x-r.plot.x,plot.z-r.plot.z)<.33*(Math.min(plot.width,plot.depth)+Math.min(r.plot.width,r.plot.depth)))warnings.add(city.id+'/'+p.id+' + '+r.id);
    }
   }
   if(map.homeCount){homeMaps++;affected.add(city.id);homeCount+=map.homeCount}
   total++;
   if(args.includes('--kent'))console.log(label,map.places.length,'yer',count,'üçgen',map.homeCount,'ev',map.stallCount,'tezgâh');
   disposeAtlas(world)
  }
 }
 if(!selected.length){
  const list=Object.values(cities);
  const needed=new Set(list.flatMap(c=>c.places.filter(p=>p.model).map(p=>p.model)));
  assert.equal(total,list.reduce((n,c)=>n+c.epochs.length*(c.inset?2:1),0));
  assert.deepEqual(models,needed);
 }
 console.log(total,'kesit ·',models.size,'model · yoğun makette',biggest,'üçgen.');
 console.log('Tekrarlı kullanımlar dahil',measured,'· güncel ekseni kullanılan model',align.size);
 console.log(affected.size,'coğrafyada',homeMaps,'kesit · isteğe bağlı toplam',homeCount,'konut ve',treeCount,'ağaç.');
 console.log(allShops,'pazar tezgâhı.');
 if(warnings.size)console.log('Yakın konumlar',Array.from(warnings));
}
verify().catch(e=>{console.error(e.message,String(e.stack).replace(/data:text[^)\n]+/g,'paket').slice(0,800));process.exitCode=1})
