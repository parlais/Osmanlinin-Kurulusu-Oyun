import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,brick,slate,brass,iron,umber,black,cream} from '../../geometri.mjs';
import {pi,tau,sin,cos,sides,polar,rock,moss,sand,snow,coal,bark} from './ayrinti.mjs';

export function islik(k,p,h,d){
 const {at,box,beam,cyl,face,panel,rod,sphere,ring,pick,rnd}=k;
 const line=0xb7844b,sea=0x40777e;
 function rope(pts,r=.031,col=line){
  for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],r,col,5,r,false)
 }
 function wheel(x,y,z,R,N,depth){
  // Su oluklarından ayrı mil ve kepçeler. Her çarkın önü ve arkası açık.
  at(x,y,z,0,()=>{
   const q=(a,w,r)=>[w,r*cos(a),r*sin(a)],g=depth/2;
   rod([-g-.183,0,0],[g+.173,0,0],.218,oak,10);
   for(let side of sides){
    const u=g*side;
    ring(u,0,0,R*.913,.112,boards,N,5,'yz');
    ring(u+side*.068,0,0,R*.928,.063,timber,N,4,'yz');
    rod([u,0,0],[u+side*.13,0,0],.255,iron,9,.224)
   }
   for(let i=0;i<N;i++){
    const a=tau*i/N,A=q(a,-g,R*1.028),B=q(a,g,R*1.028),C=q(a-.061,g,R*.754),D=q(a-.061,-g,R*.754);
    panel(A,B,C,D,i%2?boards:oak);
    beam(A,B,.043,boards);
    if(i%2===0){
     const b=a+.025;
     for(let side of sides)beam(q(b,(g-.038)*side,.159),q(b,(g-.038)*side,R*.917),.121,oak);
     beam(q(b,-g,R*.756),q(b,g,R*.756),.107,timber)
    }
   }
   const bearing=x+g+.358;
   box(bearing-x,y*.478,0,.421,y*.969,.559,baseStone);
   box(bearing-x,y+.085,0,.552,.143,.672,oak);
   rod([-x-.328,0,0],[bearing-x+.333,0,0],.12,timber,9);
   rod([bearing-x+.325,0,0],[bearing-x+.365,0,0],.134,iron,8);
   for(let i=0;i<3;i++){
    const a=tau*i/3;
    beam([-.111-x,0,0],q(a,-.111-x,.349),.118,oak)
   }
  })
 }
 function forge(){
  box(-1.368,.289,.136,6.971,.581,6.653,baseStone);
  for(let i=0;i<14;i++)box(-4.549+i*.49,.628,.136,.485,.128,6.54,pick([stone,baseStone,h.mortar]));
  for(let i=0;i<24;i++){
   const p=.366+i*.051;
   box(3.378,.093,-3.964+i*.344,3.298,.166,.371,pick([sea,0x427b8b,0x397379]));
   box(2.433+rnd()*1.623,.196,-3.948+i*.344,p*.335,.023,.041,pick([cream,0xb9d6ce,0x8fc0c2]))
  }
  for(let s of sides){
   const x=-1.372+s*3.04;
   for(let j=-1;j<=1;j++){
    const z=.162+j*2.771;
    box(x,2.476,z,.241,3.767,.237,oak);
    box(x,.822,z,.426,.33,.413,baseStone);
    beam([x,3.288,z],[x-s*.976,4.209,z],.177,boards);
    if(j)beam([x,3.29,z],[x,4.039,z-j*.858],.141,oak);
    if(s>0){
     box(-1.372,4.246,z,6.512,.209,.219,oak);
     beam([x-6.133,4.371,z],[-1.372,6.062,z],.153,oak);
     beam([x,4.371,z],[-1.372,6.062,z],.158,oak);
     box(-1.372,5.051,z,.16,1.652,.163,timber)
    }
   }
   box(x,4.087,.16,.166,.218,6.684,timber)
  }
  at(-1.372,4.365,.172,pi/2,()=>{
   // Açık çatı makası. Kiremitler iki eğim üzerinde okunsun.
   for(let s of sides){
    at(0,0,s*1.722,s<0?pi:0,()=>p.lean(0,0,0,6.981,3.481,1.839));
    for(let i=0;i<=18;i++){
     const x=(i-9)*.374;
     rod([x,0,3.436*s],[x,1.846,.01*s],.076,i%4?0xc36833:0xab4729,6,.055,false)
    }
   }
   rod([-3.527,1.835,0],[3.527,1.835,0],.148,0xb35530,8)
  });
  box(-1.377,2.063,-2.668,5.921,2.739,.137,boards);
  // Ocak ağzı ile körüğün kırışık derisi.
  at(-2.365,.709,.427,0,()=>{
   box(0,.296,0,1.67,.598,1.476,baseStone);
   at(0,.546,0,0,()=>d.opening(0,0,1.198,1.177,1.671,.616,.604,1.794,false,.169,brick,h.mortar));
   box(0,1.135,-.532,1.266,1.219,.114,coal);
   cyl(0,2.673,.011,1.168,1.051,h.mortar,8,.504);
   box(0,4.936,-.086,.648,4.3,.648,brick);
   box(0,7.047,-.082,.802,.123,.807,baseStone);
   box(0,7.104,-.083,.576,.03,.583,coal);
   for(let i=0;i<15;i++){
    const x=(rnd()-.5)*.886,y=.248+rnd()*.424;
    cyl(x,.568+y/2,.271+rnd()*.349,.093,y,pick([0xce4c13,0xf38519,0xffce49]),5,.008)
   }
   for(let j=0;j<7;j++){
    const r=.106+j*.046;
    rod([-.806-.136*j,1.146,0],[-.938-.136*j,1.139,0],r,j%2?0x432019:0x804327,8,r+.062)
   }
   beam([-1.862,1.52,0],[-.633,1.36,0],.117,oak);
   beam([-1.898,.839,0],[-.741,1.057,0],.104,oak)
  });
  for(let i=0;i<5;i++)box(-3.134,.794+.074*i,2.012,.934,.064,.099,iron,i*.133);
  const large=1.832;
  wheel(2.619,2.114,-.811,large,20,.714);
  wheel(4.208,1.385,.304,large*1.784/3,14,.608);
  // Deri körüğü açan salıncak ve ikinci milin ucundaki şahmerdan.
  beam([-.172,2.448,-.788],[-3.791,2.745,-.793],.146,timber);
  beam([-3.751,2.69,-.778],[-4.151,2.221,.405],.087,oak);
  box(.161,1.267,2.045,.612,1.088,.58,timber);
  box(.161,1.856,2.045,.678,.184,.654,iron);
  box(.161,2.291,2.045,.416,.612,.448,iron);
  beam([.161,2.439,2.298],[.161,1.557,.018],.214,oak);
  rod([-.421,2.077,1.195],[.769,2.077,1.195],.122,iron,8);
  for(let s of sides)box(.161+s*.473,1.376,1.195,.182,1.405,.209,oak);
  // İki ayrı ahşap oluk. Gelen su kepçelerin üstünden aşağı taşar.
  for(let [x,y,z,r] of [[2.619,4.431,-.71,large],[4.208,3.244,.423,large*1.784/3]]){
   const L=4.01+z;
   box(x,y,-4.01+L/2,.754,.141,L,boards);
   for(let s of sides){
    box(x+.336*s,y+.176,-4.01+L/2,.103,.404,L+.032,oak);
    box(x+.279*s,y*.495,-3.684,.123,y,.143,oak)
   }
   box(x,y+.165,-4.01+L/2,.594,.06,L-.008,sea);
   for(let j=0;j<7;j++){
    const u=x+(j-3)*.076,v=z+r*.552;
    rope([[u,y+.202,z-.074],[u,y+.125,z+.109],[u,y-.11,z+.212],[u,y-.479-rnd()*.133,v-.297]],.032,j%2?0xb2d4dd:0x6398a8);
    let H=.287+.67*rnd();rope([[u,H,z+r*.725],[u,.207,z+r*.754]],.045,0xa6c7c9)
   }
  }
  for(let i=0;i<19;i++)d.cutRock(4.708+.461*rnd(),.066,-3.98+i*.44,.317,.319+rnd()*.493,.316,rock,5)
 }
 function skiff(){
  const rows=14,P=(i,j,s)=>{
   const v=i/rows,X=(v-.5)*6.932,edge=Math.abs(2*v-1);
   const r=.128+.933*(1-edge**1.817);
   return [X,.091+edge**3*.516+[0,.173,.347,.608,.891][j],s*r*[.19,.537,.813,.973,1][j]]
  };
  for(let i=0;i<rows;i++){
   for(let s of sides){
    for(let j=0;j<4;j++){
     panel(P(i,j,s),P(i+1,j,s),P(i+1,j+1,s),P(i,j+1,s),j%2?boards:oak);
     if(i%2)beam(P(i,j,s),P(i,j+1,s),.071,timber)
    }
    beam(P(i,4,s),P(i+1,4,s),.088,boards);
    beam(P(i,2,s),P(i+1,2,s),.046,timber)
   }
   panel(P(i,1,-1),P(i+1,1,-1),P(i+1,1,1),P(i,1,1),timber);
   if([3,7,11].includes(i)){
    let [x,y,z]=P(i,3,1);
    box(x,y,0,.286,.089,1.986*z,boards)
   }
  }
  for(let i of [0,rows]){
   for(let j=0;j<4;j++)panel(P(i,j,-1),P(i,j,1),P(i,j+1,1),P(i,j+1,-1),oak);
   box(P(i,4,1)[0],1.176,0,.148,1.106,.201,timber)
  }
  for(let x of [-1.271,-.647,.628])sphere(x,.521,.047,.368,.332,.642,linen,8,4);
  p.crate(1.293,.306,0,.776);
  for(let s of sides){
   rod([-1.973,.941,s*.809],[1.656,.912,s*.772],.056,boards,7);
   beam([1.654,.906,s*.772],[2.402,.849,s*.542],.208,oak,.057)
  }
 }
 function port(){
  const z=-2.904;
  box(0,.019,.276,13.365,.071,8.656,sea);
  box(0,1.034,z,12.63,2.129,1.249,baseStone);
  box(0,4.133,z,12.379,4.138,1.092,stone);
  for(let y of [2.188,2.446,4.364,5.284,5.588])box(0,y,z,12.451,.128,1.169,brick);
  at(0,0,z,0,()=>d.parapet(12.454,6.204,1.091,1.046,.706));
  for(let s of sides)at(0,0,z+s*.556,s<0?pi:0,()=>{
   d.blind(4.678,12.321,13,.41);
   for(let x of [-4.738,-1.829,1.941,4.713])d.slit(x,3.667,0,.167,.819)
  });
  for(let x of [-5.655,-3.452,-1.297,1.252,3.44,5.714])for(let Z of [-1.731,1.022]){
   cyl(x,1.096,Z,.183,2.158,oak,9);
   cyl(x,2.173,Z,.183,.063,boards,9);
   beam([x,.643,Z],[x+.759,1.322,Z],.126,timber);
   for(let i=0;i<3;i++)ring(x,1.821+i*.088,Z,.206,.046,line,10,4)
  }
  for(let v of [-1.901,-.423,.909])box(0,1.309,v,12.111,.239,.243,timber);
  for(let j=0;j<32;j++)box(-5.956+.384*j,1.503,-.409,.373,.164,3.57,pick([boards,oak,boards]));
  for(let [x,Z,S] of [[-4.726,-1.395,1.134],[-3.717,-1.296,1.018],[-4.251,-.558,.897]])p.barrel(x,1.585,Z,S);
  for(let j=0;j<3;j++)for(let i=0;i<3-j;i++){
   const x=-2.899+i*.949+j*.474;
   sphere(x,1.846+j*.459,-1.031,.54,.296,.711,linen,9,4);
   sphere(x+.081,1.993+j*.459,-.461,.155,.094,.221,linen,7,3)
  }
  p.crate(4.17,1.592,-1.391,.832);p.crate(5.135,1.594,-1.378,.811);
  for(let j=0;j<4;j++)ring(4.902,1.64+j*.086,.257,.485-j*.047,.052,line,16,5);
  box(2.538,3.427,-1.513,.241,3.673,.253,oak);
  beam([2.538,5.162,-1.828],[2.538,5.162,1.714],.216,boards);
  beam([2.536,3.447,-1.376],[2.531,5.071,.355],.185,oak);
  rod([2.348,5.098,1.461],[2.704,5.098,1.461],.214,iron,10);
  rope([[2.531,3.658,-1.463],[2.571,5.427,-1.502],[2.571,5.392,1.465],[2.571,5.129,1.737],[2.571,3.055,1.737]],.053);
  for(let s of sides)rope([[2.571,3.183,1.725],[2.571+s*.374,2.694,1.674]],.033);
  cyl(2.571,2.472,1.673,.294,.536,boards,10,.397);
  for(let Y of [2.281,2.651])ring(2.571,Y,1.673,Y<2.4?.319:.378,.035,iron,10,4);
  at(-.221,0,2.938,.073,skiff);
  for(let s of sides){
   rope([[-.212+3.444*s,1.482,2.93-.227*s],[s*3.445,1.338,2.022],[s*3.445,1.819,1.022]],.043);
   for(let i=0;i<26;i++)box((rnd()-.5)*12.773,.064,3.155+s*(.819+rnd()*.541),.114+rnd()*.494,.015,.032,0x73a6a5)
  }
 }
 return {'samokov-hammer':forge,'silistra-port':port}
}
