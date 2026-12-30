// Filibe · R01 göz 1–4. +Z seyirciye bakan kapı veya giriş revakı.
import {stone,brick,baseStone,lightStone,boards,oak,timber,black,brass} from '../geometri.mjs';
const {PI:pi,sin,cos,ceil}=Math,tau=pi*2;
export function filibe(k,p,h,e,s,u,r){
 const {at,box,face,panel,beam,rod,cyl,ring,pick,rnd}=k;
 const {arch,door,roof,lean}=p;
 const {crenels,panes,steps,archWindow,both}=h;
 const {edge,honey,pale,gable}=s;
 const {hill,wall,footing,boulder,patches,local,granit,fort}=u;
 const {warm,burnt,rust,ashlar,lead,banded,ashlarWall,vault,screen,porch,decoratedShaft}=r;
 function nebet(){
  const F=1.716;
  const plan=[[-5.714,2.091],[-3.335,4.146],[2.577,4.491],[5.661,2.869],[6.384,-1.226],[4.691,-3.719],[.438,-4.534],[-5.635,-3.547],[-6.164,-1.692]];
  hill(plan.map(([x,z])=>[x*1.091,z*1.107]),F,1.417);
  u.walk([-6.026,-.563],[-5.861,.921],F);
  at(0,F,0,0,()=>{
   for(let j=0;j<plan.length;j++){
    const a=plan[j],b=plan[(j+1)%plan.length];
    if(j!==8)wall(a,b,j<4?1.814:3.223,.503,false,local);
    else edge(a,b,L=>{
     e.gate(0,0,1.184,.627,1.023,.61,L,2.116,false,local);
     for(let i=-2;i<3;i++)box(i*.754,2.324,.076,.407,.429,.411,fort);
    });
   }
   // Batıdaki büyük dörtgen burç. Kapıya çıkan dış merdiven ve arka
   // sur boyunca uzanan ahşap seğirdim yeri birbirine bağlanır.
   at(-4.008,0,-2.083,-.147,()=>{
    const w=3.319,d=3.168,H=6.713;
    box(0,H*.5,0,w,H,d,fort);
    banded(0,0,w,d,[.43,2.987,3.164,5.857,6.038],warm,.143);
    both(0,0,w,d,(L,t,side)=>{
     patches(0,.089,.027,L,H-.334,37);
     if(t===1&&!side){
      archWindow(0,1.213,.031,.861,1.634,brick,true);
      door(0,1.216,.067,.756,1.224,true);
      steps(0,0,.072,1.361,1.223,6,.253,local);
     }else archWindow(0,1.674,.028,.193,.623,burnt);
     archWindow(0,4.702,.023,.384,.932,warm,true);
     for(let j=-2;j<=2;j++)box(j*.639,H-.338,.016,.18,.382,.205,baseStone);
    });
    box(0,H,0,w+.257,.319,d+.288,honey);
    crenels(0,0,H+.451,w+.173,d+.214,4,4,.582);
   });
   at(.182,0,-3.199,-.083,()=>{
    const L=4.897;
    box(0,1.881,.218,L,.144,1.103,oak);
    for(let j=0;j<=5;j++){
     const x=L*(j*.2-.5);
     box(x,1.861,.686,.117,3.722,.141,timber);
     beam([x,.95,.612],[x,1.799,-.094],.099,oak);
     if(j===5)continue;
     for(let t of [1,-1]){
      const a=x+L*.1;
      beam([a-t*.414,1.918,.686],[a+t*.414,2.664,.686],.066,boards);
     }
     beam([x,.986,.693],[x+.623,1.794,.693],.094,timber);
    }
    box(0,2.726,.692,L,.086,.118,boards);
    lean(0,3.509,.296,L+.317,1.573,.531,rust);
    door(.839,.058,-.531,.756,1.449,true);
   });
   at(4.037,0,-.794,pi*.5-.186,()=>{
    box(0,.73,0,4.231,1.463,1.957,local);
    at(0,0,0,pi/2,()=>vault(0,1.441,0,2.012,4.237,.718,fort,fort,12));
    at(0,0,0,pi,()=>panes(0,.151,1.004,4,1.037,.652,1.181,brick,true,false));
   });
   for(let [x,z,w,d,a] of [[-2.922,1.783,2.854,1.867,-.236],[1.961,2.471,3.437,2.064,.139]]){
    at(x,0,z,a,()=>{
     box(0,.819,0,w,1.638,d,fort);
     roof(0,1.646,0,w+.227,d+.279,.924,.107,rust);
     for(let t of [-1,1])at(0,0,0,t>0?0:pi,()=>{
      archWindow(.04,.076,d*.5+.02,.696,1.268,brick,true);
      door(.04,.077,d*.5+.036,.601,.919,true);
     });
     for(let t of [-1,1])at(t*w/2,0,0,t*pi*.5,()=>archWindow(0,.536,.019,.383,.678,baseStone));
    });
   }
  });
 }
 function hisar(){
  const W=4.356,D=2.786,H=7.462,X=-.615,S=9.916,R=2.208,Y=3.027;
  e.gate(X,0,W,D,Y,R,S,H,false,local);
  for(let t of [-1,1])at(X,0,t*D*.5,t>0?0:pi,()=>{
   ashlarWall(0,Y+R+.621,.074,S,H-R-Y-.621,3,10);
   for(let side of [-1,1]){
    ashlarWall(side*(S+W+.169)/4,.03,.04,(S-W-.176)*.5,Y+R+.626,9,3,.226);
    for(let j=0;j<4;j++){
     const y=.371+j*.745;
     box(side*(W*.5+.214),y,.204,.587,.711,.394,j%2?fort:ashlar);
    }
    box(side*(W*.5+.217),Y-.023,.227,.769,.329,.519,pale);
    for(let y of [.726,2.341,4.253,5.849])box(side*4.116,y,.174,1.691,.172,.158,warm);
   }
   arch(0,Y,.161,W+.181,R+.123,.566,.498,warm,false,false,29);
   // Tuğla kemerin derzleri kemer merkezinden çıkan ayrı taş sıralarıdır.
   const q=(a,r)=>[-r*cos(a),Y+r*sin(a),.418];
   for(let i=1;i<29;i++){
    const a=i*pi/29;
    face(q(a-.007,2.29),q(a+.007,2.29),q(a+.007,2.837),q(a-.007,2.837),0xe2ae7d);
   }
   box(0,H-.294,.187,S,.208,.219,brick);
   if(t===1){
    const x=-3.531;
    box(x,2.866,.264,.943,.856,.256,ashlar);
    for(let t of [-1,1]){
     beam([x,2.543,.431],[x+t*.231,2.985,.431],.101,baseStone);
     ring(x+t*.211,3.011,.416,.132,.039,baseStone,8,4,'xy');
    }
    box(x,3.278,.263,1.094,.143,.35,pale);
   }
  });
  box(X,H-.037,0,S+.144,.173,D+.094,fort);
  for(let j=-3;j<=3;j++){
   const x=X+j*1.496;
   box(x,H+.472,.697,.841,.966,1.119,fort);
   box(x,H+.964,.696,.909,.113,1.196,honey);
  }
  wall([3.957,.812],[5.536,-4.471],4.234,1.123,true,local);
  for(let i=0;i<7;i++)box(X,.046,-1.362+i*.468,4.429,.092,.464,ashlar);
 }
 function dzhumaya(){
  const W=10.326,D=12.622,F=4.799,Z=F-D*.5,C=4.161,A=5.076,H=6.873,S=(W-C)/2;
  box(0,.194,Z,W+.159,.388,D+.174,local);
  box(0,A*.5,Z,W,A,D,fort);
  banded(0,Z,W,D,[.766,1.716,1.886,2.821,3.827,4.643,4.83],warm,.113);
  box(0,(A+H)*.5-.018,Z,C,H-A+.043,D,ashlar);
  banded(0,Z,C,D,[5.225,5.487,6.612],warm,.139);
  box(0,H,Z,C+.122,.147,D+.087,lead);
  // Orta sahında üç kubbe, iki yanda uzunluk doğrultusunda
  // yan yana sıralanan üçer beşik tonoz.
  for(let i=-1;i<=1;i++){
   const b=Z+i*D/3;
   h.canopy(0,H+.213,b,2.006,1.569,false,false,16);
   cyl(0,H+.119,b,2.014,.256,lead,16);
   h.finial(0,H+1.784,b,.924);
   for(let t of [-1,1]){
    at((C+S)*t*.5,0,b,t*pi*.5,()=>{
     vault(0,A,0,D/3-.004,S+.069,1.138,lead,fort,12);
     screen(0,1.182,S*.5+.034,.717,1.393,warm,false);
     screen(0,3.941,S*.5+.034,.657,1.408,warm);
     for(let j of [-1,1])box(j*1.987,A*.51,S*.5+.031,.142,A,.137,ashlar);
     patches(0,.334,S*.5+.016,D/3,3.22,18,[honey,ashlar]);
    });
    at(C*.5*t,0,b,t*pi*.5,()=>archWindow(0,5.675,.023,.454,.748,warm,true,true));
   }
  }
  for(let t of [-1,1])at(0,0,Z+t*D*.5,t>0?0:pi,()=>{
   for(let j=-1;j<=1;j++)screen(j*1.104,5.275,.043,.606,1.067,brick);
   for(let k of [-1,1]){
    screen(k*3.719,1.016,.059,.673,1.538,warm);
    screen(k*3.719,3.54,.058,.593,1.239,warm);
   }
   if(t===1)h.portal(0,.274,.132,1.51,2.566,pale);
   else panes(0,1.018,.054,3,1.472,.692,1.584,baseStone,true,true);
  });
  porch(W,F,.256,3.134,2.088,'domes');
  decoratedShaft(-5.696,F-.263,12.919,.442,true);
 }
 function imaret(){
  const W=11.703,F=3.937,D=6.414,Z=F-D*.5,H=4.012,R=2.32,back=-4.104;
  box(0,H/2,Z,W,H,D,fort);
  box(0,.181,Z,W+.093,.366,D+.084,local);
  banded(0,Z,W,D,[.773,1.641,2.835,3.737],warm,.117);
  box(0,2.749,back,5.018,5.498,4.982,ashlar);
  banded(0,back,5.018,4.982,[.688,1.556,2.922,3.864,4.928],warm,.139);
  // Ters T düzeni. Dıştaki alçak tabhâneler büyük göbekten iki yana uzanır.
  for(let t of [-1,1]){
   const x=t*4.131;
   at(x,0,Z,t*pi*.5,()=>gable(0,H,0,D,3.336,1.233,ashlar,rust,.139));
   at(x,0,Z-D*.5,pi,()=>panes(0,1.267,.041,2,1.314,.521,1.264,warm,true,true));
   at(t*W*.5,0,Z,t*pi*.5,()=>{
    for(let a of [-1.881,0,1.881]){
     screen(a,1.054,.031,.616,1.292,warm,false);
     archWindow(a,2.931,.033,.476,.748,brick,true,true);
    }
   });
   screen(x,1.167,F+.042,.666,1.372,brick,false);
   at(2.509*t,0,back,t*pi/2,()=>{
    for(let a of [-1.102,1.102]){
     screen(a,1.196,.037,.651,1.573,warm);
     archWindow(a,3.683,.029,.594,1.056,warm,true,true);
    }
   });
  }
  at(0,0,back-2.491,pi,()=>{
   for(let j=-1;j<=1;j++)screen(j*1.33,1.466,.023,.614,1.772,warm);
   panes(0,3.577,.043,3,1.377,.569,1.119,brick,true,true);
  });
  box(0,4.338,Z,5.028,.882,D,ashlar);
  for(let [b,y,lamp] of [[Z+.209,4.738,false],[back,5.521,true]]){
   h.drum(0,y,b,R,1.287,8,fort,brick,true);
   cyl(0,y+1.329,b,R+.133,.141,lead,16);
   h.canopy(0,y+1.385,b,R+.108,1.474,false,false,20);
   if(lamp){
    h.drum(0,y+2.738,b,.451,.667,6,ashlar,pale);
    h.canopy(0,y+3.429,b,.568,.392,true);
   }else h.finial(0,y+2.853,b,.961);
  }
  h.portal(0,.247,F+.153,1.674,2.646,pale);
  porch(W,F,.241,3.187,2.397,'mixed');
  decoratedShaft(-6.158,F-.597,11.348,.448);
 }
 return {'plovdiv-nebet':nebet,'plovdiv-hisar':hisar,'plovdiv-dzhumaya':dzhumaya,'plovdiv-imaret':imaret};
}
