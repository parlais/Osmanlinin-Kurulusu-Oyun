// Trakya paftalarının kapı, tuğla kubbe, beşik tonoz ve şantiye öğeleri.
// Uzun eksen yerel Z, giriş yönü +Z. Bütün üretim sabit tohumla çalışır.
import {stone,baseStone,lightStone,boards,oak,timber,tile,rug,brick,brass,iron,black,slate} from '../geometri.mjs';
const {PI:pi,sin,cos,ceil}=Math;
export function craft(k,p,h,s){
 const {at,box,face,panel,beam,cyl,ring,sphere}=k;
 const {arch}=p;
 const {drum,canopy,belt,archWindow}=h;
 const paleBrick={...brick,base:0xcb7754,tint:0xffe6c7};
 function cross(x,y,z,a=.65){
  box(x,y+a/2,z,a*.101,a,a*.107,brass);
  box(x,y+a*.653,z,a*.62,a*.101,a*.112,brass);
  for(const sign of [-1,1])sphere(x+sign*a*.31,y+.653*a,z,a*.061,a*.072,a*.062,brass,6,3);
 }
 function leaves(x,y,z,w,H,angle=1.32){
  for(const sign of [-1,1])at(x+sign*w/2,y,z,sign*angle,()=>{
   for(let i=0;i<4;i++)box(-sign*w*(i+.5)/8,H/2,0,w/8-.009,H,.079,i%2?oak:boards);
   for(const j of [.133,.821]){
    box(-sign*w/4,H*j,.051,w*.479,.071,.053,iron);
    for(let i=0;i<3;i++)box(-sign*w*(i+.5)/6,H*j,.082,.027,.027,.023,brass);
   }
   ring(-sign*w*.395,H*.475,.078,.061,.014,brass,8,3,'xy');
  });
 }
 function openDoor(x,y,z,w,H){
  box(x,y+H/2,z+.022,w+.082,H,.067,black);
  for(const a of [-1,1])box(x+a*(w/2+.067),y+H/2,z+.072,.134,H,.178,timber);
  box(x,y+H+.07,z+.089,w+.39,.14,.222,oak);
  leaves(x,y+.047,z+.131,w,H-.085,1.19);
  box(x,y+.044,z+.604,w*.712,.029,1.179,rug);
 }
 function courses(x,z,w,d,H,mat=stone,ys=[.26,.62,.89]){
  box(x,H/2,z,w,H,d,mat);
  belt(x,z,w+.104,d+.09,[.147],baseStone,.287);
  belt(x,z,w,d,ys.map(t=>H*t),brick,.131);
  belt(x,z,w+.082,d+.083,[H-.081],lightStone,.139);
 }
 function redDome(x,y,z,r,H,n=8,mat=brick,finial=true,blind=[]){
  const top=y+H,cap=r*.615;
  cyl(x,y+.023,z,r+.149,.139,baseStone,n);
  cyl(x,y+H/2,z,r,H,mat,n);
  for(let i=0;i<n;i++)at(x,y,z,(i+.5)*2*pi/n,()=>{
   const a=r*cos(pi/n),w=2*r*sin(pi/n);
   if(!blind.includes(i))archWindow(0,H*.179,a+.013,w*.443,H*.624,lightStone,true,true);
   arch(0,.704*H,a+.013,w*.852,.221*H,.081,.148,paleBrick,false,false,6);
   cyl(-w/2,.384*H,a+.028,.064,.758*H,blind.length?brick:lightStone,6);
  });
  cyl(x,top-.012,z,r+.108,.143,brick,n);
  const q=(i,j)=>[x+(r+.098)*cos(j*pi/8)*sin(i*pi/n),top+cap*sin(j*pi/8),z+(r+.098)*cos(j*pi/8)*cos(i*pi/n)];
  for(let i=0;i<2*n;i++)for(let j=0;j<4;j++){
   face(q(i,j),q(i+1,j),q(i+1,j+1),j===3?null:q(i,j+1),s.russet,[[0,j*.2],[.36,j*.2],[.36,(j+1)*.2],[0,(j+1)*.2]],i%2?.96:1);
   if(i%2===0)beam(q(i,j),q(i,j+1),.048,0xb66036);
  }
  if(finial)cross(x,top+cap,z,r*.405);
 }
 function vault(x,y,z,w,d,rise,mat=tile,fill=stone){
  const n=12,q=(i,j)=>[x-w*.5*cos(pi*i/n),y+rise*sin(pi*i/n),z+d*.5*j];
  for(let i=0;i<n;i++){
   panel(q(i,-1),q(i+1,-1),q(i+1,1),q(i,1),mat,i%2?.947:1);
   for(let j of [-1,1]){
    face(q(i,j),q(i+1,j),[x,y-.024,z+d*.5*j],null,fill,[[.18,.12],[.34,.14],[.3,.43]]);
    beam(q(i,j),q(i+1,j),.085,mat===slate?h.trim:brick);
   }
  }
 }
 function leadDome(x,y,z,r,hgt,drumHeight,windowed=true){
  const n=r>=2.7?12:8;
  if(windowed)drum(x,y,z,r,drumHeight,n,lightStone,baseStone,true);
  else{
   cyl(x,y+drumHeight/2,z,r,drumHeight,stone,n);
   cyl(x,y+drumHeight,z,r+.082,.121,baseStone,n);
  }
  canopy(x,y+drumHeight+.068,z,r+.109,hgt,false,false,n*2);
  h.finial(x,y+drumHeight+hgt+.059,z,.842);
 }
 function skylights(x,y,z,r,rise,count=7){
  cyl(x,y+.014,z,r,.238,baseStone,12);
  canopy(x,y+.135,z,r+.086,rise,false,false,16);
  for(let i=0;i<=count;i++){
   const t=i===count?0:.59,a=2*pi*i/count;
   const xx=x+sin(a)*t*(r+.086),zz=z+cos(a)*t*(r+.086),yy=y+.135+rise*Math.sqrt(1-t*t);
   cyl(xx,yy,zz,.127,.128,h.trim,6,.101);
   sphere(xx,yy+.051,zz,.085,.074,.085,0xc3dddb,6,3);
  }
 }
 function scaffold(x,z,w,H,yaw=0,bays=ceil(w/2.2),levels=ceil(H/1.9)){
  at(x,0,z,yaw,()=>{
   const X=i=>w*(i/bays-.5),Y=j=>j*(H-.26)/levels+.07;
   for(let i=0;i<=bays;i++)for(const a of [-1,1]){
    box(X(i),H/2,.364*a,.102,H,.103,oak);
    for(let j=1;j<=levels;j++)box(X(i),Y(j)-.137,.363*a,.145,.083,.149,0xc5a56f);
   }
   for(let j=1;j<=levels;j++){
    for(let i=0;i<=bays;i++)box(X(i),Y(j)-.074,0,.123,.109,1.02,timber);
    for(let t=-1;t<=1;t++)box(0,Y(j),t*.222,w+.216,.076,.206,boards);
    for(let i=0;i<bays;i++){
     const m=(j+i)%2;
     beam([X(i),Y(j-m),.429],[X(i+1),Y(j-1+m),.429],.085,timber);
     if(!m)beam([X(i),Y(j-1),.462],[X(i+1),Y(j),.462],.078,boards);
    }
   }
   const xx=X(0)+.389,a=Y(levels),r=ceil(a/.343);
   for(const d of [-1,1])beam([xx+d*.246,.051,1.425],[xx+d*.246,a+.133,.488],.071,oak);
   for(let i=1;i<=r;i++)box(xx,.025+a*i/r,1.425-.934*i/r,.555,.067,.068,boards);
  });
 }
 function supplies(x,z,yaw=0){
  at(x,0,z,yaw,()=>{
   for(let i=0;i<3;i++)for(let j=i;j<4;j++)box(.069*(j%2),.094+i*.184,(j-.5*i)*.203,3.068,.17,.182,j%2?oak:boards);
   for(let i=0;i<2;i++)for(let j=i;j<4;j++)box((j-1.23)*.544,.132+i*.253,-.612,.52,.247,.491,i?lightStone:baseStone);
  });
 }
 return {cross,leaves,openDoor,courses,redDome,vault,leadDome,skylights,scaffold,supplies,paleBrick};
}
