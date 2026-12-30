// WebGL 2 bağlamı açılamazsa aynı geometrileri ortografik kamera ile çizer.
// Piksel başına derinlik testi, köşe rengi, gün ışığı ve alfa kesmesi kullanır.
// Fener ve ocakların katkısı derinlikten hesaplanır. Normal haritası,
// yansıma ve yerel ışık gölgeleri bu çizicide kullanılmaz.
import * as T from 'three';
import {distantCopy} from './uzak.mjs';

const {min,max,sqrt,floor,abs,ceil}=Math;
const comp=new T.Matrix4(),vp=new T.Matrix4(),local=new T.Matrix4(),mv=new T.Matrix4();
const world=new T.Matrix4(),normal=new T.Matrix3(),sphere=new T.Sphere(),frustum=new T.Frustum();
const light=new T.Vector3(),tint=new T.Color(),bg=new T.Color();
const linearToSrgb=Float32Array.from({length:4097},(_,i)=>{
 const l=i/4096;
 return l<=.0031308?12.92*l:1.055*l**(1/2.4)-.055
});
const srgb=n=>linearToSrgb[min(4096,max(0,(n*4096)|0))];
const k=8;
function readTexture(map,limit){
 const image=map.image;
 if(!image?.width||!image?.height)return;
 const c=document.createElement('canvas');
 const scale=min(1,limit/max(image.width,image.height));
 const w=c.width=Math.max(1,Math.round(image.width*scale)),h=c.height=Math.max(1,Math.round(image.height*scale));
 const ctx=c.getContext('2d',{willReadFrequently:true});
 if(image.data){
  if(!image.data.BYTES_PER_ELEMENT||image.data.BYTES_PER_ELEMENT!==1)return;
  const d=ctx.createImageData(w,h);
  if(d.data.length!==image.data.length)return;
  d.data.set(image.data);ctx.putImageData(d,0,0)
 }else ctx.drawImage(image,0,0,w,h);
 const levels=[];
 for(let x=w,y=h;;){
  levels.push({data:ctx.getImageData(0,0,x,y).data,w:x,h:y});
  if(min(x,y)<=4)break;
  const a=max(1,x>>1),b=max(1,y>>1);
  ctx.globalCompositeOperation='copy';ctx.drawImage(c,0,0,x,y,0,0,a,b);
  x=a;y=b
 }
 c.width=c.height=1;
 return {levels,w,h}
}
export class SoftwareRenderer{
 constructor(canvas,{textureLimit=1536}={}){
  this.canvas=canvas;
  this.textureLimit=textureLimit;
  this.ctx=canvas.getContext('2d',{alpha:false});
  if(!this.ctx)throw Error('Tarayıcı çizim yüzeyi açamadı.');
  this.shadowMap={};
  this.renderLists={dispose:()=>{this.buf=null;this.clearBackdrop()}};
  this.textures=new WeakMap();this.ratio=1;
  document.body.dataset.renderer='cpu'
 }
 setPixelRatio(r){this.ratio=r}
 setSize(w,h){
  const scale=min(this.ratio,Math.sqrt(1.5e6/(w*h)));
  const a=max(1,floor(w*scale)),b=max(1,floor(h*scale));
  if(a===this.canvas.width&&b===this.canvas.height&&this.frame)return;
  this.clearBackdrop();
  this.canvas.width=a;this.canvas.height=b;
  this.frame=this.ctx.createImageData(a,b);
  this.z=new Float32Array(a*b);
  this.rgb=new Uint32Array(this.frame.data.buffer)
 }
 dispose(){
  this.clearBackdrop();
  this.textures=new WeakMap();this.buf=this.frame=this.z=this.rgb=this.shades=null
 }
 clearBackdrop(){
  if(this.backdrop)this.shadowMap.needsUpdate=true;
  this.backdrop=null
 }
 render(scene,camera,moving=null,poseOnly=false){
  if(!this.frame)return;
  // Sadece kemikler değiştiğinde sokakları tekrar rasterleştirme.
  // Derinlik saklandığı için öndeki duvar ve masalar karakteri örtebilir.
  if(!moving)this.clearBackdrop();
  const reuse=moving&&poseOnly&&this.backdrop&&!this.shadowMap.needsUpdate;
  scene.updateMatrixWorld();camera.updateMatrixWorld();
  if(reuse){
   this.rgb.set(this.backdrop.rgb);this.z.set(this.backdrop.z);
   if(this.backdrop.shades)this.shades.set(this.backdrop.shades)
  }else{
   bg.copy(scene.background).convertLinearToSRGB();
   this.rgb.fill(0xff000000|Math.round(bg.b*255)<<16|Math.round(bg.g*255)<<8|Math.round(bg.r*255));
   this.z.fill(Infinity)
  }
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  frustum.setFromProjectionMatrix(vp);
  const hx=this.canvas.width*.5,hy=this.canvas.height*.5;
  comp.set(hx,0,0,hx-.5,0,-hy,0,hy-.5,0,0,1,0,0,0,0,1).multiply(vp);
  let sun=null,hemi=null;
  const opaque=[],translucent=[],floors=[],points=[];
  scene.traverseVisible(o=>{
   if(o.isHemisphereLight)hemi=o;
   if(o.isPointLight&&o.distance>0)points.push(o);
   if(o.isDirectionalLight&&(!sun||o.intensity>sun.intensity))sun=o;
   if(o.isMesh&&o.material.isShadowMaterial)floors.push(o);
   else if(o.isMesh){
    if(o.material.transparent)translucent.push(o);
    else if(!reuse&&!moving?.has(o))opaque.push(o)
   }
  });
  if(sun)light.copy(sun.position).sub(sun.target.position).normalize();
  const ambient=hemi?hemi.intensity*.329:.59;
  const directional=sun?sun.intensity*.274:.56;
  this.source=[ambient,directional,hemi?.color||tint,hemi?.groundColor||tint,sun?.color||tint];
  this.fog=scene.fog;
  this.camera=camera;
  if(!reuse){
   if(sun?.castShadow&&(moving||!this.shades||this.shadowMap.needsUpdate)){
    this.shadows(sun,opaque);
    this.shadowMap.needsUpdate=false
   }
   for(const floor of floors)this.plane(floor);
   for(const o of opaque)this.mesh(o);
   if(moving){
    const fixed=this.backdrop??={rgb:new Uint32Array(this.rgb.length),z:new Float32Array(this.z.length)};
    fixed.rgb.set(this.rgb);fixed.z.set(this.z);
    if(this.shades)(fixed.shades??=new Float32Array(this.shades.length)).set(this.shades)
   }
  }
  if(moving){
   if(sun?.castShadow)this.shadows(sun,moving,true);
   for(const o of moving)this.mesh(o)
  }
  if(this.shades&&sun?.castShadow)this.darken();
  for(const source of points)this.pointGlow(source);
  for(const o of translucent)this.mesh(o);
  this.ctx.putImageData(this.frame,0,0)
 }
 pointGlow(source){
  // Ortografik kamera sayesinde x, y ve derinlik farkı doğrudan
  // metreye çevrilir. Yalnız bu ışığın ulaştığı piksellere bak.
  const P=source.getWorldPosition(new T.Vector3()).applyMatrix4(comp);
  const {left,right,top,bottom,zoom,near,far}=this.camera;
  const W=this.canvas.width,H=this.canvas.height,p=this.frame.data;
  const dx=(right-left)/(W*zoom),dy=(top-bottom)/(H*zoom),dz=(far-near)*.5;
  const reach=source.distance,r2=reach*reach;
  const x0=max(0,floor(P.x-reach/dx)),x1=min(W,ceil(P.x+reach/dx));
  const y0=max(0,floor(P.y-reach/dy)),y1=min(H,ceil(P.y+reach/dy));
  const {r,g,b}=source.color;
  for(let y=y0;y<y1;y++){
   const sy=(y-P.y)*dy;
   for(let x=x0,i=y*W+x;x<x1;x++,i++){
    const depth=this.z[i];
    if(!Number.isFinite(depth))continue;
    const sx=(x-P.x)*dx,sz=(depth-P.z)*dz,h=sx*sx+sy*sy+sz*sz;
    if(h>=r2)continue;
    const falloff=1-h*h/(r2*r2);
    const brightness=min(2.3,.048*source.intensity*falloff*falloff/(.58+h));
    const j=4*i;
    p[j]+=(p[j]+12)*r*brightness;
    p[j+1]+=(p[j+1]+12)*g*brightness;
    p[j+2]+=(p[j+2]+12)*b*brightness
   }
  }
 }
 plane(o){
  // Stüdyo zemininin rengi arka plandır. Yalnızca derinliğini yaz.
  const W=this.canvas.width,H=this.canvas.height;
  const e=new T.Matrix4().copy(comp).invert().elements;
  const y=o.position.y;if(abs(e[9])<1e-8)return;
  for(let j=0,t=0;j<H;j++){
   const intercept=(y-e[13]-j*e[5])/e[9];
   for(let i=0;i<W;i++,t++){
    const v=intercept-i*e[1]/e[9];
    if(v>=-1&&v<=1&&e[9]<0)this.z[t]=v
   }
  }
 }
 shadows(sun,opaque,append=false){
  sun.target.updateMatrixWorld();sun.shadow.updateMatrices(sun);
  const {camera:c}=sun.shadow,S=this.side=1024;
  const u=new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
  const bounds=new T.Frustum().setFromProjectionMatrix(u);
  this.shadowView=new T.Matrix4().set(S/2,0,0,S/2-.5,0,-S/2,0,S/2-.5,0,0,1,0,0,0,0,1).multiply(u);
  const target=this.shades??=new Float32Array(S*S);
  if(!append)target.fill(Infinity);
  for(const o of opaque){
   if(!o.castShadow)continue;
   const g=o.geometry,P=g.attributes.position,idx=g.index?.array;
   if(!g.boundingSphere)g.computeBoundingSphere();
   if(!this.buf||this.buf.length<P.count*3)this.buf=new Float32Array(P.count*3);
   const V=this.buf;
   for(let i=0,n=o.isInstancedMesh?o.count:1;i<n;i++){
    if(o.isInstancedMesh){
     o.getMatrixAt(i,local);world.multiplyMatrices(o.matrixWorld,local)
    }else world.copy(o.matrixWorld);
    if(!bounds.intersectsSphere(sphere.copy(g.boundingSphere).applyMatrix4(world)))continue;
    const a=mv.multiplyMatrices(this.shadowView,world).elements;
    for(let j=0,v=0;j<P.count;j++,v+=3){
     const x=P.getX(j),y=P.getY(j),z=P.getZ(j);
     V[v]=a[0]*x+a[4]*y+a[8]*z+a[12];
     V[v+1]=a[1]*x+a[5]*y+a[9]*z+a[13];
     V[v+2]=a[2]*x+a[6]*y+a[10]*z+a[14]
    }
    for(let j=0,end=idx?.length||P.count;j<end;j+=3){
     const p=(idx?idx[j]:j)*3,q=(idx?idx[j+1]:j+1)*3,r=(idx?idx[j+2]:j+2)*3;
     const x0=V[p],x1=V[q],x2=V[r],y0=V[p+1],y1=V[q+1],y2=V[r+1];
     const L=max(0,ceil(min(x0,x1,x2))),R=min(S-1,floor(max(x0,x1,x2)));
     const T=max(0,ceil(min(y0,y1,y2))),B=min(S-1,floor(max(y0,y1,y2)));
     if(L>R||T>B)continue;
     const A=x1-x0,F=x2-x0,C=y1-y0,D=y2-y0,det=A*D-F*C;
     if(abs(det)<1e-7)continue;
     const z0=V[p+2],da=V[q+2]-z0,db=V[r+2]-z0;
     for(let y=T;y<=B;y++)for(let x=L,t=y*S+L;x<=R;x++,t++){
      const s=((x-x0)*D-(y-y0)*F)/det;
      if(s<0||s>1)continue;
      const u=((y-y0)*A-(x-x0)*C)/det;
      if(u<0||s+u>1)continue;
      target[t]=min(target[t],z0+da*s+db*u)
     }
    }
   }
  }
  this.bias=(c.right-c.left)*4.8/((c.far-c.near)*S)
 }
 darken(){
  // Projeksiyon ortografik olduğu için derinlikten dünya noktasına
  // ve ışık düzlemine dönüşüm bir kez hesaplanır.
  const a=new T.Matrix4().copy(comp).invert().premultiply(this.shadowView).elements;
  const W=this.canvas.width,H=this.canvas.height,p=this.frame.data,S=this.side,d=this.shades;
  for(let y=0,t=0;y<H;y++){
   const X=a[4]*y+a[12],Y=a[5]*y+a[13],Z=a[6]*y+a[14];
   for(let x=0;x<W;x++,t++){
    const z=this.z[t];if(z===Infinity)continue;
    const u=X+a[0]*x+a[8]*z,v=Y+a[1]*x+a[9]*z;
    if(u<0||v<0||u>=S-1||v>=S-1)continue;
    const i=floor(v)*S+floor(u),xf=u-floor(u),yf=v-floor(v);
    const h=Z+a[2]*x+a[10]*z-this.bias;
    const shadow=((h>d[i])*(1-xf)+(h>d[i+1])*xf)*(1-yf)+((h>d[i+S])*(1-xf)+(h>d[i+S+1])*xf)*yf;
    p[4*t]*=1-.238*shadow;p[4*t+1]*=1-.217*shadow;p[4*t+2]*=1-.165*shadow
   }
  }
 }
 mesh(o){
  const g=o.geometry;
  if(!g.attributes.position)return;
  if(!g.boundingSphere)g.computeBoundingSphere();
  for(let i=0,n=o.isInstancedMesh?o.count:1;i<n;i++){
   if(o.isInstancedMesh){
    o.getMatrixAt(i,local);world.multiplyMatrices(o.matrixWorld,local)
   }else world.copy(o.matrixWorld);
   sphere.copy(g.boundingSphere).applyMatrix4(world);
   if(!frustum.intersectsSphere(sphere))continue;
   mv.multiplyMatrices(comp,world);
   normal.getNormalMatrix(world);
   if(o.isInstancedMesh&&o.instanceColor)o.getColorAt(i,tint);
   else tint.set(0xffffff);
   if(Array.isArray(o.material)){
    for(const sub of g.groups)this.faces(g,o.material[sub.materialIndex],sub.start,sub.count)
   }else{
    const pixels=2*sphere.radius*this.canvas.height*this.camera.zoom/(this.camera.top-this.camera.bottom);
    const shape=o.isInstancedMesh&&o.material.normalMap?distantCopy(g,pixels):g;
    this.faces(shape,o.material,0,shape.index?.count||shape.attributes.position.count)
   }
  }
 }
 faces(g,m,from,n){
  if(!m?.visible||m.opacity===0)return;
  const P=g.attributes.position,N=g.attributes.normal,C=m.vertexColors&&g.attributes.color,U=g.attributes.uv;
  const a=mv.elements,b=normal.elements;
  if(!this.buf||this.buf.length<P.count*k)this.buf=new Float32Array(P.count*k);
  const V=this.buf;
  const [amb,sun,sky,earth,sunColor]=this.source;
  const red=m.color.r*tint.r,green=m.color.g*tint.g,blue=m.color.b*tint.b;
  const noLight=m.isMeshBasicMaterial||!N;
  const mat=m.map;
  let tex;
  if(mat&&U){
   // Hareketli karakterde 2K renk atlasını koru. Diğer malzemeler
   // sınırı yükseltmeden aynı önbelleği ve uzaklık düzeylerini kullanır.
   const limit=g.attributes.skinIndex?max(2048,this.textureLimit):this.textureLimit;
   if(!this.textures.has(mat.source))this.textures.set(mat.source,readTexture(mat,limit));
   tex=this.textures.get(mat.source);
   if(mat.matrixAutoUpdate)mat.updateMatrix()
  }
  const tr=tex?mat.matrix.elements:null,depth=this.z,pixel=this.frame.data;
  const W=this.canvas.width,H=this.canvas.height;
  const z0=this.fog?(this.fog.near-this.camera.near)*2/(this.camera.far-this.camera.near)-1:2;
  const z1=this.fog?(this.camera.far-this.camera.near)*.5/(this.fog.far-this.fog.near):0;
  const fr=this.fog?.color.r||0,fg=this.fog?.color.g||0,fb=this.fog?.color.b||0;
  for(let j=0,v=0;j<P.count;j++,v+=k){
   const x=P.getX(j),y=P.getY(j),z=P.getZ(j);
   V[v]=a[0]*x+a[4]*y+a[8]*z+a[12];
   V[v+1]=a[1]*x+a[5]*y+a[9]*z+a[13];
   V[v+2]=a[2]*x+a[6]*y+a[10]*z+a[14];
   let r=red,gr=green,bl=blue;
   if(C){r*=C.getX(j);gr*=C.getY(j);bl*=C.getZ(j)}
   if(!noLight){
    const d=N.getX(j),e=N.getY(j),f=N.getZ(j);
    const nx=b[0]*d+b[3]*e+b[6]*f,ny=b[1]*d+b[4]*e+b[7]*f,nz=b[2]*d+b[5]*e+b[8]*f;
    const inv=1/(sqrt(nx*nx+ny*ny+nz*nz)||1);
    const wd=.5+.5*ny*inv;
    const s=sun*max(0,(light.x*nx+light.y*ny+light.z*nz)*inv);
    r*=amb*(earth.r+(sky.r-earth.r)*wd)+sunColor.r*s;
    gr*=amb*(earth.g+(sky.g-earth.g)*wd)+sunColor.g*s;
    bl*=amb*(earth.b+(sky.b-earth.b)*wd)+sunColor.b*s;
   }
   const fog=min(1,max(0,(V[v+2]-z0)*z1));
   V[v+3]=srgb(r+(fr-r)*fog);
   V[v+4]=srgb(gr+(fg-gr)*fog);
   V[v+5]=srgb(bl+(fb-bl)*fog);
   if(tex){
    const u=U.getX(j),w=U.getY(j);
    V[v+6]=(u*tr[0]+w*tr[3]+tr[6])*tex.w;
    const sy=u*tr[1]+w*tr[4]+tr[7];
    V[v+7]=(mat.flipY?1-sy:sy)*tex.h
   }
  }
  const idx=g.index?.array,opacity=m.opacity,cut=m.alphaTest*255;
  const levels=tex?.levels;
  const repS=tex&&mat.wrapS===T.RepeatWrapping,repT=tex&&mat.wrapT===T.RepeatWrapping;
  for(let j=from;j<from+n;j+=3){
   const i0=(idx?idx[j]:j)*k,i1=(idx?idx[j+1]:j+1)*k,i2=(idx?idx[j+2]:j+2)*k;
   const x0=V[i0],x1=V[i1],x2=V[i2];
   const left=max(0,ceil(min(x0,x1,x2))),right=min(W-1,floor(max(x0,x1,x2)));
   if(left>right)continue;
   const y0=V[i0+1],y1=V[i1+1],y2=V[i2+1];
   const top=max(0,ceil(min(y0,y1,y2))),bottom=min(H-1,floor(max(y0,y1,y2)));
   if(top>bottom)continue;
   const ax=x1-x0,bx=x2-x0,ay=y1-y0,by=y2-y0,det=ax*by-bx*ay;
   if(abs(det)<1e-7)continue;
   if((m.side===T.FrontSide&&det>0)||(m.side===T.BackSide&&det<0))continue;
   const ai=by/det,aj=-bx/det,bi=-ay/det,bj=ax/det;
   const dz=V[i0+2],za=V[i1+2]-dz,zb=V[i2+2]-dz;
   let texels,tw,th,sx,sy,smooth;
   if(levels){
    const du=V[i1+6]-V[i0+6],dv=V[i1+7]-V[i0+7];
    const eu=V[i2+6]-V[i0+6],ev=V[i2+7]-V[i0+7];
    const rate=abs((du*ev-dv*eu)/det);
    const level=levels[min(levels.length-1,max(0,floor(Math.log2(rate+.01)*.5+.32)))];
    texels=level.data;tw=level.w;th=level.h;
    sx=tw/tex.w;sy=th/tex.h;
    smooth=rate<.92&&!cut&&!m.transparent
   }
   for(let y=top;y<=bottom;y++){
    let l1=(left-x0)*ai+(y-y0)*aj,l2=(left-x0)*bi+(y-y0)*bj;
    for(let x=left,t=y*W+left;x<=right;x++,l1+=ai,l2+=bi,t++){
     if(l1<-.000001||l2<-.000001||l1+l2>1.000001)continue;
     const z=dz+za*l1+zb*l2;
     if(z>depth[t]||z>1||z< -1)continue;
     const l0=1-l1-l2;
     let r=255,gr=255,bl=255,alpha=opacity;
     if(texels){
      const pu=(V[i0+6]*l0+V[i1+6]*l1+V[i2+6]*l2)*sx-(smooth?.5:0);
      const pv=(V[i0+7]*l0+V[i1+7]*l1+V[i2+7]*l2)*sy-(smooth?.5:0);
      let u=floor(pu),v=floor(pv);
      const tx=pu-u,ty=pv-v;
      u=repS?u-tw*floor(u/tw):min(tw-1,max(0,u));
      v=repT?v-th*floor(v/th):min(th-1,max(0,v));
      const f=4*(v*tw+u);
      if(texels[f+3]<cut)continue;
      if(m.transparent)alpha*=texels[f+3]/255;
      r=texels[f];gr=texels[f+1];bl=texels[f+2]
      // Yakın çekimde tek renkli kareleri önle. Tekrarlanan zeminde
      // son örneği karşı kenardaki örnekle karıştır.
      if(smooth){
       const a=f+4*(!repS&&pu<0?0:u<tw-1?1:repS?1-tw:0);
       const b=f+4*tw*(!repT&&pv<0?0:v<th-1?1:repT?1-th:0),c=a+b-f;
       const w=(1-tx)*(1-ty),wx=tx*(1-ty),wy=(1-tx)*ty,xy=tx*ty;
       r=r*w+texels[a]*wx+texels[b]*wy+texels[c]*xy;
       gr=gr*w+texels[a+1]*wx+texels[b+1]*wy+texels[c+1]*xy;
       bl=bl*w+texels[a+2]*wx+texels[b+2]*wy+texels[c+2]*xy
      }
     }
     if(m.depthWrite)depth[t]=z;
     const dest=4*t;
     pixel[dest]=(V[i0+3]*l0+V[i1+3]*l1+V[i2+3]*l2)*r*alpha+(1-alpha)*pixel[dest];
     pixel[dest+1]=(V[i0+4]*l0+V[i1+4]*l1+V[i2+4]*l2)*gr*alpha+(1-alpha)*pixel[dest+1];
     pixel[dest+2]=(V[i0+5]*l0+V[i1+5]*l1+V[i2+5]*l2)*bl*alpha+(1-alpha)*pixel[dest+2]
    }
   }
  }
 }
}
