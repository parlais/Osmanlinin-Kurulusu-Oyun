// M07 ile M08 için ortak, küçük ölçekte okunabilen cephe öğeleri.
// Ölçüleri daraltılan anıtlarda pencere ve revak sayıları temsilî.
import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,scarlet,teal,rug,brick,slate,brass,iron,umber,black,cream} from './geometri.mjs';
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
export function landmarks(k,p){
 const {at,box,face,panel,beam,rod,cyl,sphere,ring,pick,rnd}=k;
 const {roof,lean,door,arch,spandrel,column,arcade,dome,pennant}=p;
 const pale={...plaster,base:0xe9d6b3,tint:0xfff6ec};
 const mortar={...stone,base:0xccaf80,tint:0xf0dfcb,size:1.93};
 const lead=0x727782,trim=0x999994;
 // Yüzey üstünde kemer ve iç gölge. Yakından izlenen geçitlerin taşı gerçek açıklıklı.
 function archWindow(x,y,z,w,h,rim=lightStone,deep=false,grille=false){
  const t=w*.107,u=h-w*.494,r=w*.5,L=x-r,R=x+r;
  const pt=(i,rad,dz)=>[x-rad*cos(i*pi/6),y+u+rad*sin(i*pi/6),z+dz];
  face([L,y,z+.012],[R,y,z+.012],[R,y+u,z+.012],[L,y+u,z+.012],(deep?0x291f1a:0x493326));
  for(let i=0;i<6;i++){
   face([x,y+u-.014,z+.012],pt(i,r,.012),pt(i+1,r,.012),null,(deep?0x291f1a:0x493326));
   face(pt(i,r,.032),pt(i+1,r,.032),pt(i+1,r+t,.032),pt(i,r+t,.032),rim,[[.33,.25],[.437,.25],[.437,.31],[.33,.31]],i%2?.9:1);
  }
  for(const s of [-1,1]){
   const xx=x+s*(r+t/2);
   if(deep)box(xx,y+u/2,z+.019,t,u,.049,rim);
   else panel([xx-t/2,y,z+.032],[xx+t/2,y,z+.032],[xx+t/2,y+u,z+.032],[xx-t/2,y+u,z+.032],rim);
   if(grille){
    const a=x+s*w*.161;
    face([a-.011,y,z+.041],[a+.011,y,z+.041],[a+.011,y+h-.045,z+.041],[a-.011,y+h-.045,z+.041],0xab8459);
   }
  }
  if(deep)box(x,y,z+.043,w+3*t,.063,.122,baseStone);
  if(grille)for(let i=1;i<4;i++){
   const yy=y+i*(h*.203);
   face([L,yy,z+.043],[R,yy,z+.043],[R,yy+.024,z+.043],[L,yy+.024,z+.043],0x956e46);
  }
 }
 function drum(x,y,z,r,h,n,mat,edge,grille=false){
  const sides=n*2;
  cyl(x,y+h/2,z,r,h,mat,sides);
  const ap=r*cos(pi/sides),w=Math.min(.466,.782*h,1.37*r*sin(pi/n));
  for(let i=0;i<n;i++)at(x,y,z,tau*(i+.25)/n+pi/2,()=>{
   archWindow(0,.127*h,ap+.003,w,h*.756,edge,false,grille);
  });
  for(const yy of [.063,h-.034])cyl(x,y+yy,z,r+.059,.094,edge,sides);
 }
 function cross(x,y,z,s=.5){
  box(x,y+s/2,z,s*.105,s,s*.11,brass);
  box(x,y+s*.658,z,s*.661,s*.109,s*.118,brass);
  sphere(x,y+.039,z,.091,.089,.091,brass,6,3);
 }
 function coneRoof(x,y,z,r,h,n=16){
  cyl(x,y+.054,z,r+.066,.116,lead,n);
  cyl(x,y+h/2+.105,z,r,h,slate,n,.032);
  for(let i=0;i<n;i+=2){
   const pt=j=>[x+(r+.018)*sin(j*tau/n),y+.09,z+(r+.018)*cos(j*tau/n)];
   face(pt(i-.052),pt(i+.052),[x,y+h+.139,z],null,trim);
  }
  sphere(x,y+h+.134,z,.059,.088,.059,brass,7,3);
 }
 function crenels(x,z,y,w,d,nx,nz,size,brickTop=false){
  const t=size*.606;
  box(x,y-.127,z,w+.174,.228,d+.174,baseStone);
  const unit=(x,z,a,b)=>{
   box(x,y+size*.356,z,a,size*.764,b,stone);
   if(brickTop)box(x,y+size*.744,z,a+.013,.044,b+.013,brick);
  };
  for(let s of [-1,1]){
   for(let i=0;i<nx;i++)unit(x+(i-(nx-1)/2)*(w-t)/(nx-1),z+s*(d-t)/2,size*.879,t);
   for(let i=1;i<nz-1;i++)unit(x+s*(w-t)/2,z+(i-(nz-1)/2)*(d-t)/(nz-1),t,size*.829);
  }
 }
 function towerBox(x,z,w,d,h,nx=4,nz=4,banded=true,top=false){
  box(x,h/2,z,w,h,d,stone);
  box(x,.157,z,w+.147,.316,d+.138,baseStone);
  if(banded)for(let t of [.269,.579,.883])box(x,t*h,z,w+.053,.17,d+.057,brick);
  crenels(x,z,h,w,d,nx,nz,Math.min(.569,w/nx*.697),top);
 }
 function wall(ax,az,bx,bz,h,d=.522,n=5,hy=h,banded=true){
  const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx);
  at((ax+bx)/2,0,(az+bz)/2,yaw,()=>{
   for(let i=0;i<n;i++){
    const x=len*((i+.5)/n-.5),y=h+(hy-h)*(i+.5)/n;
    box(x,y/2,0,len/n,y,d,stone);
    box(x,y-.095,0,len/n,.169,d+.046,baseStone);
    box(x,y+.219,0,len/n*.575,.487,d*.788,stone);
    if(banded)box(x,y*.691,0,len/n,.127,d+.044,brick);
   }
  });
 }
 function passage(x,z,w,d,spring,rise,edge=lightStone,striped=true,body=stone){
  const t=Math.min(.234,w*.087);
  spandrel(x,spring,z,w,rise,d,body);
  arch(x,spring,z,w-.142,rise-.061,t,d+.124,edge,striped,false,12);
  for(let s of [-1,1]){
   box(x+s*w/2,spring/2,z,t,spring,d+.064,lightStone);
   box(x+s*w/2,spring-.061,z,t+.114,.157,d+.192,baseStone);
  }
 }
 function bursa(){
  box(0,.073,0,11.697,.146,7.506,baseStone);
  for(const s of [-1,1]){
   const x=s*4.459;
   towerBox(x,2.344,2.786,2.64,6.128);
   for(const y of [2.221,4.221])for(let j of [-1,1])archWindow(x+j*.287,y,3.668,.348,.893,brick,true);
   at(x,0,2.344,s*pi/2,()=>{for(let y of [2.272,4.356])archWindow(0,y,1.396,.428,.957,brick,true)});
   wall(s*5.41,-3.713,s*5.41,1.387,4.054,.674,6);
   box(s*2.321,1.889,2.927,1.877,3.778,1.257,stone);
   for(const y of [1.195,3.391])box(s*2.321,y,2.927,1.877,.152,1.302,brick);
   archWindow(s*2.318,2.168,3.575,.368,.962,brick,true);
   at(s*4.269,.14,-.191,-s*pi/2,()=>{
    arcade(0,0,0,2.568,2.237,2,false);
    lean(0,2.334,-.533,3.133,1.887,.569);
   });
  }
  passage(0,2.926,2.819,1.263,2.078,1.379);
  box(0,3.692,2.926,2.824,.196,1.289,stone);
  box(0,3.84,2.926,6.395,.164,1.361,baseStone);
  for(let i=-3;i<=3;i++)box(.849*i,4.125,3.373,.483,.47,.458,stone);
  box(0,1.484,-2.844,10.432,2.968,1.593,stone);
  arcade(0,.144,-1.005,9.737,2.667,5,false);
  box(0,3.018,-2.316,10.374,.312,2.988,oak);
  box(0,4.654,-2.638,9.861,3.144,2.394,stone);
  for(let y of [3.381,5.818])box(0,y,-2.638,9.917,.143,2.442,brick);
  for(let i=-3;i<=3;i++)archWindow(i*1.318,4.731,-1.431,.529,1.022,brick,true,true);
  for(let s of [-1,1])at(s*4.941,0,-2.668,s*pi/2,()=>{for(let x of [-.49,.49])archWindow(x,4.513,0,.454,1.176,brick,true)});
  for(let i=0;i<8;i++){
   const x=(i-3.5)*1.291;
   box(x,3.528,-.983,.088,.859,.118,timber);
   box(x,4.156,-1.164,1.294,.077,.098,oak);
   if(i<7){
    const col=[teal,linen,scarlet,linen][i%4];
    panel([x,3.569,-.92],[x+1.262,3.569,-.92],[x+1.262,4.13,-1.157],[x,4.13,-1.157],col);
   }
  }
  box(0,3.93,-.983,9.339,.11,.133,oak);
  at(0,0,-3.858,pi,()=>{for(let j=-3;j<=3;j++)archWindow(j*1.312,4.272,0,.557,1.086,brick,true,true)});
  roof(0,6.264,-2.313,10.781,3.564,1.387,.33);
 }
 function iznik(){
  for(const s of [-1,1]){
   const x=s*4.072;
   cyl(x,1.62,-.157,.891,3.24,brick,16);
   for(let y of [.186,1.021,2.919,3.219])cyl(x,y,-.157,.941,.146,lightStone,16);
   for(let i=0;i<8;i++)at(x,0,-.157,tau*i/8,()=>{archWindow(0,1.546,.879,.143,.734,brick);box(0,3.375,.736,.252,.298,.239,brick)});
   box(s*1.516,1.969,.287,.691,3.938,2.159,lightStone);
   box(s*3.396,1.962,.287,.719,3.924,2.16,lightStone);
   for(const xx of [s*1.516,s*3.399]){
    column(xx,0,1.531,4.026,.249);
    for(const y of [.31,3.739])box(xx,y,1.531,.442,.137,.451,lightStone);
    box(xx,.167,1.541,.688,.334,.623,stone);
    box(xx,4.136,1.532,.782,.261,.595,lightStone);
   }
   passage(s*2.468,.282,1.333,2.139,1.713,.685,lightStone,false,lightStone);
   box(s*2.468,3.267,.282,1.344,1.451,2.17,lightStone);
   box(s*2.468,3.22,1.389,1.267,1.039,.108,pale);
   for(const y of [2.687,3.779])box(s*2.468,y,1.482,1.308,.089,.13,baseStone);
  }
  passage(0,.282,2.387,2.169,2.365,1.175,lightStone,false,lightStone);
  box(0,3.797,.282,2.414,.293,2.151,pale);
  for(let j=0;j<3;j++)box(0,3.972+.184*j,.314,7.746+j*.091,.19,2.326+j*.059,j===1?stone:lightStone);
  for(let i=-8;i<=8;i++){
   const x=.413*i,h=.377+.664*(1-Math.abs(i)/9)+rnd()*.224;
   box(x,4.432+h/2,.247,.411,h,1.166,brick);
   if(i%3===1)box(x,4.441+h,.246,.456,.111,1.173,baseStone);
  }
  for(let x of [-2.079,0,2.079]){
   const v=x===0?.363:.229;
   archWindow(x,4.545,.856,v*2,.771,brick);
   arch(x,4.843,.868,v*2+.091,v+.087,.153,.138,brick);
  }
 }
 function izmit(){
  box(0,.113,0,11.82,.226,7.816,baseStone);
  towerBox(-4.392,1.38,2.764,2.589,6.773,4,4);
  towerBox(4.448,-1.994,2.42,2.218,5.175,4,4);
  wall(-3.016,2.341,5.671,2.341,2.918,.613,11);
  wall(5.351,-1.736,5.351,2.478,2.904,.618,5);
  wall(-5.332,-3.616,-5.332,1.381,3.045,.645,6);
  wall(-5.614,-3.43,5.512,-3.43,3.213,.639,14);
  door(-4.393,.224,2.694,1.385,1.978,true,true);
  arch(-4.393,1.893,2.848,1.563,.705,.178,.174,lightStone,true);
  for(let j of [-1,1])archWindow(-4.393+j*.308,4.548,2.681,.419,.966,brick,true);
  for(let x of [3.898,4.945])archWindow(x,3.292,-.884,.343,.892,brick,true);
  for(let i=0;i<5;i++){
   const x=-4.121+i*2.337;
   cyl(x,.554,3.694,.129,.697,oak,8);
   cyl(x,.731,3.694,.143,.116,iron,8);
  }
  at(.486,0,-.923,0,()=>{
   box(0,2.238,0,6.376,4.476,3.741,stone);
   roof(0,4.481,0,6.906,4.141,.923);
   box(0,2.488,.382,3.318,4.976,4.303,stone);
   at(0,5.017,.428,pi/2,()=>roof(0,0,0,4.798,3.777,.752));
   for(let s of [-1,1]){
    archWindow(2.416*s,3.151,1.88,.48,1.05,brick,true);
    archWindow(.408*s,3.576,2.555,.554,1.202,brick,true,true);
    at(s*3.199,0,0,s*pi/2,()=>{for(let x of [-.773,.773])archWindow(x,3.091,0,.526,1.077,brick,true)});
   }
   arch(0,4.156,2.574,2.067,1.085,.138,.158,brick);
   drum(0,5.253,0,1.449,1.334,10,stone,brick);
   dome(0,6.493,0,1.537,.995,false);cross(0,7.755,0,.391);
  });
 }
 function edirne(){
  // Uzun eksen +Z. Yükselen tabliye, kemerin iç kavisi ve açık gözler
  // tek bir enkesit üzerinden inşa edilir. Rampalar zemine değer.
  at(0,0,0,pi/2,()=>{
   const road=x=>.111+2.142*cos(x*pi/10);
   const d=1.715;
   for(const [u,w,rise] of [[-3.307,1.974,.621],[0,3.569,1.594],[3.307,1.974,.621]]){
    const y=.206;
    arch(u,y,0,w,rise,.186,2*d+.109,lightStone,false,false,16);
    for(let i=0;i<16;i++){
     const pt=(j,z,upper=false)=>{
      const a=pi*j/16,x=u-w/2*cos(a);
      return [x,upper?road(x):y+rise*sin(a),z];
     };
     panel(pt(i,-d),pt(i+1,-d),pt(i+1,d),pt(i,d),stone,.72);
     for(const z of [-d,d]){
      const q=[pt(i,z),pt(i+1,z),pt(i+1,z,true),pt(i,z,true)];
      const uv=q.map(([x,y])=>[.011+.971*((x-u)/w+.5),y/2.591]);
      face(...q,stone,uv);
     }
    }
   }
   for(const a of [-1,1]){
    for(const [x,w] of [[2.054,.548],[4.638,.709]]){
     const l=x*a-w/2,r=l+w;
     for(const z of [-d,d])panel([l,0,z],[r,0,z],[r,road(r),z],[l,road(l),z],stone);
     for(const xx of [l,r])panel([xx,0,-d],[xx,0,d],[xx,road(xx),d],[xx,road(xx),-d],mortar);
    }
    const x=2.054*a;
    for(const s of [-1,1]){
     const pt=(i,y)=>[x+.465*i,y,(i?d-.019:2.477)*s],tip=[x,1.766,1.646*s];
     for(let i of [-1,1]){
      panel(pt(i,0),pt(0,0),pt(0,1.031),pt(i,1.031),baseStone);
      panel(pt(i,.918),pt(0,.918),pt(0,1.094),pt(i,1.094),lightStone);
      face(pt(i,1.098),pt(0,1.098),tip,null,stone);
     }
    }
   }
   for(let i=0;i<28;i++){
    const x=-4.991+9.982*i/28,r=-4.991+9.982*(i+1)/28;
    const pt=(t,h,z)=>[t,h+road(t),z];
    const u=(i%7)/7,v=u+1/7;
    face(pt(x,0,d),pt(r,0,d),pt(r,0,-d),pt(x,0,-d),mortar,[[u,0],[v,0],[v,1],[u,1]]);
    for(const s of [-1,1]){
     beam(pt(x,.117,1.59*s),pt(r,.117,1.59*s),.276,i%3?stone:lightStone,.327);
     beam(pt(x,.305,1.59*s),pt(r,.305,1.59*s),.301,lightStone,.087);
    }
   }
  });
 }
 function rumeli(){
  const tower=(x,z,r,h)=>{
   at(x,0,z,0,()=>{
    const n=24;
    for(let i=0;i<3;i++)cyl(0,h*(i+.5)/3,0,r*(1-i*.056/3),h/3,mortar,n,r*(1-(i+1)*.056/3));
    cyl(0,.129,0,r*1.062,.258,baseStone,n);
    cyl(0,h-.419,0,r*.941,.658,baseStone,n,r*1.084);
    cyl(0,h+.077,0,r*1.089,.334,stone,n);
    for(let i=0;i<n;i++)at(0,0,0,tau*i/n,()=>{
     box(0,h-.442,r*.976,.137,.449,.19,stone);
     if(i%2===0){
      box(0,h+.475,r*.979,.389,.483,.211,stone);
      box(0,h+.733,r*.979,.417,.075,.236,brick);
     }
     if(i%4===0)for(const j of [.294,.667])box(0,h*j,r*(1-.056*j),.071,.376,.027,black);
    });
    cyl(0,h+.491,0,r*.696,.588,oak,16);
    coneRoof(0,h+.731,0,r*.809,r*1.219);
   });
  };
  const w=4.393,z=2.265;
  tower(-w,z,1.398,4.863);
  tower(w,z,1.355,4.637);
  tower(.541,-1.893,1.887,7.491);
  for(const s of [-1,1]){
   wall(s*w,z,.541,-1.893,3.079,.867,10,4.951,false);
   wall(.842*s,z,w*s,z,2.676,.896,5,2.676,false);
   for(let j=0;j<7;j++){
    const h=(j+1)*.204,u=s*(3.086-j*.203);
    box(u,h/2,1.364-j*.157,.578,h,.611,baseStone);
   }
  }
  passage(0,z,1.721,.883,1.197,.794,baseStone,false);
  box(0,2.368,z,1.747,.535,.895,stone);
  for(let i=-1;i<=1;i++)box(i*.621,2.883,z,.312,.502,.686,stone);
  wall(-3.991,3.397,-.637,3.397,1.34,.396,5,1.34,false);
  wall(.637,3.397,3.999,3.397,1.34,.396,5,1.34,false);
 }
 function theodosius(){
  for(let i=0;i<2;i++){
   const front=i===1,z=front?1.398:-.949,w=front?1.192:2.119,d=front?.983:1.868;
   const x=front?2.714:2.336,h=front?3.406:6.491;
   const span=front?1.959:2.596,spring=front?.997:1.896,rise=front?.912:1.251;
   const half=span/2,H=front?2.434:4.713;
   for(let s of [-1,1]){
    towerBox(s*x,z,w,d,h,front?3:4,front?3:4,true,true);
    const r=s*(x+w*.484);
    wall(r,z,s*4.963,z,H,d*.718,front?4:3,H,true);
    if(front)wall(s*half,z,s*(x-w/2),z,H,.684,2);
    if(front)archWindow(s*x,1.379,z+d/2+.034,.246,.631,brick,true);
    else {
     for(const offset of [-.293,.293])archWindow(s*x+offset,4.003,z+d/2+.038,.428,.907,brick,true);
     for(let y of [1.111,2.37])archWindow(s*x,y,z+d/2+.038,.164,.482,lightStone);
     at(s*x,0,z,s*pi/2,()=>{for(let y of [3.099,4.667])archWindow(0,y,w/2+.028,.284,.665,brick)});
    }
   }
   passage(0,z,span,d*.687,spring,rise,lightStone,true);
   const top=spring+rise+.14;
   box(0,(H+top)/2,z,span,H-top,d*.686,stone);
   box(0,H-.137,z,span,.125,d*.711,brick);
   if(!front)for(let j=-1;j<=1;j++)archWindow(j*.706,3.476,z+d*.343+.021,.519,.849,brick,true);
   for(let j=-1;j<=1;j++){
    box(j*span/3,H+.167,z+d*.164,.361,.383,.306,stone);
    box(j*span/3,H+.364,z+d*.164,.369,.044,.322,brick);
   }
  }
 }
 // M08, küçük kubbeler ile ana yapıya yaslanan yarım kubbeler
 function canopy(x,y,z,r,h,gold=true,half=false,n=12){
  const count=half?n/2:n;
  const q=(i,j)=>{
   const a=tau*i/n-(half?pi/2:0),t=pi*j/8;
   return [x+r*cos(t)*sin(a),y+h*sin(t),z+r*cos(t)*cos(a)];
  };
  for(let i=0;i<count;i++){
   const edge=idx=>{const [u,v,w]=q(idx,0);return [u,v-.101,w]};
   face(edge(i),edge(i+1),q(i+1,0),q(i,0),lead);
   for(let j=0;j<4;j++){
    face(q(i,j),q(i+1,j),q(i+1,j+1),j===3?null:q(i,j+1),i%3?0x777980:0x717680);
    if(n>=16&&i%2===0)face(q(i-.041,j),q(i+.041,j),q(i+.041,j+1),j===3?null:q(i-.041,j+1),trim);
   }
  }
  if(gold)cyl(x,y+h+.061,z,.061,.19,brass,6,.009);
 }
 function minaret(x,z,h,balconies){
  const r=.226;
  box(x,h*.161,z,.731,h*.322,.742,stone);
  cyl(x,h*.321,z,.503,.493,lightStone,8,r+.052);
  for(let i=0;i<3;i++){
   const a=h*(.331+i*.173),b=h*(.331+(i+1)*.173);
   // Kaide, külah ve ara halkalar tarafından bütünüyle örtülen kapakları çıkar.
   cyl(x,(a+b)/2,z,r+.031-i*.019,b-a,lightStone,12,r+.012-i*.019,false);
  }
  for(let j=0;j<balconies;j++){
   const y=h*(.757-(balconies-1-j)*.128);
   cyl(x,y-.137,z,.232,.269,baseStone,10,.371);
   cyl(x,y+.01,z,.39,.073,lightStone,10);
   cyl(x,y+.121,z,.337,.215,0x8e764f,10,.337,false);
   cyl(x,y+.243,z,.388,.067,lightStone,10);
   for(let i=0;i<10;i++)at(x,y,z,tau*i/10,()=>{
    face([-.044,.035,.353],[.044,.035,.353],[.044,.235,.353],[-.044,.235,.353],0xe4d6bc);
   });
  }
  coneRoof(x,.845*h,z,.243,.144*h,12);
  cyl(x,h+.133,z,.022,.308,brass,6,.012);
 }
 function buttress(x,z,w,h,d){
  // Dışa açılan payandanın dalgalı taş dokusunu dört yüze taşı.
  const q=(s,b,top)=>[x+w*.5*s,top?h:0,z+(b?d*(top?.16:.72):-d*.28)];
  for(let i of [-1,1])panel(q(i,0,false),q(i,1,false),q(i,1,true),q(i,0,true),lightStone);
  for(let b of [0,1])panel(q(-1,b,false),q(1,b,false),q(1,b,true),q(-1,b,true),lightStone);
  box(x,h,z-.061*d,w+.081,.123,d*.496,slate);
 }
 function sophia(){
  box(0,.117,0,11.062,.234,8.398,baseStone);
  box(0,1.603,0,10.818,3.204,6.867,mortar);
  box(0,3.194,0,8.662,1.228,5.841,brick);
  box(0,3.971,0,5.774,3.106,5.67,lightStone);
  box(0,3.926,0,4.788,2.984,6.942,lightStone);
  box(0,3.689,0,4.791,.143,6.968,brick);
  for(const y of [2.214,2.614,5.381])box(0,y,0,5.876,.167,5.727,brick);
  for(let s of [-1,1]){
   // Apsis ve karşısındaki tonoz, iki büyük yarım kubbe boyunca sıraya girer.
   at(s*2.796,0,0,s*pi/2,()=>{
    cyl(0,2.679,0,2.144,3.968,stone,20);
    for(let j=-3;j<=3;j++)at(0,0,0,tau*(j+.001)/16,()=>archWindow(0,3.864,2.139,.373,.676,brick,false,true));
    cyl(0,4.619,0,2.212,.129,brick,20);
    canopy(0,4.754,0,2.215,1.348,false,true,24);
    cyl(0,1.681,2.119,1.452,3.367,stone,16);
    for(let j=-2;j<=2;j++)at(0,0,2.119,tau*(j+.001)/12,()=>archWindow(0,.923,1.458,.437,1.805,brick,true,true));
    for(let y of [.497,2.88,3.301])cyl(0,y,2.119,1.502,.146,brick,16);
    cyl(0,3.629,2.119,1.601,.616,tile,16,.137);
   });
   at(0,0,0,s>0?0:pi,()=>{
    for(const j of [-1,1]){
     const x=2.751*j;
     buttress(x,3.023,.733,5.818,2.274);
     buttress(x,4.129,.872,3.539,1.257);
     box(j*4.103,1.539,3.385,1.978,3.085,.991,stone);
     box(j*3.618,3.486,2.827,1.324,1.122,.956,mortar);
     lean(j*4.103,3.036,3.588,2.269,1.316,.516);
     lean(j*3.623,4.037,2.947,1.581,1.151,.299);
     for(let i=0;i<2;i++)archWindow(j*(3.603+i*.913),.713,3.886,.534,1.394,brick,true,true);
     archWindow(j*3.619,3.248,3.33,.577,.722,brick);
     buttress(4.976*j,3.641,.512,2.567,1.17);
    }
    arch(0,2.842,3.513,4.611,2.301,.326,.41,brick,false,false,20);
    arch(0,2.827,3.59,4.512,2.213,.117,.3,lightStone,false,false,20);
    for(let i=-3;i<=3;i++)archWindow(i*.56,2.797,3.485,.374,.816,brick,false,true);
    for(let i=-2;i<=2;i++)archWindow(i*.595,3.831,3.486,.446,i===0?1.156:.883,brick,false,true);
    for(let i=-2;i<=2;i++)archWindow(i*.841,.539,3.441,.594,1.372,brick,true,true);
    arcade(0,.221,4.113,4.636,1.77,5,false);
    lean(0,2.016,3.755,5.043,1.498,.544);
    for(let i of [-1,1])buttress(i*1.383,4.125,.384,1.741,1.008);
   });
  }
  drum(0,5.519,0,2.804,.964,28,brick,lightStone,true);
  dome(0,6.287,0,2.913,1.739,false);
  cross(0,8.27,0,.513);
 }
 function galata(){
  const radius=y=>2.121-y*.034;
  for(let j=0;j<4;j++){
   const y=j*1.9;
   cyl(0,y+.95,0,radius(y),1.9,mortar,24,radius(y+1.9));
   for(let i=0;i<8;i++)if(j||i>0)at(0,0,0,(i+j%2*.5)*pi/4,()=>{
    archWindow(0,y+.69,radius(y+.668)+.006,.306,.794,baseStone,true);
   });
  }
  cyl(0,.144,0,2.18,.289,baseStone,24);
  door(0,.058,2.044,.967,1.424);
  arch(0,1.216,2.226,1.083,.526,.202,.201,lightStone,false,false,12);
  for(const s of [-1,1])box(s*.657,.629,2.226,.221,1.264,.22,lightStone);
  for(let i=0;i<20;i++)at(0,0,0,tau*i/20,()=>{
   beam([0,7.177,1.77],[0,7.957,2.166],.235,baseStone);
   box(0,7.858,2.075,.225,.319,.254,stone);
  });
  cyl(0,7.757,0,1.854,.51,stone,20,2.028);
  cyl(0,8.015,0,2.311,.185,lightStone,20);
  cyl(0,8.828,0,1.689,1.532,boards,16);
  for(let i=0;i<16;i++)at(0,0,0,tau*i/16,()=>{
   const side=2.119*Math.tan(pi/16);
   box(-side,8.847,2.119,.092,1.481,.101,timber);
   for(const y of [8.167,8.667,9.434])box(0,y,2.119,2*side+.085,.09,.124,oak);
   for(const s of [-1,1])beam([s*side,8.171,2.118],[-s*side,8.678,2.118],.062,boards);
   archWindow(0,8.237,1.669,.487,1.123,timber);
   arch(0,9.017,2.117,side*2-.036,.339,.077,.111,oak,false,false,6);
  });
  coneRoof(0,9.471,0,2.429,3.102,24);
  cyl(0,13.019,0,.043,.821,oak,7);
  sphere(0,13.429,0,.079,.093,.079,brass,6,4);
  const pts=[[0,13.367,0],[1.164,13.266,.022],[.876,13.135,.048],[1.131,12.913,.055],[0,12.949,0]];
  face(...pts.slice(0,4),scarlet);face(pts[0],pts[3],pts[4],null,scarlet);
 }
 function green(){
  function inlay(a,b,mat){
   // Duvara oturan çini şeritlerinin yalnızca görünen ön yüzü yeterli.
   const dx=b[0]-a[0],dy=b[1]-a[1],t=.0085/Math.hypot(dx,dy);
   const pt=(v,s)=>[v[0]-s*dy*t,v[1]+s*dx*t,v[2]];
   face(pt(a,1),pt(a,-1),pt(b,-1),pt(b,1),mat);
  }
  box(0,.105,1.079,9.805,.21,4.722,baseStone);
  box(0,1.648,1.038,9.501,3.289,4.718,lightStone);
  box(0,2.298,-2.006,3.862,4.591,3.658,lightStone);
  at(0,0,-3.842,pi,()=>{
   for(let j=-1;j<=1;j++){
    archWindow(j*1.181,.771,0,.581,1.376,lightStone,true,true);
    archWindow(j*1.181,2.989,0,.467,.832,lightStone,true,true);
   }
   box(0,2.544,0,3.867,.177,.148,mortar);
  });
  box(0,2.111,1.046,3.997,4.223,3.649,lightStone);
  for(let [y,z] of [[4.618,-2.019],[4.229,1.272]]){
   box(0,y,z,4.014,.163,3.821,slate);
   dome(0,y,z,1.827,1.345);
  }
  for(let s of [-1,1]){
   minaret(4.189*s,-1.496,8.719,1);
   for(let x of [2.627,3.976]){
    archWindow(x*s,.857,3.407,.727,1.564,lightStone,true,true);
    arch(x*s,1.968,3.482,.948,.718,.092,.116,lightStone,false,true,10);
    box(x*s,2.889,3.461,.951,.202,.061,teal);
    for(const off of [-.283,0,.283])box(x*s+off,2.885,3.497,.054,.057,.018,brass);
   }
   box(3.375*s,3.359,1.106,2.854,.187,4.758,slate);
   for(let z of [-.066,2.123]){
    dome(3.326*s,3.444,z,1.011,.686);
    at(4.758*s,0,z,s*pi/2,()=>archWindow(0,1.12,0,.755,1.285,lightStone,true,true));
   }
  }
  const z=3.654;
  box(0,2.303,z-.331,3.392,4.606,.418,pale);
  for(let s of [-1,1]){
   box(s*1.361,2.282,z,.696,4.563,.584,lightStone);
   box(s*1.324,2.237,z+.311,.159,4.095,.031,teal);
   for(let j=0;j<14;j++){
    const y=.414+j*.28;
    for(const a of [-1,1])inlay([s*1.324-.066,y+.063*a,z+.332],[s*1.324+.066,y-.063*a,z+.332],cream);
   }
  }
  door(0,.178,3.471,1.164,1.898,false,true);
  arch(0,1.632,3.687,1.229,.624,.126,.114,pale,false,true);
  arch(0,2.156,z+.194,2.149,1.387,.217,.413,pale,false,true);
  // Mukarnas sıraları, yukarı doğru daralan bir taçkapı nişinin içinde.
  for(let j=0;j<4;j++)for(let i=-3+j;i<=3-j;i++){
   const x=i*.253,y=2.467+j*.263,w=.147;
   cyl(x,y,z+.109-j*.022,w*.157,.354,mortar,6,w);
   cyl(x,y+.184,z+.109-j*.022,w,.045,lightStone,6);
  }
  box(0,3.958,z+.13,2.194,.379,.308,teal);
  for(let x of [-.842,-.423,0,.423,.842]){
   const q=i=>[x+.154*sin(pi*i/4),3.961+.146*cos(pi*i/4),z+.293];
   for(let i=0;i<8;i++)inlay(q(i),q(i+2),x===0?brass:cream);
  }
  box(0,4.371,z,3.44,.415,.602,pale);box(0,4.611,z,3.691,.12,.688,slate);
  box(0,.099,3.777,2.19,.198,.637,lightStone);
 }
 function oriel(x,y,z,w,h){
  box(x,y+h/2,z,w,h,.681,timber);
  box(x,y+h/2,z+.344,w-.181,h-.247,.033,black);
  for(let v of [0,h])box(x,y+v,z,w+.172,.137,.858,oak);
  for(let j=-1;j<=1;j++){
   const u=x+j*w*.362;
   beam([u,y-.644,z-.221],[u,y,z+.266],.125,timber);
  }
  for(let j=0;j<=4;j++)box(x+w*(j*.239-.478),y+h/2,z+.392,.057,h,.072,boards);
  for(let j=1;j<4;j++)box(x,y+h*j/4,z+.38,w,.064,.072,boards);
  // İki çapraz kafes yüzeyi, taş cepheden öne çıkan maşrabiyenin gölgesini verir.
  const point=(a,b)=>[x+(a/12-.5)*(w-.097),y+.073+(h-.146)*b/12,z+.383];
  for(let i=0;i<12;i++)for(let j=0;j<12;j++){
   const a=(i+j)%2,b=1-a;
   const A=point(i,j+a),B=point(i+1,j+b);
   face([A[0]-.017,A[1],A[2]],[A[0]+.017,A[1],A[2]],[B[0]+.017,B[1],B[2]],[B[0]-.017,B[1],B[2]],0xcb8c49);
  }
  lean(x,y+h+.189,z,w+.257,.946,.274,tile);
 }
 function cairo(){
  const sand={...stone,base:0xd6a976,tint:0xf5d8b6};
  box(0,.094,0,6.421,.188,5.396,baseStone);
  box(-2.001,3.633,-.241,2.085,7.267,4.977,sand);
  box(2.179,2.891,-.322,1.537,5.783,5.117,sand);
  box(.102,3.167,-2.057,5.952,6.334,1.481,sand);
  at(.111,0,-2.895,pi,()=>{for(let j=-2;j<=2;j++)for(let y of [1.444,3.886])archWindow(j*1.097,y,0,.494,1.391,mortar,true,true)});
  box(.323,1.758,1.926,2.236,3.514,.712,sand);
  box(2.184,2.621,1.577,1.963,5.242,1.31,sand);
  for(const [x,y,z,w,d] of [[-2,7.267,-.243,2.12,5.051],[2.174,5.791,-.321,1.623,5.151],[.211,6.342,-2.073,5.971,1.561]]){
   box(x,y,z,w+.149,.141,d+.161,lightStone);
   for(let s of [-1,1]){
    box(x+s*w*.478,y+.206,z,.124,.362,d,sand);
    box(x,y+.214,z+s*d*.482,w,.375,.127,sand);
   }
  }
  at(3.02,0,-.286,pi/2,()=>{
   oriel(.08,3.436,0,1.865,1.773);
   for(let x of [-1.731,-.683,.651,1.812])archWindow(x,.771,0,.488,1.286,brick,true,true);
  });
  at(-3.041,0,-.279,-pi/2,()=>{
   for(let x of [-1.474,0,1.38])for(let y of [.917,3.657])archWindow(x,y,0,.483,1.314,brick,true,true);
  });
  oriel(-2.031,4.426,2.44,1.758,1.952);
  oriel(2.175,3.076,2.443,1.384,1.355);
  for(let x of [-2.458,-1.577,1.812,2.569])archWindow(x,.746,2.259,.394,1.09,mortar,true,true);
  for(let x of [-2.47,-1.548])archWindow(x,2.594,2.258,.432,1.153,mortar,true,true);
  box(.111,1.956,2.337,2.066,3.912,.264,pale);
  door(.109,.178,2.527,1.177,1.911,false,true);
  arch(.109,1.983,2.679,1.501,1.166,.224,.232,lightStone,true,true);
  for(let s of [-1,1])for(let j=0;j<10;j++)box(.109+s*.876,.096+j*.199,2.679,.264,.204,.228,j%2?stone:brick);
  box(.111,3.855,2.428,2.154,.232,.493,stone);
  for(let i=-3;i<=3;i++)box(.111+.297*i,4.016,2.427,.168,.184,.186,lightStone);
  box(0,3.471,-1.189,2.715,.164,.873,baseStone);
  for(let q of [.19,3.49])arcade(.207,q,-.913,2.191,2.311,2);
  const x=-1.798,z=-1.403;
  box(x,7.859,z,1.03,1.194,1.117,sand);
  for(let j=0;j<4;j++)at(x,7.503,z,j*pi/2,()=>{
   for(let i of [-1,0,1])archWindow(i*.272,.036,.566,.148,.766,lightStone);
  });
  box(x,8.518,z,1.272,.155,1.358,stone);
  cyl(.214,.391,.471,.599,.431,lightStone,8);
  cyl(.214,.62,.471,.472,.048,0x548a86,8);
  cyl(.214,.756,.471,.063,.348,brass,7);
  const palmX=.325,palmZ=-.158;
  cyl(palmX,3.188,palmZ,.136,6.226,oak,8,.077);
  for(let i=0;i<12;i++){
   const a=tau*i/12;
   const pt=(j,t)=>[palmX+(1.114*j/4)*sin(a)+t*.173*cos(a)*sin(j*pi/4),6.238+.469*sin(j*pi/4)-j*(i%2?.094:-.073),palmZ+(1.114*j/4)*cos(a)-t*.173*sin(a)*sin(j*pi/4)];
   for(let j=0;j<4;j++){
    const c=i%2?0x7d883b:0x516f33;
    if(!j)face(pt(0,0),pt(1,-1),pt(1,1),null,c);
    else if(j===3)face(pt(3,1),pt(3,-1),pt(4,0),null,c);
    else face(pt(j,1),pt(j,-1),pt(j+1,-1),pt(j+1,1),c);
   }
  }
 }
 function suleymaniye(){
  const center=-2.725;
  box(0,.122,-.065,12.514,.244,11.636,baseStone);
  box(0,1.428,center,10.901,2.394,5.854,stone);
  at(0,0,-5.665,pi,()=>{
   for(let j=-4;j<=4;j++)archWindow(j*1.115,.709,0,.601,1.392,lightStone,true,true);
   for(let j of [-3,-1,1,3])box(j*1.113,1.447,.069,.124,2.414,.171,lightStone);
  });
  box(0,2.636,center,11.16,.178,6.077,slate);
  box(0,3.876,center,5.298,2.885,3.029,lightStone);
  cyl(0,5.176,center,2.561,.29,baseStone,24);
  drum(0,5.218,center,2.469,.872,20,stone,lightStone);
  dome(0,5.871,center,2.597,1.963);
  for(let s of [-1,1]){
   const x=s*3.816;
   box(x,3.022,center,2.21,.952,5.172,stone);
   for(let j=-1;j<=1;j++)canopy(x,3.559,center+j*1.724,.868,.708,true,false,12);
   for(let j=-2;j<=2;j++)canopy(s*5.042,2.778,center+j*1.087,.538,.402,true,false,10);
   for(let z of [-4.827,-.863]){
    const xx=s*2.725;
    box(xx,4.114,z,.729,3.016,.728,lightStone);
    cyl(xx,5.737,z,.43,.382,stone,10);
    canopy(xx,5.928,z,.461,.359);
   }
   at(0,0,center+s*1.494,s===1?0:pi,()=>{
    // Yarım kubbe kademeleri ana kubbenin yükünü dış duvarlara iletir.
    cyl(0,3.627,0,1.697,2.194,stone,16);
    for(let i=-3;i<=3;i++)at(0,0,0,(i+.502)*pi/8,()=>archWindow(0,3.976,1.675,.267,.498,lightStone));
    canopy(0,4.728,0,1.763,1.123,false,true,20);
    for(let x of [-2.241,2.241])canopy(x,3.532,1.046,.657,.552);
   });
   at(s*5.461,0,center,s*pi/2,()=>{
    for(let i=-2;i<=2;i++)archWindow(i*1.041,.693,.013,.563,1.489,lightStone,true,true);
   });
   at(s*2.647,0,center,s*pi/2,()=>{
    for(let j=-2;j<=2;j++)archWindow(j*.581,3.827,.014,.347,.966,mortar);
   });
   for(let j=1;j<=3;j++)archWindow(s*(.249+j*1.389),.784,.248,.561,1.248,lightStone,true,true);
   minaret(s*5.754,-.009,10.62,3);
   minaret(s*5.754,5.157,8.397,2);
  }
  door(0,.246,.209,1.12,1.648,false,true);
  arch(0,1.636,.412,1.496,.87,.154,.194,lightStone,false,true);
  box(0,2.644,.258,2.009,.193,.528,lightStone);
  canopy(0,2.801,.254,.846,.513);
  // İnce sütunlu avlu. Revaklarda tekrar eden küçük kubbeler daha az dilimli.
  function corridor(width,n,front){
   const span=width/n;
   for(let i=0;i<=n;i++){
    const x=-width/2+i*span;
    cyl(x,1.043,0,.071,1.596,lightStone,7,.059,false);
    for(let y of [.314,1.796])box(x,y,0,.187,.128,.183,lightStone);
    if(!i)continue;
    const u=x-span/2;
    for(let j=0;j<6;j++){
     const pt=(j,v)=>{
      const a=pi*j/6;
      return [u-(span/2-.041)*cos(a),v?2.216:1.844+.34*sin(a),.059];
     };
     panel(pt(j,false),pt(j+1,false),pt(j+1,true),pt(j,true),stone);
    }
    if(!front||Math.abs(u)>span*.45)canopy(u,2.34,.385,Math.min(.565,span*.473),.39,false,false,8);
   }
   box(0,2.219,.383,width+.134,.157,1.23,baseStone);
  }
  for(let s of [-1,1]){
   const x=5.148*s;
   box(x,1.207,2.868,.287,1.976,5.413,lightStone);
   at(s*4.422,0,2.841,s*pi/2,()=>corridor(5.068,5,false));
   for(let i=0;i<4;i++)at(x,0,.895+i*1.238,s*pi/2,()=>archWindow(0,.624,.154,.333,1.013,mortar,false,true));
   box(s*2.988,1.227,5.412,4.276,1.959,.371,stone);
   for(let i=0;i<4;i++)archWindow((1.406+i*1.073)*s,.568,5.61,.46,1.103,lightStone,true,true);
   box(s*.834,1.39,5.554,.272,2.314,.614,pale);
  }
  at(0,0,4.913,0,()=>corridor(10.286,9,true));
  passage(0,5.547,1.433,.601,1.474,.778,lightStone,false);
  box(0,2.529,5.537,2.047,.259,.743,lightStone);
  box(0,2.707,5.537,2.165,.117,.814,slate);
  box(0,.113,5.762,2.14,.226,.484,stone);
  cyl(0,.423,2.728,.796,.37,lightStone,8);
  cyl(0,.609,2.728,.663,.027,0x507779,8);
  for(let i=0;i<8;i++)cyl(.63*sin(i*pi/4),1.074,2.728+.63*cos(i*pi/4),.042,1.072,lightStone,6);
  canopy(0,1.663,2.728,.839,.479);
 }
 function vienna(){
  const apricot={...plaster,base:0xe9ba83,tint:0xffdaba},rose={...plaster,base:0xce8165,tint:0xe18c78};
  const shutter={...boards,base:0x455139,tint:0x779875};
  const pane=(x,y,z,shutters=false)=>{
   box(x,y,z,.573,.853,.087,lightStone);
   box(x,y,z+.061,.471,.77,.062,black);
   box(x,y,z+.107,.049,.799,.045,0xba9265);
   box(x,y+.132,z+.103,.49,.047,.042,0xba9265);
   box(x,y-.429,z+.071,.651,.092,.175,lightStone);
   if(shutters)for(let s of [-1,1]){
    box(x+s*.42,y,z+.051,.224,.841,.069,shutter);
    for(let j of [-1,1])box(x+s*.42,y+j*.293,z+.104,.211,.037,.037,iron);
   }
  };
  for(const s of [-1,1]){
   const x=s*1.624,y=s===-1?5.971:5.664,h=s===-1?2.732:2.723,body=s===-1?apricot:rose;
   box(x,y/2,0,3.241,y,4.721,body);
   box(x,.149,0,3.256,.297,4.781,baseStone);
   for(let j=1;j<=3;j++)box(x,y*j/3,0,3.275,.11,4.813,lightStone);
   at(x,y,.007,pi/2,()=>roof(0,0,0,5.031,3.275,h));
   if(s<0){
    for(let j=-5;j<=5;j++){
     const hh=(6-Math.abs(j))*h/6+.38;
     box(x+j*.293,y+hh/2,2.503,.291,hh,.215,body);
     box(x+j*.293,y+hh,2.503,.326,.067,.302,baseStone);
    }
    for(let j of [-1,1])pane(x+j*.436,y+.641,2.619);
    archWindow(x,y+1.511,2.619,.283,.72,lightStone,true);
   }else{
    face([x-1.637,y,2.491],[x+1.637,y,2.491],[x,y+h,2.491],null,body);
    for(let j of [-1,1])beam([x+j*1.604,y,2.508],[x,y+h,2.508],.094,lightStone);
    pane(x,y+.794,2.523);
    archWindow(x,y+1.581,2.517,.187,.546,lightStone);
   }
   const doorX=x-s*.661;
   door(doorX,.067,2.385,.864,1.532,false,false);
   arch(doorX,1.233,2.583,1.026,.514,.177,.151,lightStone);
   for(let j of [-1,1])box(doorX+j*.598,.636,2.572,.161,1.275,.153,lightStone);
   pane(x+s*.664,1.101,2.376);
   for(let q of [1,2])for(let j of [-1,1])pane(x+j*.659,y*(q+.472)/3,2.369,s<0||q===1);
   at(s*3.244,0,0,s*pi/2,()=>{
    for(let q of [0,1,2])for(let j of [-1,0,1])pane(j*1.411,y*(q+.478)/3,0);
   });
   at(x,0,-2.373,pi,()=>{for(let j of [-.594,.594])for(let q of [0,1,2])pane(j,y*(q+.467)/3,0)});
   for(let i=0;i<12;i++)box(s*3.136,.237+i*.478,2.368,.237,.423,.119,lightStone);
   p.chimney(x+s*.577,6.617,-1.217,.416,2.216);
  }
 }
 return {'bursa-citadel':bursa,'iznik-gate':iznik,'izmit-castle':izmit,'edirne-bridge':edirne,'rumeli-fort':rumeli,'theodosian-gate':theodosius,
  'hagia-sophia':sophia,galata,'green-imaret':green,'cairo-house':cairo,suleymaniye,'vienna-house':vienna};
}
