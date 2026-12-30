import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {MeshoptDecoder} from 'ayse-coz';
import {MotionRenderer} from 'ayse-yazilim';
import {Overlays} from 'ayse-cizgi';

const $=id=>document.getElementById(id);
const all=q=>Array.from(document.querySelectorAll(q));
const modelInfo=Object.values(JSON.parse($('meta').textContent));
const slots=all('.slot'), stage=$('stages'), canvas=$('gpu');
const FACE=all('[data-face]'), ANGLES=all('[data-angle]'), CLIPS=all('[data-clip]');
const clipNames=CLIPS.map(button=>button.dataset.clip);
const {clamp,degToRad}=T.MathUtils;
const format=n=>n.toLocaleString('tr-TR');
const timeStr=n=>n.toFixed(2).replace('.',',');
const angleNorm=a=>((a%360)+540)%360-180;
const raf=()=>new Promise(resolve=>requestAnimationFrame(resolve));
const icon=(button,name)=>button.querySelector('use').setAttribute('href','#'+name);
const press=(btn,yes)=>btn.setAttribute('aria-pressed',String(yes));
const nfmt=n=>Number(n.toFixed(5));
const trNumber=(n,dp=2)=>n.toLocaleString('tr-TR',{maximumFractionDigits:dp});
const modelHeight=Math.max(...modelInfo.map(m=>m.height));
const active=[],up=new T.Vector3(0,1,0);
const urlOpts=new URLSearchParams((location.hash || location.search).slice(1));
const initial={clip:clipNames.includes(urlOpts.get('clip'))?urlOpts.get('clip'):'walk',
 face:['1','true','yuz'].includes(urlOpts.get('face'))};
const cfg={...initial,phase:0,playing:false,rate:1,yaw:0,pitch:0,zoom:1,dx:0,dy:0,bones:false};
let gl=null,renderer=null,env=null,ready=false,loaded=false,lost=false,pendingFrame=0,lastTick=0;
let cells={w:1,h:1,px:1};
let duration=0,samples=[0,1];
const directions=Array.from({length:24},(_,i)=>[Math.cos(i*Math.PI/12),-Math.sin(i*Math.PI/12)]);
const shotBounds=new Map();

function fail(error){
 play(false); ready=false;
 const box=$('loading');
 box.classList.add('error');
 box.hidden=false;
 $('progress').hidden=true;$('again').hidden=false;
 $('message').textContent='Model açılamadı. '+(error?.message||String(error)).slice(0,220);
 console.error(error);
}
function progress(value,msg){
 $('message').textContent=msg;
 $('progress').value=value;
}
function initRender(){
 try{
  gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true});
 }catch{gl=null}
 if(gl){
  renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true,preserveDrawingBuffer:true});
  renderer.setClearColor(0,0);
  renderer.autoClear=false;
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.NeutralToneMapping;
  renderer.toneMappingExposure=1;
  const gen=new T.PMREMGenerator(renderer);
  const room=new RoomEnvironment();
  env=gen.fromScene(room,.035).texture;
  room.dispose();gen.dispose();
  document.body.dataset.renderer='webgl';
  canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault();lost=true;
   fail(Error('Tarayıcının 3B belleği yetersiz kaldı. Diğer sekmeleri kapatıp yeniden deneyebilirsin.'));
  });
  canvas.addEventListener('webglcontextrestored',()=>{if(lost)location.reload()});
 }else{
  canvas.hidden=true;
  document.body.dataset.renderer='cpu';
  $('common').textContent='Yazılım görünümü · yalnız renk dokusu';
 }
}

async function readEmbedded(meta,start,end){
 const blocks=all('script[data-glb="'+meta.model+'"]');
 const raw=new Uint8Array(meta.size);
 let offset=0;
 // Kadro arşivinde ikili veriyi yalnız bu çerçevenin yerel bağından al.
 // Bağımsız film sayfasında aynı doğrulamalar gömülü bloklara uygulanır.
 if(!blocks.length&&window.frameElement?.bcPair){
  const data=window.frameElement.bcPair.get(meta.model);
  if(data&&data.byteLength===raw.length){
   raw.set(data);offset=raw.length;
   window.frameElement.bcPair.delete(meta.model);
  }
 }
 for(let j=0;j<blocks.length;j++){
  const el=blocks[j],data=el.textContent.trim();
  const bytes=Uint8Array.fromBase64 ? Uint8Array.fromBase64(data) : null;
  if(bytes){
   raw.set(bytes,offset);
   offset+=bytes.length;
  }else{
   const s=atob(data);
   for(let i=0;i<s.length;i++)raw[offset++]=s.charCodeAt(i);
  }
  el.remove();
  el.textContent='';
  if((j&7)===7){
   progress(start+(end-start)*.68*offset/meta.size,meta.title+' okunuyor…');
   await raf();
  }
 }
 if(offset!==meta.size||new DataView(raw.buffer).getUint32(8,true)!==offset)
  throw Error(meta.title+' eksik. Dosyayı yeniden indir.');
 if(crypto?.subtle?.digest){
  const sum=await crypto.subtle.digest('SHA-256',raw);
  const digest=Array.from(new Uint8Array(sum),v=>v.toString(16).padStart(2,'0')).join('');
  if(digest!==meta.sha)throw Error(meta.title+' değişmiş. Dosyayı yeniden indir.');
 }
 return raw;
}
function offer(meta,blob,n){
 const button=$('download'+n);
 button.title=meta.title+' · GLB indir ('+trNumber(blob.size/1e6,1)+' MB)';
 button.setAttribute('aria-label',button.title);
 button.disabled=false;
 button.onclick=()=>{
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=url;link.download=meta.file;
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),45000);
 };
}
function stats(meta,info,n){
 const sizes=[format(info.tri)+' üçgen',info.color?trNumber(info.color/1024,1)+'K renk':'Doku yok'];
 const box=$('stats'+n);
 for(const value of sizes){
  const span=document.createElement('span');span.textContent=value;box.appendChild(span);
 }
 const status=meta.title+' · '+sizes.join(' · ');
 box.title=status;
 $('title'+n).title=meta.title;
 $('title'+n).textContent=meta.title;
 $('name'+n).textContent=meta.title;
}
function populateInfo(){
 const text=rows=>rows.filter(Boolean).join(' ');
 const notes=text(active.map(person=>person.meta.note));
 if(notes){$('notes').hidden=false;$('notes').textContent=notes}
 const maxSize=renderer?.capabilities.maxTextureSize||active[0].cpu.textureLimit;
 const downgraded=active.some(p=>Math.max(p.info.color,p.info.normal,p.info.rough)>maxSize);
 if(downgraded)$('common').textContent=renderer?'Bu cihazın doku sınırı '+format(maxSize)+' px':'Yazılım görünümü · en çok '+format(maxSize)+' px';
 $('mode').textContent=text([
  renderer?'WebGL 2 etkin. GLB dosyalarındaki renk, yüzey normali ve malzeme haritaları kullanılıyor.':
    'WebGL 2 açılamadı. Yazılım çizimi, modellerin gerçek yüzeylerini ve renklerini gösteriyor. Yüzey normali ve metal yansımaları için WebGL 2 destekli bir tarayıcı kullan.',
  downgraded?'Bu cihazda görünüm '+format(maxSize)+' piksel ile sınırlı.':'',
  'İndirme düğmeleri dosyaları özgün çözünürlükte kaydeder.'
 ]);
 const diff=clipNames.some(id=>Math.abs(active[0].clips[id].duration-active[1].clips[id].duration)>.0005);
 $('timing').textContent=diff?'Her iki klip kendi süresinde aynı yüzdeye getirilir. Zaman çizgisi, ilk modelin saniyelerini gösterir.':'İki sürümdeki karşılıklı klipler eşit süreli. Hareketi durdurup ortak zaman çizgisi üzerinde ilerleyebilirsin.';
 const px=n=>n?format(n)+' px':'—';
 const lines=[
  ['Boy',p=>trNumber(p.meta.height*100,2)+' cm'],['Üçgen',p=>format(p.info.tri)],
  ['Eklem',p=>format(p.info.bones)],['Renk',p=>px(p.info.color)],
  ['Normal',p=>px(p.info.normal)],['Pürüzlülük',p=>px(p.info.rough)],
  ...CLIPS.map(b=>[b.textContent,p=>timeStr(p.clips[b.dataset.clip].duration)+' sn']),
  ['Dosya',p=>trNumber(p.meta.size/1e6,1)+' MB']
 ];
 for(const [label,fn] of lines){
  const row=document.createElement('tr'),th=document.createElement('th');
  th.textContent=label;th.scope='row';row.appendChild(th);
  for(const p of active){const cell=document.createElement('td');cell.textContent=fn(p);row.appendChild(cell)}
  $('metrics').appendChild(row);
 }
}
const vec=()=>new T.Vector3();
class Actor{
 constructor(meta,index,file){
  this.meta=meta;this.index=index;this.slot=slots[index];
  this.root=file.scene;
  this.root.updateMatrixWorld(true);
  this.mixer=new T.AnimationMixer(this.root);
  this.clips={};
  for(const [id,name] of Object.entries(meta.clips)){
   const clip=file.animations.find(c=>c.name===name);
   if(!clip||!(clip.duration>0))throw Error('Eksik hareket '+id);
   this.clips[id]=clip;
  }
  this.camera=new T.OrthographicCamera(-1,1,1,-1,.01,15);
  this.scene=new T.Scene();
  this.scene.environment=env;
  this.hemi=new T.HemisphereLight(0xfff9ef,0xefe2d4,1.63);
  this.key=new T.DirectionalLight(0xfff2df,1.8);
  this.rim=new T.DirectionalLight(0xe8f1ff,1.28);
  this.fill=new T.DirectionalLight(0xf7fbff,.36);
  this.scene.add(this.hemi,this.key,this.key.target,this.rim,this.rim.target,this.fill,this.fill.target);
  this.overlay=new Overlays(this.slot.querySelector('.base'),this.slot.querySelector('.lines'));
  this.meshes=[];
  const bones=new Set();
  let tri=0,color=0,normal=0,rough=0;
  const texSize=t=>t?.image?Math.max(t.image.width||0,t.image.height||0):0;
  this.root.traverseVisible(m=>{
   if(!m.isMesh)return;
   this.meshes.push(m);
   m.frustumCulled=false;
   tri+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3;
   if(m.isSkinnedMesh){
    for(const bone of m.skeleton.bones)bones.add(bone);
   }
   for(const part of [m.material].flat()){
    color=Math.max(color,texSize(part.map));normal=Math.max(normal,texSize(part.normalMap));rough=Math.max(rough,texSize(part.roughnessMap));
    for(const map of [part.map,part.normalMap,part.roughnessMap,part.metalnessMap]){
     if(map&&renderer)map.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);
    }
   }
  });
  if(!Number.isInteger(tri)||!tri||!bones.size||!color)throw Error('Modelin ağını, iskeletini veya dokusunu okuyamadım.');
  this.info={tri,bones:bones.size,color,normal,rough};
  this.overlay.bind(bones);
  const lookup=name=>this.root.getObjectByName(name);
  const head=this.head=lookup(meta.head)||lookup('Head')||lookup('FacialBone');
  if(!head)throw Error(meta.title+' için baş kemiği bulunamadı.');
  const left=lookup('L_Eye'),right=lookup('R_Eye');
  let center;
  if(meta.eye)center=vec().fromArray(meta.eye);
  else if(left&&right)center=vec().setFromMatrixPosition(left.matrixWorld).lerp(vec().setFromMatrixPosition(right.matrixWorld),.5);
  else if(lookup('FacialBone'))center=vec().setFromMatrixPosition(lookup('FacialBone').matrixWorld);
  else center=vec().setFromMatrixPosition(head.matrixWorld).add(new T.Vector3(0,.036,.074));
  this.eye=center.clone();
  if(meta.eyeOffset)center.add(vec().fromArray(meta.eyeOffset));
  else center.add(new T.Vector3(0,-.014*meta.height,-.043*meta.height));
  this.localCenter=head.worldToLocal(center);
  this.base=vec().fromArray(meta.center||[0,meta.height*.492,0]);
  this.target=vec();
  this.right=vec();this.up=vec();this.lastTime=null;
  if(gl)this.scene.add(this.root);
  else{
   const surface=this.slot.querySelector('.raster');
   surface.hidden=false;
   this.cpu=new MotionRenderer(surface);
   this.cpu.textureLimit=navigator.deviceMemory && navigator.deviceMemory<=4 ? 4096 : 8192;
   this.scene.background=new T.Color(0xffffff);
   this.cpu.attach(this.root,this.scene);
  }
  stats(meta,this.info,index);
 }
 setClip(id){
  this.mixer.stopAllAction();
  this.action=this.mixer.clipAction(this.clips[id]).reset();
  this.action.setLoop(T.LoopOnce,1);
  this.action.clampWhenFinished=true;
  this.action.play();
  this.action.paused=true;
  this.lastTime=null;
 }
 update(time){
  if(this.lastTime===time)return false;
  this.action.time=time;
  this.action.enabled=true;
  this.mixer.update(0);
  this.root.updateMatrixWorld(true);
  this.lastTime=time;
  return true;
 }
 // Yürüyüşte ve yana adımda, dar bir ekranda bile iki bedenin tüm
 // hareketini alacak ortak bir kadraj seç. Kadraj klip boyunca sabit.
 extent(limits){
  const p=vec();
  const count=this.meshes.reduce((sum,m)=>sum+m.geometry.attributes.position.count,0);
  const stride=Math.ceil(count/1700);
  for(let i=0;i<=20;i++){
   this.update(this.action.getClip().duration*i/20);
   for(const mesh of this.meshes){
    const positions=mesh.geometry.attributes.position;
    for(let j=(i%Math.min(stride,positions.count));j<positions.count;j+=stride){
     mesh.getVertexPosition(j,p).applyMatrix4(mesh.matrixWorld).sub(this.base);
     for(let k=0;k<directions.length;k++){
      const d=directions[k];
      limits[k]=Math.max(limits[k],d[0]*p.x+d[1]*p.z);
     }
    }
   }
  }
  this.lastTime=null;
 }
 resize(w,h,ratio){
  this.overlay.resize(w,h);
  if(this.cpu){this.cpu.setPixelRatio(ratio);this.cpu.setSize(w,h)}
 }
 draw(metric){
  const changed=this.update(this.action.getClip().duration*cfg.phase);
  const {camera:c,target:v,hemi,key,fill,rim}=this;
  const {yaw,pitch,halfW,halfH}=metric;
  if(cfg.face)v.copy(this.localCenter).applyMatrix4(this.head.matrixWorld);
  else v.copy(this.base);
  c.left=-halfW;c.right=halfW;c.top=halfH;c.bottom=-halfH;
  c.updateProjectionMatrix();
  c.position.setFromSphericalCoords(5.4,Math.PI/2-pitch,yaw);
  c.lookAt(0,0,0);
  this.right.set(1,0,0).applyQuaternion(c.quaternion);
  this.up.set(0,1,0).applyQuaternion(c.quaternion);
  v.addScaledVector(this.right,cfg.dx+metric.offset).addScaledVector(this.up,cfg.dy-metric.lift);
  c.position.add(v);c.updateMatrixWorld();
  this.scene.environmentIntensity=cfg.face?.19:.29;
  hemi.intensity=this.cpu?2.16:cfg.face?1.72:1.46;
  key.intensity=this.cpu?1.36:cfg.face?1.35:1.85;
  fill.intensity=cfg.face?.27:.38;
  rim.intensity=cfg.face?.73:1.26;
  key.position.set(-3.7,4.8,4.6).applyAxisAngle(up,yaw);
  fill.position.set(3.5,1.8,4).applyAxisAngle(up,yaw);
  rim.position.set(3.6,3.5,-3.5).applyAxisAngle(up,yaw);
  key.target.position.y=fill.target.position.y=rim.target.position.y=modelHeight*.485;
  const available=1-Math.abs(metric.offset)/(halfW*cfg.zoom);
  const floorMin=.8*cells.h/cells.w/cfg.zoom/Math.max(.56,available);
  const rig={camera:c,yaw,pitch,frame:Math.max(2*halfH/modelHeight,floorMin),closeUp:cfg.face};
  this.overlay.base(rig,modelHeight);
  if(renderer){
   const edge=this.index?cells.right:0;
   renderer.setViewport(edge,0,cells.px,cells.py);
   renderer.setScissor(edge,0,cells.px,cells.py);
   renderer.render(this.scene,c);
  }else this.cpu.render(this.scene,c,changed);
  if(cfg.bones)this.overlay.skeleton(rig);
  else this.overlay.joints.clearRect(0,0,cells.w,cells.h);
 }
}


function resize(){
 const rect=stage.getBoundingClientRect(),slot=slots[0].getBoundingClientRect();
 if(rect.width<=1||rect.height<=1)return;
 const w=slot.width,h=slot.height;
 const desired=renderer?Math.max(1.4,devicePixelRatio||1):Math.max(1.05,devicePixelRatio||1);
 const ratio=Math.min(2.2,desired,Math.sqrt((renderer?3.5e6:1.2e6)/(w*h*2)));
 const px=Math.round(w*ratio),py=Math.round(h*ratio),full=Math.round(rect.width*ratio);
 cells={w,h,px,py,right:full-px};
 renderer?.setSize(full,py,false);
 if(renderer){
  const r=parseFloat(getComputedStyle(slots[0]).borderBottomLeftRadius)||0;
  const panel=x=>'M '+x+' 0 H '+(x+w)+' V '+(h-r)+' A '+r+' '+r+' 0 0 1 '+(x+w-r)+' '+h+' H '+(x+r)+' A '+r+' '+r+' 0 0 1 '+x+' '+(h-r)+' Z ';
  canvas.style.clipPath='path("'+panel(0)+panel(rect.width-w)+'")';
 }
 for(const a of active)a.resize(w,h,ratio);
 if(ready)draw();
}
function measure(){
 const yaw=degToRad(cfg.yaw),pitch=degToRad(cfg.pitch);
 const aspect=cells.w/cells.h;
 const height=modelHeight*(cfg.face?.219:1.147);
 let width=modelHeight*(cfg.face?.203:.552+.122*Math.abs(Math.sin(yaw)));
 let offset=0;
 const extent=shotBounds.get(cfg.clip);
 if(!cfg.face&&extent){
  const at=angle=>{
   const pos=(angle+360)%360/15,index=Math.floor(pos);
   return T.MathUtils.lerp(extent[index],extent[(index+1)%24],pos-index);
  };
  const left=-at(cfg.yaw+180),right=at(cfg.yaw);
  width=Math.max(width,(right-left)*1.15);
  const span=.44*Math.max(width,height*aspect);
  offset=clamp(0,right-span,left+span);
 }
 const halfH=.5*Math.max(height,width/aspect)/cfg.zoom;
 const lift=cfg.face?clamp((halfH-.11*modelHeight/cfg.zoom)*.53,0,.12*modelHeight/cfg.zoom):0;
 return {halfH,halfW:aspect*halfH,yaw,pitch,lift,offset};
}
function refreshTime(){
 const current=duration*cfg.phase;
 $('clock').textContent=timeStr(current);
 $('time').value=cfg.phase;
 $('time').style.setProperty('--progress',(cfg.phase*100).toFixed(3)+'%');
 $('time').setAttribute('aria-valuetext',timeStr(current)+' saniye, yüzde '+Math.round(cfg.phase*100));
}
function draw(){
 if(lost||!loaded)return;
 const view=measure();
 if(renderer){
  renderer.setScissorTest(false);renderer.clear(true,true,true);renderer.setScissorTest(true);
 }
 for(const m of active)m.draw(view);
 if(renderer)renderer.setScissorTest(false);
 refreshTime();
}
function wake(){
 if(!pendingFrame&&cfg.playing&&ready&&!document.hidden)pendingFrame=requestAnimationFrame(onTick);
}
function onTick(now){
 pendingFrame=0;
 if(!cfg.playing||!ready||document.hidden)return;
 const dt=lastTick?clamp((now-lastTick)*.001,0,.25):0;
 lastTick=now;
 cfg.phase=(cfg.phase+dt*cfg.rate/duration)%1;
 draw();
 wake();
}
function play(run){
 if(!ready||lost)run=false;
 if(run&&cfg.phase>=1)cfg.phase=0;
 cfg.playing=Boolean(run);
 lastTick=0;
 const b=$('play'),verb=cfg.playing?'Duraklat':'Oynat';
 icon(b,cfg.playing?'dur':'oynat');b.setAttribute('aria-label',verb);b.title=verb+' (Boşluk)';
 if(!run&&pendingFrame){cancelAnimationFrame(pendingFrame);pendingFrame=0}
 wake();
}
function selectClip(name){
 if(!clipNames.includes(name))throw Error('Bilinmeyen hareket '+name);
 cfg.clip=name;cfg.phase=0;
 for(const m of active)m.setClip(cfg.clip);
 if(!shotBounds.has(name)){
  const limits=new Float64Array(directions.length);
  for(const m of active)m.extent(limits);
  shotBounds.set(name,limits);
 }
 duration=active[0].clips[name].duration;
 const times=new Set([0,1]);
 for(const m of active){
  const clip=m.clips[name];
  for(const track of clip.tracks){
   for(const value of track.times)times.add(Math.round(clamp(value/clip.duration,0,1)*1e5)/1e5);
  }
 }
 samples=Array.from(times).sort((a,b)=>a-b);
 $('length').textContent=timeStr(duration)+' sn';
 for(const b of CLIPS)press(b,b.dataset.clip===cfg.clip);
 lastTick=0;
}
function moveFrame(by){
 if(!ready)return;
 play(false);
 if(by>0)cfg.phase=samples.find(t=>t>cfg.phase+.0001)??1;
 else{
  let i=samples.length-1;
  while(i>=0&&samples[i]>=cfg.phase-.0001)i--;
  cfg.phase=i>=0?samples[i]:0;
 }
 draw();
}
function reflect(){
 for(const b of FACE)press(b,Boolean(Number(b.dataset.face))===cfg.face);
 for(const b of ANGLES)press(b,Math.abs(angleNorm(cfg.yaw-Number(b.dataset.angle)))<.35);
 press($('bones'),cfg.bones);
 $('scale').textContent='%'+Math.round(cfg.zoom*100);
 $('near').disabled=cfg.zoom>=4.499;$('far').disabled=cfg.zoom<=.521;
 $('rate').value=String(cfg.rate);
}
function setAngle(yaw){
 cfg.yaw=angleNorm(yaw);
 cfg.pitch=cfg.face?0:5.4;
}
function framing(face,resetAngle=true){
 cfg.face=Boolean(face);
 if(resetAngle)setAngle(0);
 else cfg.pitch=cfg.face?0:5.4;
 cfg.dx=0;cfg.dy=0;cfg.zoom=1;
}
function shift(dx,dy){
 const r=2*measure().halfH/cells.h;
 cfg.dx=clamp(cfg.dx-dx*r,-.91,.91);cfg.dy=clamp(cfg.dy+dy*r,-.98,.98);
}
function magnify(factor,x=0,y=0){
 const before=measure();
 cfg.zoom=clamp(cfg.zoom*factor,.52,4.5);
 const after=measure(),scale=2*(before.halfH-after.halfH)/cells.h;
 cfg.dx=clamp(cfg.dx+x*scale,-.91,.91);
 cfg.dy=clamp(cfg.dy-y*scale+((x||y)?after.lift-before.lift:0),-.98,.98);
}
function redraw(){reflect();draw()}
function cameraInput(){
 const pointers=new Map();
 let tap=null;
 function metric(){
  const [a,b]=pointers.values();
  return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(b.x-a.x,b.y-a.y)}:{...a,d:0};
 }
 function center(x,y){
  const slot=slots[x<stage.getBoundingClientRect().left+stage.clientWidth*.5?0:1].getBoundingClientRect();
  return [x-slot.left-slot.width/2,y-slot.top-slot.height/2];
 }
 stage.addEventListener('pointerdown',e=>{
  if(!ready||pointers.size>=2||e.button===1)return;
  stage.setPointerCapture(e.pointerId);
  stage.classList.add('moving');
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,downX:e.clientX,downY:e.clientY,tick:e.timeStamp,single:pointers.size===0});
  if(pointers.size>1){for(const item of pointers.values())item.single=false;tap=null}
 });
 stage.addEventListener('pointermove',e=>{
  const a=pointers.get(e.pointerId);
  if(!a||!ready)return;
  const m=metric();a.x=e.clientX;a.y=e.clientY;
  const n=metric(),x=n.x-m.x,y=n.y-m.y;
  if(m.d>1&&n.d>1)magnify(n.d/m.d,...center(m.x,m.y));
  if(pointers.size>1||(e.buttons&2)||e.shiftKey)shift(x,y);
  else{
   cfg.yaw=angleNorm(cfg.yaw-310*x/Math.max(cells.w,340));
   cfg.pitch=clamp(cfg.pitch+90*y/Math.max(cells.h,225),-34,64);
  }
  redraw();
 });
 function remove(e){
  pointers.delete(e.pointerId);
  if(!pointers.size)stage.classList.remove('moving');
 }
 stage.addEventListener('pointerup',e=>{
  const item=pointers.get(e.pointerId);remove(e);
  if(!item?.single||e.button!==0||Math.hypot(item.downX-e.clientX,item.downY-e.clientY)>6||e.timeStamp-item.tick>385){tap=null;return}
  if(tap&&e.timeStamp-tap.time<390&&Math.hypot(tap.x-e.clientX,tap.y-e.clientY)<22){
   tap=null;framing(!cfg.face,false);redraw();
  }else tap={x:e.clientX,y:e.clientY,time:e.timeStamp};
 });
 for(const evt of ['pointercancel','lostpointercapture'])stage.addEventListener(evt,remove);
 stage.addEventListener('contextmenu',e=>e.preventDefault());
 stage.addEventListener('wheel',e=>{
  if(!ready)return;
  e.preventDefault();
  const step=e.deltaMode===1?16:e.deltaMode===2?cells.h:1;
  magnify(Math.exp(clamp(-e.deltaY*step*.0016,-.62,.62)),...center(e.clientX,e.clientY));redraw();
 },{passive:false});
}
let localExpand=false;
function expansion(){
 const expanded=!!document.fullscreenElement||localExpand;
 document.body.classList.toggle('expanded',localExpand);
 press($('expand'),expanded);icon($('expand'),expanded?'dar':'genis');
 $('expand').title=expanded?'Tam ekrandan çık (B)':'Tam ekran (B)';
 $('expand').setAttribute('aria-label',$('expand').title);
 if(localExpand)window.scrollTo(0,0);
 requestAnimationFrame(resize);
}
async function toggleExpand(){
 try{
  if(localExpand)localExpand=false;
  else if(document.fullscreenElement)await document.exitFullscreen();
  else if(document.fullscreenEnabled)await document.documentElement.requestFullscreen();
  else localExpand=true;
 }catch{localExpand=!localExpand}
 expansion();
}
function listen(){
 const bind=(id,fn)=>$(id).addEventListener('click',()=>{if(ready){fn();redraw()}});
 FACE.forEach(b=>b.onclick=()=>{if(ready){framing(+b.dataset.face,false);redraw()}});
 ANGLES.forEach(b=>b.onclick=()=>{if(ready){setAngle(Number(b.dataset.angle));redraw()}});
 CLIPS.forEach(b=>b.onclick=()=>{if(ready){selectClip(b.dataset.clip);redraw()}});
 bind('far',()=>magnify(1/1.2));bind('near',()=>magnify(1.2));
 bind('scale',()=>{cfg.zoom=1;cfg.dx=0;cfg.dy=0});
 bind('reset',()=>framing(cfg.face));bind('bones',()=>cfg.bones=!cfg.bones);
 bind('play',()=>play(!cfg.playing));
 bind('rewind',()=>{cfg.phase=0;lastTick=0});
 $('prev').onclick=()=>moveFrame(-1);$('next').onclick=()=>moveFrame(1);
 $('rate').onchange=()=>{cfg.rate=Number($('rate').value);lastTick=0};
 $('time').addEventListener('pointerdown',()=>play(false));
 $('time').oninput=e=>{if(ready){play(false);cfg.phase=Number(e.target.value);draw()}};
 $('time').onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();moveFrame(e.key==='ArrowLeft'?-1:1)}
 };
 $('expand').onclick=toggleExpand;
 document.addEventListener('fullscreenchange',expansion);
 let resume=false;
 $('help').onclick=()=>{
  resume=cfg.playing;play(false);$('sheet').showModal();
 };
 $('sheet').addEventListener('close',()=>{if(resume)play(true)});
 $('sheet').addEventListener('click',e=>{
  if(e.target!==$('sheet'))return;
  const r=e.target.getBoundingClientRect();
  if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)e.target.close();
 });
 $('close').onclick=()=>$('sheet').close();
 $('again').onclick=()=>location.reload();
 document.addEventListener('keydown',e=>{
  if(!ready||$('sheet').open||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||e.target.tagName==='SELECT')return;
  if(e.code==='Escape'&&localExpand){localExpand=false;expansion();return}
  if(e.code==='Space'){
   if(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return;
   e.preventDefault();play(!cfg.playing);return;
  }
  if(/^Digit[1-4]$/.test(e.code))selectClip(clipNames[Number(e.code[5])-1]);
  else if(e.key==='+'||e.key==='=')magnify(1.16);
  else if(e.key==='-')magnify(1/1.16);
  else if(e.code==='KeyR')framing(cfg.face);
  else if(e.code==='KeyY')framing(!cfg.face,false);
  else if(e.code==='KeyB')toggleExpand();
  else if(e.code==='KeyI'||e.key==='İ'||e.key==='ı')cfg.bones=!cfg.bones;
  else if(e.code.startsWith('Arrow')&&e.target.tagName!=='INPUT'){
   const dx=Number(e.code==='ArrowRight')-Number(e.code==='ArrowLeft');
   const dy=Number(e.code==='ArrowUp')-Number(e.code==='ArrowDown');
   if(e.shiftKey)shift(dx*14,-dy*14);
   else{cfg.yaw=angleNorm(cfg.yaw+dx*10);cfg.pitch=clamp(cfg.pitch+dy*5,-34,64)}
  }else return;
  e.preventDefault();redraw();
 });
 cameraInput();
 document.addEventListener('visibilitychange',()=>{lastTick=0;if(!document.hidden)wake()});
 const observer=new ResizeObserver(resize);
 observer.observe(stage);
 window.addEventListener('resize',resize);
}
function state(){
 return {...cfg,duration,renderer:gl?'webgl':'cpu',
  models:active.map(a=>({
   title:a.meta.title,...a.info,size:a.meta.size,sha:a.meta.sha,
   eye:a.eye.toArray().map(nfmt),world:a.target.toArray().map(nfmt),
   actions:Object.fromEntries(Object.entries(a.clips).map(([k,c])=>[k,nfmt(c.duration)])),
   time:nfmt(a.lastTime||0),camera:[nfmt(a.camera.right*2),nfmt(a.camera.top*2)]
  }))
 };
}
function pose(opts={}){
 if(!ready)throw Error('Dosyalar henüz hazır değil.');
 play(false);
 if(opts.clip!=null)selectClip(opts.clip);
 if(opts.face!=null)framing(opts.face,false);
 if(opts.yaw!=null)setAngle(Number(opts.yaw));
 if(opts.pitch!=null)cfg.pitch=clamp(Number(opts.pitch),-34,64);
 if(opts.zoom!=null)cfg.zoom=clamp(Number(opts.zoom),.52,4.5);
 if(opts.dx!=null)cfg.dx=clamp(Number(opts.dx),-.91,.91);
 if(opts.dy!=null)cfg.dy=clamp(Number(opts.dy),-.98,.98);
 if(opts.bones!=null)cfg.bones=Boolean(opts.bones);
 if(opts.phase!=null)cfg.phase=clamp(Number(opts.phase),0,1);
 if(opts.rate!=null&&Array.from($('rate').options).some(o=>Number(o.value)===Number(opts.rate)))cfg.rate=Number(opts.rate);
 redraw();
 if(opts.playing)play(true);
 return state();
}
window.ayse={get ready(){return ready},pose,state};
async function run(){
 listen();
 progress(2,'İki model hazırlanıyor…');
 await raf();
 initRender();
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 for(const [i,meta] of modelInfo.entries()){
  const begin=3+i*44;
  progress(begin,meta.title+' okunuyor…');await raf();
  const raw=await readEmbedded(meta,begin,begin+42);
  const blob=new Blob([raw],{type:'model/gltf-binary'});
  progress(begin+31,meta.title+' için dokular açılıyor…');await raf();
  const file=await loader.parseAsync(raw.buffer,'');
  active.push(new Actor(meta,i,file));offer(meta,blob,i);
 }
 populateInfo();
 selectClip(initial.clip);framing(initial.face);
 progress(94,'İki model hizalanıyor…');await raf();
 resize();
 loaded=true;
 reflect();draw();
 await raf();
 if(lost)return;
 $('loading').hidden=true;$('play').disabled=false;ready=true;
 document.body.dataset.ready='yes';
 if($('sheet').open)return;
 const slow=matchMedia('(prefers-reduced-motion: reduce)').matches;
 play(urlOpts.has('play')?urlOpts.get('play')==='1':!slow);
}
run().catch(fail);
