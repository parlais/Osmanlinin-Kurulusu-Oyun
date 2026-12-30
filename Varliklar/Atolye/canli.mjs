// Şehirde aynı nöbetçiden pek çok örnek olabilir. Yalnız yakın plandakiler
// bağımsız kemiklerle oynar. Sahnenin ve indirilen GLB'nin ortak kökü sabit.
import * as T from 'three';
import {kadro,yukle,birak} from '../Hareket/oynat.mjs';
import {posedGeometry} from '../Hareket/Salon/poz.mjs';
import {CityBackdrop} from './canli-zemin.mjs';

const idle=id=>kadro[id].clips.find(k=>k.id==='idle')?.id||kadro[id].clips[0].id;
const p=new T.Vector3(),mat=new T.Matrix4();

function actor(entry,{root,clips},cpu){
 const frame=new T.Group(),mixer=new T.AnimationMixer(root),skins=[];
 if(entry.transform){
  const anchor=new T.Group();
  anchor.matrixAutoUpdate=false;anchor.matrix.fromArray(entry.transform);
  frame.add(anchor);anchor.add(root)
 }else frame.add(root);
 root.traverse(o=>{if(o.isSkinnedMesh)skins.push(o)});
 // Hareket salonundaki CPU hesabı konum ve normali doğrudan dünya
 // eksenlerine taşır. Yüzeye yerleşim matrisini ikinci kez uygulama.
 const surfaces=cpu?skins.map(mesh=>{
  const s=posedGeometry(mesh);
  mesh.visible=false;s.proxy.castShadow=true;
  frame.add(s.proxy);return s
 }):[];
 // Aynı klibin yan yana duran bütün kopyaları aynı anda soluk almasın.
 const phase=entry.transform?Math.abs(Math.sin(7.14*entry.x+4.43*entry.z)*923.9)%1:0;
 let action,fading;
 return {
  frame,
  get ready(){return !!action},
  face(){
   const left=root.getObjectByName('L_Eye'),right=root.getObjectByName('R_Eye');
   if(!left||!right)return null;
   frame.updateMatrixWorld(true);
   const l=left.getWorldPosition(new T.Vector3()),r=right.getWorldPosition(new T.Vector3());
   const yaw=Math.atan2(r.z-l.z,l.x-r.x);
   return {point:l.lerp(r,.5),yaw}
  },
  update(dt,name){
   if(action?.getClip().name!==name){
    const clip=clips.find(c=>c.name===name);
    fading?.stop();
    if(!dt)action?.stop();
    fading=dt?action:null;
    action=mixer.clipAction(clip).reset().play();
    if(entry.transform&&name==='idle'){
     action.time=phase*clip.duration;action.timeScale=.93+phase*.14
    }
    if(fading){fading.fadeOut(.18);action.fadeIn(.18)}
   }else if(!dt)return;
   mixer.update(dt);
   if(cpu){
    frame.updateMatrixWorld(true);
    for(const s of surfaces)s.update()
   }
  },
  intersect(ray){
   // Yeniden kullanılan sınır küresi yürüyüşün önceki adımına ait olabilir.
   for(const m of skins)m.boundingSphere=null;
   return ray.intersectObjects(skins,false)[0]?.distance
  },
  dispose(){
   mixer.stopAllAction();mixer.uncacheRoot(root);
   for(const s of surfaces)s.release();
   frame.removeFromParent();birak(root)
  }
 }
}

export class MotionLayer{
 constructor(stage,change,warn){
  this.stage=stage;this.change=change;this.warn=warn;
  this.cpu=!stage.renderer.isWebGLRenderer;
  this.foreground=new Set();
  this.layer=new T.Group();this.actors=new Map();this.pending=new Map();
  this.entries=[];this.rest=[];this.sources=[];this.failed=new Set();
  this.reduced=matchMedia('(prefers-reduced-motion: reduce)');
  this.mobile=matchMedia('(pointer: coarse), (max-width: 830px)');
  this.policy=()=>{if(this.preference)this.preference=null;this.wake()};
  this.saver=!!navigator.connection?.saveData;
  this.connection=()=>{
   if(this.saver!==!!navigator.connection?.saveData){
    this.saver=!!navigator.connection?.saveData;this.policy()
   }
  };
  this.wake=()=>{
   clearTimeout(this.timer);this.last=0;
   if(this.entries.length&&this.visibleNow)this.stage.queue(true)
  };
  this.reduced.addEventListener('change',this.policy);
  this.mobile.addEventListener('change',this.policy);
  navigator.connection?.addEventListener?.('change',this.connection);
  document.addEventListener('visibilitychange',this.wake);
  this.graphics=e=>{
   this.lost=e.type==='webglcontextlost';this.dropBackdrop();this.wake()
  };
  stage.dom.addEventListener('webglcontextlost',this.graphics);
  stage.dom.addEventListener('webglcontextrestored',this.graphics);
  this.visible=true;
  this.observer=new IntersectionObserver(([event])=>{
   this.visible=event.isIntersecting;this.wake()
  });
  this.observer.observe(stage.dom);
  this.dialogs=new MutationObserver(this.wake);
  for(const d of document.querySelectorAll('dialog'))this.dialogs.observe(d,{attributes:true,attributeFilter:['open']})
 }
 get automatic(){
  return !(this.stage.smallGPU||this.reduced.matches||this.mobile.matches||this.saver)
 }
 get playing(){return this.preference??this.automatic}
 get requested(){return (this.playing||this.portrait)&&this.visibleNow}
 get visibleNow(){
  const el=this.stage.dom;
  return this.visible&&!this.busy&&!this.lost&&!document.hidden&&!el.hidden&&el.clientWidth&&el.clientHeight&&!document.querySelector('dialog[open]')&&
    !(el.clientWidth<=830&&el.hasAttribute('data-panel')&&!el.hasAttribute('data-clean'))
 }
 attach(){
  const {world,model,key,root}=this.stage;
  const list=model?(root.userData.variant==='tripo'?[{asset:key}]:[]):world.placements;
  this.entries=list.filter(e=>(model||e.layer==='kadro')&&kadro[e.asset]?.clips.length);
  if(!this.entries.length)return;
  this.stage.scene.add(this.layer);
  this.stage.queue()
 }
 resetCopies(){
  this.foreground.clear();
  this.dropBackdrop();
  for(const copy of this.rest){copy.removeFromParent();copy.dispose()}
  this.rest.length=this.sources.length=0
 }
 dropBackdrop(){
  if(!this.backdrop)return;
  this.stage.renderer.shadowMap.needsUpdate=true;
  this.backdrop.dispose();this.backdrop=null
 }
 clear(){
  clearTimeout(this.timer);
  this.resetCopies();
  if(this.cpu)this.stage.renderer.clearBackdrop();
  this.busy=false;
  for(const a of this.actors.values())a.dispose();
  this.actors.clear();this.pending.clear();this.failed.clear();
  this.entries=[];this.nearby=[];this.layer.removeFromParent();
  this.subject=this.near=this.state=this.clip=null;this.last=0;this.changed=false;
  this.portrait=this.frameRequested=this.faceUnavailable=false;
  if(!this.automatic&&this.preference)this.preference=null;
  this.change(null)
 }
 dispose(){
  this.clear();this.observer.disconnect();this.dialogs.disconnect();
  this.reduced.removeEventListener('change',this.policy);
  this.mobile.removeEventListener('change',this.policy);
  navigator.connection?.removeEventListener?.('change',this.connection);
  this.stage.dom.removeEventListener('webglcontextlost',this.graphics);
  this.stage.dom.removeEventListener('webglcontextrestored',this.graphics);
  document.removeEventListener('visibilitychange',this.wake)
 }
 // Veri gelmiş olsa bile ilk poz çizilene kadar görünen sabit kopyayı seç.
 replaced(entry){return !!this.actors.get(entry)?.ready}
 pick(ray,limit=Infinity){
  let hit=null;
  for(const [entry,a] of this.actors){
   if(!a.ready)continue;
   const dist=a.intersect(ray);
   if(dist<limit){limit=dist;hit=entry}
  }
  return hit
 }
 focusNear(){
  if(this.near)this.stage.select(this.near,true)
 }
 hold(busy){this.busy=busy;this.wake()}
 inspectFace(){
  if(!this.stage.model||!this.subject||this.faceUnavailable)return;
  this.portrait=this.frameRequested=!this.portrait;
  // Yüzü duraklatılmış pozda incelemek oynatmayı başlatmaz.
  if(this.portrait){this.failed.delete(this.subject.asset);this.wake()}
  else this.stage.setupView()
 }
 toggle(){
  if(this.state==='far')this.preference=true;
  else if(this.state==='error'){
   this.failed.clear();this.preference=true
  }else this.preference=!this.playing;
  if(this.playing&&!this.stage.model&&(!this.nearby.length||this.subject&&!this.nearby.includes(this.subject)))this.focusNear();
  this.wake()
 }
 choose(name){
  if(!this.subject||!kadro[this.subject.asset].clips.some(c=>c.id===name))return;
  this.clip=name;
  if(this.playing&&!this.stage.model&&!this.nearby.includes(this.subject))this.stage.select(this.subject,true);
  this.stage.queue(true)
 }
 // Ortografik kamerada uzaklığı ekrandaki boy belirler. Şehir bütünüyle
 // görünürken birkaç piksellik insan için sahneyi tekrar tekrar çizme.
 nearbyEntries(){
  const {camera,dom,model}=this.stage;
  if(model)return this.entries;
  camera.updateMatrixWorld();
  const pixels=dom.clientHeight*camera.zoom/(camera.top-camera.bottom);
  const ranked=this.entries.map(e=>{
   const h=e.frame.height*e.scale;
   p.set(e.x,e.top-h/2,e.z).project(camera);
   const visible=Math.abs(p.x)<1+h*pixels/dom.clientWidth&&Math.abs(p.y)<1+h*pixels/dom.clientHeight&&Math.abs(p.z)<1;
   const distance=e===this.subject?-1:p.x*p.x+p.y*p.y;
   return {e,distance,eligible:visible&&h*pixels>=(e===this.subject?25:54)}
  }).sort((a,b)=>a.distance-b.distance);
  this.near=ranked[0].e;
  return ranked.filter(c=>c.eligible).slice(0,this.automatic?4:1).map(c=>c.e)
 }
 async load(entry){
  const ticket=Symbol();
  this.pending.set(entry,ticket);
  const current=()=>this.pending.get(entry)===ticket;
  let model;
  try{
   model=await yukle(entry.asset);
   if(!current()||!this.requested){
    birak(model.root);return
   }
   const a=actor(entry,model,this.cpu);
   this.layer.add(a.frame);this.actors.set(entry,a);this.changed=true
  }catch{
   if(model)birak(model.root);
   if(!current()||!this.requested)return;
   this.portrait=this.frameRequested=false;
   if(!this.failed.has(entry.asset))this.warn('Hareket yüklenemedi. Sabit model gösteriliyor.');
   this.failed.add(entry.asset)
  }finally{
   if(current()){this.pending.delete(entry);if(this.visibleNow)this.stage.queue(true)}
  }
 }
 // Tek bir kopya oynarken aynı ağacı paylaşan diğer örnekler kaybolmasın.
 // Asıl örnek matrisleri, seçim ve statik GLB için olduğu gibi kalır.
 copies(){
  this.resetCopies();
  this.stage.renderer.shadowMap.needsUpdate=true;
  if(!this.actors.size)return;
  if(this.stage.model){this.sources.push(this.stage.root);return}
  for(const a of this.actors.values()){
   a.frame.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)this.foreground.add(o)})
  }
  for(const [source,items] of this.stage.world.picking){
   if(!source.visible||!items.some(e=>this.actors.has(e)))continue;
   this.sources.push(source);
   if(items.every(e=>this.actors.has(e)))continue;
   const copy=source.clone(false);
   copy.count=0;
   for(const [i,e] of items.entries())if(!this.actors.has(e)){
    source.getMatrixAt(i,mat);copy.setMatrixAt(copy.count++,mat)
   }
   this.layer.add(copy);this.rest.push(copy)
  }
 }
 render(draw,poseOnly=false){
  if(!this.entries.length)return draw();
  const {stage}=this,now=performance.now();
  clearTimeout(this.timer);
  const subject=stage.model?this.entries[0]:this.entries.includes(stage.selection)?stage.selection:null;
  if(subject!==this.subject){
   this.subject=subject;this.clip=subject?idle(subject.asset):null
  }
  const requested=this.requested;
  this.nearby=this.nearbyEntries();
  // Kameranın geride bıraktığı istekler yeni seçimin sırasını tutmasın.
  // Aynı nöbetçiye geri dönüldüğünde ilk isteğin sonucu da eskimiş olur.
  for(const e of this.pending.keys())if(!requested||!this.nearby.includes(e))this.pending.delete(e);
  for(const [e,a] of this.actors)if(!this.nearby.includes(e)){
   a.dispose();this.actors.delete(e);this.changed=true
  }
  if(requested)for(const e of this.nearby){
   if(this.pending.size>=2)break;
   if(!this.actors.has(e)&&!this.pending.has(e)&&!this.failed.has(e.asset))this.load(e)
  }
  if(this.changed){this.copies();this.changed=false}
  const unavailable=this.failed.has(subject?.asset)||this.nearby.length&&this.nearby.every(e=>this.failed.has(e.asset));
  this.state=unavailable?'error':!this.playing?'paused':!this.nearby.length||subject&&!this.nearby.includes(subject)?'far':
    this.pending.has(subject)||!this.actors.size?'loading':'playing';
  this.change({id:subject?.asset,clip:this.clip,state:this.state,
   face:stage.model&&!this.faceUnavailable?this.portrait:null,waiting:this.pending.has(subject)});
  const moving=requested&&this.playing&&this.actors.size;
  const dt=moving&&this.last?Math.min((now-this.last)/1000,.24):0;
  this.last=moving?now:0;
  if(!this.actors.size)return draw();
  for(const [e,a] of this.actors)a.update(dt,e===subject?this.clip:idle(e.asset));
  if(this.frameRequested&&this.actors.has(subject)){
   this.frameRequested=false;
   const target=this.actors.get(subject).face();
   if(target)stage.frameFace(target);
   else{
    this.faceUnavailable=true;this.portrait=false;this.warn('Bu modelde ayrıntılı yüz görünümü bulunamadı.');stage.queue()
   }
  }
  const cityCPU=this.cpu&&!stage.model;
  const composite=poseOnly&&moving&&!this.cpu&&!stage.model&&stage.smallGPU;
  if(!composite)this.dropBackdrop();
  if(!cityCPU&&!composite&&moving&&(!this.shadowAt||now-this.shadowAt>(stage.model?80:330))){
   stage.renderer.shadowMap.needsUpdate=true;this.shadowAt=now
  }
  for(const o of this.sources)o.visible=false;
  try{
   if(composite){
    this.backdrop??=new CityBackdrop();
    this.backdrop.draw(stage,this.foreground,this.rest,draw)
   }else draw(cityCPU&&moving?this.foreground:null)
  }finally{for(const o of this.sources)o.visible=true}
  if(moving){
   const fps=this.cpu?12:stage.smallGPU?14:this.automatic?30:18;
   const cost=performance.now()-now;
   this.timer=setTimeout(()=>stage.queue(true),Math.max(Math.min(cost*.2,100),1000/fps-cost-8))
  }
 }
}
