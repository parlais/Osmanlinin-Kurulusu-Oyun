// İstanbul’daki Bizans çekirdekleri. Kilise dönüşümlerinde değişen eklentiler
// ve işlevler tarih katmanında anlatılır.
import {stone,baseStone,lightStone,tile,plaster,brick,slate,brass,oak,black} from '../geometri.mjs';
import {architecture,grey,warm,silver,sides,row,pi,tau,sin,cos} from './ortak.mjs';

export function Y04(k,p){
 const {at,box,cyl,face,panel,rod,ring,beam}=k;
 const {block,polygon,around,sidesOf,opening,archFace,gallery,portal,cap,drum,steps}=architecture(k,p);
 const russet={...brick,base:0xa45642,tint:0xe9cbb9};
 const bands=[[.531,.187],[1.51,.138],[2.357,.183],[3.016,.112],[3.655,.221],[4.218,.112],[5.067,.203]];
 function roman(x,z,w,d,h,base=0,mat=stone){
  block(x,z,w,d,h,mat,bands.filter(([y])=>y<h-.18),base);
 }
 function valens(){
  const span=3.673,width=span*5+1.135;
  for(const [base,thick,h,d] of [[0,1.148,2.55,2.109],[4.112,.974,2.116,1.711]]){
   const w=span-thick,r=w/2,top=base+h+r+.162;
   for(let i=0;i<=5;i++){
    const x=(i-2.5)*span;
    box(x,base+h/2,0,thick,h,d,stone);
    box(x,base+h-.109,0,thick+.218,.221,d+.236,baseStone);
    box(x,base+h+.039,0,thick+.301,.127,d+.294,lightStone);
    if(!base)for(let j=0;j<4;j++){
     const q=1-j/4;
     box(x,.228+j*.448,0,thick+.338*q,.456,d+.299*q,baseStone);
    }
    box(x,base+h+r/2+.069,0,thick,r+.168,d,stone);
   }
   row(5,span*5,x=>{
    p.spandrel(x,base+h,0,w,r,d,stone);
    for(const s of sides){
     p.arch(x,base+h,s*(d/2+.029),w,r,.201,.161,brick,false,false,14);
     p.arch(x,base+h,s*(d/2+.028),w+.429,r+.216,.078,.127,baseStone,false,false,12);
    }
   });
   box(0,top-.031,0,width,.187,d+.358,lightStone);
  }
  box(0,8.021,0,width,.713,1.627,stone);
  for(const s of sides){
   row(5,18.36,x=>box(x,8.006,s*.821,.47,.411,.031,black));
   box(0,8.344,s*.811,width,.109,.196,baseStone);
  }
  // Su oluğunun koruyucu eğimli taş kapakları.
  row(32,width,(x,i)=>{
   const q=width/64-.008;
   for(const s of sides)panel([x-q,8.358,s*.94],[x+q,8.358,s*.94],[x+q,8.632,0],[x-q,8.632,0],i%7?grey:baseStone);
  });
 }
 function column(){
  const porphyry={...plaster,base:0x763f40,tint:0x854748};
  for(const [base,w,h,mat] of [[0,4.49,.247,baseStone],[.247,3.889,.237,lightStone],[.484,3.312,.182,baseStone],
    [.666,2.911,1.281,warm],[1.947,3.061,.199,baseStone],[2.146,3.311,.196,lightStone]]){
   box(0,base+h/2,0,w,h,w,mat);
  }
  for(const [base,r,h,rt] of [[2.342,1.289,.221,1.251],[2.563,1.233,.202,.968],[2.765,.99,.239,.889]]){
   cyl(0,base+h/2,0,r,h,lightStone,24,rt);
  }
  const dist=1.589;
  for(let band=0;band<=6;band++){
   const y=3.015+dist*band;
   if(band<6)cyl(0,y+dist/2,0,.796,dist,porphyry,32);
   cyl(0,y,0,.812,.118,0x633d35,32);
   // Birleşimlerde ince defne yaprakları. Çıkıntı yapan geç dönem demirleri yok.
   for(const dy of [-.067,.067])ring(0,y+dy,0,.815,.019,0x8d6546,24,3);
   around(0,y,0,.839,24,(i,w)=>{
    const s=i%2?-1:1;
    face([-w*.51,-s*.065,0],[-.017,-s*.054,.006],[w*.51,s*.063,0],[.017,s*.051,.006],0xc09155);
   });
  }
  const y=3.015+6*dist;
  for(const [h,r,t,top] of [[.143,.863,.212,.955],[.454,.967,.415,1.026],[.733,1.036,.166,1.228],[.893,1.234,.169,1.264]]){
   cyl(0,y+h,0,r,t,lightStone,24,top);
  }
  box(0,y+1.021,0,2.573,.222,2.573,baseStone);
  box(0,y+1.202,0,2.314,.156,2.314,lightStone);
  box(0,y+1.299,0,1.439,.051,1.439,grey);
 }
 // Kemerli alınlık ve arkasındaki beşik tonoz.
 function vault(x,y,z,w,d,r,mat=slate){
  const q=(i,s)=>[x-w/2*cos(pi*i/12),y+r*sin(pi*i/12),z+s*d/2];
  for(let i=0;i<12;i++){
   panel(q(i,1),q(i+1,1),q(i+1,-1),q(i,-1),mat);
   for(const s of sides)face([x,y-.083,z+s*d/2],q(i,s),q(i+1,s),null,russet);
  }
  for(const s of sides)p.arch(x,y,z+s*d/2,w-.21,r-.137,.13,.112,brick,false,false,12);
 }
 function apse(x,z,r,h,roof=tile){
  polygon(x,0,z,r,h,12,stone);
  for(const [y] of bands)if(y<h-.24)polygon(x,y,z,r+.029,.123,12,brick);
  polygon(x,h-.164,z,r+.062,.172,12,baseStone);
  around(x,0,z,r,12,(i,w)=>{
   if(i>=4&&i<=8)archFace(0,h*.412,.059,w*.53,h*.359,brick);
  });
  if(roof===tile)cyl(x,h+.346,z,r+.177,.733,tile,20,.058);
  else cap(x,h+.037,z,r+.049,.667,slate,{n:14});
 }
 function lantern(x,z,base,r,h,n=12){
  polygon(x,base,z,r,h,n,brick);
  polygon(x,base+.064,z,r+.045,.169,n,lightStone);
  around(x,base,z,r,n,(i,w)=>{
   archFace(0,.19,.019,w*.466,h-.337,baseStone);
   if(n>=10)box(w*.486,h*.516,.04,.082,h*.914,.085,stone);
  });
  cap(x,base+h+.048,z,r+.085,.598*r,slate,{n:2*n,m:5,knob:grey});
 }
 function triple(x,y,z,w,h){
  row(3,w,(dx,i)=>archFace(x+dx,y,z,w*.231,h*(i===1?1:.839),lightStone));
  p.arch(x,y+h*.669,z+.038,w*1.101,h*.519,.142,.129,brick,false,false,10);
 }
 function kariye(){
  // Geniş ana naos, iki narteks, güneyde parekklesion ve dengesiz payanda.
  roman(-.946,-.575,6.323,6.131,4.569);
  vault(-.946,4.532,-.67,4.758,6.144,1.337);
  roman(-.946,-.544,4.547,4.311,1.561,4.53);
  lantern(-.946,-.561,6.077,2.117,1.548,16);
  for(const s of sides){
   lantern(-.946+s*2.279,-2.749,4.611,.846,.832,8);
   roman(-.946+s*3.227,-.173,1.272,4.127,3.274);
   at(-.946+s*3.864,0,-.349,s*pi/2,()=>row(3,3.68,x=>archFace(x,1.22,.052,.55,1.301)));
  }
  roman(3.019,-1.231,2.892,5.881,3.724);
  lantern(3.073,-1.858,3.756,1.382,.993);
  apse(3.021,-4.116,1.366,3.026,slate);
  apse(-.944,-3.454,1.686,3.766,slate);
  at(4.468,0,-1.625,pi/2,()=>row(3,4.544,x=>opening(x,1.391,.056,.576,1.258,{frame:brick,grill:true})));
  for(const sign of sides){
   const z=-1.664+sign*1.527;
   const q=(x,y,s)=>[x,y,z+s*.289];
   for(const s of sides)panel(q(4.412,0,s),q(5.586,0,s),q(4.688,3.706,s),q(4.432,3.706,s),stone);
   panel(q(5.586,0,-1),q(5.586,0,1),q(4.688,3.706,1),q(4.688,3.706,-1),stone);
  }
  triple(-.946,3.201,2.613,2.408,1.852);
  roman(-.926,3.033,5.802,1.309,3.115);
  opening(-.92,.106,3.716,1.277,2.212,{frame:brick,door:true});
  for(const s of sides)archFace(-.92+s*1.921,.693,3.711,.632,1.437);
  gallery(-.925,.135,4.973,5.539,2.622,3,'plain');
  box(-.925,.062,4.327,5.827,.124,1.704,lightStone);
  box(-.925,2.85,4.247,5.901,.156,1.807,slate);
  for(const s of sides)cap(-.916+s*1.346,3.141,3.629,1.074,.665,slate,{n:16,m:4});
 }
 function zeyrek(){
  // Batıdaki girişler +Z, üç ayrı apsis -Z yönündedir.
  const list=[[-5,5.734,7.999,5.239,2.181],[0,4.247,8.578,4.573,1.248],[5,5.734,7.999,5.643,2.288]];
  for(const [x,w,d,h,r] of list){
   roman(x,-.137,w,d,h);
   const a=x===0?1.979:2.421,z=d*.5-.137;
   vault(x,h-.022,-.137,a*2,d+.38,a*.525);
   apse(x,-d*.5+.163,w*.369,h*.823);
   triple(x,h*.618,z+.208,w*.589,2.125);
   opening(x,.115,z+.068,x===0?1.186:1.526,2.479,{door:true,frame:brick});
   for(const s of sides){
    box(x+s*(w*.5-.269),h*.477,z+.155,.537,h*.952,.454,brick);
    if(x!==0)archFace(x+s*1.729,.964,z+.059,.518,1.417);
   }
   if(x!==0){
    roman(x,0,w*.768,4.081,1.187,h-.049);
    lantern(x,0,h+1.051,r,1.648,14);
   }else{
    for(const side of sides)lantern(0,side*1.622,h+1.006,r,.943,10);
   }
  }
  for(const s of sides){
   at(7.864*s,0,-.138,s*pi/2,()=>{
    row(4,7.991,(dx,i)=>{
     box(dx-.987,2.373,.114,.234,4.746,.34,brick);
     archFace(dx,1.966,.058,.711,1.909);
     p.arch(dx,3.321,.141,1.458,.852,.117,.127,brick,false,false,8);
    });
   });
   steps(s*5,4.211,1.976,0,.169,2,.744);
  }
 }
 function irene(){
  // Yüksek yan duvarlı kubbeli bazilika ve üç yönden revaklı avlu.
  const x=4.496;
  roman(0,-2.536,8.996,9.574,4.416,0,russet);
  roman(0,-2.536,6.454,9.572,2.853,4.311,russet);
  vault(0,7.128,-2.538,6.695,9.737,1.268);
  lantern(0,-4.469,8.294,2.863,1.466,16);
  apse(0,-6.743,1.966,4.948,slate);
  at(0,0,-7.402,pi,()=>triple(0,5.296,.109,3.688,1.723));
  for(const s of sides)at(x*s,0,-2.533,s*pi/2,()=>{
   row(5,9.296,(dx,i)=>{
    box(dx-.811,2.16,.131,.32,4.327,.672,brick);
    archFace(dx,.945,.036,.647,1.896,stone);
   });
   box(s*.976,5.678,-.453,5.53,3.145,1.732,brick);
   p.arch(s*.976,5.283,.519,4.885,2.313,.228,.274,baseStone,false,false,14);
   row(5,4.467,(dx,i)=>opening(s*.976+dx,4.307,.447,.554,1.826+Math.min(i,4-i)*.579,{frame:stone,grill:true,th:.068}));
   vault(s*.976,7.227,-.521,5.466,1.914,.686);
   for(const sign of sides)box(s*.976+sign*2.543,3.544,.356,.28,7.118,.492,brick);
  });
  triple(0,4.966,2.29,4.173,2.115);
  row(3,5.243,x=>opening(x,.137,2.261,1.213,2.628,{door:true,frame:stone}));
  box(0,.076,5.254,8.416,.152,6.189,lightStone);
  for(const s of sides){
   at(s*3.871,0,5.178,-s*pi/2,()=>{
    roman(0,-.149,6.279,.601,2.895,0,russet);
    gallery(0,.151,1.234,5.921,2.563,4,'light');
    p.roof(0,2.879,.499,6.609,2.244,.643,.457);
    at(0,0,-.458,pi,()=>row(4,6.055,x=>archFace(x,.871,.048,.508,1.357,stone)));
   });
  }
  gallery(0,.139,3.464,5.222,2.596,3,'plain');
  p.roof(0,2.891,2.981,6.114,1.802,.649,.416);
 }
 function little(){
  roman(0,-.418,9.351,7.458,4.294);
  p.roof(0,4.327,-.421,9.824,8.007,1.293,.088);
  sidesOf(0,0,-.418,9.352,7.46,(edge,w)=>{
   row(edge%2?6:7,w-.413,(dx,i)=>{
    if((edge===2&&Math.abs(dx)<2)||(!edge&&Math.abs(dx)<1.597))return;
    for(const y of [.705,2.576])archFace(dx,y,.046,.596,1.179,brick);
   });
  });
  apse(0,-3.684,2.009,4.074);
  polygon(0,4.522,-.419,3.593,2.489,8,brick);
  around(0,0,-.419,3.593,8,(i,w)=>{
   for(const y of [5.491,6.791])box(0,y,0,w,.159,.057,lightStone);
   for(const s of sides)archFace(.391*s,5.596,.039,.578,.978,lightStone);
   box(w*.472,6.044,.033,.253,1.851,.337,brick);
  });
  polygon(0,6.931,-.419,3.739,.168,8,baseStone);
  // Sekiz içbükey kesitin düz ara yüzlerle birleştiği dalgalı örtü.
  const v=(i,j,e=0)=>{
   const a=tau*i/48,t=j*pi/14,d=.145*Math.max(0,cos(8*a))*cos(t),r=(3.607+d)*cos(t);
   return [r*sin(a),7.016+(1.678+d)*sin(t)+e,r*cos(a)-.419];
  };
  for(let i=0;i<48;i++)for(let j=0;j<7;j++){
   face(v(i,j),v(i+1,j),v(i+1,j+1),j===6?null:v(i,j+1),slate);
   if(i%3===0)face(v(i-.076,j,.016),v(i+.076,j,.016),v(i+.076,j+1,.016),j===6?null:v(i-.076,j+1,.016),silver);
  }
  roman(0,4.212,3.429,1.938,2.967);
  opening(0,.167,5.192,1.379,2.14,{door:true,frame:lightStone,th:.151});
  p.roof(0,2.983,4.146,3.877,2.403,.802,.5);
  steps(0,5.491,1.891,0,.163,2,.542);
 }
 return {valens,cemberlitas:column,kariye,zeyrek,irene,'little-hagia':little};
}
