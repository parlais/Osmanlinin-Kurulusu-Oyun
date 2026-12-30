// Kıyı kentlerinde ortak kullanılan kâgir bileşenler. +Z ana giriş yönü.
import {stone,baseStone,lightStone,brick,timber,tile,slate} from '../geometri.mjs';
const {PI:pi,sin,cos,ceil,hypot}=Math,tau=pi*2;
export function coastParts(k,p,h){
 const {at,box,face,panel,beam,rod,cyl}=k;
 const {arch,door}=p;
 const {archWindow}=h;
 const honey={...stone,tint:0xf6ddbc,base:0xd3ad75,size:2.27};
 const gray={...stone,tint:0xd5d9d6,base:0xada396,size:2.27};
 const russet={...tile,tint:0xe7c9ac,base:0xb54e30,size:2.56};
 const pale={...lightStone,size:2.008};
 const chalk=0xf9deb1;
 // Bir köşe boyunca duvarın dış yüzüne yerel +Z doğrultusunda parça yerleştir.
 function edge(a,b,fn,y=0){
  const dx=b[0]-a[0],dz=b[1]-a[1];
  at((a[0]+b[0])/2,y,(a[1]+b[1])/2,-Math.atan2(dz,dx),()=>fn(hypot(dx,dz)));
 }
 function oval(x,y,z,rx,ry,border,col=chalk,n=12){
  const q=(j,d)=>[x+(rx+d)*sin(tau*j/n),y+(ry+d)*cos(tau*j/n),z];
  for(let j=0;j<n;j++)face(q(j,0),q(j+1,0),q(j+1,border),q(j,border),col);
 }
 function rose(x,y,z,r,n=8){
  const q=(j,t,dz)=>[x+r*t*sin(tau*j/n),y+r*t*cos(tau*j/n),z+dz];
  for(let j=0;j<n;j++){
   for(let m=0;m<2;m++)face(q(j+.5*m,.967,.012),q(j+.5*m+.5,.967,.012),[x,y,z+.012],null,0x372d29);
   face(q(j-.099,.918,.042),q(j+.099,.918,.042),q(j+.173,.198,.042),q(j-.173,.198,.042),chalk);
   const a=q(j+.5,.581,.039);
   oval(...a,.182*r,.182*r,.078*r,chalk,7);
  }
  oval(x,y,z+.044,r*.134,r*.134,r*.078,chalk);
  oval(x,y,z+.048,r*.875,r*.875,r*.179,chalk,2*n);
  oval(x,y,z+.047,r*1.026,r*1.026,r*.063,0xa68864,2*n);
 }
 function pointed(x,y,z,w,height,ornate=false,mat=pale){
  const rise=w*.723,b=y+height-rise,r=w/2,t=w*.104;
  const q=(j,a,dz)=>{
   const v=pi*j/8,c=cos(v);
   return [x-(r+a)*c,b+(rise+a)*sin(v)*(1-.279*Math.abs(c)),z+dz];
  };
  const glass=0x302823;
  panel([x-r,y,z+.016],[x+r,y,z+.016],[x+r,b,z+.016],[x-r,b,z+.016],glass);
  for(let i=0;i<8;i++){
   face(q(i,0,.016),q(i+1,0,.016),[x,b-.019,z+.016],null,glass);
   face(q(i,0,.035),q(i+1,0,.035),q(i+1,t,.035),q(i,t,.035),mat,[[.03,.085],[.183,.085],[.183,.137],[.03,.137]],i%2?.96:1);
  }
  for(let s of [-1,1])panel([x+s*r,y,z+.035],[x+s*(r+t),y,z+.035],[x+s*(r+t),b,z+.035],[x+s*r,b,z+.035],mat);
  box(x,y-.013,z+.016,w+t*3,.116,.163,mat);
  if(!ornate)return;
  const u=w*.039;
  function bar(x0,y0,x1,y1,a=u/2,col=chalk){
   const l=hypot(x1-x0,y1-y0),dx=(y1-y0)*a/l,dy=(x0-x1)*a/l;
   face([x0-dx,y0-dy,z+.052],[x1-dx,y1-dy,z+.052],[x1+dx,y1+dy,z+.052],[x0+dx,y0+dy,z+.052],col);
  }
  for(let i=1;i<4;i++)bar(x-r,y+(b-y)*i/4,x+r,y+(b-y)*i/4,u*.26,0x896b55);
  bar(x,y,x,b+.38*rise);
  for(let s of [-1,1]){
   const ax=x+s*r*.5;
   for(let t of [-1,1]){
    bar(ax+t*r*.5,b-.086*w,ax+t*r*.324,b+.091*w);
    bar(ax+t*r*.324,b+.091*w,ax,b+.239*w);
   }
  }
  oval(x,b+.419*rise,z+.056,w*.106,w*.106,u*1.14,chalk,10);
  for(let s of [-1,1])oval(x+s*w*.199,b+.49*rise,z+.056,w*.049,w*.053,u*.758,chalk,7);
 }
 // Tozlu kiremit yüzeylerini atlas sınırında keserek aynı sıra aralığını koru.
 // Alınlık taşları da duvar dokusunu bozmadan daralan şeritlerden oluşur.
 function gable(x,y,z,w,d,rise,mat=stone,col=russet,over=.184){
  const ridge=col===slate?0x5b5a5b:0xa24e2c;
  for(let s of [-1,1]){
   const r=(w/2+over)*s,L=d/2+over;
   const u=x+r;
   panel([u,y,z-L],[u,y,z+L],[x,y+rise,z+L],[x,y+rise,z-L],col);
   box(u,y-.047,z,.114,.102,2*L+.098,timber);
   const f=z+s*d/2;
   const span=w/2,rows=ceil(rise/(mat?.size||2));
   if(mat)for(let j=0;j<rows;j++){
    const q=(l,t)=>[x+t*span*(1-l/rows),y+rise*l/rows,f];
    if(j+1===rows)face(q(j,-1),q(j,1),q(j+1,0),null,mat,[[0,0],[1,0],[.5,.847]]);
    else panel(q(j,-1),q(j,1),q(j+1,1),q(j+1,-1),mat);
   }
   for(let t of [-1,1]){
    beam([x+t*(span+over),y,f+s*over],[x,y+rise,f+s*over],.121,ridge);
    beam([x+t*span,y-.032,f+s*.051],[x,y+rise-.076,f+s*.051],.14,pale);
   }
  }
  rod([x,y+rise,z-d/2-over-.062],[x,y+rise,z+d/2+over+.062],.104,ridge,8);
 }
 // Çokgen örtüler, kiremit saçaklar ve yarım çokgen koro bölümleri.
 function facetRoof(x,y,z,r,h,n,col=russet,rotate=0,partial=false){
  const line=col===slate?0x645f58:0x9a472b;
  for(let j=0;j<(partial?n/2:n);j++){
   const q=(i,t)=>[x+sin(i*tau/n+rotate)*r*(1-t),y+t*h,z+cos(i*tau/n+rotate)*r*(1-t)];
   const rows=ceil(hypot(r,h)/2.58);
   for(let l=0;l<rows;l++){
    const a=l/rows,b=(l+1)/rows,w=Math.min(1,sin(pi/n)*r*(1-a)/2.58),u=.5*w*(1-b)/(1-a);
    face(q(j,a),q(j+1,a),q(j+1,b),l+1===rows?null:q(j,b),col,[[.5-w*.5,0],[.5+w*.5,0],[.5+u,1],[.5-u,1]]);
   }
   beam(q(j,0),q(j,1),.064,line);
   beam(q(j,0),q(j+1,0),.096,timber);
  }
 }
 function apse(x,z,r,y,h,n=5,mat=stone,col=russet,gothic=true){
  at(x,0,z,pi,()=>{
   const q=j=>[r*sin(pi*j/n-pi*.5),r*cos(pi*j/n-pi*.5)];
   for(let j=0;j<n;j++){
    edge(q(j),q(j+1),w=>{
     panel([-w/2,0,0],[w/2,0,0],[w/2,y,0],[-w/2,y,0],mat);
     box(0,.198,.023,w+.052,.399,.089,baseStone);
     box(0,y-.109,.013,w+.103,.187,.178,pale);
     if(gothic){
      pointed(0,y*.284,.009,w*.526,y*.616,w>.97);
      box(0,y*.244,.023,w+.061,.121,.121,baseStone);
     }else{
      archWindow(0,y*.321,.019,w*.496,y*.526,brick);
      for(const t of [.24,.904])box(0,t*y,.019,w+.091,.104,.115,brick);
     }
    });
    const [u,v]=q(j);
    if(gothic&&j)at(u,0,v,j*pi/n-pi*.5,()=>pier(0,0,y*.977,.236,.382));
   }
   facetRoof(0,y,0,r+.163,h,n*2,col,-pi*.5,true);
  });
 }
 function pier(x,z,H,w=.376,d=.589,mat=stone){
  for(let j=0;j<3;j++){
   const t=d*(1-.169*j),y=(j+.5)*H/3;
   box(x,y,z+t/2-.085,w,H/3,t,mat);
   box(x,y-H/6+.076,z+t/2-.085,w+.095,.149,t+.111,baseStone);
   beam([x,y+H/6-.125,z+t-.05],[x,y+H/6+.092,z+t*.534-.096],w+.049,pale,.082);
  }
 }
 function gateCarving(x,y,z,w,height,crest=false){
  const rise=w*.66,a=y+height-rise,open=height-rise;
  for(let j=0;j<3;j++){
   const t=.128*j,b=w/2+t+.032;
   arch(x,a,z+.042+j*.071,w+.253*j,rise+t,.141,.19,j===1?baseStone:pale,false,true,10);
   for(let s of [-1,1]){
    cyl(x+s*b,y+open/2,z+.044+j*.071,.087,open,pale,7);
    for(let q of [.096,open-.091])box(x+s*b,y+q,z+.069+j*.071,.21,.189,.238,baseStone);
   }
  }
  if(crest){
   for(let s of [-1,1]){
    const q=x+s*(w/2+.586),b=y+height+.992;
    beam([q,a+.178,z+.131],[x,b,z+.131],.161,pale);
    beam([q,a+.341,z+.131],[x,b+.159,z+.131],.071,baseStone);
    box(q,y+(open+.311)/2,z+.198,.233,open+.303,.308,pale);
    cyl(q,a+.679,z+.195,.173,.821,pale,5,.017);
   }
   rose(x,y+height+.552,z+.199,.198,6);
  }
 }
 function portal(x,y,z,w,height,crest=false){
  const rise=w*.66;
  pointed(x,y,z+.016,w,height,false,baseStone);
  door(x,y+.059,z+.051,w-.18,height-rise-.166,false,true);
  gateCarving(x,y,z+.1,w,height,crest);
 }
 // Tek sıra revak, kemer kalınlığı eğriyi takip eder.
 function arcade(x,y,z,w,H,count,pointed=true,mat=stone){
  const run=w/count,depth=.304,s=run*.155,span=run-s;
  const rise=Math.min(span*.574,H*.387),low=H-rise-.11;
  for(let j=0;j<=count;j++){
   const a=x-w/2+j*run;
   box(a,y+low/2,z,s,low,depth,mat);
   for(let h of [.106,low-.074])box(a,y+h,z,s+.109,.152,depth+.127,pale);
  }
  for(let j=0;j<count;j++){
   const a=x-w/2+(j+.5)*run;
   const q=(l,d,r=0,flat=false)=>{
    const v=l*pi/8,c=cos(v);
    return [a-(span*.5+r)*c,flat?y+H:y+low+(rise+r)*sin(v)*(pointed?1-.263*Math.abs(c):1),z+d];
   };
   for(let i=0;i<8;i++){
    for(let d of [-depth/2,depth/2]){
     face(q(i,d),q(i+1,d),q(i+1,d,0,true),q(i,d,0,true),mat,[[.15,.28],[.246,.28],[.246,.548],[.15,.548]]);
    }
    const d=depth/2+.014;
    face(q(i,d),q(i+1,d),q(i+1,d,.125),q(i,d,.125),pale);
    panel(q(i,-d),q(i+1,-d),q(i+1,d),q(i,d),baseStone);
   }
  }
  box(x,y+H,z,w+.26,.124,.438,pale);
 }
 return {honey,gray,russet,pale,chalk,edge,oval,rose,pointed,gable,facetRoof,apse,pier,gateCarving,portal,arcade};
}
