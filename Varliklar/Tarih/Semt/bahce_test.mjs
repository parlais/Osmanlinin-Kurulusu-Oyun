// Mevcut ağaç geometrileri, maket kotları ve dönem kayıtlarıyla çevrimdışı sınama.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import * as T from '../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {createProp} from '../../Esya/modeller.mjs';
import {chart,traces,inWater} from '../takvim.mjs';
import {landform} from '../Kabarti/kabarti.mjs';
import {district} from './semt.mjs';
import {gardens} from './bahce.mjs';

const json=file=>JSON.parse(readFileSync(new URL(file,import.meta.url),'utf8'));
const {footprints}=json('../izler.json');
const {hypot,min,max,abs,cos,sin,PI}=Math;
const ratio={},used=new Set();
for(const id of ['oak','pine','olive','palm','cypress']){
 const bounds=new T.Box3().setFromObject(createProp(T,id),true).getSize(new T.Vector3());
 ratio[id]=hypot(bounds.x,bounds.z)/(2*bounds.y)
}
function distance(p,coords,loop=false){
 let best=Infinity;
 for(let j=1;j<coords.length+(loop?1:0);j++){
  const [x,z]=coords[j-1],[u,v]=coords[j%coords.length],dx=u-x,dz=v-z;
  const t=max(0,min(1,((p.x-x)*dx+(p.z-z)*dz)/(dx*dx+dz*dz||1)));
  best=min(best,hypot(x+t*dx-p.x,z+t*dz-p.z))
 }
 return best
}
let total=0,count=0,active=0,peak=0;
const radius=t=>t.height*ratio[t.model];
for(const file of readdirSync(new URL('../Sehirler',import.meta.url)).filter(n=>n.endsWith('.json')).sort()){
 const city=json('../Sehirler/'+file),grids=json('../Yukseklik/'+file);
 for(const {year} of city.epochs)for(const inset of city.inset?[false,true]:[false]){
  const map=traces(chart(city,year,inset),footprints,true);
  const s=map.scale,label=city.id+' '+year;
  for(const [j,p] of map.places.entries()){
   // Deneme için simgeleri fiziksel yapı ölçeğine yaklaştır ve farklı
   // merkezler ekle. Gerçek makette kurucu ölçülerini kendisi alır.
   p.symbolSize=(p.model?(p.footprint?.span||26):8)*s;
   if(p.model)p.plot={x:p.x+(j%3-1)*s*2,z:p.z,extent:p.symbolSize}
  }
  const homes=district(map);
  count++;
  assert.deepEqual(gardens(map,[]),[]);
  if(!homes.length)continue;
  const {group,floor}=landform(T,map,inset?grids.inset:grids);
  map.floor=floor;
  const snapshot=JSON.stringify([map,homes]);
  const trees=gardens(map,homes);
  assert.deepEqual(gardens(map,[...homes].reverse()),trees,label+' sıra');
  assert.deepEqual(gardens({...map,floor:(x,z)=>x+z},homes),[],label+' dik yamaç');
  assert.equal(snapshot,JSON.stringify([map,homes]),label+' değişen veri');
  assert(trees.length<=42&&trees.length<=Math.ceil(.37*homes.length));
  total+=trees.length;peak=max(peak,trees.length);if(trees.length)active++;
  for(const [i,t] of trees.entries()){
   const {x,z,height,yaw,model}=t,r=radius(t);
   used.add(model);
   assert.deepEqual(Object.keys(t).sort(),['height','model','x','yaw','z']);
   assert([x,z,height,yaw,r].every(Number.isFinite)&&abs(yaw)<=PI&&height>=3.8*s&&height<=11.6*s,label);
   if(model==='palm')assert(['kahire','bagdat','aris'].includes(city.id),label+' hurma kuşağı');
   if(city.id==='aris')assert.equal(model,'palm',label+' Arîş bahçesi');
   assert(!inWater(x,z,map.seas),label+' su');
   for(const poly of map.seas)assert(distance(t,poly,true)>=r+2*s,label+' kıyı');
   for(const road of map.roads)assert(distance(t,road.coords)>=r+5*s,label+' yol');
   for(const wall of map.walls)assert(distance(t,wall.coords)>=r+7*s,label+' sur');
   for(const a of map.streams)assert(distance(t,a.coords)>=r+(2+(a.width||20)/2)*s,label+' yatak');
   for(const p of map.places){
    assert(hypot(p.x-x,p.z-z)>=r+.71*p.symbolSize+3*s,label+' anıt');
    if(p.plot)assert(hypot(p.plot.x-x,p.plot.z-z)>=r+.71*p.plot.extent+3*s,label+' anıt merkezi');
    for(const f of p.footprint?.lines||[])assert(distance(t,f)>=r+2*s,label+' iz')
   }
   assert(homes.some(h=>hypot(x-h.x,z-h.z)<21*s&&(x-h.x)*sin(h.yaw)+(z-h.z)*cos(h.yaw)<0),label+' arka bahçe');
   for(const h of homes)assert(hypot(x-h.x,z-h.z)>=r+hypot(h.width,h.depth)/2+s,label+' ev');
   for(const q of trees.slice(0,i))assert(hypot(x-q.x,z-q.z)>=r+radius(q)+2*s,label+' taç');
   for(let j=0;j<8;j++){
    const a=j*PI/4;
    assert(abs(floor(x+r*sin(a),z+r*cos(a))-floor(x,z))<.28*r,label+' eğim')
   }
  }
  for(const o of group.children){o.material.map?.dispose();o.material.dispose();o.geometry.dispose()}
 }
}
assert(count>=115&&active>80&&total>0);
assert.deepEqual(used,new Set(Object.keys(ratio)));
console.log(count+' görünüm, '+active+' bahçeli kesit, '+total+' temsili ağaç. Bir makette en çok '+peak+' ağaç.')
