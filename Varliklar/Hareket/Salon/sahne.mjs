import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {MotionRenderer} from './yazilim.mjs';
import {CameraRig} from './kamera.mjs';
import {Overlays} from './cizgi.mjs';
import {portrait} from './yuz.mjs';

const Y = new T.Vector3(0,1,0);

function setupGL(scene,canvas,gl) {
 const renderer = new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
 renderer.setClearColor(0,0);
 renderer.outputColorSpace = T.SRGBColorSpace;
 renderer.toneMapping = T.NeutralToneMapping;
 renderer.shadowMap.enabled = true;
 renderer.shadowMap.type = T.PCFSoftShadowMap;
 const gen = new T.PMREMGenerator(renderer), room = new RoomEnvironment();
 scene.environment = gen.fromScene(room,.035).texture;
 scene.environmentIntensity = .36;
 gen.dispose();room.dispose();
 const floor = new T.Mesh(new T.PlaneGeometry(18,18),
  new T.ShadowMaterial({opacity:.165,color:0x624932,depthWrite:false}));
 floor.rotation.x = -Math.PI/2;
 floor.position.y = -.002;
 floor.receiveShadow = true;
 scene.add(floor);
 return renderer;
}

export class Stage {
 constructor({view,floor,joints},invalidate) {
  this.view = view;
  this.rig = new CameraRig(view,invalidate);
  this.overlay = new Overlays(floor,joints);
  this.scene = new T.Scene();
  const gl = view.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'});
  this.cpu = !gl;
  if (gl) {
   this.renderer = setupGL(this.scene,view,gl);
   document.body.dataset.renderer='webgl';
  } else {
   this.renderer = new MotionRenderer(view);
   this.scene.background = new T.Color(0xffffff);
  }
  const key = this.key = new T.DirectionalLight(0xfff0d5,1.95);
  const rim = this.rim = new T.DirectionalLight(0xeff5ff,1.16);
  const hemi = this.hemi = new T.HemisphereLight(0xfffcf4,0xf2d4bc,this.cpu ? 2.04 : 1.32);
  key.castShadow = !this.cpu;
  key.shadow.mapSize.set(1024,1024);
  key.shadow.normalBias=.003;
  key.shadow.bias=-.00035;
  Object.assign(key.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:.1,far:15});
  key.shadow.camera.updateProjectionMatrix();
  this.scene.add(key,key.target,rim,rim.target,hemi);
 }
 resize() {
  const w=Math.max(this.view.clientWidth,1), h=Math.max(this.view.clientHeight,1);
  const desired = Math.max(window.devicePixelRatio||1, this.cpu ? 1.4 : 1);
  const ratio = Math.min(desired,2, Math.sqrt((this.cpu ? 900000 : 2300000)/(w*h)));
  this.renderer.setPixelRatio(ratio);
  this.renderer.setSize(w,h,false);
  this.overlay.resize(w,h);
  this.rig.resize(w,h);
 }
 mount(root,height) {
  this.root = root;
  this.height = Number(height);
  root.updateMatrixWorld(true);
  if (!(this.height>.1 && this.height<5)) {
   this.height = new T.Box3().setFromObject(root,true).getSize(new T.Vector3()).y;
  }
  const bones = new Set();
  let triangles=0,colorSize=0;
  root.traverse(o => {
   if (!o.isMesh) return;
   triangles += (o.geometry.index?.count || o.geometry.attributes.position.count)/3;
   for (const material of [o.material].flat()) {
    const image=material?.map?.image;
    if (image?.width && image.width===image.height) colorSize=Math.max(colorSize,image.width);
   }
   if (o.isSkinnedMesh) for (const joint of o.skeleton.bones) bones.add(joint);
  });
  this.overlay.bind(bones);
  this.rig.portrait = portrait(root,bones,this.height);
  this.mixer = new T.AnimationMixer(root);
  if (this.cpu) this.renderer.attach(root,this.scene);
  else this.scene.add(root);
  return {bones:bones.size,triangles,colorSize};
 }
 clip(clip) {
  this.mixer.stopAllAction();
  this.action = this.mixer.clipAction(clip).reset();
  this.action.setLoop(T.LoopOnce,1);
  this.action.clampWhenFinished = true;
  this.action.play();
  this.action.paused = true;
  this.lastTime = null;
 }
 draw(time,bones) {
  if (!this.action) return;
  // Tek saat kaynağı kullan. Çizelge sürüklenip geri alındığında ve
  // son örneğe gelindiğinde poz, döngü ve hızdan bağımsız olmalı.
  const changed = time!==this.lastTime;
  if (changed) {
   this.action.time = time;
   this.action.enabled = true;
   this.mixer.update(0);
   this.root.updateMatrixWorld(true);
   this.lastTime = time;
  }
  const {rig,key,rim,height} = this;
  rig.place(height);
  // Yakın planda yüzeyin parlak bölgelerinin göz ve ten ayrıntılarını
  // örtmemesi için doğrudan ışığı azaltıp gökyüzü katkısını artır.
  if (!this.cpu) {
   this.scene.environmentIntensity = rig.closeUp ? .22 : .36;
   this.hemi.intensity = rig.closeUp ? 1.83 : 1.32;
   key.intensity = rig.closeUp ? 1.22 : 1.95;
   rim.intensity = rig.closeUp ? .76 : 1.16;
  }
  key.position.set(-2.7,4.6,3.2).applyAxisAngle(Y,rig.yaw);
  rim.position.set(3.3,1.9,-2.8).applyAxisAngle(Y,rig.yaw);
  key.target.position.y=rim.target.position.y=height*.48;
  this.overlay.base(rig,height);
  this.renderer.render(this.scene,rig.camera,changed);
  if (bones) this.overlay.skeleton(rig);
 }
 detach() {
  if (!this.root) return;
  this.mixer?.stopAllAction();
  this.mixer?.uncacheRoot(this.root);
  this.overlay.clear();
  if (this.cpu) {
   this.renderer.detach();
   this.renderer.ctx.clearRect(0,0,this.view.width,this.view.height);
  } else {
   this.renderer.clear();
   this.renderer.renderLists.dispose();
  }
  this.root.removeFromParent();
  this.mixer=this.action=this.root=this.rig.portrait=null;
 }
}
