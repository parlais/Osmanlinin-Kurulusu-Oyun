import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,scarlet,teal,brick,iron,black} from '../geometri.mjs';
const PI=Math.PI,tau=2*PI;
 const {sin,cos}=Math;
export function N01(k,p,h,e){
 const {at,box,face,panel,beam,rod,cyl,sphere,ring,pick}=k;
 const {roof,door,arch,barrel,pot,crate,table,awning}=p;
 const {archWindow,crenels,wall,steps,panes,both,gallery}=h;
 const {sand,band,fascia,gate,drawbridge,taper}=e;

 function innerWall(high){
  const h=high?6.973:7.674,w=high?4.771:5.283,d=high?4.038:4.235;
  gate(0,0,2.612,d,2.343,1.273,w,h);
  fascia(0,0,w,d,3.977);
  both(0,0,w,d,(span,s,side)=>{
   for(const x of [-1.141,0,1.141]){
    archWindow(x,4.413,0,.218,.875,sand,true);
    if(!high)archWindow(x,5.868,0,.382,.953,lightStone,true)
   }
   if(side)for(const x of [-1.122,1.122])archWindow(x,1.375,0,.208,.826,sand,true);
   for(let i=0;i<6;i++)box((i-2.5)*span/6,h-.928,.084,.271,.501,.238,baseStone)
  });
  fascia(0,0,w,d,h-.582);
  crenels(0,0,h,w+.183,d+.182,6,5,.568,true);
  box(0,h+.061,0,w-.795,.449,d-.795,boards);
  roof(0,h+.292,0,w-.141,d-.141,high?2.196:1.584,.069);
  if(!high){
   const z=d*.5+.126;
   for(let i=-5;i<=5;i++)box(.212*i,2.987,z,.098,1.467,.091,oak);
   for(let j=0;j<3;j++)box(0,2.422+j*.488,z-.044,2.585,.102,.083,timber);
   for(let s of [-1,1]){
    box(s*1.542,1.188,z-.119,.161,2.317,.266,lightStone);
    for(let i=0;i<8;i++)box(s*1.509,.197+i*.283,z+.017,.292,.204,.054,i%2?stone:sand)
   }
  }
 }
 function upperGate(){
  const x=-.648;
  at(x,.105,-3.733,0,()=>innerWall(true));
  for(let s of [-1,1]){
   wall(x+s*2.331,-3.733,s*6.261,-3.163,4.465,.97,5,4.441,false);
   wall(.547+s*2.143,1.575,s*6.212,2.276,3.532,.736,5,3.329,false);
  }
  box(0,.056,-1.771,11.834,.112,7.036,baseStone);
  gate(.547,1.575,2.418,1.378,1.796,1.135,4.402,3.716,true);
  crenels(.547,1.575,3.731,4.38,1.316,5,2,.536);
  drawbridge(.547,2.311,2.345,5.244,.119);
  box(-3.794,1.384,.128,2.472,2.653,2.526,plaster);
  at(-3.794,0,.128,PI/2,()=>door(0,.084,1.281,1.177,2.191,true));
  roof(-3.794,2.737,.128,2.928,2.951,1.107,.098);
  for(let j=0;j<3;j++)crate(3.896,.115,-1.912+j*.827,.73)
 }
 function eastGate(){
  innerWall(false);
  for(let s of [-1,1]){
   wall(s*2.612,-.748,s*6.252,-.676,4.998,1.176,5,4.29,false);
   taper(s*2.212,2.106,.675,.726,4.983,.453);
   taper(s*5.682,-.129,.609,.961,3.958,.342);
  }
  drawbridge(0,2.153,2.548,1.869,.141,false)
 }
 function palace(){
  box(-.972,.13,-1.101,10.266,.262,5.261,baseStone);
  box(-.972,1.405,-1.589,10.112,2.761,4.173,stone);
  gallery(-.972,.189,1.268,9.622,2.747,5,false,false);
  box(-.972,4.274,-1.121,10.112,2.925,5.109,sand);
  for(const y of [2.913,5.473,5.704])band(-.972,-1.121,10.109,5.109,y,y<5?baseStone:lightStone);
  both(-.972,-1.121,10.112,5.109,(len,s,side)=>{
   for(let j=0;j<(side?2:5);j++){
    const x=side?(j-.5)*2.187:(j-2)*1.883;
    for(const f of [-1,1])archWindow(x+f*.299,3.571,.007,.446,1.35,lightStone,true);
    arch(x,4.733,.071,1.049,.554,.11,.095,brick,true,false,10);
    box(x,3.55,.081,1.34,.166,.195,lightStone);
    if((side&&x<0&&s>0)||(side&&s<0&&x>0)||(!side&&s<0))archWindow(x,.811,.009,.441,1.271,baseStone)
   }
  });
  roof(-.972,5.778,-1.121,10.888,5.673,2.27,.312);
  box(4.858,2.311,-1.543,2.629,4.642,4.161,stone);
  roof(4.858,4.695,-1.543,3.006,4.555,1.562,.08);
  panes(4.814,2.674,.542,2,.944,.514,1.474,brick,true);
  door(2.919,3.028,1.502,1.176,2.141,true);
  box(2.978,1.522,2.416,1.829,3.042,1.908,stone);
  at(2.1,0,2.538,-PI/2,()=>{
   steps(0,0,0,1.567,2.988,16,.309);
   for(let s of [-1,1])beam([s*.821,3.404,0],[s*.821,.397,4.891],.236,lightStone,.439)
  });
  for(let i=0;i<3;i++)box(2.144+i*.737,3.469,3.362,.166,.844,.186,boards);
  box(2.856,3.906,3.352,1.748,.109,.143,timber)
 }
 function octagonalTower(separate=true){
  // Popović, 4,90 m iç çap ve yaklaşık 2,25 m kalınlık. Tek kat
  // kesitinde 2,35 birim dış yarıçap ve 1,225 birim iç yarıçap.
  const r=2.35,inner=1.225,b=PI/8,W=2*r*Math.tan(b),H=8.954;
  if(separate)for(const s of [-1,1])wall(2.27*s,-.291,4.94*s,-1.532,4.828,.811,4,4.421,false);
  at(0,0,0,b,()=>{
   const cap=(y,h,a,c,mat)=>cyl(0,y,0,a/cos(b),h,mat,8,c/cos(b));
   cap(.262,.524,r+.116,r,baseStone);
   for(let j=0;j<=5;j++){
    const floor=.521+j*1.686;
    cap(floor,.112,r+.029,r+.029,j===5?sand:brick)
   }
   cap(H+.127,.318,r,r+.156,sand);
   cap(H+.351,.171,r+.156,r+.156,lightStone);
   cap(H+.569,.367,r-.121,r-.121,oak);
   cap(H+1.904,2.474,r+.052,.031,tile);
   for(let i=0;i<8;i++)rod([sin(i*PI/4)*(r+.055)/cos(b),H+.682,cos(i*PI/4)*(r+.055)/cos(b)],[0,H+3.164,0],.049,brick,5,.032);
   cyl(0,H+3.203,0,.071,.418,iron,8)
  });
  for(let i=-3;i<=4;i++)at(0,0,0,i*PI/4,()=>{
   // Sekiz duvarın her birini iç ve dış yüzlere böl, mazgalları del.
   const point=(u,y,a)=>[u*a/r,y,a];
   function solid(x0,x1,y0,y1){
    for(const a of [r,inner]){
     const sign=a===r?1:-1;
     panel(point(x0*sign,y0,a),point(x1*sign,y0,a),point(x1*sign,y1,a),point(x0*sign,y1,a),a===r?stone:baseStone)
    }
   }
   if(i < -1||i>1)solid(-W/2,W/2,.476,H);
   else for(let j=0;j<5;j++){
    const y=.521+j*1.686,lo=y+.617,hi=y+1.041;
    // Duvarı delen üç mazgalın diplerinde ahşap döşeme gölgesi.
    box(0,(lo+hi)*.5,inner-.124,1.016,.693,.064,0x221b15);
    solid(-W/2,W/2,y,lo);solid(-W/2,W/2,hi,y+1.687);
    for(const s of [-1,1]){
     solid((s===-1?-W/2:.409),(s===-1?-.409:W/2),lo,hi);
     const a=.409*s;
     panel(point(a,lo,r),point(a,hi,r),point(a,hi,inner),point(a,lo,inner),baseStone);
     const y1=s===1?hi:lo;
     panel(point(-.409,y1,r),point(.409,y1,r),point(.409,y1,inner),point(-.409,y1,inner),baseStone)
    }
   }
   for(let j of [-1,1])box(.501*j,H+.769,r+.041,.536,.721,.401,stone)
  })
 }
 function customs(){
  box(0,1.711,-1.958,10.337,3.414,4.006,sand);
  band(0,-1.958,10.337,4.006,.519,baseStone,.343);
  roof(0,3.418,-1.958,11.005,4.604,1.972);
  both(0,-1.958,10.337,4.006,(len,s,side)=>{
   if(!side&&s===1)for(let i=-1;i<=1;i++)door(i*3.374,0,.008,1.656,2.521,true,true);
   else panes(0,1.459,0,side?2:6,1.507,.603,1.128,brick,true);
   for(let f of [-1,1])box(f*(len/2-.119),1.691,0,.198,3.371,.183,boards)
  });
  for(let i=-1;i<=1;i++)at(i*3.479,0,1.977,i*.128,()=>{
   awning(0,2.251,0,3.267,2.454,i===0?scarlet:teal);
   for(const s of [-1,1])for(let f of [-1,1]){
    const h=f>0?2.247:2.914;
    box(s*1.503,h/2,1.154*f,.094,h,.118,boards)
   }
   table(0,0,.747,2.82,1.021);
   for(let j=0;j<10;j++){
    const x=(j-4.5)*.264;
    sphere(x,.895,.733,.115,.097,.372,j%2?0x77918f:0xb7c6c4,6,3);
    face([x,.912,.986],[x-.129,.923,1.246],[x+.129,.923,1.247],null,0x526973);
    sphere(x,.961,.494,.03,.03,.03,black,5,3)
   }
  });
  for(let j=0;j<4;j++)barrel(-4.951+j*.789,0,3.993,.933);
  for(let j=0;j<3;j++)pot(2.001+j*1.066,0,4.064,1.183,j%2?0x6c7c74:0x59738b);
  crate(-.391,0,4.079,.852)
 }
 function harbour(){
  box(0,.572,-3.667,11.894,1.146,4.399,stone);
  box(0,1.13,-3.667,12,.153,4.487,sand);
  for(let side of [-1,1]){
   const x=side*4.017;
   for(let j=0;j<27;j++)box(x,1.088,-1.311+j*.265,1.739,.143,.256,pick([boards,oak]));
   for(let f of [-1,1]){
    box(x+f*.574,.954,2.094,.166,.183,7.114,timber);
    for(let j=0;j<=4;j++){
     const cx=x+f*.809,z=-1.168+j*1.682;
     cyl(cx,.742,z,.121,1.476,boards,9);
     cyl(cx,1.317,z,.137,.107,iron,9)
    }
   }
   at(side*1.748,0,2.157,side*.052,()=>{
    const point=(i,s,u)=>{
     const r=sin(i*PI/10);
     return [s*(.031+(.456+.337*u)*r),.223+.672*u+.424*(1-r),.695*(i-5)]
    };
    for(let i=0;i<10;i++){
     for(let f of [-1,1]){
      panel(point(i,f,0),point(i+1,f,0),point(i+1,f,1),point(i,f,1),oak);
      beam(point(i,f,1),point(i+1,f,1),.073,boards);
     }
     panel(point(i,1,0),point(i,-1,0),point(i+1,-1,0),point(i+1,1,0),timber);
     if(i>1&&i<9&&!(i%2)){
      beam(point(i,1,.819),point(i,-1,.819),.119,boards,.26);
      const f=i%4===0?1:-1;
      rod([f*.051,.946,(i-5)*.695],[f*1.371,.722,(i-5)*.695+.908],.044,boards,6,.071)
     }
    }
   })
  }
  box(-3.839,2.592,-4.474,2.735,2.767,2.15,plaster);
  door(-3.861,1.211,-3.372,1.157,2.026,true);
  roof(-3.839,4.026,-4.474,3.183,2.635,1.314,.249);
  for(let i=-1;i<=1;i++)barrel(-.196+i*.887,1.212,-4.711);
  at(2.329,1.215,-2.227,0,()=>{
   for(let f of [-1,1]){
    box(f*.691,.778,0,.281,1.556,.214,timber);
    beam([f*.691,.015,-1],[f*.691,1.421,0],.182,oak)
   }
   rod([-.94,1.241,0],[1.245,1.241,0],.373,boards,12);
   for(let i=-3;i<=3;i++)ring(i*.137,1.241,0,.391,.071,0xab834d,12,4,'yz');
   ring(1.219,1.241,0,.996,.109,oak,15,4,'yz');
   for(let j=0;j<6;j++)beam([1.219,1.241,0],[1.219,1.241+cos(j*PI/3),sin(j*PI/3)],.089,boards)
  })
 }
 return [upperGate,eastGate,palace,octagonalTower,customs,harbour]
}
