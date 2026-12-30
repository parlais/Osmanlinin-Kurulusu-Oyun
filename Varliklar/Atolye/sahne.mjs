import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {lights,timeLights,populate,disposeWorld} from './dunya.mjs';
import {Depot,stats} from './depo.mjs';
import {download,exportGlb,checkGlb} from './aktar.mjs';
import {assemble,disposeAtlas} from '../Tarih/harita.mjs';
import {SoftwareRenderer} from './yazilim.mjs';
import {clearAngle} from './kadraj.mjs';

const up=new T.Vector3(0,1,0),vec=(...a)=>new T.Vector3(...a);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const polar=(az,alt,r)=>vec(Math.sin(az)*Math.cos(alt),Math.sin(alt),Math.cos(az)*Math.cos(alt)).multiplyScalar(r);
const studioBase=0xece0c7;
export class Stage{
 constructor({canvas,resolve,onPick,dimensions,status,onDraw}){
  this.dom=canvas;
  this.drawn=onDraw;
  this.depot=new Depot(resolve);
  this.select=onPick;
  this.dimensions=dimensions;
  this.status=status;
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
  const ext=gl?.getExtension('WEBGL_debug_renderer_info');
  const software=!gl||ext&&/llvmpipe|swiftshader/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
  const renderer=this.renderer=gl?new T.WebGLRenderer({canvas,context:gl,antialias:true,preserveDrawingBuffer:true}):new SoftwareRenderer(canvas);
  this.compact=!!software||innerWidth<=720;
  this.smallGPU=!!software;
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  this.camera=new T.OrthographicCamera(-48,48,36,-36,.05,730);
  this.scene=new T.Scene();
  this.scene.background=new T.Color(0xd6e0d6);
  const controls=this.controls=new OrbitControls(this.camera,canvas);
  controls.mouseButtons={LEFT:T.MOUSE.ROTATE,MIDDLE:T.MOUSE.DOLLY,RIGHT:T.MOUSE.PAN};
  controls.enableDamping=false;controls.screenSpacePanning=false;controls.panSpeed=.821;controls.rotateSpeed=.667;
  controls.addEventListener('change',()=>{this.autoFramed=this.autoFace=false;this.queue()});
  this.raycaster=new T.Raycaster();
  this.pending=false;
  this.seq=0;
  this.selection=null;
  this.installPointer();
  this.resize=new ResizeObserver(()=>this.dimensionsChanged());
  this.resize.observe(canvas)
 }
 dimensionsChanged(){
  if(!this.dom.clientWidth||!this.dom.clientHeight)return;
  const w=this.dom.clientWidth,h=this.dom.clientHeight;
  const cap=this.smallGPU?1.2e6:this.compact?1.88e6:4.4e6;
  this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,2,Math.sqrt(cap/(w*h))));
  this.renderer.setSize(w,h,false);
  this.aspect=w/h;
  this.fit();
  // Aynı hedefi incelerken ekran dönebilir. Elle döndürülen, yakınlaştırılan
  // ya da sürüklenen kamerayı koru. Yalnız otomatik kadrajı yeniden sığdır.
  if(this.autoFramed&&this.selection)this.focus(this.selection,true);
  if(this.autoFace&&this.motion?.portrait)this.motion.frameRequested=true;
  this.queue()
 }
 fit(){
  if(!this.fitWidth||!this.aspect)return;
  const ratio=this.aspect,small=this.dom.clientWidth<=650;
  const clean=this.dom.hasAttribute('data-clean');
  const panel=!clean&&this.dom.clientWidth>830&&this.dom.hasAttribute('data-panel');
  const reserve=panel?316:!clean&&small&&this.atlas?.city.regional?42:0;
  const gap=this.atlas?reserve/this.dom.clientWidth:0;
  const half=(this.model||this.atlas?Math.max(this.fitHeight,this.fitWidth/ratio/(1-gap)):Math.min(this.fitWidth/ratio,100))/2;
  const h=this.model?half:Math.max(this.fitHeight*.5,half);
  const width=h*ratio;
  // Ortografik kamerada görüş merkezinin kayması yakınlaştırma ile
  // büyümemeli. Sağ panel ve üst araçların payı ekranda sabit kalır.
  const zoom=this.camera.zoom;
  const shift=(this.model&&panel?Math.min(.24,248/this.dom.clientWidth):gap)/zoom;
  const vertical=clean?0:(this.atlas?(small?.13:.062):small&&this.model?-.093:.012)/zoom;
  this.lastFit=zoom;
  Object.assign(this.camera,{left:-width*(1-shift),right:width*(1+shift),bottom:-h*(1-vertical),top:h*(1+vertical)});
  this.camera.updateProjectionMatrix()
 }
 setupView(local=false){
  this.autoFace=false;
  if(this.motion)this.motion.portrait=this.motion.frameRequested=false;
  const cam=this.camera,ctl=this.controls;
  const mobile=this.dom.clientWidth<=650;
  if(this.atlas){
   const {w,h,cx,cz,miniature}=this.atlas;
   this.fitWidth=w*(mobile?1.13:1.18);this.fitHeight=h*1.23;
   this.distance=195;
   ctl.minPolarAngle=.0001;ctl.maxPolarAngle=1.06;
   ctl.minZoom=.712;ctl.maxZoom=miniature?1800:this.atlas.symbols?75:205;ctl.enablePan=true;
   const frame=local&&this.atlas.firstView;
   const [x,z]=frame?frame.target:[cx,cz];
   ctl.target.set(x,miniature?this.atlas.floor(x,z):0,z);
   cam.position.copy(ctl.target).add(polar(miniature?.412:0,miniature?.835:1.08,this.distance));
   cam.zoom=frame?Math.max(1,Math.min(w/frame.width,h/frame.height,ctl.maxZoom)):1;
   cam.near=.01;cam.far=700;
   this.fit();ctl.update();this.queue();return
  }
  const subject=this.model;
  this.fitWidth=subject?this.unit*1.84:mobile?58:78;
  this.fitHeight=subject?this.unit*1.49:mobile?78:57;
  ctl.target.copy(subject?this.center:vec(0,1,0));
  this.distance=subject?Math.max(.98,this.unit*3):201;
  ctl.minPolarAngle=subject?.056:.224;
  ctl.maxPolarAngle=subject?Math.PI*.512:Math.PI*.389;
  ctl.minZoom=subject?.621:.76;
  ctl.maxZoom=subject?7.6:38;
  ctl.enablePan=true;
  // Kilim, harita ve defter açıldığında desen ve sayfalar görünsün.
  const flat=subject&&this.metrics.height<Math.max(this.metrics.width,this.metrics.depth)*.28;
  const a=subject?(flat?.195:this.metrics.depth>this.metrics.width*1.32?1.03:.553):(this.key==='izmit'||this.key==='halic'?.354:.507);
  const alt=subject?(flat?1.048:this.metrics.width<1.04&&this.metrics.height>1.28?.166:.402):.697;
  cam.position.copy(ctl.target).add(polar(a,alt,this.distance));cam.zoom=1;
  cam.near=subject?.001:.1;
  cam.far=subject?this.distance+this.unit*44:690;
  this.fit();ctl.update();
  this.queue()
 }
 queue(poseOnly=false){
  if(!poseOnly)this.viewDirty=true;
  if(this.pending)return;
  this.pending=true;
  requestAnimationFrame(()=>{
   this.pending=false;
   if(this.disposed||!this.root)return;
   if(this.camera.zoom!==this.lastFit)this.fit();
   const target=this.controls.target;
   if(!this.model){
    const x=clamp(target.x,-55,55),z=clamp(target.z,-52,52);
    this.camera.position.x+=x-target.x;this.camera.position.z+=z-target.z;
    target.x=x;target.z=z;
   }
   if(this.atlas?.miniature)this.localShadows();
   const notify=this.viewDirty;
   this.viewDirty=false;
   const draw=moving=>this.renderer.render(this.scene,this.camera,moving,!notify);
   if(this.motion)this.motion.render(draw,!notify);else draw();
   if(notify&&this.drawn)this.drawn(this);
  })
 }
 localShadows(){
  // Maket 1:1 tutulduğu için tüm kente ayrılan tek bir gölge
  // pikseli yakın planda bir konuttan büyük olabilir.
  const sun=this.sun,c=this.camera,aim=this.controls.target;
  const half=Math.max(c.right-c.left,c.top-c.bottom)*.86/c.zoom;
  const edge=clamp(2**Math.ceil(Math.log2(half)),.03125,72);
  const s=sun.shadow.camera;
  if(s.right===edge&&sun.target.position.distanceTo(aim)<edge*.19)return;
  const ray=sun.position.clone().sub(sun.target.position),dist=ray.length();
  sun.position.copy(aim).add(ray);
  sun.target.position.copy(aim);
  sun.target.updateMatrixWorld();
  const reach=Math.max(edge*2,18*this.atlas.scale);
  Object.assign(s,{left:-edge,right:edge,top:edge,bottom:-edge,near:Math.max(.1,dist-reach),far:dist+reach});
  s.updateProjectionMatrix();
  sun.shadow.normalBias=Math.min(.23*this.atlas.scale,edge*.00136);
  this.renderer.shadowMap.needsUpdate=true
 }
 cameraTo(pos,zoom){
  const ctl=this.controls;
  this.camera.position.add(pos.clone().sub(ctl.target));ctl.target.copy(pos);
  this.camera.zoom=clamp(zoom,ctl.minZoom,ctl.maxZoom);this.fit();
  // Yakında yüzler ve masa kenarları daha alçak bir açıdan okunur.
  if(!this.atlas&&!this.model)ctl.maxPolarAngle=Math.PI*(this.camera.zoom>=8?.451:.389);
  ctl.update();this.queue()
 }
 zoom(by){this.cameraTo(this.controls.target.clone(),this.camera.zoom*by)}
 frameFace({point,yaw}){
  const cam=this.camera,h=this.metrics.height;
  // Gözlerin ortası ve yüzün baktığı yön her başlıkta farklı olabilir.
  // Otomatik iskelet bazen gözleri başlığın en üstüne yerleştirebilir.
  if(point.y>h*.95)point.y=h*.9;
  const zoom=Math.min((cam.top-cam.bottom)/(.29*h),(cam.right-cam.left)/(.23*h));
  cam.position.copy(this.controls.target).add(polar(clamp(yaw,-.6,.6)+.085,.024,this.distance));
  point.y-=h*.024;
  this.cameraTo(point,zoom);
  this.autoFace=true
 }
 orbit(rad){
  const cam=this.camera,c=this.controls.target;
  cam.position.sub(c).applyAxisAngle(up,rad).add(c);this.controls.update();this.queue()
 }
 flat(){
  const cam=this.camera,c=this.controls.target;
  const alt=this.atlas?(this.controls.getPolarAngle()>.04?Math.PI*.49995:this.atlas.miniature?.835:1.08):this.controls.getPolarAngle()>.53?1.292:this.model?.26:.644;
  cam.position.copy(c).add(polar(this.atlas?0:this.controls.getAzimuthalAngle(),alt,this.distance));this.controls.update();this.queue()
 }
 north(){
  const cam=this.camera,c=this.controls.target;
  cam.position.copy(c).add(polar(0,Math.PI/2-this.controls.getPolarAngle(),this.distance));
  this.controls.update();this.queue()
 }
 labelPoint(entry){
  const cam=this.camera,ctl=this.controls;
  const out=vec(entry.x,entry.top+.13,entry.z).project(cam);
  if(!entry.frame||entry.layer==='mekan')return out;
  // Bir masa veya seki seçildiğinde etiket üstündeki kitabı da aşsın.
  const polar=ctl.getPolarAngle(),az=ctl.getAzimuthalAngle();
  for(const p of this.world.placements){
   if(p!==entry&&p.support!==entry.id)continue;
   const a=az-p.yaw;
   const d=(p.frame.width*Math.abs(Math.sin(a))+p.frame.depth*Math.abs(Math.cos(a)))*p.scale*.5;
   const top=vec(p.x,p.top,p.z).project(cam).y;
   out.y=Math.max(out.y,top+d*Math.cos(polar)*2*cam.zoom/(cam.top-cam.bottom))
  }
  return out
 }
 focus(entry,zoomIn=true){
  this.autoFramed=false;
  this.selection=entry;
  if(!entry){if(this.marker)this.marker.visible=false;this.queue();return}
  const {x,z,scale,asset}=entry,dim=this.dimensions[asset]||[1,1];
  const top=entry.plot?.underground?entry.base:entry.top;
  const ground=entry.plot?.underground?entry.base:entry.y||0;
  const size=entry.symbolSize||Math.max(...dim)*scale;
  const relief=this.atlas?.miniature,px=relief?entry.plot.x:x,pz=relief?entry.plot.z:z;
  this.marker.position.set(px,ground+(relief?.16*this.atlas.scale:.091),pz);
  this.marker.visible=!this.dom.hasAttribute('data-clean')&&!entry.plot?.anchored;
  if(relief&&entry.detail&&zoomIn){
   const m=entry.detail,delta=m.top-m.y;
   const panel=this.dom.clientWidth>830&&this.dom.hasAttribute('data-panel')&&!this.dom.hasAttribute('data-clean');
   const width=(this.camera.right-this.camera.left)*(panel?1-316/this.dom.clientWidth:1);
   const height=this.camera.top-this.camera.bottom;
   const zoom=Math.min(width/Math.max(m.size*1.48,delta*1.26),height/Math.max(m.size*1.17,delta*1.92));
   this.camera.position.copy(this.controls.target).add(polar(m.az,m.alt,this.distance));
   this.cameraTo(vec(m.x,m.y+.45*delta,m.z),zoom);
   return
  }
  this.marker.scale.setScalar(relief?size*.72:Math.max(entry.dot?.14:.389,size*.694));
  if(relief&&!entry.plot.anchored){
   // Yatay halkanın her köşesini, eğimli zeminin kendi yüksekliğine oturt.
   const v=this.marker.geometry.attributes.position,r=this.marker.scale.x;
   for(let i=0;i<v.count;i++){
    const y=this.atlas.floor(px+v.getX(i)*r,pz-v.getY(i)*r);
    v.setZ(i,(y+this.atlas.scale*.26-this.marker.position.y)/r)
   }
   v.needsUpdate=true;
   this.marker.geometry.computeBoundingSphere()
  }
  if(zoomIn){
   const width=(this.camera.right-this.camera.left),height=(this.camera.top-this.camera.bottom);
   if(!this.atlas&&entry.frame&&this.world?.placements&&entry.layer!=='mekan'){
    const a=clearAngle(entry,this.world.placements,this.world.terrain);
    this.camera.position.copy(this.controls.target).add(polar(a.az,a.alt,this.distance));
    const short=this.dom.clientHeight<385,small=this.dom.clientWidth<=650;
    const zoom=Math.min(width/Math.max(1.85,a.width)*(small?.69:.79),
      height/Math.max(1.65,a.height)*(short?.47:small?.51:.625));
    this.cameraTo(vec(a.x,a.y,a.z),zoom);
    this.autoFramed=true;
    return
   }
   const distance=Math.max(size*(relief?2.3:this.atlas?2.93:1.81),(top-ground)*1.98,relief?this.atlas.scale*38:entry.dot?.69:3.15);
   const y=relief?ground+(top-ground)*.45:(top+ground)*.45;
   const gap=this.dom.clientWidth>830&&this.dom.hasAttribute('data-panel')&&!this.dom.hasAttribute('data-clean')?316/this.dom.clientWidth:0;
   let zoom=Math.min(width*(relief?1-gap:1),height)/distance;
   if(relief&&entry.plot.front){
    const [az,alt]=entry.plot.front;
    this.camera.position.copy(this.controls.target).add(polar(az,alt,this.distance));
    zoom=Math.min(width*(1-gap),height)/Math.max(size*1.81,(top-ground)*2.11,12*this.atlas.scale)
   }
   if(relief&&entry.plot.look){
    const [az,alt]=entry.plot.look;
    this.camera.position.copy(this.controls.target).add(polar(az,alt,this.distance));
    const points=entry.plot.edge.map(([a,b,c])=>[
     Math.abs((a-px)*Math.cos(az)-(c-pz)*Math.sin(az)),
     Math.abs((b-y)*Math.cos(alt)-((a-px)*Math.sin(az)+(c-pz)*Math.cos(az))*Math.sin(alt))
    ]);
    const w=Math.max(...points.map(t=>t[0])),h=Math.max(...points.map(t=>t[1]));
    zoom=Math.min(width*(1-gap)/(2.74*w),height/(3.58*h))
   }
   if(relief&&entry.wide){
    const scope=Math.max(155*this.atlas.scale,size*2.65+78*this.atlas.scale);
    zoom=Math.min(zoom,Math.min(width*(1-gap),height)/scope);
    this.camera.position.copy(this.controls.target).add(polar(entry.plot.yaw+.51,.85,this.distance))
   }
   this.cameraTo(vec(px,y,pz),zoom)
  }
  this.queue()
 }
 clearView(){
  this.motion?.clear();
  this.autoFramed=false;
  this.selection=null;
  this.root=null;
  if(this.atlas)disposeAtlas(this.world);
  else if(this.world)disposeWorld(this.world);
  this.atlas=null;
  if(this.marker){this.marker.geometry.dispose();this.marker.material.dispose()}
  if(this.floor){this.floor.geometry.dispose();this.floor.material.dispose()}
  this.scene.traverse(o=>{if(o.shadow)o.shadow.dispose()});
  this.scene.clear();this.world=this.floor=this.marker=this.sun=this.rig=null;
  this.scene.fog=null;
  this.renderer.renderLists.dispose()
 }
 async settlement(key,definition,{time,level,requested,studio=false,districts=true}={}){
  const seq=++this.seq,items=definition.placements;
  this.status('Doku ve modeller yükleniyor');
  await this.depot.prepare([...new Set(items.map(p=>p.asset))],{land:true,studio});
  if(seq!==this.seq)return false;
  this.status('Mahalleler yerleştiriliyor');
  await new Promise(resolve=>requestAnimationFrame(resolve));
  if(seq!==this.seq)return false;
  const tone=time||definition.lighting.time;
  const world=await populate({depot:this.depot,items,dimensions:this.dimensions,scene:definition,key,time:tone,compact:this.compact,level,requested,districts});
  if(seq!==this.seq){disposeWorld(world);return false}
  this.clearView();
  this.world=world;this.root=world.group;
  this.key=key;this.model=false;
  this.scene.add(world.group);
  this.definition=definition;
  this.changeLight(tone);
  this.addMarker(0xffdc78);
  this.dimensionsChanged();this.setupView();
  return true
 }
 addMarker(color){
  const relief=this.atlas?.miniature;
  this.marker=new T.Mesh(new T.RingGeometry(relief?.986:.946,1.01,relief?192:64),new T.MeshBasicMaterial({color,side:T.DoubleSide,depthWrite:false,transparent:!!relief,opacity:relief?.64:1}));
  this.marker.rotation.x=-Math.PI/2;this.marker.visible=false;this.scene.add(this.marker)
 }
 async historical(city,year,options){
  const seq=++this.seq;
  this.status('Dönem haritası yerleştiriliyor');
  const world=await assemble(this.depot,city,year,options);
  if(seq!==this.seq){disposeAtlas(world);return false}
  this.clearView();
  this.world=world;this.root=world.group;this.atlas=world.map;
  this.key=city.id;this.model=false;
  this.scene.add(world.group);
  this.definition={lighting:{},lights:[]};
  this.changeLight('day');this.scene.fog=null;
  this.sun.intensity=this.atlas.miniature?2.16:1.91;
  if(this.atlas.miniature){
   this.sun.shadow.normalBias=Math.min(.022,.34*this.atlas.scale);
   this.sun.shadow.bias=-.000064
  }
  this.scene.background=new T.Color(this.atlas.miniature?0xdce5de:0xe6caa2);
  this.addMarker(0x903b1c);
  this.dimensionsChanged();this.setupView(true);
  return true
 }
 changeLight(time){
  if(this.model)return;
  this.tone=time;
  if(this.rig){
   this.rig.traverse(o=>{if(o.shadow)o.shadow.dispose()});
   this.rig.removeFromParent()
  }
  this.rig=new T.Scene();
  const {sun,color}=lights(this.rig,time,this.definition.lighting,this.compact);
  this.scene.background=color;
  this.scene.fog=new T.Fog(color,211,time==='night'?295:319);
  this.sun=sun;
  timeLights(this.rig,this.definition.lights,time,this.compact);
  this.scene.add(this.rig);
  this.renderer.shadowMap.needsUpdate=true;this.queue()
 }
 async object(id,level=1,studio=false){
  const seq=++this.seq;
  this.status('Model yükleniyor');
  await this.depot.prepare([id],{studio});
  if(seq!==this.seq)return false;
  const o=this.depot.get(id,level,studio);
  this.clearView();
  this.key=id;this.model=true;
  this.root=o.clone(true);
  this.metrics=stats(this.root);
  const {width,depth,height,center}=this.metrics;
  this.center=vec(...center);this.unit=Math.max(width,depth,height);
  const floor=new T.PlaneGeometry(this.unit*15,this.unit*15);
  this.floor=new T.Mesh(floor,new T.ShadowMaterial({opacity:.241,color:0x30230e}));
  this.floor.position.y=-.001;this.floor.rotation.x=-Math.PI/2;
  this.floor.receiveShadow=true;
  this.scene.background=new T.Color(studioBase);
  this.scene.add(this.root,this.floor);
  this.scene.add(new T.HemisphereLight(0xfffbf2,0xe4d4ba,1.81));
  this.sun=new T.DirectionalLight(0xffebc7,2.37);
  this.sun.position.set(-3.337,5,2.069).multiplyScalar(this.unit);
  this.sun.castShadow=true;
  const side=this.compact?1024:2048;
  this.sun.shadow.mapSize.set(side,side);
  this.sun.shadow.normalBias=.0018*this.unit;
  this.sun.shadow.bias=-.00014;
  const d=this.unit*1.39;
  Object.assign(this.sun.shadow.camera,{left:-d,right:d,top:d,bottom:-d,near:.005,far:d*9});
  this.sun.shadow.camera.updateProjectionMatrix();
  const rim=new T.DirectionalLight(0xfff5e6,.776);
  rim.position.set(2,2,-3);this.scene.add(rim,this.sun);
  this.renderer.shadowMap.needsUpdate=true;this.dimensionsChanged();this.setupView();
  return true
 }
 installPointer(){
  const el=this.dom;
  let start=null;
  el.addEventListener('pointerdown',e=>{
   start=e.isPrimary&&e.button===0?[e.clientX,e.clientY]:null
  });
  el.addEventListener('pointerup',e=>{
   if(!start||!this.world||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return;
   const rect=el.getBoundingClientRect();
   const x=(e.clientX-rect.left)/rect.width*2-1,y=1-(e.clientY-rect.top)/rect.height*2;
   this.raycaster.setFromCamera(new T.Vector2(x,y),this.camera);
   const hit=this.raycaster.intersectObjects(this.world.lot.children,!!this.atlas).find(r=>
    this.world.picking.has(r.object)&&(this.atlas||!this.motion?.replaced(this.world.picking.get(r.object)[r.instanceId])));
   let p=hit?(this.atlas?this.world.picking.get(hit.object):this.world.picking.get(hit.object)[hit.instanceId]):null;
   if(!this.atlas)p=this.motion?.pick(this.raycaster,hit?.distance)??p;
   if(!p&&this.atlas?.miniature){
    let closest=16;
    for(const q of this.atlas.places){
     const v=vec(q.x,q.top,q.z).project(this.camera);
     const diff=Math.hypot((v.x-x)*rect.width/2,(v.y-y)*rect.height/2);
     if(diff<closest){p=q;closest=diff}
    }
   }else if(!p&&this.atlas){
    const point=this.raycaster.ray.intersectPlane(new T.Plane(up,-.12),new T.Vector3());
    if(point)p=this.atlas.places.find(e=>Math.hypot(e.x-point.x,e.z-point.z)<Math.max(.35,.6*e.symbolSize))
   }
   this.select(p);
   start=null
  });
  el.addEventListener('keydown',e=>{
   if(e.key==='ArrowLeft')this.orbit(.28);
   else if(e.key==='ArrowRight')this.orbit(-.28);
   else if(['ArrowUp','+','='].includes(e.key))this.zoom(1.321);
   else if(['ArrowDown','-'].includes(e.key))this.zoom(.756);
   else if(e.key==='Home')this.setupView();else return;
   e.preventDefault()
  })
 }
 async save(){
  if(!this.root)return;
  const model=this.model,map=this.atlas;
  const name=map?(map.miniature?'maket-':'harita-')+this.key+'-'+map.year+(map.inset?'-ic':'')+(map.symbols?'':'-izler')+(map.dwellings?'-semt':''):(model?'':'sahne-')+this.key;
  const subject=map?.miniature?this.root.clone(true):this.root;
  if(map?.miniature){
   subject.scale.multiplyScalar(1/map.scale);
   subject.userData.unitMeters=1;
   subject.userData.axes='X east, Y up, Z south';
   subject.updateMatrixWorld(true)
  }
  this.status(model?'GLB hazırlanıyor':'Yerleşim ve çevre tek GLB’de toplanıyor');
  let buffer;
  try{buffer=await exportGlb(subject,model&&(this.key==='horse'||subject.userData.variant==='tripo')?2048:Infinity)}
  finally{if(map?.miniature)subject.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}
  if(model)await checkGlb(subject,buffer);
  const level=subject.userData.level;
  download(buffer,name+(model&&subject.userData.variant==='tripo'?'-tripo':level>1?'-'+level:'')+'.glb');
  return buffer.byteLength
 }
 dispose(){
  ++this.seq;this.disposed=true;
  this.motion?.dispose();this.motion=null;
  this.clearView();this.resize.disconnect();this.controls.dispose();this.renderer.dispose()
 }
}
