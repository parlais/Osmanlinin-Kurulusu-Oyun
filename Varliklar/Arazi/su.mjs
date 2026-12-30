import {abs,axis,cos,max,min,mix,sequence,sin,step,tau,vertexColor} from './alan.mjs';

export const WATER_LEVEL=-.05;
const months={
 day:[0xd6f0ef,0xe6fff8],dawn:[0xffe1a3,0xfee8bd],
 sunset:[0xffae5c,0xffd396],night:[0xa8e7ef,0xc9eeff]
};

// Her u kesitinde, yakın kıyıda sık ve açık sularda seyrek meridyenler.
// Sığ kesimde taşların arasındaki taban görünür, derinde mavi giderek koyulaşır.
function surface(T,area,water,sun){
 const {shore,space,noise,marsh,time}=area;
 const xs=axis(shore.end+2),stride=xs.length;
 const steps=shore.river?[-.95,-.14,.05,.12,.24,.37,.5,.63,.76,.88,.95,1.14,1.95]:
   [-1.1,-.18,.02,.22,.45,.74,1.2,1.8,2.6,3.6,4.7,6.1,7.9,10,12.8,16.5,20,24,29,35,43,52,65,81,105,138,180,245];
 const pos=[],colors=[],uv=[],idx=[];
 const midnight=time==='night';
 const shallow=new T.Color(marsh?0xbad6a1:0xddffed),deep=new T.Color(
  marsh?0x85967f:shore.river?0xb2cfa8:area.biome==='mediterranean'?0x96c1f0:0xa3bfed);
 const reflected=new T.Color(months[time][0]),color=new T.Color();
 for(let j=0;j<steps.length;j++)for(let i=0;i<stride;i++){
  const u=xs[i],near=shore.left(u),far=shore.right(u),h=steps[j];
  const v=shore.river?(h<0?near+h:h>1?far+(h-1):mix(near,far,h)):near+h;
  const d=shore.river?min(v-near,far-v):v-near;
  const [x,z]=shore.point(u,v);
  const wave=noise(u*.44,v*1.55),shimmer=noise(u*.79,v*3.3);
  const y=WATER_LEVEL+min(.042,.012+.004*max(d,0))*((wave-.5)*1.65+.25*sin(z*4+x*.6));
  const edge=step(.12,shore.river?2.5:10,d);
  const hue=step(.13,.69,noise(x*.159,z*.159))*.22;
  const glint=step(7+.26*d,.1,abs(u-sun))*step(.20,.81,shimmer);
  const occlusion=space(x,z).water;
  color.copy(shallow).lerp(deep,min(1,edge+hue));
  color.lerp(reflected,(time==='day'?.14:.54)*glint);
  color.multiplyScalar((.88+.36*wave)*occlusion);
  // GlTF görüntüleyicilerinde saydam nesnelerin çizim sırası değişebilir.
  // Su gövdesi opaktır. Sığ yerlerin taş rengi dipten yüzeye doğru karışır.
  const shoal=1-step(-.1,1.9,d);
  color.r+=shoal*.32;color.g+=shoal*.07;color.b*=1-.18*shoal;
  pos.push(x,y,z);colors.push(color.r,color.g,color.b);
  // İki eksenin tekrarı üst üste gelmesin.
  uv.push((x+.33*noise(x*.21,z*.2))/13,(z+.73*noise(x*.1,z*.3))/11);
  if(i&&j){
   const b=j*stride+i,a=b-1,c=b-stride,d=c-1;
   idx.push(d,a,b,d,b,c);
  }
 }
 for(const {point,d,w,top} of area.channels){
  const start=pos.length/3;
  for(let j=0;j<=12;j++){
   const t=j/12;
   for(let i=0;i<5;i++){
    const a=mix(-.06,d,t),b=w*(i*.5-1)*(1+.25*t*t);
    const [x,z]=point(a,b),depth=shore.depth(x,z);
    const y=mix(top+.003,.03,step(0,1,t))-.085*step(-.13,.35,depth);
    pos.push(x,y,z);colors.push(.88,.93,.86);uv.push(x/9,z/7);
    if(i&&j){
     const m=start+j*5+i;
     idx.push(m-6,m-1,m,m-6,m,m-5);
    }
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',vertexColor(T,colors));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(idx);geo.computeVertexNormals();
 const texture=water?new T.Texture(water):null;
 if(texture){
  texture.wrapS=texture.wrapT=T.MirroredRepeatWrapping;
  texture.name='Su';texture.userData.mimeType='image/jpeg';texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;texture.needsUpdate=true;
 }
 const material=new T.MeshStandardMaterial({
  color:texture?0xffffff:0x448fa1,vertexColors:true,map:texture,roughness:marsh?.41:.23,
  metalness:.05,emissive:marsh?0x17190c:0x0e1518,
  emissiveIntensity:midnight?.36:1
 });
 const mesh=new T.Mesh(geo,material);
 mesh.name=shore.river?'Akarsu':shore.west?'Göl':'Kıyı suyu';
 mesh.receiveShadow=true;mesh.renderOrder=-2;
 return mesh;
}

function ripples(T,area,sun){
 const {time,shore,noise,marsh}=area;
 const random=sequence(area.seed+81),pos=[],colors=[],idx=[];
 const pale=new T.Color(months[time][1]),white=new T.Color(0xe2f8ef),tint=new T.Color();
 // Köpüklerin yükseklikleri, kıyıya göre konumları ve uzunlukları farklıdır.
 function ribbon(start,length,width,parts,near,distance,shade,opacity,glimmer){
  const flip=near?1:-1,first=pos.length/3,phase=random()*tau;
  const level=glimmer?-.004:-.02;
  for(let n=0;n<=parts;n++){
   const k=n/parts,u=start+length*k,taper=.06+.94*sin(k*Math.PI);
   const shift=sin(u*4+phase)+.6*sin(u*9+phase);
   const v=glimmer?distance+shift*.018:(near?shore.left(u):shore.right(u))+flip*(distance+shift*.055);
   const half=width*taper*(.42+.79*random());
   const weight=(.68+random()*.32)*taper*opacity;
   for(const side of [-1,1]){
    const [x,z]=shore.point(u,v+half*side);
    pos.push(x,level,z);colors.push(shade.r,shade.g,shade.b,weight);
   }
   if(n>0){
    const i=first+n*2;
    idx.push(i-2,i-1,i+1,i-2,i+1,i);
   }
  }
 }
 const arms=shore.river?2:1;
 for(let j=0;j<arms;j++){
  let u=-44;
  while(u<44){
   const length=.26+random()*1.84;
   const foam=marsh?.33:shore.river?.78:.97;
   if(noise(u*.27,27)>(marsh?.62:.14)){
    const d=.075+random()*.28;
    ribbon(u,length,.076+random()*.128,7,!j,d,white,foam,false);
    if(random()<.63)ribbon(u+.14,length*.74,.072,4,!j,d+.29,white,.64,false);
   }
   u+=length*(.57+random()*.64)+random()*.44;
  }
 }
 // Kısa dalga sırtları gökyüzünün ve gün ışığının rengini taşır.
 const count=shore.river?236:530;
 for(let i=0;i<count;i++){
  const highlight=i<count*.46;
  const u=highlight?sun+12*(random()+random()-1):76*(random()-.5);
  const near=shore.left(u),far=shore.right(u);
  const d=.42+random()*(shore.river?far-near-.9:36);
  const width=.032+random()*.069;
  tint.copy(white).lerp(pale,highlight?.91:.18);
  ribbon(u,.20+random()*(highlight?1.12:.62),width,3,true,near+d,tint,
    (highlight?.95:.45)*(.61+.39*random())*(marsh?.52:1),true);
 }
 // Oluktan çıkan kısa akıntının sonundaki beyaz kırılma.
 for(const {point,d,w,top} of area.channels){
  for(let i=0;i<27;i++){
   const a=random()*d*.84,b=(random()-.5)*w*1.7;
   const size=.08+random()*.22,first=pos.length/3;
   for(const t of [0,.5,1])for(const sign of [-1,1]){
    const s=a+t*size;
    const [x,z]=point(s,b+sign*(.008+.019*sin(t*Math.PI)));
    const y=mix(top+.013,.045,step(0,1,s/d))-.085*step(-.13,.35,shore.depth(x,z));
    pos.push(x,y,z);colors.push(.76,.99,.96,t===.5?.69:.09);
   }
   for(let k=0;k<4;k+=2){
    const n=first+k;
    idx.push(n,n+2,n+3,n,n+3,n+1);
   }
  }
 }
 // Bağlı teknelerin çevresinde kırılıp sönen halkalar.
 for(const boat of area.boats){
  const [w,h]=boat.size,scale=boat.scale??1,c=cos(boat.yaw),s=sin(boat.yaw);
  for(let j=0;j<11;j++){
   const a=random()*tau,delta=.19+random()*.72;
   let previous=false;
   for(let k=0;k<=8;k++){
    const t=a+delta*(k/8),f=.95+(j%3)*.096+.026*sin(7*t);
    const type=boat.original??boat.asset;
    const broad=type==='galley'?.225:type==='raft'?.48:.37;
    const dx=cos(t)*w*broad*scale*f,dz=sin(t)*h*.385*scale*f;
    const x=boat.x+dx*c+dz*s,z=boat.z+dz*c-dx*s;
    if(shore.depth(x,z)<.09){previous=false;continue}
    const id=pos.length/3;
    for(const sign of [-1,1]){
     const spread=sign*(.019+random()*.04);
     pos.push(x+(cos(t)*c+sin(t)*s)*spread,-.017,z+(sin(t)*c-cos(t)*s)*spread);
     colors.push(.67,.95,.94,.54*sin(k*Math.PI/8));
    }
    if(previous)idx.push(id-2,id-1,id,id,id-1,id+1);
    previous=true;
   }
  }
 }
 if(marsh){
  // Küçük nilüfer öbekleri su çizgisinin hemen üstünde.
  for(let i=0;i<16;i++){
   const u=(random()-.5)*60,h=.58+random()*1.56;
   for(let l=0;l<8;l++){
    const a=u+random()-.5,d=shore.left(a)+h+random()*.56;
    const [x,z]=shore.point(a,d),r=.047+random()*.109,base=pos.length/3;
    const offset=random()*tau;
    tint.set(l%3===1?0xaebb5c:0x84964a);
    pos.push(x,-.019,z);colors.push(tint.r,tint.g,tint.b,1);
    for(let k=0;k<=7;k++){
     const b=offset+tau*.88*k/7;
     pos.push(x+r*cos(b),-.015,z+r*sin(b));colors.push(tint.r,tint.g,tint.b,1);
     if(k)idx.push(base,base+k+1,base+k);
    }
    if(l===0){
     for(let k=0;k<6;k++){
      const b=k*tau/6,tip=pos.length/3;
      pos.push(x-.022*cos(b),-.008,z-.022*sin(b),
       x+.070*sin(b),.034,z-.070*cos(b),x+.022*cos(b),-.008,z+.022*sin(b));
      colors.push(1,.56,.19,1,1,.92,.87,1,1,.65,.37,1);
      idx.push(tip,tip+1,tip+2);
     }
    }
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',vertexColor(T,colors,4));
 geo.setIndex(idx);geo.computeVertexNormals();
 const material=new T.MeshStandardMaterial({
  vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,
  emissive:time==='sunset'?0xcf873c:0x75aca9,emissiveIntensity:time==='night'?.2:.65
 });
 material.forceSinglePass=true;
 const mesh=new T.Mesh(geo,material);
 mesh.name='Köpük, nilüfer ve yansımalar';mesh.receiveShadow=true;mesh.renderOrder=-1;
 return mesh;
}

export function waterBodies(T,area,water){
 const sun=area.noise(23,19)*20-10;
 return [surface(T,area,water,sun),ripples(T,area,sun)];
}
