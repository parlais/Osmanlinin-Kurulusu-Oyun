import {baseStone,lightStone,brick,tile,timber,black,slate} from '../geometri.mjs';
import {architecture,row,pi,tau,sin,cos,sides} from '../Ek/ortak.mjs';
import {andezit,boz,gul,mermer,kiremit,bezeme} from './tas.mjs';

// Akkale'nin kaya tabanı. Keskin sırtlar etekten yukarı kırılarak ilerler.
function kayalik(k){
 const {face,rnd,pick}=k;
 const n=47,ring=Array.from({length:n},(_,i)=>{
  const a=tau*(i+rnd()*.31)/n,s=sin(a),c=cos(a),radius=.83+.17*rnd();
  const profil=(h,rx,rz,dx=0)=>[s*rx*radius+dx,h,c*rz*radius];
  const y=.31+rnd()*.66,r=.66+rnd()*.41;
  return [profil(0,6.55,5.66),profil(y,6.19,4.98,.35),profil(1.32*r,5.45,4.06,.11),profil(1.76+r*.61,4.79,3.93)];
 });
 const colors=[0x8a7261,0xa08a77,0xab8a71,0x897269,0xb29984,0xac9690,0x926d5a,0x7a6864].map(base=>({...slate,base,tint:base}));
 const uv=[[.11,.42],[.57,.224],[.49,.91]];
 for(let i=0;i<n;i++){
  const a=ring[i],b=ring[(i+1)%n];
  for(let j=0;j<3;j++){
   face(a[j],b[j],a[j+1],null,pick(colors),uv);
   face(b[j],b[j+1],a[j+1],null,pick(colors),uv);
  }
  face(a[3],b[3],[0,2.48,0],null,pick(colors),uv);
  face(b[0],a[0],[0,0,0],null,boz);
 }
}
export function akkale(k,p){
 const {at,box,beam}=k;
 const {sidesOf,crenels,wall,opening}=architecture(k,p),{devsirme}=bezeme(k);
 kayalik(k);
 const w=5.42,d=5.12;
 for(const s of sides){
  const edge=[[s*2.33,-.48],[s*5.88,-1.58]];
  wall(...edge,4.27,1.17,andezit,{bands:[3.53,3.72],red:false,h:.59});
  box(s*5.85,2.15,-1.56,1.15,4.3,1.36,boz,s*.28);
  box(s*5.85,4.61,-1.56,.67,.88,.77,andezit,s*.28);
 }
 box(0,5.49,0,w,8.7,d,andezit);
 box(0,2.31,0,w+.19,1.28,d+.19,boz);
 for(const y of [3.61,7.23,7.46,9.31])box(0,y,0,w+.082,.147,d+.082,kiremit);
 sidesOf(0,0,0,w,d,(side,len)=>{
  devsirme(len,2.96,4.15,9);
  devsirme(len,7.61,1.65,4);
  if(!(side%2)){
   for(const s of sides){
    const x=s*1.055;
    p.arch(x,7.53,.076,1.64,.79,.142,.14,kiremit,false,false,12);
    p.arch(x,7.53,.064,1.41,.68,.083,.084,mermer,false,false,10);
   }
   opening(0,4.21,.062,.23,.88,{frame:boz,th:.053});
  }else{
   opening(.52,7.89,.065,.23,.86,{frame:boz,th:.062});
   opening(-.75,4.84,.058,.23,.93,{frame:boz,th:.05});
  }
  row(7,len-.19,x=>{
   beam([x,8.81,-.048],[x,9.63,.31],.251,boz,.316);
   box(x,9.55,.158,.306,.23,.42,andezit);
  });
  crenels(0,9.86,.133,len+.55,.709,.455,andezit,false);
 });
 box(0,9.78,0,w+.705,.234,d+.705,boz);
 box(0,9.89,0,w+.793,.134,d+.793,mermer);
 box(0,9.98,0,w-.16,.076,d-.16,baseStone);
}

// İki kapı farklı doğrultularda, açık kanatları geçiş duvarlarına yaslı.
export function zindan(k,p){
 const {at,box,rod}=k;
 const {portal,crenels,archFace,polygon,around}=architecture(k,p),{devsirme,rozet}=bezeme(k);
 box(0,.041,0,8.43,.082,8.43,baseStone);
 for(const s of sides){
  const x=3.81*s,z=2.18,r=2.05,h=s===1?6.55:7.55;
  at(x,0,z,pi,()=>{
   polygon(0,0,0,r+.13,.49,5,boz,r+.027);
   polygon(0,.45,0,r,h-.45,5,andezit);
   for(const y of [2.31,2.51,h-2.07,h-.34])polygon(0,y,0,r+.041,.164,5,kiremit);
   around(0,0,0,r,5,(i,len)=>{
    devsirme(len,.52,1.69,4);
    devsirme(len,2.75,h-4.98,5);
    if(i!==0)archFace(.1,h-1.61,.084,.258,.851,boz,black);
    if(i%2===0||i===3)rozet(0,3.46,.086,.33);
   });
   polygon(0,h-.164,0,r+.099,.191,5,timber);
   polygon(0,h,0,r+.19,1.45,5,tile,.02);
   for(let i=0;i<5;i++){
    const a=tau*(i+.5)/5;
    rod([sin(a)*(r+.194),h+.02,cos(a)*(r+.194)],[0,h+1.47,0],.068,0xb55532,6);
   }
  });
 }
 function gate(span,h,spring,rise,depth,first){
  const w=2.34;
  portal(0,0,span,depth,h,w,spring,rise,{mat:andezit,arch:first?brick:mermer,leaves:true,crown:!first,red:false});
  for(const s of sides){
   at(0,0,s*depth/2,s===1?0:pi,()=>{
    // Düz devşirme lento üzerinde tuğla dolgulu hafifletme kemeri.
    box(0,spring-.037,.048,w+.59,.245,.255,mermer);
    for(let j=0;j<9;j++){
     const y=(j+.5)/9;
     box(0,spring+y*rise,-.034,Math.sqrt(1-y*y)*w,rise/9+.003,.105,kiremit);
    }
    for(const a of sides){
     const margin=(span-w)/2-.31,x=a*(w/2+.242+margin/2);
     devsirme(margin,.407,h-.69,8,x);
    }
   });
  }
  if(first)box(0,h+.058,0,span+.051,.175,depth+.18,mermer);
 }
 at(0,0,2.86,0,()=>gate(4.92,4.15,2.64,1.04,1.87,true));
 at(3.69,0,-1.88,-pi/2,()=>gate(4.78,5.37,2.63,1.077,1.58,false));
 box(-.097,2.746,-3.86,8.84,5.492,1.04,andezit);
 box(-3.96,2.67,-1.647,1.14,5.34,4.91,andezit);
 for(const y of [2.34,4.91]){
  box(-.097,y,-3.86,8.87,.191,1.096,kiremit);
  box(-3.96,y,-1.647,1.21,.192,4.91,kiremit);
 }
 crenels(-.097,5.48,-4.13,8.85,.534,.397,andezit,false);
 at(-4.19,5.33,-1.647,pi/2,()=>crenels(0,0,0,4.66,.53,.381,andezit,false));
 at(-.16,0,-4.39,pi,()=>{
  devsirme(8.48,.16,4.42,9);
  row(4,7.65,x=>archFace(x,3.68,.084,.231,.92,boz));
 });
 at(-4.532,0,-1.71,-pi/2,()=>devsirme(4.22,.36,4.17,9));
}

// Üç küçük açıklık, en geniş göz, üç küçük açıklık. +Z boyunca kesintisiz tabliye.
export function akkopru(k,p){
 const {at,box,face,panel,beam}=k;
 const half=1.197,extent=11.38;
 const top=x=>4.206-Math.abs(x)*.247;
 const spans=[[0,3.91,1.133,2.318],[3.974,2.58,.946,1.566],[7.02,2.043,.659,1.183],[9.564,1.643,.535,.902]];
 at(0,0,0,-pi/2,()=>{
  for(const [i,[offset,w,spring,rise]] of spans.entries()){
   for(const side of i?sides:[1]){
    const mid=offset*side;
    // İntrados ve iki dış duvar tepede eğimli tabliyeye kadar ayrı ayrı örülür.
    const N=16;
    function arc(j,z){
     const a=pi*j/N;
     return [mid-w*.5*cos(a),spring+rise*sin(a)*(1-.29*Math.abs(cos(a))),z];
    }
    for(let j=0;j<N;j++){
     panel(arc(j,-half),arc(j+1,-half),arc(j+1,half),arc(j,half),boz,.87);
     for(const s of sides){
      const a=arc(j,s*half),b=arc(j+1,s*half);
      const roof=([x,,z])=>[x,top(x),z];
      const uv=([x,y])=>[(x-mid)/4.1+.5,y/4.35];
      const q=s>0?[a,b,roof(b),roof(a)]:[b,a,roof(a),roof(b)];
      face(...q,andezit,q.map(uv));
     }
    }
    for(const s of sides)p.arch(mid,spring,s*(half+.052),w,rise,i?.164:.23,.173,mermer,false,true,N);
    if(!i)continue;
    const lo=spans[i-1][0]+spans[i-1][1]/2,hi=offset-w/2;
    const center=side*(lo+hi)/2,dx=hi-lo;
    pier(center,dx);
    // Üçgen selyaran ve akıntı yönündeki alçak taş burun.
    for(const s of sides)at(center,0,-s*half,s===1?pi:0,()=>{
     const h=s===1?spring+.156:spring*.671;
     const t=s===1?.773:.466;
     const a=[-dx*.49,0,0],b=[0,0,t],c=[dx*.49,0,0];
     const up=([x,,z])=>[x,h,z],apex=[0,h+.355,0];
     panel(a,b,up(b),up(a),boz);panel(b,c,up(c),up(b),boz);
     face(up(a),up(b),apex,null,andezit);face(up(b),up(c),apex,null,andezit);
     face(a,c,b,null,boz);
    });
   }
  }
  function pier(x,w){
   const a=x-w/2,b=x+w/2;
   for(const s of sides){
    const z=s*half;
    const q=[[a,0,z],[b,0,z],[b,top(b),z],[a,top(a),z]];
    panel(...(s>0?q:q.reverse()),andezit);
    const X=x+s*w*.5,h=top(X);
    const v=[[X,0,half],[X,0,-half],[X,h,-half],[X,h,half]];
    panel(...(s>0?v:v.reverse()),boz);
    for(const y of [.124,.42])box(x,y,z,w+.014,y===.124?.248:.097,.128,boz);
   }
   box(x,.027,0,w,.054,2*half,boz);
  }
  const tip=spans[3][0]+spans[3][1]/2;
  for(const s of sides){
   pier((tip+extent)*s*.5,extent-tip);
   const x=s*extent;
   const slope=[-s*.046,top(0)+.011362,0],end=[x,top(x),0];
   beam(slope,end,2*half+.135,boz,.201);
   for(const sign of sides){
    const z=sign*(half-.022);
    for(const [dy,w,d,mat] of [[.33,.233,.51,andezit],[.104,.314,.115,lightStone]]){
     beam([-s*.067,top(0)+.016549+dy,z],[x,top(x)+dy,z],w,mat,d);
    }
    for(let j=0;j<22;j++){
     const a=j?x*j/22:-s*.042,b=x*(j+.989)/22;
     beam([a,top(a)+.648,z],[b,top(b)+.648,z],.294,j%4?lightStone:mermer,.122);
    }
   }
  }
 });
}
