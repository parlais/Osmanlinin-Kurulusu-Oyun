// M03 ve M04 • Sahil, şehir dokusu ve savunma
import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,scarlet,teal,rug,brick,slate,brass,iron,umber,black,cream} from './geometri.mjs';
const pi=Math.PI,tau=pi*2,sin=Math.sin,cos=Math.cos;
export function city(k,p,level){
 const {at,box,face,panel,beam,rod,cyl,sphere,ring,pick,rnd}=k;
 const {roof,lean,frame,window,door,arch,spandrel,column,arcade,dome,pennant,barrel,sack,pot,crate,table,awning,stall,chimney,oven,fence,scroll}=p;
 function crane(x,y,z,rot,bundle=true){
  at(x,y,z,rot,()=>{
   cyl(0,.341,0,.527,.682,oak);ring(0,.551,0,.526,.05,iron);
   cyl(0,2.092,0,.187,4.184,timber,9);
   beam([-.516,3.328,0],[2.596,4.259,0],.245,boards);
   beam([0,1.859,0],[1.751,3.939,0],.196,oak);
   for(const a of [-1,1])beam([0,.891,a*.611],[0,2.311,0],.161,oak);
   for(const h of [1.101,2.241,2.406,3.221,3.752])cyl(0,h,0,.231,.077,iron);
   for(const dir of [-1,1])rod([0,3.984,dir*.188],[2.45,4.309,dir*.112],.025,umber);
   rod([2.409,3.986,-.112],[2.409,3.986,.112],.171,iron,10);
   for(const u of [2.355,2.463])cyl(u,3.186,0,.021,1.582,0xb28446,5);
   ring(2.413,2.328,0,.091,.03,iron,9,4,'xy');
   if(bundle){
    crate(2.413,.959,0,1.072);
    for(const i of [-1,1])for(const j of [-1,1])rod([2.413,2.248,0],[2.413+i*.469,1.826,j*.418],.027,0xb88345,5);
   }
  });
 }
 function dock(){
  const deck=.814;
  box(0,.28,-3.583,7.574,.562,2.762,stone);
  for(const x of [-2.934,0,2.934])box(x,.469,.24,.299,.356,9.083,timber);
  for(let i=0;i<28;i++)box(0,.711,-4.715+.342*i,6.748,.206,.334,i%4?boards:oak);
  for(const i of [-1,1])for(let j=0;j<5;j++){
   const x=i*3.347,z=-4.157+j*2.142;
   cyl(x,.699,z,.194,1.398,timber,9);
   for(const yy of [1.139,1.214])ring(x,yy,z,.194,.031,0xdeae63,9,4);
   if(j<4)beam([x,0,z],[x,.591,z+2.142],.174,oak);
  }
  crane(-1.43,deck,1.357,-.282,level>1);
  box(.582,2.083,-4.237,4.22,2.534,.228,boards);
  for(const i of [-1,1]){
   box(.582+1.956*i,2.056,-2.788,.191,2.483,2.91,boards);
   box(.582+1.81*i,2.243,-1.411,.168,2.879,.168,timber);
  }
  roof(.582,3.475,-2.85,4.683,3.809,1.021);
  at(.584,deck,-.661,0,()=>awning(0,2.103,0,3.835,1.294,scarlet));
  for(let j=0;j<3;j++){crate(1.704-.889*j,deck,-2.713,.824);barrel(2.42,deck,1.51+.828*j,.968)}
  for(const r of [.367,.295,.218,.149])ring(-.204,deck+.037,3.553,r,.033,0xba8c51,15);
  if(level>1){barrel(-2.491,deck,-3.665);crate(-2.21,deck,-2.697,.871)}
  if(level===3){
   pennant(-2.917,deck,-4.228,4.93,1.283);
   for(let z of [3.768,-3.863])for(const x of [-3.19,3.19]){
    cyl(x,1.255,z,.08,.971,oak,8);
    cyl(x,1.938,z,.173,.439,0xffbc54,6);
    cyl(x,2.275,z,.267,.255,brass,6,.043);
    for(let j=0;j<6;j++)box(x+.171*cos(j*pi/3),1.929,z+.171*sin(j*pi/3),.027,.452,.027,iron);
   }
  }
 }
 function shipyard(){
  box(-.224,.086,-.244,11.227,.172,10.427,baseStone);
  at(-.576,.172,-.553,0,()=>{
   for(const s of [-1,1])for(let j=0;j<4;j++){
    const z=-4.119+j*2.749,x=3.941*s;
    box(x,.343,z,.718,.686,.718,stone);box(x,2.767,z,.325,4.713,.325,timber);
    beam([x,3.991,z],[x-s*1.171,5.11,z],.211,oak);
    beam([x,4.997,z],[0,6.816,z],.192,boards);
    if(j<3)beam([x,3.91,z],[x,5.068,z+1.162],.198,oak);
    if(s===1)box(0,5.081,z,8.119,.241,.233,oak);
   }
   for(const s of [-1,1])box(s*3.971,5.069,0,.253,.249,9.354,timber);
   // Çatı ve kaplama gövde iskeletinden tamamlanmış tekneye doğru ilerler.
   const length=[0,5.232,7.861,9.973][level];
   at(0,5.127,-4.986+length/2,pi/2,()=>roof(0,0,0,length,9.152,2.159));
   box(0,6.824,0,.219,.236,8.734,oak);
   box(0,.735,.623,.234,.227,9.431,timber);
   // Her kaburga omurgaya oturur. Omuzlar baş ve kıçta daralır.
   function hull(i,s,j){
    const t=i/12,u=j/6,v=(2*t-1)**2;
    return [s*(.054+2.331*sin(u*1.325)*(1-.827*v)),.706+2.355*(1-cos(u*1.393))+.654*v*u,-4.022+t*9.202];
   }
   for(let i=0;i<=12;i++){
    for(let s of [-1,1])for(let j=0;j<6;j++){
     beam(hull(i,s,j),hull(i,s,j+1),.137,oak,.122);
     if(i<12&&(j<3||j===5||level===3))panel(hull(i,s,j),hull(i+1,s,j),hull(i+1,s,j+1),hull(i,s,j+1),boards);
    }
    if(i%2===0){
     const z=hull(i,1,0)[2];
     box(0,.302,z,4.355,.218,.212,timber);
     for(const s of [-1,1])beam([s*1.911,.406,z],hull(i,s,3),.119,oak);
    }
   }
   for(const i of [0,12]){
    const z=hull(i,1,0)[2];beam([0,.704,z],[0,3.587,z+(i===0?-.491:.491)],.223,timber);
    for(const j of [1,2,3,4,5,6])beam(hull(i,1,j),hull(i,-1,j),.123,oak);
   }
   for(const s of [-1,1]){
    box(s*3.993,3.54,-1.417,.029,2.274,5.183,linen);
    box(s*3.993,3.236,-1.417,.042,.287,5.191,teal);
   }
   table(-3.288,0,3.174,1.591,.812);
   if(level>1){
    for(let j=0;j<3;j++)barrel(-3.313,0,j-1,.923);
    for(let s of [-1,1])rod([s*.126,6.734,3.767],[s*.126,3.259,3.767],.036,0xc9995f,6);
    rod([-.258,3.317,3.767],[.258,3.317,3.767],.219,oak,10);
    ring(0,3.019,3.767,.157,.037,iron,9,4,'xy');
   }
   if(level===3){
    pennant(-3.773,4.911,4.163,2.583,1.561,teal);
    for(let x of [-3.862,3.862])box(x,3.544,4.295,.495,2.414,.036,teal);
   }
  });
  for(let j=0;j<6;j++)box(4.477+(j%2)*.47,.379+Math.floor(j/2)*.304,.928,.443,.292,6.756,j%2?oak:boards);
 }
 function library(){
  box(0,.217,-.233,8.239,.434,7.096,baseStone);
  box(0,2.743,-1.056,7.427,4.631,5.163,stone);
  for(let sign of [-1,1]){
   at(sign*3.727,.436,-1.094,sign*pi/2,()=>{for(const x of [-1.176,1.176])window(x,2.172,0,.821,1.734)});
   for(const j of [0,1])window(sign*2.073,1.566+2.481*j,1.536,1.118,.984);
   box(sign*2.358,1.407,1.78,1.667,2.05,.43,timber);
   for(let j=0;j<4;j++){
    box(sign*2.358,.528+.457*j,1.99,1.644,.086,.313,boards);
    for(let i=0;i<10;i++)box(sign*2.358+(i-4.5)*.146,.741+.457*j,2.04,.112,.281+rnd()*.073,.184,pick([0x754529,0x933421,0x30574f,0xaf8a51]));
   }
  }
  box(0,5.042,-1.056,7.807,.241,5.529,slate);
  cyl(0,5.352,-1.056,2.776,.489,stone,16);
  dome(0,5.571,-1.056,2.738,1.973);
  door(0,.426,1.537,1.647,2.41,false,true);
  arcade(0,.426,3.124,7.425,3.204,3);
  lean(0,3.714,2.429,8.114,2.511,.531);
  for(let i of [-1,1]){box(i*1.821,.451,2.534,2.341,.037,1.194,rug);scroll(i*1.821,.482,2.611,1.431)}
  box(0,.109,3.614,2.412,.218,.621,stone);
  if(level>1){
   box(0,4.794,-1.056,7.657,.177,5.41,teal);
   for(let i=0;i<14;i++){
    const x=(i-6.5)*.513;
    for(let s of [-1,1])beam([x-.118,4.754+s*.064,1.668],[x+.114,4.754-s*.064,1.668],.023,cream);
   }
   for(let j=0;j<12;j++)at(0,0,-1.056,tau*j/12,()=>{
    box(0,5.316,2.724,.629,.299,.068,teal);
    sphere(0,5.316,2.776,.071,.071,.034,brass,6,3);
   });
  }
  if(level===3){
   pennant(3.319,4.713,-2.885,2.241,1.043,teal);
   for(let s of [-1,1])dome(s*2.983,5.161,.622,.768,.509);
  }
 }
 function foundry(){
  box(-1.229,2.043,-.932,6.199,4.093,4.842,stone);
  for(const y of [1.342,3.327])box(-1.229,y,-.932,6.241,.271,4.897,brick);
  roof(-1.229,4.131,-.934,7.115,5.642,1.24);
  for(const x of [-3.169,-1.693])chimney(x,4.369,-1.314,.889,2.415+.263*level);
  at(-2.658,.027,1.534,0,()=>oven(0,0,0,1.777,2.081),1.314);
  window(.739,2.673,1.512,.874,.982);
  table(.372,0,2.853,2.658,.882,.832);
  for(let i=0;i<4;i++)pot(-.576+.592*i,.832,2.798,.583+rnd()*.409,brass);
  crane(3.596,0,-.498,-1.427,false);
  sphere(3.941,2.09,1.897,.514,.402,.514,0x794020,12);
  cyl(3.941,2.293,1.897,.472,.064,0xf69826);
  ring(3.941,2.339,1.897,.43,.036,brass);
  for(let j=0;j<3;j++){
   box(2.764+.464*j,.147,3.153,.442,.298,.754,iron);
   if(j<2)box(2.992+.464*j,.439,3.153,.44,.283,.75,0x877e69);
  }
  if(level>1){
   for(let i=0;i<3;i++)barrel(-4.437,0,1.331+.782*i,.902);
   for(const z of [-2.207,-3.314])box(3.387,.33,z,2.261,.66,.359,timber);
   rod([3.373,1.06,-3.674],[3.373,1.06,-1.63],.418,0x875927,16,.303);
   for(let i=0;i<4;i++)rod([3.373,1.06,-3.554+i*.55],[3.373,1.06,-3.435+i*.55],.455-.028*i,brass,16);
   rod([3.373,1.06,-1.649],[3.373,1.06,-1.596],.246,black,16);
  }
  if(level===3)awning(0,2.99,2.403,3.871,2.178,teal);
 }
 function aqueduct(){
  const h=3.424+.507*(level-1),span=3.62;
  for(let i=0;i<4;i++){
   const x=(i-1.5)*span;
   box(x,.219,0,1.128,.438,2.249,baseStone);
   box(x,h/2,0,.869,h,1.565,stone);
   for(const yy of [.923,h-.845])box(x,yy,0,.911,.176,1.632,brick);
   box(x,h-.106,0,1.061,.247,1.813,lightStone);
   if(i<3){
    const u=x+span/2;
    spandrel(u,h,0,span,1.989,1.421,stone,true);
    arch(u,h,0,span-.649,1.879,.308,1.671,lightStone,true,true,14);
   }
  }
  box(0,h+2.125,0,11.792,.138,1.674,brick);
  box(0,h+2.367,0,11.963,.339,1.704,stone);
  box(0,h+2.629,0,11.961,.205,1.258,0x438d91);
  for(const s of [-1,1])box(0,h+2.704,.735*s,11.965,.405,.261,lightStone);
  for(let i=0;i<13;i++){
   const x=i*.824-5.41,z=.798*(rnd()-.5);
   beam([x,h+2.742,z],[x+.39+rnd()*.365,h+2.742,z-.052],.017,0x83bbb7);
  }
  if(level>1)for(let i=0;i<4;i++){
   const x=(i-1.5)*span;
   for(let z of [-1,1]){
    box(x,.578,z*.952,.719,1.135,.407,baseStone);
    box(x,1.161,z*.952,.768,.164,.464,lightStone);
    box(x,1.778,z*.824,.482,1.293,.218,stone);
   }
  }
  if(level===3){
   box(0,h+2.169,0,11.941,.129,1.832,lightStone);
   for(let j=-10;j<=10;j++)for(let s of [-1,1])box(j*.552,h+2.027,s*.771,.218,.27,.184,baseStone);
  }
 }
 function cottage(){
  box(0,.498,0,4.857,.996,3.699,stone);
  frame(0,.951,0,4.777,3.618,2.113);
  roof(0,3.105,0,5.637,4.331,1.089,.216);
  door(-.889,.166,1.852,1.079,2.071);
  box(-.889,.081,2.121,1.542,.162,.558,baseStone);
  window(.829,1.961,1.849,.859,.886);
  pot(1.741,0,2.051,.946);
  for(let s of [-1,1])at(2.395*s,0,0,s*pi/2,()=>window(0,1.938,0,.623,.81));
  for(let i=0;i<6;i++)rod([2.593+i%2*.222,.117+Math.floor(i/2)*.222,-1.079],[2.593+i%2*.222,.117+Math.floor(i/2)*.222,.967],.109,boards,7);
 }
 function mansion(){
  box(0,1.337,-.266,5.553,2.674,4.124,stone);
  door(0,0,1.842,1.398,2.251,false,true);
  arch(0,1.671,2.037,1.664,.738,.183,.134);
  frame(0,2.664,-.266,6.128,4.568,2.774);
  frame(0,2.671,2.081,2.225,1.013,2.726);
  for(const s of [-1,1]){
   window(s*1.919,1.387,1.841,.824,1.103);
   window(s*2.098,4.024,2.061,.741,1.193,oak);
   at(3.064*s,0,-.266,s*pi/2,()=>{
    window(0,1.459,-.26,.696,1.052);
    for(const i of [-1,1])window(1.013*i,4.051,0,.681,1.211,boards);
   });
   for(let x of [.857,2.577])beam([x*s,1.971,1.854],[x*s,2.702,x<1?2.499:2.03],.169,timber);
  }
  for(let i=-1;i<=1;i++)window(i*.622,4.061,2.61,.479,1.448);
  roof(0,5.491,-.193,6.923,5.494,1.58,.229);
  roof(0,5.432,2.126,2.764,1.456,.529,.19);
  const x=1.144;
  beam([x,2.486,1.811],[x,2.483,2.257],.043,iron);
  cyl(x,2.19,2.242,.021,.523,iron,6);
  cyl(x,1.981,2.242,.129,.312,0xf7b448,6);
  for(const y of [1.823,2.142])cyl(x,y,2.242,.16,.077,brass,6,.077);
  sack(-2.298,0,2.261,.93);crate(2.049,0,2.334,.737);
 }
 function potter(){
  box(-.719,1.555,-.351,3.645,3.114,3.475,stone);
  for(let y of [.891,2.564,2.812])box(-.719,y,-.351,3.686,.154,3.514,brick);
  at(-.719,3.141,-.351,pi/2,()=>roof(0,0,0,4.171,4.358,1.271));
  door(-1.226,0,1.415,1.149,1.989);
  arch(-1.226,1.602,1.628,1.391,.636,.209,.211,lightStone,true);
  for(let j of [-1,1])window(-.719+.297*j,3.491,1.488,.328,.491);
  at(1.969,0,-.059,pi/2,()=>awning(0,2.203,0,3.724,1.715,teal));
  for(let i=0;i<3;i++){
   box(1.473,.388+i*.565,-.172,.659,.086,2.742,boards);
   for(let j=0;j<4;j++)pot(1.478,.432+i*.565,-1.236+.692*j,.514+.11*rnd(),pick([0xbf6a3e,0x497879,0xe8d5ab]));
  }
  for(const s of [-1,1])box(1.473,.832,-.171+1.298*s,.579,1.664,.106,timber);
  pot(.163,0,1.951,1.381,0x2b7980);
  for(let s of [-1,1])ring(.163+s*.323,.743,1.951,.144,.031,0x388584,12,4,'xy');
  for(let y of [.378,.566])ring(.163,y,1.951,.438,.021,cream,10);
  pot(.867,0,1.961,.798);
  table(1.974,0,1.734,1.307,.649,.561);
  for(let i=-1;i<=1;i++){
   const x=1.974+i*.383;
   cyl(x,.66,1.747,.097,.205,i===0?teal:0xe5c18c,10,.171);
   cyl(x,.766,1.747,.143,.013,0x60412e,10);
  }
  box(.49,1.841,1.408,.905,.857,.081,teal);
  for(let i=0;i<8;i++){
   const pt=j=>[.49+.355*sin(j*pi/4),1.841+.355*cos(j*pi/4),1.466];
   beam(pt(i),pt(i+2),.033,cream);
  }
 }
 function wall(){
  box(0,2.035,0,8,4.07,1.481,stone);
  for(const y of [1.28,2.68])box(0,y,0,8,.189,1.511,brick);
  box(0,3.98,0,8,.173,1.682,baseStone);
  for(let i=0;i<7;i++){
   const x=(i-3)*8/7;
   box(x,4.39,.421,.689,.753,.626,stone);
   box(x,4.767,.421,.761,.086,.689,lightStone);
  }
  for(const x of [-2.74,0,2.74]){
   box(x,3.338,.754,.094,.684,.044,black);
   for(const s of [-1,1]){
    box(x+.117*s,3.338,.747,.138,.717,.097,lightStone);
    box(x,3.338+s*.392,.747,.421,.112,.102,baseStone);
   }
  }
  for(let j=0;j<10;j++)box(j*.414-1.733,.2025+j*.1985,-.805,.443,.405+j*.397,.66,baseStone);
 }
 function roundTower(x,z,r,h,roofed=true){
  at(x,0,z,0,()=>{
   const n=24;
   // Mur parçaları çevre boyunca tekrar eder. Yatay tuğla kuşaklar
   // duvardan hafifçe taşar, üst sıra mazgalları payandalara oturur.
   for(let i=0;i<n;i++){
    const q=(j,y)=>[r*sin(tau*j/n),y,r*cos(tau*j/n)];
    for(let p=0;p<3;p++){
     const y=p*h/3;
     face(q(i,y),q(i+1,y),q(i+1,y+h/3),q(i,y+h/3),stone,[[i%8/8,0],[i%8/8+.125,0],[i%8/8+.125,1],[i%8/8,1]]);
    }
   }
   for(const y of [.115*h,.352*h,.721*h])cyl(0,y,0,r+.034,.19,brick,n);
   cyl(0,.142,0,r*1.068,.284,baseStone,n);
   cyl(0,h-.377,0,r,.554,baseStone,n,r*1.16);
   cyl(0,h+.115,0,r*1.158,.523,stone,n);
   for(let i=0;i<12;i++)at(0,0,0,tau*i/12,()=>{
    box(0,h+.626,r*1.026,.469,.543,.369,stone);
    box(0,h-.536,r*1.017,.224,.622,.311,baseStone);
    if(i%2===0)for(const y of [.249*h,.599*h])box(0,y,r,.086,.542,.031,black);
   });
   if(roofed){
    cyl(0,h+.993,0,r*.959,1.414,tile,n,.047);
    pennant(0,h+1.564,0,1.289,.987);
   }
  });
 }
 function portal(w,h,z,depth,open=true){
  spandrel(0,h,z,w,1.621,depth,stone,true);
  arch(0,h,z,w-.296,1.476,.229,depth+.083,lightStone,false,true,16);
  for(const s of [-1,1])at(s*(w/2-.132),0,z+depth*.214,s*(open?-1.21:0),()=>{
   const width=w/2-.143;
   const x=-s*width/2;
   box(x,h/2,0,width,h,.133,boards);
   for(const y of [.32,h*.61,h-.323]){
    box(x,y,.088,width,.106,.046,iron);
    for(let j=-2;j<=2;j++)sphere(x+j*width*.187,y,.118,.039,.039,.036,brass,5,3);
   }
   ring(-s*width*.874,1.19,.138,.119,.026,iron,10,4,'xy');
  });
  if(!open)box(0,h+.594,z,w,1.262,.124,timber);
 }
 function gate(){
  const h=5.766;
  for(const s of [-1,1]){
   const x=3.473*s;
   box(x,h/2,0,3.028,h,3.467,stone);
   for(const y of [1.819,3.626])box(x,y,0,3.048,.238,3.492,brick);
   for(const y of [1.196,2.841,4.427])box(x,y,1.74,.088,.562,.036,black);
   box(x,h-.283,0,3.08,.612,3.763,baseStone);
   for(let i=-1;i<=1;i++)for(const j of [-1,1])box(x+i*.965,h+.316,j*1.515,.615,.66,.589,stone);
   for(let i of [-1,1])for(let j of [-1,1])box(x+1.206*i,h+.316,j*.542,.516,.661,.569,stone);
   pennant(x,h,-.417,2.169,1.042);
  }
  portal(3.961,2.465,0,2.233);
  frame(0,4.185,0,4.176,2.64,1.277);
  for(const i of [-1,0,1])window(i*1.163,4.782,1.36,.521,.521);
  roof(0,5.473,0,4.721,3.277,.971);
 }
 function fort(){
  const h=4.603+level*.323;
  for(const s of [-1,1]){
   box(s*4.622,1.973,0,1.158,3.946,5.729,stone);
   box(s*3.105,1.994,2.429,2.703,3.988,1.082,stone);
   roundTower(s*4.507,2.336,1.202,h,true);
   roundTower(s*4.507,-2.336,1.202,h-.108,false);
   for(let j=-1;j<=1;j++)box(s*4.703,4.226,j*.831,.618,.597,.489,stone);
   if(level>1){
    box(s*2.269,2.319,3.023,.771,2.439,.092,scarlet);
    box(s*2.269,3.573,3.026,.945,.126,.156,timber);
    for(let y of [1.278,3.327])box(s*2.269,y,3.084,.778,.076,.024,brass);
   }
  }
  box(0,1.969,-2.444,9.426,3.938,1.163,stone);
  for(const z of [-2.427,2.427])for(let i=-4;i<=4;i++)box(i*.767,4.467,z,.506,.581,.594,stone);
  box(0,4.053,2.429,8.335,.311,1.254,baseStone);
  portal(3.551,2.242,2.419,1.134,false);
  if(level>1){
   const h=level===2?3.633:5.048;
   box(0,h/2,-.743,3.631,h,2.194,stone);
   box(0,h-.274,-.743,3.707,.191,2.275,brick);
   if(level===3){
    roof(0,h,-.743,4.11,2.582,1.191);
    for(let x of [-1.03,0,1.03])window(x,h-.916,.364,.524,.789);
   }
  }
 }
 return {dock,fort,shipyard,library,foundry,aqueduct,house:cottage,'house-bursa':mansion,'house-iznik':potter,wall,tower:()=>roundTower(0,0,1.684,6.726),gate};
}
