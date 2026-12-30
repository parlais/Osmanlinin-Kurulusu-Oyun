// Tam ekranda ve şehir içindeki örneklerde aynı rig kullanılır.
// Kopyalar kendi pozu ve kemiğiyle oynatılır. Sadece doku ve geometri paylaşılır.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import liste from './dizin.json' with {type:'json'};

export const kadro=liste;
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const bekle=new Map(), grup=new Map(), sahip=new WeakMap();
function kimlik(id){
 if(typeof id!=='string'||!Object.hasOwn(kadro,id)||!/^[a-z0-9-]+$/.test(id))
  throw Error('Hareket kaydı bulunamadı.')
}
if(typeof window!=='undefined'){
 window.bcHareket=(id,data)=>{const p=bekle.get(id);if(p)p.ver(data)}
}
function harici(id){
 if(bekle.has(id))return bekle.get(id).promise;
 let ver,reddet;
 const promise=new Promise((resolve,reject)=>{ver=resolve;reddet=reject});
 const tag=document.createElement('script');
 const kaynak=new URL('Hareket/Paket/'+id+'.js',document.baseURI);
 tag.src=kaynak.href;tag.async=true;
 tag.onerror=()=>reddet(new Error('Hareket dosyası açılamadı. '+id));
 tag.onload=()=>reddet(new Error('Hareket verisi eksik. '+id));
 const limit=setTimeout(()=>reddet(new Error('Hareket yüklenemedi. '+id)),45000);
 const p={ver,promise:promise.finally(()=>{clearTimeout(limit);tag.remove();bekle.delete(id)})};
 bekle.set(id,p);document.head.append(tag);return p.promise
}
async function veri(id){
 kimlik(id);
 const tag=document.querySelector('script[data-motion="'+id+'"]');
 const b64=tag?tag.textContent.trim():await harici(id);
 const raw=atob(b64),arr=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)arr[i]=raw.charCodeAt(i);
 const head=new DataView(arr.buffer);
 if(head.getUint32(0,true)!==0x46546c67||head.getUint32(8,true)!==arr.length)
  throw Error('Hareketli GLB doğrulanamadı.');
 return arr.buffer
}
async function ac(id){
 const bytes=await veri(id);
 const {scene,animations}=await loader.parseAsync(bytes,'');
 if(!kadro[id].clips.every(k=>animations.some(a=>a.name===k.id&&a.duration>0))){
  temizle(scene);throw Error('Klip dizini güncel değil. '+id)
 }
 scene.traverse(o=>{if(o.isSkinnedMesh){o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true}});
 return {scene,animations}
}
function temizle(root){
 const items=new Set();
 root.traverse(o=>{
  if(o.skeleton)items.add(o.skeleton);
  if(o.geometry)items.add(o.geometry);
  if(o.material)for(const m of [].concat(o.material)){
   items.add(m);
   for(const t of Object.values(m))if(t?.isTexture)items.add(t)
  }
 });
 for(const o of items){o.dispose?.();o.image?.close?.()}
}
export async function yukle(id){
 kimlik(id);
 let entry=grup.get(id);
 if(!entry){
  entry={job:ac(id),n:0};
  grup.set(id,entry)
 }
 entry.n++;
 try{
  const {scene,animations}=await entry.job;
  entry.scene=scene;
  const root=clone(scene);
  root.name='Hareket · '+id;
  sahip.set(root,{entry,id});
  return {root,clips:animations}
 }catch(e){
  if(--entry.n===0){grup.delete(id);if(entry.scene)temizle(entry.scene)}
  throw e
 }
}
export function birak(root){
 const x=sahip.get(root);
 if(!x)return;
 sahip.delete(root);
 root.removeFromParent();
 const skeletons=new Set();
 root.traverse(o=>{if(o.skeleton)skeletons.add(o.skeleton)});
 for(const s of skeletons)s.dispose();
 if(--x.entry.n===0){
  grup.delete(x.id);
  temizle(x.entry.scene)
 }
}
export async function indir(id){
 const data=await veri(id);
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}));
 link.download=id+'-hareket.glb';document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(link.href),15000)
}
