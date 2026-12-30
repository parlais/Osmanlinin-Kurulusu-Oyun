// S12 · 1484. Kili'nin merkez hisarında kaynaklar dört kare kule verir.
// Akkirman'da asıl Kili Kapısı büyük giriş, içteki diğer geçit 24 numaralı kulededir.
import {stone,baseStone,lightStone,brick,oak,boards,timber,tile,linen,rug,iron,black,brass} from '../../geometri.mjs';
import {limestone,ashlar,clay} from '../../Kiyi/ortak.mjs';
import {dockwork,rope} from './deniz.mjs';
const {PI,cos,sin,abs}=Math;
const chalk={...stone,tint:0xfbf7ef,base:0xe9d3b5,size:1.461};
const pale={...lightStone,tint:0xfdf9f2,base:0xf9e6cf,size:1.372};
const block={...stone,tint:0xe8d9c3,base:0xccb9a0,size:1.545};
const shingles={...tile,tint:0x9caaac,base:0x805438,size:1.311};
const shingleEdge={...oak,tint:0x95867b,base:0x653d2b,size:1.657};
export function danube(k,p,h,s,e,a){
 const {at,box,cyl,rod,ring,beam,face,sphere}=k;
 const {arch,roof,lean,door}=p;
 const d=dockwork(k,p,h,s,e,a);
 function slit(x,y,z,w,H){
  const edge=(q,t,outer)=>[x+q*(w/2+outer*.049),y+t*H+outer*(t-.5)*.11,z+.018+outer*.029];
  face(edge(-1,0,0),edge(1,0,0),edge(1,1,0),edge(-1,1,0),black);
  for(let dir of [-1,1]){
   face(edge(dir,0,0),edge(dir,1,0),edge(dir,1,1),edge(dir,0,1),pale);
   const j=(dir+1)/2;
   face(edge(-1,j,0),edge(1,j,0),edge(1,j,1),edge(-1,j,1),block);
  }
 }
 function point(x,y,z){
  rod([x,y-.103,z],[x,y+.526,z],.048,timber,7,.021);
  sphere(x,y+.124,z,.091,.119,.091,0x806042,7,5);
 }
 // Ahşap şingıl sıraları ile köşe tahtaları çatıdan biraz taşar.
 function lookout(x,y,z,r,H,square=false){
  at(x,y,z,square?PI*.25:0,()=>{
   const n=square?4:12,R=square?r*1.4142:r,m=Math.ceil(H/.525);
   const v=(j,l,lip=0)=>[(R*(1-l)+lip)*sin(2*PI*j/n),l*H,(R*(1-l)+lip)*cos(2*PI*j/n)];
   for(let j=0;j<n;j++){
    if(square||j%2===1)beam(v(j,0,.041),v(j,1),.074,shingleEdge);
    face(v(j,0),v(j+1,0),v(j+1,-.035,-.083),v(j,-.035,-.083),timber);
    for(let i=0;i<m;i++){
     const t=i/m,u=t+1/m;
     const mat=i%2?shingles:{...shingles,tint:0xa9b4af,base:0x8d5f3f};
     face(v(j,t,.053),v(j+1,t,.053),v(j+1,u),i+1===m?null:v(j,u),mat);
     if(i){
      const edge=j=>{const [x,y,z]=v(j,t,.053);return [x,y-.063,z]};
      face(v(j,t,.053),v(j+1,t,.053),edge(j+1),edge(j),shingleEdge);
     }
    }
   }
   point(0,H,0);
  });
 }
 function timberBay(x,y,z,W,H,n){
  const step=W/n;
  box(x,y+.069,z-.106,W,.139,.629,oak);
  box(x,y+H-.051,z-.069,W,.129,.401,timber);
  for(let j=0;j<=n;j++){
   const u=x+step*(j-.5*n);
   box(u,y+H*.5,z,.127,H,.154,boards);
   beam([u,y-.561,z-.577],[u,y+.112,z+.077],.137,oak);
   if(j===n)continue;
   for(let q of [-1,1])beam([u+.058,y+H*(.465+.276*q),z-.046*q],[u+step-.058,y+H*(.465-.276*q),z-.046*q],.113,boards);
  }
 }
 function timberWalk(x,y,z,w,n){
  box(x,y+.557,z-.249,w,1.117,.38,timber);
  timberBay(x,y,z+.046,w,1.126,n);
  lean(x,y+1.079,z-.346,w+.31,1.235,.53,shingles);
 }
 function corner(x,z,r,H,square=false,walk=false){
  const n=12;
  if(square){
   const w=r*2;
   a.mass([[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]],0,1.964,block,1.181);
   box(x,(H+1.944)/2,z,w,H-1.944,w,chalk);
   h.belt(x,z,w,w,[1.945,4.331,H-1.201],clay,.113);
   h.both(x,z,w,w,L=>{
    for(let v of [-1,1]){
     slit(v*L*.183,2.919,.012,.134,.733);
     slit(v*L*.167,H-.824,.019,.154,.623);
    }
    slit(0,H-2.713,.026,.211,.745,pale,true);
   });
  }else{
   cyl(x,1.166,z,r+.498,2.334,block,n,r);
   cyl(x,(H+2.297)/2,z,r,H-2.297,chalk,n);
   for(let y of [2.334,H*.592,H-1.111])cyl(x,y,z,r+.037,.112,clay,n);
   for(let j=0;j<n;j++)at(x,0,z,2*PI*(j+.5)/n,()=>{
    const f=r*cos(PI/n);
    if(j%2===1)slit(0,H*.388,f+.012,.153,.684);
    if(j%2===0)slit(0,H*.706,f+.014,.146,.718);
    if(walk)timberBay(0,H-1.062,f+.376,2*(r+.293)*sin(PI/n),1.067,1);
    else slit(0,H-.812,f+.014,.147,.581);
   });
  }
  lookout(x,H,z,r+(walk?.663:.31),r*(walk?1.238:1.548),square);
 }
 function curtain(x,z,L,H,d,slits=true){
  box(x,H/2,z,L,H,d,chalk);
  box(x,.561,z,L+.013,1.122,d+.148,block);
  h.belt(x,z,L,d,[H*.453,H-1.143],brick,.099);
  if(slits){
   const n=Math.round(L/1.096);
   for(let j=0;j<n;j++)slit(x+L*((j+.5)/n-.5),H-.927,z+d/2+.024,.156,.579);
  }
  roof(x,H,z,L+.132,d+.388,.388,.47,tile);
 }
 function woodDoor(x,y,z,W,H,R,sharp=false){
  const count=Math.ceil(W/.242)*2,sz=W/count;
  const pt=(t)=>H+R*Math.sqrt(Math.max(0,1-t*t))*(sharp?1-.29*abs(t):1);
  for(let i=0;i<count;i++){
   const t=(i+.5)/count-.5,xx=x+W*t,height=pt(2*t);
   box(xx,y+height*.5,z,sz-.007,height,.171,i%2?boards:oak);
  }
  box(x,y+(H+R)*.496,z+.081,.038,(H+R)*.994,.054,timber);
  for(let q of [-1,1]){
   const xx=x+W*.279*q;
   for(let u of [.181,.748]){
    const yy=y+H*u;
    box(xx,yy,z+.147,W*.419,.116,.126,iron);
    for(let i=-1;i<=1;i++)rod([xx+i*W*.143,yy,z+.199],[xx+i*W*.143,yy,z+.231],.031,brass,6);
   }
   ring(x+q*W*.117,y+H*.465,z+.152,.132,.029,iron,9,4,'xy');
  }
 }
 function lodgings(x,z,W,D,H,chimney=true){
  box(x,H/2,z,W,H,D,limestone);
  roof(x,H,z,W+.326,D+.514,.854,.383,tile);
  if(chimney){
   box(x+.335,H+.79,z,.446,1.199,.431,chalk);
   box(x+.335,H+1.418,z,.599,.141,.574,clay);
  }
  const n=Math.ceil(W/1.381);
  for(let j=0;j<n;j++){
   const u=x+W*((j+.5)/n-.5);
   h.archWindow(u,.126,z+D/2+.016,.625,1.427,lightStone);
   if(j%2){
    box(u,.668,z+D/2+.054,.541,1.083,.053,boards);
    box(u,.842,z+D/2+.087,.54,.098,.018,iron);
   }
  }
 }
 function castle(chilia){
  const x=chilia?4.648:5.083,z=chilia?4.226:5.071;
  const ht=chilia?5.117:5.853,H=chilia?7.916:7.733,R=chilia?1.234:1.396;
  box(0,.068,0,2*x,.136,2*z,ashlar);
  for(let q of [-1,1]){
   at(q*x,0,0,q*PI/2,()=>curtain(0,0,z*2,ht+.091,.754));
   for(let t of [-1,1])corner(q*x,t*z,R,H,chilia);
  }
  curtain(0,-z,x*2,ht,.802);
  if(chilia){
   e.gate(0,z,2.274,1.046,2.122,1.084,2*x,ht,false,chalk);
   arch(0,2.122,z+.662,2.205,1.035,.202,.131,pale,false,false,11);
   woodDoor(0,.011,z+.281,2.297,2.146,1.107);
   timberWalk(0,ht-1.015,z+.959,2*x-2.188,6);
   for(let q of [-1,1]){
    h.belt(q*2.611,z,2.497,1.046,[1.074],clay);
    slit(q*2.501,2.72,z+.529,.163,.748);
   }
  }else{
   // Giriş, iç avluyu dışarıdan görülebilir kılacak cephede açık tutulur.
   e.gate(0,z,1.988,.835,1.971,1.087,2*x,ht,false,chalk);
   arch(0,1.971,z+.538,2.253,1.199,.138,.194,pale,false,false,11);
   a.leaves(1.933,1.96,z-.387,-.212);
   for(let q of [-1,1])h.belt(q*2.885,z,3.252,.879,[1.442],clay);
   h.belt(0,z,x*2,.894,[4.369],clay);
   for(let i=-3;i<=3;i++)slit(i*.947,4.709,z+.445,.148,.648);
   roof(0,ht,z,2*x,1.27,.35,.472,tile);
  }
  lodgings(0,-z+1.384,x*1.36,1.954,chilia?3.132:2.916,false);
  timberWalk(0,1.76,-z+2.698,x*1.36-.341,5);
  at(-x+1.534,0,.368,PI/2,()=>lodgings(0,0,z*1.084,2.149,3.708));
  at(x-1.446,0,-.318,-PI/2,()=>lodgings(0,0,z*.903,1.937,2.43,false));
  p.barrel(.812,.141,-.912,.918);
  p.crate(-1.314,.14,.337,.85);
 }
 function watergate(){
  const W=8.48,x=-1.693,z=-.791;
  box(x,.419,z,W,.844,3.128,ashlar);
  at(x,.843,z,0,()=>{
   e.gate(0,0,2.131,2.728,2.088,1.113,W,5.454,false,chalk);
   arch(0,2.087,1.532,2.112,1.115,.181,.14,pale,false,false,11);
   h.belt(0,0,W,2.737,[3.666],clay,.109);
   for(let q of [-1,1]){
    box(q*2.769,1.995,0,2.554,.111,2.788,clay);
    for(let i of [1.979,3.185])slit(q*i,2.299,1.405,.182,.677);
    ring(q*1.667,.921,1.535,.183,.048,iron,10,4,'xy');
    box(q*1.667,1.134,1.472,.139,.264,.253,iron);
   }
   roof(0,5.462,-.043,W+.243,3.075,.553,.447,shingles);
   timberWalk(.426,4.016,1.864,6.768,6);
  });
  corner(3.331,-.223,2.454,8.257,false,true);
  box(x,.425,1.567,3.919,.857,2.391,limestone);
  h.steps(x,0,2.728,3.892,.821,5,.321,block);
  for(let q of [-1,1]){
   const X=x+q*2.381;
   d.pile(X,3.206,1.221,.264,false);
   d.lash(X,.775,3.206,.294,3);
   beam([X,.861,3.206],[X+q*.514,.033,3.494],.071,rope);
  }
 }
 function landing(){
  const L=9.061,W=10.521,Z=-1.814,y=1.315,edge=Z+L/2;
  d.pier(W,L,y,Z,5,false);
  at(-.757,y,-2.797,0,()=>{
   const w=7.593,D=6.277,H=3.148;
   for(let q of [-1,1]){
    const x=q*w*.5;
    box(x,H,0,.252,.296,D+.537,timber);
    box(x*.992,1.394,-D*.463,.332,2.797,.327,boards);
   }
   for(let j=-1;j<=1;j++){
    const z=j*D*.5;
    for(let q of [-1,1]){
     const x=q*w/2;
     box(x,H/2,z,.285,H,.29,oak);
     box(x,.273,z,.388,.536,.385,timber);
     beam([x,H-1.294,z],[x-q*1.062,H,z],.179,boards);
     beam([x,H,z],[0,H+1.867,z],.224,timber);
     beam([q*.134,H,z],[q*1.497,H+1.179,z],.217,oak);
    }
    box(0,H,z,w+.112,.233,.231,boards);
    box(0,H+.872,z,.21,1.785,.207,timber);
   }
   box(0,H+1.83,0,.293,.284,D+.367,timber);
   s.gable(0,H+.078,0,w,D,1.927,null,tile,.427);
   d.lumber(-1.942,.02,.652,5.779,6);
   d.lumber(-2.166,.712,.741,4.633,4);
   for(let j=0;j<3;j++)p.barrel(.772,.058,2.71-j*1.019,.973);
   for(let j=0;j<3;j++)for(let u=0;u<3;u++)p.sack(2.223+u*.623,.041,-2.068+j*.742,.963);
   for(let j=0;j<3;j++)p.sack(2.761,.563,-2.087+j*.756,.906);
   at(w/2+.973,H-.854,-1.657,PI/2,()=>{
    lean(0,0,0,3.002,2.449,.774,linen);
    for(let q of [-1,1]){
     const x=q*1.416;
     box(x,-.989,1.092,.132,2.366,.129,timber);
     beam([x,-.143,1.078],[x,-2.203,1.666],.046,rope);
    }
    box(0,-.184,1.204,3.013,.365,.079,linen);
   });
  });
  for(let i=0;i<3;i++)d.bundle(2.264+i*.193,y+i*.516,1.279,1.568,.868,.507,i%2?rug:linen);
  d.lash(-2.667,y+.061,1.675,.434);
  const z=edge+1.815;
  at(.159,.108,z,PI/2,()=>{
   d.dinghy(10.144,1.237,1.171,true);
   for(let j=0;j<2;j++)box(-.547,.751+j*.207,.932,.53,.196,2.124,boards);
  });
  for(let q of [-1,1]){
   const x=q*4.293;
   d.pile(x,edge-.034,2.053,.176,true);
   rod([x,1.718,edge-.013],[q*4.146,1.361,z],.044,rope,6);
  }
 }
 function wallCap(q,x,z,w,H,D){
  at(q*(x+w/2),0,z,0,()=>curtain(0,0,w,H,D));
 }
 function batter(x,z,W,D,H,clearance){
  const run=(W-clearance)/2;
  for(let q of [-1,1]){
   const u=x+q*W/2,v=x+q*clearance/2;
   a.mass([[u,z-D/2],[v,z-D/2],[v,z+D/2],[u,z+D/2]],0,H,block,1.24);
  }
 }
 function mainGate(){
  const W=8.219,D=5.567,z=-1.734,H=8.819,f=z+D/2;
  e.gate(0,z,3.131,D,3.431,1.628,W,H,false,chalk);
  batter(0,z,W,D,3.044,3.656);
  for(let q of [-1,1]){
   wallCap(q,W*.497,z-.641,2.453,5.198,1.42);
   box(q*2.662,2.642,f+.123,.868,5.282,.467,pale);
   slit(q*2.672,3.981,f+.384,.203,.877);
   slit(q*1.836,3.241,f+.126,.196,.887,block);
   point(q*2.305,H+1.848,z);
  }
  arch(0,3.431,f+.211,3.274,1.717,.193,.151,pale,false,false,13);
  arch(0,3.431,f+.232,3.722,1.919,.123,.164,clay,false,false,13);
  h.belt(0,z,W,D,[5.781],clay,.156);
  h.both(0,z,W,D,(L,dir,side)=>{
   const n=side?3:5;
   for(let i=0;i<n;i++)slit((i+.5-n/2)*L*.837/n,6.36,.013,.257,.984);
   const b=side?5:8;
   for(let j=0;j<b;j++){
    const u=(j+.5-b/2)*L/b;
    beam([u,H-.738,-.029],[u,H-.025,.446],.188,timber);
    box(u,H-.089,.097,.284,.207,.703,oak);
   }
  });
  roof(0,H,z,W+.978,D+1.043,1.926,.251,shingles);
  box(0,.121,z,3.275,.242,D+.024,warmPaving);
  e.drawbridge(0,f-.022,3.431,5.489,.218,true);
  a.leaves(3.151,3.276,z-.627,-.19);
 }
 const warmPaving={...baseStone,base:0xc9af89};
 function middleGate(){
  const W=6.281,D=5.433,H=7.102;
  e.gate(0,0,2.737,D,2.763,1.527,W,H,true,chalk);
  batter(0,0,W,D,1.721,3.405);
  // Çift kemerin ardındaki kapı sürgü kirişiyle kapanır.
  arch(0,2.764,2.931,3.379,1.834,.144,.168,clay,false,true,12);
  arch(0,2.764,2.949,3.078,1.701,.132,.166,pale,false,true,12);
  for(let z of [-1.831,.191,1.815])arch(0,2.759,z,2.554,1.426,.116,.22,block,false,true,9);
  woodDoor(0,.009,1.722,2.769,2.765,1.481,true);
  box(0,1.356,1.538,3.471,.189,.151,timber);
  for(let q of [-1,1])wallCap(q,W*.493,-1.249,2.963,4.493,1.204);
  h.belt(0,0,W,D,[4.949],clay,.132);
  h.both(0,0,W,D,L=>{
   for(let q of [-1,1])slit(q*1.232,5.383,.014,.224,.991);
   for(let j=-2;j<=2;j++)beam([j*L*.205,H-.581,-.036],[j*L*.205,H,.385],.174,oak);
  });
  roof(0,H,0,W+.947,D+.926,1.949,.068,shingles);
  point(0,H+1.929,0);
  at(2.259,0,-D/2,PI,()=>door(0,4.755,.031,.855,1.481));
  for(let j=0;j<11;j++){
   const y=(j+1)*.436;
   box(2.259,y/2,-5.557+.272*j,.896,y,.287,block);
  }
 }
 return {
  'chilia-citadel':()=>castle(true),'chilia-watergate':watergate,'chilia-landing':landing,
  'akkerman-citadel':()=>castle(false),'akkerman-gate':mainGate,'akkerman-middle':middleGate
 };
}
