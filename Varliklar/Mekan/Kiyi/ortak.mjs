// C paftaları için ortak taş işçiliği ve ahşap ayrıntılar.
import {stone,baseStone,lightStone,brick,boards,timber,oak,iron,black,scarlet,cream} from '../geometri.mjs';
export const limestone={...stone,size:2.06,tint:0xffecd1,base:0xddc49a};
export const ashlar={...baseStone,size:2.21,tint:0xe0d4c2,base:0xb9a182};
export const clay={...brick,size:2.54,tint:0xe6c8b4,base:0xac593c};
const {PI:pi}=Math;
export function details(k,p,h){
 const {at,box,cyl,beam,face,panel,rod}=k;
 const {arch}=p;
 function shield(x,y,z,size=1,col=scarlet){
  at(x,y,z,0,()=>{
   for(const [w,v,m] of [[.384,.026,lightStone],[.298,.048,col]]){
    face([-w,.369,v],[w,.369,v],[w,-.133,v],[-w,-.133,v],m);
    face([-w,-.133,v],[w,-.133,v],[0,-.477*w/.384,v],null,m);
   }
   box(0,.028,.063,.091,.654,.026,cream);
   box(0,.098,.064,.559,.089,.032,cream);
   box(0,.434,.017,.907,.137,.151,lightStone);
  },size);
 }
 function slit(x,y,z,w=.158,H=.741,mat=lightStone,round=false){
  const t=.35*w;
  box(x,y+H*.5,z+.009,w,H,.04,black);
  for(let a of [-1,1]){
   box(x+a*(w+t)*.5,y+H*.5,z+.018,t,H+.054,.067,mat);
   if(!round||a<0)box(x,y+H*(1+a)*.5,z+.027,w+t*3,.074,.1,mat);
  }
  if(round)arch(x,y+H,z+.018,w,w*.49,t,.093,mat,false,false,6);
 }
 function notches(x,y,z,len,n,depth=.394,mat=limestone,H=.562){
  const step=len/n;
  box(x,y-.116,z,len,.243,depth,mat);
  for(let j=0;j<n;j++){
   const u=x+step*(j+.5-n*.5);
   box(u,y+H*.49,z,step*.574,H,depth,mat);
   box(u,y+H,z,step*.612,.063,depth+.049,lightStone);
  }
 }
 function ringwall(x,z,y,r,n,H=.503,col=limestone,brackets=false){
  const d=Math.min(.427,r*.219),w=(r-d/2)*2*Math.tan(pi/n);
  cyl(x,y-.124,z,r,.247,col,n);
  for(let j=0;j<n;j++)at(x,0,z,(j+.5)*2*pi/n,()=>{
   box(0,y+H*.46,r-d*.55,w*.586,H,d,col);
   box(0,y+H*.99,r-d*.55,w*.628,.079,d+.031,lightStone);
   if(brackets){
    box(0,y-.356,r-.239,w*.307,.248,.411,ashlar);
    beam([0,y-.753,r-.521],[0,y-.322,r-.163],w*.254,limestone,.197);
   }
  });
 }
 // Dış duvar, tabanı açılan taş gömlek ve ayrı döşeme. Saat yönünde köşe dizisi.
 function mass(pts,y,H,col=limestone,flare=1,top=ashlar){
  let x=0,z=0;
  for(const q of pts){x+=q[0]/pts.length;z+=q[1]/pts.length}
  const q=(i,t)=>[x+(pts[i][0]-x)*(t?1:flare),y+(t?H:0),z+(pts[i][1]-z)*(t?1:flare)];
  for(let j=0;j<pts.length;j++){
   const l=(j+1)%pts.length;
   panel(q(j,0),q(l,0),q(l,1),q(j,1),col);
   face(q(j,1),q(l,1),[x,y+H,z],null,top);
   face(q(l,0),q(j,0),[x,y,z],null,baseStone);
  }
 }
 function corbels(x,z,w,d,y,n=7,mat=limestone){
  h.both(x,z,w,d,L=>{
   for(let j=0;j<n;j++){
    const v=(j+.5-n*.5)*L/n;
    box(v,y-.307,.115,.214,.278,.314,mat);
    box(v,y-.103,.178,.264,.196,.422,lightStone);
   }
  });
  box(x,y-.017,z,w+.789,.207,d+.789,ashlar);
 }
 function leaves(w,H,z,angle=.36){
  for(let a of [-1,1])at(a*(w/2-.045),.053,z,a*angle,()=>{
   const len=w*.487;
   for(let i=0;i<6;i++)box(0,H/2,(i+.5)*len/6,.122,H,len/6-.008,i%2?oak:boards);
   beam([0,.144,.08],[0,H-.144,len-.08],.16,timber,.117);
   for(let u of [.15,.8]){
    box(0,u*H,len/2,.174,.143,len,iron);
    for(let i=0;i<3;i++)rod([-.112,u*H,(.227+i*.31)*len],[.112,u*H,(.227+i*.31)*len],.047,0x9f8154,6);
   }
  });
 }
 function wing(a,x,z,w,H,d,mat=limestone,angle=0){
  at(a*x,0,z,a*angle,()=>{
   box(a*w/2,H/2,0,w,H,d,mat);
   box(a*w/2,.349,0,w,.698,d+.153,baseStone);
   box(a*w/2,H-.8,0,w,.109,d+.064,lightStone);
   notches(a*w/2,H+.183,(d-.341)/2,w,Math.round(w/.871),.36,mat);
   slit(a*w*.619,H-.96,d*.5,.117,.572);
  });
 }
 return {shield,slit,notches,ringwall,mass,corbels,leaves,wing};
}
