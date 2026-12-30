// Y07, Y09 ve Y10 · Köprüler X doğrultusunda. İskelenin kara ucu −Z.
import {stone,baseStone,lightStone,brick,oak,boards,timber,linen,iron,black,brass,umber,cream} from '../../geometri.mjs';
import {limestone,ashlar,clay} from '../../Kiyi/ortak.mjs';
const {PI,cos,sin,hypot}=Math;
const rope=0xc1985a,cord=0x9e7139,rust=0x6b5140;
export function harbor(k,p,h,s,e,a){
 const {at,box,face,panel,beam,rod,cyl,ring,sphere,rnd,pick}=k;
 const {arch,spandrel}=p;
 const {edge,arcade,facetRoof}=s;
 function bales(x,y,z,w,d,H){
  box(x,y+H/2,z,w,H,d,linen);
  for(let q of [-1,1]){
   box(x+q*w*.238,y+H/2,z,.051,H+.029,d+.033,cord);
   box(x,y+H/2,z+q*d*.248,w+.042,H+.041,.054,cord);
  }
  for(let t of [-1,1])for(let q of [-1,1])
   rod([x+q*w*.238,y+H+.025,z+t*d*.25],[x+q*w*.238-.046,y+H+.061,z+t*d*.25-.053],.045,rope,5);
 }
 function cask(x,y,z,r){
  const a=1.334*r;
  cyl(x,y+a*.5,z,r*.846,a,boards,10,r);
  cyl(x,y+a*1.497,z,r,a,oak,10,.849*r);
  for(let i of [-1,1]){
   cyl(x,y+a*(1+i*.836),z,.923*r,.18*r,iron,10);
   cyl(x,y+a*(1+i*.303),z,1.009*r,.149*r,iron,10);
  }
  cyl(x,y+a*2,z,r*.721,.022,boards,10);
 }
 function coil(x,y,z,r,n=3){
  for(let j=0;j<n;j++)ring(x,y+.049+j*.073,z,r+j*.008,.041,rope,12,4);
  rod([x,y+.041,z-r],[x+.519,y+.048,z-r-.151],.037,cord,5);
 }
 function capstan(x,y,z,land=false){
  const mat=land?ashlar:oak;
  cyl(x,y+.442,z,.206,.926,mat,9);
  cyl(x,y+.865,z,.262,.139,land?lightStone:boards,9);
  cyl(x,y+.236,z,.258,.111,land?iron:timber,9);
  for(let j=0;j<2;j++)ring(x,y+.487+j*.086,z,.207,.048,rope,9);
 }
 function crane(x,y,z,angle,suspended){
  at(x,y,z,angle,()=>{
   const h=suspended?4.673:4.024,d=suspended?2.697:2.247;
   box(0,h/2,0,.316,h,.377,timber);
   box(0,h-.369,0,.381,.167,.423,iron);
   box(0,h*.266,0,.372,.151,.409,iron);
   for(let q of [-1,1]){
    box(q*.73,.124,-.53,.226,.248,2.139,oak);
    box(q*.707,.798,-.941,.196,1.611,.225,oak);
    beam([q*.721,.166,.346],[q*.721,1.491,-.961],.142,boards);
    beam([q*.718,.169,-1.572],[q*.699,1.39,-.957],.165,oak);
    beam([q*.716,.171,.363],[q*.05,1.842,0],.177,oak);
    rod([q*.536,1.317,-.908],[q*.635,1.317,-.908],.491,timber,12);
    rod([q*1.009,1.317,-.908],[q*1.019,.871,-.908],.065,iron,7);
    rod([q*.974,.871,-.908],[q*1.355,.871,-.908],.071,oak,7);
   }
   rod([-1.067,1.317,-.908],[1.067,1.317,-.908],.117,iron,8);
   rod([-.514,1.317,-.908],[.524,1.317,-.908],.274,oak,12);
   for(let j=0;j<10;j++)ring(-.469+j*.097,1.317,-.908,.287,.061,j%2?rope:cord,11,4,'yz');
   beam([0,h-.027,-.773],[0,h+.348,d+.21],.247,oak,.296);
   beam([0,h-1.557,.08],[0,h+.102,d-.554],.216,boards);
   for(let q of [-1,1])box(q*.106,h+.3,d,.077,.398,.406,timber);
   const p0=[.301,1.474,-1.129],p1=[0,h+.134,-.599],p2=[0,h+.552,d],p3=[0,h-.577,d+.107],p4=[0,h-1.978,d];
   for(let [v,w] of [[p0,p1],[p1,p2],[p2,p3],[p3,p4]])rod(v,w,.043,cord,6);
   rod([-.142,p3[1],d],[.142,p3[1],d],.221,oak,10);
   rod([-.184,p3[1],d],[.184,p3[1],d],.073,brass,8);
   rod([0,p3[1],d-.184],[0,p4[1],d-.103],.046,rope,6);
   ring(0,p4[1],d,.144,.036,iron,10,4,'xy');
   if(suspended){
    const low=h-2.962;
    for(let side of [-1,1])for(let sign of [-1,1])
     rod([side*.513,low,d+.281*sign],p4,.037,cord,5);
    bales(0,low-.616,d,1.272,.893,.632);
   }else{
    ring(0,p4[1]-.266,d,.137,.044,iron,9,4,'yz');
   }
  });
 }
 function quay(large){
  const w=large?5.78:5.958,d=large?11.365:10.834,y=2.151,D=d/2-.357,W=w/2-.331;
  for(let row=0;row<=5;row++){
   const z=D*(row/2.5-1);
   box(0,y-.323,z,w-.177,.301,.269,timber);
   for(let x of [-W,0,W]){
    cyl(x,(y-.219)/2,z,.204,y-.216,oak,9,.178);
    for(let a of [.313,1.676])cyl(x,a,z,.213,.089,iron,8);
   }
   if(row!==0&&row!==5)continue;
   for(let q of [-1,1]){
    beam([q*W,.136,z],[0,y-.314,z],.184,timber);
    beam([q*W,y-.366,z+.099],[0,.138,z+.099],.179,boards);
   }
  }
  for(let q of [-1,1]){
   const x=q*W;
   box(x,y-.229,0,.295,.261,d-.153,oak);
   for(let j=0;j<5;j++){
    let z=D*(j/2.5-1),z1=z+D*.4;
    beam([x+.088*q,.28,z],[x+.088*q,1.823,z1],.188,oak);
    beam([x-.086*q,1.756,z],[x-.086*q,.313,z1],.188,boards);
   }
   for(let i of [0,2,4,5])capstan(x,y+.081,D*(i/2.5-1));
  }
  for(let j=0;j<34;j++)box(0,y,d*((j+.5)/34-.5),w,.219,d/34-.012,pick([boards,boards,oak]));
  const floor=y+.104;
  if(large){
   crane(-.879,floor,2.415,.118,true);
   bales(.58,floor,-1.831,1.722,1.212,.871);
   bales(.762,floor+.886,-1.842,1.22,.861,.566);
   for(let i=0;i<3;i++)cask(-1.576+i*1.148,floor,-3.578,.483-i*.044);
   coil(1.391,floor,1.942,.459,4);
   coil(.842,floor,3.593,.611,3);
  }else{
   crane(-.494,floor,2.354,.432,false);
   bales(-.593,floor,-2.127,1.93,1.476,.905);
   bales(-.532,floor+.918,-2.146,1.339,1.237,.621);
   coil(1.086,floor,-1.388,.36,2);
  }
 }
 function stoneQuay(){
  const W=8.439,D=10.841,Y=1.607;
  box(0,Y/2,-.586,W,Y,D,limestone);
  for(let y of [.228,1.385])box(0,y,-.592,W+.102,.214,D+.119,ashlar);
  for(let j=-4;j<=4;j++)for(let i=0;i<8;i++)
   box(.932*j,Y+.049,-5.341+1.357*i,.929,.108,1.345,pick([pale,limestone,stone]));
  const floor=Y+.102;
  const z=-3.772,w=7.226,d=3.819,H=3.121;
  box(0,floor+H/2,z-d/2,w,H,.264,limestone);
  for(let u of [-1,1])box(u*w/2,floor+H/2,z,.307,H,d,limestone);
  arcade(0,floor,z+d/2,w,H,3,false,limestone);
  p.roof(0,floor+H+.027,z,w+.639,d+.576,1.378,.5);
  for(let q of [-1,1]){
   const x=q*w/2,cap=floor+H;
   face([x,cap,z+d/2],[x,cap,z-d/2],[x,cap+1.326,z],null,limestone);
   beam([x,cap,z-d/2],[x,cap,z+d/2],.134,timber);
   beam([x,cap,z-d/2],[x,cap+1.29,z],.117,oak);
   beam([x,cap,z+d/2],[x,cap+1.29,z],.117,oak);
   for(let j=0;j<3;j++)capstan(q*(W*.5-.491),floor,.302+j*1.993,true);
   for(let j=0;j<3;j++)ring(q*W*.5,1.113,.454+j*1.697,.188,.04,iron,11,4,'yz');
  }
  for(let j=0;j<3;j++)ring(-3.411+j*1.849,1.112,4.941,.212,.047,iron,12,4,'xy');
  for(let j=-1;j<=1;j++)cask(j*.913,floor,-3.782,.411);
  cask(-1.674,floor,.195,.541);cask(-2.132,floor,1.451,.476);
  bales(1.814,floor,-3.479,1.383,1.128,.825);
  coil(-.835,floor,1.906,.446,3);
  for(let i=0;i<7;i++)box(2.122,floor-.165-i*.216,4.815+i*.315,1.732,.161,.336,oak);
  for(let u of [-1,1]){
   const x=2.124+u*.765;
   beam([x,floor-.272,4.718],[x,.068,6.822],.185,timber);
   cyl(x,.464,6.658,.121,.926,timber,7);
  }
 }
 const pale={...stone,tint:0xf6e8cd,base:0xd8c49f};
 function crossing(){
  const x=1.394,w=2.858,y=2.053,span=2.604,Z=1.576;
  // Kıta tarafında üç örme göz. Taş ortadaki kayalığa, kaldıraç ise kuleye oturur.
  for(let j=0;j<=3;j++){
   const u=-9.416+j*(span+.474);
   box(u,.972,0,.468,1.944,w,limestone);
   box(u,.36,0,.537,.719,w+.266,ashlar);
   if(j===3)break;
   const xc=u+(span+.474)/2;
   spandrel(xc,.689,0,span,1.05,w,limestone);
   for(let q of [-1,1])arch(xc,.689,q*(w/2+.024),span,1.044,.155,.186,clay,false,false,10);
  }
  box(-4.956,y-.085,0,9.593,.18,w+.026,pale);
  for(let q of [-1,1]){
   box(-4.93,y+.2,q*1.31,9.574,.384,.264,limestone);
   for(let i=0;i<12;i++)box(-9.306+i*.788,y+.461,q*1.31,.771,.126,.302,pale);
  }
  for(let j=0;j<20;j++){
   const v=PI*j/10,r=2.024+.321*rnd(),H=.693+.846*rnd();
   at(x+r*sin(v),0,r*cos(v),v,()=>{
    const peak=[.073,H+.156,-.401],stone=pick([ashlar,baseStone,pale,limestone]);
    const low=[[-.649,.449],[-.061,.818],[.603,.46],[.703,-.288],[.121,-.568],[-.683,-.449]];
    const top=low.map(([x,z])=>[x*(.613+.289*rnd()),H*(.267+.438*rnd()),z*.661-.194]);
    for(let i=0;i<6;i++){
     const u=top[i],t=(i+1)%6,w=top[t],a=[low[i][0],0,low[i][1]],b=[low[t][0],0,low[t][1]];
     face(a,b,w,u,stone);face(u,w,peak,null,i%3?stone:pale);
    }
   });
  }
  const n=18,R=2.112,H=7.256;
  cyl(x,.673,0,R+.31,1.346,baseStone,n,R);
  cyl(x,4.196,0,R,5.948,limestone,n);
  for(let h of [2.978,4.191,5.783])cyl(x,h,0,R+.042,.147,clay,n);
  cyl(x,H-.84,0,R+.171,.729,pale,n);
  cyl(x,H-.211,0,R+.159,.641,limestone,n);
  cyl(x,H+.13,0,R+.277,.167,pale,n);
  for(let j=0;j<n;j++)at(x,0,0,(j+.5)*2*PI/n,()=>{
   beam([0,H-1.462,2.033],[0,H-.907,2.342],.198,ashlar);
   box(0,H-.932,2.212,.311,.209,.384,pale);
   if(j%2===1)a.slit(0,H-.664,2.241,.136,.551,pale);
   if(j%3===1)a.slit(0,4.776,2.093,.14,.749,pale);
   if(j%5===0)a.slit(0,3.163,2.088,.119,.609,pale);
  });
  facetRoof(x,H+.241,0,R+.489,1.199,n);
  sphere(x,H+1.479,0,.119,.14,.119,brass,7,3);
  for(let q of [-1,1])at(x,0,0,q*PI/2,()=>{
   h.archWindow(0,y,2.094,1.334,1.888,pale,true);
   p.door(0,y,2.143,1.178,1.341,false,true);
   arch(0,y+1.312,2.197,1.253,.626,.143,.117,pale);
  });
  for(let q of [-1,1]){
   box(4.141,y/2,q*Z,1.621,y,.694,limestone);
   box(4.133,y+.107,q*Z,1.688,.232,.766,pale);
   box(9.346,y/2,q*Z,.827,y,.743,limestone);
   box(9.336,y+.144,q*Z,1.001,.307,.831,pale);
  }
  box(4.172,y-.12,0,1.621,.245,w,ashlar);
  box(9.324,y-.131,0,.872,.269,w,ashlar);
  const start=4.834,d=4.192,theta=.831;
  const q=(l,z=0)=>[start+cos(theta)*l,y+sin(theta)*l,z];
  for(let j=0;j<16;j++)beam(q((j+.019)*d/16),q((j+.978)*d/16),2.463,pick([boards,boards,oak]),.145);
  for(let dir of [-1,1]){
   const z=dir*1.079;
   beam(q(0,z),q(d,z),.187,timber);
   beam([3.082,6.104,z],[5.947,6.443,z],.219,oak);
   beam([3.194,4.732,z],[5.193,6.328,z],.166,oak);
   const v=q(d-.409,z),u=[5.796,6.416,z];
   rod(v,u,.037,iron,5);
   for(let j=0;j<17;j++){
    const t=j/16;
    ring(v[0]+(u[0]-v[0])*t,v[1]+(u[1]-v[1])*t,z,.068,.021,iron,6,3,j%2?'xy':'yz');
   }
  }
  rod([start,y,-1.612],[start,y,1.612],.136,iron,9);
 }
 function pontoon(){
  // Kısa genişlikte okunabilir kalması için beşli çizim grubu dört kez dizildi.
  const count=20,interval=.866,deck=1.237,L=17.441;
  for(let i=0;i<count;i++)at((i-9.5)*interval,0,0,0,()=>{
   const n=8,pt=(j,q,t)=>{
    const v=2*j/n-1,curve=1-.93*Math.pow(v,4);
    return [q*(.084+t*.293)*curve,t*.814+.321*Math.pow(v,4),v*(2.336+t*.663)];
   };
   for(let j=0;j<n;j++){
    for(let q of [-1,1]){
     for(let t of [0,.52,.913]){
      const next=t===0?.52:t===.52?.913:1;
      face(pt(j,q,t),pt(j+1,q,t),pt(j+1,q,next),pt(j,q,next),t>.9?timber:t===0?oak:boards);
     }
     const inside=i=>{let a=pt(i,q,1);a[0]*=.767;return a};
     face(pt(j,q,1),pt(j+1,q,1),inside(j+1),inside(j),0xdeb271);
    }
    face(pt(j,-1,0),pt(j+1,-1,0),pt(j+1,1,0),pt(j,1,0),timber);
   }
   for(let dir of [-1,1]){
    beam([0,.268,2.31*dir],[0,1.228,2.998*dir],.093,timber);
    box(0,.762,1.718*dir,.636,.091,.206,boards);
    beam([0,.769,1.643*dir],[0,1.364,.936*dir],.05,rope);
    box(0,.928,.773*dir,.752,.229,.136,oak);
    for(let q of [-1,1])box(.073*q,1.336,.927*dir,.054,.327,.318,cord);
   }
  });
  for(let q of [-1,1]){
   box(0,1.089,.881*q,L,.218,.202,timber);
   box(0,1.368,.931*q,L,.173,.176,oak);
   for(let j=0;j<15;j++)box((j-7)*1.162,1.433,.929*q,.193,.242,.231,rope);
   const v=t=>[q*(L/2-.046+t*.989),deck-t*.696,0];
   for(let j=0;j<6;j++)beam(v((j+.02)/6),v((j+.986)/6),2.006,boards,.138);
   for(let d of [-1,1])beam([q*(L/2-.033),1.361,d*.912],[q*9.674,.617,d*.912],.128,oak);
  }
  for(let j=0;j<72;j++)box(L*((j+.5)/72-.5),deck,0,L/72-.006,.157,2.018,pick([oak,boards,boards]));
 }
 return {
  'euripus-crossing':crossing,
  'euripus-quay':()=>quay(false),
  'euripus-pontoon':pontoon,
  'otranto-quay':stoneQuay,
  'preveza-quay':()=>quay(true)
 };
}
