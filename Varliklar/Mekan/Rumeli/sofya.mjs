// R01 son iki göz ve R02 ilk iki göz. Sofya'nın iki kilisesi
// Osmanlı dönemindeki camiye dönüşümlerinden önce gösterilir.
import {stone,brick,baseStone,lightStone,boards,oak,timber,black,brass,iron} from '../geometri.mjs';
const {PI:pi,sin,cos,ceil}=Math,tau=pi*2;
export function sofya(k,p,h,e,s,u,r){
 const {at,box,beam,rod,face,panel,cyl,ring,pick,rnd}=k;
 const {door,arch,lean}=p;
 const {both,panes,steps,archWindow}=h;
 const {edge,facetRoof,apse,gable,pale,honey}=s;
 const {patches,fort,granit,local}=u;
 const {warm,burnt,rust,ashlar,lead,banded,ashlarWall,screen,porch}=r;
 // Düşey tuğla dilimlerinin üzerinde kemerin rengini değiştiren dar derz.
 function brickArch(x,y,z,w,H,detail=false){
  archWindow(x,y,z,w,H,burnt,true,true);
  const B=y+H-w*.5;
  arch(x,B,z+.101,w+.089,w*.5+.043,.132,.121,warm,false,false,8);
  if(detail)arch(x,B,z+.077,w+.386,w*.5+.193,.074,.094,burnt,false,false,9);
 }
 function churchDoor(x,y,z,w,H){
  archWindow(x,y,z+.036,w,H,warm,true);
  door(x,y+.056,z+.074,w-.168,H-w*.5-.153,false,true);
  for(let t of [-1,1])box(x+t*(w/2+.186),y+(H-w*.5)*.5,z+.116,.268,H-w*.5,.261,warm);
  for(let j=0;j<3;j++)arch(x,y+H-w*.5,z+.081+j*.064,w+.451*j,w*.5+.223*j,.218,.201,j===1?burnt:warm,false,false,13);
  const N=21;
  const point=(i,thick)=>[x-(w*.5+thick)*cos(pi*i/N),y+H-w*.5+(w*.5+thick)*sin(pi*i/N),z+.315];
  for(let j=0;j<N;j++)face(point(j,.457),point(j+.063,.457),point(j+.063,.651),point(j,.651),0xc98861);
 }
 function drum(x,z,r,y,H,n,count,rise){
  const L=2*r*sin(pi/n),ap=r*cos(pi/n);
  cyl(x,y+H*.5,z,r,H,warm,n);
  for(let j=0;j<n;j++)at(x,0,z,(j+.5)*tau/n,()=>{
   panel([-L/2,y,ap+.021],[L/2,y,ap+.021],[L/2,y+H,ap+.021],[-L/2,y+H,ap+.021],j%5?warm:burnt);
   if(j%(n/count)===0)brickArch(0,y+H*.261,ap+.034,.389,H*.554);
   box(0,y+H-.186,ap+.021,L+.05,.127,.113,burnt);
   for(let i of [-1,1])box(i*L*.213,y+H-.248,ap+.074,.116,.198,.159,warm,.353);
  });
  facetRoof(x,y+H,z,r+.187,rise,n,rust,0);
  e.crosses(x,y+H+rise,z,.832);
 }
 function george(){
  const W=6.734,D=6.435,H=3.139;
  box(0,.229,0,W+.095,.461,D+.116,local);
  box(0,H/2+.161,0,W,H-.316,D,warm);
  box(0,H,0,W+.139,.162,D+.131,burnt);
  for(let t of [-1,1])at(t*W*.5,0,0,t*pi/2,()=>{
   for(let j of [-1,1])brickArch(j*2.041,.934,.024,.411,1.414);
   lean(0,H+.048,-.716,D+.223,1.796,.739,rust);
   patches(0,.573,.017,D,2.223,31,[warm,brick,burnt]);
  });
  for(let t of [-1,1]){
   at(0,0,t*D*.5,t===1?0:pi,()=>{
    lean(0,H+.074,-.631,W+.118,1.572,.679,rust);
    for(let a of [-2.871,2.871]){
     at(a,0,-.139,pi,()=>apse(0,0,.966,2.856,.578,7,warm,rust,false));
    }
   });
  }
  at(0,0,D*.5+.614,0,()=>{
   box(0,1.926,0,3.784,3.842,1.661,warm);
   lean(0,3.876,0,4.152,1.957,.607,rust);
   box(0,.224,.742,3.912,.449,.241,fort);
   churchDoor(0,.172,.849,1.368,2.387);
   steps(0,0,1.044,1.489,.197,2,.202);
  });
  apse(0,-D*.5+.176,1.756,3.608,.903,8,warm,rust,false);
  drum(0,0,2.929,2.822,3.919,24,8,1.224);
 }
 function sophia(){
  const D=13.513,F=6.014,Z=F-D*.5,A=4.041,B=6.885,C=-3.694;
  const L=4.963,W=9.767;
  box(0,.228,Z,W+.172,.457,D+.187,fort);
  box(0,A*.5+.146,Z,W,A-.281,D,warm);
  box(0,(A+B)/2,Z,L,B-A+.019,D,warm);
  gable(0,B,Z,L,D,1.468,warm,rust,.215);
  // Ana kütlenin iki yanında daha alçak nefler. Transept kollarının
  // uçları ve apsisler, kubbeli kesişimin çevresinde dışarı taşar.
  for(let t of [-1,1]){
   at(t*3.713,0,Z,t*pi/2,()=>{
    lean(0,A,-.063,D+.292,2.693,.909,rust);
    for(let j of [-5.31,-.642,1.039,2.726,4.413,5.981]){
     const a=-t*j;
     brickArch(a,1.431,1.182,.476,1.746);
     if(j>-.669)brickArch(a,5.259,-1.193,.501,1.221);
    }
    patches(0,.537,1.181,D,2.644,48,[warm,burnt,brick]);
   });
   at(t*4.285,0,C,t*pi/2,()=>{
    box(0,2.926,0,3.913,5.824,3.698,warm);
    gable(0,5.899,0,3.916,3.743,1.116,warm,rust,.168);
    brickArch(0,3.586,1.873,.651,1.523,true);
    at(0,0,1.822,pi,()=>apse(0,0,1.216,3.389,.714,7,warm,rust,false));
   });
  }
  for(let t of [-1,1])at(0,0,Z+D*.5*t,t>0?0:pi,()=>{
   for(let j of [-1,0,1])brickArch(j*1.023,5.173,.037,.481,1.271);
   for(let j of [-1,1])brickArch(j*3.534,1.412,.019,.592,1.581,true);
   if(t===1){
    churchDoor(0,.163,.031,1.452,2.391);
    steps(0,0,.189,1.692,.208,2,.227);
    for(let j of [-1,0,1])brickArch(j*1.036,3.344,.027,.457,1.227);
   }else at(0,0,0,pi,()=>apse(0,-.017,1.986,4.609,.976,8,warm,rust,false));
  });
  drum(0,C,2.253,7.044,2.541,12,12,.998);
 }
 // Sredets'in önünde tek açıklık ve kapanır parmaklık,
 // ardında asıl Roma kapısının iki yaya ve bir ana geçidi.
 function gate(){
  function pentagon(x){
   const H=6.887;
   const outline=[[-2.186,-2.794],[-2.186,.869],[0,2.976],[2.186,.869],[2.186,-2.794]];
   at(x,0,1.642,0,()=>{
    for(let j=0;j<5;j++){
     const a=outline[j],b=outline[(j+1)%5];
     edge(a,b,L=>{
      box(0,H*.5,-.149,L,H,.308,ashlar);
      box(0,.214,-.098,L+.169,.444,.374,local);
      for(let y of [1.198,1.386,2.972,3.157,4.977,5.171,6.213])box(0,y,-.078,L+.123,.151,.259,warm);
      patches(0,.631,.021,L,5.579,27);
      for(let k=0;k<4;k++){
       const u=L*((k+.5)/4-.5);
       beam([u,H-.741,.019],[u,H-.224,.261],.264,baseStone,.227);
      }
      box(0,H-.097,.042,L+.261,.394,.474,fort);
      for(let i=0;i<3;i++){
       const u=L*((i+.5)/3-.5);
       box(u,H+.304,.11,L*.204,.579,.477,ashlar);
       box(u,H+.605,.106,L*.217,.113,.496,pale);
      }
      box(0,4.088,.026,.173,.771,.061,black);
     });
     face([a[0],H,a[1]],[b[0],H,b[1]],[0,H,0],null,fort);
     face([a[0]*.914,H+.073,a[1]*.914],[b[0]*.914,H+.073,b[1]*.914],[0,H+1.411,0],null,rust);
     beam([a[0]*.914,H+.073,a[1]*.914],[0,H+1.411,0],.077,0xa95a35);
    }
   });
  }
  const W=3.369;
  box(0,.081,-.191,10.264,.159,9.761,local);
  for(let t of [-1,1]){
   pentagon(t*4.328);
   box(t*6.264,2.131,-2.713,.537,4.269,4.278,fort);
   for(let j=0;j<5;j++)box(t*6.264,4.481,-1.143-j*.824,.519,.523,.469,ashlar);
   for(let y of [.917,2.561,3.639])box(t*6.264,y,-2.753,.599,.179,4.283,brick);
  }
  const Z=1.799;
  e.gate(0,Z,W,1.513,2.682,1.837,4.964,5.51,true,ashlar);
  arch(0,2.682,Z+.914,W,1.837,.34,.226,warm,false,true,16);
  box(0,5.461,Z,4.414,.146,1.548,pale);
  for(let j=-2;j<=2;j++)box(j*.858,5.752,Z+.311,.456,.445,.514,fort);
  for(let j=-4;j<=4;j++){
   const x=.361*j;
   box(x,3.766,Z+.36,.087,2.249,.105,timber);
   cyl(x,2.511,Z+.36,.009,.302,iron,6,.071);
  }
  for(let y of [2.741,3.163,3.739,4.119])box(0,y,Z+.348,W,.119,.121,iron);
  e.gate(0,-3.932,2.954,1.361,2.161,1.326,4.339,4.79,false,ashlar);
  for(let t of [-1,1]){
   e.gate(t*4.262,-3.932,1.403,1.361,1.874,.713,4.221,4.79,false,fort);
   for(let a of [2.364,5.411])box(t*a,2.298,-4.657,.482,4.618,.326,local);
  }
  for(let y of [4.114,4.582])box(0,y,-3.932,12.718,.138,1.452,brick);
  for(let j=-7;j<=7;j++)box(j*.837,5.026,-4.006,.447,.519,.723,fort);
 }
 function buyuk(){
  const W=11.328,H=6.51,F=4.087,Z=F-W*.5;
  box(0,H*.5, Z,W,H,W,ashlar);
  box(0,.216,Z,W+.112,.426,W+.115,granit);
  banded(0,Z,W,W,[.773,1.769,1.933,3.074,3.242,4.448,4.619,5.996,6.161],brick,.108);
  box(0,H,Z,W+.211,.181,W+.243,lead);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const x=i*3.627,z=Z+j*3.627;
   cyl(x,H+.209,z,1.78,.422,ashlar,12);
   cyl(x,H+.311,z,1.808,.141,warm,12);
   cyl(x,H+.429,z,1.847,.076,lead,12);
   h.canopy(x,H+.446,z,1.786,1.197,false,false,16);
   cyl(x,H+1.751,z,.067,.24,brass,7,.018);
  }
  both(0,Z,W,W,(L,t,side)=>{
   for(let j=-1;j<=1;j++){
    const a=j*3.714;
    const decorate=t>0||side;
    if(side||t!==1||j)screen(a,1.031,.051,.876,1.801,warm,decorate);
    screen(a,4.267,.051,.797,1.498,brick);
   }
   patches(0,.427,.009,L,5.723,48,[fort,honey]);
  });
  h.portal(0,.233,F+.126,1.706,2.729,pale);
  porch(W,F,.234,3.187,2.541,'tile');
  // Açılı bakışta ana kütlenin ardında kalan tek minare.
  u.minaret(6.036,Z-4.639,12.902,.478,brick);
 }
 return {'sofia-george':george,'sofia-sophia':sophia,'sofia-gate':gate,'sofia-buyuk':buyuk};
}
