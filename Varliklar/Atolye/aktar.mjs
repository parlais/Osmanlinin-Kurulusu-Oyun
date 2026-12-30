import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {stats} from './depo.mjs';
import {preserveOriginalTextures} from './studio.mjs';

export function exportGlb(obj,size=1024){
 return new GLTFExporter().parseAsync(obj,{binary:true,onlyVisible:true,maxTextureSize:size,trs:false}).then(preserveOriginalTextures)
}
export const fileName=(id,level=1)=>id+(level>1?'-'+level:'')+'.glb';
// Oluşan GLB'yi başka bir yükleyiciyle tekrar aç. Ölçek, yüz sayısı ve gömülü
// dokular aynı olmalı. Ölçüm kaynak düğüme ya da sahne konumuna bağlı kalmasın.
export async function checkGlb(obj,buffer){
 const expected=stats(obj);
 const {scene}=await new GLTFLoader().parseAsync(buffer,'');
 const got=stats(scene);
 for(const k of ['width','height','depth','base','triangles','textures']){
  if(!Number.isFinite(got[k])||Math.abs(expected[k]-got[k])>.00011)throw Error(obj.name+' · GLB '+k+' · '+expected[k]+' / '+got[k])
 }
 if(Math.abs(got.base)>.003||got.center.some((v,i)=>i!==1&&Math.abs(v)>.002))throw Error(obj.name+' · GLB merkezleme');
 scene.traverse(m=>{
  if(m.geometry)m.geometry.dispose();
  if(m.material)for(const mat of [].concat(m.material)){
   for(const t of Object.values(mat))if(t?.isTexture){t.dispose();t.image?.close?.()}
   mat.dispose();
  }
 });
 return got;
}
export function download(buffer,name){
 const url=URL.createObjectURL(new Blob([buffer],{type:'model/gltf-binary'}));
 const a=document.createElement('a');a.download=name;a.href=url;
 document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),5000);
}
