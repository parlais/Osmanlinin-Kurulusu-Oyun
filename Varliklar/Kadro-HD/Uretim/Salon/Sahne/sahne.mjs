// Galeri başlangıçta yalnızca seçili karakteri oynatır. Konum, yön, zemin
// ve çevredeki tüm modeller Şehirler atölyesiyle aynı kaynaktan gelir.
import {Stage} from '../../../../Atolye/sahne.mjs';
import {MotionLayer} from '../../../../Atolye/canli.mjs';
import {kadro} from '../../../../Hareket/oynat.mjs';
import {monuments} from '../../../../Mekan/tarih.mjs';
import {adapt} from '../../../../Plan/anitsahneleri.mjs';
import plan from '../../../../Plan/plan.json' with {type:'json'};
import layout from '../../../../Plan/yerlesim.json' with {type:'json'};

const bridge=window.frameElement.bcScene;
const $=id=>document.getElementById(id),body=document.body,view=document.querySelector('main');
const canvas=$('screen'),place=$('place'),spot=$('spot'),light=$('light'),cast=$('cast'),nearby=$('nearby');
const actor=bridge.actor,model=kadro[actor],dates=__TAKVIM__;
const dimensions=Object.fromEntries([...plan.assets,...monuments].filter(r=>r.dimensions).map(r=>[r.id,r.dimensions]));
const belongs=p=>p.layer==='kadro'&&p.asset===actor;
const missions=plan.missions.filter(m=>layout.scenes[m.scene].placements.some(belongs));
const urls=new Map(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let stage,active,subject,loading,job=0,closed=false,clip='idle',playing=!reduced.matches,pins=[];
const pressed=(element,on)=>element.setAttribute('aria-pressed',String(on));

function resource(path){
 if(closed)throw Error('Sahne kapatıldı.');
 if(!urls.has(path)){
  const raw=bridge.resources[path];
  if(!raw)throw Error('Paket içinde bulunamadı · '+path);
  const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(raw):Uint8Array.from(atob(raw),c=>c.charCodeAt(0));
  const type=path.endsWith('.glb')?'model/gltf-binary':'image/webp';
  urls.set(path,URL.createObjectURL(new Blob([bytes],{type})))
 }
 return urls.get(path)
}

// Atölyede uzaktaki kişiler durağan örneğe döner. Burada seçili HD modeli
// geniş açı ve duraklatılmış pozda da tut. Geri kalanlar tıklanabilir kalır.
class SelectedMotion extends MotionLayer{
 extras=false;
 get requested(){return !!this.subject&&this.visibleNow}
 get playing(){return playing}
 // Atölye yalnız otomatik oynatma açıkken dört adaya bakar. Kullanıcının
 // sahnede açıkça istediği komşular için de aynı görüş sınamasını kullan.
 get automatic(){return this.extras||super.automatic}
 get limit(){return this.cpu?1:3}
 nearbyEntries(){
  if(!this.subject)return [];
  const list=[this.subject];
  if(!this.extras||!this.actors.has(this.subject))return list;
  const others=super.nearbyEntries().filter(e=>e!==this.subject&&!this.failed.has(e.asset));
  return list.concat(others.slice(0,this.limit))
 }
 toggleExtras(){
  this.extras=!this.extras;
  pressed(nearby,this.extras);
  if(this.actors.has(this.subject))this.failed.clear();
  this.wake()
 }
 report(){
  const live=[...this.actors.keys()].filter(p=>p!==this.subject);
  const ids=live.map(p=>p.id).join(' ');
  const count=this.extras?live.length+' / '+this.limit:'';
  let message='Yakındaki en fazla '+this.limit+' kişiyi kendi bekleme hareketiyle göster.';
  if(this.extras){
   if(live.length)message=live.map(p=>kadro[p.asset].name+' · '+p.group).join(', ');
   else if(this.failed.size)message='Yakındaki model açılamadı. Tekrar denemek için kapatıp aç.';
   else if(this.pending.size)message='Karakterler hazırlanıyor…';
   else message='Yakında başka hazır karakter görünmüyor. Kamerayı biraz uzaklaştır veya çevir.'
  }
  if(body.dataset.nearby===ids&&nearby.title===message)return;
  body.dataset.nearby=ids;
  nearby.title=message;
  $('nearCount').textContent=count;
  $('nearStatus').textContent=message
 }
}

function status(text){
 if(closed)return;
 $('status').hidden=!text;
 $('status').textContent=text;
 view.setAttribute('aria-busy',String(!!text))
}
function failure(message){
 if(closed)return;
 status('');
 $('message').textContent=message;
 $('issue').hidden=false;
 body.dataset.motion='error';
 body.dataset.ready='error'
}
function motionState(state){
 if(closed||!state||loading)return;
 const motion=stage.motion,hasActor=motion.actors.has(subject);
 motion.report();
 if(state.state==='error'&&!hasActor){
  failure('Hareketli karakter açılamadı. Sahnedeki sabit model gösteriliyor.');
  return
 }
 const value=state.waiting||!hasActor?'loading':playing?'playing':'paused';
 if(body.dataset.motion===value)return;
 body.dataset.motion=value;
 if(value!=='loading'){
  status('');
  body.dataset.ready='yes'
 }
}

function playback(){
 const toggle=$('toggle');
 toggle.dataset.playing=String(playing);
 toggle.title=playing?'Duraklat':'Oynat';
 toggle.setAttribute('aria-label',toggle.title);
 body.dataset.clip=clip;
 for(const b of $('clips').children)pressed(b,b.dataset.clip===clip)
}
function play(on){
 playing=on;
 playback();
 stage.motion.wake()
}
function selectClip(id){
 clip=id;
 playback();
 if(!loading&&subject)stage.motion.choose(id)
}
function timeOfDay(){
 $('lightName').textContent=light.selectedOptions[0].text;
 light.parentElement.dataset.time=light.value;
 light.title=$('lightName').textContent
}

function options(select,rows,value){
 select.replaceChildren(...rows.map(([id,text])=>new Option(text,id)));
 select.value=value;
 select.disabled=rows.length<2;
 select.title=select.selectedOptions[0]?.text||''
}
function describe(mission){
 const {scene,id,name}=mission;
 const city=layout.scenes[scene].name;
 $('date').textContent=dates[scene]+' · Görev '+id;
 $('placeName').textContent=city;
 place.value=scene;
 place.title=city+' · '+dates[scene]+' · '+id+' · '+name
}
function locations(){
 const listed=stage.world.placements.filter(p=>p.layer==='kadro'&&Object.hasOwn(kadro,p.asset));
 const current=listed.filter(belongs);
 const nth=current.indexOf(subject)+1;
 $('counter').textContent=current.length>1?'Konum '+nth+' / '+current.length:'Konum';
 $('spotName').textContent=subject.group;
 options(spot,current.map((p,i)=>[p.id,(i+1)+' · '+p.group]),subject.id);
 const castIds=[...new Set(listed.map(p=>p.asset))];
 nearby.hidden=listed.length<2;
 $('castLabel').textContent=(bridge.hd?'HD · ':'')+(castIds.length===1?'Karakter':'Sahnedekiler · '+castIds.length);
 $('actorName').textContent=bridge.name;
 options(cast,castIds.map(id=>[id,kadro[id].name]),actor);
 $('pins').replaceChildren();
 pins=[subject,...listed.filter(p=>p!==subject)].map(p=>{
  const b=document.createElement('button');
  const others=listed.filter(q=>q.asset===p.asset);
  b.textContent=kadro[p.asset].name+(others.length>1?' · '+(others.indexOf(p)+1):'');
  b.title=b.textContent+' · '+p.group;
  b.setAttribute('aria-current',String(p===subject));
  b.className='pin';b.dataset.spot=p.id;b.hidden=true;
  b.onclick=()=>pick(p);
  $('pins').appendChild(b);
  return {entry:p,button:b}
 })
}

// İsimleri yalnız genel görünümde yerleştir. Dar sokaklarda çakışan
// etiketlerden seçimli olan öncelikli, tüm konumlar menüde de erişilebilir.
function draw(){
 if(closed||loading||!subject)return;
 const {camera}=stage;
 const w=canvas.clientWidth,h=canvas.clientHeight;
 const pixels=h*camera.zoom/(camera.top-camera.bottom);
 const overview=!stage.autoFramed&&subject.frame.height*subject.scale*pixels<Math.min(85,h*.23);
 pressed($('near'),!!stage.autoFramed);
 pressed($('wide'),overview);
 const used=[];
 for(const {entry,button} of pins){
  button.hidden=true;
  if(!overview)continue;
  const at=stage.labelPoint(entry);
  const x=(at.x+1)*w/2,y=(1-at.y)*h/2-10;
  if(x<0||x>w||y<0||y>h||Math.abs(at.z)>1)continue;
  button.hidden=false;
  const a=button.offsetWidth/2;
  if(x<a+3||x>w-a-3||y<33||(x+a>w-70&&y>h-123)||
   used.some(b=>Math.abs(b.y-y)<41&&Math.abs(b.x-x)<a+b.a+4)){
   button.hidden=true;
   continue
  }
  used.push({x,y,a});
  button.style.left=x+'px';button.style.top=y+'px'
 }
}

function choose(entry){
 if(!entry||!belongs(entry)||closed||loading)return;
 if(entry===subject){stage.focus(entry,true);return}
 // Konum değiştirilince yeni seçimin eski önizlemesi ya da önceki
 // konumdaki HD kopya sahnede kalmasın. Bekleyen istekleri de bırak.
 if(subject){stage.motion.clear();stage.motion.attach()}
 subject=entry;
 body.dataset.ready='loading';
 body.dataset.motion='loading';
 body.dataset.spot=entry.id;
 status('Karakter yerleştiriliyor…');
 $('issue').hidden=true;
 const motion=stage.motion;
 motion.subject=entry;
 motion.clip=clip;
 motion.failed.clear();
 stage.focus(entry,true);
 locations();
 motion.wake();
 canvas.setAttribute('aria-label',bridge.name+' · '+active.name+' · '+entry.group);
 bridge.select(active.scene,entry.id)
}
function pick(entry){
 if(closed||loading||!entry||entry.layer!=='kadro'||!Object.hasOwn(kadro,entry.asset))return;
 if(belongs(entry))choose(entry);
 else bridge.pick(entry.asset,active.scene,entry.id)
}
async function open(mission,requested){
 const ticket=++job;
 const {scene}=mission;
 const info=adapt(scene,layout.scenes[scene],dimensions);
 loading={mission,requested};
 subject=null;
 $('issue').hidden=true;
 body.dataset.ready='loading';
 body.dataset.motion='loading';
 $('pins').replaceChildren();
 pins=[];
 nearby.hidden=true;
 body.dataset.nearby='';
 stage.motion.hold(true);
 describe(mission);
 light.value=info.lighting.time;
 timeOfDay();
 light.disabled=spot.disabled=cast.disabled=true;
 $('spotName').textContent='…';
 $('counter').textContent='Konum';
 for(const button of document.querySelectorAll('.camera button,.zoom button'))button.disabled=true;
 try{
  const ok=await stage.settlement(scene,info,{studio:true,districts:true,level:1,time:light.value});
  if(!ok||closed||ticket!==job)return;
  const locations=stage.world.placements.filter(belongs);
  if(!locations.length)throw Error('Sahne konumu bulunamadı.');
  stage.motion.attach();
  active=mission;
  body.dataset.place=scene;
  light.disabled=false;
  for(const button of document.querySelectorAll('.camera button,.zoom button'))button.disabled=false;
  loading=null;
  choose(locations.find(p=>p.id===requested)||locations[0])
 }catch(err){
  if(closed||ticket!==job)return;
  failure('Sahne açılamadı. Yerel sahne paketini denetle.');
  console.error(err)
 }
}

function dispose(){
 if(closed)return;
 closed=true;job++;
 stage?.dispose();
 stage?.renderer.forceContextLoss?.();
 for(const url of urls.values())URL.revokeObjectURL(url);
 urls.clear()
}
bridge.dispose=dispose;
addEventListener('pagehide',dispose,{once:true});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||closed)return;
 if(e.key==='Escape'){e.preventDefault();bridge.close()}
 if(e.code==='Space'&&e.target===canvas){e.preventDefault();if(!e.repeat)play(!playing)}
});

function start(){
 if(!missions.length||!model)throw Error('Karaktere ait görev konumu bulunamadı.');
 stage=new Stage({canvas,dimensions,resolve:resource,onPick:pick,status,onDraw:draw});
 // Bir çevre karakterinin yüklenememesi ana oyuncunun klibini kesmez.
 stage.motion=new SelectedMotion(stage,motionState,()=>{});
 body.dataset.actor=actor;
 body.dataset.renderer=stage.motion.cpu?'cpu':'webgl';
 const first=missions.find(m=>m.scene===bridge.place)||
  missions.find(m=>layout.scenes[m.scene].placements.some(p=>belongs(p)&&p.id===bridge.spot))||missions[0];
 options(place,missions.map(m=>[m.scene,m.id+' · '+layout.scenes[m.scene].name+' · '+dates[m.scene]]),first.scene);
 for(const {id,name} of model.clips){
  const b=document.createElement('button');
  b.dataset.clip=id;b.textContent=name;
  b.onclick=()=>selectClip(id);
  $('clips').appendChild(b)
 }
 playback();
 reduced.addEventListener('change',()=>{if(!closed&&reduced.matches)play(false)});
 place.onchange=()=>open(missions.find(m=>m.scene===place.value));
 spot.onchange=()=>choose(stage.world.labels.get(spot.value));
 cast.onchange=()=>{
  const picked=cast.value;cast.value=actor;
  pick(stage.world.placements.find(p=>p.layer==='kadro'&&p.asset===picked))
 };
 light.onchange=()=>{timeOfDay();stage.changeLight(light.value)};
 $('toggle').onclick=()=>play(!playing);
 nearby.onclick=()=>stage.motion.toggleExtras();
 $('near').onclick=()=>{if(subject)stage.focus(subject,true)};
 $('wide').onclick=()=>{if(subject)stage.setupView()};
 $('plus').onclick=()=>{if(subject)stage.zoom(1.35)};
 $('minus').onclick=()=>{if(subject)stage.zoom(1/1.35)};
 $('retry').onclick=()=>{
  if(loading){open(loading.mission,loading.requested);return}
  if(!subject)return;
  $('issue').hidden=true;
  body.dataset.motion='loading';
  body.dataset.ready='loading';
  status('Karakter yerleştiriliyor…');
  stage.motion.failed.clear();
  stage.motion.wake()
 };
 open(first,bridge.spot)
}
try{start()}catch(error){
 $('retry').hidden=true;
 failure('Sahne görüntüsü başlatılamadı.');
 console.error(error)
}
