// Paketleme, görüntü çözücü veya ağ kullanmadan araziyi ve sorguları sına.
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import * as T from '../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {chart,inWater} from '../takvim.mjs';
import {landform} from './kabarti.mjs';

const load=async file=>JSON.parse(await readFile(new URL('../'+file,import.meta.url),'utf8'));
const files=(await readdir(new URL('../Sehirler/',import.meta.url))).filter(file=>file.endsWith('.json')).sort();
const texture=()=>{
 const data=Uint8Array.from({length:32*32*4},(_,k)=>k%4===3?255:120+(k%91));
 return new T.DataTexture(data,32,32,T.RGBAFormat)
};
const paper=texture(),water=texture(),earth=texture(),sources={paper,water,earth};
const close=(a,b,where,eps=.00008)=>assert(Math.abs(a-b)<eps,where+' '+a+' ≠ '+b);
function dispose(group){
 for(const m of group.children){
  m.geometry.dispose();m.material.map?.dispose();m.material.dispose()
 }
}
function meshHeight(geo,u,v){
 // Gerçek indekslerden üçgenin köşelerini alıp barycentrik kotu hesapla.
 const n=Math.sqrt(geo.attributes.position.count),i=Math.floor(u),j=Math.floor(v);
 const ix=6*(j*(n-1)+i)+(u-i+v-j>1?3:0);
 const A=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(geo.attributes.position,geo.index.getX(ix+k)));
 const at=new T.Vector3((2*u/(n-1)-1)*89,0,(2*v/(n-1)-1)*89);
 const plane=new T.Plane().setFromCoplanarPoints(...A);
 assert(plane.normal.y>0);
 return -plane.distanceToPoint(at)/plane.normal.y
}
let dates=0,maps=0,peak=0,calls=0,seas=0;
for(const file of files){
 const city=await load('Sehirler/'+file),all=await load('Yukseklik/'+file);
 maps++;
 for(const inset of city.inset?[false,true]:[false]){
  const grid=inset?all.inset:all;
  let datum;
  for(const [nr,e] of city.epochs.entries()){
   const map=chart(city,e.year,inset),key=city.id+' '+e.year+(inset?' iç':'');
   const before=JSON.stringify(map);
   const {group,floor,altitude}=landform(T,map,grid,sources);
   const base=group.children[0],b=group.userData;
   dates++;
   assert.equal(before,JSON.stringify(map),key+' değişen harita');
   assert.equal(b.credit,grid.credit);
   close(grid.radius*map.scale,b.extent,key,.001);
   close(b.datum,datum??b.datum,key);datum=b.datum;
   const detail=(grid.near||[]).reduce((sum,d)=>sum+d.cells**2*(d.steps**2-1),0);
   assert.equal(base.geometry.index.count,6*((grid.grid-1)**2+detail));
   assert(group.getObjectByName('Toprak kesiti ve kaide'));
   const sea=group.children.find(o=>o.userData.altitude!==undefined);
   assert.equal(!!sea,!!map.seas.length,key+' su');
   if(sea){
    // Bir gölü deniz düzlemine indirip derin bir çukur açma.
    const baseElevation=Math.min(...grid.rows.map(r=>Math.min(...r)));
    const peakElevation=Math.max(...grid.rows.map(r=>Math.max(...r)));
    assert(sea.userData.altitude>=baseElevation-1&&sea.userData.altitude<=peakElevation,key+' su kotu');
    if(city.id==='vidin')assert.equal(sea.userData.altitude,32);
    if(['beysehir','otlukbeli'].includes(city.id)){
     assert.equal(sea.userData.altitude,city.id==='beysehir'?1122:1890);
     assert(!!new URL(sea.userData.reference))
    }
   }
   for(const p of [...map.places,...map.names]){
    const h=floor(p.x,p.z);
    assert(Number.isFinite(h)&&h>b.bottom,key+' '+p.name);
    close((altitude(p.x,p.z)-b.datum)*map.scale,h,key);
    if(inWater(p.x,p.z,map.seas)){
     seas++;
     close(altitude(p.x,p.z),sea.userData.altitude,key+' '+p.name,.0001)
    }
   }
   const ray=new T.Raycaster(new T.Vector3(0,300,0),new T.Vector3(0,-1,0));
   function at(x,z){
    ray.ray.origin.set(x,300,z);
    const hits=ray.intersectObject(base,false);
    assert(hits.length&&hits.every(a=>Math.abs(a.point.y-hits[0].point.y)<.00009),key+' döşeme açıklığı');
    return hits[0].point.y
   }
   for(const d of grid.near||[]){
    assert.equal(d.rows.length,d.cells*d.steps+1);
    const x=(d.col*2/(grid.grid-1)-1)*89,z=(d.row*2/(grid.grid-1)-1)*89;
    const L=d.cells*178/(grid.grid-1);
    for(const [a,c] of [[0,.24],[1,.72],[.628,.081],[.371,.605],[.4,0],[.52,1]]){
     const u=x+L*a,v=z+L*c;
     if(!inWater(u,v,map.seas))close(at(u,v),floor(u,v),key+' ek ızgara '+d.name,.0001)
    }
   }
   for(let i=0;i<31;i++){
    const u=(17*i+11.63)%220,v=(31*i+2.18)%220,x=(u/110-1)*89,z=(v/110-1)*89;
    const h=detail?at(x,z):meshHeight(base.geometry,u,v),sample=floor(x,z);
    assert(Math.abs(sample-h)<.00009||sea&&Math.abs(sample-(sea.userData.altitude-b.datum)*map.scale)<.00001,key+' ağ kotu')
   }
   let tris=0;
   for(const m of group.children){
    assert(m.isMesh&&m.material.isMeshStandardMaterial&&m.receiveShadow,m.name);
    assert(!Object.values(sources).includes(m.material.map),key+' ortak doku');
    const geo=m.geometry,P=geo.attributes.position;
    assert(geo.index.count>0&&geo.index.count%3===0);
    tris+=geo.index.count/3;
    if(!nr){
     for(const [name,attr] of Object.entries(geo.attributes)){
      assert.equal(attr.count,P.count);
      assert(attr.array.every(Number.isFinite),key+' '+m.name+' '+name);
      if(name==='color')assert(attr.array.every(k=>k>=0&&k<=1),key+' renk')
     }
     assert(geo.index.array.every(j=>j>=0&&j<P.count),key+' dizin');
     geo.computeBoundingBox();
     const box=geo.boundingBox;
     for(const a of ['x','z'])assert(box.min[a]>=-89.001&&box.max[a]<=89.001,key+' dışarıda '+m.name);
     assert(box.min.y>=b.bottom-.0001,key+' taban');
     if(m===sea){
      close(box.min.y,box.max.y,key+' su yüzeyi');
      close(box.min.y,(m.userData.altitude-datum)*map.scale,key+' deniz seviyesi')
     }
    }
    // Şeridin sadece uçları değil, her örnek üçgenin içi de zemini izler.
    if(['Yol ve teker izleri','Akarsu yatakları'].includes(m.name)){
     for(let j=0;j<geo.index.count;j+=57){
      let x=0,z=0,y=0;
      for(let k=0;k<3;k++){
       const q=geo.index.getX(j+k);
       x+=P.getX(q)/3;z+=P.getZ(q)/3;y+=P.getY(q)/3
      }
      if(inWater(x,z,map.seas))continue;
      const d=y-floor(x,z);
      assert(d>.001&&d<.003,key+' kopuk şerit '+m.name+' '+d)
     }
    }
   }
   assert(tris<160000+detail*2&&group.children.length<=8,key+' geometri bütçesi');
   peak=Math.max(peak,tris);calls=Math.max(calls,group.children.length);
   dispose(group)
  }
 }
}
// Eğimli bir yüzeyde yol eninin korunması ve özel güzergâhların ayrılması.
const fake={
 city:{id:'sinama',name:'Sınama',places:[{point:[0,0]}]},xy:p=>p,scale:.1,
 places:[],walls:[],roads:[{coords:[[-8,0],[8,0]]},
 {coords:[[-12,10],[12,10]],kind:'chain'},{coords:[[-12,18],[12,18]],kind:'portage'}],
 streams:[{coords:[[-9,-4],[9,-4]],width:13}],seas:[]
};
const grid={grid:221,radius:890,rows:Array.from({length:221},(_,j)=>Array.from({length:221},(_,i)=>i+2*j))};
const a=landform(T,fake,grid,sources);
for(const [name,width] of [['Yol ve teker izleri',6.4],['Akarsu yatakları',13]]){
 const g=a.group.getObjectByName(name).geometry;g.computeBoundingBox();
 close((g.boundingBox.max.z-g.boundingBox.min.z)/fake.scale,width,name)
}
close(a.altitude(89,89),660,'ham kot');
dispose(a.group);
for(const t of Object.values(sources)){
 assert.equal(t.wrapS,T.ClampToEdgeWrapping);assert.equal(t.wrapT,T.ClampToEdgeWrapping);
 assert.equal(t.colorSpace,T.NoColorSpace);t.dispose()
}
assert(maps===71&&dates===190&&seas>0);
console.log(maps+' harita · '+dates+' dönem ve yakın görünüm · '+seas+' su konumu · en fazla '+peak+' üçgen ve '+calls+' çizim.')
