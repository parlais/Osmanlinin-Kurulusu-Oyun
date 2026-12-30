import {baseStone,stone,lightStone,brick,boards,oak,timber,tile,iron,brass} from '../geometri.mjs';
import {architecture,row,pi,tau,sin,cos,sides} from '../Ek/ortak.mjs';
import {andezit,boz,gul,mermer,kiremit,kursun,bezeme} from './tas.mjs';

// Taş duvara gerçek bir pencere açan kemerli modül. Bir merkez sırası
// kemerin ayaklarını, iki yan sıra duvarın genişliğini belirler.
function pencere(k,p,wall,w,h,y,gap,rise,spring,depth,mat,grid){
 const {box,at}=k;
 const head=y+spring+rise+.162;
 box(0,y/2,0,w,y,depth,wall);
 for(const s of sides)box(s*(w+gap)/4,(y+head)/2,0,(w-gap)/2,head-y,depth,wall);
 p.spandrel(0,y+spring,0,gap,rise,depth,wall);
 box(0,(h+head)/2,0,w,h-head,depth,wall);
 for(const s of sides){
  at(0,y,s*depth/2,s>0?0:pi,()=>{
   p.arch(0,spring,.026,gap,rise,.107,.124,mat,false,false,10);
   for(const sign of sides)box(sign*(gap+.099)/2,spring*.5,.044,.098,spring,.106,mat);
   box(0,-.028,.085,gap+.326,.104,.218,lightStone);
  });
 }
 if(grid){
  row(4,gap,x=>{
   const h=spring+rise*Math.sqrt(1-(x*2/gap)**2);
   box(x,y+h*.5,.013,.034,h,.035,iron);
  });
  row(4,spring,v=>box(0,y+spring*.5+v,0,gap,.031,.032,iron));
 }
}
function minare(k,p){
 const {box,cyl,beam,ring,rod,sphere}=k;
 const {polygon,around,diamond}=architecture(k,p);
 const {devsirme}=bezeme(k);
 box(0,1.355,0,1.99,2.71,1.99,andezit);
 box(0,.161,0,2.13,.322,2.13,boz);
 architecture(k,p).sidesOf(0,0,0,1.99,1.99,()=>devsirme(1.96,.361,2.15,5));
 box(0,2.685,0,2.071,.193,2.071,mermer);
 polygon(0,2.78,0,1.103,1.06,8,lightStone,.762);
 for(let i=0;i<8;i++){
  const a=tau*(i+.5)/8;
  beam([1.065*sin(a),2.841,1.065*cos(a)],[.72*sin(a),3.86,.72*cos(a)],.09,mermer);
 }
 polygon(0,3.81,0,.775,.154,8,gul);
 for(let j=0;j<3;j++)cyl(0,4.94+1.998*j,0,.662-j*.023,2.002,kiremit,16,.639-j*.023);
 for(const y of [4.11,4.27,9.13,9.36,9.87])ring(0,y,0,y<5?.659:.607,.042,y===9.36?mermer:brick,16,4);
 for(let i=0;i<3;i++)polygon(0,9.91+.144*i,0,.65+.133*i,.149,12,i===1?mermer:boz,.782+.133*i);
 polygon(0,10.32,0,1.107,.132,12,mermer);
 around(0,10.42,0,1.01,12,(_,w)=>{
  box(0,.303,0,w+.009,.633,.1,lightStone);
  box(0,.338,.052,w-.09,.465,.05,boz);
  diamond(0,.34,.086,.31,.395,mermer);
  box(0,.66,0,w+.031,.104,.17,mermer);
 });
 cyl(0,11.47,0,.521,2.056,kiremit,16,.5);
 ring(0,12.48,0,.546,.074,lightStone,16,4);
 polygon(0,12.49,0,.689,1.52,12,kursun,.035);
 for(let i=0;i<12;i++){
  const a=tau*(i+.5)/12;
  rod([sin(a)*.69,12.49,cos(a)*.69],[0,14.02,0],.018,iron,5);
 }
 sphere(0,14.115,0,.115,.133,.115,brass);
}
export function arslan(k,p){
 const {at,box,beam,cyl,face}=k,{opening,sidesOf,diamond}=architecture(k,p),{rozet}=bezeme(k);
 const w=10.37,d=11.24,h=4.996,t=.524;
 box(0,.121,0,w,.242,d,boz);
 // Dört sıra, altışar ahşap direk. Pencerelerden görülen başlıklar,
 // hatıllar ve kirişler dış cephedeki taşıyıcılarla aynı ritmi paylaşır.
 row(4,7.83,x=>{
  row(6,d-1.21,z=>{
   box(x,.409,z,.462,.334,.453,lightStone);
   cyl(x,2.508,z,.148,3.973,oak,8,.132);
   box(x,4.387,z,.367,.255,.394,mermer);
   box(x,4.569,z,.523,.132,.577,lightStone);
  });
  box(x,4.743,0,.247,.238,d-.48,timber);
 });
 row(13,d-.26,z=>box(0,4.898,z,w-.45,.118,.164,boards));
 sidesOf(0,0,0,w-t,d-t,(side,len)=>{
  const front=side===0,back=side===2;
  const span=len+t;
  if(front||back){
   const a=front?3.87:2.14;
   box(0,(h+.242)*.5,0,a,h-.242,t,andezit);
   if(back){
    box(0,2.006,.451,1.76,3.87,.598,stone);
    box(0,3.977,.438,1.965,.131,.746,lightStone);
   }
   for(const s of sides)at(s*(span+a)/4,0,0,0,()=>pencere(k,p,andezit,(span-a)/2,h,1.912,.752,.429,1.06,t,kiremit,true));
  }else{
   const n=4,run=d-t*2;
   row(n,run,x=>at(x,0,0,0,()=>pencere(k,p,andezit,run/n,h,1.912,.752,.429,1.06,t,kiremit,true)));
  }
  for(const y of [.37,1.364,1.566,4.634])box(0,y,0,len+t+.042,.122,t+.051,y===.37?boz:kiremit);
  row(10,len-.075,x=>beam([x,4.34,t*.5],[x,5.028,t*.5+.45],.146,timber));
  box(0,4.977,0,len+t+.43,.184,t+.42,timber);
 });
 box(0,5.092,0,w+.82,.122,d+.82,oak);
 p.roof(0,5.174,0,w+1.058,d+1.074,1.978,.121,tile);
 at(0,0,d/2,0,()=>{
  box(0,2.398,.279,3.766,4.796,.632,mermer);
  box(0,2.29,.626,3.123,4.447,.097,boz);
  for(const s of sides){
   box(s*1.573,2.347,.681,.198,4.688,.183,lightStone);
   row(14,4.233,y=>diamond(s*1.573,2.343+y,.782,.174,.267,boz));
   box(s*1.117,1.478,.714,.23,2.636,.311,mermer);
   rozet(s*1.073,4.104,.709,.292);
  }
  p.arch(0,2.768,.796,2.019,1.476,.158,.224,lightStone,false,true,14);
  // Taçkapının gölgeli nişine yerleştirilen mukarnas hücreleri.
  for(let i=0;i<4;i++)row(7-i,1.79-i*.354,(x,j)=>{
   const y=2.697+i*.293,z=.766+i*.024,dx=.112;
   const a=[x-dx,y+.203,z],b=[x+dx,y+.203,z],c=[x,y-.092,z-.062],tip=[x,y+.184,z+.147];
   face(c,tip,a,null,j%2?stone:lightStone);
   face(c,b,tip,null,j%2?mermer:andezit);
  });
  opening(0,.23,.697,1.656,2.484,{door:true,pointed:true,frame:mermer,rise:.552,th:.123});
  box(0,.069,.705,2.559,.138,.769,mermer);
  box(0,.18,.568,2.227,.134,.609,lightStone);
 });
 // A01'de minare sağda görünür. Mimari tarife göre kuzey cephesinin
 // doğusu, girişe dışarıdan bakan kişinin soludur.
 at(-3.205,0,d/2+.265,0,()=>minare(k,p));
}

export function ahi(k,p){
 const {at,box,rod,sphere}=k;
 const {sidesOf,around,opening,polygon,steps}=architecture(k,p),{rozet,devsirme}=bezeme(k);
 box(0,.588,0,5.195,1.176,5.195,andezit);
 box(0,.192,0,5.334,.384,5.334,boz);
 box(0,1.164,0,5.256,.149,5.256,mermer);
 sidesOf(0,0,0,5.19,5.19,(_,len)=>devsirme(len,.421,.607,2));
 polygon(0,.994,0,2.598,3.276,8,andezit);
 for(const y of [1.26,2.597,3.998])polygon(0,y,0,2.658,.136,8,kiremit);
 around(0,0,0,2.598,8,(i,w)=>{
  devsirme(w,1.486,1.015,3);
  devsirme(w,2.805,1.126,3);
  if(i===0){
   box(0,1.565,.168,2.038,2.521,.402,mermer);
   box(0,1.506,.388,1.711,2.415,.066,gul);
   opening(0,.401,.441,1.113,2.076,{door:true,pointed:true,th:.178,frame:mermer});
   for(const s of sides)box(s*.828,1.545,.473,.089,2.426,.125,lightStone);
   steps(0,.591,1.91,0,.415,3,.743);
  }else{
   box(0,1.913,.087,.768,.854,.117,mermer);
   box(0,1.906,.165,.574,.638,.058,0x3d2721);
   for(const s of sides)box(s*.093,1.91,.212,.034,.64,.047,iron);
   row(2,.61,y=>box(0,1.915+y,.217,.586,.024,.039,iron));
  }
  p.arch(0,3.068,.114,1.253,.752,.12,.149,brick,false,true,10);
  for(const sign of sides)box(sign*.688,2.895,.101,.126,.355,.144,brick);
  if(i===0||i%2)rozet(0,3.142,.124,.303);
  else opening(0,2.88,.102,.412,.574,{frame:mermer,th:.075,grill:true});
  row(7,w,x=>box(x,4.205,.078,.143,.133,.225,mermer));
 });
 polygon(0,4.232,0,2.743,.157,8,mermer);
 // Sekiz dilimli kâgir külâhta boyuna derzler ve yatay kuşaklar.
 const base=4.366,H=3.93,R=2.822;
 const width=y=>R*(1-y/H)+.028;
 let a=0;
 for(const [i,y] of [.826,1.006,1.899,2.043,3.615,H].entries()){
  polygon(0,base+a,0,width(a),y-a,8,[lightStone,gul,stone,gul,mermer,boz][i],width(y));
  a=y;
 }
 for(let i=0;i<8;i++){
  const angle=tau*(i+.5)/8;
  rod([sin(angle)*R,base+.012,cos(angle)*R],[0,base+H,0],.029,boz,5);
 }
 sphere(0,base+H+.063,0,.091,.123,.091,brass);
}

export function augustus(k,p){
 const {box,at}=k;
 const {steps}=architecture(k,p);
 // Podyum, sekiz basamak ve iki uzun cella duvarı.
 const w=9.648,d=12.742,base=1.27,R=3.538,t=.657,h=6.804;
 box(0,.537,-.747,w,1.074,d,andezit);
 box(0,1.153,-.747,w+.164,.234,d+.082,mermer);
 box(0,.131,-.747,w+.234,.262,d+.168,boz);
 steps(0,6.469,8.544,0,base,8,1.708,mermer);
 const length=8.755,center=.873;
 for(const s of sides){
  at(s*R,base,center,s*pi*.5,()=>{
   if(s>0){
    // +X duvarı haritadaki güneydoğu yüzüdür.
    row(3,length,x=>at(x,0,0,0,()=>pencere(k,p,mermer,length/3,h,3.17,1.124,.601,1.481,t,kiremit,false)));
   }else{
    box(0,h/2,0,length,h,t,mermer);
   }
   for(const y of [.142,.471,h-.32,h-.122])box(0,y,0,length+.054,.17,t+.247,y===.471?lightStone:stone);
   for(let i=0;i<16;i++)box(length*((i+.5)/16-.5),h+.078,0,length/16-.01,.15+(i%5===2?.142:0),.806,mermer);
  });
  at(s*R,base,5.108,0,()=>{
   box(0,h*.5,0,.877,h,.872,lightStone);
   for(const [y,width,height,c] of [[.132,1.351,.264,stone],[.346,1.193,.143,mermer],[.526,1.076,.15,boz],[h-1.014,.954,.184,stone],[h-.516,1.021,.119,lightStone],[h-.23,1.096,.25,mermer],[h+.028,1.293,.148,stone]])box(0,y,0,width,height,width,c);
  });
 }
 // Yarım daire apsis ve arka oda bağlantısı. Çatı ve peristasis eklenmedi.
 const n=12,start=center-length*.5,radius=3.154,span=2*radius*Math.tan(pi/(2*n));
 const ah=5.821;
 for(let i=0;i<n;i++){
  const a=pi*((i+.5)/n-.5);
  at(radius*sin(a),base,start-radius*cos(a),pi-a,()=>{
   const w=span+.094;
   box(0,ah/2,0,w,ah,.561,andezit);
   for(const y of [.159,1.668,1.837,3.509,4.623,5.411])box(0,y,0,w+.044,.135,.604,kiremit);
   box(0,ah-.05,0,w+.075,.14,.777,mermer);
   if(i%2===1)at(0,0,-.324,pi,()=>{
    p.arch(0,4.085,.029,span*.733,.417,.103,.117,brick,false,false,8);
    for(const s of sides)box(s*(span*.733+.103)/2,3.691,.031,.108,.814,.119,kiremit);
   });
  });
 }
 for(const s of sides){
  box(s*3.268,base+ah/2,start,.836,ah,.609,stone);
  box(s*3.33,base+.413,start,.923,.826,.763,mermer);
 }
}
