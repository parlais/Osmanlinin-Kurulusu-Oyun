// T03 · Edirne şantiyeleri ve üç küçük ibadet yapısı.
// Şantiyelerde bitmiş yapı planı ile yapımı süren üst örtü ayrıdır.
import {stone,baseStone,lightStone,oak,timber,brick,boards,slate,teal,brass} from '../geometri.mjs';
const {PI:pi,sin,cos}=Math;
export function edirne(k,p,h,s,c){
 const {at,box,beam,face,cyl,rod,ring}=k;
 const {arch,spandrel,door}=p;
 const {belt,panes,archWindow,gallery,canopy,canopyRow,portal,minaret,steps}=h;
 const {scaffold,supplies,leadDome,courses,vault}=c;
 function frame(x,z,w,d,H,yaw){
  at(x,0,z,yaw,()=>{
   box(0,.225,0,w+.214,.45,d+.259,baseStone);
   for(const a of [-1,1]){
    for(let y of [.491,H])box(0,y,a*d/2,w+.268,.18,.179,oak);
    for(let j=0;j<=4;j++){
     const u=(j/4-.5)*w;
     box(u,H/2,a*d/2,.164,H,.18,timber);
     if(j===0||j===4)beam([u,H-.913,a*d/2],[u+(2-j)*.421,H,a*d/2],.149,boards);
     beam([u,H,a*(d/2+.191)],[u,H+1.212,0],.143,oak);
    }
   }
   for(let j=0;j<=4;j++){
    const u=w*(j/4-.5);
    box(u,H,0,.139,.148,d+.32,oak);
    box(u,H+.602,0,.123,1.204,.126,timber);
   }
   box(0,H+1.183,0,w+.379,.17,.166,timber);
   for(const a of [-1,1])box(0,H+.602,a*(d*.25+.09),w+.256,.137,.149,boards);
  });
 }
 function palace(){
  // Alan temsilî olduğu için yalnız temel hatları ve iki ahşap iskelet.
  box(0,.032,0,14.856,.064,15.81,{...baseStone,base:0xbea47e,tint:0xe9ceae,size:4.276});
  for(const a of [-1,1]){
   box(7.029*a,.57,0,.654,1.14,15.203,stone);
   box(7.029*a,.297,0,.776,.594,15.278,baseStone);
   box(a*4.439,.692,7.361,5.555,1.384,.597,stone);
   box(a*1.881,.995,7.378,.616,1.99,.896,lightStone);
   for(let j=0;j<9;j++)box(7.032*a,1.235,(j-4)*1.666,.704,.19,1.638,j%2?stone:baseStone);
  }
  box(0,.743,-7.452,14.461,1.486,.603,stone);
  frame(-.832,-4.806,8.981,3.479,3.197,0);
  frame(4.536,1.481,6.633,3.029,2.582,pi/2);
  scaffold(-1.093,-2.391,6.054,3.66);
  scaffold(2.286,2.271,4.346,2.424,-pi/2);
  supplies(-4.317,3.996,.069);
  supplies(-4.764,.937,1.457);
  supplies(3.282,5.88,-.064);
  for(let j=0;j<3;j++)p.crate(-5.039+.896*j,.064,5.601,.86);
 }
 function old(){
  // Dört iç paye, dış duvar payandaları ve üçe üç kubbe dizisi.
  const step=4.449,H=4.466,A=step*1.5,depth=.816;
  box(0,.071,0,14.377,.142,14.377,baseStone);
  const pier=(x,z,w)=>{
   box(x,1.459,z,w,2.918,w,stone);
   box(x,.258,z,w+.215,.517,w+.214,baseStone);
   box(x,2.762,z,w+.142,.292,w+.146,lightStone);
  };
  for(let j=-1.5;j<=1.5;j++)for(let i=-1.5;i<=1.5;i++)pier(j*step,i*step,Math.abs(i*j)===.25?1.105:.862);
  for(let a of [0,pi/2])at(0,0,0,a,()=>{
   for(let j=-1.5;j<=1.5;j++)for(let i=-1;i<=1;i++){
    const x=i*step,z=j*step;
    if(Math.abs(j)<1){
     arch(x,2.758,z,3.573,1.547,.31,depth,lightStone,true,true,10);
     spandrel(x,2.758,z,3.601,1.547,depth-.076,stone,true);
    }else if(!i&&j>0&&a===0){
     h.passage(0,z,2.047,.775,2.277,1.093,lightStone,true);
     for(let t of [-1,1])box(1.495*t,1.762,z,.972,3.524,.772,stone);
     box(0,3.943,z,3.658,1.048,.771,stone);
    }else{
     box(x,H/2,z,3.659,H,.771,stone);
     at(x,0,z+Math.sign(j)*.396,j>0?0:pi,()=>{
      panes(0,.662,.003,2,1.727,.691,1.447,baseStone,true,true);
      panes(0,2.977,.003,2,1.711,.483,1.002,lightStone);
     });
    }
    box(x,H,z,step,.155,Math.abs(j)<1?.862:.978,baseStone);
   }
  });
  for(let j=-1.5;j<=1.5;j++)for(let i=-1.5;i<=1.5;i++)box(j*step,3.647,i*step,.871,1.654,.871,stone);
  for(let j=-1;j<=1;j++){
   box(j*step,H-.07,-step,step,.286,step,stone);
   leadDome(j*step,H,-step,2.052,1.431,.396,false);
   cyl(j*step,H+.151,0,2.067,.306,lightStone,8,2.155,false);
   arch(j*step,H+.211,0,4.161,1.661,.131,.127,timber,false,false,8);
  }
  scaffold(-4.702,A+.896,4.509,5.218);
  scaffold(A+.889,1.597,7.374,4.957,pi/2);
  supplies(4.499,A+1.392);
  supplies(-A-1.074,.326,pi/2);
 }
 function windows(x,z,w,d,H,n,front=false,sidesOnly=false){
  h.both(x,z,w,d,(_,sign,side)=>{
   if(!side&&(sidesOnly||!front&&sign===1))return;
   const span=(side?d:w)/n;
   panes(0,.787,.018,n,span,.692,1.334,lightStone,true,true);
   panes(0,H-1.59,.018,n,span,.408,1.019,baseStone,true,true);
   for(let j=0;j<n;j++)arch((j-(n-1)/2)*span,1.926,.051,1.024,.644,.103,.178,brick,true,true,8);
  });
 }
 function porch(w,z,depth,count,H,domes=true){
  box(0,.196,z+depth/2,w+.631,.392,depth+.592,baseStone);
  gallery(0,.38,z+depth,w,H,count,true,true);
  box(0,H+.431,z+depth/2,w+.393,.214,depth+.353,lightStone);
  if(domes)canopyRow(0,H+.555,z+depth/2,count,w/count,Math.min(w/count,depth)*.465);
  steps(0,0,z+depth+.306,3.137,.393,3,.238);
 }
 function sah(){
  courses(0,-1.411,7.899,7.86,5.682,s.honey,[.109,.44,.484,.835,.88]);
  windows(0,-1.411,7.899,7.86,5.681,3);
  leadDome(0,5.681,-1.411,3.647,2.649,1.052);
  courses(0,3.896,7.907,2.833,3.754,s.honey,[.199,.764,.88]);
  // Kuzeyde yan yana iki aynalı tonoz. Ortaları düz, dört kenar eğimli.
  for(let j of [-1,1])at(j*1.971,3.757,3.896,0,()=>{
   const corner=(i,top)=>[(i===0||i===3?-1:1)*(top?.993:1.966),top?.986:0,(i<2?1:-1)*(top?.481:1.419)];
   for(let n=0;n<4;n++){
    const next=(n+1)%4;
    face(corner(n,false),corner(next,false),corner(next,true),corner(n,true),slate);
    beam(corner(n,false),corner(n,true),.061,h.trim);
   }
   box(0,.991,0,2.013,.065,1.014,slate);
  });
  panes(0,1.219,5.328,2,3.711,.755,1.634,baseStone,true,true);
  at(3.957,0,3.896,pi/2,()=>door(0,.022,.018,1.144,1.942,true));
  // Doğu cephesinin kuzey ucu. Yerel -X dışa, +Z kuzeye bakar.
  at(-4.023,0,3.896,-pi/2,()=>{
   box(0,1.996,0,2.721,3.992,.362,lightStone);
   box(0,4.063,0,2.973,.156,.551,baseStone);
   for(let a of [-1,1]){
    box(a*1.148,2.121,.196,.144,3.678,.101,teal);
    box(a*.886,1.364,.213,.132,2.412,.178,baseStone);
    for(let j=0;j<14;j++)box(a*1.149,.436+j*.249,.263,.079,.076,.017,brass);
   }
   box(0,3.894,.212,2.411,.142,.108,teal);
   archWindow(0,.204,.188,1.444,2.561,baseStone,true);
   arch(0,2.384,.248,1.71,1.146,.127,.221,teal,false,true);
   door(0,.201,.269,1.284,1.949,false,true);
   steps(0,0,.492,2.811,.213,2);
  });
  minaret(4.408,2.426,11.837,1,lightStone,.342,'ring');
 }
 function beylerbeyi(){
  courses(0,-.438,6.118,6.374,5.852,s.honey);
  // Öndeki aydınlık feneri arkasında küçük sekiz dilimli kubbe ve
  // üç yüzlü mihrap çıkmasının dilimli yarım tonozu ayrı okunur.
  courses(0,-4.822,5.501,3.237,4.477,s.honey);
  windows(0,-4.822,5.501,3.237,4.477,2,false,true);
  cyl(0,4.561,-4.887,1.724,.241,stone,8);
  canopy(0,4.711,-4.887,1.869,1.189,true,false,16);
  s.apse(0,-6.391,2.391,4.091,1.087,3,s.honey,slate,false);
  at(0,0,-6.382,pi,()=>canopy(0,4.116,0,2.277,.993,false,true,16));
  for(let j of [-1,1]){
   courses(j*4.898,.445,3.752,4.616,3.954,s.honey);
   leadDome(j*4.898,3.966,.444,1.787,1.342,.344,false);
   at(j*6.774,0,.444,j*pi/2,()=>panes(0,.997,.018,2,1.889,.723,1.607,brick,true,true));
   at(j*4.896,0,-1.865,pi,()=>panes(0,.996,.02,2,1.545,.673,1.399,brick,true,true));
   panes(j*4.899,1.038,2.769,2,1.58,.734,1.544,lightStone,true,true);
   archWindow(j*2.071,1.223,2.765,.654,1.501,brick,true,true);
   at(j*3.062,0,-.438,j*pi/2,()=>panes(0,4.299,.012,3,1.85,.463,1.072,brick,true,true));
  }
  portal(0,.383,2.817,1.531,2.97);
  panes(0,4.276,2.762,3,1.607,.537,1.115,brick,true,true);
  porch(13.116,2.768,2.542,5,2.842);
  h.drum(0,5.856,-.438,2.893,.995,12,stone,brick);
  h.canopy(0,6.871,-.438,2.954,2.288,false,false,24);
  h.drum(0,9.065,-.438,.656,.828,8,lightStone,baseStone);
  h.coneRoof(0,9.891,-.438,.756,.504,8);
  minaret(-6.33,-2.292,13.372,1,lightStone,.352);
 }
 function hadis(){
  courses(0,-1.541,10.961,10.206,5.762,lightStone,[.466,.937]);
  windows(0,-1.541,10.961,10.206,5.751,4);
  leadDome(0,5.781,-1.541,4.785,3.354,1.323);
  for(const j of [-1,1]){
   panes(3.388*j,1.141,3.593,2,1.749,.713,1.617,baseStone,true,true);
   vault(3.554*j,3.651,5.381,3.513,3.727,1.397,slate,lightStone);
  }
  portal(0,.398,3.667,1.571,3.107);
  panes(0,4.405,3.593,3,1.636,.417,.926,baseStone);
  porch(10.679,3.603,3.451,3,3.101,false);
  leadDome(0,3.627,5.32,1.646,1.246,.266,false);
  minaret(-5.945,3.107,12.738,1,lightStone,.39);
 }
 function stump(x,z,tall=false){
  const r=tall?.667:.526,H=tall?7.972:1.883;
  box(x,1.501,z,1.671,3.002,1.671,stone);
  cyl(x,3.262,z,.994,.571,baseStone,8,r);
  cyl(x,H/2+3.541,z,r,H,lightStone,16);
  cyl(x,H+3.539,z,r+.057,.107,stone,16);
  cyl(x,H+3.605,z,r*.666,.03,0x4a382e,16);
  if(!tall)return;
  const q=(i,j)=>[x+(r+.012)*sin(i*pi/8),3.612+j*.387,z+(r+.012)*cos(i*pi/8)];
  for(let a of [-1,1])for(let j=0;j<20;j++)for(let i=0;i<16;i++)if((j-i*a)%4===0){
   face(q(i,j),q(i+a,j+1),q(i+a,j+1.365),q(i,j+.365),0xa73e21);
  }
  for(const j of [0,.5,1,1.5])at(x,0,z,j*pi,()=>{
   box(0,H+3.775,.478,.131,.537,.094,oak);
   box(0,H+3.88,.477,.972,.162,.116,timber);
  });
 }
 function three(){
  courses(0,-4.501,15.153,6.541,4.174,lightStone,[.702]);
  leadDome(0,4.189,-4.501,3.218,2.384,.842);
  for(const j of [-1,1]){
   for(let i of [-1,1])leadDome(j*4.921,4.176,-4.498+i*1.589,1.449,1.086,.337,false);
   for(let i of [-1,1])at(j*7.589,0,-4.523+i*1.576,j*pi/2,()=>panes(0,.861,.022,2,1.274,.591,1.296,baseStone,true,true));
   panes(j*4.438,.884,-1.209,3,1.669,.586,1.31,baseStone,true,true);
   at(j*6.61,0,3.239,j*pi/2,()=>{
    box(0,.969,.768,8.176,1.938,.396,stone);
    gallery(0,.179,0,8.197,2.537,5,false,true);
    box(0,2.754,.371,8.406,.176,1.041,baseStone);
    for(let i=-3;i<=3;i++)box(i*1.151,2.54,.876,.132,.593,.141,oak);
   });
   stump(j*7.249,-1.491,j===1);
   stump(j*7.237,7.311);
  }
  at(0,0,-7.786,pi,()=>{
   panes(0,.711,.014,8,1.732,.708,1.328,baseStone,true,true);
   panes(0,2.697,.013,7,1.789,.418,.871,baseStone);
  });
  portal(0,.172,-1.188,1.449,2.456);
  box(0,.085,3.457,14.983,.169,8.984,stone);
  gallery(0,.174,.284,12.945,2.764,7);
  box(0,3.01,-.436,13.435,.181,1.876,lightStone);
  canopyRow(-3.729,3.158,-.43,4,1.864,.828);
  for(let j of [-1,1])for(let i=0;i<4;i++){
   const x=j*(1.46+1.56*i),H=2.692-i*.351;
   box(x,H/2,7.227,.414,H,.488,stone);
   box(x,H,7.227,.562,.206,.569,baseStone);
  }
  scaffold(7.185,-.163,2.481,9.733,0,2,5);
  scaffold(8.593,-2.097,3.516,9.733,pi/2,2,5);
  scaffold(-1.154,7.882,4.987,3.394);
  supplies(-3.736,3.719,-.085);
  supplies(4.803,5.832,pi/2);
  // Halatlı ahşap kaldırma düzeneği.
  at(3.384,0,1.457,-.399,()=>{
   box(0,3.534,0,.23,7.068,.23,timber);
   beam([-.593,6.768,0],[2.091,7.099,0],.157,oak);
   beam([0,4.871,0],[1.656,7.002,0],.139,oak);
   for(let a of [-1,1])beam([0,2.452,0],[0,.171,a*.925],.174,oak);
   ring(1.982,7.051,0,.137,.031,0x705533,8,4,'xy');
   rod([2.094,7.041,0],[2.094,2.868,0],.023,0xa97f49,6);
   for(let i of [-1,1])rod([2.094,2.868,0],[2.094+i*.429,2.258,0],.029,0xa97f49,6);
   box(2.094,2.261,0,1.024,.127,.723,oak);
   box(2.094,2.484,0,.717,.339,.646,lightStone);
  });
 }
 return {'edirne-first-site':palace,'edirne-old-site':old,'edirne-sahmelek':sah,
  'edirne-beylerbeyi':beylerbeyi,'edirne-hadis':hadis,'edirne-three-site':three};
}
