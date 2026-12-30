// U01. Karacahisar'ın iç suru ve sokak dokusu, Belekoma ile eski Bilecik.
import {stone,baseStone,lightStone,brick,boards,oak,timber,slate,plaster,teal,black,iron,brass,cream} from '../geometri.mjs';
const {PI:pi,sin,cos,ceil,hypot}=Math,tau=2*pi;
export function inland(k,p,h,e,s,u){
 const {at,box,face,panel,beam,rod,cyl,sphere,ring,rnd,pick}=k;
 const {roof,arch,door,window,spandrel}=p;
 const {archWindow,both,panes,steps}=h;
 const {honey,pale,gable}=s;
 const {local,fort,granit,shell,clay,ochre,boulder,hill,patches,turret,wall,minaret,water}=u;
 function gate(){
  const x=-.404,w=4.102,D=2.788,H=6.772;
  e.gate(x,0,w,D,3.112,2.142,8.943,H,false,local);
  for(let t of [-1,1])at(x,0,t*D/2,t>0?0:pi,()=>{
   arch(0,3.104,.219,w+.179,2.233,.392,.292,shell,true,false,18);
   arch(0,3.114,.191,w-.114,2.087,.163,.336,baseStone,false,false,14);
   for(let s of [-1,1]){
    const a=s*(w/2+.301);
    box(a,1.561,.138,.461,3.123,.352,shell);
    box(a,3.059,.162,.582,.192,.441,brick);
    patches(s*3.213,.499,.022,1.307,5.674,19);
    for(let y of [1.262,3.268,5.469])box(s*3.454,y,.048,1.954,.161,.177,clay);
   }
   box(0,6.126,.043,8.895,.127,.149,brick);
  });
  for(let j=0;j<10;j++){
   const a=x+(j-4.5)*.897;
   box(a,H+.408,.877,.533,.812,.609,local);
   box(a,H+.821,.877,.565,.115,.651,lightStone);
   beam([a,H-.504,1.271],[a,H-.106,1.503],.231,baseStone,.268);
  }
  box(x,H-.062,0,9.052,.236,D+.168,fort);
  wall([-4.527,.429],[-6.233,-4.039],4.343,1.041,true,local);
  wall([4.41,1.451],[5.848,-4.212],3.487,.977,true,local);
  turret(3.987,.93,3.687,4.012,8.056,4,fort,true);
  at(3.987,0,2.959,0,()=>{
   for(let t of [-1,1]){
    archWindow(t*.348,5.293,.064,.448,.934,brick,true,true);
    box(t*.838,7.366,.035,.251,.438,.082,black);
   }
  });
  // Kalın meşe kanat açık. Yan yana döşenen tahtaların tepesi kemere uyar.
  at(x-w/2+.187,0,1.522,-2.018,()=>{
   for(let j=0;j<12;j++){
    const a=(j+.5)/12,b=2.878+1.7*Math.sqrt(a*(2-a));
    box(a*2.128,b/2+.107,0,.175,b,.186,j%2?boards:oak);
   }
   for(let t of [-1,1])for(let y of [.507,2.074,3.078]){
    box(1.031,y,t*.101,2.106,.153,.121,iron);
    for(let j=0;j<6;j++)cyl(.185+.339*j,y,t*.154,.048,.088,0x826346,6);
   }
   for(let j=0;j<3;j++)cyl(.043,.487+j*1.268,0,.154,.472,iron,9);
   for(let t of [-1,1]){
    box(1.907,1.912,t*.178,.178,.287,.156,brass);
    ring(1.906,1.738,t*.276,.186,.037,iron,12,5,'xy');
   }
  });
  for(let j=0;j<17;j++)box(x, .048,-1.668+.312*j,4.129,.096,.309,local);
 }
 function cistern(){
  // Dış zarf 18 × 6, çeper yüksekliği 2,4 oyun metresi. 45 × 15 × 6 m oranı.
  const lining={...plaster,base:0xb76848,tint:0xc66c4a,size:1.793};
  const white={...plaster,base:0xc38b66,tint:0xd48b64,size:1.583};
  const level=.866;
  box(0,.071,0,17.92,.142,5.956,granit);
  // Kasetlerin demeti +Z tarafında iner. İçteki su düzeyi, horasan
  // sıva ve üst taş kapağın kalınlığı bu taraftan birlikte görülebilir.
  function course(span,n,cut){
   const W=(span-.012)/n;
   for(let i=0;i<n;i++){
    const a=(i-(n-1)/2)*W;
    const h=cut?[2.4,2.4,2.4,2.4,2.4,2.109,1.78,1.432,1.163,1.027][Math.min(i,n-i-1,9)]:2.4;
    box(a,(h-.197)/2,0,W+.002,h-.197,.603,local);
    box(a,(h-.369)/2+.106,-.312,W+.002,h-.369,.062,lining);
    box(a,.882,-.345,W,.108,.034,white);
    box(a,h-.319,0,W+.003,.131,.698,baseStone);
    box(a,h-.114,0,W-.011,.228,.737,pick([fort,honey,shell]));
    for(let j=0;j<4;j++){
     const b=a+(rnd()-.5)*W*.739,L=.064+.297*rnd();
     face([b-.054,.927,-.361],[b+.06,.926,-.361],[b+.029,.952+L,-.361],[b-.064,.977+L*.496,-.361],0xc17b55);
    }
    const rows=ceil((h-.351)/.378);
    for(let j=0;j<rows;j++){
     const shift=j%2&&i>0&&i+1<n?W*.244:0;
     const b=(h-.351)/rows,y=j*b+.029,u=a+(rnd()-.5)*.019+shift;
     const d=.309+rnd()*.038;
     const A=[u-W*.419,y,d],B=[u+W*.446,y+.009,d],C=[u+W*.488,y+.482*b,d],D=[u+W*.379,y+.978*b,d],E=[u-W*.409,y+.919*b,d],F=[u-W*.481,y+.429*b,d];
     const col=pick([0xb59872,0xb49d81,0xb59f7f,0xc9b291,0xb39e82,0xc5ac89]);
     face(A,B,C,F,col);face(F,C,D,E,col);
    }
   }
  }
  for(let t of [-1,1]){
   at(0,0,t*(3-.737*.5),t<0?pi:0,()=>course(18,29,t>0));
   at(t*(9-.737*.5),0,0,t*pi/2,()=>course(4.592,8,false));
  }
  water(0,level,0,16.581,4.594,89,true);
  // Kırılan yansımalar tek bir noktada buluşur. Açık renklerin sıklığı
  // duvar kenarlarında düşer ve gölgeli çevre kuşağı korunur.
  const nodes=Array.from({length:8},(_,i)=>Array.from({length:28},(_,j)=>[(j-13.5)*.567+.372*rnd()+(i%2?-.226:0),(i-3.5)*.564+.41*(rnd()-.5)]));
  for(let i=0;i<7;i++)for(let j=0;j<27;j++){
   const [a,b]=nodes[i][j],v=level+.014+.003*rnd();
   for(const [x,z] of [nodes[i+1][j],nodes[i][j+1]]){
    const dx=z-b,dz=a-x;
    face([a,v,b],[x,v,z],[(a+x)/2+.065*dx,v,(b+z)/2+.065*dz],null,pick([0x568c79,0x60957e,0x74a28b]));
   }
  }
 }
 function jug(x,y,z,S,glaze=false){
  const col=glaze?0x457049:0xb66839;
  at(x,y,z,0,()=>{
   const q=[[0,.154],[.144,.214],[.397,.281],[.537,.234],[.634,.103],[.739,.116],[.777,.143]];
   for(let j=0;j<q.length-1;j++){
    const [h,r]=q[j],[H,R]=q[j+1];
    cyl(0,(h+H)*.5,0,r,H-h,col,10,R,false);
   }
   ring(0,.77,0,.131,.027,glaze?0x67944f:0xdf9954,10,3);
   cyl(0,.756,0,.115,.007,0x3b2819,10);
   ring(.213,.551,0,.133,.024,col,9,3,'xy');
   for(let h of [.344,.423])cyl(0,h,0,.28,.019,glaze?0xcbb464:0xe1a064,10,.28,false);
  },S);
 }
 function hearth(x,y,z,S,cauldron=false){
  at(x,y,z,0,()=>{
   box(0,.238,0,1.356,.463,1.172,local);
   box(0,.457,.333,1.434,.168,1.193,pale);
   if(!cauldron){
    sphere(0,.668,-.011,.677,.796,.617,local,12,6);
    archWindow(0,.514,.61,.741,.689,baseStone);
    arch(0,.802,.671,.712,.448,.155,.236,fort,false,false,10);
    for(let t of [-1,1])box(t*.439,.636,.668,.144,.321,.222,honey);
   }else{
    for(let t of [-1,1])box(t*.543,1.118,0,.117,1.247,.126,timber);
    box(0,1.721,0,1.406,.123,.118,oak);
    cyl(0,1.327,0,.023,.752,iron,6);
    sphere(0,.94,0,.362,.266,.372,iron,10,5);
    cyl(0,1.116,0,.382,.067,black,10);
   }
   for(let j=0;j<5;j++){
    cyl((j-2)*.076,.615,.676,.084,.218+rnd()*.213,j%2?0xfe8c21:0xf4511a,5,.017);
   }
  },S);
 }
 function street(){
  const D=13.491,W=12.057,slant=z=>.371+(D/2-z)*.134;
  // Orta yol boyunca sabit eğim. Kaldırım taşı yüzleri aynı düzlemde.
  const slab=(a,b,f,r,col,d=0)=>panel([a,slant(f)+d,f],[b,slant(f)+d,f],[b,slant(r)+d,r],[a,slant(r)+d,r],col);
  slab(-W/2,W/2,D/2,-D/2,granit);
  for(let t of [-1,1]){
   const q=t*D/2,r=t*W/2;
   panel([-W/2,0,q],[W/2,0,q],[W/2,slant(q),q],[-W/2,slant(q),q],granit);
   panel([r,0,-D/2],[r,0,D/2],[r,slant(D/2),D/2],[r,slant(-D/2),-D/2],granit);
  }
  for(let i=0;i<37;i++)for(let j=0;j<8;j++){
   const f=D/2-D*i/37,b=f-D/37,a=(j-4)*.453+(i%2?.098:-.107);
   slab(a+.011,a+.439,f-.008,b+.012,pick([0xb59c77,0xb8a084,0xd0b390,0xb59c7d,0xc6ac87]),.013);
  }
  for(let t of [-1,1])for(let j=0;j<3;j++){
   const x=3.842*t,z=(1-j)*D/3,H=3.164+.201*sin(j*1.17+t),w=D/3-.033,d=4.296;
   const ground=slant(z)+.165;
   box(x,ground/2,z,d,ground,w,local);
   at(x,ground,z,-t*pi/2,()=>{
    box(0,H/2,-d/2+.143,w,H,.286,local);
    for(let s of [-1,1])box(s*(w-.224)/2,H/2,0,.232,H,d,local);
    const a=.355*t;
    if(j===0){
     box(0,H/2,d/2-.144,w,H,.293,local);
     at(t*w/2,0,0,t*pi/2,()=>{
      archWindow(0,.103,0,1.299,2.239,baseStone);
      for(let l of [-1,1])box(l*.712,1.214,.043,.149,2.328,.171,oak);
      box(0,2.294,.061,1.713,.181,.217,oak);
      hearth(-1.247*t,.028,.496,.945);
      jug(1.216*t,.023,.362,1.143);
      box(.316*t,.111,.278,1.675,.211,.572,baseStone);
      if(t>0)jug(1.44*t,.273,.744,.783,true);
     });
    }else{
     const cut=.593;
     for(let s of [-1,1]){
      const b=(w/2-cut-a*s)*.5;
      box(a+s*(b+cut),H/2,d/2-.156,b*2,H,.328,local);
      box(a+s*cut,1.076,d/2,.124,2.109,.163,timber);
     }
     box(a,(H+2.044)*.5,d/2-.161,1.2,H-2.044,.331,local);
     box(a,2.018,d/2+.069,1.539,.132,.159,oak);
     hearth(a,.085,.437,.864,j===1);
     jug(-1.162*t,.049,d/2+.34,.831,j===1);
     box(a,.027,d/2+.028,1.263,.139,.577,baseStone);
    }
    if(j===0)window(0,1.749,d/2+.024,.753,.814);
    for(let s of [-1,1])box(s*w*.485,H-.145,0,.137,.171,d+.062,oak);
    at(0,0,0,pi,()=>window(0,1.772,d/2+.025,.576,.813));
    if(j===0)at(0,0,0,t*pi/2,()=>gable(0,H,0,d,w,.962,local,ochre,.163));
    else gable(0,H,0,w,d,.861+.215*j,local,ochre,.098);
    for(let i=-2;i<=2;i++)box(i*w*.187,H-.106,d/2,.096,.094,.263,timber);
    if(j===2)at(-t*w/2,0,0,-t*pi/2,()=>window(0,1.388,0,.716,1.046));
   });
   if(j===0){
    const a=D*.5;
    box(x,ground*.449,a+.491,d+.034,ground*.898,1.017,local);
    box(x,ground-.061,a+.491,d+.092,.122,1.062,fort);
    steps(x,0,a+1.015,1.631,ground-.077,3,.216,baseStone);
   }
  }
 }
 function belekoma(){
  const H=3.089,plan=[[-6.774,.473],[-3.422,3.157],[.426,3.601],[5.774,1.738],[6.819,-1.043],[1.447,-3.831],[-4.824,-2.67]];
  hill(plan.map(([a,b])=>[a*1.067,b*1.139]),H,1.779);
  u.walk([-2.583,3.269],[-.484,3.511],H);
  at(0,H,0,0,()=>{
   for(let i=0;i<plan.length;i++){
    if(i!==1)wall(plan[i],plan[(i+1)%7],3.288+.194*cos(i),.623,false);
    else s.edge(plan[1],plan[2],L=>{
     e.gate(0,0,1.697,.774,1.432,.897,L,3.149,false,local);
     for(let j=-2;j<=2;j++)box(j*.772,3.371,0,.432,.488,.496,local);
     for(let t of [-1,1])at(t*.717,0,.326,-t*1.379,()=>{
      for(let j=0;j<4;j++)box(-t*(.107+j*.19),.936,0,.184,1.814,.144,oak);
      for(let y of [.353,1.348])box(-t*.381,y,0,.756,.117,.209,iron);
     });
    });
   }
   for(let [i,width,height] of [[0,1.941,4.397],[2,2.231,4.674],[4,2.137,5.207],[6,1.891,4.514]]){
    const [x,z]=plan[i];
    at(0,-H,0,0,()=>u.footing(x,z,H,width,width*.961));
    turret(x,z,width,width*.961,height,3,fort,true);
   }
   for(let [x,z,a,w,d,r] of [[-3.681,-.789,-.214,3.189,1.822,1.875],[1.537,-1.641,-.47,3.661,1.946,2.686],[4.237,.215,.629,2.342,1.717,1.617]]){
    at(x,0,z,a,()=>{
     box(0,r/2,0,w,r,d,local);
     roof(0,r+.037,0,w+.229,d+.263,.793,.438,ochre);
     archWindow(.415,.067,d/2+.023,.692,1.391,baseStone,true);
     archWindow(-.624,.612,d/2+.023,.347,.477,pale);
     box(-.774,r+.391,-.297,.262,.982,.253,local);
    });
   }
   for(let i=0;i<9;i++)box(-1.59+.201*i,.039,2.944-.308*i,1.224,.074,.341,baseStone,-.446);
   p.crate(2.841,.041,.717,.764);
   p.crate(3.307,.041,1.581,.662);
  });
 }
 function portal(x,y,z,w,H){
  const rise=w*.548;
  archWindow(x,y,z,w,H,baseStone);
  box(x,y+H-rise-.021,z+.151,w+.463,.143,.231,pale);
  door(x,y+.063,z+.021,w-.13,H-rise-.228,false,true);
  arch(x,y+H-rise,z+.114,w+.149,rise+.042,.181,.19,brick,true,false,12);
  for(let t of [-1,1])box(x+t*(w/2+.163),y+(H-rise)*.5,z+.138,.173,H-rise,.255,shell);
 }
 function sofa(x,y,z,w,H,n){
  for(let j=0;j<n;j++){
   const a=x+(j/(n-1)-.5)*w;
   box(a,y+H*.5,z,.163,H,.169,timber);
   box(a,y+.173,z,.328,.354,.308,pale);
   box(a,y+H-.151,z,.287,.264,.254,boards);
   for(let t of [-1,1])if(Math.abs(a+t*.615-x)<=w/2)beam([a,y+H-.812,z],[a+t*.615,y+H-.091,z],.117,oak);
   beam([a,y+H-.742,z],[a,y+H-.012,z-.58],.119,oak);
  }
  box(x,y+H-.013,z,w+.413,.176,.177,timber);
 }
 function orhan(){
  const x=2.161,D=7.767,w=7.712,H=5.792,z=-.768,F=z+D*.5;
  box(x,.201,z,w+.293,.401,D+.282,baseStone);
  box(x,H/2+.11,z,w,H-.22,D,fort);
  h.belt(x,z,w,D,[.719,1.033,4.897,5.141],brick,.106);
  box(x,H,z,w+.258,.168,D+.232,pale);
  box(x,H+.162,z,w+.518,.161,D+.473,slate);
  const r=3.771;
  at(x,0,z,pi/8,()=>{
   cyl(0,H+.747,0,r,1.177,fort,8);
   for(let j=0;j<8;j++)at(0,0,0,tau*(j+.5)/8,()=>{
    const ap=r*cos(pi/8);
    archWindow(0,H+.304,ap+.032,.569,.844,brick,true,true);
    for(let l of [-1,1])box(l*1.134,H+.762,ap+.019,.136,1.038,.156,pale);
   });
   cyl(0,H+1.321,0,r+.088,.188,baseStone,8);
  });
  p.dome(x,H+1.212,z,3.743,2.437,false);
  h.finial(x,H+3.938,z,1.418);
  both(x,z,w,D,(L,t,side)=>{
   if(!side&&t>0)return;
   for(let j=-1;j<=1;j++){
    const a=j*2.119;
    archWindow(a,1.744,.017,.843,2.046,brick,true,true);
    arch(a,3.395,.074,1.018,.641,.106,.076,shell,true,false,10);
   }
   patches(0,.126,.019,L,1.299,18);
  });
  box(x,.253,F+1.059,w-.117,.506,2.191,fort);
  steps(x,0,F+2.157,2.109,.505,3,.254);
  portal(x,.519,F+.03,1.494,2.844);
  for(let t of [-1,1])archWindow(x+t*2.407,1.176,F+.031,.563,1.408,brick,true,true);
  sofa(x,.494,F+1.818,w-.698,3.032,4);
  roof(x,3.582,F+.857,w+.246,2.588,.872,.321,ochre);
  // Tek minare kendi bağımsız kaya kaidesinde, avlu veya çatı köprüsü yok.
  at(-5.327,0,-.827,0,()=>{
   hill([[-.778,.967],[.428,1.052],[1.011,.331],[.922,-.921],[-.438,-1.039],[-1.093,-.373]],1.348,.872,1,granit);
   at(0,1.334,0,0,()=>minaret(0,0,10.649,.456,brick));
  });
 }
 function tomb(x,z,r,H,round,turn=0){
  const n=round?8:6,L=2*r*sin(pi/n),ap=r*cos(pi/n);
  at(x,0,z,turn,()=>{
   for(let j=0;j<n;j++)at(0,0,0,j*tau/n,()=>{
    box(0,H/2,ap-.134,L,H,.268,fort);
    box(0,H-.106,ap-.049,L+.127,.183,.272,baseStone);
    box(0,.181,ap-.033,L+.086,.364,.291,baseStone);
    if(j===0&&round)portal(0,.133,ap+.013,1.061,2.194);
    else if(j%2===0||!round)archWindow(0,H*.369,ap+.022,round?.509:.347,H*.348,brick,true,true);
   });
   if(round){
    const q=(i,t)=>{
     const a=tau*i/16,b=t*pi/10;
     return [r*cos(b)*sin(a),H+1.283*sin(b),r*cos(b)*cos(a)];
    };
    cyl(0,H,0,r+.042,.131,shell,16);
    for(let j=0;j<5;j++)for(let i=0;i<16;i++){
     const uv=[[.106,.04],[.444,.04],[.419,.162],[.124,.162]];
     face(q(i,j),q(i+1,j),q(i+1,j+1),j===4?null:q(i,j+1),i%3?honey:pale,uv);
     if(j)beam(q(i,j),q(i+1,j),.024,baseStone);
    }
    h.finial(0,H+1.284,0,.691);
    steps(0,0,ap+.012,1.284,.151,2,.248);
   }else{
    s.facetRoof(0,H,0,r+.11,.843,n,local,-pi/n);
    h.finial(0,H+.821,0,.609);
   }
  });
 }
 function edebali(){
  const outline=[[-7.915,2.234],[-3.383,2.811],[3.389,2.981],[7.329,2.136],[7.832,-.99],[5.447,-3.018],[-3.461,-2.925],[-8.267,-2.169]];
  const H=.862;
  hill(outline,H,.861,1,honey);
  at(0,H,0,0,()=>{
   const x=-1.402,w=8.937,d=2.923,z=-.492,R=3.346,F=z+d/2;
   box(x,.154,z+.612,w+.17,.318,d+1.535,local);
   box(x,1.817,z,w,3.073,d,plaster);
   box(x,.459,z,w+.066,.298,d+.064,fort);
   at(x,0,z+.672,pi/2,()=>gable(0,R,0,d+1.688,w+.051,1.121,plaster,ochre,.243));
   box(x,R-.164,F+.014,w,.163,.23,timber);
   sofa(x,.314,F+1.242,w-.176,R-.314,6);
   for(let j=0;j<6;j++){
    const a=x+(j-2.5)*(w-.176)/5;
    box(a,1.848,F+.04,.106,3.016,.14,oak);
    box(a,R-.042,F+.609,.153,.161,1.533,timber);
    if(j===5)continue;
    if(j===1||j===4)door(a+.891,.349,F+.039,.741,1.891,false);
    else window(a+.871,1.798,F+.018,.703,.953);
   }
   at(x,0,z-d/2-.052,pi,()=>{
    for(let i=-2;i<=2;i++)window(i*1.632,1.786,.025,.632,.809);
    box(0,2.886,.017,w,.153,.173,timber);
   });
   for(let s of [-1,1])at(x+s*w*.5,0,z,s*pi/2,()=>{
    window(0,1.741,.021,.634,.966);
    patches(0,.614,.011,d,.511,12,[plaster,fort]);
   });
   // Açık sofa kuzeye (+Z), ana türbe sağ uçta, ikinci küçük yapı ayrık.
   tomb(4.875,-.182,1.974,3.621,true);
   tomb(-7.293,-.619,.918,2.268,false,.165);
   steps(x-.611,0,F+1.374,1.994,.324,2,.192);
   for(let j=0;j<6;j++)box(2.791+.473*j,.06,1.973,.442,.118,.723,baseStone);
  });
 }
 return {'karaca-gate':gate,'karaca-cistern':cistern,'karaca-street':street,belekoma,'bilecik-orhan':orhan,edebali};
}
