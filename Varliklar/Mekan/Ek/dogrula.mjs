// Her kimliği gerçek üçgenlerinden, hem doku atlasıyla hem de düz renkle sınar.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import * as T from '../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {buildingIds,useArchitectureAtlas} from '../modeller.mjs';
import {siteIds as periodIds} from '../Donem/modeller.mjs';
import {siteIds,siteNames,siteSizes,createSite} from './modeller.mjs';

const load=async path=>readFile(new URL(path,import.meta.url));
const json=async path=>JSON.parse((await load(path)).toString());
const {sites,sources}=await json('yapilar.json');
const {paftalar}=await json('istemler.json');
const hashes=new Set(),complete=new Set(),usedSources=new Set();
const forbidden=new Set([...buildingIds,...periodIds]);
assert.equal(siteIds.length,sites.length);
assert.equal(siteIds.length,Object.keys(paftalar).length*6,'Her paftaya altı ayrı model gerekir.');
assert.deepEqual(siteIds,sites.map(s=>s.id));
assert.deepEqual(Object.keys(siteNames),siteIds);
assert.deepEqual(Object.keys(siteSizes),siteIds);
assert.equal(new Set(siteIds).size,siteIds.length);
assert.throws(()=>createSite(T,'burada-yok'),RangeError);
const mat=new T.Texture();
const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),epsilon=.0001;
const ray=new T.Raycaster(),dir=new T.Vector3(),point=new T.Vector3();
let tests=0,bytes=0,triangles=0,max=0,drawCalls=0;
const openingTests=new Map([
 ['bursa-hisar',[0]],['bursa-zindan',[0]],['iznik-yenisehir',[0]],
 ['iznik-istanbul',[0]],['valens',[-7.346,-3.673,0,3.673,7.346]]
]);
function openings(id,model,depth){
 if(!openingTests.has(id))return;
 model.updateMatrixWorld(true);
 for(const center of openingTests.get(id)){
  for(const sign of [-1,1])for(const dx of [-.49,0,.49]){
   for(const y of id==='valens'?[.25,1.85,4.84,5.85]:[.15,1.14,1.8]){
    ray.set(point.set(center+dx,y,sign*(depth+1)),dir.set(0,0,-sign));
    assert.equal(ray.intersectObject(model,true).length,0,
     id+' açıklığı tıkalı. X='+point.x+' yükseklik='+y+' giriş yönü='+sign);
    tests++;
   }
  }
 }
 // Bir modele tümüyle eksik kemerlerle yanlışlıkla geçer raporu vermemek için.
 const target=id==='valens'?1.8365:id==='bursa-hisar'?3.23:1.826;
 ray.set(point.set(target,.765,depth+1),dir.set(0,0,-1));
 assert.ok(ray.intersectObject(model,true).length>0,id+' taşıyıcı duvar bulunamadı.');
}
for(const [i,id] of siteIds.entries()){
 const record=sites[i],sheet='Y'+String(1+Math.floor(i/6)).padStart(2,'0');
 const [w,d]=siteSizes[id];
 assert.equal(record.name,siteNames[id]);
 assert.deepEqual(record.size,[w,d]);
 assert.equal(record.sheet,sheet);
 assert.equal(record.slot,i%6+1);
 assert.ok(record.period&&record.city&&record.note&&record.sources.length,id+' kaynak kaydı');
 assert.ok(!forbidden.has(id),id+' ana yapı ya da dönem yapısı ile kimlik çakışması');
 for(const key of record.sources){
  const input=sources[key];
  assert.ok(input?.title&&/^https?:$/.test(new URL(input.url).protocol),id+' kaynak bağlantısı '+key);
  usedSources.add(key);
 }
 if(!complete.has(sheet)){
  const filename=sheet+'.png',data=await load('Referanslar/'+filename);
  const digest=createHash('sha256').update(data).digest('hex');
  assert.equal(paftalar[filename]?.length,6,filename+' istem adedi');
  assert.ok(!hashes.has(digest),filename+' yinelenen pafta');
  assert.equal(data.subarray(0,8).toString('hex'),'89504e470d0a1a0a',filename+' PNG başlığı');
  assert.deepEqual([data.readUInt32BE(16),data.readUInt32BE(20)],[1536,1024],filename+' piksel boyutu');
  assert.equal(data.subarray(-8,-4).toString(),'IEND',filename+' PNG sonu');
  hashes.add(digest);
  complete.add(sheet);
 }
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
 openings(id,model,d);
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
assert.equal(usedSources.size,Object.keys(sources).length,'Bir kaynak kayıtlara bağlanmamış.');
console.log(siteIds.length+' model, '+complete.size+' pafta, '+usedSources.size+' kaynak ve '+tests+' açıklık ışını doğrulandı.');
console.log('Toplam '+triangles+' üçgen, en yüksek '+max+'. '+drawCalls+' çizim çağrısı. Doku hariç '+(bytes/1048576).toFixed(2)+' MiB.');
