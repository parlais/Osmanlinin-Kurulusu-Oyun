// node Varliklar/Esya/dogrula.mjs
import * as T from '../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createProp,propIds,propSizes,usePropAtlas} from './modeller.mjs';

const base=new URL('../',import.meta.url);
const plan=JSON.parse(await readFile(new URL('Plan/plan.json',base)));
assert.equal(propIds.length,68);
assert.equal(new Set(propIds).size,68);
const prompts=JSON.parse(await readFile(new URL('Esya/istemler.json',base)));
const singles=JSON.parse(await readFile(new URL('Tripo/sira.json',base)));
const names=[...Array.from({length:79},(_,i)=>'E'+String(i+1).padStart(2,'0')),'Doku','Marmara','Yaprak'];
const seen=new Set();
assert.deepEqual(new Set(Object.keys(prompts)),new Set(names));
assert.deepEqual(new Set(propIds.map(id=>singles[id])),new Set(['E06',...names.slice(12,79)]));
for(const name of names){
 const file=await readFile(new URL('Esya/Referanslar/'+name+'.png',base));
 assert.equal(file.subarray(0,8).toString('hex'),'89504e470d0a1a0a',name);
 assert.equal(file.subarray(-8,-4).toString(),'IEND',name);
 assert.ok(prompts[name].length>100,name+' üretim kaydı');
 const hash=createHash('sha256').update(file).digest('hex');
 assert(!seen.has(hash),name+' yinelenen çizim');
 seen.add(hash);
 if(name==='Yaprak')assert.equal(file[25],6,'Dal çizimleri alfa içermeli');
}
const a=new T.Vector3(),b=a.clone(),c=a.clone(),eps=.0001;
let largest=0,faces=0;
for(const id of propIds){
 const rec=plan.assets.find(q=>q.id===id);
 assert.deepEqual(rec.dimensions,propSizes[id],id);
 assert.ok(rec.references.length>0,id);
 if(id==='horse'){
  const glb=await readFile(new URL('Tripo/Model/horse.glb',base));
  const meta=JSON.parse(await readFile(new URL('Tripo/Model/horse.json',base)));
  assert.equal(glb.readUInt32LE(8),glb.length);
  assert.equal(meta.bytes,glb.length);
  assert.ok(meta.triangles<=12000);
  largest=Math.max(largest,meta.triangles);faces+=meta.triangles;
  continue
 }
 for(const textures of [null,new T.Texture()]){
  usePropAtlas(textures,textures,textures);
  const obj=createProp(T,id),box=new T.Box3().setFromObject(obj,true);
  const s=box.getSize(a),[w,d]=propSizes[id];
  assert.ok(s.x<=w+eps&&s.z<=d+eps&&s.y>0,id+' ölçü');
  if(id==='desk'||id==='bench')assert.ok(Math.abs(s.y-(id==='desk'?.82:.49))<eps,id);
  assert.ok(Math.abs(box.min.y)<eps&&Math.abs(box.getCenter(b).x)<eps&&Math.abs(b.z)<eps,id+' taban');
  let count=0;
  for(const mesh of obj.children){
   const g=mesh.geometry,index=g.index.array,p=g.attributes.position,n=g.attributes.normal;
   count+=index.length/3;
   assert.equal(index.length%3,0,id);
   assert.equal(new Set(index).size,p.count,id+' kullanılmayan köşe');
   assert.ok(g.attributes.color.array.every(v=>v>=0&&v<=1),id+' renk');
   if(g.attributes.uv)assert.ok(g.attributes.uv.array.every(v=>v>=0&&v<=1),id+' UV');
   for(const value of Object.values(g.attributes))assert.ok(value.array.every(Number.isFinite),id);
   for(let i=0;i<n.count;i++)assert.ok(Math.abs(a.fromBufferAttribute(n,i).length()-1)<eps,id+' birim normal '+i);
   for(let i=0;i<index.length;i+=3){
    a.fromBufferAttribute(p,index[i]);b.fromBufferAttribute(p,index[i+1]).sub(a);c.fromBufferAttribute(p,index[i+2]).sub(a);
    assert.ok(b.cross(c).lengthSq()>=1e-17,id+' çöken üçgen');
   }
  }
  assert.ok(count>0&&count<19000,id+' üçgen adedi');
  if(textures){largest=Math.max(largest,count);faces+=count}
 }
}
console.log(propIds.length+' nesne ve '+names.length+' görsel doğrulandı. Toplam '+faces+' üçgen. En yoğun model '+largest+' üçgen.');
