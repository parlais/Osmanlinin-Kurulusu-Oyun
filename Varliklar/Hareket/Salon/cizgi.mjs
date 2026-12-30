import {Vector3, MathUtils} from 'three';
const turn = 2*Math.PI, {clamp} = MathUtils;

function radial(ctx,x,y,r,h,color) {
 ctx.save();ctx.translate(x,y);ctx.scale(r,h);
 const g = ctx.createRadialGradient(0,0,.08,0,0,1);
 g.addColorStop(0,color);
 g.addColorStop(1,'rgba(73,49,21,0)');
 ctx.fillStyle = g;
 ctx.fillRect(-1,-1,2,2);
 ctx.restore();
}

export class Overlays {
 constructor(floor,joints) {
  this.floor = floor.getContext('2d');
  this.joints = joints.getContext('2d');
  this.points = [];
  this.point = new Vector3();
 }
 resize(w,h) {
  this.w=w;this.h=h;
  const ratio = Math.min(window.devicePixelRatio || 1,2,Math.sqrt(3e6/(w*h)));
  for (const ctx of [this.floor,this.joints]) {
   ctx.canvas.width = Math.ceil(w*ratio);
   ctx.canvas.height = Math.ceil(h*ratio);
   ctx.setTransform(ratio,0,0,ratio,0,0);
  }
 }
 bind(bones) {
  const points = new Map();
  for (const bone of bones) points.set(bone, {
   bone,
   tiny:/Thumb|Pinky|Ring|Mid\d|Index|Eye/i.test(bone.name),
   helper:/Share|Twist/i.test(bone.name) && !/Neck/i.test(bone.name),
   p:new Vector3()
  });
  for (const item of points.values()) {
   let parent=item.bone.parent;
   while (parent && !points.has(parent)) parent=parent.parent;
   // BoneRoot zemindeki hareket kökenidir. Kalça ile arasında uzuv yoktur.
   if (parent && !/^BoneRoot$/i.test(parent.name)) item.parent=points.get(parent);
  }
  this.points = [...points.values()];
  this.feet = this.points.filter(x => /(?:^|_)Foot$/i.test(x.bone.name));
 }
 project(v,camera) {
  v.project(camera);
  v.x = (1+v.x)*this.w*.5;
  v.y = (1-v.y)*this.h*.5;
  return v;
 }
 base(rig,height) {
  const ctx=this.floor, {camera,yaw,pitch}=rig;
  const origin=this.project(this.point.set(0,0,0),camera);
  const x=origin.x, y=origin.y, size=this.h/rig.frame;
  ctx.clearRect(0,0,this.w,this.h);
  if (rig.closeUp || pitch<-.01) return;
  const stretch = Math.max(.023,Math.sin(pitch)), r=size*.365;
  ctx.save();
  ctx.translate(x,y);
  // İnce kadran sahneye sabit. Kamera hareket ederken yönü izlemeyi kolaylaştırır.
  ctx.fillStyle='#8c673510';
  ctx.strokeStyle='#a3804a66';
  ctx.lineWidth=1;
  ctx.beginPath();ctx.ellipse(0,0,r,r*stretch,0,0,turn);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.ellipse(0,0,.946*r,.946*r*stretch,0,0,turn);ctx.stroke();
  ctx.beginPath();
  for (let i=0;i<72;++i) {
   const a=turn*i/72+yaw, sx=r*Math.sin(a), sy=r*stretch*Math.cos(a);
   const length = i%9===0 ? .088 : i%3===0 ? .046 : .019;
   ctx.moveTo(sx,sy);ctx.lineTo(sx*(1-length),sy*(1-length));
  }
  ctx.stroke();
  ctx.fillStyle='#a37e3d';
  for (let i=0;i<4;++i) {
   const a=turn*i/4+yaw, sx=r*Math.sin(a), sy=r*stretch*Math.cos(a);
   const m=i ? 2 : 3.4;
   ctx.beginPath();ctx.moveTo(sx-m,sy);ctx.lineTo(sx,sy+m);ctx.lineTo(sx+m,sy);
   ctx.lineTo(sx,sy-m);ctx.fill();
  }
  ctx.restore();
  radial(ctx,x,y,size*.28,size*(.027+stretch*.15),'#5a3e254f');
  for (const {bone} of this.feet) {
   const foot=this.point.setFromMatrixPosition(bone.matrixWorld);
   const opacity=clamp(.45-foot.y/height*1.45,.02,.42);
   foot.y=0;
   this.project(foot,camera);
   radial(ctx,foot.x,foot.y,size*.102,size*(.014+stretch*.055),'rgba(64,40,21,'+opacity+')');
  }
 }
 skeleton(rig) {
  const ctx=this.joints;
  ctx.clearRect(0,0,this.w,this.h);
  ctx.lineCap='round';
  const size=clamp(this.h/rig.frame/450,.77,1.55);
  for (const {p,bone} of this.points) this.project(p.setFromMatrixPosition(bone.matrixWorld),rig.camera);
  for (const detail of [true,false]) {
   const links=this.points.filter(o=>o.parent && (o.tiny||o.helper)===detail);
   ctx.beginPath();
   for (const {p,parent} of links) {
    ctx.moveTo(p.x,p.y);ctx.lineTo(parent.p.x,parent.p.y);
   }
   ctx.lineWidth=(detail?2.4:5.4)*size;
   ctx.strokeStyle='#fffdf0da';ctx.stroke();
   ctx.lineWidth=(detail?1.15:2.96)*size;
   ctx.strokeStyle=detail ? '#15564b' : '#063f38';ctx.stroke();
   ctx.lineWidth=(detail?.76:1.38)*size;
   ctx.fillStyle='#fbd385';ctx.strokeStyle='#083e39';
   for (const {p,helper} of links) {
    const r=(detail ? helper ? 1.45 : 1.13 : 3.42)*size;
    ctx.beginPath();ctx.arc(p.x,p.y,r,0,turn);ctx.fill();ctx.stroke();
   }
  }
 }
 clear() {
  this.points=[];this.feet=[];
  for (const ctx of [this.floor,this.joints]) ctx.clearRect(0,0,this.w,this.h);
 }
}
