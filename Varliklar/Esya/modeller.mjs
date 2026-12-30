import {bench,rope,grain,bronze,iron} from './tezgah.mjs';
import {timberSupports} from './destek.mjs';
import {goods,craft} from './carsi.mjs';
import {transport} from './yol.mjs';
import {coast} from './deniz.mjs';
import {camp,siege} from './ocak.mjs';
import {flora,geology} from './bitki.mjs';
import {council} from './divan.mjs';
import {construction} from './yapi.mjs';
import {caravan} from './kervan.mjs';
import {propSizes} from './olculer.mjs';
export {propSizes};
export const propIds=Object.keys(propSizes);
export const draft={boat:.236,galley:.39,cog:.55,raft:.085,chain:.044,
 'euripus-pontoon':.275,'preveza-bastarda':.647,'preveza-fusta':.469,
 'silistra-port':.24,'jajce-falls':.26,'ayasuluk-harbor':.19,'chilia-landing':.285};
let atlas,leaves,chart,horse;
export function usePropAtlas(texture,foliage,parchment){atlas=texture;leaves=foliage;chart=parchment}
export function useHorse(model){horse=model}

// Tekil GLB'den bağımsız, yalnız görev sahnesinde kullanılan destekler.
// Önbellek aynı geometrilerin birden çok sahne tarafından kullanılmasını sağlar.
const supported=new WeakMap();
// Haliç'te çizimi tek başına büyütmek yerine komşu parçaları birer
// yatay bakla ve ağaç şamandıra ile bağla. Şamandıra seçilince soldaki
// zincirin bilgi kartı açılır. Tekil indirmede yalnız E53 yer alır.
let floatModel;
export function chainFloats(T,items){
 if(!floatModel){
  const b=bench(T,'chain-float',atlas,leaves,chart);
  b.ring(iron,[0,.216,0],.371,.046,'y',28,.178,8);
  for(const x of [-.191,0,.191]){
   b.rod(grain,[x,.069,-.57],[x,.069,.57],.087,.088,10)
  }
  for(const z of [-.39,.39]){
   b.box(grain,0,.164,z,.557,.07,.105,.009);
   for(const x of [-.19,.19])b.ring(rope,[x,.091,z],.124,.015,'z',12,.123)
  }
  floatModel=b.finish([.95,1.2],undefined,.0)
 }
 const links=[];
 for(const a of items)for(const b of items){
  if(Math.abs(a.x+5-b.x)>.01||Math.abs(a.z-b.z)>.01||a.yaw||b.yaw)continue;
  links.push({model:floatModel,position:{...a,x:(b.x+a.x)*.5,y:a.y-.047*a.scale}})
 }
 return links
}
export function propInScene(T,id,model){
 if(model.userData.variant!=='tripo'||!(timberSupports[id]||id==='lantern'||id==='amphora'||id==='chain'||id==='ladder'))return model;
 if(supported.has(model))return supported.get(model);
 const base=bench(T,id+'-support',atlas,leaves,chart);
 const root=new T.Group(),copy=model.clone(true);
 root.name=id;root.userData.asset=id;
 if(timberSupports[id]){
  for(const dims of timberSupports[id])base.box(grain,...dims,.006);
  root.add(base.finish(propSizes[id],undefined,0,false))
 }else if(id==='ladder'){
  // E59 tek başına duran merdivenler bakım ve toplanma yerlerinde
  // iki geçici ahşap desteğe oturur. Tekil modelde destek yoktur.
  for(const x of [-.312,.32]){
   base.box(grain,x,.031,-1.07,.174,.062,.294,.008);
   base.beam(grain,[x,.044,-1.07],[x,3.33,-.375],.084,.085,.006);
   base.beam(grain,[x,1.38,-.787],[x,1.38,.443],.063,.061,.004);
   base.rod(iron,[x-.065,3.33,-.372],[x+.065,3.33,-.372],.038,.038,9)
  }
  base.beam(grain,[-.312,.31,-1.015],[.32,.31,-1.015],.067,.063,.004);
  root.add(base.finish(propSizes[id],undefined,0,false))
 }else if(id==='chain'){
  // E53. Her beş metrede iki yedi baklalı parça ve aralarından geçen
  // yatay demir halka. Aynı Studio ağı ve doku bellekte paylaşılır.
  const other=copy.clone(true);
  other.position.x=-1.274;copy.position.x=1.274;
  base.ring(iron,[0,.216,0],.371,.046,'y',28,.178,8);
  root.add(other,base.finish(propSizes[id],undefined,.17))
 }else if(id==='amphora'){
  // E25 sivri dipli. Hasır halkalar toprak zeminde düşmesini önler.
  base.ring(rope,[0,.044,0],.122,.044);
  base.ring(grain,[0,.109,0],.113,.037);
  root.add(base.finish(propSizes[id]))
 }else{
  // E30 tek başına taşınabilir bir fener. Gece ışığını camın merkezine
  // denk getirmek için E02'deki direk ve çanağı ödünç al.
  const h=new T.Box3().setFromObject(model,true).getSize(new T.Vector3()).y;
  copy.position.y=1.65-h*.45;
  craft(base).pedestal();
  // Camın sivri ucu altıgen çanağın açık merkezinde kalmasın.
  base.rod(bronze,[0,1.32,0],[0,1.49,0],.04,.044,12);
  root.add(base.finish(propSizes[id],copy.position.y+.09*h))
 }
 root.add(copy);supported.set(model,root);return root
}
export function createProp(T,id){
 if(!Object.hasOwn(propSizes,id))throw Error('Nesne bulunamadı '+id);
 if(id==='horse'){
  if(!horse)throw Error('E06 için Tripo atını yükleyin.');
  const root=new T.Group();root.name=id;
  const unit=horse.clone(true);
  // Tripo'nun birim küpü. Baş +Z yönünde. Oranları bozmadan doğal boya getir.
  const bounds=new T.Box3().setFromObject(unit,true),size=bounds.getSize(new T.Vector3()),p=bounds.getCenter(new T.Vector3());
  const s=Math.min(2.43/size.z,.98/size.x,2.16/size.y);
  unit.scale.multiplyScalar(s);
  unit.position.sub(new T.Vector3(p.x,bounds.min.y,p.z)).multiplyScalar(s);
  unit.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});
  root.add(unit);
  return root;
 }
 const b=bench(T,id,atlas,leaves,chart);
 const makers={...goods(b),...craft(b),...transport(b),...coast(b),...camp(b),...siege(b),
               ...flora(b),...geology(b),...council(b),...construction(b),...caravan(b)};
 makers[id]();
 return b.finish(propSizes[id],{bench:.49,desk:.82,crate:.68}[id]);
}
