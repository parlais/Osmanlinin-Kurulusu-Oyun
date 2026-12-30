// Tarihî siluetler ve ortak malzemeler. Bütün ölçüler küçültülmüş oyun ölçeğinde.
import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,scarlet,teal,rug,brick,slate,brass,iron,umber,black,cream} from '../geometri.mjs';
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
import {historicParts} from './parcalar.mjs';
export function sheet06(k,p){
 const {at,box,face,panel,beam,rod,cyl,sphere,ring,pick,rnd}=k;
 const {roof,lean,frame,window,door,arch,spandrel,column,arcade,dome,barrel,sack,pot,crate,table,chimney,fence}=p;
 const {pale,mortar,lead,trim,archWindow,drum,coneRoof,crenels,towerBox,wall,passage,canopy,buttress,
  minaret,finial,cypress,plants,steps,belt,panes,both,basin,gallery,portal,canopyRow}=historicParts(k,p);
 const basalt={...stone,base:0x8b7763,tint:0xacaeb4,size:2.619};
 const grey={...stone,base:0xb09778,tint:0xd2d2da,size:2.875};
 const goldTile={...plaster,base:0xd59744,tint:0xeab35d,size:2.125};
 function cross(x,y,z,h=.616,col=brass){
  box(x,y+h*.506,z,h*.081,h,h*.097,col);
  box(x,y+h*.634,z,h*.621,h*.094,h*.1,col);
  for(const s of [-1,1])sphere(x+s*h*.289,y+h*.633,z,h*.051,h*.061,h*.054,col,6,3);
 }
 function cap(x,y,z,r,h,col=tile,n=16){
  cyl(x,y,z,r+.031,.122,oak,n);
  cyl(x,y+h/2,z,r,h,col,n,.057);
  for(let j=0;j<n;j++)beam([x+r*sin(tau*j/n),y,z+r*cos(tau*j/n)],[x,y+h,z],.028,col===goldTile?0x8b5326:0x88452c);
  if(col===goldTile)for(let l=1;l<6;l++)ring(x,y+h*l/6,z,r*(1-l/6)+.024,.016,0x98632a,n,3);
 }
 function cupola(x,y,z,r,h,mat,gold=false){
  // Oyun kamerasında yüksek tambur ile üzerindeki kiremit örtü ayrı okunur.
  const n=12,a=r*cos(pi/n);
  cyl(x,y+h/2,z,r,h,mat,n);
  for(let j=0;j<n;j++)at(x,y,z,tau*(j+.5)/n,()=>{
   const span=2*r*sin(pi/n);
   archWindow(0,.239,a+.013,span*.453,h-.557,lightStone,false,true);
   cyl(-span/2,.455*h+.062,a+.015,.072,h*.749,lightStone,8);
   arch(0,h*.715,a,span-.113,h*.174,.11,.166,brick,!gold,false,8);
  });
  for(let b of [.156,h-.077])cyl(x,y+b,z,r+.082,.151,baseStone,n);
  const height=gold?.942:1.188;
  cap(x,y+h,z,r+.151,height,gold?goldTile:tile,24);
  cross(x,y+h+height,z,.801);
 }
 function gable(x,y,z,w,h,mat,carved){
  face([x-w/2,y,z],[x+w/2,y,z],[x,y+h,z],null,mat);
  for(let s of [-1,1])beam([x+w*.5*s,y,z+.083],[x,y+h,z+.083],.109,baseStone);
  if(carved){
   cross(x,y+.182,z+.098,h*.61,lightStone);
   for(let s of [-1,1])ring(x+s*.737,y+.329,z+.091,.174,.035,lightStone,10,4,'xy');
  }
 }
 function bellTower(){
  box(0,2.648,0,2.107,5.296,2.193,grey);
  box(0,.202,0,2.294,.417,2.374,baseStone);
  belt(0,0,2.107,2.193,[2.329,5.047,5.31],lightStone,.157);
  both(0,0,2.107,2.193,(w,s,side)=>{
   if(!side&&s>0)door(0,.296,0,.783,1.458);
   else archWindow(0,.823,0,.237,.909,baseStone,true);
   archWindow(0,3.362,0,.407,1.086,brick,true);
   gallery(0,5.309,-.149,w-.271,2.328,1,true,false);
  });
  for(let s of [-1,1]){
   const x=s*.339;
   cyl(x,6.851,0,.033,.927,iron,6);
   cyl(x,6.386,0,.276,.462,0x97703c,10,.137);
   cyl(x,6.142,0,.333,.089,brass,10);
   sphere(x,6.058,0,.083,.083,.083,iron);
  }
  roof(0,7.658,0,2.573,2.593,.898,0);
  cross(0,8.513,0,.541);
 }
 // Ayasofya'da üç yönde taş sundurma, Panagia'da uzun nef ve çift katlı
 // narteks, Eugenios'ta koyu kesme taş ve sade batı girişi ayırt edicidir.
 function church(type){
  const sophia=type===0,panagia=type===1,mat=sophia?grey:panagia?mortar:basalt;
  const w=sophia?6.32:panagia?8.014:7.116,d=sophia?6.752:panagia?9.318:7.724;
  const h=panagia?4.843:sophia?4.989:4.482,t=panagia?-1.392:sophia?-.416:-.923;
  const a=w/2,b=d/2;
  box(0,.148,0,w+.424,.299,d+.297,baseStone);
  box(0,1.653,0,w,3.306,d,mat);
  box(0,h/2+.275,0,3.716,h-.549,d,mat);
  belt(0,0,w,d,[.418,3.121],baseStone,.146);
  belt(0,0,3.716,d,[h-.193],baseStone,.134);
  at(0,0,0,pi/2,()=>roof(0,h,0,d+.719,4.263,1.077));
  for(let s of [-1,1]){
   at(s*(a+1.776)/2,0,0,s*pi/2,()=>lean(0,3.198,-.009,d+.483,a-1.323,.672));
   at(s*a,0,0,s*pi/2,()=>{
    for(let j=0;j<(panagia?5:4);j++){
     const x=(j-(panagia?2:1.5))*d/(panagia?5:4);
     archWindow(x,1.076,.015,.608,1.449,lightStone,true,true);
     arch(x,2.177,.042,1.137,.681,.117,.142,brick,true,false,8);
     if(panagia)box(x-.798,1.672,.069,.171,2.752,.152,lightStone);
    }
    panes(0,3.97,1.877-a,panagia?6:5,d/(panagia?6:5),.413,h-4.022,baseStone);
   });
   if(sophia||panagia){
    const r=panagia?.917:1.268;
    box(s*(a-.016),2.083,t,1.627,4.163,2*r,mat);
    roof(s*(a-.122),4.197,t,2.081,2*r+.428,.836,.5);
    at(s*(a+.824),0,t,s*pi/2,()=>{
     panes(0,2.683,.001,2,.661,.352,.872,lightStone,true,true);
     if(sophia){
      box(0,.094,.545,2.821,.192,1.226,stone);
      gallery(0,.146,.865,2.397,2.298,2,true,false);
      lean(0,2.523,.492,2.729,1.314,.457);
     }
    });
   }
  }
  for(let j=-1;j<=1;j++){
   const x=j*w*.317,r=j===0?1.161:w*.105,height=j===0?3.772:2.911;
   cyl(x,height/2,-b+.063,r,height,mat,12);
   for(let y of [.31,height-.231])cyl(x,y,-b+.063,r+.052,.116,baseStone,12);
   for(let i=-1;i<=1;i++)at(x,0,-b+.063,pi+i*pi/4,()=>{
    archWindow(0,.984,r,.4,height-1.77,lightStone,true,true);
    arch(0,height-1.09,r,.55,.513,.096,.11,brick,true,false,8);
   });
   cap(x,height,-b+.063,r+.154,.692,tile,12);
  }
  gable(0,h-.064,b+.133,3.754,1.063,mat,!sophia);
  at(0,0,-b-.129,pi,()=>gable(0,h-.062,0,3.751,1.054,mat,false));
  panes(0,3.392,b+.017,3,.683,h-4.025<.55?.387:.477,Math.min(1.124,h-3.631),brick,true,true);
  door(0,.19,b+.024,1.149,1.87,false,true);
  const span=panagia?7.32:sophia?6.173:4.956;
  box(0,.107,b+.778,span+.53,.215,1.849,stone);
  gallery(0,.194,b+1.406,span,2.383,panagia?5:3,true,false);
  if(panagia){
   box(0,3.603,b+.822,span+.237,2.034,1.668,mat);
   panes(0,3.119,b+1.674,7,.947,.526,1.117,lightStone,true,true);
   for(let s of [-1,1])at(s*(span/2+.127),0,b+.824,s*pi/2,()=>archWindow(0,3.114,.004,.617,1.12,lightStone,true,true));
   roof(0,4.609,b+.771,span+.651,2.452,.586,.305);
   gable(0,4.487,b+1.981,3.902,1.108,lightStone,true);
  }else if(sophia){
   box(0,2.701,b+.749,span+.317,.35,1.678,grey);
   lean(0,2.822,b+.843,span+.563,1.981,.541);
   gable(0,2.712,b+1.821,2.899,.999,stone,true);
   at(0,0,b+.96,pi/2,()=>roof(0,2.778,0,2.097,3.139,1.066,.5));
  }else lean(0,2.68,b+.837,span+.516,1.806,.599);
  cyl(0,h+.242,t,panagia?1.989:sophia?1.829:1.811,.723,mat,12);
  cupola(0,h+.423,t,panagia?1.997:sophia?1.83:1.812,panagia?1.992:2.221,mat,panagia);
  if(sophia)at(-5.927,0,2.176,0,bellTower);
 }
 function monastery(){
  // Kaya oyuntusunun üstünde yükselen taş kütleler ve iki teras.
  const rock=(x,z,w,d,h)=>{
   const n=7;
   const shape=Array.from({length:n},(_,j)=>[sin(j*tau/n)*w*(.871+.19*rnd()),h*(.709+.281*rnd()),cos(j*tau/n)*d*(.898+.133*rnd())]);
   const q=(j,top)=>[x+shape[j%n][0]*(top?.696:1),top?shape[j%n][1]:0,z+shape[j%n][2]*(top?.732:1)];
   const tones=[0x8e7765,0x766a5f,0x796e62,0x9e8c79,0x978878];
   for(let j=0;j<n;j++){
    const l=q(j,0),r=q(j+1,0),u=q(j+1,1),v=q(j,1);
    const mid=l.map((value,m)=>(value+r[m]+u[m]+v[m])/4);
    mid[0]+=(mid[0]-x)*.08;
    mid[2]+=(mid[2]-z)*.11;
    for(let [a,b] of [[l,r],[r,u],[u,v],[v,l]])face(a,b,mid,null,tones[(j+Math.floor(h*9))%tones.length]);
    face(v,u,[x,h,z],null,tones[(j+1)%tones.length]);
   }
  };
  for(let i=0;i<7;i++)rock(-4.881+i*1.593,-3.549,1.621,1.674,8.821-i*.527+rnd()*.619);
  for(let j=0;j<4;j++)for(let s of [-1,1])rock(s*4.86,-2.127+j*1.771,1.513,1.417,5.982-1.422*j+rnd()*.718);
  box(0,.641,.314,10.409,1.287,7.721,basalt);
  box(0,1.289,.339,10.071,.16,7.564,stone);
  box(0,2.38,-1.708,9.456,3.851,3.849,mortar);
  box(0,4.294,-1.651,9.578,.214,4.136,lightStone);
  at(-2.288,4.383,-2.003,0,()=>{
   box(0,1.041,0,3.355,2.078,2.156,grey);
   at(0,0,0,pi/2,()=>roof(0,2.085,0,2.695,3.736,.903,.5));
   door(0,.063,1.102,.766,1.235);
   arch(0,1.189,1.211,.97,.626,.144,.169,lightStone,true,false,10);
   for(let s of [-1,1]){
    box(s*1.081,1.115,1.09,.711,1.629,.061,0x8e4337);
    archWindow(s*1.081,.584,1.127,.468,1.019,lightStone);
    ring(s*1.081,1.302,1.166,.129,.023,brass,10,4,'xy');
   }
   cross(0,2.898,1.166,.549);
  });
  function lodge(x,y,z,w,h,d){
   box(x,y+h/2,z,w,h,d,pale);
   frame(x,y+h,z,w+.198,d+.288,1.598);
   for(let s of [-1,1]){
    at(x+s*(w/2+.124),y+h,z,s*pi/2,()=>archWindow(0,.424,0,.492,.826,timber,true,true));
    archWindow(x+s*w*.297,y+.378,z+d/2+.021,.427,.838,brick,true,true);
    box(x+s*w*.32,y+h*.542,z+d/2+.781,.122,h*1.1,.118,oak);
   }
   const b=z+d/2+.023;
   door(x,y+.03,b,.761,h-.3);
   panes(x,y+h+.449,b+.147,4,w*.232,.445,.846,timber,true,true);
   box(x,y+h,b+.418,w*.711,.121,.931,oak);
   box(x,y+h+.641,b+.832,w*.682,.072,.083,oak);
   for(let j=-5;j<=5;j++)box(x+j*w*.063,y+h+.336,b+.831,.056,.64,.06,timber);
   roof(x,y+h+1.62,z+.169,w+.873,d+1.141,.781,.266);
  }
  lodge(2.311,4.363,-1.993,3.701,1.449,2.216);
  lodge(1.204,1.341,1.378,6.282,1.48,1.71);
  steps(-3.741,1.302,.346,1.352,3.075,13,.207);
  beam([-4.424,4.656,.326],[-4.424,1.711,3.178],.242,grey);
  for(let s of [-1,1]){
   box(s*2.813,2.077,4.017,3.761,1.633,.312,mortar);
   box(s*2.813,2.904,4.017,3.837,.123,.37,baseStone);
  }
  portal(0,1.291,4.052,1.271,1.826);
  cross(0,3.234,4.081,.394,lightStone);
  steps(0,0,4.339,1.476,1.284,6,.211,grey);
  plants(-2.871,1.306,3.517,2.067,5);
  plants(-4.678,8.744,-3.546,1.176,4,0x696b34);
  for(let j=0;j<6;j++)for(let s of [-1,1])sphere(s*(5.013+.244*cos(j)),.286,.332+3.39*sin(j),.548,.592,.943,j%2?0x736b5d:0x8b7864,7,4);
 }
 function palace(){
  box(0,.741,0,15.448,1.496,11.535,grey);
  box(0,1.499,0,15.524,.163,11.621,baseStone);
  box(0,3.993,-3.981,13.819,4.921,3.184,pale);
  for(let s of [-1,1]){
   const x=s*6.255;
   box(x,4.282,-3.897,2.856,5.677,3.228,grey);
   box(x,7.414,-3.897,2.857,1.95,3.249,stone);
   belt(x,-3.897,2.86,3.246,[6.518,8.103],baseStone,.129);
   roof(x,8.429,-3.902,3.554,3.784,1.126,0);
   both(x,-3.897,2.856,3.228,()=>{
    panes(0,6.973,.019,3,.576,.356,.771,brick,true,true);
    archWindow(0,4.432,.02,.267,.813,baseStone);
   });
   box(x,2.736,1.912,2.736,5.434,7.139,mortar);
   box(x,.626,1.912,2.923,1.252,7.331,grey);
   panes(x,3.949,5.495,3,.549,.369,.894,brick,true,true);
   at(x,0,1.934,s*pi/2,()=>{
    panes(0,3.731,1.388,4,1.567,.421,.918,baseStone,true,true);
    panes(0,1.481,1.388,4,1.567,.204,.661,grey);
   });
   at(x,0,1.906,-s*pi/2,()=>{
    panes(0,3.73,1.39,4,1.517,.462,.988,brick,true,true);
    gallery(0,1.583,1.737,5.933,1.909,4,false,false);
   });
   at(x,0,1.91,pi/2,()=>roof(0,5.466,0,7.764,3.435,1.101,.31));
   box(s*3.015,2.116,5.099,3.895,4.226,.724,grey);
   box(s*3.015,4.244,5.101,3.971,.163,.781,baseStone);
   box(s*4.059,2.067,5.464,.469,4.132,.512,mortar);
   box(s*3.038,2.568,5.478,.116,.842,.061,black);
  }
  roof(0,6.497,-3.447,10.568,4.626,1.424,.5);
  gallery(0,1.561,-1.409,9.373,2.267,5,true,false);
  box(0,3.907,-1.79,9.846,.192,1.426,oak);
  box(0,5.164,-1.942,9.692,2.403,1.315,pale);
  for(let j=-1;j<=1;j++)panes(j*3.109,4.543,-1.281,3,.576,.428,1.103,brick,true,true);
  at(0,0,-5.591,pi,()=>panes(0,4.551,0,7,1.299,.634,1.197,brick,true,true));
  basin(0,1.584,1.409,1.122,false);
  box(0,2.371,5.101,2.317,4.74,.732,grey);
  portal(0,.424,5.524,1.581,2.877);
  steps(0,0,5.739,2.094,.429,2,.234);
  cross(0,3.741,5.686,.57,lightStone);
 }
 function zagnos(){
  // Taş kemerler iki uçta. Kısmen ahşap geçit 1467 onarımından öncedir.
  for(let s of [-1,1]){
   at(0,0,s*4.565,pi/2,()=>{
    passage(0,0,2.923,3.776,1.441,1.333,lightStone,true,grey);
    box(0,3.077,0,3.169,.346,3.897,grey);
    for(let t of [-1,1]){
     box(t*1.855,1.647,0,.862,3.296,3.839,grey);
     box(t*1.855,.343,0,1.039,.692,4.027,mortar);
     box(0,3.362,t*1.813,4.433,.254,.292,baseStone);
    }
   });
   for(let j=0;j<2;j++){
    const x=(j?1:-1)*1.374;
    beam([x,1.811,s*2.365],[x,2.994,s*1.06],.211,oak);
    box(x,3.097,0,.287,.292,5.711,timber);
   }
   for(let j=-5;j<=5;j++){
    const z=j*1.033;
    box(1.673*s,3.73,z,.129,.972,.133,oak);
    if(Math.abs(j)<3)box(1.673*s,3.117,z,.184,.206,.188,oak);
   }
   for(let y of [3.665,4.083])box(1.673*s,y,0,.082,.116,10.454,boards);
   box(0,3.042,s*1.013,3.681,.211,.259,oak);
  }
  for(let i=0;i<19;i++)box(0,3.255,(i-9)*.262,3.641,.152,.252,i%3?boards:oak);
 }
 return {'trabzon-sophia':()=>church(0),'trabzon-panagia':()=>church(1),'trabzon-eugenios':()=>church(2),
  'trabzon-monastery':monastery,'trabzon-palace':palace,'trabzon-bridge':zagnos};
}
