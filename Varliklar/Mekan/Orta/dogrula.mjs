// Üç bölgesel haritanın zaman kesitleri ve 1402 Ankara modelleri.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {chart,inWater,historyFor,projection,validAt} from '../../Tarih/takvim.mjs';
import {evidence} from '../../Tarih/okuma.mjs';
import {siteIds,siteNames,siteSizes,createSite,useArchitectureAtlas} from './modeller.mjs';
const load=path=>readFile(new URL(path,import.meta.url));
const image=await load('Referanslar/A01.png');
assert.deepEqual([image.readUInt32BE(16),image.readUInt32BE(20)],[1536,1024]);
assert.equal(image.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
assert.equal(image.subarray(-8,-4).toString(),'IEND');
assert.ok(JSON.parse(await load('paftalar.json')).referanslar.A01.length>100);
assert.equal(new Set(siteIds).size,6);
assert.deepEqual(Object.keys(siteSizes),siteIds);
assert.deepEqual(Object.keys(siteNames),siteIds);
assert.throws(()=>createSite(T,'bilinmeyen-yapi'),RangeError);
const cities={};
const allSources=new Set(),allModels=new Set();
const maps={cimpe:[1348,1350,1352,1353,1357],sakarya:[1304,1305],ankara:[1402]};
for(const [id,epochs] of Object.entries(maps)){
 const c=JSON.parse(await load('../../Tarih/Sehirler/'+id+'.json'));
 cities[id]=c;
 assert.equal(c.id,id);
 assert.deepEqual(c.epochs.map(e=>e.year),epochs);
 const refs=new Set(c.sources.map(s=>s.id)),used=new Set();
 assert.equal(refs.size,c.sources.length);
 for(const r of c.sources){
  assert.ok(r.title&&r.note&&/^https?:$/.test(new URL(r.url).protocol),r.id);
  allSources.add(r.url);
 }
 assert.equal(new Set(c.places.map(p=>p.id)).size,c.places.length);
 for(const item of [...c.places,...c.roads,...c.rivers,...c.walls,...c.waterNotes||[],c.method]){
  assert.ok(item.sources.length>0&&item.note);
  for(const r of item.sources){
   assert.ok(refs.has(r),r);
   used.add(r);
  }
  if(item!==c.method)assert.ok(['konum','yaklaşık','temsili'].includes(item.accuracy));
  if(item.point){
   assert.ok(item.name&&Number.isFinite(item.yaw),item.id);
   assert.ok(epochs.some(y=>validAt(item,y)),item.id+' zaman aralığı');
   const exact=item.accuracy==='konum';
   const controls=exact?[item.osm]:item.osmRefs;
   assert.ok(controls?.length,item.id);
   for(const o of controls)assert.match(o,/^(node|way|relation)\/\d+$/);
   if(id==='ankara'&&siteIds.includes(item.model)){
    assert.equal(siteNames[item.model],item.name);
    allModels.add(item.model);
   }
  }
 }
 assert.deepEqual(used,refs);
 for(const y of epochs){
  const m=chart(c,y);
  assert.equal(m.epoch.year,y);
  const [,keys]=evidence(c,y);
  for(const key of keys.split(' '))assert.ok(refs.has(key),key);
  assert.ok(m.places.some(p=>p.id===m.epoch.focus));
  assert.equal(new Set(m.places.map(p=>p.point.join(','))).size,m.places.length);
  for(const p of m.places)assert.ok(!inWater(p.x,p.z,m.seas),p.id+' karada olmalı');
  for(const p of m.names)assert.ok(inWater(p.x,p.z,m.seas),p.name+' denizde olmalı');
  for(const line of [...m.roads,...m.walls,...m.streams]){
   assert.ok(line.coords.length>=2&&line.coords.flat().every(Number.isFinite));
   if(m.roads.includes(line))assert.equal(line.accuracy,'temsili');
   for(let j=1;j<line.coords.length;j++){
    const [x,z]=line.coords[j],[a,b]=line.coords[j-1];
    assert.ok(Math.hypot(x-a,z-b)/m.scale>.001,line.name+' yinelenen nokta');
   }
  }
  console.log(id+' '+y+' · '+m.places.length+' yer, '+m.streams.length+' akarsu, '+m.walls.length+' sur, '+m.roads.length+' yön bağlantısı');
 }
}
assert.deepEqual(allModels,new Set(siteIds));
for(const [scene,id,y] of [
 ['karesi','cimpe',1348],['bogaz','cimpe',1350],['gece-gecisi','cimpe',1352],['cimpe','cimpe',1353],
 ['trakya','cimpe',1357],['sakarya','sakarya',1305],['cubuk','ankara',1402],['ankara','ankara',1402]
]){
 const entry=historyFor(cities,scene);
 assert.equal(entry?.city.id,id,scene);
 assert.equal(entry.epoch.year,y,scene);
}
const count=c=>c.places.filter(p=>p.name.startsWith('Çimpe ')&&p.model==='fort').length;
assert.equal(count(chart(cities.cimpe,1352)),0);
assert.equal(count(chart(cities.cimpe,1353)),3);
assert.equal(chart(cities.cimpe,1353).places.some(p=>p.id==='gelibolu-sonra'),false);
const latest=chart(cities.cimpe,1357);
assert.equal(latest.places.some(p=>p.id==='gelibolu-sonra'),true);
for(const link of latest.roads.slice(0,2)){
 assert.ok(link.coords.some(([x,z])=>inWater(x,z,latest.seas)),link.name);
 assert.ok(link.coords.some(([x,z])=>!inWater(x,z,latest.seas)),link.name);
}
// Karşılıklı kıyılarda yapay bir deniz kesintisi oluşmamalı.
assert.equal(latest.seas.length,1);
for(const route of latest.seas){
 const shape=route.map(([x,z])=>new T.Vector2(x,z));
 const faces=T.ShapeUtils.triangulateShape(shape,[]);
 assert.equal(faces.length,shape.length-2,'Çanakkale su alanı');
 const surface=faces.reduce((area,tri)=>area+Math.abs(T.ShapeUtils.area(tri.map(i=>shape[i]))),0);
 assert.ok(Math.abs(surface-Math.abs(T.ShapeUtils.area(shape)))<1e-5,'Boğaz kıyıları kesişiyor');
}
const [sakarya,...branches]=cities.sakarya.rivers;
for(const branch of branches){
 assert.ok(sakarya.points.some(p=>p.join(',')===branch.points.at(-1).join(',')),branch.name+' kavşağı');
}
const castle=chart(cities.ankara,1402,true);
assert.ok(castle.inset&&castle.epoch.focus==='akkale'&&castle.walls.length===4);
assert.deepEqual(new Set(castle.places.map(p=>p.id)),new Set(cities.ankara.inset.places));
assert.ok(castle.places.every(p=>Math.abs(p.x)<castle.firstView.width/2&&Math.abs(p.z)<castle.firstView.height/2),'Kale yakın planının dışında işaret');
const anchor=id=>cities.ankara.places.find(p=>p.id===id);
const [east,south]=projection(anchor('arslan').point)(anchor('ahi').point);
assert.ok(east>0&&south<0&&Math.abs(Math.hypot(east,south)-50)<6,'Türbe konumu');
assert.ok(cities.ankara.rivers[0].points.some(p=>Math.hypot(...projection(anchor('akkopru').point)(p))<.01));
assert.ok(Math.hypot(...projection(anchor('zindan').point)(anchor('meliksah').point))>25000);

const mat=new T.Texture();
const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),epsilon=.0001;
const ray=new T.Raycaster(),dir=new T.Vector3(),point=new T.Vector3();
let tests=0,bytes=0,triangles=0,max=0,drawCalls=0;
function openings(id,model,size){
 model.updateMatrixWorld(true);
 const hit=(a,d)=>{
  tests++;
  ray.set(point.set(...a),dir.set(...d));
  return ray.intersectObject(model,true)[0]?.distance??Infinity;
 };
 if(id==='ankara-akkopru'){
  let spans=0,open=false;
  for(let j=0;j<=900;j++){
   const z=-11.25+j*.025;
   const clear=hit([-4,.286,z],[1,0,0])===Infinity;
   if(clear&&!open)spans++;
   open=clear;
  }
  assert.equal(spans,7,'Akköprü yedi gözlü');
  for(const s of [-1,1])for(const x of [-.7,0,.7]){
   for(let j=0;j<=112;j++){
    const z=j*.1*s,h=6-hit([x,6,z],[0,-1,0]);
    assert.ok(Math.abs(h-(4.31-.247*Math.abs(z)))<.04,'Yol eğimi '+[x,z,h]);
   }
  }
  assert.equal(hit([-4,3.36,0],[1,0,0]),Infinity,'Orta kemer');
  for(const offset of [3.974,7.02,9.564])for(const s of [-1,1]){
   assert.equal(hit([-4,1.1,offset*s],[1,0,0]),Infinity);
   assert.ok(hit([-4,2.77,offset*s],[1,0,0])<4.1||offset>4);
  }
 }
 if(id==='ankara-zindan'){
  for(const a of [-.63,0,.63])for(const y of [.42,1.31,2.24]){
   assert.ok(hit([a,y,6],[0,0,-1])>8.75,'Parmak Kapı geçişi');
   assert.ok(hit([7,y,-1.88+a],[-1,0,0])>10.12,'Zindan Kapı geçişi');
   assert.ok(hit([a,y,6],[0,0,-1])<10.5,'Avluda dönüş duvarı');
   assert.ok(hit([a,12,-1.88+a],[0,-1,0])>11.83,'Açık avlu');
  }
 }
 if(id==='ankara-akkale'){
  assert.ok(hit([0,15,0],[0,-1,0])<5.8,'Başburç');
  for(const side of [-1,1])assert.ok(hit([side*5,11,-1],[0,-1,0])<7.3,'Yan sur');
 }
 if(id==='ankara-augustus'){
  let count=0,prev=false;
  for(let i=0;i<410;i++){
   const z=i*.02-3.33,open=hit([0,5.33,z],[1,0,0])===Infinity;
   if(open&&!prev)count++;
   prev=open;
   assert.ok(hit([0,5.33,z],[-1,0,0])<3.6,'Kuzeybatı gövdesi');
  }
  assert.equal(count,3,'Güneydoğu pencereleri');
  for(let i=-5;i<=5;i++){
   const floor=10-hit([0,10,i],[0,-1,0]);
   assert.ok(Math.abs(floor-1.27)<.05,'Kesit açık olmalı');
  }
  let steps=0,previous=0;
  for(let j=0;j<167;j++){
   const y=10-hit([0,10,size.z/2-.031-j*.01],[0,-1,0]);
   if(y>previous+.08)steps++;
   previous=y;
  }
  assert.equal(steps,8,'Podyum basamakları');
 }
 if(id==='ankara-arslan'){
  // Aydınlıkta görülen 4 × 6 direğin merkezine yatay bakış.
  for(let i=0;i<4;i++)for(let j=0;j<6;j++){
   const x=7.83*((i+.5)/4-.5),z=10.03*((j+.5)/6-.5)-.41;
   const t=hit([x-.42,2.1,z],[1,0,0]);
   assert.ok(t>.22&&t<.39,'Ahşap direk '+[i,j,t]);
  }
  assert.ok(hit([-3.205,16,5.45],[0,-1,0])<4.1,'Kuzey girişinin doğusundaki minare');
 }
 if(id==='ankara-ahi'){
  assert.ok(hit([0,11,0],[0,-1,0])<3.3,'Sekiz dilimli külâh');
 }
}
for(const id of siteIds){
 const [w,d]=siteSizes[id],sheet='A01';
 useArchitectureAtlas(mat);
 const model=createSite(T,id);
 useArchitectureAtlas(null);
 const flat=createSite(T,id);
 assert.equal(model.name,id);
 assert.equal(model.userData.asset,id);
 assert.equal(model.userData.level,1);
 assert.ok(model.isGroup&&model.children.length>0&&model.children.length<=2,id+' yüzey grubu');
 const bounds=new T.Box3().setFromObject(model);
 const center=bounds.getCenter(new T.Vector3()),dimensions=bounds.getSize(new T.Vector3());
 assert.ok(dimensions.x<=w+epsilon&&dimensions.z<=d+epsilon&&dimensions.y>0,id+' taban sınırı');
 assert.ok(Math.abs(center.x)+Math.abs(center.z)+Math.abs(bounds.min.y)<epsilon,id+' merkez');
 openings(id,model,dimensions);
 let tris=0,ram=0;
 for(const [j,mesh] of model.children.entries()){
  const g=mesh.geometry,a=g.attributes,{position,normal,uv}=a,indices=g.index.array;
  assert.equal(mesh.material.map,uv?mat:null,id+' atlas malzemesi');
  assert.equal(flat.children[j].material.map,null,id+' düz renk');
  assert.deepEqual(position.array,flat.children[j].geometry.attributes.position.array,id+' yeniden üretim');
  assert.deepEqual(indices,flat.children[j].geometry.index.array,id+' üçgen sırası');
  assert.equal(indices.length%3,0,id+' üçgen indeksi');
  assert.ok(indices.every(n=>n>=0&&n<position.count),id+' geçersiz tepe');
  for(const attr of Object.values(a)){
   assert.ok(attr.count===position.count&&attr.array.every(Number.isFinite),id+' öznitelik');
   ram+=attr.array.byteLength;
  }
  if(uv)assert.ok(uv.array.every(n=>n>=0&&n<=1),id+' UV sınırları');
  for(let v=0;v<normal.count;v++)assert.ok(Math.abs(A.fromBufferAttribute(normal,v).length()-1)<epsilon,id+' birim normal');
  for(let t=0;t<indices.length;t+=3){
   A.fromBufferAttribute(position,indices[t]);
   B.fromBufferAttribute(position,indices[t+1]).sub(A);
   C.fromBufferAttribute(position,indices[t+2]).sub(A);
   assert.ok(B.cross(C).lengthSq()>1e-17,id+' sıfır alanlı üçgen');
  }
  tris+=indices.length/3;
  ram+=indices.byteLength;
  drawCalls++;
 }
 assert.ok(tris>0&&tris<=15000,id+' üçgen bütçesi '+tris);
 triangles+=tris;
 max=Math.max(max,tris);
 bytes+=ram;
 const extent=dimensions.toArray().map(n=>n.toFixed(2)).join(' × ');
 console.log([sheet,id,tris,Math.ceil(ram/1024)+' KiB',extent,siteNames[id]].join('\t'));
 for(const root of [model,flat])for(const mesh of root.children){
  mesh.geometry.dispose();
  mesh.material.dispose();
 }
}
mat.dispose();

console.log(siteIds.length+' model, '+allSources.size+' kaynak, '+tests+' ışın doğrulandı.');
console.log('Toplam '+triangles+' üçgen, en yüksek '+max+'. '+drawCalls+' çizim çağrısı. Doku hariç '+(bytes/1048576).toFixed(2)+' MiB.');
