// Depo kökünde node Varliklar/Mekan/dogrula.mjs
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {buildingIds,buildingSizes,createBuilding,useArchitectureAtlas} from './modeller.mjs';

const path=name=>new URL('./Referans/'+name+'.png',import.meta.url);
const epsilon=1e-4;
const paftalar=['M01','M02','M03','M04','M05','M06','M07','M08'];
for(const name of [...paftalar,'Doku']){
 const png=await readFile(path(name));
 assert.equal(png.readUInt32BE(0),0x89504e47,name+' PNG imzası');
 assert.equal(png.readUInt32BE(4),0x0d0a1a0a,name+' PNG imzası');
 assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1536,1024],name+' çözünürlüğü');
}
assert.equal(buildingIds.length,paftalar.length*6);
assert.equal(new Set(buildingIds).size,48);
assert.throws(()=>createBuilding(T,'bilinmeyen'),RangeError);
assert.throws(()=>useArchitectureAtlas({}),TypeError);
const texture=new T.Texture();
const extendedBudget=new Set(['inn','school','mosque','shipyard','fort','bazaar','suleymaniye','hagia-sophia','rumeli-fort']);
const v0=new T.Vector3(),v1=new T.Vector3(),v2=new T.Vector3();
const totals=[0,0,0], rows=[];
let appearanceCount=0;
let minTriangles=Infinity,maxTriangles=0;
for(const [i,id] of buildingIds.entries()){
 const [w,d]=buildingSizes[id], counts=[],sizes=[];
 const unique=[];
 for(const stage of [1,2,3]){
  const label=id+' / '+stage;
  useArchitectureAtlas(texture);
  const model=createBuilding(T,id,stage);
  const bounds=new T.Box3().setFromObject(model);
  const dim=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
  assert.equal(model.name,id,label);
  assert.equal(model.userData.level,stage,label);
  assert.ok(model.isGroup&&model.children.length>0&&model.children.length<=2,label+' yüzey grupları');
  assert.ok(Math.abs(bounds.min.y)<epsilon,label+' taban yüksekliği');
  assert.ok(Math.abs(center.x)+Math.abs(center.z)<epsilon,label+' merkezleme');
  assert.ok(dim.x<=w+epsilon&&dim.z<=d+epsilon&&dim.y>1,label+' ölçü');
  // İznik'in üç açık gözü ve İstanbul'un birbirine bakan iki kapısı,
  // cephe yönündeki ışını kesmeden içeri geçirir.
  if(stage===1&&['iznik-gate','theodosian-gate','gate','pass'].includes(id)){
   const openings=id==='iznik-gate'?[-2.468,0,2.468]:[0];
   for(const x of openings)for(const y of [.35,1.28]){
    const ray=new T.Raycaster(new T.Vector3(x,y,12),new T.Vector3(0,0,-1));
    assert.equal(ray.intersectObject(model,true).length,0,label+' geçiş açıklığı');
   }
  }
  if(stage===1&&id==='edirne-bridge'){
   let lastHeight=0;
   for(let i=-49;i<=49;i++){
    const ray=new T.Raycaster(new T.Vector3(0,6,i/10),new T.Vector3(0,-1,0));
    const [hit]=ray.intersectObject(model,true);
    assert.ok(hit&&Math.abs(hit.point.y-lastHeight)<.2,label+' tabliye sürekliliği');
    lastHeight=hit.point.y;
   }
  }
  useArchitectureAtlas(null);
  const plain=createBuilding(T,id,stage);
  let triangles=0,bytes=0;
  const signature=[];
  for(const [j,mesh] of model.children.entries()){
   const geo=mesh.geometry,mat=mesh.material;
   const {position,color,normal,uv}=geo.attributes;
   assert.equal(mesh.material.map,uv?texture:null,label+' atlas bağlantısı');
   assert.equal(plain.children[j].material.map,null,label+' düz renk');
   assert.deepEqual(position.array,plain.children[j].geometry.attributes.position.array,label+' üretim tekrarı');
   assert.equal(mat.side,T.DoubleSide);
   assert.ok(mat.vertexColors);
   assert.ok(geo.index.count%3===0,label+' üçgen sayısı');
   assert.ok(geo.index.array.every(k=>k>=0&&k<position.count),label+' indeks');
   for(const a of Object.values(geo.attributes)){
    assert.equal(a.count,position.count,label+' öznitelik boyutu');
    assert.ok(a.array.every(Number.isFinite),label+' sonlu öznitelik');
    bytes+=a.array.byteLength;
   }
   assert.ok(color.array.every(c=>c>=0&&c<=1),label+' yüzey rengi');
   if(uv)assert.ok(uv.array.every(c=>c>=0&&c<=1),label+' UV sınırı');
   for(let k=0;k<normal.count;k++)assert.ok(Math.abs(v0.fromBufferAttribute(normal,k).length()-1)<epsilon,label+' birim normal');
   for(let k=0;k<geo.index.count;k+=3){
    v0.fromBufferAttribute(position,geo.index.array[k]);
    v1.fromBufferAttribute(position,geo.index.array[k+1]).sub(v0);
    v2.fromBufferAttribute(position,geo.index.array[k+2]).sub(v0);
    assert.ok(v1.cross(v2).lengthSq()>1e-17,label+' sıfır alanlı yüz');
   }
   triangles+=geo.index.count/3;
   bytes+=geo.index.array.byteLength;
   signature.push(position.array);
  }
  const budget=extendedBudget.has(id)?15000:8500;
  assert.ok(triangles<=budget,label+' üçgen sınırı');
  maxTriangles=Math.max(maxTriangles,triangles);minTriangles=Math.min(minTriangles,triangles);
  counts.push(triangles);sizes.push(Math.round(bytes/1024));totals[stage-1]+=triangles;
  const same=unique.some(prev=>prev.every((arr,j)=>arr.length===signature[j].length&&arr.every((n,k)=>n===signature[j][k])));
  if(!same)unique.push(signature);
  for(const m of [plain,model])for(const child of m.children){child.geometry.dispose();child.material.dispose()}
 }
 assert.equal(unique.length,i<18?3:1,id+' görsel aşama sayısı');
 appearanceCount+=unique.length;
 rows.push([paftalar[Math.floor(i/6)],id,counts.join('/'),sizes.join('/')].join('\t'));
}
texture.dispose();
console.log('Pafta\tYapı\tÜçgen 1/2/3\tGeometri KiB 1/2/3');
console.log(rows.join('\n'));
console.log('Seviye başına toplam üçgen',totals.join('/'));
console.log('En düşük ve en yüksek',minTriangles,maxTriangles);
assert.equal(appearanceCount,84);
console.log('48 yapı, 84 farklı görünüm, 144 dokulu ve 144 düz renkli üretim doğrulandı.');
