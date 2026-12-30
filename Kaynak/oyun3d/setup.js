import * as T from 'three';
import {createBuilding,buildingSizes,useArchitectureAtlas} from '../../Varliklar/Mekan/modeller.mjs';
window.createBeylikScene=function(api){
const {el,view,controls,land,plots,home,muster,fort,pass,siege}=api;
const context=el.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
if(!context)return null;
const softMode=/swiftshader|llvmpipe/i.test((()=>{let ext=context.getExtension('WEBGL_debug_renderer_info');return ext?context.getParameter(ext.UNMASKED_RENDERER_WEBGL):''})());
const narrow=matchMedia('(max-width:650px)').matches,small=softMode||narrow;
const render=new T.WebGLRenderer({canvas:el,context,alpha:false,antialias:true,preserveDrawingBuffer:true});
render.setSize(softMode?972:narrow?1080:1512,softMode?810:narrow?900:1260,false);
render.outputColorSpace=T.SRGBColorSpace;
render.shadowMap.enabled=true;render.shadowMap.autoUpdate=true;render.shadowMap.type=T.PCFSoftShadowMap;
const world=new T.Scene(),cam=new T.OrthographicCamera(-45,45,37.5,-37.5,.1,360);
world.background=new T.Color(0xb3c7b3);world.fog=new T.Fog(0xb7ccc3,162,266);
const ambient=new T.HemisphereLight(0xfffbf0,0xb8bcad,1.49);world.add(ambient);
const sun=new T.DirectionalLight(0xffe9c5,2.50);sun.position.set(-75,76,25);sun.castShadow=true;
const sc=sun.shadow.camera;sc.left=-80;sc.right=80;sc.top=80;sc.bottom=-80;sc.near=2;sc.far=233;sc.updateProjectionMatrix();
const shadowSize=small?2048:3072;sun.shadow.mapSize.set(shadowSize,shadowSize);sun.shadow.normalBias=.04;sun.shadow.bias=-.00021;sun.shadow.radius=2.1;world.add(sun);
const bounce=new T.DirectionalLight(0xfff5d4,.45);bounce.position.set(23,37,-55);world.add(bounce);
const pi=Math.PI,tau=Math.PI*2,ang=.696,sine=Math.sin(ang);
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),X=x=>(x-450)/10,Z=y=>(y-375)/(10*sine);
let seed=91814;const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296},rndf=(a,b)=>a+(b-a)*rnd(),choose=a=>a[Math.floor(rnd()*a.length)],lim=(x,a,b)=>Math.max(a,Math.min(x,b)),sm=(a,b,x)=>{let k=lim((x-a)/(b-a),0,1);return k*k*(3-2*k)};
const col=(hex,m=1)=>new T.Color(hex).multiplyScalar(m);
const feat=new Map(),base=new Map(),mats={},textures={};
const houseMaterials=document.getElementById('cityAtlas');
if(houseMaterials?.naturalWidth){
 const texture=new T.Texture(houseMaterials);
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;texture.needsUpdate=true;
 texture.name='Anadolu mimari dokuları';texture.userData.mimeType='image/jpeg';
 textures.building=texture;useArchitectureAtlas(texture)
}
const tex=(name,sx,sy,fn,repeat=true)=>{
 const c=document.createElement('canvas');c.width=sx;c.height=sy;
 const p=c.getContext('2d');fn(p,sx,sy);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2;
 textures[name]=t;return t
};
function grain(c,w,h,amount=16){
 let im=c.getImageData(0,0,w,h),d=im.data;
 for(let i=0;i<d.length;i+=4){let dlt=rndf(-amount,amount);d[i]+=dlt;d[i+1]+=dlt;d[i+2]+=dlt}
 c.putImageData(im,0,0)
}
function fill(c,color,w,h){c.fillStyle=color;c.fillRect(0,0,w,h)}
function strokes(c,n,w,h,light,range=24){
 for(let j=0;j<n;j++){let k=rndf(0,range),x=rndf(-range,w),y=rnd()*h;
 c.fillStyle=rnd()>.52?'rgba(92,61,34,'+rnd()*light+')':'rgba(255,255,255,'+rnd()*light+')';
 c.fillRect(x,y,k,rndf(.25,2))}
}
function mat(name,map=null,other={}){
 const m=new T.MeshLambertMaterial({vertexColors:true,map,...other});mats[name]=m;return m
}
mat('plain');mat('both',null,{side:T.DoubleSide});
mat('glass',null,{emissive:0x824e17,emissiveIntensity:.55});
mat('stone',tex('stone',512,512,(p,w,h)=>{
 fill(p,'#998b7b',w,h);
 for(let j=0;j<15;j++){
 let x=(j%2?-30:-5)-rnd()*45,y=j*h/15;
 for(;x<w;){let b=rndf(43,104),t=rndf(-1,1);
 p.fillStyle=choose(['#cfc7b6','#d8d0c3','#e6d9c1','#c0b5a1','#ece2ce','#cfc2b0','#ded4b8','#ccc8bb','#e0d2bc']);
 p.beginPath();p.roundRect(x+1,y+1+t,b-2,h/15-2,rndf(2,6));p.fill();
 p.fillStyle='rgba(255,250,224,0.31)';p.fillRect(x+5,y+2+t,b-10,2);
 p.fillStyle='#59452c38';p.fillRect(x+3,y+h/15-4,b-5,2);
 x+=b
 }}strokes(p,4700,w,h,.14,17);grain(p,w,h,22)
}));
mat('wood',tex('wood',384,384,(p,w,h)=>{
 fill(p,'#e5c599',w,h);for(let i=0;i<12;i++){
 const y=i*32;p.fillStyle=choose(['#e6b982','#ffdab1','#ffca98','#e4b077','#ecbf8c','#f4d1a4']);p.fillRect(0,y,w,32);
 p.fillStyle='#74492b';p.fillRect(0,y,w,1.6);p.fillStyle='#fff4ce';p.fillRect(0,y+2,w,.9)
 }strokes(p,8300,w,h,.18,97);grain(p,w,h,12)
}));
mat('roof',tex('roof',512,512,(p,w,h)=>{
 fill(p,'#a64a27',w,h);
 for(let j=-1;j<16;j++){let y=j*32;
 for(let i=-1;i<24;i++){let x=i*w/24,t=w/24;
 let gr=p.createLinearGradient(x,y,x+t,y);gr.addColorStop(0,'#6d3827');gr.addColorStop(.2,choose(['#bf5430','#b75731','#d96f39']));gr.addColorStop(.55,choose(['#ea9253','#ffac6e','#d67c43','#e18248','#ee9a63']));gr.addColorStop(1,'#994223');
 p.fillStyle=gr;p.fillRect(x,y,t+.5,32);p.fillStyle='#4f231d87';p.fillRect(x,y+30,t,3);p.fillStyle='#ffe4c14f';p.fillRect(x,y+28,t,1.5)
 }}strokes(p,1300,w,h,.18,8);grain(p,w,h,13)
}),{side:T.DoubleSide});
mat('linen',tex('linen',256,256,(p,w,h)=>{
 fill(p,'#f9f1df',w,h);for(let i=0;i<w;i+=4){p.fillStyle='#73473620';p.fillRect(i,0,1,h);p.fillRect(0,i,w,1)}
 grain(p,w,h,12)
}),{side:T.DoubleSide});
mat('plaster',tex('plaster',256,256,(p,w,h)=>{
 fill(p,'#f7edda',w,h);strokes(p,4750,w,h,.115,8);grain(p,w,h,14)
}));
const geom=(key,fn)=>{if(!base.has(key))base.set(key,fn());return base.get(key)};
const box=geom('b',()=>new T.BoxGeometry(1,1,1));
const iCo=n=>geom('ic'+n,()=>new T.IcosahedronGeometry(1,n));
const tube=(top,n=9)=>geom('c'+top+'-'+n,()=>new T.CylinderGeometry(top,1,1,n,1,false));
const ball=(n=10,m=7)=>geom('s'+n+'/'+m,()=>new T.SphereGeometry(1,n,m));
const tor=(r,n=14,s=5)=>geom('t'+r+'/'+n+'/'+s,()=>new T.TorusGeometry(1,r,s,n));
const up=V(0,1,0);
const mT=new T.Matrix4(),mN=new T.Matrix3(),vT=V(),vN=V(),qT=new T.Quaternion();
function makeGroup(parent,x=0,y=0,z=0,rot=0,s=1){
 const g=new T.Group();g.position.set(x,y,z);g.rotation.y=rot;g.scale.setScalar(s);if(parent)parent.add(g);return g
}
class Batch{
 constructor(){this.parts={}}
 part(k){
 if(!this.parts[k])this.parts[k]={pos:[],normal:[],color:[],uv:[],idx:[]};return this.parts[k]
 }
 put(g,x,y,z,w,h,d,c,k='plain',rot=null,fade=0,uvx=1,uvy=1){
 const b=this.part(k),start=b.pos.length/3,p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
 const color=typeof c==='object'?c:col(c);
 if(rot?.isQuaternion)qT.copy(rot);else if(rot)qT.setFromEuler(new T.Euler(...rot,'YXZ'));else qT.identity();
 mT.compose(V(x,y,z),qT,V(w,h,d));mN.getNormalMatrix(mT);
 for(let i=0;i<p.count;i++){
 vT.fromBufferAttribute(p,i).applyMatrix4(mT);vN.fromBufferAttribute(n,i).applyNormalMatrix(mN);
 const shade=1-fade*lim(.5-p.getY(i)*.75,0,1);
 b.pos.push(vT.x,vT.y,vT.z);b.normal.push(vN.x,vN.y,vN.z);b.color.push(color.r*shade,color.g*shade,color.b*shade);
 if(k!=='plain'&&k!=='both')b.uv.push(uv.getX(i)*uvx,uv.getY(i)*uvy)
 }
 const ix=g.index;if(ix)for(let i=0;i<ix.count;i++)b.idx.push(start+ix.getX(i));else for(let i=0;i<p.count;i++)b.idx.push(start+i)
 }
 block(x,y,z,w,h,d,c,k='plain',angle=0,fade=.15,tx,ty){
 const factor=k==='stone'?6.1:k==='wood'?3.4:7;
 this.put(box,x,y,z,w,h,d,c,k,Array.isArray(angle)?angle:[0,angle,0],fade,tx||Math.max(w,d)/factor,ty||h/factor)
 }
 cyl(x,y,z,r,h,c,ratio=1,n=10,k='plain',rot=null,fade=.13){
 this.put(tube(ratio,n),x,y,z,r,h,r,c,k,rot,fade,tau*r/5,h/5)
 }
 egg(x,y,z,rx,ry,rz,c,rot=null,n=10,fade=.18){
 this.put(ball(n,Math.round(.68*n)),x,y,z,rx,ry,rz,c,'plain',rot,fade)
 }
 rock(x,y,z,w,h,d,c,n=0,fade=.45){this.put(iCo(n),x,y,z,w,h,d,c,'plain',[rnd(),rnd()*pi,rnd()*.62],fade)}
 rod(a,b,r,c,n=7,ratio=1,k='plain'){
 const d=b.clone().sub(a),mid=a.clone().lerp(b,.5),length=d.length(),q=new T.Quaternion().setFromUnitVectors(up,d.normalize());
 this.put(tube(ratio,n),mid.x,mid.y,mid.z,r,length,r,c,k,q,.11,1,length/3)
 }
 ring(x,y,z,r,thick,c,rot=null,n=20){
 this.put(tor(thick/r,n),x,y,z,r,r,r,c,'plain',rot||[pi/2,0,0],.1)
 }
 face(a,b,c,d,color,k='both',tx=1,ty=1,fade=.09){
 const p=this.part(k),start=p.pos.length/3,n=b.clone().sub(a).cross(c.clone().sub(a)).normalize(),cl=typeof color==='object'?color:col(color);
 const corners=d?[a,b,c,d]:[a,b,c];
 for(let i=0;i<corners.length;i++){
 let v=corners[i];p.pos.push(v.x,v.y,v.z);p.normal.push(n.x,n.y,n.z);
 let t=i<=1?1-fade:1;p.color.push(cl.r*t,cl.g*t,cl.b*t);
 if(k!=='plain'&&k!=='both')p.uv.push(i===0||i===3?0:tx,i<2?0:ty)
 }
 p.idx.push(start,start+1,start+2);if(d)p.idx.push(start,start+2,start+3)
 }
 add(parent,cast=true){
 for(let [k,p] of Object.entries(this.parts)){
 if(!p.idx.length)continue;
 const g=new T.BufferGeometry();
 for(const [name,data,count] of [['position',p.pos,3],['normal',p.normal,3],['color',p.color,3],['uv',p.uv,2]])if(data.length)g.setAttribute(name,new T.Float32BufferAttribute(data,count));
 g.setIndex(p.idx);g.computeBoundingSphere();
 const mesh=new T.Mesh(g,mats[k]);mesh.receiveShadow=true;mesh.castShadow=cast;parent.add(mesh)
 }this.parts={};return parent
 }
}
function clear(g,dispose=true){if(dispose)g.traverse(o=>{
 o.geometry?.dispose();
 if(o.material?.userData?.parsel)o.material.dispose();
 if(o.material?.userData?.study){o.material.map?.dispose();o.material.dispose()}
});g.clear()}
const shadowTex=tex('shade',128,128,(p,w,h)=>{let q=p.createRadialGradient(64,64,4,64,64,64);q.addColorStop(0,'rgba(33,23,12,.56)');q.addColorStop(.52,'rgba(40,29,11,.31)');q.addColorStop(1,'rgba(50,45,20,0)');fill(p,q,w,h)},false);
const shadeMat=new T.MeshBasicMaterial({map:shadowTex,depthWrite:false,transparent:true,polygonOffset:true,polygonOffsetFactor:-1,color:0x584b32});
function shade(g,x,z,w,d,y=.035){
 let m=new T.Mesh(new T.PlaneGeometry(w,d),shadeMat);m.rotation.x=-pi/2;m.position.set(x,y,z);g.add(m)
}
const red=0x9d2420,deepRed=0x732117,amber=0xe4ae52,beam=0x73472c,oak=0x937052,dark=0x493829,umber=0x533425,cream=0xf6dfb8,stone=0xeee9d8;
