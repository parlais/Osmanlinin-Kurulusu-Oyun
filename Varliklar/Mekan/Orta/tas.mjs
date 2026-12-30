import {stone,lightStone,baseStone,brick,slate} from '../geometri.mjs';
import {tau,cos,sin} from '../Ek/ortak.mjs';
export const andezit={...stone,base:0xc6a696,tint:0xf2dce1,size:2.58};
export const boz={...baseStone,base:0x907b71,tint:0xc1b8bc,size:2.39};
export const gul={...stone,base:0xce9880,tint:0xf4cbc0,size:2.62};
export const mermer={...lightStone,base:0xefdcc2,tint:0xfff5e8,size:3.32};
export const kiremit={...brick,base:0xb7552e,tint:0xeecfb8,size:1.89};
export const kursun={...slate,base:0x726c6b,tint:0x90878c};
export function bezeme(k){
 const {box,face,pick,rnd,rod}=k;
 // Farklı boylarda devşirme bloklar. Büyük duvarın ayrıntıları tek atlası paylaşır.
 function devsirme(w,y,h,rows,origin=0){
  const dh=h/rows;
  for(let j=0;j<rows;j++){
   let x=origin-w/2;
   const end=origin+w/2;
   while(x<end-.07){
    const a=Math.min(end-x,.52+rnd()*.84);
    if(rnd()<.41&&a>.21)box(x+a*.5,y+(j+.5)*dh,.021,a-.027,dh-.033,.067,pick([boz,gul,mermer,andezit,andezit,stone]));
    x+=a;
   }
  }
 }
 function rozet(x,y,z,r){
  box(x,y,z,2.4*r,2.4*r,.083,mermer);
  rod([x,y,z+.041],[x,y,z+.063],r,boz,12);
  for(let i=0;i<8;i++){
   const a=i*tau/8;
   const q=(d,b,v)=>[x+d*r*sin(a+b),y+d*r*cos(a+b),z+v];
   face(q(.08,0,.087),q(.56,.288,.071),q(.956,0,.082),q(.56,-.288,.071),0xf5d6a5);
  }
 }
 return {devsirme,rozet};
}
