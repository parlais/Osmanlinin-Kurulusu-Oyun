// E54'te karşı rayın dikmeleri ve iki taş kaide eksik çıkmıştı. Tam
// rayın tarafını kullan. Merdanelerden geçen bir düzlemde kes, doku
// koordinatlarını da kenar üzerinde böl ve iki yanı eksende birleştir.
import {surfaceTangents} from './yuzey.mjs';
export function slipway(T,mesh){
 if(!mesh.isMesh)return;
 const {index,attributes:{position:p,uv}}=mesh.geometry;
 if(index.count!==11822*3)throw Error('Kızak düzlemini yeni Studio modeliyle eşleştir.');
 const verts=Array.from({length:p.count},(_,i)=>{
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  return {key:i,u:x-.17*z-.06537,v:y,w:z+.17*x,s:uv.getX(i),t:uv.getY(i)}
 });
 const positions=[],coords=[],faces=[],mapped=new Map();
 const clamp=x=>Math.min(1,Math.max(0,x));
 function emit(a,side){
  const key=a.key+':'+(a.u===0?0:side);
  if(mapped.has(key))return mapped.get(key);
  const n=positions.length/3;
  // Kesilen merdane parçasını eksene kadar uzat. Dikmelerin kalınlıkları
  // ve rayın üzerindeki demir kelepçeler değişmesin.
  const u=a.u+.06537*clamp(a.u/.059);
  // Tek bakışta resmedilen ray kıyıya doğru dar görünür. Kesitin iç
  // ve dış kenarını ayrı ayrı dengele. Merdane ucunu raydan ayırma.
  const t=clamp((a.w+.48)/.94);
  const inner=.095-.082*t**1.2,outer=.161-.039*t;
  const X=u<inner?.087*u/inner:u<outer?.087+.068*(u-inner)/(outer-inner):
   .155+(u-outer)*.78;
  // Beş taş çiftinin altı aynı düzleme değsin.
  const gap=a.w<-.34?.2033:a.w<-.12?.1072:a.w<.065?.0512:a.w<.246?0:.0108;
  const Y=a.v-gap/7.495*clamp((-a.v-.085)/.057);
  positions.push(side*X,Y*.854,a.w);coords.push(a.s,a.t);
  mapped.set(key,n);return n
 }
 function cut(a,b){
  if(a.key>b.key)return cut(b,a);
  const r=a.u/(a.u-b.u),lerp=k=>a[k]+r*(b[k]-a[k]);
  return {key:a.key+'/'+b.key,u:0,v:lerp('v'),w:lerp('w'),s:lerp('s'),t:lerp('t')}
 }
 for(let i=0;i<index.count;i+=3){
  const poly=[];
  for(let j=0;j<3;j++){
   const a=verts[index.getX(i+j)],b=verts[index.getX(i+(j+1)%3)];
   if(a.u>0)poly.push(a);
   if((a.u>0)!==(b.u>0))poly.push(cut(a,b))
  }
  for(let j=2;j<poly.length;j++){
   const a=poly[0],b=poly[j-1],c=poly[j];
   faces.push(emit(a,1),emit(b,1),emit(c,1),emit(a,-1),emit(c,-1),emit(b,-1))
  }
 }
 if(faces.length!==index.count)throw Error('Kızak kesiti beklenmedik sayıda yüz üretti.');
 const g=mesh.geometry=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
 g.setIndex(faces);
 g.computeVertexNormals();surfaceTangents(g);
 g.computeBoundingBox();g.computeBoundingSphere()
}
