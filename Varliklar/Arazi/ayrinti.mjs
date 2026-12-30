import {abs,cos,floor,max,min,mix,sequence,sin,step,tau,vertexColor} from './alan.mjs';

// Bütün küçük parçalar üç toplu çizimde. Birikmiş performans maliyeti her
// kent için sınırlıdır. Taneler ve yapraklar tek tek Object3D değildir.
function batch(T,name,limit){
 const pos=[],color=[],uv=[],index=[],tone=new T.Color();
 const room=n=>index.length+3*n<=3*limit;
 function v(x,y,z,hex,shade=1,u=0,v=0){
  const i=pos.length/3;
  if(hex.isColor)tone.copy(hex);else tone.setHex(hex);
  pos.push(x,y,z);color.push(tone.r*shade,tone.g*shade,tone.b*shade);
  uv.push(u,v);
  return i;
 }
 const face=(a,b,c)=>index.push(a,b,c);
 function finish(map=null,twoSided=false,foliage=false){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',vertexColor(T,color));
  if(map)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(index);geo.computeVertexNormals();
  // Çimenlerin ince kıvrımlarında üstten gelen ışığı dağıt.
  if(foliage){
   const normals=geo.attributes.normal;
   for(let i=0;i<normals.count;i++){
    const x=.45*normals.getX(i),z=.45*normals.getZ(i);
    normals.setXYZ(i,x,Math.sqrt(1-x*x-z*z),z);
   }
  }
  const material=new T.MeshStandardMaterial({
   vertexColors:true,map,side:twoSided?T.DoubleSide:T.FrontSide,roughness:1,flatShading:!foliage
  });
  const mesh=new T.Mesh(geo,material);
  mesh.name=name;mesh.receiveShadow=true;mesh.castShadow=!foliage;
  return mesh;
 }
 return {v,face,finish,room};
}

function stones(T,area,atlas,options){
 const {space,road,depth,shore,snow,sand,crag,noise,marsh}=area;
 const rand=sequence(area.seed+227);
 const frost=batch(T,'Kaya yüzlerindeki kar',3800);
 const rock=batch(T,'Kayalıklar, ıslak kıyı ve aşınmış kireçtaşı',options.compact?11200:21300);
 const palette=atlas?
  sand?[0xfaa87a,0xffc780,0xe2b597]:snow?[0x9bafba,0x8699a7,0x8799a6]:[0xe8decd,0xb7b5a9,0xccc0b6,0xe1ded4]:
  sand?[0xcc8b54,0xdca669]:snow?[0x777d87,0x8a989e]:[0xb4a793,0x979383,0xb1a79a];
 const choose=a=>a[floor(rand()*a.length)];
 const texture=atlas?new T.Texture(atlas):null;
 if(texture){
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;texture.needsUpdate=true;
  texture.name='Kireçtaşı';texture.userData.mimeType='image/jpeg';
 }

 // Üç düzensiz halka hacimli bir yüzü, iki halka sahil çakılını kurar.
 function boulder(x,z,radius,tall,aspect,rotation,tint,detail){
  const y=area.floor(x,z),n=detail?6:4,rings=detail?3:2;
  if(!rock.room((rings*2-1)*n))return;
  area.dark(x,z,radius*1.73,detail?.36:.26);
  if(radius>.28)area.outcrops.push({id:radius>1.25?'boulder':'rock',x,z,r:radius});
  const qa=rand()*.56-.28,qb=rand()*.3-.15,qc=rand()*.26-.13;
  const ax=cos(rotation),az=sin(rotation),sz=aspect*radius;
  const tintShift=mix(.84,1.27,rand()),wet=step(-.18,.22,depth(x,z));
  const top=snow&&tall>.19?0xffffff:tint;
  const points=[];
  for(let i=0;i<n;i++){
   const a=(i+(rand()-.5)*.37)*tau/n,k=.84+rand()*.28;
   const dx=cos(a)*k,dz=sin(a)*k;
   points.push({dx,dz,k,shade:.83+rand()*.25});
  }
  const ids=[],cap=[],snowTop=[];
  const snowcap=snow&&tall>.15&&frost.room(n);
  for(let ring=0;ring<rings;ring++){
   const t=ring/(rings-1),row=[],upper=ring===rings-1;
   const stamp=rand();
   for(let i=0;i<=n;i++){
    const {dx,dz,k,shade}=points[i%n];
    const f=(t===0?1:t===1?.59:.92)*(.92+.08*sin(stamp*8+(i%n)));
    const u=(dx*f+qa*t)*radius,v=(dz*f+qb*t)*sz;
    const vx=x+ax*u-az*v,vz=z+az*u+ax*v;
    const h=y+tall*(t===0?-.51:t+.31*(k-1)+qc*dx-.11*stamp);
    const col=t===1?top:tint,sh=tintShift*(.54+t*.62)*(1-wet*.41)*shade;
    row.push(rock.v(vx,h,vz,col,sh,.518+.464*i/n,.026+.40*t+.034*stamp));
    if(upper&&i<n){
     cap.push(rock.v(vx,h,vz,col,sh,.75+.18*dx,.25+.18*dz));
     if(snowcap)snowTop.push(frost.v(vx,h+.016,vz,0xf1f4f7,.99));
    }
   }
   ids.push(row);
   if(ring){
    const prev=ids[ring-1];
    for(let i=0;i<n;i++){
     const j=i+1;
     rock.face(prev[i],row[i],row[j]);rock.face(prev[i],row[j],prev[j]);
    }
   }
  }
  const tip=rock.v(x+qa*radius,y+tall*1.02,z+qb*sz,top,tintShift*(1-wet*.33),.75,.36);
  const peak=snowcap?frost.v(x+qa*radius,y+tall*1.02+.06,z+qb*sz,0xe9f1f1,1.03):0;
  for(let i=0;i<n;i++){
   rock.face(tip,cap[(i+1)%n],cap[i]);
   if(snowcap)frost.face(peak,snowTop[(i+1)%n],snowTop[i]);
  }
 }
 function free(x,z,r){
  return space(x,z).free>r+.04&&road(x,z)>r-.12;
 }
 // Değirmen oluğunun iki ucundaki taşları kıyıya kadar sürdür.
 for(const {point,d,w,top} of area.channels){
  const n=Math.ceil(d/.31);
  for(const sign of [-1,1])for(let k=0;k<n;k++){
   const t=(k+.5)/n,a=d*t,b=sign*w*(1.08+.21*t*t);
   const [x,z]=point(a,b);
   const h=top*(1.87-t)+.09;
   boulder(x,z,.21+.044*rand(),h,.94,rand()*tau,choose(palette),true);
  }
 }
 // Çakıllar önce kıyıya serilir. Liman ve köprünün destekleri boş kalır.
 if(shore){
  for(let arm=0;arm<(shore.river?2:1);arm++){
   const side=arm?-1:1;
   for(let group=0;group<(shore.river?39:73);group++){
    const u=(rand()-.5)*78,cluster=(rand()-.35)*2;
    const large=rand()<.25;
    const n=large?5:3;
    for(let j=0;j<n;j++){
     const a=u+(rand()-.5)*1.7,v=(arm?shore.right(a):shore.left(a))+side*(cluster+(rand()-.5)*1.55);
     const [x,z]=shore.point(a,v),r=large&&j===0?.31+rand()*.66:.055+rand()*.21;
     if(free(x,z,r))boulder(x,z,r,r*(.32+rand()*.76),.54+rand()*.45,rand()*tau,choose(palette),r>.3);
    }
   }
  }
 }
 // Kaya yüzleri, geçitte daha yüksek ve aynı doğrultuda kırılmış.
 const groups=crag?56:sand?18:marsh?17:29;
 for(let i=0;i<groups;i++){
  const angle=rand()*tau,dx=cos(angle),dz=sin(angle);
  const norm=max(abs(dx)/32,abs(dz)/26);
  let scale=1+rand()*.71;
  if(crag)scale-=.08;
  const cx=dx*scale/norm,cz=dz*scale/norm,alignment=crag?.35:angle*.27;
  if(depth(cx,cz)>-.25)continue;
  const strength=crag?1.5:.91;
  for(let j=0;j<8;j++){
   const x=cx+rand()*5-2.5,z=cz+rand()*5-2.5;
   const r=(.28+rand()**2*1.62)*strength;
   if(!free(x,z,r)||depth(x,z)>-.12)continue;
   const h=r*(.43+rand()*.67)*(crag?1.4:.8);
   const pad=max(abs(x)-32,abs(z)-26);
   const cap=max(1,.3*pad+1);
   boulder(x,z,r,min(h,cap),.44+rand()*.53,alignment+rand()*.4,choose(palette),true);
  }
 }
 // Çayırdaki küçük taşlar ve yol omuzlarında yüzeye çıkan çakıllar.
 for(let i=0;i<840&&rock.room(12);i++){
  const x=(rand()-.5)*68,z=(rand()-.5)*56;
  if(depth(x,z)>.1)continue;
  const lane=road(x,z),site=space(x,z);
  if(site.free<.18||lane<-.32)continue;
  const verge=lane<.35;
  if(!verge&&noise(x*.23,z*.28)<.53)continue;
  const radius=verge?.047+.08*rand():.07+.19*rand();
  const count=verge?2:3;
  for(let j=0;j<count;j++){
   const px=x+(rand()-.5)*.53,pz=z+(rand()-.5)*.53,r=radius/(1+j*.73);
   if(space(px,pz).free<r||road(px,pz)<-.49)continue;
   boulder(px,pz,r,r*(.24+.46*rand()),.62+rand()*.34,rand()*tau,choose(palette),false);
  }
 }
 return [rock.finish(texture),frost.finish()];
}

const blades={
 forest: [0x62883d,0x9aa637,0xacb247,0xc6b552,0x4b712e],
 coast: [0x717a2e,0x96973e,0xaf9f3e,0x4d763e,0xc9b957],
 steppe:[0xc39349,0xb7ae4e,0xb58632,0xe3be5d,0x7b8139],
 winter:[0xb4895d,0xc4b07c,0xa7874d,0x93673e,0xd7bb85],
 marsh:[0x4a8149,0x7f9b3f,0x799d66,0x60762f,0xa1ac52],
 desert:[0xc38c48,0xb5a352,0xa77e3c,0x8d7438,0xb29c52],
 mediterranean:[0x828745,0x9c983b,0x769040,0xbc9833,0xcdac51]
};

function growth(T,area,options){
 const {noise,shore,space,depth,road,snow,sand,marsh}=area;
 const rand=sequence(area.seed+1021);
 const plants=batch(T,'Yaban çiçekleri, sazlar ve başaklar',options.compact?14700:30000);
 const leaf=blades[area.biome]||blades.forest;
 const pick=a=>a[floor(rand()*a.length)];
 const flowers=[0xffca3d,0xffdda4,0xfff4cf,0xd13423,0xb058ad];
 const tint=new T.Color();
 function tuft(x,z,r,pigment,reed=false,bloom=false){
  const y=area.floor(x,z)-.018;
  const color=tint.setHex(pigment),stems=reed?10:6;
  const angle=rand()*tau;
  if(!plants.room(stems*3+8))return;
  area.dark(x,z,r*1.18,.19);
  for(let j=0;j<stems;j++){
   const a=angle+j*2.39,dx=cos(a),dz=sin(a),base=r*(.12+rand()*.38);
   const h=r*(.44+rand()*.72),w=r*(reed?.079:.146),bend=r*(reed?.23:.54);
   const u=x+dx*base,v=z+dz*base;
   const hi=1.32+rand()*.54;
   const l=plants.v(u-dz*w,y,v+dx*w,color,.48);
   const p=plants.v(u+dz*w,y,v-dx*w,color,.52);
   const end=plants.v(u+dx*bend+r*.19,y+h,v+dz*bend,color,hi);
   if(reed||r>.39){
    const mx=u+dx*bend*.24,mz=v+dz*bend*.29;
    const q=plants.v(mx-dz*w*.69,y+h*.62,mz+dx*w*.69,color,.78);
    const t=plants.v(mx+dz*w*.69,y+h*.62,mz-dx*w*.69,color,.88);
    plants.face(p,l,t);plants.face(t,l,q);plants.face(t,q,end);
   }else plants.face(p,l,end);
  }
  if(bloom){
   const h=y+r*1.16,shift=r*.14,s=r*.25;
   const a=plants.v(x-r*.06,y,z,0x52642b,.62);
   const b=plants.v(x+r*.06,y,z,0x52642b,.67);
   const c=plants.v(x+shift,h,z,0xffb927,1.07);
   plants.face(a,b,c);
   const count=6,list=[];
   for(let i=0;i<count;i++){
    const theta=i*tau/count;
    list.push(plants.v(x+shift+cos(theta)*s,h+s*(i%2?.25:.67),z+sin(theta)*s,bloom,1.34));
   }
   for(let i=0;i<count;i++)plants.face(c,list[(i+1)%count],list[i]);
  }
 }

 function empty(x,z,r){
  // Saz ve çiçeklerin eğilen uçlarını da dar nesnelerden uzak tut.
  return space(x,z).free>r*1.32+.22&&road(x,z)>r*.35-.12;
 }
 if(shore){
  const arms=shore.river?2:1;
  for(let arm=0;arm<arms;arm++)for(let i=0;i<(marsh?44:15);i++){
   const u=(rand()-.5)*72,v=(arm?shore.right(u):shore.left(u))+(arm?1:-1)*rand()*.72;
   for(let j=0;j<(marsh?6:4);j++){
    const [x,z]=shore.point(u+rand()*1.65-.8,v+rand()*.87-.33);
    const r=(marsh?.53:.29)*(.71+rand());
    if(depth(x,z)>.46||!empty(x,z,r))continue;
    tuft(x,z,r,pick(leaf),true);
   }
  }
 }
 const sparse=sand||snow;
 const limit=sparse?175:970;
 for(let i=0;i<limit&&plants.room(30);i++){
  const cx=(rand()-.5)*78,cz=(rand()-.5)*66;
  if(noise(cx*.23,cz*.29)<.26||depth(cx,cz)>1)continue;
  const flower=!sparse&&rand()<.24?pick(flowers):false;
  const c=pick(leaf),wide=rand()>.74,m=wide?7:4;
  const tall=(sparse?.26:.21)+.14*rand();
  for(let j=0;j<m;j++){
   const x=cx+(rand()-.5)*(wide?2.15:1.21),z=cz+(rand()-.5)*1.2;
   const r=tall*(.52+.83*rand());
   if(depth(x,z)>.18||!empty(x,z,r))continue;
   tuft(x,z,r,rand()<.21?pick(leaf):c,false,rand()<.52?flower:false);
  }
 }
 return plants.finish(null,false,true);
}

export function details(T,area,atlas,options){
 area.outcrops=[];
 const meshes=[...stones(T,area,atlas,options),growth(T,area,options)];
 return meshes.filter(m=>m.geometry.index.count);
}
