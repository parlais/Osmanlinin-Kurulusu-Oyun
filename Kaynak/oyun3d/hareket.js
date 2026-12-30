// Bu sayfa tek dosya olarak da açılır. Eksik paket için ağ isteği başlatma.
const embeddedRigs=new Set(Array.from(document.querySelectorAll('script[data-motion]'),tag=>tag.dataset.motion));
const hasRig=id=>embeddedRigs.has(id)&&kadro[id]?.clips.some(c=>c.id==='idle');
const gestures=new Set(['look_around','wait','standing_relax','agree','greet_02']);
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let mapInView=true,roleMotion=null;
// Dar ekranda denetimler takibe alınırken harita veya model yukarıda kalabilir.
const motionView=window.IntersectionObserver&&new IntersectionObserver(changes=>{
 for(const {target,isIntersecting} of changes){
  if(target===el)mapInView=isIntersecting;
  if(target===roleMotion?.host)roleMotion.inView=isIntersecting
 }
});
motionView?.observe(el);

// Her kopyanın kendi kemikleri, saati ve geçişleri var. Dış grup konumu ve
// yönü taşır, animasyon izleri yalnız içindeki iskeleti değiştirebilir.
function animateFigure(id,{root,clips},phase=0){
 const holder=makeGroup(),mixer=new T.AnimationMixer(root);
 holder.add(root);
 const byName=new Map(clips.map(c=>[c.name,c]));
 const gesture=kadro[id].clips.find(c=>c.speed===0&&gestures.has(c.id))?.id;
 let action,auto=true,remaining=0;
 function play(name,blend=true){
  const next=mixer.clipAction(byName.get(name));
  if(next===action&&blend)return;
  if(!blend)mixer.stopAllAction();
  next.reset().play();
  if(action&&blend)next.crossFadeFrom(action,.38,false);
  action=next;
  mixer.update(0)
 }
 function choose(name,blend=true){
  auto=!name;
  play(name||'idle',blend);
  remaining=5+phase*6
 }
 choose('');
 action.time=phase*action.getClip().duration;
 mixer.update(0);
 function advance(dt){
  if(auto&&gesture){
   remaining-=dt;
   if(remaining<=0){
    const resting=action.getClip().name==='idle';
    play(resting?gesture:'idle');
    remaining=resting?Math.max(.7,action.getClip().duration-.45):14+phase*9
   }
  }
  mixer.update(dt)
 }
 function dispose(){
  holder.removeFromParent();
  mixer.stopAllAction();mixer.uncacheRoot(root);birak(root)
 }
 return {holder,choose,advance,dispose,current:()=>action.getClip().name}
}

// Haritanın sabit katmanı önbellekte kalır. Yakındaki kişilerin yerine
// hareketli katmana aynı dünya dönüşümünü taşıyan birer kopya koy.
const villagers=new Set();
let liveVillagers=0;
function registerVillager(id,figure){
 if(hasRig(id))villagers.add({id,figure})
}
function toActorLayer(figure,copy){
 figure.updateWorldMatrix(true,false);
 copy.matrixAutoUpdate=false;
 copy.matrix.copy(figure.matrixWorld);
 actors.add(copy);
 figure.visible=false
}
function releaseVillager(item){
 item.wanted=false;
 if(!item.live&&!item.preview)return;
 if(item.inWorld)dirty=true;
 item.preview?.removeFromParent();item.preview=null;
 item.live?.dispose();item.live=null;item.figure.visible=true
}
async function bringVillager(item){
 item.loading=true;
 const {id,figure}=item;
 try{
  const rig=await yukle(id);
  if(!item.wanted||!mode){birak(rig.root);return}
  item.live=animateFigure(id,rig,(figure.id*0.618034)%1);
  item.preview?.removeFromParent();item.preview=null;
  toActorLayer(figure,item.live.holder);
  queueMapFrame()
 }catch(e){
  item.failed=true;releaseVillager(item);
  queueMapFrame();
  console.warn('Durağan model korunuyor.',id,e)
 }finally{item.loading=false}
}
function syncVillagers(){
 const near=[];
 for(const item of villagers){
  const {figure}=item;
  let scene=figure;
  while(scene.parent)scene=scene.parent;
  if(scene!==world&&scene!==actors){
   // Arsa yükseltildi, görevli değişti ya da başka kayıt açıldı.
   releaseVillager(item);villagers.delete(item);continue
  }
  item.inWorld=scene===world;
  if(item.failed||reducedMotion.matches||(zoom<1.4&&(small||item.inWorld)))continue;
  const p=figure.getWorldPosition(V());p.y+=.85;p.project(cam);
  if(Math.abs(p.x)>1.08||Math.abs(p.y)>1.12)continue;
  item.distance=p.x*p.x+p.y*p.y;
  near.push(item)
 }
 const limit=narrow?2:softMode?3:6;
 const visible=new Set(near.sort((a,b)=>a.distance-b.distance).slice(0,limit));
 const moving=[];
 for(const item of villagers){
  if(!visible.has(item)){releaseVillager(item);continue}
  item.wanted=true;
  if(item.live){moving.push(item.id);continue}
  // Kamera değişirken durağan görünümü de aynı katmana geçir. Böylece
  // her iskelet hazır olduğunda bütün harita ve gölgeler yeniden çizilmez.
  if(item.inWorld&&!item.preview){
   item.preview=item.figure.clone(true);
   toActorLayer(item.figure,item.preview);dirty=true
  }
  if(!item.loading)bringVillager(item)
 }
 liveVillagers=moving.length;
 el.dataset.live=moving.join(' ')
}
function motionPreference(){
 if(reducedMotion.matches)roleMotion?.pause?.();
 queueMapFrame()
}
reducedMotion.addEventListener('change',motionPreference);

// Kadro odasında oyun saati durur. Pozu ve kullanıcı GLB'sini tek başına
// değiştirebilmek için buradaki iskeleti haritadakinden ayrı yönet.
function endRoleMotion(){
 if(!roleMotion)return;
 const {live,figure,frame,host,bar,download}=roleMotion;
 motionView?.unobserve(host);
 cancelAnimationFrame(frame);
 live?.dispose();figure.visible=true;
 bar.querySelector('select').onchange=bar.querySelector('button').onclick=download.onclick=null;
 bar.hidden=download.hidden=true;
 delete host.dataset.clip;
 roleMotion=null
}
async function startRoleMotion(id,host){
 if(!hasRig(id)||ownModels.has(id)||!model.userData.officer)return;
 const bar=document.getElementById('roleMotion'),download=document.getElementById('animatedGLB');
 if(!bar||!download)return;
 const panel=roleMotion={host,figure:model,bar,download,inView:true};
 motionView?.observe(host);
 const dialog=document.getElementById('dialog');
 const open=()=>roleMotion===panel&&host.isConnected&&dialog.open&&mode;
 try{
  const rig=await yukle(id);
  if(!open()){
   birak(rig.root);
   if(roleMotion===panel)endRoleMotion();
   return
  }
  const live=panel.live=animateFigure(id,rig);
  live.holder.scale.setScalar(3.21/kadro[id].height);
  studio.room.add(live.holder);
  model.visible=false;
  const menu=bar.querySelector('select'),toggle=bar.querySelector('button');
  menu.replaceChildren(new Option('Doğal duruş',''),...kadro[id].clips.map(c=>new Option(c.name,c.id)));
  let paused=reducedMotion.matches,last=0;
  function redraw(){
   if(host.dataset.clip!==live.current())host.dataset.clip=live.current();
   viewRole(0)
  }
  function label(){toggle.textContent=paused?'Oynat':'Duraklat'}
  panel.pause=()=>{paused=true;label()};
  toggle.onclick=()=>{paused=!paused;label();last=0};
  menu.onchange=()=>{live.choose(menu.value,!paused);redraw()};
  download.onclick=async()=>{
   try{await indir(id);download.textContent='Hareketli GLB'}
   catch(e){download.textContent='Yeniden dene';console.warn('Hareketli model indirilemedi.',e)}
  };
  function tickRole(now){
   if(!open()){if(roleMotion===panel)endRoleMotion();return}
   panel.frame=requestAnimationFrame(tickRole);
   if(paused||host.hidden||document.hidden||!panel.inView){last=0;return}
   if(!last)last=now;
   if(now-last<(softMode?90:narrow?50:32))return;
   live.advance(Math.min(.2,(now-last)/1000));last=now;
   redraw()
  }
  label();bar.hidden=download.hidden=false;redraw();
  panel.frame=requestAnimationFrame(tickRole)
 }catch(e){
  if(roleMotion===panel)endRoleMotion();
  console.warn('Durağan görevli korunuyor.',id,e)
 }
}
function stopMotion(){
 endRoleMotion();
 motionView?.disconnect();
 reducedMotion.removeEventListener('change',motionPreference);
 for(const item of villagers)releaseVillager(item);
 villagers.clear()
}
