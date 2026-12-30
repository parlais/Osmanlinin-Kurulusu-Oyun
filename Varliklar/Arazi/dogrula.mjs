// node Varliklar/Arazi/dogrula.mjs ile yerleşim ve Three.js yüzeylerini sına.
// Tarayıcı veya ağ gerekmez. PNG'ler burada yalnızca tür ve boyut açısından
// sınanır. Doku ve ışığın görsel denetimi atölyede yapılır.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import * as T from '../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {createTerrain,WATER_LEVEL} from './arazi.mjs';
import {createProp} from '../Esya/modeller.mjs';
import {survey} from './alan.mjs';

const read=path=>readFile(new URL(path,import.meta.url));
const {scenes}=JSON.parse(await read('../Plan/yerlesim.json'));
const {assets}=JSON.parse(await read('../Plan/plan.json'));
const dimensions=Object.fromEntries(assets.filter(a=>a.dimensions).map(a=>[a.id,a.dimensions]));

for(const name of ['A01','Doku','Su']){
 const data=await read('Referans/'+name+'.png');
 assert.equal(data.readUInt32BE(0),0x89504e47,name);
 assert.ok(data.readUInt32BE(16)>=1024&&data.readUInt32BE(20)>=1024,name);
}
assert.equal(WATER_LEVEL,-.05);
assert.equal(Object.keys(scenes).length,120);
const models=new Map();
const tree=id=>{
 if(!models.has(id))models.set(id,createProp(T,id));
 return models.get(id);
};
const states=new Set(),terrainStats=new Set();
let maxBase=0,maxExtras=0,maxCalls=0,countWaters=0,countCompiled=0;
function inspect(key,compact){
 const scene=scenes[key];
 const options={tree,dimensions,compact};
 const {depth,road,shore}=survey(scene,options);
 assert.equal(!!shore,!!scene.water.length,key);
 terrainStats.add(scene.biome);
 if(shore){
  countWaters++;
  for(const p of scene.placements){
   if(['boat','raft','galley','cog'].includes(p.asset))assert.ok(depth(p.x,p.z)>0,p.id);
  }
  for(const u of [-23,-9,0,9,23]){
   const v=shore.left(u);
   assert.ok(Math.abs(depth(...shore.point(u,v)))<1e-6,key);
   assert.ok(depth(...shore.point(u,v+1))>0,key);
   assert.ok(depth(...shore.point(u,v-1))<0,key);
  }
 }
 for(const path of scene.roads)for(const [x,z] of path)assert.ok(road(x,z)<0,key);
 const before=JSON.stringify(scene);
 const group=createTerrain(T,scene,options);
 assert.ok(before===JSON.stringify(scene),key+' değiştirildi');
 for(const p of group.obstacles){
  assert.ok(Number.isFinite(p.x+p.z+p.r)&&p.r>0&&p.id,key+' çevre engeli');
 }
 for(const p of scene.placements){
  assert.ok(Number.isFinite(group.heightAt(p.x,p.z)),p.id);
  assert.equal(group.isWater(p.x,p.z),group.waterDepth(p.x,p.z)>0,p.id);
  assert.ok(Number.isFinite(group.roadDistance(p.x,p.z)),p.id);
 }
 for(const x of [-55,-42,0,40,55])for(const z of [-53,-35,0,36,57]){
  assert.ok(Number.isFinite(group.heightAt(x,z)+group.waterDepth(x,z)+group.roadDistance(x,z)),key);
 }
 const hash=createHash('sha256');
 let base=0,extras=0,calls=0;
 group.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const g=mesh.geometry,n=g.attributes.position.count;
  const indexCount=g.index?.count??n;
  assert.ok(indexCount>0&&indexCount%3===0,mesh.name);
  if(g.index)for(const i of g.index.array)assert.ok(i<n&&i>=0,mesh.name);
  for(const attr of Object.values(g.attributes)){
   assert.equal(attr.count,n,mesh.name);
   for(let i=0;i<attr.array.length;i++)
    if(!Number.isFinite(attr.array[i]))assert.fail(key+' sonlu olmayan değer '+mesh.name);
  }
  if(g.attributes.color){
   for(const v of g.attributes.color.array)
    if(v<0||v>1)assert.fail(key+' geçersiz köşe rengi '+mesh.name);
  }
  if(mesh.isInstancedMesh){
   for(const v of mesh.instanceMatrix.array)assert.ok(Number.isFinite(v),mesh.name);
   extras+=indexCount/3*mesh.count;
  }else{
   const normals=g.attributes.normal.array;
   for(let j=0;j<normals.length;j+=3){
    const len=normals[j]**2+normals[j+1]**2+normals[j+2]**2;
    if(Math.abs(len-1)>.001)assert.fail(key+' bozuk normal '+mesh.name+' '+j);
   }
   const xyz=g.attributes.position.array,ix=g.index.array;
   for(let j=0;j<indexCount;j+=3){
    const a=ix[j]*3,b=ix[j+1]*3,c=ix[j+2]*3;
    const x=xyz[b]-xyz[a],y=xyz[b+1]-xyz[a+1],z=xyz[b+2]-xyz[a+2];
    const u=xyz[c]-xyz[a],v=xyz[c+1]-xyz[a+1],w=xyz[c+2]-xyz[a+2];
    const area2=(y*w-z*v)**2+(z*u-x*w)**2+(x*v-y*u)**2;
    if(area2<1e-20)assert.fail(key+' sıfır yüzey alanı '+mesh.name+' '+j);
   }
   base+=indexCount/3;
   hash.update(new Uint8Array(g.attributes.position.array.buffer));
  }
  calls+=Math.max(1,g.groups.length);
  if(!mesh.isInstancedMesh){
   g.dispose();
   for(const mat of [mesh.material].flat()){
    mat.map?.dispose();
    mat.dispose();
   }
  }else mesh.dispose();
 });
 assert.ok(base<130000,key+' temel '+base);
 assert.ok(extras>0&&extras<=130000,key+' çevre '+extras);
 assert.ok(calls<30,key+' çizim '+calls);
 maxBase=Math.max(maxBase,base);maxExtras=Math.max(maxExtras,extras);maxCalls=Math.max(maxCalls,calls);
 countCompiled++;
 return hash.digest('hex');
}
for(const key of Object.keys(scenes)){
 const digest=inspect(key,false);
 assert.ok(!states.has(digest),key+' kendine özgü yüzey içermiyor.');
 states.add(digest);
}
const wet=countWaters;
assert.equal(states.size,120);assert.equal(terrainStats.size,7);
for(const key of ['sogut','izmit'])assert.equal(inspect(key,true),inspect(key,true),key+' yeniden üretilemiyor.');
console.log(states.size+' sahne, '+wet+' su, '+terrainStats.size+' iklim, '+countCompiled+' üretim sınandı.');
console.log('En yüksek temel geometri '+maxBase+', dış çevre '+maxExtras+' üçgen. En çok '+maxCalls+' çizim.');
