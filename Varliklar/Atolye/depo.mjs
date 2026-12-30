import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {buildingIds,createBuilding,useArchitectureAtlas} from '../Mekan/modeller.mjs';
import {createSite as danube} from '../Mekan/Tuna/modeller.mjs';
import {sites,createMonument} from '../Mekan/tarih.mjs';
import {propIds,createProp,usePropAtlas,useHorse,propSizes} from '../Esya/modeller.mjs';
import {scaledStudio,hasStudioVariant} from '../Tripo/urunler.mjs';
import {surfaceTangents} from '../Tripo/yuzey.mjs';
import {useTerrainAtlas} from '../Arazi/arazi.mjs';
import {createPerson,personIds,personSheet,setPersonArt} from '../Kadro/modeller.mjs';
import {rememberOriginal} from './studio.mjs';

export const buildings=new Set(buildingIds),props=new Set(propIds);
export {sites};
export const growing=buildingIds.slice(0,18);
export const people=new Set(personIds),hasCadre=people.size>0;
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const key=(id,level,studio)=>id+(studio?'-studio':level>1?'-'+level:'');
const url=path=>new URL(path,document.baseURI).href;
export class Depot{
 constructor(location=url){
  this.loc=location;this.cache=new Map();this.files=new Map();this.studio={};
 }
 resource(path,get){
  if(!this.files.has(path)){
   const p=Promise.resolve().then(()=>this.loc(path)).then(get).catch(error=>{this.files.delete(path);throw error});
   this.files.set(path,p);
  }
  return this.files.get(path)
 }
 texture(path){
  return this.resource(path,async src=>{
   const img=await new T.TextureLoader().loadAsync(src);
   img.colorSpace=T.SRGBColorSpace;img.flipY=true;img.anisotropy=4;
   img.userData.mimeType=path.endsWith('Yaprak.png')?'image/png':'image/jpeg';
   img.name=path;
   return img;
  })
 }
 async loadStudio(id){
  if(!['horse','ali'].includes(id)&&!hasStudioVariant(id))throw Error('Bilinmeyen Studio modeli');
  if(this.studio[id])return;
  const result=await this.resource('Tripo/Model/'+id+'.glb',async src=>{
   const response=await fetch(src);
   if(!response.ok)throw Error('GLB dosyası bulunamadı · '+id);
   const bytes=await response.arrayBuffer();
   rememberOriginal(bytes);
   return loader.parseAsync(bytes,'')
  });
  const model=result.scene;
  model.traverse(m=>{
   if(!m.isMesh)return;
   m.castShadow=m.receiveShadow=true;
   // Tripo normal bileşenleri 8 bit olabilir. Taşınabilir GLB için birim vektöre aç.
   const n=m.geometry.attributes.normal;
   if(n&&n.normalized){
    const out=new T.Float32BufferAttribute(new Float32Array(n.count*3),3);
    const v=new T.Vector3();
    for(let i=0;i<n.count;i++){
     v.fromBufferAttribute(n,i).normalize();
     if(!v.lengthSq())v.set(0,1,0);
     out.setXYZ(i,v.x,v.y,v.z)
    }
    m.geometry.setAttribute('normal',out)
   }
   if(m.material.normalMap&&m.geometry.index&&!m.geometry.attributes.tangent){
    surfaceTangents(m.geometry)
   }
  });
  this.studio[id]=model;
  if(id==='horse')useHorse(model)
 }
 async prepare(ids,{land=false,studio=false}={}){
  const sources=new Set(ids),promises=[];
  if(land||ids.some(id=>buildings.has(id)||sites.has(id)))promises.push(this.texture('Mekan/Referans/Doku.png').then(useArchitectureAtlas));
  if(land||ids.some(id=>props.has(id)))promises.push(Promise.all(['Doku','Yaprak','Marmara'].map(s=>this.texture('Esya/Referanslar/'+s+'.png'))).then(t=>usePropAtlas(...t)));
  if(land)promises.push(Promise.all(['Doku','Su'].map(s=>this.texture('Arazi/Referans/'+s+'.png'))).then(t=>useTerrainAtlas(...t)));
  if(sources.has('horse'))promises.push(this.loadStudio('horse'));
  if((studio||land)&&sources.has('ali'))promises.push(this.loadStudio('ali'));
  if(studio||land)for(const id of sources)if(hasStudioVariant(id))promises.push(this.loadStudio(id));
  const sheets=new Set(ids.filter(id=>people.has(id)&&!((id==='ali'||hasStudioVariant(id))&&(studio||land))).map(personSheet));
  for(const sheet of sheets){
   const file='Kadro/Referanslar/Kadro-'+String(sheet).padStart(2,'0')+'.png';
   promises.push(this.resource(file,async url=>{
    const image=new Image();image.src=url;await image.decode();setPersonArt(sheet,image);
    return true
   }))
  }
  await Promise.all(promises)
 }
 make(id,level=1,studio=false){
  let o;
  if(buildings.has(id))o=createBuilding(T,id,level);
  else if(sites.has(id))o=createMonument(T,id,level);
  else if(studio&&hasStudioVariant(id))o=scaledStudio(T,this.studio[id],id,propSizes[id]);
  else if(props.has(id))o=createProp(T,id);
  else if(id==='ali'&&studio){
   const source=this.studio.ali.clone(true);o=new T.Group();
   const box=new T.Box3().setFromObject(source,true),center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
   const ratio=1.794/size.y;
   source.position.sub(new T.Vector3(center.x,box.min.y,center.z)).multiplyScalar(ratio);source.scale.multiplyScalar(ratio);
   const facing=new T.Group();
   facing.rotation.y=-Math.PI/2;facing.add(source);
   o.add(facing);o.userData.variant='tripo'
  }else if(people.has(id))o=createPerson(T,id);
  if(!o)throw Error('Model bulunamadı · '+id);
  o.name=id;o.userData.asset=id;
  if(growing.includes(id))o.userData.level=level;
  return o;
 }
 miniature(id,level=1){
  if(id!=='jaksic')return this.get(id,level);
  const code='jaksic-city';
  if(!this.cache.has(code))this.cache.set(code,danube(T,id,level,true));
  return this.cache.get(code)
 }
 get(id,level=1,studio=false){
  const k=key(id,level,studio);
  if(!this.cache.has(k))this.cache.set(k,this.make(id,level,studio));
  return this.cache.get(k)
 }
}
export function stats(o){
 const box=new T.Box3().setFromObject(o,true),size=box.getSize(new T.Vector3());
 let triangles=0;
 const textures=new Set();
 o.traverse(m=>{
  if(!m.isMesh)return;
  triangles+=(m.geometry.index??m.geometry.attributes.position).count/3*(m.isInstancedMesh?m.count:1);
  for(const material of [].concat(m.material))for(const key of ['map','normalMap','roughnessMap','metalnessMap'])if(material[key])textures.add(material[key])
 });
 return {triangles,textures:textures.size,width:size.x,depth:size.z,height:size.y,center:box.getCenter(new T.Vector3()).toArray(),base:box.min.y};
}
