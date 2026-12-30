// L03. 1541'deki Budin. Ana kapılar +Z, batı cephesinden bakılan kiliselerde güney +X.
import {stone,baseStone,boards,oak,timber,brick,iron,slate,brass,black} from '../geometri.mjs';
const {PI:pi,sin,cos,hypot,ceil,floor}=Math,tau=pi*2;
export function buda(k,p,h,e,s){
 const {at,box,face,panel,beam,rod,cyl,sphere,rnd}=k;
 const {arch,door,lean,roof}=p;
 const {archWindow,crenels,both}=h;
 const {honey,gray,pale,russet,chalk,edge,rose,pointed,gable,apse,pier,gateCarving,portal,arcade,facetRoof}=s;
 const limestone={...stone,tint:0xf5e5dc,base:0xdbc4a4,size:2.512};
 function drip(x,z,w,d,H,bands=[]){
  box(x,.249,z,w+.236,.496,d+.241,baseStone);
  for(let y of bands)box(x,y,z,w+.131,.162,d+.136,honey);
  box(x,H-.082,z,w+.149,.178,d+.15,pale);
 }
 function lantern(x,y,z,r,h,n=8){
  // Açık çan pencerelerinin gerisinde ahşap askı ve tunç çan.
  const w=2*r*sin(pi/n),d=r*cos(pi/n);
  for(let j=0;j<n;j++)at(x,y,z,(j+(n===4?0:.5))*tau/n,()=>{
   arcade(0,0,d,w,h,n===4?2:1,true,pale);
  });
  at(x,y,z,n===4?pi/4:0,()=>{for(let s of [0,h])cyl(0,s,0,r+.219,.174,baseStone,n)});
  box(x,y+h*.891,z,r*1.621,.184,.156,timber);
  cyl(x,y+h*.799,z,.082,.407,iron,8);
  cyl(x,y+h*.648,z,.371,h*.138,0x8b6446,12,.262);
  cyl(x,y+h*.479,z,.453,h*.215,0x9e7142,12,.372);
  cyl(x,y+h*.32,z,.603,h*.119,0xbb8646,12,.456);
  cyl(x,y+h*.259,z,.622,.089,0xe0ab60,12);
  sphere(x,y+h*.214,z,.127,.151,.129,iron,8,4);
 }
 function peak(x,y,z,w,rise,n=8,col=slate,tip=true){
  const R=w/(2*cos(pi/n));
  at(x,0,z,-pi/n,()=>{
   facetRoof(0,y,0,R+.207,rise,n,col);
   for(let i=0;i<n;i++){
    const a=tau*i/n,q=(u)=>[sin(a)*(R+.211)*(1-u),y+rise*u,cos(a)*(R+.211)*(1-u)];
    beam(q(0),q(.991),.052,col===slate?0x756c60:0x844227);
   }
  });
  if(tip)e.crosses(x,y+rise-.042,z,.679);
  else sphere(x,y+rise+.051,z,.086,.123,.086,brass,6,3);
 }
 function cornerPiers(x,z,w,H,n=2){
  for(let side of [-1,1])for(let j of [-1,1]){
   if(n===1&&j<0)continue;
   at(x+w*.457*side,0,z+w*.489*j,0,()=>pier(0,0,H,.358,.558,limestone));
  }
 }
 function vents(w,D,H,n){
  for(let side of [-1,1])at(side*w*.443,H+.342,0,side*pi/2,()=>{
   for(let j=0;j<n;j++){
    const a=D*((j+.5)/n-.5);
    box(a,.143,-.19,.376,.417,.457,oak);
    box(a,.173,.046,.224,.283,.077,black);
    panel([a-.271,.357,.131],[a+.271,.357,.131],[a+.271,.762,-.634],[a-.271,.762,-.634],russet);
    for(let s of [-1,1])face([a+s*.197,.328,.024],[a+s*.197,.668,-.525],[a+s*.197,.276,-.525],null,oak);
   }
  });
 }
 function hall(w,d,H,R,spans){
  box(0,H/2,0,w,H,d,limestone);
  drip(0,0,w,d,H,[1.172,H-.549]);
  gable(0,H,0,w,d,R,limestone);
  for(let t of [-1,1])at(t*w/2,0,0,t*pi/2,()=>{
   const l=d/spans;
   for(let j=0;j<=spans;j++){
    const x=l*(j-spans/2);
    pier(x,-.037,H*.984,.412,.763,limestone);
    if(j===spans)break;
    pointed(x+l*.5,H*.239,.03,l*.493,H*.587,true);
   }
  });
 }
 function arms(x,y,z,w){
  // Kırmızı zemin, beyaz kuşaklar ve çift haçla sadeleştirilen arma.
  at(x,y,z,0,()=>{
   const p=[[-.722,.823],[.722,.823],[.674,-.144],[.433,-.639],[0,-.881],[-.433,-.639],[-.674,-.144]];
   for(let j=0;j<7;j++){
    const q=(m,r,d)=>[p[m%7][0]*r,p[m%7][1]*r,d];
    face(q(j,1,.112),q(j+1,1,.112),[0,0,.112],null,0x9d3125);
    face(q(j,1.136,.149),q(j+1,1.136,.149),q(j+1,1,.149),q(j,1,.149),chalk);
    face(q(j,1.136,.149),q(j+1,1.136,.149),q(j+1,1.136,-.007),q(j,1.136,-.007),baseStone);
   }
   for(let j=0;j<4;j++){
    const y=.608-j*.354;
    face([j===3?-.468:-.661,y,.153],[-.048,y,.153],[-.048,y+.15,.153],[j===3?-.568:-.661,y+.15,.153],chalk);
   }
   box(.336,.128,.156,.089,1.023,.053,chalk);
   for(let j of [0,1])box(.336,.139+j*.287,.166,.506-j*.141,.083,.055,chalk);
   box(0,.009,.165,.061,1.702,.084,brass);
   for(let t of [-1,1]){
    const a=1.234*t;
    sphere(a,.444,.027,.192,.237,.133,pale,8,4);
    rod([a,.227,.03],[1.368*t,-.426,.019],.212,honey,7,.314);
    for(let j of [-1,1]){
     rod([a,.182,.078],[t*.776,.309+j*.327,.102],.082,pale,6);
     rod([a,-.198,.042],[(1.391+.267*j)*t,-.793,.081],.116,pale,7,.057);
    }
   }
  },w);
 }
 function matthias(){
  const w=7.213,d=12.446,F=d/2,H=7.738;
  hall(w,d,H,3.477,5);
  apse(0,-F+.121,2.996,H-.421,2.916,5,limestone);
  portal(0,.062,F+.041,1.762,3.584,true);
  if(!e.converted)arms(0,5.612,F+.081,.918);
  rose(0,8.34,F+.069,.837,8);
  e.crosses(0,H+3.496,F-.082,1.129);
  for(let t of [-1,1])pier(t*2.403,F,H+.114,.562,.772,limestone);
  // 1470 güney kulesine daha geç tarihli ajurlu taş külah eklenmez.
  at(3.739,0,4.859,0,()=>{
   const w=3.197,H=9.106;
   box(0,H/2,0,w,H,w,limestone);
   drip(0,0,w,w,H,[2.883,5.61,7.693]);
   cornerPiers(0,0,w,H*.807);
   both(0,0,w,w,(span,s,side)=>{
    if(s<0)return;
    pointed(0,1.141,.056,.607,1.483);
    pointed(0,3.219,.051,.642,1.756);
    pointed(0,6.251,.043,.856,1.941,true);
   });
   const r=1.638;
   cyl(0,10.2,0,r,2.308,limestone,8);
   for(let j=0;j<8;j++)at(0,0,0,(j+.5)*tau/8,()=>{
    pointed(0,9.482,r*cos(pi/8)+.026,.617,1.479,true);
   });
   lantern(0,11.286,0,r,2.446);
   peak(0,13.823,0,3.205,3.439);
  });
  at(-3.96,0,4.981,0,()=>{
   const w=2.744,H=8.476;
   box(0,H/2,0,w,H,w,limestone);
   drip(0,0,w,w,H,[4.213]);
   both(0,0,w,w,()=>pointed(0,5.428,.017,.574,1.888));
   lantern(0,H,0,w*.637,1.876,4);
   peak(0,H+1.921,0,w*.941,1.987,4,slate);
   cornerPiers(0,0,w,5.781,1);
  });
 }
 function magdalene(){
  const D=12.862,H=7.328,w=4.138,f=D/2;
  box(0,H/2,0,w,H,D,limestone);
  drip(0,0,w,D,H,[1.011,4.658]);
  gable(0,H,0,w,D,2.167,limestone);
  vents(w,D,H,4);
  apse(0,-f+.09,w/2,H-.241,2.144,5,limestone);
  for(let t of [-1,1]){
   const span=1.744,W=w/2+span;
   box(t*(W-span/2),2.462,0,span,4.924,D,stone);
   at(t*W,0,0,t*pi/2,()=>{
    lean(0,4.967,-span/2,D+.276,span+.381,1.068,russet);
    for(let i=0;i<6;i++){
     const x=(i-2.5)*D/6;
     pointed(x,1.181,.018,1.046,3.342,true);
     pointed(x,6.102,-span+.032,.465,.936);
    }
    for(let j=-3;j<=3;j++)pier(j*D/6,0,4.873,.359,.573);
    for(let j of [-1,1]){
     const x=D*j/2;
     face([x,4.923,0],[x,4.923,-span],[x,6.04,-span],null,limestone);
    }
   });
   pointed(t*2.972,1.204,f+.036,.978,3.061,true);
   at(t*2.972,0,-f-.049,pi,()=>pointed(0,1.204,0,.783,2.792,true));
  }
  at(0,0,f+.683,0,()=>{
   const d=3.251,h=7.814;
   box(0,h/2,0,d,h,d,limestone);
   drip(0,0,d,d,h,[.952,3.768,6.044]);
   cornerPiers(0,0,d,h*.931,1);
   both(0,0,d,d,(w,t,side)=>{
    if(side||t>0)pointed(0,4.387,.021,.546,1.172);
    if(side)pointed(0,1.663,.026,.431,1.072);
   });
   portal(0,.082,d/2+.031,1.463,2.861,true);
   const r=1.754;
   cyl(0,8.933,0,r,2.252,limestone,8);
   for(let j=0;j<8;j++)at(0,0,0,tau*(j+.5)/8,()=>{
    pointed(0,8.139,r*cos(pi/8)+.018,.467,1.467);
    box(-r*sin(pi/8),8.844,r*cos(pi/8),.133,2.164,.142,pale);
   });
   lantern(0,10.015,0,r,2.374);
   peak(0,12.528,0,r*1.864,3.192);
  });
 }
 function monastery(){
  // Batı kanadında kilise, doğuda avluyu çeviren revak ve onarılmamış çatı.
  const x=-3.916,z=-.108,d=11.972,H=7.615,w=4.99;
  at(x,0,z,0,()=>{
   hall(w,d,H,2.328,5);
   apse(0,-d/2+.111,w*.459,H-.677,2.263,5,limestone);
   portal(0,.081,d/2+.023,1.731,3.011);
   pointed(0,3.68,d/2+.036,1.843,3.191,true);
   rose(0,8.016,d/2+.028,.411,6);
   vents(w,d,H,3);
   e.crosses(0,H+2.335,d/2-.024,.871);
  });
  at(-6.684,0,4.563,0,()=>{
   const w=2.439,H=8.449;
   box(0,H/2,0,w,H,w,limestone);
   drip(0,0,w,w,H,[2.014,4.367,6.433]);
   both(0,0,w,w,()=>{
    for(let y of [2.672,5.066,6.956])pointed(0,y,.019,.376,1.065);
   });
   cornerPiers(0,0,w,4.821,1);
   lantern(0,H,0,w*.638,2.026,4);
   peak(0,H+2.117,0,w+.138,1.863,4,russet);
  });
  const c=2.728,L=8.274,W=2.183,a=4.926;
  box(c,.074,0,L+.391,.149,2*a+W,pale);
  for(let t of [-1,1])at(c,0,t*a,t<0?pi:0,()=>{
   box(0,1.61,.467,L,3.218,W-.934,limestone);
   box(0,2.881,-.411,L,.716,W-.826,pale);
   at(0,.126,-.998,pi,()=>arcade(0,0,0,L-.38,2.49,5,true,limestone));
   at(0,0,0,pi/2,()=>gable(0,3.217,0,W,L-.038,1.217,limestone));
   for(let q=-3;q<=3;q++){
    if(t===1&&q===2)continue;
    pointed(q*1.11,1.687,W/2+.039,.319,.826,false);
   }
   if(t===1)door(2.262,.059,W/2+.02,.87,1.764,true);
  });
  at(5.747,0,0,pi/2,()=>{
   const width=7.735;
   box(0,1.209,.687,width,2.414,.788,limestone);
   at(0,.125,-.997,pi,()=>arcade(0,0,0,width,2.547,4,true,limestone));
   for(let j=0;j<13;j++){
    const u=(j-6)*width/13,h=.202+rnd()*.552;
    box(u,2.414+h*.5,.719,width/13-.012,h,.716,j%3?limestone:gray);
    if(j%3===1)pointed(u,.946,1.124,.321,.964);
   }
   for(let x of [-3.329,-2.486,-1.535,-.448,1.984,3.133]){
    box(x,2.75,0,.183,.151,W+.141,timber);
    for(let t of [-1,1])beam([x,2.738,t*1.158],[x,3.927,0],.139,oak);
   }
   for(let side of [-1,1]){
    const x=side*2.931;
    at(x,0,0,pi/2,()=>gable(0,2.857,0,W,side>0?2.143:1.84,1.111,limestone,russet,.108));
   }
   for(let j=0;j<11;j++)box((rnd()-.5)*1.969,.231,rnd()-.539,.397,.163,.251,rnd()>.5?gray:timber,rnd()*.628);
  });
  at(-.327,.139,0,pi/2,()=>{
   arcade(0,0,0,7.592,2.521,4,true);
   lean(0,2.68,-.491,7.787,1.484,.789);
  });
  box(2.794,.166,-1.446,4.304,.115,.457,gray);
  box(2.717,.166,.24,.433,.128,6.839,gray);
 }
 function saturday(){
  const w=5.839,d=4.109,H=8.632;
  e.gate(0,0,3.131,d,2.558,2.276,w,H,true,limestone);
  for(let s of [-1,1]){
   h.wall(s*w/2,0,s*7.487,0,4.617,1.668,5,4.617,true);
   at(0,0,d*s/2,s>0?0:pi,()=>{
    gateCarving(0,0,.066,3.111,4.809,false);
    for(let t of [-1,1]){
     const a=t*2.411;
     pier(a,.117,3.155,.769,.929,stone);
     box(a,4.268,.064,.156,.789,.052,black);
     pointed(t*.827,5.731,.068,.551,1.461);
     for(let j=0;j<3;j++){
      const v=t*(3.746+j*1.47);
      box(v,1.83,-1.192,.163,.922,.084,black);
     }
    }
    for(const y of [5.344,7.445])box(0,y,.059,w,.184,.097,brick);
   });
   at(s*w/2,0,0,s*pi/2,()=>{
    for(let j of [-1,1])pointed(j*.833,5.47,.019,.404,1.37);
    for(const y of [5.344,7.445])box(0,y,.059,d,.184,.097,brick);
   });
   // Kapı kanatları duvar içine açılır, taş eşikten geçen yol boş kalır.
   at(s*1.477,0,1.421,-s*1.394,()=>{
    for(let j=0;j<8;j++){
     const u=(j+.5)/8,y=2.411+2.092*Math.sqrt(1-(1-u)**2)*(1-.279*(1-u));
     box(-s*u*1.44,y/2,0,.172,y,.143,j%2?oak:boards);
    }
    for(let y of [.549,1.953,2.639]){
     box(-s*.714,y,0,1.396,.123,.229,iron);
     for(let j=0;j<4;j++)box(-s*(.193+.326*j),y,.127,.047,.062,.083,brass);
    }
   });
  }
  both(0,0,w,d,L=>{
   const n=ceil(L/.632);
   for(let j=0;j<n;j++){
    const a=L*((j+.5)/n-.5);
    beam([a,H-.937,-.012],[a,H-.096,.344],.194,baseStone,.216);
   }
  });
  box(0,H+.024,0,w+.814,.427,d+.848,limestone);
  crenels(0,0,H+.367,w+.789,d+.848,8,6,.606);
  roof(0,H+.246,0,w-.273,d-.189,2.104,.158,russet);
 }
 function synagogue(){
  const w=8.249,d=12.483,H=7.177,F=d/2;
  const W=w/2;
  // Sütunlu orta eksen ve iki nef, açık kapıdan bakıldığında da okunur.
  box(0,.071,0,w,.14,d,baseStone);
  box(0,H/2,-F+.184,w,H,.37,limestone);
  box(W/2,H/2,F-.184,W,H,.37,limestone);
  e.gate(-W/2,F-.184,1.397,.372,1.789,.913,W,H,true,limestone);
  gateCarving(-W/2,.02,F+.047,1.426,2.694);
  for(let t of [-1,1]){
   box(t*(W-.177),H/2,0,.354,H,d,limestone);
   gable(t*W/2,H,0,W,d,2.956,limestone,russet,.091);
   at(t*W,0,0,t*pi/2,()=>{
    const span=d/4;
    for(let j=-2;j<=2;j++){
     pier(j*span,0,H-.172,.452,.742,limestone);
     if(j===2)continue;
     pointed((j+.5)*span,1.371,.018,1.456,4.851,true);
    }
    box(0,1.097,.015,d,.162,.164,pale);
   });
   at(0,0,t*F,t>0?0:pi,()=>{
    for(let j of [-1,1]){
     const a=j*W/2;
     pointed(a,t===1&&j===-1?3.184:1.731,.099,1.736,t===1&&j===-1?3.462:4.803,true);
     pointed(a,7.609,.023,.496,1.033);
     box(a,7.08,.087,W,.124,.159,pale);
    }
    for(let j of [-1,0,1])pier(j*W,.089,H-.034,.386,.491);
   });
  }
  at(0,.149,0,pi/2,()=>arcade(0,0,0,d-.666,5.456,4,true,limestone));
  for(let j=-2;j<=2;j++)for(let t of [-1,1]){
   const a=t*W*.5,z=j*(d-.666)*.25;
   arch(a,3.987,z,W-.277,1.975,.248,.227,baseStone,false,true,10);
   if(j===2)continue;
   const u=a+t*W*.259;
   for(let l of [-1,1]){
    const v=z+1.464+.396*l;
    box(u,.49,v,1.62,.123,.281,oak);
    for(let k of [-1,1])box(u+.617*k,.286,v,.122,.387,.212,timber);
   }
  }
  box(0,6.913,0,w-.216,.141,d-.257,oak);
 }
 // Kaya temelinin çıkıntıları, dış duvar izini izleyen üç yatay kesitten kurulur.
 function palace(){
  const profile=[[-6.974,5.743],[-6.528,7.196],[-3.112,8.116],[1.244,8.116],[5.174,6.992],[7.121,5.061],[7.328,.443],[7.457,-3.511],[6.034,-7.586],[2.166,-8.331],[-3.264,-7.826],[-6.447,-6.507],[-7.423,-2.613],[-7.316,2.221]];
  const points=[],B=2.057;
  for(let j=0;j<profile.length;j++){
   const [x,z]=profile[j],[u,v]=profile[(j+1)%profile.length],count=ceil(hypot(u-x,v-z)/.779);
   for(let i=0;i<count;i++){
    const a=x+(u-x)*i/count,b=z+(v-z)*i/count;
    points.push([[a*(1.149+.08*rnd()),0,b*(1.121+.088*rnd())],
     [a*(1.058+.073*rnd()),.394+rnd()*.777,b*(1.033+.092*rnd())],
     [a*(1.033+.048*rnd()),1.389+rnd()*.497,b*(1.018+.046*rnd())],[a,B,b]]);
   }
  }
  for(let j=0;j<points.length;j++){
   const p=points[j],q=points[(j+1)%points.length];
   for(let i=0;i<3;i++){
    const col=[0xaa9277,0xb19b81,0xb7a288,0x9f886d,0xa18a6e,0xb8a486];
    const mat=()=>col[floor(rnd()*col.length)];
    face(p[i],q[i],p[i+1],null,mat());
    face(q[i+1],p[i+1],q[i],null,mat());
   }
   face(p[3],q[3],[0,B,0],null,gray);
  }
  at(0,B,0,0,()=>{
   for(let j=0;j<profile.length;j++){
    const a=profile[j],b=profile[(j+1)%profile.length];
    edge(a,b,L=>{
     if(j===2){
      e.gate(0,-.483,2.079,1.786,1.51,1.141,L,3.756,true,limestone);
      crenels(0,-.458,3.837,L,1.963,5,3,.536);
     }else{
      const H=j<6?2.638:2.319;
      box(0,H/2,-.121,L+.224,H,.452,honey);
      box(0,H-.124,-.096,L+.228,.149,.498,baseStone);
      const n=ceil(L/.949);
      for(let i=0;i<n;i++)box(L*((i+.5)/n-.5),H+.217,-.076,L/n*.577,.444,.306,stone);
     }
    });
    if([1,4,5,8,10,12].includes(j)){
     const H=j===5?4.364:3.24;
     box(a[0],(H-B)/2,a[1],1.546,H+B,1.564,gray);
     box(a[0],-.327,a[1],1.689,.19,1.724,baseStone);
     crenels(a[0],a[1],H,1.551,1.571,3,3,.348);
     both(a[0],a[1],1.546,1.564,()=>box(0,H-.771,.025,.126,.422,.067,black));
    }
   }
   at(-.938,0,8.163,0,()=>{
    // Kamusal girişin döşemesi kayaya oturan köprübaşına kadar sürer.
    box(0,-.116,.295,2.069,.241,.711,baseStone);
    for(let i=0;i<7;i++)box(0,-B/2-(i+1)*B/16,.623+i*.139,1.922,B*(7-i)/8,.158,gray);
   });
   function wing(x,z,w,d,H,R,n,orientation=0,ornate=false){
    at(x,0,z,orientation,()=>{
     box(0,H/2,0,w,H,d,limestone);
     drip(0,0,w,d,H,[.627,H*.578]);
     gable(0,H,0,w,d,R,limestone,russet,.197);
     const span=d/n;
     for(let t of [-1,1]){
      at(t*w/2,0,0,t*pi/2,()=>{
       for(let j=0;j<n;j++){
        const u=(j+.5-n/2)*span;
        pointed(u,H*.615,.012,span*(ornate?.684:.438),H*.313,ornate&&t<0);
        if(!ornate||t<0)archWindow(u,1.153,.009,.433,1.039,baseStone);
        if(ornate)pier(u-span*.5,-.109,H-.097,.248,.454);
       }
      });
      at(0,0,t*d/2,t<0?pi:0,()=>{
       for(let j of [-1,1])pointed(j*.683,H*.626,.019,.608,H*.249);
       pointed(0,H+.32,.019,.491,R*.419);
       if(ornate){
        for(let s of [-1,1])for(let j=0;j<4;j++){
         const u=j/4;
         box(s*w*.471*(1-u),H+u*R+.199,.029,.273,.463,.282,pale);
        }
        e.crosses(0,H+R+.032,0,.528);
       }
      });
     }
     if(!ornate)for(let s of [-1,1]){
      const a=w*.21*s,b=d*.249*s;
      box(a,H+R*.703,b,.364,R*.853,.421,limestone);
      box(a,H+R*1.137,b,.479,.174,.519,baseStone);
     }
    });
   }
   wing(-4.666,-1.231,3.758,11.765,5.959,2.401,6);
   wing(-.218,-4.743,3.414,8.58,6.42,2.521,5,pi/2);
   wing(-.114,2.282,3.946,8.79,6.685,2.287,5,pi/2,true);
   wing(4.984,-.233,2.921,6.632,4.892,1.944,4);
   // Doğu kanadındaki kemerli seyir galerisi.
   at(5.243,0,4.294,pi/2,()=>{
    box(0,1.676,0,4.601,3.352,2.343,stone);
    box(0,3.369,0,4.836,.172,2.432,pale);
    for(let t of [-1,1])at(0,3.437,t*.981,t<0?pi:0,()=>arcade(0,0,0,4.363,1.785,4,true));
    at(0,0,0,pi/2,()=>gable(0,5.264,0,2.268,4.657,1.066,limestone));
   });
   // Yüksek kare İstván Kulesi, kalenin güney ucundaki saray kanadına bitişir.
   at(4.283,0,-4.917,0,()=>{
    const H=11.012,w=3.877;
    box(0,H*.5,0,w,H,w,limestone);
    drip(0,0,w,w,H,[.733,4.948,7.516]);
    both(0,0,w,w,L=>{
     for(let j of [-1,1])pointed(j*.487,H-2.978,.032,.551,1.647,true);
     pointed(0,H-5.635,.026,.444,1.346);
     for(let j=-2;j<=2;j++)beam([j*.716,H-.98,.034],[j*.716,H-.06,.316],.167,baseStone,.281);
    });
    box(0,H+.061,0,w+.627,.411,w+.627,honey);
    crenels(0,0,H+.437,w+.733,w+.733,6,6,.518);
    peak(0,H+.321,0,w-.941,1.473,4,russet,false);
   });
  });
 }
 return {'buda-palace':palace,'buda-matthias':matthias,'buda-magdalene':magdalene,'buda-dominican':monastery,
  'buda-saturday-gate':saturday,'buda-synagogue':synagogue};
}
