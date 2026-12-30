import {OrthographicCamera, Vector3, MathUtils} from 'three';

const {clamp} = MathUtils;
const origin = new Vector3(), right = new Vector3(), up = new Vector3();
const angles = {front:0, side:Math.PI/2, back:Math.PI, reset:.28};
const turn = Math.PI*2;

export class CameraRig {
 constructor(canvas, invalidate) {
  this.camera = new OrthographicCamera(-1,1,1,-1,.01,50);
  this.canvas = canvas;
  this.invalidate = invalidate;
  this.width = this.height = this.size = 1;
  this.pose('reset');
  this.input();
 }
 resize(width,height) {
  this.width = width; this.height = height;
 }
 pose(name) {
  this.pitch = this.closeUp ? .012 : name==='reset' ? .105 : .055;
  this.yaw = this.closeUp && name==='reset' ? 0 : angles[name];
  this.zoom = 1;
  this.dx = this.dy = 0;
 }
 get angle() {
  if (Math.abs(this.pitch-(this.closeUp ? .012 : .055))>.025) return '';
  return Object.keys(angles).find(id => id!=='reset' && Math.cos(angles[id]-this.yaw)>.9995) || '';
 }
 get closeUp() {return this.focus && !!this.portrait}
 get padding() {return this.closeUp && this.width<485 ? Math.min(48,this.height*.175) : 0}
 get frame() {
  if (this.closeUp) {
   return Math.max(this.portrait.vertical / (1-this.padding/this.height),
    this.portrait.horizontal*this.height/this.width)/this.zoom;
  }
  const margin = this.width<440 ? 1.24 : 1.185;
  return Math.max(margin, this.height/this.width*.72)/this.zoom;
 }
 place(modelHeight) {
  const a = this.width/this.height, halfY = this.frame*modelHeight*.5;
  const c = this.camera;
  c.left = -a*halfY; c.right = a*halfY;
  c.top = halfY; c.bottom = -halfY;
  c.updateProjectionMatrix();
  c.position.setFromSphericalCoords(modelHeight*4, Math.PI/2-this.pitch, this.yaw);
  c.lookAt(0,0,0);
  right.set(1,0,0).applyQuaternion(c.quaternion);
  up.set(0,1,0).applyQuaternion(c.quaternion);
  if (this.closeUp) this.portrait.center(origin);
  else origin.set(0,modelHeight*.485,0);
  const bias=this.padding && this.height>=260 ? this.padding-16 : this.padding;
  origin.addScaledVector(right,this.dx*modelHeight)
   .addScaledVector(up,this.dy*modelHeight+bias*halfY/this.height);
  c.position.add(origin);
  c.updateMatrixWorld();
 }
 orbit(yaw,pitch) {
  this.yaw = (this.yaw+yaw)%turn;
  this.pitch = clamp(this.pitch+pitch,-.08,1.18);
  this.invalidate();
 }
 shift(x,y) {
  this.dx = clamp(this.dx+x,-.48,.48);
  this.dy = clamp(this.dy+y,-.51,.51);
  this.invalidate();
 }
 magnify(factor,x=0,y=0) {
  const before = this.frame;
  this.zoom = clamp(this.zoom*factor,.62,4.4);
  const movement = (before-this.frame)/this.height;
  this.shift(x*movement,-y*movement);
 }
 input() {
  const el = this.canvas;
  const points = new Map();
  function gesture() {
   const [a,b] = points.values();
   if (!b) return {...a,dist:0};
   return {x:(a.x+b.x)/2, y:(a.y+b.y)/2, dist:Math.hypot(a.x-b.x,a.y-b.y)};
  }
  el.addEventListener('pointerdown', e => {
   if (points.size===2 || e.button===1) return;
   el.setPointerCapture(e.pointerId);
   points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  });
  el.addEventListener('lostpointercapture', e => points.delete(e.pointerId));
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('pointermove', e => {
   if (!points.has(e.pointerId)) return;
   const p = gesture();
   points.set(e.pointerId,{x:e.clientX,y:e.clientY});
   const q = gesture(), dx=q.x-p.x, dy=q.y-p.y;
   if (p.dist>1 && q.dist>1) {
    const box=el.getBoundingClientRect();
    this.magnify(q.dist/p.dist,p.x-box.left-box.width/2,p.y-box.top-box.height/2);
   }
   if (points.size>1 || e.buttons&2 || e.shiftKey) {
    this.shift(-dx*this.frame/this.height,dy*this.frame/this.height);
   } else {
    this.orbit(-dx*turn/Math.max(this.width,465),dy*2/this.height);
   }
  });
  el.addEventListener('wheel', e => {
   e.preventDefault();
   const step = e.deltaMode===1 ? 15 : e.deltaMode===2 ? this.height : 1;
   this.magnify(Math.exp(clamp(-e.deltaY*step*.0014,-.6,.6)),e.offsetX-this.width/2,e.offsetY-this.height/2);
  }, {passive:false});
  el.addEventListener('keydown', e => {
   const delta = {ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,.09],ArrowDown:[0,-.09]}[e.key];
   if (!delta || e.altKey || e.metaKey || e.ctrlKey) return;
   e.preventDefault();
   if (e.shiftKey) this.shift(delta[0]*.28,delta[1]*.47);
   else this.orbit(...delta);
  });
 }
}
