// Üç boyutlu kesitler ile paftaların sırası ve metre tablosunu birlikte sınar.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {monuments,createMonument} from './tarih.mjs';
import {phaseCount} from './evreler.mjs';
import {sizes as actual} from '../Tarih/Olcek/boyutlar.mjs';
export async function verify(folder,letter,library,sizes,extra){
 const {siteIds,siteSizes,siteNames,createSite,useArchitectureAtlas}=library;
 const read=path=>readFile(new URL(folder+'/'+path,import.meta.url));
 const prompts=JSON.parse(await read('istemler.json'));
 assert.equal(new Set(siteIds).size,18);
 assert.equal(siteIds.length,18);
 assert.deepEqual(new Set(Object.keys(sizes)),new Set(siteIds));
 assert.throws(()=>createSite(T,'tanimlanmamis'),RangeError);
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),ray=new T.Raycaster();
 let total=0,peak=0,rays=0,versions=0;
 for(const [i,id] of siteIds.entries()){
  const record=monuments.find(r=>r.id===id),key=letter+'0'+(Math.floor(i/6)+1);
  const ref='Referanslar/'+key+'.png';
  assert.deepEqual(record.references,['Mekan/'+folder+'/'+ref]);
  assert.equal(record.name,siteNames[id]);
  assert.equal(record.slot,1+i%6);
  const bounds=sizes[id];
  assert(bounds.span>0&&bounds.cap>0&&bounds.breadth>0&&bounds.breadth<=bounds.span,id+' metre');
  assert.equal(actual[id].cap,bounds.cap);
  assert.equal(actual[id].breadth,bounds.breadth);
  if(bounds.basis)assert.match(bounds.url,/^https?:\/\//,id);
  if(i%6===0){
   const bytes=await read(ref);
   assert(prompts[key].length>500);
   assert.equal(bytes.readUInt32BE(0),0x89504e47);
   assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[1536,1024])
  }
  for(let level=1;level<=phaseCount(id);level++){
   versions++;
   const atlas=new T.Texture();
   useArchitectureAtlas(atlas);
   const root=createMonument(T,id,level);
   useArchitectureAtlas(null);
   const plain=createSite(T,id,level);
   root.updateMatrixWorld(true);
   const box=new T.Box3().setFromObject(root,true),sz=box.getSize(a),center=box.getCenter(b);
   const [w,d]=siteSizes[id];
   assert(sz.x>w*.6&&sz.z>d*.58&&sz.x<w+.001&&sz.z<d+.001&&sz.y>.3,id+' sınır');
   assert(Math.abs(center.x)+Math.abs(center.z)+Math.abs(box.min.y)<.0001,id+' köken');
   assert(root.children.length>=1&&root.children.length<=2,id+' çizim sayısı');
   let count=0;
   for(const [n,m] of root.children.entries()){
    const g=m.geometry,{normal,position,uv}=g.attributes;
    assert.equal(m.material.map,uv?atlas:null);
    assert.deepEqual(plain.children[n].geometry.attributes.position.array,position.array);
    assert.ok(Object.values(g.attributes).every(v=>v.count===position.count&&v.array.every(Number.isFinite)),id);
    assert.ok(g.index.array.every(index=>index<position.count));
    if(uv)assert(uv.array.every(u=>u>=0&&u<=1),id+' UV');
    for(let i=0;i<normal.count;i++)assert(Math.abs(a.fromBufferAttribute(normal,i).length()-1)<1e-4,id+' normal '+i);
    for(let i=0;i<g.index.count;i+=3){
     a.fromBufferAttribute(position,g.index.getX(i));
     b.fromBufferAttribute(position,g.index.getX(i+1)).sub(a);
     c.fromBufferAttribute(position,g.index.getX(i+2)).sub(a);
     assert(b.cross(c).lengthSq()>1e-17,id+' yüz '+i/3)
    }
    count+=g.index.count/3
   }
   assert(count>1000&&count<=(id==='basilica-cistern'?54000:16000),id+' üçgen '+count);
   if(level===1){total+=count;peak=Math.max(peak,count)}
   const hit=(x,y,z,dx,dy,dz,limit=90)=>{
    rays++;
    ray.set(a.set(x,y,z),b.set(dx,dy,dz).normalize());ray.far=limit;
    return ray.intersectObject(root,true)
   };
   extra({T,id,box,root,hit,level});
   for(const group of [root,plain])for(const o of group.children){o.geometry.dispose();o.material.dispose()}
   atlas.dispose()
  }
 }
 console.log(folder+' · 18 yapı, '+versions+' görünüm, 3 pafta. Ana modellerde '+total+' üçgen. En yüksek '+peak+'. '+rays+' ışın.')
}
