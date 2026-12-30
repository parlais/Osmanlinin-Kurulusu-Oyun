// WebGL kapalıyken, küçük görünen tekrarlı modellerde geometri maliyetini
// düşür. Ana geometri, üçgenler, dosya çıktısı ve seçim sınırları değişmez.
import * as T from 'three';
import {MeshoptSimplifier as simplifier} from '../../Kaynak/oyun3d/node_modules/meshoptimizer/meshopt_simplifier.js';
const cache=new WeakMap();
let available=false;
if(simplifier.supported)simplifier.ready.then(()=>{available=true},()=>{});

function reduced(geometry){
 const {position:p,normal,uv}=geometry.attributes;
 const pos=new Float32Array(p.count*3),attributes=new Float32Array(p.count*5);
 for(let i=0;i<p.count;i++){
  const j=i*3,k=i*5;
  pos[j]=p.getX(i);pos[j+1]=p.getY(i);pos[j+2]=p.getZ(i);
  attributes[k]=normal.getX(i);attributes[k+1]=normal.getY(i);attributes[k+2]=normal.getZ(i);
  attributes[k+3]=uv.getX(i);attributes[k+4]=uv.getY(i)
 }
 // Dar UV dikişlerini ve komşu yüzlerin ışığını da hesaba kat.
 const [indices,error]=simplifier.simplifyWithAttributes(
  Uint32Array.from(geometry.index.array),pos,3,attributes,5,[.006,.006,.006,.062,.062],
  null,3*1250,.022,['Prune','Permissive']
 );
 if(!indices.length||error>.02201||indices.length>geometry.index.count*.76)return geometry;
 const [remap,size]=simplifier.compactMesh(indices);
 const light=new T.BufferGeometry();
 for(const key of ['position','normal','uv']){
  const a=geometry.attributes[key],b=new Float32Array(size*a.itemSize);
  for(let i=0;i<remap.length;i++)if(remap[i]<size){
   const k=a.itemSize*remap[i];
   b[k]=a.getX(i);b[k+1]=a.getY(i);
   if(a.itemSize===3)b[k+2]=a.getZ(i)
  }
  light.setAttribute(key,new T.BufferAttribute(b,a.itemSize))
 }
 light.setIndex(new T.BufferAttribute(indices,1));
 return light
}

export function distantCopy(geometry,pixels){
 if(!available||pixels>82||!geometry.index||geometry.index.count<12000||
   geometry.groups.length||geometry.attributes.color||!geometry.attributes.uv||!geometry.attributes.normal)return geometry;
 if(!cache.has(geometry))cache.set(geometry,reduced(geometry));
 return cache.get(geometry)
}
