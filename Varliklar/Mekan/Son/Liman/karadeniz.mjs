// S09 · Sinop ve Ayasuluk. İbadet yapılarının avlu girişleri +Z'ye dönük.
import {stone,baseStone,lightStone,brick,boards,slate} from '../../geometri.mjs';
import {limestone,ashlar,clay} from '../../Kiyi/ortak.mjs';
import {dockwork} from './deniz.mjs';
const {PI,sin,cos,abs}=Math;
const green=0x477964;
export function sinopEphesus(k,p,h,s,e,a){
 const {at,box,face,cyl,rod,ring,sphere,pick,rnd}=k;
 const {roof,arch,door,lean}=p;
 const {archWindow,minaret,canopy,drum,belt,gallery}=h;
 const d=dockwork(k,p,h,s,e,a);
 function court(x,y,z,w,l,n,m){
  box(x,y-.101,z,w,.194,l,ashlar);
  for(let j=0;j<n;j++)for(let i=0;i<m;i++)
   box(x+w*((j+.5)/n-.5),y,z+l*((i+.5)/m-.5),w/n-.019,.061,l/m-.018,pick([lightStone,stone,limestone]));
 }
 function relief(x,y,z,W,H){
  // Taş taçkapıda iç içe silmeler, mukarnas sıraları ve iki kabara.
  const u=W/2,w=W*.559,clr=0xb19a74;
  box(x,y+H/2,z,W,H,.572,lightStone);
  for(let dir of [-1,1]){
   for(let j=0;j<3;j++){
    const X=x+dir*(u-.089-j*.119),Z=z+.292+j*.017;
    box(X,y+H/2,Z,.068,H,.118,j%2?ashlar:stone);
   }
   box(x+dir*(u-.19),y+.193,z+.263,.421,.391,.395,ashlar);
   for(let j=0;j<12;j++){
    const a=PI*j/6,X=x+dir*W*.309,Y=y+H*.826;
    face([X+.23*cos(a),Y+.23*sin(a),z+.315],[X+.142*cos(a+.268),Y+.142*sin(a+.268),z+.412],[X+.23*cos(a+.5236),Y+.23*sin(a+.5236),z+.315],null,clr);
   }
   ring(x+dir*W*.309,y+H*.826,z+.339,.256,.039,ashlar,12,4,'xy');
  }
  for(let j=0;j<3;j++)box(x,y+H-.066-j*.147,z+.231,W-.246*j,.091,.292,j%2?ashlar:lightStone);
  const base=y+H*.546;
  arch(x,base,z+.361,w,H*.344,.146,.291,stone,false,true,12);
  for(let j=0;j<4;j++){
   const n=9-j*2,step=w/9,ystart=base+.067*j*H;
   for(let i=0;i<n;i++){
    const u=x+step*(i-(n-1)*.5),v=z+.312;
    const p0=[u,ystart-.146,v+.042],p1=[u-step*.497,ystart+.32,v],
      p2=[u+step*.498,ystart+.32,v],p3=[u,ystart+.249,v+.217];
    face(p0,p1,p3,null,i%2?limestone:ashlar);
    face(p0,p3,p2,null,i%2?lightStone:stone);
    face(p1,p2,p3,null,pick([ashlar,stone]));
   }
  }
  for(let dir of [-1,1])box(x+dir*(w/2+.081),(y+base)/2,z+.39,.18,base-y,.282,stone);
  archWindow(x,y,z+.294,w*.812,H*.477,ashlar,true);
  door(x,y,z+.362,w*.692,H*.366,true,true);
  arch(x,y+H*.369,z+.384,w*.763,H*.121,.124,.152,lightStone);
  box(x,y+.515*H,z+.354,w*.741,.199,.143,ashlar);
 }
 function slip(){
  d.hull(13.01,2.387,3.318);
  d.ladder([4.108,.021,.416],[2.19,4.731,.416],.751,13);
  d.ladder([-4.107,.014,3.567],[-1.673,4.699,3.567],.704,12);
  d.hoist(-3.626,2.577,8.658,-1);d.hoist(3.64,-4.418,8.521,1);
  for(let x of [-4.386,4.33]){
   d.trestle(x,0,5.931);d.trestle(x,0,7.229);
   for(let i=-1;i<=1;i++)box(x+i*.348,.994,6.354,.326,.207,2.946,boards);
  }
  d.trestle(3.864,0,4.822);
  d.lumber(5.33,0,1.417,5.736,4);d.lumber(-5.071,0,-4.511,6.071,5);
  box(0,1.953,-8.337,12.473,3.91,.676,limestone);
  box(0,3.337,-8.337,12.489,.172,.757,clay);
  a.notches(0,4.012,-8.337,12.476,12,.781,stone,.649);
  a.wing(1,6.042,-8.353,4.79,3.884,.653,limestone,-PI/2);
  for(let x of [-4.485,4.485])a.slit(x,1.938,-7.977,.239,.826,lightStone,true);
  e.lancet(.373,.308,-7.978,1.561,2.494,false,lightStone);
  door(.373,.12,-7.861,1.4,2.109,true,true);
  for(let i=0;i<3;i++)p.barrel(1.331+i*.938,0,-7.231,.738);
 }
 function alaeddin(){
  const W=14.998,D=5.194,Z=-4.696,H=4.021,F=Z+D/2;
  court(0,.155,.092,W,14.982,8,9);
  box(0,H/2,Z,W,H,D,limestone);
  belt(0,Z,W,D,[2.683,3.731],clay,.107);
  box(0,H,Z,W+.202,.176,D+.216,slate);
  for(let i=-2;i<=2;i++){
   const x=i*2.895,r=i===0?1.667:abs(i)===1?1.334:.941;
   const level=H+(i?.284:1.119);
   if(!i)drum(0,H,Z,r,1.119,8,stone,lightStone,true);
   else cyl(x,H+.128,Z,r,.261,lightStone,12);
   canopy(x,level,Z,r+.069,r*.743,false,false,20);
   h.finial(x,level+r*.743,Z,.638);
   if(i){
    archWindow(x,.191,F+.044,1.034,2.469,ashlar,true);
    door(x,.188,F+.084,.916,1.841,false,true);
   }
   else door(0,.197,F+.021,1.58,2.389,true,true);
  }
  gallery(0,.181,F+.926,W-.631,3.467,5,true,true);
  lean(0,3.734,F+.472,W-.024,1.124,.314,slate);
  for(let q of [-1,1]){
   const x=q*(W-.384)/2,Z=2.524;
   for(let v of [-1,1]){
    box(x,1.186,Z+v*2.929,.416,2.385,4.026,limestone);
    for(let y of [.349,1.917])box(x,y,Z+v*2.929,.439,.107,4.038,clay);
    box(x,2.413,Z+v*2.929,.511,.169,4.133,lightStone);
   }
   at(x,0,Z,q*PI/2,()=>e.gate(0,0,1.016,.512,1.612,.61,1.926,2.624,true,limestone));
   const u=q*4.458;
   box(u,1.221,7.314,5.958,2.442,.483,limestone);
   for(let y of [.461,1.935])box(u,y,7.314,5.984,.144,.537,clay);
   box(u,2.417,7.314,5.972,.172,.619,lightStone);
   at(q*W/2,0,-4.906,q*PI/2,()=>{
    for(let j of [-1,1])archWindow(j*1.13,1.127,.027,.664,1.291,lightStone,true,true);
   });
  }
  e.gate(0,7.337,1.479,.949,1.859,.936,3.072,3.358,true,limestone);
  arch(0,1.838,7.953,1.546,.975,.189,.123,lightStone,true,true);
  box(0,3.389,7.337,3.286,.167,1.131,pale);
  // Kuzeydoğu köşedeki Candaroğulları türbesi kubbeli, ana harimden bağımsız.
  const x=-5.827,z=5.764;
  cyl(x,1.263,z,1.092,2.232,limestone,8);
  cyl(x,2.344,z,1.146,.157,pale,8);
  for(let i=0;i<8;i++)at(x,.339,z,(i+.5)*PI/4,()=>archWindow(0,.309,1.006,.394,1.184,pale,true,true));
  canopy(x,2.459,z,1.143,.746,true,false,16);
 }
 const pale={...stone,tint:0xf4edde,base:0xe4d6b8};
 function pervane(){
  const W=10.746,D=15.211,H=3.286,Z=D/2;
  court(0,.112,0,W,D,8,10);
  for(let q of [-1,1])at(q*(W/2-1.081),0,0,-q*PI/2,()=>{
   box(0,H/2,0,D,H,2.15,limestone);
   for(let y of [.583,2.873])box(0,y,0,D+.031,.097,2.184,clay);
   for(let j=-2;j<=2;j++){
    const x=j*2.648;
    door(x,.168,1.084,.852,1.795,false);
    archWindow(x,2.148,1.083,.382,.691,lightStone,false,true);
    archWindow(x,1.701,-1.134,.541,.894,pale,true,true);
    box(x,3.893,-.191,.417,1.299,.481,limestone);
    box(x,4.556,-.191,.534,.124,.589,lightStone);
    box(x,4.647,-.191,.38,.063,.407,clay);
   }
   lean(0,2.876,.509,D+.157,3.446,1.014);
   gallery(0,.149,2.211,12.432,2.589,4,true,true);
   for(let u of [-1,1])box(u*7.186,1.524,1.651,.864,2.959,1.292,limestone);
  });
  for(let q of [-1,1]){
   const z=q*(Z-.477);
   box(0,1.592,z,W-3.954,3.193,.928,limestone);
   for(let h of [.479,2.689])box(0,h,z,W-4.014,.098,1.002,clay);
   roof(0,3.193,z,W-3.514,1.216,.471,.44);
   at(0,.119,z+.541,0,()=>relief(0,0,0,3.283,4.853));
   for(let u of [-1,1])archWindow(u*2.368,1.203,z+.476,.649,1.192,pale,true,true);
  }
  h.basin(0,.137,.173,1.105,false);
  h.finial(0,.66,.173,1.029);
 }
 function isa(){
  const W=13.142,Z=-5.159,D=6.421,H=4.752;
  court(0,.187,.187,W,16.84,8,10);
  box(0,H/2,Z,W,H,D,limestone);
  belt(0,Z,W,D,[.64,4.186],clay,.164);
  for(let q of [-1,1]){
   roof(q*4.018,H,Z,5.477,D+.326,.927,.225);
   for(let x of [2.91,4.547])for(let y of [1.026,3.114])archWindow(q*x,y,-1.922,.694,.988,lightStone,true,true);
   at(q*W/2,0,Z,q*PI/2,()=>{
    for(let j=-2;j<=2;j++){
     archWindow(j*1.203,1.164,0,.483,1.281,pale,true,true);
     if(q>0)archWindow(j*1.203,3.218,0,.401,.85,pale,true);
    }
   });
  }
  for(let q of [-1,1]){
   const z=Z+q*1.624;
   drum(0,H-.131,z,1.559,1.424,8,limestone,pale,true);
   canopy(0,H+1.291,z,1.615,1.251,true,false,20);
   h.finial(0,H+2.544,z,.719);
  }
  // Müze planında harime üçlü açıklıktan girilir. Mukarnaslı ana taçkapı batıya bakar.
  gallery(0,.181,-1.542,3.822,3.221,3,true,true);
  for(let i=-1;i<=1;i++)archWindow(i*1.273,.207,-1.926,.843,2.799,ashlar,true,false);
  door(0,.206,-1.844,.838,2.145,false,true);
  h.basin(0,.169,4.122,.861,false);
  h.finial(0,.663,4.122,.763);
  for(let q of [-1,1]){
   const x=q*(W/2-.298);
   box(x,1.408,3.281,.449,2.816,10.61,limestone);
   at(x,0,3.197,-q*PI/2,()=>{
    gallery(0,.199,1.294,10.032,2.611,5,true,true);
    for(let i=0;i<=5;i++)cyl((i-2.5)*10.032/5,1.103,1.294,.141,1.369,green,9);
    lean(0,2.877,.753,10.612,1.779,.619);
   });
   at(q*2.678,0,8.277,0,()=>{
    gallery(0,.202,0,2.833,2.585,2,true,true);
    for(let u of [-1,0,1])cyl(u*1.4165,1.098,0,.141,1.368,green,9);
    roof(0,2.87,0,3.21,1.212,.536,.42);
   });
   // İki tuğla gövde, avlunun doğu ve batı taçkapıları hizasında.
   const z=.083;
   minaret(x,z,10.73,1,brick,.402,'ring',.326);
   at(x,0,z,q*PI/2,()=>{
    if(q>0){
     relief(0,.147,.646,3.582,5.262);
     h.steps(0,0,1.071,2.286,.191,3,.228,pale);
    }else{
     archWindow(0,.154,.582,1.568,2.638,pale,true);
     door(0,.196,.704,1.191,1.937,true,true);
    }
   });
  }
  box(0,.359,8.383,W,.37,.471,ashlar);
  e.gate(0,8.153,1.679,.557,1.894,.761,2.647,3.036,true,limestone);
  for(let q of [-1,1]){
   box(q*3.938,1.451,8.406,5.191,2.634,.318,limestone);
   box(q*3.938,2.818,8.406,5.235,.151,.392,pale);
   for(let i of [1,2])archWindow(q*(1.432+i*1.555),.827,8.584,.518,1.248,lightStone,true,true);
  }
 }
 function citadel(){
  const points=[[-3.082,8.023],[1.004,8.509],[4.949,7.125],[6.243,3.809],[6.496,.014],[5.691,-3.986],[3.802,-6.727],[1.042,-8.274],[-2.496,-7.748],[-4.106,-5.291],[-5.423,-2.349],[-6.333,.674],[-6.119,3.832],[-5.267,6.094],[-4.496,7.321]];
  const H=1.24;
  const grass={...baseStone,tint:0xaaa873,base:0x9f8956};
  a.mass(points,0,H,ashlar,1.099,grass);
  for(let i=0;i<15;i++){
   const [x,z]=points[i],y=H+.11*(i%3);
   s.edge(points[i],points[(i+1)%15],L=>{
    if(i===3||i===9){
     at(0,H-.067,0,0,()=>{
      e.gate(0,0,1.047,.639,.936,.522,L,1.893,true,limestone);
      box(0,1.919,0,L+.042,.104,.702,pale);
     });
    }else{
     box(0,H+.854,0,L+.035,1.798,.518,limestone);
     box(0,H+1.232,0,L+.042,.126,.579,clay);
     a.notches(0,H+1.891,0,L,Math.ceil(L/.58),.449,stone,.327);
    }
    for(let i=0;i<3;i++){
     const x=L*(i/2-.5),z=.498+rnd()*.213;
     sphere(x,.418,z,.445+.379*rnd(),.376+.533*rnd(),.627,ashlar,6,3);
    }
   });
   if(i===7){
    cyl(x,(y+2.618)/2,z,.783,y+2.618,limestone,12);
    for(let v of [y+1.826,y+.655])cyl(x,v,z,.801,.095,clay,12);
    a.ringwall(x,z,y+2.618,.678,8,.39,limestone);
    continue;
   }
   box(x,(y+2.641)/2,z,1.078,y+2.641,1.193,limestone);
   h.crenels(x,z,y+2.659,1.122,1.271,3,3,.354);
   for(let a of [y+1.83,y+.623])box(x,a,z,1.097,.089,1.221,clay);
  }
  at(-1.776,H,-1.274,0,()=>{
   box(0,.844,0,3.812,1.717,3.267,limestone);
   roof(0,1.74,0,4.073,3.573,.662,.216);
   cyl(0,2.393,0,1.404,.849,limestone,10);
   canopy(0,2.883,0,1.481,1.051,true,false,16);
   gallery(0,.021,2.357,3.462,1.418,3,true,true);
   lean(0,1.554,1.997,3.86,1.041,.361);
   door(0,.018,1.652,.646,1.313,false,true);
   for(let u of [-1,1])at(1.915*u,0,0,u*PI/2,()=>archWindow(0,.42,0,.557,1.015,pale,true));
  });
  at(2.812,H,1.638,0,()=>{
   box(0,.478,0,2.156,.956,4.372,ashlar);
   for(let i=-1;i<=1;i++)sphere(0,.871,i*1.28,.913,.566,.679,stone,8,4);
   for(let q of [-1,1])at(q*1.086,0,0,q*PI/2,()=>{
    for(let j=-1;j<=1;j++)archWindow(j*1.321,.061,0,.549,.805,lightStone);
   });
  });
 }
 function landing(){
  const W=8.564,D=6.672,Z=-4.346,Y=1.668;
  box(0,Y/2,Z,W,Y,D,limestone);
  belt(0,Z,W,D,[.362,1.518],ashlar,.188);
  for(let q of [-1,1]){
   const x=q*3.816;
   box(x,Y+1.463,Z,.358,2.951,5.879,stone);
   at(x+q*.179,Y,Z,q*PI/2,()=>{
    for(let j of [-1,1])archWindow(j*1.48,.935,0,.659,1.232,pale,true);
   });
  }
  box(0,Y+1.449,Z-2.841,7.826,2.925,.362,limestone);
  s.arcade(-1.042,Y,Z+2.754,5.361,2.913,3,false,limestone);
  box(2.682,Y+1.446,Z+2.723,2.023,2.908,.424,stone);
  door(2.646,Y,Z+2.953,1.196,2.041,false,true);
  arch(2.646,Y+2.022,Z+2.951,1.148,.589,.162,.118,pale,true,false,9);
  roof(0,Y+2.958,Z,W+.053,D-.317,1.248,.421);
  p.crate(-2.226,Y,Z,.817);p.crate(-1.021,Y,Z,.912);
  d.jug(.879,Y,Z+1.461,1.085);p.barrel(2.347,Y,Z+1.514,.883);
  d.pier(5.019,9.301,Y,-1.239+4.639,5);
  at(3.842,0,3.604,-.041,()=>d.dinghy(7.696,1.049,1.113));
  rod([2.303,1.911,6.982],[3.671,1.372,7.227],.043,0xb58b52,5);
 }
 return {
  'sinop-slip':slip,'sinop-alaeddin':alaeddin,'sinop-pervane':pervane,
  'ayasuluk-castle':citadel,'ayasuluk-isa':isa,'ayasuluk-harbor':landing
 };
}
