import {stone,baseStone,lightStone,boards,oak,timber,tile,brick,iron,black} from '../geometri.mjs';
const PI=Math.PI,tau=2*PI;
 const {sin,cos,hypot,max,ceil,atan2}=Math;
export function N03(k,p,h,e){
 const {at,box,beam,rod,cyl,rnd,pick}=k;
 const {roof,door,arch}=p;
 const {archWindow,drum,wall,canopy,belt,panes,both,gallery}=h;
 const {sand,crosses,fascia,gate,drawbridge,squareTower,taper}=e;

 function ruin(){
  box(0,.153,0,9.767,.306,17.889,baseStone);
  for(let s of [-1,1]){
   const h=s>0?6.194:9.136;
   box(s*3.427,h/2,7.174,3.127,h,3.463,sand);
   for(let y of [2.351,5.439])fascia(s*3.427,7.174,3.129,3.467,y);
   for(let i=0;i<8;i++)box(s*3.427+(i-3.5)*.388,h,8.691,.38,.351+rnd()*1.31,.43,pick([lightStone,baseStone]));
   for(let s2 of [-1,1]){
    archWindow(s*3.427+s2*.453,3.453,8.918,.58,1.423,lightStone,true);
    if(s<0)archWindow(s*3.427+s2*.453,6.34,8.918,.58,1.965,lightStone,true)
   }
   at(s*4.494,0,-1.174,s*PI/2,()=>{
    gallery(0,.234,0,13.424,3.737,6,false,false);
    for(let j=0;j<=6;j++)taper((j-3)*2.228,.134,.416,.647,3.632,.199)
   });
   at(s*2.076,0,-1.237,s*PI/2,()=>{
    gallery(0,.234,0,13.407,4.953,6,false,false);
    box(0,5.658,0,13.481,1.441,.297,stone);
    panes(0,5.064,.152,6,2.225,.661,1.156,baseStone,true);
    for(let j=0;j<15;j++)box((j-7)*.894,6.422,0,.861,rnd()*.829+.156,.306,baseStone);
    for(let x of [-5.164,-3.2,-1.164,1.031])beam([x,4.591,.084],[x,3.749,2.871],.169,timber)
   })
  }
  gate(0,8.089,2.462,1.516,2.089,1.259,3.841,4.821);
  at(0,.222,-6.779,0,()=>{
   cyl(0,2.343,0,2.811,4.697,sand,16);
   for(let i=-3;i<=3;i++)at(0,0,0,PI+(i+.25)*PI/4,()=>archWindow(0,1.859,2.775,.723,2.077,lightStone,true))
  });
  box(5.418,2.163,-2.145,4.672,4.329,4.658,lightStone);
  fascia(5.418,-2.145,4.659,4.66,4.236);
  both(5.418,-2.145,4.672,4.658,()=>panes(0,1.461,0,3,1.235,.546,1.623,sand,true));
  drum(5.418,4.353,-2.145,2.172,1.042,8,stone,lightStone);
  canopy(5.418,5.36,-2.145,2.171,1.412,false,false,20);
  for(let j=0;j<116;j++){
   box((rnd()-.5)*7.584,.429,-4.119+rnd()*10.492,.262+rnd()*.478,.221+rnd()*.344,.321,pick([sand,brick,stone]),rnd()*PI)
  }
  for(const [x,z] of [[-.939,2.459],[1.097,-3.151]])beam([x,.523,z],[x*2.088,5.935,z-3.044],.224,timber)
 }
 function chapel(){
  box(0,2.02,.847,5.581,4.058,8.478,stone);
  for(let y of [.448,3.977])fascia(0,.847,5.581,8.478,y);
  at(0,4.113,.846,PI/2,()=>roof(0,0,0,9.151,6.145,2.801));
  cyl(0,1.573,-3.097,2.421,3.152,sand,18);
  cyl(0,3.171,-3.097,2.567,.163,baseStone,18);
  cyl(0,4.079,-3.097,2.69,1.871,tile,18,.19);
  for(let i=-1;i<=1;i++)at(0,0,-3.097,PI+(i+.191)*tau/9,()=>archWindow(0,1.104,2.394,.432,1.482,lightStone,true));
  for(let s of [-1,1])at(2.797*s,0,.812,s*PI/2,()=>{
   panes(0,1.325,0,4,1.867,.466,1.842,lightStone,true);
   for(let x of [-3.678,0,3.678])taper(x,.046,.427,.664,3.506,.338)
  });
  door(0,.01,5.099,1.662,2.315,true,true);
  arch(0,2.168,5.154,1.712,.837,.194,.286,lightStone);
  for(let s of [-1,1])box(s*.958,1.094,5.157,.164,2.19,.199,lightStone);
  for(let s of [-1,1])box(.697*s,6.838,4.787,.266,2.599,.776,stone);
  arch(0,8.064,4.783,1.169,.527,.207,.667,sand);
  box(0,8.734,4.793,1.731,.226,.842,lightStone);
  roof(0,8.855,4.79,2.063,1.239,.583,.103);
  cyl(0,7.638,4.801,.442,.571,0x9a6a36,12,.231);
  cyl(0,7.869,4.801,.077,1.249,iron,8);
  crosses(0,9.407,4.805,.931)
 }
 function hill(){
  const rise=2.303;
  box(0,rise/2,-3.222,13.424,rise,5.322,baseStone);
  at(0,rise,-2.692,0,()=>{
   gate(0,0,2.974,3.401,2.191,1.484,4.122,5.717,true);
   door(0,.032,1.116,2.927,3.358,true,true);
   for(let s of [-1,1]){
    squareTower(3.912*s,.132,3.681,4.012,8.552,3.428);
    belt(3.912*s,.132,3.681,4.012,[1.428,1.684,3.859,4.063,6.271],brick);
    wall(s*5.327,.411,s*6.954,-.924,4.719,.874,3,3.746,false);
   }
   box(0,5.464,1.831,4.317,1.492,1.536,boards);
   for(let i=-3;i<=3;i++){
    box(i*.597,5.518,2.611,.163,.575,.04,black);
    beam([i*.597,4.128,1.558],[i*.597,4.867,2.673],.157,timber)
   }
   roof(0,6.288,1.812,4.778,2.069,1.293,.4)
  });
  for(let i=0;i<18;i++){
   const y=rise*(18-i)/18,x=max(0,i-5)*.137,z=-.476+.384*i;
   box(x,y/2,z,3.876,y,.4,stone);
   for(let s of [-1,1]){
    box(x+s*1.871,y+.298,z,.419,.851,.416,baseStone);
    box(x+s*1.871,y+.751,z,.472,.129,.421,lightStone)
   }
  }
 }
 function revet(ax,az,bx,bz,h,deep=false,burn=false){
  const d=hypot(bx-ax,bz-az),n=ceil(d/.328);
  at((ax+bx)*.5,0,(az+bz)*.5,-atan2(bz-az,bx-ax),()=>{
   if(deep)box(0,h*.389,0,d,h*.778,2.186,burn?0x4c392c:0x98633e);
   const mat=burn?0x36251d:oak;
   for(let z of deep?[1.1,-1.1]:[0]){
    for(let i=0;i<n;i++){
     const x=d*((i+.5)/n-.5),length=h*(burn?.28+rnd()*.81:.946+rnd()*.079),wood=burn?pick([0x2a211f,0x483325,0x65554b]):pick([oak,timber,boards]);
     const tip=[x+(rnd()-.5)*(burn?.561:.072),length,z+(rnd()-.5)*(burn?.811:.058)];
     rod([x,.011,z],tip,.193,wood,7,.177);
     rod(tip,[tip[0],length+.412,tip[2]],.181,burn?0x231d19:boards,7,.012)
    }
    for(let j of [.284,.684]){
     const f=z+(z<0?-.151:.151);
     if(!burn)box(0,h*j,f,d,.216,.16,mat);
     else beam([-d*.5,h*j,f],[d*.45,h*.233,f+.473],.207,mat);
     if(burn)continue;
     for(let i=-1;i<=1;i++)for(let m=-1;m<=1;m++)box(i*d*.331+m*.069,h*j,f+(z<0?-.074:.074),.049,.261,.119,0xb49664)
    }
   }
  })
 }
 function lintel(w){
  for(let s of [-1,1]){
   box(s*w/2,1.687,0,.354,3.379,.483,timber);
   beam([s*w/2,2.478,0],[s*(w/2-.881),3.196,0],.219,oak);
   at(s*(w/2-.158),0,.042,-s*.994,()=>{
    const d=w*.431;
    box(-s*d/2,1.429,0,d,2.844,.16,boards);
    for(let y of [.419,2.402])box(-s*d/2,y,.079,d,.193,.118,timber);
    beam([-s*.103,.463,.117],[-s*(d-.121),2.311,.117],.139,iron)
   })
  }
  box(0,3.441,0,w+.712,.48,.582,oak)
 }
 function outwork(){
  for(let s of [-1,1]){
   revet(2.053*s,-.425,s*7.129,-2.241,3.893,true);
   for(let f of [-1,1])box(s*2.05,2.479,1.463*f,.436,4.919,.451,timber);
   beam([s*2.061,2.578,1.433],[s*2.061,3.948,2.113],.226,boards)
  }
  lintel(4.12);
  box(0,4.817,0,4.653,2.369,4.129,boards);
  both(0,0,4.653,4.129,len=>{
   for(let i=-2;i<=2;i++){
    box(len*i*.187,4.899,.083,.124,2.181,.192,oak);
    if(i<2)box(len*(i+.5)*.187,5.311,.019,.53,.64,.092,black)
   }
   for(let y of [3.887,5.942])box(0,y,.061,len,.23,.205,timber)
  });
  roof(0,6.012,0,5.271,4.921,2.207,.117);
  drawbridge(0,.232,3.512,6.519,.147)
 }
 function town(){
  for(let s of [-1,1]){
   revet(4.172*s,0,7.334*s,-1.711,3.653);
   const x=3.356*s;
   cyl(x,2.638,0,1.534,5.271,timber,24);
   for(let i=0;i<24;i++)at(x,0,0,tau*i/24,()=>{
    cyl(0,2.62,1.476,.203,5.247,pick([oak,timber,boards]),7);
    if(i%3===0)box(0,4.458,1.663,.227,.642,.051,black)
   });
   for(let y of [.419,1.962,3.803,5.064])cyl(x,y,0,1.73,.143,oak,24);
   cyl(x,6.418,0,1.998,2.697,boards,18,.054);
   for(let j=0;j<12;j++)rod([x+sin(j*PI/6)*2,5.071,cos(j*PI/6)*2],[x,7.794,0],.059,timber,5,.027)
  }
  lintel(3.791);
  drawbridge(0,.031,3.431,3.272,.158,false)
 }
 function ashes(){
  const coal=0x2e221c;
  box(0,.136,0,13.514,.269,8.371,0x594338);
  revet(-6.64,2.191,-1.413,-.348,3.971,true,true);
  revet(1.611,-.386,6.603,1.871,3.546,true,true);
  for(let f of [-1,1]){
   for(let s of [-1,1]){
    const y=3.877+rnd()*1.815;
    box(s*1.662,y/2,-1.093+1.513*f,.359,y,.412,coal)
   }
   beam([f*1.662,3.761,-2.683],[f*1.662,3.33,.436],.296,coal);
   beam([-1.687,.377,-1.092+f*1.598],[1.657,2.076,-1.092+f*1.598],.255,0x443229)
  }
  for(let j=0;j<56;j++){
   const x=(rnd()-.5)*11.19,z=1.415+rnd()*2.314;
   if(j<12)rod([x,.388,z],[x+rnd()*1.207,.419+rnd()*.481,z-1.672],.133,pick([coal,0x563622,0x372a22]),7);
   else box(x,.328,z,.308+rnd()*.714,.158,.412,pick([0x3c2f2a,0x928576,0xa19784]),PI*rnd())
  }
 }
 return [ruin,chapel,hill,outwork,town,ashes]
}
