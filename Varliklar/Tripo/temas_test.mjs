// Node 24 • node Varliklar/Tripo/temas_test.mjs
// Çevrimdışı. --modeller yalnız ölçüleri, --sahne=iznik tek bir sahneyi sınar.
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {detached} from './baglanti.mjs';
const parentURL=new URL('../../Kaynak/oyun3d/package.json',import.meta.url).href;
registerHooks({resolve(id,c,next){
 return next(id,id==='three'||id.startsWith('three/')?{...c,parentURL}:c)
}});
const T=await import('three');
const {MeshoptDecoder}=await import('three/addons/libs/meshopt_decoder.module.js');
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
const {Depot,people,props}=await import('../Atolye/depo.mjs');
const {populate,disposeWorld,heightAtEntry}=await import('../Atolye/dunya.mjs');
const {useHorse,propInScene,chainFloats}=await import('../Esya/modeller.mjs');
const {WATER_LEVEL}=await import('../Arazi/su.mjs');
const {adapt}=await import('../Plan/anitsahneleri.mjs');
const {monuments}=await import('../Mekan/tarih.mjs');
const {variants}=await import('./urunler.mjs');
const read=name=>readFileSync(new URL(name,import.meta.url));
const {assets,missions}=JSON.parse(read('../Plan/plan.json'));
const {scenes}=JSON.parse(read('../Plan/yerlesim.json'));
const dimensions=Object.fromEntries([...assets,...monuments].filter(p=>p.dimensions).map(p=>[p.id,p.dimensions]));
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 .register(()=>({name:'skipPixels',loadTexture:()=>Promise.resolve(new T.Texture())}));
const depot=new Depot(),models=new Map(),errors=[],soles=[];
const mm=n=>(n*1000).toFixed(2)+' mm';
const check=(ok,msg)=>{if(!ok)errors.push(msg)};
// Tekil modelin tabanı 0,1 mm, iki ayakkabı arasındaki fark en çok 1 mm.
// Arazi eğimi ve dayanak yüzlerinin konumları için sınır ayrıca 6 mm.
const v=()=>new T.Vector3(),epsilon=.0001,footLimit=.001,contact=.006;
// E06 ve K32, toplu ölçek tablosundan önceki iki özel içe aktarımdır.
for(const id of new Set(['horse','ali',...Object.keys(variants)])){
 assert(people.has(id)||props.has(id),'Planda bilinmeyen Tripo kimliği '+id);
 const bytes=read('Model/'+id+'.glb');
 const {scene}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
 depot.studio[id]=scene;
 if(id==='horse')useHorse(scene)
}

// Doku dikişlerindeki eş konumları birleştir. Aşağıdan yukarı kesitlerde
// birbirinden bağımsız iki ayakkabı ara. X=0’a göre ikiye bölmek yan çantayı,
// asayı veya geniş bir eteği ayak sanabilir. Sol/sağ önden izleyene göredir.
function shoes(points,edges){
 const weld=new Map(),names=points.map(p=>{
  const key=p.toArray().map(x=>Math.round(x*1e5)).join(',');
  if(!weld.has(key))weld.set(key,weld.size);
  return weld.get(key)
 });
 // Yere çok yaklaşan uzun etekler için en ince iki kesiti de dene.
 for(const h of [.023,.033,.047,.064,.09,.13,.012,.017]){
  const parent=Array.from({length:weld.size},(_,i)=>i);
  function find(i){
   while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}
   return i
  }
  for(const [a,b] of edges)if(points[a].y<=h&&points[b].y<=h)parent[find(names[a])]=find(names[b]);
  const groups=new Map();
  points.forEach((p,i)=>{
   if(p.y>h)return;
   const key=find(names[i]);
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(p)
  });
  const pair=[];
  for(const foot of groups.values()){
   const box=new T.Box3().setFromPoints(foot),{x,z}=box.getSize(v());
   if(foot.length>=6&&x>.043&&x<.29&&z>.10&&z<.43&&x*z>.008)
    pair.push({foot,x:box.getCenter(v()).x,y:box.min.y})
  }
  pair.sort((a,b)=>a.x-b.x);
  if(pair.length===2&&pair[1].x-pair[0].x>.08)return pair
 }
 return null
}

function measure(id,root,person=false,limits=dimensions[id]){
 root.updateMatrixWorld(true);
 const points=[],edges=[];
 let first;
 root.traverse(m=>{
  if(!m.isMesh)return;
  first??=m;
  const {index,attributes:{position:p}}=m.geometry,start=points.length;
  for(let i=0;i<p.count;i++)points.push(v().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld));
  if(!person)return;
  const at=i=>start+(index?index.getX(i):i);
  for(let i=0;i<(index?.count??p.count);i+=3){
   const a=at(i),b=at(i+1),c=at(i+2);
   if(Math.min(points[a].y,points[b].y,points[c].y)<.13)edges.push([a,b],[b,c],[c,a])
  }
 });
 const box=new T.Box3().setFromPoints(points),size=box.getSize(v()),[w,d]=limits;
 check(Math.abs(box.min.y)<epsilon&&size.y>0&&size.x>0&&size.z>0,id+' tabanı veya boyutu geçersiz');
 check(Math.max(Math.abs(box.min.x),Math.abs(box.max.x))<=w/2+epsilon&&
  Math.max(Math.abs(box.min.z),Math.abs(box.max.z))<=d/2+epsilon,id+' yatay ölçü sınırının dışında');
 const pair=person?shoes(points,edges):null;
 if(person&&!pair)errors.push(id+' iki bağımsız taban seçilemedi');
 if(pair){
  const [left,right]=pair.map(a=>a.y),gap=Math.abs(left-right);
  check(Math.min(left,right)-box.min.y<.001,id+' ayakların altında ayrı bir parça var');
  check(Math.max(left,right,gap)<=footLimit,id+' sol '+mm(left)+', sağ '+mm(right));
  soles.push({id,left,right,gap})
 }
 return {root,box,size,pair,base:points.filter(p=>p.y<box.min.y+.25),
  geometry:first.geometry,inverse:first.matrixWorld.clone().invert()}
}
for(const id of [...props,...people].sort()){
 const person=people.has(id),studio=id==='ali'||Object.hasOwn(variants,id);
 if(person&&!studio)continue;
 const unit=depot.get(id,1,studio),scene=propInScene(T,id,unit);
 const raw=measure(id,unit,person);
 if(studio||id==='horse'){
  const islands=detached(T,unit);
  check(!islands.length,id+' havada kalan parçaların üçgen sayıları '+islands.join(', '))
 }
 // Nesnelerde yatay sınıra önce ulaşılabilir, karakterde kayıtlı boy korunur.
 if(variants[id]){
  const diff=raw.size.y-variants[id].height;
  check((person?Math.abs(diff):diff)<=epsilon,id+' kayıtlı yükseklikten fark '+mm(diff))
 }
 models.set(id,scene===unit?raw:measure(id,scene))
}
soles.sort((a,b)=>b.gap-a.gap);
for(const a of soles.slice(0,5))console.log(a.id+' · sol '+mm(a.left)+', sağ '+mm(a.right)+', fark '+mm(a.gap));
console.log(soles.length+'/'+people.size+' Tripo karakteri, '+props.size+' nesne ölçüldü.');

const floating=new Set(['boat','galley','cog','raft','chain']);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),pt=v();
const count={people:0,ground:0,water:0,table:0,lights:0},worst={gap:0};
let buoy;
function surface(object,x,z){
 ray.set(pt.set(x,8,z),down);
 return ray.intersectObject(object,true)[0]?.point.y
}
function gapAt(points,matrix,floor){
 let gap=Infinity;
 for(const p of points){
  pt.copy(p).applyMatrix4(matrix);
  gap=Math.min(gap,pt.y-floor(pt.x,pt.z))
 }
 return gap
}
function table(p,shape,matrix,support,tag){
 count.table++;
 assert(support,tag+' destek eksik '+p.support);
 const local=support.matrix.clone().invert().multiply(matrix);
 // Köşe ve orta çizgideki ışınlar taşmayı, gerçek alt köşeler ise
 // temas kotunu sınar. Sekinin ortası iki tahta arasına denk gelebilir.
 let hits=0;
 for(const x of [-.46,-.23,0,.23,.46])for(const z of [-.46,-.23,0,.23,.46]){
  pt.set(x*shape.size.x,0,z*shape.size.z).applyMatrix4(local);
  const bottom=pt.y,y=surface(support.shape.root,pt.x,pt.z);
  if(Math.abs(bottom-y)<=contact)hits++
 }
 const bottom=shape.base.filter(p=>p.y<.012).sort((a,b)=>a.y-b.y);
 const sample=bottom.filter((_,i)=>i%Math.ceil(bottom.length/40)===0);
 const gap=gapAt(sample,local,(x,z)=>surface(support.shape.root,x,z)??-Infinity);
 check(hits>=20&&Math.abs(gap)<=contact,tag+' destek '+p.support+' · '+hits+'/25 nokta, temas '+mm(gap))
}
function inspect(world,scene,mode){
 const {terrain,placements,picking,labels}=world;
 const water=terrain.getObjectByName('Göl')||terrain.getObjectByName('Akarsu')||terrain.getObjectByName('Kıyı suyu');
 const slots=new Map(),links=variants.chain?chainFloats(T,placements.filter(p=>p.asset==='chain')):[];
 if(links.length&&!buoy)buoy=measure('şamandıra',links[0].model,false,[.95,1.2]);
 // Gerçek örnek matrisinden modelin ilk alt ağının yerel dönüşümünü çıkar.
 // Böylece buğday sırasının ek uzaması, dikim kotu ve yüzen ara baklalar korunur.
 for(const [mesh,items] of picking)for(const [i,p] of items.entries()){
  const shape=p.asset==='chain'&&labels.get(p.id)!==p?buoy:models.get(p.asset);
  if(slots.has(p)||shape?.geometry!==mesh.geometry)continue;
  const matrix=new T.Matrix4();
  mesh.getMatrixAt(i,matrix);
  slots.set(p,{shape,matrix:matrix.multiply(shape.inverse)})
 }
 for(const p of scene.placements){
  if(!models.has(p.asset))continue;
  const placed=labels.get(p.id);
  check(placed?.asset===p.asset&&slots.has(placed),p.id+' sahnede yok')
 }
 check(slots.size===placements.filter(p=>models.has(p.asset)).length+links.length,'Sahne veya şamandıra sayısı uyuşmuyor');
 for(const light of scene.lights){
  const slot=slots.get(labels.get(light.source));
  assert(slot,'Işık kaynağı yok '+light.source);
  pt.set(light.x,light.y,light.z).applyMatrix4(slot.matrix.clone().invert());
  check(slot.shape.box.containsPoint(pt),light.source+' ışık modelin dışında');
  count.lights++
 }
 for(const [p,{shape,matrix}] of slots){
  const tag=mode+' '+p.id+' '+p.asset+(shape===buoy?' şamandıra':'');
  if(!p.extra){
   const {min,max}=shape.box.clone().applyMatrix4(matrix);
   check(min.x>=-32-epsilon&&max.x<=32+epsilon&&min.z>=-26-epsilon&&max.z<=26+epsilon,tag+' sahne sınırını aştı')
  }
  if(p.support){table(p,shape,matrix,slots.get(labels.get(p.support)),tag);continue}
  const floor=terrain.heightAt;
  if(shape.pair){
   count.people++;
   const [a,b]=shape.pair.map(q=>gapAt(q.foot,matrix,floor));
   const gap=Math.max(Math.abs(a),Math.abs(b),Math.abs(a-b));
   check(gap<=contact,tag+' sol '+mm(a)+', sağ '+mm(b));
   if(gap>worst.gap)Object.assign(worst,{gap,tag});
   continue
  }
  const gap=gapAt(shape.base,matrix,floor);
  if(floating.has(p.asset)){
   count.water++;
   check(gap>=-epsilon,tag+' su yatağına girdi '+mm(gap));
   if(shape!==buoy)check(p.y===WATER_LEVEL,tag+' su hattı plandan farklı');
   const low=matrix.elements[13],high=low+shape.size.y*p.scale;
   for(const [x,z] of [[0,0],[.4,0],[-.4,0],[0,.4],[0,-.4]]){
    pt.set(x*shape.size.x,0,z*shape.size.z).applyMatrix4(matrix);
    const depth=terrain.waterDepth(pt.x,pt.z),y=water&&surface(water,pt.x,pt.z);
    check(depth>0&&low<y&&y<high,tag+' su kesimi geçersiz '+[x,z])
   }
  }else{
   count.ground++;
   if(p.layer==='cevre'){
    // Eğimli tarlada köşeler farklı derinliktedir. Dikim kotunu parsel
    // merkezinde, gerçek yüzey temasını en alttaki köşelerde sına.
    const buried=(p.y??0)-heightAtEntry(p);
    const level=matrix.elements[13]+buried-floor(p.x,p.z);
    check(Math.abs(level)<=contact&&gap<=contact&&buried>=0&&-gap<shape.size.y*p.scale,
     tag+' dikim kotu '+mm(level)+', en derin nokta '+mm(gap))
   }else check(Math.abs(gap)<=contact,tag+' taban farkı '+mm(gap))
  }
 }
}
if(!process.argv.includes('--modeller')){
 assert.deepEqual(missions.map(m=>m.scene).sort(),Object.keys(scenes).sort());
 const only=process.argv.find(a=>a.startsWith('--sahne='))?.slice(8);
 const tests=only?missions.filter(m=>m.scene===only):missions,used=new Set();
 assert(tests.length,'Sahne bulunamadı '+only);
 for(const {scene:key} of tests){
  const scene=adapt(key,scenes[key],dimensions);
  for(const p of scene.placements)used.add(p.asset);
  for(const compact of [true,false]){
   const world=await populate({depot,scene,key,dimensions,items:scene.placements,time:scene.lighting.time,compact});
   try{inspect(world,scene,compact?'dar':'tam')}finally{disposeWorld(world)}
  }
 }
 if(!only)for(const id of models.keys())check(used.has(id),id+' ana planda hiç denenmedi');
 console.log(tests.length+' sahne × 2 görünüm · '+count.people+' kişi, '+count.ground+' kara, '+count.water+' su, '+count.table+' destek, '+count.lights+' ışık kontrolü.');
 if(count.people)console.log('En büyük ayak açıklığı '+mm(worst.gap)+' · '+(worst.tag??'tam temas'))
}
if(errors.length){console.error(errors.join('\n'));process.exitCode=1}
