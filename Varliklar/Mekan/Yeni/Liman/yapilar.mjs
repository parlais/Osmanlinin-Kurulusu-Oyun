// Y07, Y08 ve Y09. Kiliselerin girişi +Z, apsisleri -Z tarafındadır.
// Özgün ölçüler ve hangi ayrıntıların yorum olduğu olcek.mjs içinde.
import {stone,baseStone,lightStone,brick,plaster,oak,boards,timber,iron,brass,cream,black,linen} from '../../geometri.mjs';
import {limestone,ashlar,clay} from '../../Kiyi/ortak.mjs';
const {PI,sin,cos}=Math;
export function landmarks(k,p,h,s,e){
 const {at,box,cyl,rod,beam,face,panel,sphere,ring}=k;
 const {door,arch,spandrel,column,lean,roof}=p;
 const {gable,apse,pointed,portal,facetRoof,russet,pale}=s;
 const {archWindow,belt,steps}=h;
 const gold=0xb98548;
 function cross(x,y,z,a){
  box(x,y+.48*a,z,.136*a,.965*a,.128*a,pale);
  box(x,y+.61*a,z,.676*a,.129*a,.151*a,pale);
  box(x,y+.078*a,z,.32*a,.174*a,.263*a,baseStone);
  for(const [u,b] of [[-.308,.614],[.308,.614],[0,.911]])
   box(x+u*a,y+b*a,z,.192*a,.19*a,.134*a,pale);
 }
 function bell(x,y,z,r){
  // Asılı bronz çanın ağzı açık. Tokmak ve taşıyıcı iki ayrı parça.
  cyl(x,y-.152*r,z,r*.495,1.23*r,0x895630,10,r*.396,false);
  cyl(x,y-.97*r,z,r*.853,.75*r,0xb48448,10,r*.522,false);
  cyl(x,y-1.39*r,z,r,.223*r,0x5e3b26,10,r*.878,false);
  cyl(x,y-1.23*r,z,r*.1,1.15*r,iron,6);
  sphere(x,y-1.681*r,z,r*.202,r*.197,r*.202,brass,7,3);
  box(x,y+.46*r,z,r*2.2,r*.263,r*.32,timber);
 }
 function ribbedDoor(w,hgt,z,levels=2,y=.16){
  const spring=y+1.72,rise=hgt-1.69;
  archWindow(0,y,z+.003,w,hgt,pale,true);
  door(0,y,z+.021,w-.167,1.663,false,true);
  for(let i=0;i<levels;i++){
   const a=.147*i;
   arch(0,spring,z+.09+.08*i,w+2*a,rise+a,.124,.18,pale,false,false,12);
   for(const side of [-1,1]){
    const x=(w*.5+a+.054)*side;
    cyl(x,(spring+y)/2,z+.133+i*.069,.072,spring-y,lightStone,7);
    for(const yy of [spring-.089,y+.099])box(x,yy,z+.127+i*.065,.18,.175,.258,baseStone);
   }
  }
 }
 function wingRoof(x,y,z,d,w,rise,side,mat){
  at(x,y,z,side*PI/2,()=>{
   lean(0,0,.091,d+.26,w+.136,rise,russet);
   for(const a of [-1,1]){
    const v=a*d/2;
    face([v,-.09,-w*.5],[v,-.09,w*.5],[v,rise,-w*.5],null,mat);
    beam([v+a*.029,-.039,w*.5+.045],[v+a*.029,rise-.07,-w*.5],.105,pale);
   }
  });
 }
 function gallery(x,y,z,n,w,d,rise){
  // İki farklı Venedik penceresi. Taş şebekenin arkasında koyu cam var.
  const step=w/n;
  for(let i=0;i<n;i++){
   const u=x+(i-(n-1)/2)*step;
   pointed(u,y,z,step*.862,d,false,pale);
   if(i)box(u-step/2,y+d*.402,z+.048,.079,d*.834,.115,lightStone);
  }
  arch(x,y+d*.727,z+.049,w+.111,rise,.11,.122,lightStone,false,true,10);
  for(let i=0;i<n-1;i++)
   s.oval(x+(i-(n-2)/2)*step,y+d+.032,z+.069,.102,.102,.063,pale,8);
  box(x,y-.045,z+.039,w+.434,.118,.208,lightStone);
 }
 function upperBell(y,z,level){
  for(const side of [-1,1])box(side*.522,y+.534,z,.253,1.509,.473,limestone);
  spandrel(0,y+1.184,z,.809,.398,.436,limestone);
  arch(0,y+1.184,z,.8,.42,.136,.499,pale,false,false,9);
  gable(0,y+1.745,z,1.432,.546,.444,limestone,russet,.102);
  if(level===1){
   bell(0,y+1.196,z,.317);
   cross(0,y+2.139,z,.574);
  }
 }
 function repairs(z,w){
  // İki sıra ayrı tahta döşeme, çatallı dayamalar ve bağlı dikmeler.
  for(let i=0;i<=4;i++){
   const x=(i-2)*w/4;
   for(const j of [.27,1.23])cyl(x,2.805,z+j,.067,5.61,timber,6,.059);
   for(const y of [1.89,4.42]){
    box(x,y-.152,z+.747,.124,.162,1.16,boards);
    beam([x,y-.804,z+.271],[x,y-.163,z+1.14],.092,oak);
    if(i<4)beam([x,y+.083,z+1.201],[x+w/4,y-1.534,z+1.201],.105,boards);
   }
  }
  for(const y of [1.89,4.42]){
   for(let j=0;j<4;j++)box(0,y,z+.341+j*.217,w+.42,.096,.207,j%3?boards:oak);
   box(0,y+.638,z+1.24,w+.145,.091,.114,oak);
  }
  for(let i=0;i<3;i++)box(-2.43,.118+.172*i,z+1.112,1.05,.163,.214,lightStone);
 }
 function basilica(venice,level){
  const w=venice?8.32:9.72,mid=venice?4.25:5.08,d=venice?12.43:14.66;
  const facade=d/2,top=venice?6.814:6.299,bottom=venice?3.87:4.082;
  const mat=venice?limestone:stone,rise=venice?1.433:1.462;
  box(0,bottom/2,0,w,bottom,d,mat);
  box(0,(top+bottom-.063)/2,0,mid,top-bottom+.135,d,mat);
  box(0,.145,0,w+.168,.291,d+.168,baseStone);
  gable(0,top,0,mid,d,rise,mat);
  for(const a of [-1,1]){
   const width=(w-mid)*.5;
   wingRoof(a*(w+mid)*.25,bottom+.057,0,d,width,1.118,a,mat);
   at(a*w*.5,0,0,a*PI/2,()=>{
    const n=venice?5:6;
    for(let i=0;i<n;i++){
     const u=d*((i+.5)/n-.5);
     if(venice){
      pointed(u,1.437,0,.558,1.762,true);
      pointed(u,5.414,-width,.499,1.113,false);
     }else{
      archWindow(u,1.823,0,.661,1.631,lightStone,true,true);
      archWindow(u,5.268,-width,.555,.845,pale);
     }
    }
    for(let j=0;j<=n;j++){
     const x=(d-.34)*(j/n-.5);
     box(x,1.665,.142,.291,3.33,.462,mat);
     box(x,.188,.151,.396,.371,.611,baseStone);
     beam([x,3.26,.394],[x,3.633,.054],.381,pale,.152);
     if(venice&&j>0&&j<n)box(x,5.893,-width+.055,.207,1.577,.211,lightStone);
    }
    box(0,bottom-.076,0,d+.1,.134,.189,pale);
    box(0,top-.069,-width+.017,d+.073,.138,.116,pale);
   });
   const xx=a*(mid*.5-.049);
   box(xx,(top-.263)/2,facade+.072,.288,top-.263,.277,pale);
   box(xx,.25,facade+.08,.414,.511,.395,baseStone);
   if(venice)pointed(a*(mid+w)*.25,1.24,facade,.628,1.863);
  }
  for(const a of [-1,0,1]){
   const t=a?1.069:venice?1.482:1.832;
   apse(a*(venice?2.814:3.368),-facade+.078,t,venice?(a?3.19:4.06):(a?3.44:4.38),a?.731:1.03,5,mat,russet,false);
  }
  if(venice){
   for(const y of [2.36,3.811,5.98])box(0,y,facade+.012,mid-.112,.144,.073,clay);
   gallery(0,4.132,facade+.071,3,1.64,1.64,1.051);
   portal(0,.164,facade+.047,1.542,2.955,true);
   upperBell(top+rise-.079,-facade+.753,level);
  }else{
   for(const i of [-1,0,1])archWindow(i*1.23,i?4.297:4.086,facade,.526,i?1.243:2.041,pale,true,false);
   ribbedDoor(1.934,2.68,facade,3);
   if(level===3)repairs(facade,6.35);
  }
  if(level!==2)cross(0,top+rise-.036,facade,.89);
  else {
   // Minare ve ikinci kubbe eklemeden ilk kullanım evresini belirt.
   for(const a of [-1,1]){
    box(a*1.687,1.688,facade+.219,.328,.866,.126,ashlar);
    box(a*1.687,1.688,facade+.296,.209,.748,.056,lightStone);
   }
   box(0,.101,facade+.629,2.215,.193,.811,limestone);
   box(.023,.21,facade+.612,1.987,.025,.593,linen);
  }
  if(level!==3)steps(0,0,facade+.263,2.826,.194,2,.222);
 }
 function bailo(){
  // Güney kanadı geniş bir salon, dereceli L planlı revak ise meydana açılır.
  const width=11.65,d=4.601,H=6.787;
  box(0,.079,-1.514,width+.395,.158,d+.332,ashlar);
  box(0,1.76,-2.489,width,3.482,2.674,limestone);
  box(0,5.02,-1.514,width,3.541,d,limestone);
  box(4.21,1.718,2.313,1.765,3.399,4.562,limestone);
  box(3.728,5.029,2.672,4.191,3.528,3.879,limestone);
  box(3.758,.077,2.641,4.347,.154,4.142,ashlar);
  const row=(x,z,yaw,w,n)=>{
   at(x,.134,z,yaw,()=>{
    const step=w/n;
    for(let i=0;i<=n;i++){
     const u=step*(i-n*.5);
     column(u,.014,0,1.887,.167);
     for(const side of [-1,1]){
      beam([u,1.532,.072],[u+side*.18,1.794,.118],.096,lightStone);
      sphere(u+side*.147,1.721,.158,.085,.105,.073,lightStone,5,2);
     }
     if(i<n){
      const v=u+step*.5;
      spandrel(v,1.879,0,step,1.118,.311,limestone,true);
      arch(v,1.879,.018,step-.198,1.111,.144,.485,pale,false,true,10);
      gallery(v,4.009,.186,i===2?3:2,1.364,1.641,1.037);
     }
    }
    for(let y of [3.205,5.811])box(0,y,.134,w+.138,.115,.214,clay);
    box(0,3.354,.143,w+.37,.179,.256,pale);
   });
  };
  row(-1.95,.606,0,7.351,4);
  row(1.813,2.68,-PI/2,3.506,2);
  door(-2.27,.171,-1.121,1.268,2.085,false,true);
  for(let i of [-4.54,.127,2.01])archWindow(i,.942,-1.14,.594,1.127,pale,true,true);
  at(0,0,-3.819,PI,()=>{
   for(let i=-2;i<=2;i++)gallery(i*2.22,4.02,.024,2,1.349,1.648,1);
   for(const i of [-2,-1,1,2])archWindow(i*2.147,1.115,.011,.507,1.107,pale);
   door(0,.028,.026,1.405,2.298);
  });
  for(const [x,z,angle,n] of [[-5.83,-1.604,-PI/2,2],[5.831,.457,PI/2,4],[3.77,4.611,0,2]]){
   at(x,0,z,angle,()=>{
    for(let i=0;i<n;i++){
     const u=(i-(n-1)/2)*1.928;
     gallery(u,4.118,0,2,1.284,1.563,.95);
     archWindow(u,1.071,0,.576,1.123,lightStone,true,true);
    }
   });
  }
  for(const y of [3.403,6.382]){
   box(0,y,-1.514,width+.097,.164,d+.076,clay);
   box(3.728,y+.013,2.672,4.275,.157,3.945,clay);
  }
  roof(0,H,-1.514,12.234,5.14,1.68,.321,russet);
  at(3.742,H+.012,1.741,PI*.5,()=>roof(0,0,0,6.349,4.758,1.533,.245,russet));
 }
 function khachkar(x,y,z,w){
  at(x,y,z,0,()=>{
   box(0,.076,0,.742,1.422,.107,baseStone);
   box(0,.076,.077,.646,1.329,.092,lightStone);
   box(0,.076,.141,.476,1.111,.068,ashlar);
   cross(0,-.356,.178,.65);
   for(const i of [-1,1])beam([0,-.364,.212],[i*.222,-.18,.217],.052,lightStone);
   s.oval(0,.419,.225,.098,.105,.047,pale,8);
  },w);
 }
 function armenian(angels){
  const d=angels?9.41:8.976,f=d*.5,w=angels?7.54:7.04;
  const H=angels?3.473:4.924,mat=angels?limestone:stone;
  box(0,H/2,0,w,H,d,mat);
  box(0,.18,0,w+.151,.36,d+.137,baseStone);
  for(let i of [-1,0,1]){
   apse(i*2.236,-f+.047,i?1.074:1.186,i?2.873:3.254,i?.713:.877,5,mat,russet,false);
  }
  if(!angels){
   gable(0,H,0,w,d,1.776,mat);
   ribbedDoor(1.472,2.728,f,2);
   for(let i of [-1,1]){
    khachkar(2.061*i,1.811,f,.987);
    for(let j=-1;j<=1;j++)at(i*w/2,0,j*2.618,i*PI/2,()=>{
     if(!j)khachkar(.038,1.404,0,.864);
     archWindow(0,2.846,0,.474,1.219,lightStone,true);
    });
   }
   for(let i=0;i<8;i++){
    const r=1.115,theta=(i+.5)*PI/8;
    s.oval(r*cos(theta),1.88+r*sin(theta),f+.328,.059,.063,.036,0xe9ceb4,7);
   }
   cross(0,4.414,f+.104,1.121);
  }else{
   box(0,4.392,0,4.826,1.939,d,mat);
   gable(0,5.343,0,4.83,d,1.61,limestone);
   for(let side of [-1,1])wingRoof(side*3.09,3.462,0,d,1.422,.911,side,mat);
   const z=-1.771;
   cyl(0,6.849,z,1.525,2.854,limestone,8);
   for(let yy of [6.315,8.25])cyl(0,yy,z,1.615,.153,lightStone,8);
   for(let i=0;i<8;i++)at(0,0,z,(i+.5)*PI/4,()=>{
    archWindow(0,6.852,1.418,.412,1.178,lightStone,true);
    arch(0,7.516,1.448,.94,.522,.102,.098,lightStone,false,false,7);
   });
   facetRoof(0,8.363,z,1.727,1.992,8);
   sphere(0,10.37,z,.131,.158,.131,brass,7,3);
   const x=-2.96,b=2.581;
   box(x,2.961,b,1.898,5.921,1.773,limestone);
   box(x,5.832,b,1.987,.264,1.855,pale);
   for(let i=0;i<6;i++)at(x,5.925,b,i*PI/3,()=>{
    cyl(0,.497,.701,.105,1.091,lightStone,7);
    cyl(0,.916,.701,.158,.181,pale,7);
    at(0,0,0,PI/6,()=>arch(0,.946,.61,.62,.39,.103,.211,lightStone,false,false,7));
   });
   cyl(x,7.365,b,.87,.152,lightStone,6);
   facetRoof(x,7.475,b,1.028,1.034,6);
   bell(x,7.155,b,.328);
   for(let side of [-1,1])at(side*w/2,0,0,side*PI/2,()=>{
    for(let j=-1;j<=1;j++)archWindow(j*2.725,1.067,0,.481,1.292,pale,true,true);
   });
   ribbedDoor(1.38,2.536,f,2);
   for(let side of [-1,1])khachkar(side*1.775,1.613,f,.609);
   archWindow(0,3.522,f,.49,1.157,pale,true);
   cross(0,4.947,f+.049,.913);
  }
  steps(0,0,f+.391,2.566,.196,2,.181);
 }
 function pietro(){
  const plastered={...plaster,base:0xe7c294,tint:0xf4d9ae,size:1.86};
  const w=3.178,d=6.774;
  box(0,1.511,0,6.594,3.019,6.381,plastered);
  box(0,.144,0,6.667,.288,6.61,ashlar);
  for(let a of [-1,1])for(let b of [-1,1]){
   at(a*2.387,3.046,b*2.33,a*PI/2,()=>lean(0,0,0,1.893,1.872,.74,russet));
  }
  for(const t of [0,PI/2])at(0,0,0,t,()=>{
   const H=t?4.375:4.409;
   box(0,2.175,0,w,4.444,d,plastered);
   gable(0,H,0,w,d,1.024,plastered,russet,.142);
   for(let i of [-1,1])at(0,0,i*d/2,i<0?PI:0,()=>{
    arch(0,2.51,.038,2.456,1.228,.132,.112,clay,false,false,12);
    for(const a of [-1,1])box(1.461*a,2.517,.034,.301,.128,.097,brick);
    if(t)archWindow(0,1.421,0,.538,1.448,lightStone,true);
   });
  });
  for(let i of [-1,0,1])apse(i*2.158,i?-3.173:-3.324,i?1.034:1.134,i?2.864:3.36,.937,7,plastered,russet,false);
  cyl(0,5.604,0,1.846,2.872,plastered,16);
  for(let i=0;i<4;i++)at(0,0,0,i*PI/2,()=>{
   archWindow(0,5.647,1.853,.468,1.029,pale,true,false);
   arch(0,6.461,1.896,.524,.276,.149,.121,lightStone,false,false,9);
  });
  cyl(0,6.989,0,1.993,.166,brick,16);
  const pt=(i,t,dr=0)=>{
   const a=i*PI/14,v=t*PI/2,r=(1.986+dr)*cos(v);
   return [r*sin(a),7.086+1.23*sin(v),r*cos(a)];
  };
  for(let j=0;j<28;j++)for(let r=0;r<5;r++){
   const q=i=>pt(i,r/5),top=i=>pt(i,(r+1)/5);
   face(q(j),q(j+1),top(j+1),r<4?top(j):null,russet,[[.04,.14*r],[.243,.14*r],[.206,.14*r+.154],[.04,.14*r+.154]],j%2?.924:1);
   if(!(j%2))face(pt(j-.098,r/5,.019),pt(j+.098,r/5,.019),pt(j+.092,(r+1)/5,.019),r<4?pt(j-.092,(r+1)/5,.019):null,0xb95831);
  }
  sphere(0,8.334,0,.122,.154,.122,gold,8,3);
  archWindow(0,.077,d/2,1.296,2.246,lightStone,true);
  door(0,.075,d/2+.009,1.126,1.646,false,true);
  arch(0,1.731,d/2+.107,1.327,.707,.177,.156,pale);
 }
 return {
  'euripus-church':level=>basilica(true,level),
  'euripus-bailo':bailo,
  'caffa-sarkis':()=>armenian(false),
  'caffa-angels':()=>armenian(true),
  'otranto-cathedral':level=>basilica(false,level),
  'otranto-pietro':pietro
 };
}
