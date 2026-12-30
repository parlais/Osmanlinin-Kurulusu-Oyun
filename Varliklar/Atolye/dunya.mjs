import * as T from 'three';
import {buildings,props,growing,sites,hasCadre,stats} from './depo.mjs';
import {createTerrain} from '../Arazi/arazi.mjs';
import {draft,propInScene,chainFloats} from '../Esya/modeller.mjs';
import {neighbours} from './mahalle.mjs';
import {hasStudioVariant} from '../Tripo/urunler.mjs';

export const moods={
 dawn:{sun:'#ffe1c2',sky:'#d0e4f1',ground:'#c4b3a4',direction:[53,43,27],intensity:2.03,ambient:1.91,fog:0xf8dfc5},
 day:{sun:'#fff1d4',sky:'#ecf6ff',ground:'#dfccae',direction:[-51,78,29],intensity:2.36,ambient:1.82,fog:0xdde9e2},
 sunset:{sun:'#ffbe75',sky:'#f3e3e4',ground:'#ad9085',direction:[-62,39,27],intensity:2.49,ambient:1.76,fog:0xf3ceac},
 night:{sun:'#94bdff',sky:'#93b9e4',ground:'#807989',direction:[43,62,-29],intensity:1.06,ambient:1.22,fog:0x254467}
};
export function lights(scene,time,definition,compact,shadow=true){
 const normal=moods[time],pal=definition?.time===time?definition:normal;
 const color=new T.Color(normal.fog),night=time==='night';
 scene.background=color;
 const hemi=new T.HemisphereLight(normal.sky,normal.ground,normal.ambient);
 const sun=new T.DirectionalLight(pal.sun,normal.intensity);
 sun.position.fromArray(pal.direction);
 sun.castShadow=shadow;
 const edge=56,size=compact?1536:3072;
 Object.assign(sun.shadow.camera,{left:-edge,right:edge,top:edge,bottom:-edge,near:1,far:207});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(size,size);
 sun.shadow.bias=-.00021;sun.shadow.normalBias=.031;
 const rim=new T.DirectionalLight(night?0x809ec0:0xffedcb,night?.27:.4);
 rim.position.set(27,28,-43);
 scene.add(hemi,sun,rim);
 return {sun,color};
}
export function timeLights(scene,configs,time,compact){
 const lights=new T.Group(),dark=time==='night',n=compact?4:8;
 lights.name='Aydınlatma';
 if(time!=='day')for(const p of configs.slice(0,n)){
  const point=new T.PointLight(p.color,p.intensity*(dark?3.64:.89),p.range*1.65,1.68);
  point.position.set(p.x,p.y,p.z);lights.add(point)
 }
 scene.add(lights);
 return lights
}
const transform=new T.Object3D();
const bounds=new WeakMap();
// Omurganın su altında, köklerin toprak içinde kalan kısmı (metre).
const studioDraft={
 boat:.38,galley:.46,cog:.56,raft:.231,chain:.073,
 oak:.133,pine:.119,cypress:.038,rock:.068,wheat:.054,bush:.026,
 // E79'un alçak kum eteğinde yerel modeldeki 86 mm, sırtın
 // beşte birini örtüyordu. Yalnız alt kenarı zemine göm.
 dune:.004
};
export const heightAtEntry=p=>{
 const waterline=hasStudioVariant(p.asset)?studioDraft[p.asset]:undefined;
 // İznik'te sekinin ortası en yüksek kenarından 11,6 mm daha aşağıda.
 const seat=p.asset==='books'&&p.support?.includes('-bench-')&&hasStudioVariant('bench')&&hasStudioVariant('books')?.0116:0;
 return (p.y||0)-seat-(waterline??draft[p.asset]??(p.asset==='dune'?.086:0))*p.scale
};
function matrixFor(p){
 transform.position.set(p.x,heightAtEntry(p),p.z);
 transform.scale.setScalar(p.scale);transform.rotation.set(0,p.yaw,0);transform.updateMatrix();
 return transform.matrix.clone();
}
const present=p=>buildings.has(p.asset)||sites.has(p.asset)||props.has(p.asset)||hasCadre&&p.layer==='kadro';
// Çevre öğeleri aynı çizimi kullanırken tarladaki başakların olgunluğu,
// ağaç ve kayaların rengi konuma göre küçük farklar gösterir. Bir sahne
// tekrar açıldığında, CPU görünümünde ve dışa aktarımda tonlar sabit kalır.
const foliage=new Set(['oak','pine','snow-pine','cypress','palm','olive','bush','reed']);
function landscapeTint({asset,x,z}){
 const t=.5+.25*Math.sin(x*1.7+z*.28)+.25*Math.cos(x*.42-z*.93);
 if(asset==='wheat')return new T.Color(.84+.16*t,.8+.18*t,.68+.24*t);
 if(asset==='rock'||asset==='boulder')return new T.Color(.77+.23*t,.79+.2*t,.84+.11*t);
 if(foliage.has(asset))return new T.Color(.72+.28*t,.82+.18*t,.91-.09*t);
 return null
}
// Z doğrultusunda yan yana ekilmiş küçük parçaları tek uzun sıra gibi
// göster. Komşuların ortasına kadar uzat. Sıraların arasındaki patika,
// dış sınır ve ekili olmayan aralıklar açık kalır. Tekil GLB değişmez.
function fieldRow(entry,items,frame,matrix){
 const c=Math.cos(entry.yaw),s=Math.sin(entry.yaw);
 let back=0,front=0;
 for(const p of items){
  if(p===entry||p.yaw!==entry.yaw||p.scale!==entry.scale)continue;
  const x=p.x-entry.x,z=p.z-entry.z;
  if(Math.abs(x*c-z*s)>.02)continue;
  const v=(x*s+z*c)/entry.scale,gap=Math.abs(v)-frame.depth;
  if(gap<=0||gap>.54)continue;
  const extra=Math.max(0,(gap-.022)/2);
  if(v>0)front=extra;else back=extra
 }
 const depth=frame.depth+front+back,off=(front-back)/2;
 const k=.953+.044*Math.sin(1.7*entry.x+.58*entry.z);
 matrix.multiply(new T.Matrix4().makeTranslation(0,0,off)).scale(new T.Vector3(1,k,depth/frame.depth));
 return {...frame,depth,height:frame.height*k,center:[0,frame.center[1]*k,off]}
}
function instanced(source,items,target,picking){
 source.updateMatrixWorld(true);
 const transforms=items.map(matrixFor);
 if(!bounds.has(source))bounds.set(source,stats(source));
 const frame=bounds.get(source);
 for(const [i,entry] of items.entries()){
  entry.frame=entry.asset==='wheat'&&hasStudioVariant('wheat')?fieldRow(entry,items,frame,transforms[i]):frame;
  entry.top=entry.frame.height*entry.scale+heightAtEntry(entry);
  // Görev planından sonra eklenen su, masa ve sıra düzeltmelerini de
  // sakla. Bu, parçaların ortak köküdür. Tekil ağın dönüşümü ayrıca GLB'de.
  entry.transform=transforms[i].toArray()
 }
 source.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const group=new T.InstancedMesh(mesh.geometry,mesh.material,items.length);
  group.name=source.name+' · '+mesh.name;
  group.userData.placementIds=items.map(p=>p.id);
  group.castShadow=group.receiveShadow=true;
  for(const [i,m] of transforms.entries()){
   group.setMatrixAt(i,m.clone().multiply(mesh.matrixWorld));
   const color=landscapeTint(items[i]);
   if(color)group.setColorAt(i,color)
  }
  group.computeBoundingSphere();
  target.add(group);picking.set(group,items);
 });
}
export async function populate({depot,items,dimensions,scene,key,time,compact,level=1,requested={},districts=true}){
 const picking=new Map(),group=new T.Group(),lot=new T.Group();
 group.name=scene.name;lot.name='Yerleşim';
 const placements=items.filter(present).map(p=>({...p}));
 const tree=id=>depot.get(id);
 const terrain=createTerrain(T,{...scene,placements},{tree,dimensions,time,compact});
 if(districts){
  // Mahalle ağacı ya da açık su teknesi, çekirdek görev listesinde
  // bulunmayabilir. Önceden gezilen sahnenin önbelleğine güvenme.
  const extra=neighbours(key,scene,terrain,dimensions,compact).filter(present);
  const ids=[...new Set(extra.map(p=>p.asset))].filter(id=>hasStudioVariant(id)||id==='horse'||id==='ali');
  try{await Promise.all(ids.map(id=>depot.loadStudio(id)))}
  catch(e){disposeWorld({lot,terrain,group});throw e}
  placements.push(...extra)
 }
 const kinds=new Map();
 for(const entry of placements){
  const id=entry.asset,lvl=growing.includes(id)?(requested[id]||level):1;
  const kind=id+'@'+lvl;
  entry.level=lvl;
  if(!kinds.has(kind))kinds.set(kind,[]);
  kinds.get(kind).push(entry)
 }
 const labels=new Map();
 for(const groupItems of kinds.values()){
  const {asset,level:l}=groupItems[0];
  const sample=propInScene(T,asset,depot.get(asset,l,hasStudioVariant(asset)||asset==='ali'));
  instanced(sample,groupItems,lot,picking);
  if(asset==='chain'&&hasStudioVariant(asset)){
   const links=chainFloats(T,groupItems);
   if(links.length){
    const buoy=links[0].model;
    instanced(buoy,links.map(p=>p.position),lot,picking);
    for(const {position} of links){
     // Şamandıraya basmak da aynı baklaları seçer. İkisinin ortak
     // merkezini ve kadrajını hesapla, son parçayı tek başına bırak.
     const a=groupItems.find(p=>p.id===position.id),f=a.frame;
     const right=(position.x-a.x)/a.scale+position.frame.width/2;
     const center=[...f.center];center[0]=(right-f.width/2)/2;
     a.frame={...f,width:right+f.width/2,depth:position.frame.depth,center}
    }
   }
  }
  for(const p of groupItems)labels.set(p.id,p)
 }
 group.add(terrain,lot);
 // Birleşik dosyada ağları ayırt edebilmek için her örneği sahnedeki
 // kimliğine bağla. Yerleşimler oyun ölçeğindedir, coğrafi koordinat değildir.
 group.userData={
  sceneId:key,unitMeters:1,axes:'X right, Y up, Z forward',
  placements:placements.map(p=>({
   id:p.id,asset:p.asset,original:p.original,layer:p.layer,level:p.level,group:p.group,
   variant:hasStudioVariant(p.asset)||p.asset==='horse'||p.asset==='ali'?'tripo':'local',
   support:p.support,outer:!!p.extra,landmark:!!p.landmark,
   yaw:p.yaw,matrix:p.transform
  }))
 };
 return {group,lot,picking,labels,placements,terrain};
}
export function disposeWorld(model){
 if(!model)return;
 const textures=new Set(),geometry=new Set(),materials=new Set();
 model.lot.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
 model.terrain.traverse(o=>{
  if(o.isInstancedMesh){o.dispose();return}
  if(!o.isMesh)return;
  geometry.add(o.geometry);
  for(const material of [].concat(o.material)){
   materials.add(material);
   if(material.map)textures.add(material.map)
  }
 });
 for(const t of [...textures,...geometry,...materials])t.dispose();
 model.group.removeFromParent()
}
