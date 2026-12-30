// Ortak yapım öğeleri. Yerel +Z giriş yönüdür. Yükseklikler zemin
// kotundan verilir. Kapı, kemer ve kubbeler dört yönden okunabilir.
import {stone,lightStone,baseStone,brick,boards,timber,oak,tile,slate,brass,iron,cream,black} from '../../geometri.mjs';
const {PI:pi,sin,cos,sqrt,min,max,ceil}=Math,tau=pi*2;
export const lime={...lightStone,base:0xeee2ce,tint:0xfffbfa};
export const basalt={...stone,base:0x927766,tint:0xad9b94,size:2.27};
export const ochre={...stone,base:0xc19973,tint:0xe7c0ac,size:2.34};
export const glaze=0x167b87,blue=0x255169;
export function masonry(k,p,h){
 const {box,beam,rod,ring,cyl,face,panel,sphere,at}=k;
 const {archWindow,canopy,finial}=h;
 const {arch}=p;
 function block(x,z,w,d,H,opts={}){
  const {y=0,mat=stone,levels=[.35,.73],trim=lightStone,cap=.12}=opts;
  box(x,(H+y)/2,z,w,H-y,d,mat);
  box(x,y+.115,z,w+.087,.23,d+.087,baseStone);
  for(const t of levels){
   const a=y+(H-y)*t;
   box(x,a,z,w+.049,.095,d+.049,brick);
   box(x,a+.118,z,w+.045,.035,d+.045,brick);
  }
  box(x,H-.142,z,w+.12,.125,d+.12,trim);
  box(x,H-.038,z,w+.248,.097,d+.248,cap===0?baseStone:trim);
 }
 function windows(x,z,w,d,H,opt={}){
  const {y=.81,count=3,sides=3,front=false,col=brick,high=false,material=lightStone}=opt;
  h.both(x,z,w,d,(length,sign,side)=>{
   if(!side&&sign>0&&!front)return;
   const n=side?sides:count;
   if(!n)return;
   const step=(length-.47)/n,a=min(.68,.48*step);
   for(let i=0;i<n;i++){
    const t=step*(i-(n-1)/2);
    archWindow(t,y,.015,a,min(1.18,H-y-.45),col,false,true);
    box(t,y-.038,.043,a+.237,.077,.145,material);
    if(high)archWindow(t,H-.96,.017,a*.71,.588,material,false,false);
   }
  });
 }
 function eaves(x,z,w,d,H){
  h.both(x,z,w,d,L=>{
   const n=ceil(L/1.17);
   for(let i=0;i<n;i++){
    const a=L*((i+.5)/n-.5);
    beam([a,H-.44,-.028],[a,H-.053,.291],.088,oak);
   }
   box(0,H-.054,.137,L,.12,.316,timber);
  });
 }
 function roof(x,y,z,w,d,H,hip=.18){
  if(w<d)at(x,y,z,pi/2,()=>p.roof(0,0,0,d,w,H,hip));
  else p.roof(x,y,z,w,d,H,hip);
 }
 function dome(x,y,z,r,rise,drum=0,options={}){
  const {lit=drum>.55,gold=true,n=r>=2?16:10,mat=stone}=options;
  if(lit)h.drum(x,y,z,r,drum,n>=16?10:8,mat,baseStone,true);
  else if(drum>0){
   cyl(x,y+drum/2,z,r,drum,mat,n);
   cyl(x,y+drum,z,r+.074,.094,baseStone,n);
  }
  const top=y+drum+.051;
  canopy(x,top,z,r+.059,rise,false,false,n);
  if(gold)finial(x,top+rise,z,min(.99,.34+.21*r));
 }
 function lantern(x,y,z,r){
  cyl(x,y+.051,z,r+.072,.128,baseStone,10);
  cyl(x,y+.29,z,r,.472,black,10);
  for(let i=0;i<10;i++)at(x,y,z,tau*i/10,()=>{
   box(0,.294,r,.073,.411,.081,lime);
  });
  cyl(x,y+.531,z,r+.074,.119,lightStone,10);
  cyl(x,y+.699,z,r+.104,.31,slate,10,.042);
  finial(x,y+.852,z,.66);
 }
 // Revakta taş ayak, sütun ve almaşık kemer seçenekleri.
 function porch(x,y,z,w,H,n,options={}){
  const {striped=false,ends=false,base=lightStone,square=false,depth=.371}=options;
  const unit=w/n,rise=min(unit*.408,H*.346),spring=H-rise-.162;
  at(x,y,z,0,()=>{
   for(let j=0;j<=n;j++){
    const a=(j-n/2)*unit;
    box(a,.105,0,.4,.21,.393,baseStone);
    if(square||(ends&&(j===0||j===n)))box(a,spring/2,0,.36,spring,depth+.074,base);
    else cyl(a,spring*.5,0,.138,spring,base,8,.114,false);
    box(a,spring-.059,0,.385,.147,depth+.101,base);
   }
   for(let j=0;j<n;j++){
    const u=(j-(n-1)/2)*unit;
    arch(u,spring,0,unit-.242,rise-.022,.131,depth+.044,base,striped,true,8);
    const q=(i,v,r)=>[u-unit*.5*cos(i*pi/8),r?H:spring+rise*sin(i*pi/8)*(1-.29*Math.abs(cos(i*pi/8))),v*depth/2];
    for(let i=0;i<8;i++)for(const v of [-1,1])
     face(q(i,v,0),q(i+1,v,0),q(i+1,v,1),q(i,v,1),stone,[[.1,.08],[.34,.08],[.34,.39],[.1,.39]]);
   }
   box(0,H-.015,0,w+.411,.116,depth+.145,baseStone);
  });
 }
 function pool(x,y,z,w,d,fountain=true){
  box(x,y+.063,z,w,.126,d,baseStone);
  box(x,y+.154,z,w-.19,.091,d-.19,0x3b8589);
  h.both(x,z,w,d,L=>box(0,y+.161,0,L+.103,.242,.148,lightStone));
  if(fountain){
   cyl(x,y+.302,z,.247,.238,stone,8,.135);
   cyl(x,y+.463,z,.145,.19,lime,8,.318);
   cyl(x,y+.56,z,.27,.03,0x6cb7bc,8);
   cyl(x,y+.734,z,.049,.339,0xb0d5d5,6,.014);
  }
 }
 function vault(x,y,z,w,d,rise,mat=slate){
  const N=12,q=(j,s)=>[x-w*.5*cos(j*pi/N),y+rise*sin(j*pi/N),z+s*d*.5];
  for(let i=0;i<N;i++){
   panel(q(i,-1),q(i+1,-1),q(i+1,1),q(i,1),mat,i%2?.937:1);
   if(i%2===0)beam(q(i,-1),q(i,1),.034,mat===slate?h.trim:brick);
   for(const s of [-1,1]){
    face(q(i,s),q(i+1,s),[x,y-.043,z+s*d*.5],null,stone,[[.1,.15],[.2,.17],[.16,.45]]);
    beam(q(i,s),q(i+1,s),.069,mat===slate?h.lead:brick);
   }
  }
 }
 // Taş ve tuğla örgünün üstünde ufak pencereli konik külâh. Gövde
 // kaplaması çap küçüldükçe eksen boyunca izlenir.
 function minare(x,z,H,options={}){
  const {r=.354,foot=H*.28,mat=brick,style='',first=foot,solid=false}=options;
  const tileWork=style==='gok'||style==='cifte'||style==='ulu';
  const s=H*.73,top=H*.849,n=16;
  const point=(i,y,m=1)=>[x+m*r*sin(i*tau/n),y,z+m*r*cos(i*tau/n)];
  if(first===foot){
   box(x,foot/2,z,r*3.14,foot,r*3.14,stone);
   box(x,.103,z,r*3.42,.206,r*3.42,baseStone);
   box(x,foot-.15,z,r*3.33,.196,r*3.33,baseStone);
  }
  cyl(x,foot+.159,z,r*1.618,.371,baseStone,8,r*1.073);
  const lo=foot+.321,hi=s-r*.833;
  for(let j=0;j<3;j++)cyl(x,lo+(hi-lo)*(j+.5)/3,z,r,(hi-lo)/3,mat,n,r,false);
  if(tileWork){
   const count=style==='ulu'?5:4;
   const a=lo+.091,b=hi-.105;
   const base=style==='gok'?glaze:style==='ulu'?0x157e87:blue;
   if(style==='gok')cyl(x,(a+b)/2,z,r*1.005,b-a,glaze,n,r*1.005,false);
   for(let i=0;i<n;i++)for(let j=0;j<count*2;j++){
    const t=j/(count*2),q=(v,u)=>point(i+v,a+(b-a)*(t+u/(2*count)),1.029);
    const inset=((i+j)%4)/3;
    if(style==='ulu'){
     const zig=k=>Math.abs(k%4-2)*.179;
     if(j%2===0)face(q(0,zig(i)),q(1,zig(i+1)),q(1,.35+zig(i+1)),q(0,.35+zig(i)),base);
    }else{
     const band=i%2?1:0;
     if((i+j)%2===0)face(q(0,.02),q(1,.76),q(1,.99),q(0,.247),style==='gok'?cream:glaze);
     else face(q(0,.72),q(1,.01),q(1,.27),q(0,.965),style==='gok'?(band?0x75c6be:cream):base);
     if(j%2&&inset>.66)face(q(.29,.41),q(.49,.21),q(.71,.41),q(.49,.61),brass);
    }
   }
   for(const y of [a,b])cyl(x,y,z,r*1.079,.102,blue,n);
  }
  for(let i=0;i<3;i++)cyl(x,hi+(i+.5)*(s-hi)/3,z,r*(1+.196*i),(s-hi)/3,solid?lightStone:ochre,n,r*(1.18+.196*i),false);
  cyl(x,s+.024,z,r*1.682,.125,lightStone,n);
  cyl(x,s+(top-s)*.5,z,r*.86,top-s,mat,n);
  cyl(x,s+.245,z,r*1.48,.375,solid?stone:0x654432,n,r*1.48,false);
  for(let i=0;i<n;i++)at(x,s,z,tau*i/n,()=>{
   box(0,.224,r*1.501,.055,.327,.072,lime);
  });
  cyl(x,s+.447,z,r*1.628,.085,lightStone,n);
  cyl(x,top-.047,z,r*.982,.096,baseStone,n);
  h.coneRoof(x,top-.09,z,r*1.108,H-top-.06);
  rod([x,H-.045,z],[x,H+.199,z],.03,brass,6,.009);
 }
 // Ahşap kafesin yatay ve düşey parçaları aynı düzlemde kesişmez.
 function lattice(x,y,z,w=.69,H=1.02){
  box(x,y,z,w+.13,H+.159,.086,oak);
  const band=(u,v,t,b,d,mat)=>face([u-b/2,v-d/2,t],[u+b/2,v-d/2,t],[u+b/2,v+d/2,t],[u-b/2,v+d/2,t],mat);
  band(x,y,z+.062,w,H,black);
  for(let i=-1;i<=1;i++){
   band(x+i*w*.236,y,z+.083,.034,H,boards);
   band(x,y+i*H*.244,z+.102,w,.039,boards);
  }
  box(x,y-H/2-.087,z+.069,w+.248,.083,.194,timber);
 }
 function entry(x,y,z,w,H,mat=lightStone){
  box(x,y+H*.5,z+.056,w*1.431,H,.226,mat);
  for(const s of [-1,1])box(x+s*w*.657,y+H*.465,z+.188,.099,H*.926,.167,baseStone);
  box(x,y+H-.064,z+.113,w*1.522,.161,.348,mat);
  archWindow(x,y+.09,z+.182,w,H*.746,baseStone,true);
  arch(x,y+H*.537,z+.224,w+.099,H*.331,.113,.137,mat,false,true,10);
  p.door(x,y+.099,z+.19,w*.782,H*.526,false,true);
 }
 return {block,windows,eaves,roof,dome,lantern,porch,pool,vault,minare,lattice,entry};
}
