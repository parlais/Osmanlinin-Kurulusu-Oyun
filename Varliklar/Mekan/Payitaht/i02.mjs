import {stone,baseStone,lightStone,boards,oak,timber,tile,brick,iron} from '../geometri.mjs';
const PI=Math.PI,tau=2*PI;
 const {sin,cos,floor}=Math;
export function I02(k,p,h,e,dock){
 const {at,box,panel,beam,rod,cyl,ring,rnd,pick}=k;
 const {roof,frame,window,door,arch,spandrel,barrel,crate}=p;
 const {archWindow,drum,wall,canopy,cypress,plants,belt,panes,both,gallery,portal}=h;
 const {taper}=e;
 function winch(x,y,z,a){
  at(x,y,z,a,()=>{
   for(const s of [-1,1]){
    box(s*.584,.918,0,.181,1.91,.171,boards);
    beam([s*.584,.14,-.733],[s*.584,1.727,0],.165,oak);
    beam([s*.584,.14,.733],[s*.584,1.727,0],.165,oak)
   }
   rod([-.81,1.331,0],[.883,1.331,0],.325,timber,12);
   for(let j=-5;j<=5;j++)ring(j*.091,1.331,0,.328,.048,0xc2a171,10,4,'yz');
   ring(.945,1.331,0,.924,.098,oak,14,4,'yz');
   for(let i=0;i<8;i++)beam([.945,1.331,0],[.945,1.331+1.054*cos(tau*i/8),1.054*sin(tau*i/8)],.089,boards)
  })
 }
 function hull(x,z,bare){
  const y=.557;
  const hullPoint=(i,s,high)=>{
   const taper=.265+.735*sin(i*PI/9);
   return [x+s*taper*(high?.833:.361),y+(high?.89:.113)+.39*(1-taper),z+(i-4.5)*.93]
  };
  for(const side of [-1,1]){
   for(let j=0;j<9;j++){
    if(!bare||j<2||j>=7)panel(hullPoint(j,side,0),hullPoint(j+1,side,0),hullPoint(j+1,side,1),hullPoint(j,side,1),j%3?oak:boards);
    beam(hullPoint(j,side,1),hullPoint(j+1,side,1),.085,pick([timber,boards]));
    beam(hullPoint(j,side,0),hullPoint(j,side,1),.103,oak);
    if(side===1){
     if(!bare)panel(hullPoint(j,-1,0),hullPoint(j,1,0),hullPoint(j+1,1,0),hullPoint(j+1,-1,0),boards);
     beam(hullPoint(j,-1,1),hullPoint(j,1,1),.091,timber)
    }
    if(!bare&&j>2&&j<8)rod([x+side*.425,1.597,z+(j-4.5)*.93],[x+side*1.44,1.135,z+(j-4.5)*.93+.514],.041,boards,6)
   }
   for(const i of [0,9])beam(hullPoint(i,side,0),hullPoint(i,side,1),.108,timber);
   box(x+.376*side,.516,z,.234,.251,9.693,oak)
  }
  for(const i of [0,9]){
   panel(hullPoint(i,-1,0),hullPoint(i,-1,1),hullPoint(i,1,1),hullPoint(i,1,0),boards);
   beam([x,y+.181,z+(i-4.5)*.93],[x,y+1.563,z+(i-4.5)*1.021],.135,oak)
  }
 }
 function fleet(large){
  const n=large?5:2,span=large?2.918:3.927,bays=span*n;
  const w=bays+2.54;
  box(0,.233,.132,w,.467,14.625,stone);
  box(0,.367,-6.83,w,.44,.417,baseStone);
  for(let j=0;j<n;j++){
   const x=(j-(n-1)*.5)*span+(large?-.84:.93);
   const d=large?10.65:11.91;
   // Beşik çatının mahyası teknenin omurgasıyla aynı yöndedir.
   at(x,3.997,-1.931,PI/2,()=>roof(0,0,0,d+.108,span-.026,1.502,.481));
   for(const side of [-1,1])for(let i=0;i<5;i++){
    const u=x+.456*span*side,z=-1.931+(i-2)*d*.238;
    box(u,1.043,z,.342,1.295,.325,stone);
    box(u,2.762,z,.177,2.361,.177,timber);
    beam([u,3.116,z],[u-side*.65,3.871,z],.127,oak);
    if(side===1){
     beam([u,3.922,z],[x-span*.462,3.922,z],.143,oak);
     for(const sign of [-1,1])beam([x+sign*span*.455,3.862,z],[x,5.217,z],.166,timber)
    }
   }
   for(const side of [-1,1])box(x+side*span*.458,3.842,-1.921,.168,.166,d,boards);
   if(j===n-1&&large){
    for(let k=0;k<10;k++)box(x+(k%5-2)*.273,.593+floor(k/5)*.265,.465,.246,.25,7.413,boards)
   }else if(dock){
    const state=dock.slips[j];
    if(state)hull(x,j%2===1?1.13:-.947,state==='iskelet');
    else for(const side of [-1,1])box(x+.526*side,.577,.41,.23,.223,11.713,timber)
   }else hull(x,j%2===1?1.13:-.947,j%3===0&&large)
  }
  if(!dock)for(let i=0;i<6;i++)cyl(-w*.424+i*w*.151,.701,7.176,.123,.471,iron,8,.162);
  else for(const x of [-4.42,.93,4.78])cyl(x,.701,7.176,.123,.471,iron,8,.162);
  if(dock&&!dock.crane)return;
  if(!large){
   at(-4.386,.466,4.63,.52,()=>{
    winch(0,0,0,0);
    cyl(0,2.657,0,.141,5.315,oak,10);
    beam([0,4.784,-.251],[0,6.163,3.336],.203,boards);
    beam([0,2.701,0],[0,5.561,1.791],.18,timber);
    rod([0,6.095,3.012],[0,3.843,3.012],.036,0xb79c74,6);
    crate(0,3.188,3.014,.729)
   })
  }else{
   box(6.041,1.737,4.593,3.82,2.592,3.962,stone);
   roof(6.041,3.044,4.593,4.219,4.28,1.319,.071);
   door(5.433,.47,6.59,1.395,1.932,true);
   archWindow(7.201,1.322,6.6,.574,1.217);
   for(let j=0;j<3;j++)barrel(3.1+.5*j,.465,5.955,.646)
  }
 }
 function palace(){
  box(0,.09,0,14.754,.18,17.62,stone);
  for(const a of [-1,1]){
   box(7.18*a,1.199,0,.379,2.358,17.631,stone);
   box(7.18*a,2.362,0,.476,.1,17.711,tile);
   box(a*4.171,1.176,8.584,6.236,2.35,.36,stone);
   box(a*4.171,2.373,8.584,6.41,.146,.632,tile);
   at(a*4.42,.171,4.368,.086*a,()=>{
    box(0,.875,0,2.849,1.77,2.953,lightStone);
    frame(0,1.74,0,3.426,3.322,1.864,boards);
    both(0,0,3.41,3.321,()=>{for(const x of [-1,0,1])window(x,2.435,.063,.566,.822)});
    roof(0,3.644,0,3.97,3.936,1.395,.047)
   });
   for(let i=0;i<4;i++)cypress(a*(5.813-i*.63),.17,1.328-i*.694,1.25-.1*i);
   plants(3.934*a,.188,2.047,3.153,6);
   box(a*2.97,.196,1.08,2.751,.042,1.838,0x66833d)
  }
  box(0,1.074,-8.636,14.71,2.155,.298,stone);
  portal(0,.1,8.543,1.665,2.915);
  box(0,1.454,-5.812,12.348,2.681,4.185,stone);
  gallery(0,.17,-2.418,10.913,2.688,6);
  frame(0,2.791,-5.067,11.362,5.574,2.141,boards);
  both(0,-5.067,11.362,5.574,(w,a,side)=>{
   const n=side?4:8;
   for(let i=0;i<n;i++)window((i+.5-n/2)*w/n,3.817,.069,.795,1.09,true)
  });
  roof(0,4.962,-5.067,11.981,6.069,1.795,.244);
  for(let j=-1;j<=1;j++){
   const x=j*2.982;
   box(x,5.532,-6.818,.43,1.677,.454,brick);
   box(x,6.386,-6.819,.514,.169,.528,lightStone);
   roof(x,6.509,-6.818,.605,.607,.374,0)
  }
 }
 function buildMosque(late){
  box(0,.119,0,13.781,.236,13.222,stone);
  const z=-1.066;
  for(let i=0;i<4;i++)at(0,.206,z,i*PI/2,()=>{
   box(2.548,2.746,2.548,1.091,5.551,1.091,stone);
   box(2.548,5.382,2.548,1.131,.133,1.131,lightStone);
   if(late||i===1||i===3){
    arch(0,3.361,2.547,4.084,1.943,.312,.732,lightStone,true,true,16);
    if(late){
     spandrel(0,3.385,2.547,4.077,1.962,.58,stone,true);
     at(0,0,0,0,()=>{
      cyl(0,1.503,2.829,1.996,3.117,stone,16);
      for(let j=-2;j<=2;j++)at(0,0,2.829,(j+.5)*PI/8,()=>archWindow(0,1.951,1.97,.38,.848,brick,true,true));
      canopy(0,3.046,2.83,2.078,1.417,false,true,16)
     })
    }
   }
   for(const x of [-1.921,0,1.921]){
    box(x,2.456,1.735,.138,5.063,.13,oak);
    beam([x,1.041,1.735],[x+.782,3.158,1.735],.081,boards)
   }
   for(const y of [1.465,3.138,4.926])box(0,y,1.744,4.5,.103,.237,boards);
   if(i===2||i!==0&&!late)wall(-5.76,5.319,5.71,5.319,1.123,.42,10,2.187);
   if(!late&&i===0)gallery(-2.331,0,5.75,6.731,3.125,3);
   if(late)gallery(0,0,5.328,10.347,2.393,6,true)
  });
  if(late){
   for(const sign of [-1,1]){
    const x=sign*5.461;
    cyl(x,2.604,1.494,.628,5.139,stone,12,.476);
    for(let i=0;i<5;i++)box(x+.356*cos(i*1.257),5.552,1.494+.356*sin(i*1.257),.102,1.034+rnd(),.119,oak)
   }
   drum(0,5.571,z,2.883,.921,12,stone,brick);
  }
  const y=late?6.443:3.642,r=late?2.934:2.257;
  for(let i=0;i<(late?16:3);i++)at(0,y,z,late?i*tau/16:0,()=>{
   const q=(i,a)=>[r*cos(i*PI/12)*sin(a),r*sin(i*PI/12),r*cos(i*PI/12)*cos(a)];
   const pt=j=>[-r*cos(j*PI/12),r*sin(j*PI/12),(i-1)*1.571];
   for(let j=0;j<(late?6:12);j++){
    if(late){
     beam(q(j,0),q(j+1,0),.104,oak);
     if(i>=3&&i<=12&&j<5)panel(q(j,-.196),q(j,.196),q(j+1,.196),q(j+1,-.196),brick)
    }else{
     beam(pt(j),pt(j+1),.236,oak);
     if(i<2&&j%2===0)box(pt(j)[0],pt(j)[1],pt(j)[2]+.766,.12,.138,1.582,boards)
    }
   }
   if(late)beam(q(2,0),q(2,PI/8),.146,boards);
  });
  winch(4,.267,4.351,.18);
  for(let i=0;i<7;i++)box(-4.791+(i%3)*.32,.353+floor(i/3)*.177,5.644,.261,.182,1.596,boards)
 }
 function chain(){
  box(1.41,.515,-2.56,7.412,1.031,5.311,stone);
  box(-.714,3.298,-2.56,3.878,6.602,4.31,stone);
  belt(-.714,-2.56,3.878,4.31,[2.704,4.733,6.293]);
  roof(-.714,6.623,-2.56,4.343,4.613,1.444,.066);
  both(-.714,-2.56,3.878,4.31,()=>panes(0,5.113,0,2,.866,.497,.948,brick,true));
  archWindow(-.716,1.11,-.39,1.193,1.351,brick,true);
  winch(2.854,1.057,-1.788,.811);
  for(let j=0;j<29;j++){
   const z=-.255+j*.297;
   ring(-.714,j<5?1.657-j*.22:.572+.059*cos(j*.62),z,.191,.048,iron,10,4,j%2?'yz':'xz')
  }
  for(const z of [2.59,5.74]){
   for(let i=-2;i<=2;i++)rod([-1.816,.267,z+i*.239],[.416,.267,z+i*.239],.127,boards,8);
   for(const a of [-1.455,.047])box(a,.441,z,.097,.113,1.29,timber)
  }
 }
 return [()=>fleet(false),palace,()=>buildMosque(false),()=>fleet(true),()=>buildMosque(true),chain]
}
