// Node 24. Uzakta küçülen model ile dışa aktarım geometrisi ayrı tutulur.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFile} from 'node:fs/promises';
import {MeshoptSimplifier} from '../../Kaynak/oyun3d/node_modules/meshoptimizer/meshopt_simplifier.js';
import variants from '../Tripo/olcekler.json' with {type:'json'};

const parentURL=new URL('../../Kaynak/oyun3d/package.json',import.meta.url).href;
registerHooks({resolve(id,ctx,next){
 return next(id,id==='three'||id.startsWith('three/addons/')?{...ctx,parentURL}:ctx)
}});
const {distantCopy}=await import('./uzak.mjs');
const T=await import('three');
const {MeshoptDecoder}=await import('three/addons/libs/meshopt_decoder.module.js');
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
const {scaledStudio}=await import('../Tripo/urunler.mjs');
const {propSizes}=await import('../Esya/olculer.mjs');
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 .register(()=>({name:'skipPixels',loadTexture:()=>Promise.resolve(new T.Texture())}));
await MeshoptSimplifier.ready;
let full=0,light=0,changed=0;
for(const id of Object.keys(variants)){
 const file=await readFile(new URL('../Tripo/Model/'+id+'.glb',import.meta.url));
 const {scene}=await loader.parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'');
 const o=scaledStudio(T,scene,id,propSizes[id]);
 o.traverse(m=>{
  if(!m.isMesh)return;
  const g=m.geometry,original=g.index.array.slice();
  const p=g.attributes.position,count=p.count;
  assert.equal(distantCopy(g,83)===g,true,id);
  const lod=distantCopy(g,47);
  assert.equal(distantCopy(g,12)===lod,true,id);
  assert.deepEqual(g.index.array,original,id);
  assert.equal(g.attributes.position.count,count,id);
  full+=original.length;light+=lod.index.count;
  assert(lod.index.count<=original.length&&lod.index.count%3===0,id);
  if(lod===g)return;
  changed++;
  const size=lod.attributes.position.count;
  assert(lod.index.array.every(i=>i>=0&&i<size),id);
  for(const key of ['position','normal','uv']){
   assert.equal(lod.attributes[key].count,size,id);
   assert(lod.attributes[key].array.every(Number.isFinite),id)
  }
  lod.computeBoundingBox();g.computeBoundingBox();
  assert(g.boundingBox.clone().expandByScalar(1e-4).containsBox(lod.boundingBox),id)
 })
}
assert(changed>0&&light<.5*full);
console.log(changed+' geometri, '+full/3+' üçgenden '+light/3+' üçgene. Tekil GLB geometrisi değişmedi.')
