// Y06. Konya, 1397. Taçkapıların +Z yönü şehir haritasında döndürülebilir.
import {stone,baseStone,lightStone,boards,oak,timber,tile,brick,slate,scarlet,linen,brass,black} from '../geometri.mjs';
import {architecture,sides,row,warm,grey,pi,tau,sin,cos} from './ortak.mjs';
import {seljuk} from './selcuklu.mjs';

const lapis=0x174873,cyan=0x1c8790;
const soil={...stone,base:0xc4a47a,tint:0xe0c5ab};
export function Y06(k,p){
 const {box,cyl,at,beam,face,sphere,panel,ring}=k;
 const {block,polygon,around,sidesOf,diamond,opening,archFace,portal,cap}=architecture(k,p);
 const {star,crown,gate,court}=seljuk(k,p);

 function alaeddin(){
  const width=16.937,depth=10.913;
  box(0,.047,0,width,.094,depth,stone);
  // Kıble tarafında geniş, doğuya uzanan asimetrik harim ve toprak dam.
  const room=(x,z,w,d,h)=>{
   block(x,z,w,d,h,stone);
   box(x,h+.021,z,w-.131,.084,d-.166,soil);
   sidesOf(x,0,z,w,d,(s,len)=>{
    if(x<0&&s===2)return;
    const span=Math.round(len/1.918);
    row(span,len,(dx,i)=>{
     if(!s&&Math.abs(i-span*.5)<.51&&span>3)
      opening(dx,.12,.073,1.052,2.079,{door:true,pointed:true,frame:lightStone});
     else if(s!==1||x>0)archFace(dx,1.073,.041,.38,1.287,baseStone);
    });
    box(0,h+.106,0,len,.193,.156,lightStone);
   });
  };
  room(0,-3.354,width,4.225,3.644);
  room(-6.008,.718,4.919,4.154,3.631);
  polygon(-2.761,3.69,-3.208,1.106,.485,12,brick);
  around(-2.761,3.69,-3.208,1.106,12,i=>{
   if(i%3===0)archFace(0,.117,.038,.199,.297,stone);
  });
  cap(-2.761,4.214,-3.208,1.089,.679,slate,{n:16,m:4});
  const z=depth*.5;
  block(0,z-.182,width,.396,2.772,stone);
  at(0,0,z,0,()=>gate(0,.001,0,.761,'marble'));
  for(const s of sides){
   const span=s<0?2.631:6.707,end=z-span*.5;
   block(s*(width*.5-.193),end,.401,span,2.672,stone);
   for(let j=0;j<3;j++){
    const x=s*(2.828+j*2.094);
    at(x,0,z,0,()=>spur());
   }
   at(s*width*.5,0,end,s*pi/2,()=>row(s<0?1:3,span,t=>at(t,0,0,0,spur)));
  }
  function spur(){
   box(0,.411,.428,.612,.821,.89,stone);
   box(0,1.111,.332,.603,.641,.673,stone);
   box(0,1.672,.227,.584,.577,.484,stone);
   beam([0,.779,.827],[0,2.312,.086],.124,warm,.621);
  }
  // Batıdaki yarım kalmış kümbetin içi ve sekiz taş duvarı açıkta.
  const x=-1.548,d=1.915,r=1.601;
  polygon(x,.087,d,r+.179,.225,8,baseStone);
  polygon(x,.272,d,r+.087,.261,8,lightStone);
  around(x,.509,d,r,8,(_,w)=>{
   box(0,1.014,0,w+.065,2.041,.303,stone);
   for(const y of [.193,.334,1.729,1.871])box(0,y,0,w+.106,.087,.316,brick);
   box(0,2.069,0,w+.166,.143,.401,warm);
   p.arch(0,1.102,.193,w-.31,.619,.096,.092,brick,false,true,8);
   for(const q of sides)box(q*(w-.22)*.5,.627,.181,.087,.954,.088,lightStone);
  });
  // On kenarlı II. Kılıçarslan kümbeti ve mavi kuşağı.
  const ax=3.336,az=1.193,ar=1.978;
  polygon(ax,.09,az,ar+.118,.389,10,baseStone);
  polygon(ax,.478,az,ar,3.749,10,stone);
  polygon(ax,4.203,az,ar+.036,1.028,10,lapis);
  for(const y of [.517,4.207,5.187])polygon(ax,y,az,ar+.112,.141,10,warm);
  around(ax,0,az,ar,10,(i,w)=>{
   p.arch(0,3.393,.055,w-.124,.728,.106,.173,lightStone,false,true,8);
   box(w*.5,1.978,.063,.129,2.901,.163,lightStone);
   if(i===0)opening(0,.587,.042,.642,1.813,{pointed:true,door:true,th:.069});
   else if(i%2===0)opening(0,1.099,.06,.375,1.016,{pointed:true,grill:true,th:.058});
   star(0,4.766,.047,.388,0xeac289,0x5fb1b9);
   for(const s of sides)diamond(s*w*.429,4.766,.049,.172,.662,0x50a6bb);
  });
  polygon(ax,5.302,az,ar+.209,.161,10,baseStone);
  polygon(ax,5.444,az,ar+.197,3.194,10,slate,0);
  around(ax,5.44,az,ar+.204,10,(_,w)=>{
   beam([-w*.5,0,0],[0,3.211,-(ar+.204)*cos(pi/10)],.049,0x484448);
  });
  crown(ax,8.598,az);
 }
 function palace(){
  // Burcun duvarı, düz kornişten dışarı taşan her cephede üç konsolu taşır.
  const base=5.782,top=4.769,h=5.413;
  for(let j=0;j<4;j++)at(0,0,0,j*pi*.5,()=>{
   const q=(side,y,off=0)=>{
    const r=(base+(top-base)*y/h)*.5+off;
    return [side*r,y,r];
   };
   for(let i=0;i<4;i++){
    const lo=i*h/4,hi=(i+1)*h/4;
    panel(q(-1,lo),q(1,lo),q(1,hi),q(-1,hi),stone);
   }
   for(const y of [.219,3.064,3.222,5.235])panel(q(-1,y,.015),q(1,y,.015),q(1,y+.106,.015),q(-1,y+.106,.015),y===.219?baseStone:brick);
   row(3,5.569,x=>{
    for(let i=0;i<5;i++){
     const length=.596+i*.113;
     box(x,4.443+i*.189,2.478+.184*i/2,.33+i*.162,.213,length,lightStone);
    }
    box(x,5.189,3.327,.907,.281,.038,lapis);
    row(3,.853,x0=>diamond(x+x0,5.197,3.356,.17,.214,0xefc16a));
   });
   if(j)row(2,3.923,x=>archFace(x,1.251,2.792,.279,.853,baseStone));
  });
  // İki küçük aslan kabartması, ön duvardaki nişlerin belirgin ölçek öğeleridir.
  for(const s of sides)at(1.756*s,0,2.896,0,()=>{
   opening(0,.296,0,.931,1.654,{pointed:true,frame:lightStone,th:.123,paint:0x6c5342});
   box(0,.236,.123,1.099,.472,.761,stone);
   sphere(.134*s,.82,.283,.281,.363,.176,warm);
   sphere(-.112*s,.937,.291,.209,.48,.149,lightStone);
   sphere(-.142*s,1.347,.304,.223,.227,.211,stone);
   sphere(-.254*s,1.317,.453,.132,.087,.092,warm);
   for(const sign of sides){
    cylinderFoot(sign);
    sphere(-.142*s+sign*.159,1.503,.332,.057,.074,.062,lightStone,6,3);
    sphere(-.163*s+sign*.096,1.373,.487,.024,.024,.024,0x463222,6,3);
   }
   function cylinderFoot(a){
    cyl(-.164*s+a*.086,.708,.421,.059,.415,lightStone,7,.064);
    sphere(-.164*s+a*.086,.513,.46,.099,.069,.133,warm,6,3);
   }
  });
  box(0,5.439,0,6.836,.276,6.836,lightStone);
  box(0,5.601,0,6.623,.142,6.623,oak);
  sidesOf(0,5.646,0,6.288,6.288,(side,w)=>{
   const breaks=side===0?[-w/2,-1.681,1.681,w/2]:[-w/2,0,w/2];
   for(let i=0;i<breaks.length-1;i++){
    const a=breaks[i],b=breaks[i+1],x=(a+b)*.5,span=b-a;
    box(a,1.475,0,.236,2.947,.236,timber);
    for(const y of [.81,2.129,2.368])box(a,y,0,.311,.133,.306,boards);
    p.arch(x,2.034,0,span-.161,.759,.113,.231,oak,false,true,10);
    if(side&&side!==2)for(const s of sides){
     box(x+s*.491,1.585,0,.087,1.763,.103,oak);
     beam([x+s*.491,2.453,0],[x,2.698,0],.075,oak);
    }
   }
   box(0,.411,0,w,.792,.18,timber);
   for(const v of [.134,.738])box(0,v,0,w,.095,.279,boards);
   row(10,w,(x,i)=>{
    if(i%2)star(x,.439,.11,.27,0xdca96f,0xce763d);
    else {
     diamond(x,.439,.118,.526,.468,0xd49a60);
     diamond(x,.439,.124,.393,.309,0x74431d);
    }
    box(x+w/20,.421,.124,.053,.61,.067,boards);
   });
  });
  box(0,5.712,.064,4.864,.039,4.962,scarlet);
  for(const s of sides){
   box(s*2.694,5.928,0,.539,.551,4.838,oak);
   row(7,4.682,(z,j)=>box(s*2.639,6.281,z,.612,.207,.617,j%2?scarlet:linen));
  }
  box(0,8.529,0,6.715,.298,6.713,timber);
  box(0,8.716,0,7.063,.132,7.063,boards);
  p.roof(0,8.831,0,7.536,7.536,1.614,0,tile);
 }
 function oculus(x,y,z,r){
  polygon(x,y,z,r,.933,16,brick);
  around(x,y,z,r,16,(i,w)=>{
   p.arch(0,.263,.062,w-.176,.451,.1,.129,i%2?stone:baseStone,false,false,6);
   box(w*.5,.164,.046,.147,.341,.132,stone);
  });
  const point=(i,j,offset=0)=>{
   const t=j*.196,a=tau*i/32;
   return [x+(r+.067+offset)*cos(t)*sin(a),y+.956+(r*.664+offset)*sin(t),z+(r+.067+offset)*cos(t)*cos(a)];
  };
  for(let i=0;i<32;i++)for(let j=0;j<7;j++){
   face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),slate);
   if(i%2===0)face(point(i-.032,j,.027),point(i+.032,j,.027),point(i+.032,j+1,.027),point(i-.032,j+1,.027),0xb4b3a9);
  }
  const tip=point(0,7),radius=tip[2]-z;
  cyl(x,tip[1]-.071,z,radius,.051,black,24);
  ring(x,tip[1],z,radius,.063,lightStone,24,5);
  ring(x,y+.932,z,r+.062,.077,0x484849,32,5);
 }
 function inceMinaret(x,z){
  block(x,z,1.737,1.737,2.648,stone,[[.368,.1],[1.983,.117]]);
  polygon(x,2.646,z,.914,.57,8,warm,.676);
  polygon(x,3.193,z,.719,.337,12,brick);
  // Uzun sırlı tuğla yivleri iki ayrı şerefeye kadar sürer.
  const n=24;
  for(const [lo,hi,r] of [[3.503,7.519,.611],[8.123,10.793,.511],[11.312,13.008,.427]]){
   polygon(x,lo,z,r,hi-lo,n,brick);
   around(x,lo,z,r,n,(i,w)=>{
    if(i%2)return;
    const h=hi-lo;
    box(0,h*.49,.009,w*.739,h-.151,.056,cyan);
    box(0,h*.49,.041,w*.276,h-.155,.019,lapis);
   });
  }
  for(const y of [7.48,10.741]){
   polygon(x,y,z,.611,.361,16,brick,.876);
   polygon(x,y+.336,z,.897,.139,16,lightStone);
   polygon(x,y+.474,z,.842,.367,16,warm);
   polygon(x,y+.829,z,.917,.088,16,lightStone);
   around(x,y+.661,z,.842,16,(i,w)=>{
    diamond(0,0,.012,w*.814,.301,0x966646);
    diamond(0,0,.021,w*.442,.186,0xe3d2a9);
   });
  }
  cyl(x,13.004,z,.507,.148,baseStone,16);
  cyl(x,13.861,z,.512,1.575,slate,16,0);
  crown(x,14.589,z);
 }
 function closedSchool(ince){
  const x=ince?-1.767:0,w=ince?9.737:11.42,d=10.47,h=ince?5.119:4.887;
  block(x,0,w,d,h,ince?stone:grey);
  box(x,h+.069,0,w-.081,.161,d-.081,soil);
  sidesOf(x,0,0,w,d,(s,len)=>{
   box(0,h+.171,0,len,.257,.189,lightStone);
   if(!s){
    if(ince)for(const a of sides)opening(a*3.596,1.226,.041,.643,1.336,{grill:true,pointed:true});
    else opening(-2.422,1.328,.053,.704,1.389,{grill:true,frame:grey});
    return;
   }
   row(s===2?3:2,len,(u,i)=>{
    if(ince&&s===1&&i===0)return;
    opening(u,1.139,.042,.588,1.327,{pointed:ince,grill:true,frame:ince?stone:grey});
    if(ince)archFace(u,3.294,.05,.234,.802,baseStone);
   });
  });
  oculus(x,h+.147,-.704,ince?3.184:3.429);
  if(ince){
   gate(x,0,d*.5,1.264,'interlace');
   block(4.812,2.14,3.453,6.169,3.618,stone,[[.68,.094],[2.097,.243],[3.182,.148]]);
   box(4.812,3.672,2.14,3.177,.114,5.886,soil);
   opening(4.141,.781,5.254,.616,1.434,{grill:true,pointed:true});
   at(6.552,0,2.14,pi/2,()=>row(2,5.49,u=>archFace(u,.921,.042,.595,1.276,brick)));
   at(4.812,0,-.949,pi,()=>opening(0,.872,.042,.747,1.491,{pointed:true,grill:true}));
   inceMinaret(5.819,5.087);
  }else gate(3.13,0,d*.5,1.131,'marble');
 }
 function mevlana(){
  const w=5.472;
  block(0,-.114,3.788,3.667,5.143,stone);
  // Üç açık kemer ve arkada dönemi temsil eden kısa alçak kanat.
  block(0,-2.667,7.744,2.338,2.289,stone);
  sidesOf(0,0,0,w,w,(s,len)=>{
   if(s===2){
    box(0,3.661,0,w,2.891,.703,stone);
    return;
   }
   at(0,0,-.349,0,()=>portal(0,0,len,.772,5.178,3.213,2.491,2.079,
    {pointed:true,arch:lightStone,mat:stone,crown:false,th:.167}));
   opening(0,.834,-.899,.743,1.439,{pointed:true,grill:true,th:.124});
   archFace(0,3.091,-.897,.389,.692,baseStone);
  });
  box(0,5.186,0,w+.235,.212,w+.235,warm);
  polygon(0,5.278,0,2.608,.333,24,lightStone);
  // Kubbe-i Hadrâ gövdesinin yarıçapındaki 16 dalga külâha kadar sürer.
  const n=16*8,base=5.598,top=9.097,peak=12.744;
  const profile=i=>2.274+.147*cos(tau*i/8);
  const point=(i,y,dr=0,t=1)=>{
   const a=i*tau/n,r=(profile(i)+dr)*t;
   return [r*sin(a),y,r*cos(a)];
  };
  for(let i=0;i<n;i++){
   const shade=.94+.058*cos(pi*i/4);
   const strip=(y,v,col,dr=0)=>face(point(i,y,dr),point(i+1,y,dr),point(i+1,v,dr),point(i,v,dr),col,undefined,shade);
   strip(base,top,0x1d9d9e);
   for(let j=1;j<10;j++)strip(base+j*.292,base+j*.292+.019,0x2a8581,.017);
   strip(top-.694,top-.086,lapis,.027);
   for(const y of [top-.731,top-.094])strip(y,y+.051,0xe5bf7e,.041);
   for(let j=0;j<11;j++){
    const u=j/11,v=(j+1)/11,y=top+(peak-top)*u,h=top+(peak-top)*v;
    face(point(i,y,.173,1-u),point(i+1,y,.173,1-u),point(i+1,h,.173,1-v),j===10?null:point(i,h,.173,1-v),
     i%8<=3?0x219f9e:0x238c8d,undefined,shade);
    stripConeSeam(i,y,u);
   }
   function stripConeSeam(i,y,t){
    const r=1-t;
    face(point(i,y,.188,r),point(i+1,y,.188,r),point(i+1,y+.02,.188,r-.004),point(i,y+.02,.188,r-.004),0x367972);
   }
   face(point(i,top),point(i+1,top),point(i+1,top,.177),point(i,top,.177),0x947447);
  }
  for(let i=0;i<16;i++){
   const a=tau*i/16;
   at(2.461*sin(a),top-.382,2.461*cos(a),a,()=>star(0,0,0,.254,0xecdba9,0x67c3c8));
  }
  crown(0,peak-.036,0);
 }
 return {'konya-alaeddin':alaeddin,'konya-palace':palace,'konya-karatay':()=>closedSchool(false),
         'konya-ince':()=>closedSchool(true),'konya-sircali':()=>court(true),'konya-mevlana':mevlana};
}
