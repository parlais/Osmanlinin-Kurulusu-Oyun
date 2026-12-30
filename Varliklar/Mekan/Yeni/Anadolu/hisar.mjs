// Y01, Y02 ve Y03'ün ilk hücreleri. Topoğrafya burada yalnızca maketin
// kaidesini kurar. Coğrafi sur çizgisi atlas verisinden ayrıca gelir.
import {stone,baseStone,lightStone,oak,timber,boards,brick,black,slate,iron,brass} from '../../geometri.mjs';
import {basalt,ochre} from './ortak.mjs';
const {PI:pi,sin,cos,hypot,ceil}=Math;
export function fortifications(k,p,h,a){
 const {at,face,panel,box,beam,cyl,ring,rod,rnd,pick}=k;
 // Kayalık şevin üç halkası. Orta halkada yüzler farklı yönlerde kırılır.
 function hill(points,y,spread,rugged=true){
  const loop=points.map(([x,z])=>{
   const q=hypot(x,z)||1,n=x/q,m=z/q,t=spread*(.778+.337*rnd());
   return [[x+t*n,0,z+t*m],[x+n*t*(.2+.54*rnd()),y*(.26+.416*rnd()),z+m*t*(.34+.38*rnd())],[x,y,z]];
  });
  const colors=rugged?[basalt,ochre,baseStone,baseStone]:[baseStone,ochre,ochre];
  for(let i=0;i<loop.length;i++){
   const q=loop[i],r=loop[(i+1)%loop.length];
   for(let j=0;j<2;j++){
    face(q[j],r[j],q[j+1],null,pick(colors),[[.06,.1],[.66,.1],[.32,.75]],j?.95:.87);
    face(q[j+1],r[j],r[j+1],null,pick(colors),[[.32,.75],[.66,.1],[.89,.73]]);
   }
   face(q[2],r[2],[0,y,0],null,baseStone);
   face(q[0],[0,0,0],r[0],null,basalt);
  }
 }
 function slit(x,y,z){
  box(x,y,z+.025,.106,.469,.055,black);
  box(x,y+.252,z+.044,.313,.078,.134,lightStone);
 }
 function tower(x,y,z,w,d,H,opts={}){
  const {hood=false,n=3,mat=stone,high=false}=opts;
  at(x,y,z,0,()=>{
   const g=.19;
   const v=(i,j,b)=>[i*(w/2+g*b),b?0:H,j*(d/2+g*b)];
   for(const s of [-1,1]){
    panel(v(-1,s,1),v(1,s,1),v(1,s,0),v(-1,s,0),mat);
    panel(v(s,-1,1),v(s,1,1),v(s,1,0),v(s,-1,0),mat);
   }
   box(0,.142,0,w+.437,.287,d+.437,baseStone);
   for(let b of [.42,.48,.81]){
    const side=2*g*(1-b);
    box(0,H*b,0,w+side+.052,b===.48?.052:.12,d+side+.052,b===.81?baseStone:brick);
   }
   h.both(0,0,w,d,()=>{
    slit(0,H*.633,.085);
    if(high)for(const s of [-1,1])slit(s*w*.212,H*.302,.132);
   });
   if(hood){
    box(0,H-.044,0,w+.26,.133,d+.26,timber);
    a.roof(0,H,0,w+.45,d+.45,.812,.037);
   }else h.crenels(0,0,H,w,d,n,n,n===3?.509:.442);
  });
 }
 function curtain(ax,az,bx,bz,H,n,base=0,mat=stone){
  const L=hypot(ax-bx,az-bz);
  at((ax+bx)/2,base,(az+bz)/2,-Math.atan2(bz-az,bx-ax),()=>{
   box(0,H/2,0,L,H,.592,mat);
   for(const b of [.17,.57,.86])box(0,H*b,0,L,.098,.638,b===.57?brick:baseStone);
   box(0,H-.068,0,L,.127,.766,baseStone);
   for(let j=0;j<n;j++){
    const u=L*((j+.5)/n-.5);
    box(u,H+.224,0,.533*L/n,.46,.53,mat);
    if(j%3===1)slit(u,H*.723,.306);
   }
  });
 }
 function gate(x,y,z,W,H,striped=false){
  const w=1.84,S=1.99,r=.877;
  at(x,y,z,0,()=>{
   for(const side of [-1,1])box(side*(W+w)*.25,H/2,0,(W-w)*.5,H,1.02,stone);
   p.spandrel(0,S,0,w,r,1.02,stone,true);
   const u=S+r+.162;
   box(0,(H+u)/2,0,w,H-u,1.02,stone);
   p.arch(0,S,.548,w-.168,r-.09,.228,.319,lightStone,striped,true,10);
   for(const side of [-1,1]){
    box(side*w*.501,S/2,.539,.231,S,.282,lightStone);
    box(side*w*.501,S-.066,.539,.371,.157,.434,baseStone);
    box(side*.421,1.033,-.206,.831,2.075,.158,oak);
    for(let i=0;i<4;i++)box(side*(.121+.201*i),1.026,-.111,.178,2.019,.046,i%2?oak:boards);
    for(const j of [.349,1.616])box(side*.438,j,-.053,.769,.105,.082,iron);
    ring(side*.193,1.067,.012,.104,.024,brass,8,3,'xy');
   }
   p.arch(0,S,-.524,w-.056,r-.033,.122,.172,baseStone,false,true,8);
   box(0,H-.111,0,W+.131,.165,1.127,baseStone);
   for(let i=-2;i<=2;i++)box(i*W*.2,H+.22,0,W*.115,.465,.517,stone);
   box(0,H-.436,.541,.794,.281,.124,lightStone);
  });
 }
 function house(x,z,w,d,y,H,turn=0,wood=false){
  at(x,y,z,turn,()=>{
   box(0,H/2,0,w,H,d,wood?boards:stone);
   box(0,H-.163,0,w+.148,.135,d+.148,timber);
   for(const s of [-1,1]){
    box(s*w*.483,H/2,0,.096,H,d+.043,wood?timber:baseStone);
    a.lattice(s*w*.319,.863,d*.5,.345,.565);
   }
   p.door(0,.059,d*.5,.724,1.214,true);
   h.archWindow(0,.564,-d*.5-.034,.446,.626,baseStone);
   at(0,.02,-d*.5,pi,()=>a.lattice(0,.892,0,.563,.622));
   a.roof(0,H,0,w+.378,d+.374,.664,.14);
  });
 }
 function kutahya(){
  const B=.809;
  hill([[-3.94,5.92],[-4.58,4.32],[-4.3,1.12],[-4.78,-1.49],[-3.99,-4.31],[-3.23,-6.55],[.36,-6.67],[3.27,-6.3],[3.98,-4.18],[4.55,-2.06],[4.03,1.46],[4.37,4.36],[3.61,6.16],[1.46,6.36],[-1.53,6.32]],B,1.154);
  at(0,B,-2.446,0,()=>hill([[-3.49,2.35],[-3.78,.26],[-3.46,-2.52],[-3.09,-3.598],[.037,-3.882],[2.875,-3.672],[3.53,-1.336],[3.544,1.747],[1.793,2.688],[-1.37,2.715]],.888,.452));
  gate(.365,B,5.487,3.876,3.67);
  tower(-2.995,B,4.805,2.124,2.14,4.484,{high:true,mat:ochre});
  tower(3.077,B,4.753,1.827,1.924,3.987);
  curtain(-2.933,4.847,-1.417,5.496,3.19,2,B);
  curtain(1.924,5.489,3.049,4.871,3.172,2,B);
  for(const s of [-1,1]){
   curtain(s*3.423,4.69,s*3.47,.145,2.81,6,B);
   curtain(s*3.47,.145,s*3.098,-4.82,3.871,7,B);
   tower(s*3.23,B,.077,1.718,1.738,4.183,{mat:s===1?stone:ochre});
  }
  const C=B+.888;
  curtain(-2.79,-5.093,2.733,-5.246,3.214,7,C);
  tower(-2.448,C,-4.843,1.77,1.904,4.446);
  tower(1.092,C,-4.46,2.518,2.681,5.83,{high:true,n:4});
  house(-1.467,-2.035,2.401,2.176,C,1.823);
  house(1.155,-1.721,2.428,1.902,C,2.061);
  house(-2.037,2.149,2.098,1.44,B,1.541,pi/2);
  h.steps(.326,B,.088,1.751,.89,6,.257);
  h.steps(.353,0,5.964,1.955,B,6,.223,baseStone);
  for(const s of [-1,1])for(let j=0;j<7;j++)at(s*(3.84+.296*rnd()),0,-5+j*1.537,rnd(),()=>{
   const t=1.5*rnd()+.853;
   cyl(0,t/2,0,.851,t,pick([baseStone,basalt,ochre]),5,.206);
  });
 }
 function manisa(){
  const B=1.13;
  hill([[-5.87,3.7],[-5.97,-.851],[-4.92,-3.726],[-2.522,-4.171],[1.553,-4.337],[4.574,-3.904],[5.631,-1.157],[5.317,2.574],[1.424,4.404],[-1.853,4.371]],B,1.12);
  const v=[[-4.823,3.28],[-4.83,-1.772],[-1.98,-3.538],[4.257,-3.313],[4.779,2.189]];
  for(let i=0;i<v.length-1;i++){
   const [x,z]=v[i],[u,t]=v[i+1];
   curtain(x,z,u,t,2.82,ceil(hypot(x-u,z-t)/.817),B,ochre);
  }
  curtain(-4.773,3.286,-1.28,3.584,3.136,5,B,ochre);
  curtain(2.079,3.578,4.755,2.179,3.137,4,B,ochre);
  gate(.483,B,3.625,3.829,3.504,true);
  tower(-4.367,B,2.755,1.906,2.008,3.902,{mat:ochre});
  tower(-3.994,B,-1.789,2.102,2.128,5.168,{mat:ochre,high:true});
  tower(4.312,B,1.963,1.837,1.845,4.336,{mat:ochre,hood:true});
  tower(3.88,B,-2.727,1.6,1.596,3.953,{mat:ochre});
  house(1.179,-2.354,2.984,1.553,B,2.033);
  house(-2.897,.322,2.005,1.359,B,1.694,pi/2,true);
  a.pool(.427,B,.209,2.891,1.864,false);
  for(const side of [-1,1])for(let i=0;i<3;i++)box(.427+side*1.463,B+.312,.21+(i-1)*.647,.197,.346,.614,lightStone);
  h.steps(.488,0,4.074,2.112,B,7,.244,baseStone);
  for(let i=0;i<4;i++)box(-2.763+i*.372,B+.153,2.42,.353,.297,.836,boards);
 }
 function sivas(){
  const B=.779;
  hill([[-4.12,7.934],[-4.307,1.04],[-4.331,-6.049],[-3.898,-8.008],[.19,-8.373],[4.184,-7.804],[4.432,-.492],[4.151,7.938],[1.39,8.188],[-2.49,8.185]],B,.766,false);
  for(const s of [-1,1]){
   for(let j=-2;j<=2;j++){
    tower(s*3.608,B,j*3.583,1.481,1.476,3.031+(j===2?.697:j===-2?.373:0),{n:3});
    if(j<2)curtain(s*3.62,j*3.583,s*3.62,(j+1)*3.583,2.528,5,B);
   }
   curtain(s*1.462,7.033,s*3.63,7.157,2.972,4,B);
  }
  curtain(-3.632,-7.151,3.633,-7.151,2.847,9,B);
  gate(0,B,7.159,3.814,3.512);
  house(-1.347,1.932,2.809,1.829,B,2.128,pi/2,true);
  house(.988,-3.08,3.089,2.26,B,2.39,-pi/2);
  h.steps(0,0,7.642,2.046,B,5,.216,baseStone);
  for(const s of [-1,1]){
   box(s*2.643,B+.892,-.91,.805,1.775,11.183,baseStone);
   box(s*2.61,B+1.811,-.891,.941,.139,11.216,stone);
  }
  h.steps(-2.523,B,4.687,1.065,1.847,8,.24);
  a.pool(-.976,B,-4.872,1.955,1.174,false);
 }
 return {kutahya,manisa,sivas};
}
