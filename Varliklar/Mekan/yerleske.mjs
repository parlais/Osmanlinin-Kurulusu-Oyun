// M01 ve M02 • Söğüt kışlağından Bursa çarşısına
import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,scarlet,teal,rug,brick,slate,brass,iron,umber,black,cream} from './geometri.mjs';
const pi=Math.PI,tau=pi*2,sin=Math.sin,cos=Math.cos;
export function settlement(k,p,level){
 const {at,box,face,panel,beam,rod,cyl,sphere,ring,pick,rnd}=k;
 const {roof,lean,frame,window,door,arch,spandrel,column,arcade,dome,pennant,barrel,sack,pot,crate,table,awning,stall,chimney,oven,fence,scroll}=p;
 function shadeLine(x1,x2,y,z,n){
  const v=t=>[x1+(x2-x1)*t,y-.421*sin(pi*t),z];
  for(let j=0;j<n;j++){
   const a=v(j/n),b=v((j+1)/n),c=v((j+.5)/n);
   c[1]-=.431;c[2]+=.083*sin(j*3);
   rod(a,b,.017,0x9a6834,4);
   face(a,b,c,null,[scarlet,linen,teal,linen][j%4]);
  }
 }
 function bale(x,y,z){
  box(x,y+.331,z,.878,.659,.82,0xd7a445);
  for(const s of [-1,1]){
   box(x+s*.268,y+.333,z,.038,.685,.846,0x906428);
   for(let j=0;j<6;j++){
    const yy=y+.044+j*.111;
    beam([x-.409,yy,z+s*.417],[x+.408,yy+.034,z+s*.416],.032,j%2?0xecc470:0xdfae57);
   }
  }
 }
 function market(){
  box(0,.054,0,7.62,.108,5.62,baseStone);
  at(0,.108,0,0,()=>{
   const h=level===3?5.41:3.43,w=level>1?5.23:4.77;
   frame(0,0,-1.37,w,2.1,h);
   roof(0,h,-1.37,w+.58,2.69,.79,.24);
   for(let i=-1;i<=1;i++)window(i*1.52,h-.743,-.307,.76,.81);
   door(0,0,-.31,1.13,2.08);
   for(let sign of [-1,1])at(w/2*sign,0,-1.37,sign*pi/2,()=>window(0,h-.774,0,.675,.84));
   stall(-1.84,.668,3.37,scarlet);stall(1.84,.668,3.37,teal,true);
   pot(-3.33,0,1.928);crate(-2.41,0,2.057,.71);
   sack(.576,0,1.743,.8);sack(1.095,0,1.988,.71);
   box(2.345,.014,2.063,1.224,.027,1.182,rug);
   if(level>1){
    barrel(3.31,0,2.016);barrel(-3.3,0,-1.061);crate(-2.661,0,-1.403,.73);
    for(let s of [-1,1])box(s*3.458,1.892,-.118,.095,3.784,.093,oak);
    shadeLine(-3.458,3.458,3.794,-.118,13);
   }
   if(level===3){pennant(-3.369,0,-1.942,5.53,1.52);table(-.096,0,2.16,1.188,.653,.567);pot(-.224,.567,2.163,.67,brass)}
  });
 }
 function barn(){
  const w=level===1?3.98:4.71,h=2.51+(level-1)*.347;
  box(-.481,.427,-.41,w+.231,.854,4.133,baseStone);
  at(-.481,.852,-.41,0,()=>{
   frame(0,0,0,w,3.841,h,boards);
   at(0,h,0,pi/2,()=>roof(0,0,0,4.516,w+.625,1.056));
   door(0,0,1.939,1.703,2.106,true,true);
   for(let s of [-1,1]){
    window(s*1.428,1.693,1.947,.531,.566);
    at(s*w/2,0,0,s*pi/2,()=>{for(const v of [-.77,.77])window(v,h-.827,0,.697,.581)});
   }
   if(level>1)window(0,h+.311,1.983,.605,.425);
  });
  for(let j=0;j<4;j++)box(-.481,.105+j*.21,2.283-j*.29,1.861,.21,1.164-j*.29,stone);
  barrel(-2.319,0,2.021);barrel(-2.977,0,2.197,.741);
  for(let j=0;j<4;j++)sack(1.162+j%2*.613,0,1.813+Math.floor(j/2)*.539,.841+(.105*rnd()));
  if(level<3){
   for(const z of [-1.551,-.735,.082,.879]){
    const x=w/2+.311;
    cyl(x,.749,z,.366,1.479,0xe5b34d,9,.287);
    for(let j=0;j<11;j++){
     const a=tau*j/11;
     rod([x,.582,z],[x+cos(a)*.437,1.51+rnd()*.363,z+sin(a)*.437],.034,0xf4c55d,5);
    }
    for(const y of [.23,.94])cyl(x,y,z,.347,.075,0x8e5e32,9);
   }
  }else{
   cyl(2.674,1.731,-.697,.821,3.462,boards,14);
   for(const y of [.245,1.748,3.251])ring(2.674,y,-.697,.82,.053,iron,14);
   cyl(2.674,4.02,-.697,.93,1.136,tile,16,.048);
   pennant(-2.568,4.036,-1.343,1.851,1.064);
  }
 }
 function drill(){
  box(0,.037,0,8.851,.073,6.841,linen);
  at(0,.074,0,0,()=>{
   fence(-4.15,-3.15,4.15,-3.15,7);
   for(const s of [-1,1]){
    fence(4.15*s,-3.15,4.15*s,3.15,5);
    fence(4.15*s,3.15,1.35*s,3.15,2);
   }
   for(const i of [-1,0,1]){
    const x=i*2.311;
    for(const s of [-1,1])rod([x+s*.655,0,-1.317],[x,2.006,-1.731],.063,timber);
    rod([x,0,-2.619],[x,1.681,-1.731],.053,oak);
    for(let j=0;j<6;j++)rod([x,1.441,-1.686+.056*j],[x,1.441,-1.62+.056*j],.682-.113*j,[0x7c461d,0xe3b04d,scarlet,linen,scarlet,0xe09e32][j],18);
    if(i===0||level>1){
     rod([x,1.441,-1.346],[x+.143,1.722,-.407],.019,timber,5);
     for(const s of [-1,1])face([x+.112,1.67,-.598],[x+.143,1.722,-.407],[x+.143+s*.085,1.714,-.424],null,cream);
    }
   }
   box(-3.32,.462,.863,.991,.924,.51,boards);
   for(let y of [.167,.776])box(-3.32,y,.863,1.012,.106,.536,iron);
   for(let i=0;i<5;i++){
    const x=-3.683+.18*i;
    rod([x,.183,.91],[x,2.494,.71],.032,timber,5);
    rod([x,2.494,.71],[x,2.751,.68],.074,iron,5,0);
   }
   const x=2.36,z=.412;
   cyl(x,1.057,z,.084,2.11,oak);cyl(x,1.35,z,.312,.862,0xe0b660,11,.373);
   sphere(x,1.981,z,.201,.253,.201,0xe7c076);
   rod([x-.892,1.523,z],[x+.892,1.523,z],.087,0xdfb25b,7);
   for(let i of [1.03,1.61,1.86])cyl(x,i,z,i<1.8?.377:.214,.073,0x805334,10);
   pennant(-4.121,0,-3.057,4.547,1.363);
   if(level>1){crate(3.379,0,2.449,.886);barrel(-3.586,0,2.483);pennant(3.22,0,-3.057,4.547,1.183,teal)}
   if(level===3){
    for(let sign of [-1,1])box(sign*3.453,1.491,-2.488,.149,2.982,.149,timber);
    roof(0,2.935,-2.134,7.806,2.365,.779);
   }
  });
 }
 function forge(){
  box(-.991,1.557,-.65,3.605,3.114,3.637,stone);
  at(-.991,3.112,-.65,pi/2,()=>roof(0,0,0,4.415,4.295,1.13));
  chimney(-1.887,2.611,-1.801,.793,2.441+.28*level);
  oven(-.787,.004,.804,1.843,2.299);
  window(-2.238,1.873,1.186,.539,.672);
  for(const i of [-1,1])box(-.991+1.692*i,1.569,1.188,.174,3.138,.168,timber);
  box(-.991,3.053,1.232,3.942,.179,.208,oak);
  for(let i of [-1,1])beam([-.991+1.692*i,2.291,1.22],[-.991+.869*i,3.05,1.22],.132,oak);
  at(1.906,0,-.421,pi/2,()=>lean(0,2.329,0,4.162,2.639,.641,level===3?tile:linen));
  for(const z of [-2.262,1.46])box(3.061,1.182,z,.138,2.363,.138,oak);
  table(2.08,0,.948,1.625,.713,.847);
  for(let i=0;i<5;i++){
   box(1.561+.221*i,.895,.93,.075,.063,.585,iron);
   if(i%2)box(1.561+.221*i,.922,.73,.237,.111,.113,iron);
  }
  cyl(-.867,.355,2.411,.432,.71,boards,10,.391);
  box(-.867,.767,2.411,.689,.114,.441,iron);box(-.867,.922,2.411,.433,.23,.352,iron);
  box(-.867,1.091,2.411,.93,.16,.425,iron);
  rod([-.442,1.089,2.411],[-.081,1.119,2.411],.143,iron,6,0);
  barrel(-2.331,0,2.013,.884);sack(1.424,0,1.929,.68);
  for(const z of [-1.611,-1.086,-.561]){
   rod([.789,2.071,z],[.964,2.071,z],.043,timber,6);
   ring(.921,1.921,z,.173,.031,iron,12,4,'yz');
  }
  if(level>1){
   box(1.926,1.789,-2.192,2.411,.107,.113,timber);
   for(let j=0;j<4;j++){
    const x=1.223+.465*j;
    rod([x,1.19,-2.11],[x,1.896,-2.11],.046,oak,6);
    box(x,1.292,-2.11,.326,.187,.151,iron);
   }
   cyl(2.69,.328,1.986,.383,.656,oak,10);
   ring(2.69,.654,1.986,.366,.043,iron);
   cyl(2.69,.672,1.986,.319,.013,0x4d8581,10);
   table(2.088,0,-1.388,1.445,.733,.869);
   for(let j=0;j<3;j++)box(1.752+.34*j,.965,-1.418,.256,.191,.481,0x776d5c);
   if(level===3)pennant(2.813,0,1.471,3.771,.885);
  }
 }
 function courtyard(school=false){
  const y=.164,h=3.207+(level-1)*.234;
  box(0,y/2,0,11.531,y,9.526,baseStone);
  at(0,y,0,0,()=>{
   const fore=3.899;
   box(0,h/2,-3.919,11.323,h,1.504,stone);
   for(const sign of [-1,1]){
    box(sign*5.244,h/2,0,.843,h,8.698,stone);
    box(sign*3.551,h/2,fore,4.216,h,1.519,stone);
    for(const z of [fore,-3.921])box(sign*3.56,1.111,z,4.182,.115,1.55,brick);
    for(const x of [2.612,4.32])window(x*sign,1.984,4.663,.561,.861);
    at(sign*5.667,0,0,sign*pi/2,()=>{for(const x of [-2.653,0,2.653])window(x,1.726,0,.531,.964)});
    at(sign*3.452,0,0,-sign*pi/2,()=>arcade(0,0,0,6.047,h,3));
    at(sign*4.527,h+.04,0,pi/2,()=>roof(0,0,0,7.87,2.687,.662,.431));
   }
   arcade(0,0,-2.721,6.896,h,3);
   door(0,0,-3.162,1.227,2.091);
   roof(0,h+.036,-3.682,11.86,2.573,.74,.417);
   roof(0,h+.036,3.682,11.86,2.573,.74,.417);
   const crown=h+.963;
   for(const s of [-1,1]){
    box(s*1.376,crown/2,fore,.466,crown,1.937,lightStone);
    box(s*1.615,crown/2,4.884,.171,crown,.141,school?teal:baseStone);
    box(s*1.152,1.054,3.818,.166,2.109,1.355,timber);
   }
   spandrel(0,2.04,fore,2.288,1.281,1.923);
   arch(0,2.04,4.821,2.21,1.226,.201,.209,school?teal:lightStone,!school,true);
   box(0,(3.449+crown)/2,fore,3.111,crown-3.449,1.987,lightStone);
   box(0,crown-.145,fore,3.406,.25,2.037,school?teal:baseStone);
   box(0,crown+.084,fore,3.571,.21,2.097,stone);
   box(0,crown-.538,4.918,2.184,.414,.083,school?teal:brick);
   for(let j=-2;j<=2;j++){
    const u=j*.417,v=crown-.539;
    const q=i=>[u+.163*sin(i*pi/4),v+.163*cos(i*pi/4),4.967];
    for(let i=0;i<8;i++)beam(q(i),q(i+2),.018,cream);
   }
   if(level>1)for(let s of [-1,1]){
    box(s*5.161,1.704,4.777,.61,1.831,.044,school?teal:scarlet);
    box(s*5.161,2.676,4.755,.752,.116,.109,oak);
    for(let y of [.876,2.474])box(s*5.161,y,4.809,.609,.062,.034,brass);
   }
   if(school){
    box(0,h+.849,-3.578,3.926,1.692,2.561,stone);
    box(0,h+1.709,-3.578,4.022,.171,2.727,slate);
    for(const xx of [-.882,.882])window(xx,h+1.162,-2.297,.471,.624);
    dome(0,h+1.784,-3.578,1.35,1.09);
    cyl(0,.13,.179,.965,.257,stone,8);cyl(0,.26,.179,.809,.039,0x459599,8);
    cyl(0,.495,.179,.147,.479,lightStone,8);
    cyl(0,.801,.179,.132,.212,lightStone,10,.452);
    for(const s of [-1,1])for(const v of [-1.61,0,1.61])scroll(s*2.901,0,v,.976);
   }else{
    cyl(0,.394,.137,.831,.787,stone,16);
    ring(0,.768,.137,.807,.082,lightStone,16);
    cyl(0,.797,.137,.704,.019,black,16);
    for(const s of [-1,1]){
     box(s*.766,1.178,.137,.106,1.364,.106,oak);
     barrel(s*2.607,0,-1.65);crate(s*2.825,0,2.198,.831);
    }
    rod([-.934,1.625,.137],[.934,1.625,.137],.114,oak);
    if(level>1)chimney(3.714,h,-4.065,.564,1.363);
   }
   if(level===3)pennant(-4.446,h+.629,-3.814,2.185,1.37);
  });
 }
 function mill(){
  frame(-.852,.075,-.743,4.16,4.272,4.751);
  box(-.852,1.265,-.743,4.189,2.531,4.293,stone);
  box(-.852,2.547,-.743,4.361,.16,4.436,oak);
  at(-.852,4.838,-.743,pi/2,()=>roof(0,0,0,5.143,4.893,1.32));
  door(-.852,0,1.429);
  for(const i of [-1,1])window(-.852+1.093*i,3.597,1.422,.781,.93);
  lean(-.852,2.28,2.308,4.421,2.138,.697);
  for(let s of [-1,1])box(-.852+s*1.996,1.144,3.186,.139,2.288,.139,oak);
  cyl(-1.801,.384,2.48,.598,.752,baseStone,15);
  cyl(-1.801,.884,2.48,.605,.196,lightStone,15);
  cyl(-1.801,1.038,2.48,.073,.284,timber);
  sack(.429,0,2.573,.907);sack(-.015,0,2.776,.782);
  box(2.568,.063,-.276,2.476,.126,6.327,0x4b9994);
  for(const i of [-1,1])box(2.568+i*1.174,.199,-.276,.173,.398,6.337,baseStone);
  const cy=1.961;
  box(3.352,cy/2,-.531,.71,cy,.959,stone);
  rod([1.166,cy,-.531],[3.901,cy,-.531],.224,timber,12);
  for(const xx of [1.814,2.841]){
   ring(xx,cy,-.531,1.701,.137,oak,24,6,'yz');
   for(let i=0;i<8;i++){
    const a=i*pi/4;
    beam([xx,cy,-.531],[xx,cy+1.705*sin(a),-.531+1.705*cos(a)],.129,boards);
   }
  }
  for(let i=0;i<20;i++){
   const a=tau*i/20;
   const v=(x,r)=>[x,cy+r*sin(a),-.531+r*cos(a)];
   panel(v(1.733,1.632),v(2.921,1.632),v(2.921,1.892),v(1.733,1.892),boards);
   beam(v(1.733,1.876),v(2.921,1.876),.061,oak);
  }
  for(let j=0;j<17;j++){
   const x=1.679+rnd()*1.472,z=-3.176+rnd()*5.798;
   beam([x,.132,z],[x+.052,.132,z+.268+rnd()*.193],.016,0x87c2bc);
  }
  for(let i=0;i<12;i++){
   const x=1.791+rnd()*1.173;
   sphere(x,.167+rnd()*.129,.141+rnd()*.262,.062,.069,.066,0xaacdc7,6,3);
  }
  if(level>1){crate(-3.432,0,1.513,.773);barrel(-3.437,0,2.321,.916)}
  if(level>1){
   box(2.427,1.371,-2.668,2.065,.198,.352,oak);
   for(let x of [1.548,3.302])box(x,1.072,-2.668,.154,2.144,.221,oak);
   for(let x of [1.779,2.215,2.651,3.087])box(x,.787,-2.681,.412,1.311,.163,boards);
   ring(2.432,1.721,-2.65,.306,.032,iron,10,4,'xy');
   for(let j=0;j<3;j++){
    const u=.291*cos(j*pi/3),v=.291*sin(j*pi/3);
    rod([2.432-u,1.721-v,-2.65],[2.432+u,1.721+v,-2.65],.021,iron,5);
   }
  }
  if(level===3){
   chimney(-1.95,4.446,-1.864,.571,1.774);
   for(const y of [2.341,3.832])box(3.379,y,-.548,.223,.113,4.465,oak);
   for(const z of [-2.655,1.571])box(3.379,1.891,z,.143,3.782,.132,timber);
   at(2.511,3.813,-.531,pi/2,()=>lean(0,0,0,4.872,2.478,.74));
  }
 }
 function stable(){
  box(0,.019,-.595,7.814,.038,3.884,linen);
  box(0,1.448,-2.329,7.972,2.896,.311,stone);
  for(let s of [-1,1])box(s*3.82,1.448,-.539,.321,2.897,3.862,stone);
  roof(0,2.936,-.633,8.796,4.571,1.54);
  for(let i=0;i<=3;i++){
   const x=(i-1.5)*2.525;
   box(x,1.461,1.27,.202,2.923,.221,timber);
   box(x,.591,-.443,.149,1.182,3.312,boards);
   for(const sign of [-1,1])if(i+sign>=0&&i+sign<=3)beam([x,2.119,1.27],[x+.756*sign,2.864,1.27],.139,oak);
   if(i===3)continue;
   const xx=x+1.263;
   box(xx,.689,1.265,2.309,1.086,.112,boards);
   for(const yy of [.211,1.146])box(xx,yy,1.344,2.35,.146,.088,timber);
   beam([xx-.974,.218,1.359],[xx+.973,1.137,1.359],.139,oak);
   for(const s of [-1,1])bale(xx+.454*s,0,-1.667);
   bale(xx,.679,-1.667);
   for(const side of [-1,1]){
    const x=xx+side*.89;
    box(x,1.134,1.404,.144,.183,.101,iron);
    ring(x,1.082,1.465,.058,.017,brass,9,4,'xy');
   }
   if(i===1||level>1){
    const q=(s,j)=>[xx+s*(.261+.045*sin(j*pi/2)),2.697-j*.157,1.388];
    for(const s of [-1,1])for(let j=0;j<3;j++)rod(q(s,j),q(s,j+1),.027,0x8b4b1e,6);
    ring(xx,2.208,1.384,.298,.032,0x995827,12,4,'xy');
    for(const s of [-1,1])ring(xx+s*.221,2.339,1.426,.057,.017,brass,8,4,'xy');
    box(xx,2.713,1.333,.704,.053,.118,oak);
   }
  }
  box(0,2.821,1.257,8.159,.243,.292,timber);
  for(const s of [-1,1])at(4.111*s,0,-.649,s*pi/2,()=>{
   box(0,3.449,0,.971,.839,.17,umber);box(0,3.248,.071,.941,.391,.129,0xe4ad45);
  });
  box(-.78,.33,2.177,3.023,.371,.635,boards);
  box(-.78,.516,2.177,2.879,.042,.496,0xe2b365);
  for(let j=0;j<19;j++){
   const x=-2.064+j*.139,z=2.046+.236*rnd();
   rod([x,.492,z],[x+.115*rnd()-.074,.581+.174*rnd(),z+.141*rnd()],.024,j%2?0xf7cf83:0xf4b945,5);
  }
  for(let i of [-1,1])box(-.78+1.281*i,.185,2.177,.127,.368,.651,timber);
  sack(3.443,0,2.159);barrel(2.731,0,2.129,.838);
  if(level>1){
   for(let i of [-1,1])crate(1.96,.012,2.19+i*.337,.712);
   bale(-3.276,0,2.09);bale(-3.298,.68,2.095);
  }
  if(level===3){
   pennant(-3.735,2.113,1.354,2.551,1.075);
   for(const x of [-3.468,3.468])box(x,1.174,2.613,.156,2.34,.161,oak);
   lean(0,2.342,2.055,7.791,1.521,.617,linen);
  }
 }
 function watchtower(){
  const h=4.949+.471*level;
  box(0,.594,0,3.617,1.188,3.251,stone);
  for(const i of [-1,1])for(const j of [-1,1]){
   box(i*1.195,h/2+.56,j*1.113,.238,h-.971,.238,timber);
   beam([i*1.18,1.328,j*1.11],[-i*1.18,h-.172,j*1.11],.136,oak);
   beam([i*1.212,1.317,j*1.123],[i*1.212,h-.163,-j*1.123],.136,oak);
   box(i*1.566,h+.96,j*1.396,.158,2.183,.158,oak);
  }
  box(0,h,0,3.606,.306,3.286,timber);
  for(const s of [-1,1]){
   box(1.658*s,h+.603,0,.119,.941,3.124,boards);
   box(1.665*s,h+1.105,0,.152,.133,3.216,oak);
   box(1.067*s,h+.591,1.547,1.274,.941,.114,boards);
   box(1.067*s,h+1.106,1.547,1.345,.128,.156,timber);
   beam([s*.421,.021,2.39],[s*.421,h+.701,1.704],.095,boards);
  }
  box(0,h+.599,-1.497,3.329,.941,.136,boards);
  for(let i=0;i<16;i++){
   const t=(i+.5)/16;
   box(0,t*h,2.39-.619*t,.882,.073,.097,oak);
  }
  roof(0,h+2.079,0,4.029,3.74,1.244,.091);pennant(1.388,h+1.639,-1.312,2.627,.846);
  if(level>1){
   box(0,1.627,0,3.006,1.123,2.86,baseStone);
   box(0,2.216,0,3.179,.172,3.057,stone);
   for(const s of [-1,1]){
    box(1.07*s,h+.569,1.661,.617,.916,.031,scarlet);
    for(const y of [h+.202,h+.889])box(1.07*s,y,1.685,.619,.051,.025,brass);
   }
  }
  if(level===3){
   for(let j=0;j<3;j++){
    const u=(j-1)*.953;
    for(let s of [-1,1])box(1.374*s,2.549,u,.341,.601,.486,stone);
    box(u,2.549,-1.284,.486,.601,.341,stone);
   }
   const x=-1.821,z=1.943;
   beam([-1.417,h-.253,1.188],[x,h+.633,z],.093,timber);
   cyl(x,h+.846,z,.236,.434,iron,9,.471);
   for(let i=0;i<8;i++){
    const high=.167+.41*rnd();
    cyl(x+.187*cos(i*pi/4),h+1.043+high/2,z+.187*sin(i*pi/4),.153,high,i%2?0xf3951a:0xffc240,6,0);
   }
  }
 }
 function bazaar(){
  box(0,.082,0,11.798,.164,8.888,baseStone);
  at(0,.164,0,0,()=>{
   const h=3.264+.303*(level-1);
   for(let s of [-1,1])at(s*4.319,0,0,-s*pi/2,()=>{
    frame(0,0,.06,7.876,2.094,h,stone);roof(0,h,.06,8.764,2.796,.893,.407);
    for(let j=-1;j<=1;j++)at(j*2.51,0,1.914,0,()=>stall(0,0,2.463,[teal,linen,scarlet][1+s*j],j!==s),.967);
    at(-3.941*s,0,0,-s*pi/2,()=>window(0,2.146,0,.73,.893));
    for(let j of [-1,1])at(2.223*j,0,-1.008,pi,()=>window(0,1.771,0,.66,.756));
   });
   box(0,h/2,-3.794,7.113,h,.866,stone);
   roof(0,h,-3.524,7.768,1.734,.736,.471);
   door(0,0,-3.348,2.119,2.383,false,true);
   arch(0,2.24,-3.118,2.118,.854,.174,.23);
   for(const s of [-1,1]){crate(s*2.113,0,3.738,.767);pot(s*3.678,0,4.056,.796)}
   if(level>1){for(let i of [-1,1])pennant(i*4.347,h+.397,-2.631,2.069,1.117,i===1?scarlet:teal)}
   if(level>1)for(const z of [-1.635,2.745])shadeLine(-3.326,3.326,h-.137,z,13);
   if(level===3){
    for(const s of [-1,1])column(1.913*s,0,3.531,3.747,.182);
    arch(0,3.718,3.531,3.848,1.419,.327,.593,stone,true,true,16);
    for(const s of [-1,1])pot(1.389*s,0,3.466,.864,teal);
   }
  });
 }
 function imaret(){
  box(0,.092,0,9.588,.184,7.549,baseStone);
  at(0,.184,0,0,()=>{
   const h=3.729;
   box(0,h/2,-1.569,8.62,h,4.117,stone);
   box(0,h,-1.569,8.872,.155,4.297,slate);
   for(const s of [-1,1]){
    dome(2.105*s,h,-1.493,1.87,1.392);
    chimney(2.866*s,h-.201,-3.311,.713,2.169+.27*(level-1));
    oven(2.183*s,0,.518,1.975,2.186);
    rod([2.183*s,2.871,1.287],[2.183*s,1.516,1.287],.024,iron,5);
    sphere(2.183*s,1.336,1.287,.46,.344,.46,0xa95427,10);
    ring(2.183*s,1.589,1.287,.411,.04,brass);
    at(4.337*s,0,-1.347,s*pi/2,()=>window(0,1.846,0,.731,1.161));
   }
   arcade(0,0,3.152,8.562,3.039,4);
   lean(0,3.105,1.897,9.572,3.359,.617);
   sack(-3.661,0,2.494);sack(-3.197,0,2.178,.887);
   table(.613,0,2.216,1.873,.766,.733);
   for(let i=0;i<3;i++)pot(.061+i*.497,.733,2.22,.62,[0x874521,brass,0xa5542d][i]);
   if(level>1){pot(3.822,0,2.145,1.242);barrel(-1.201,0,2.641)}
   if(level>1){
    box(0,3.482,-1.341,8.774,.217,4.582,brick);
    for(let s of [-1,1])box(s*4.313,2.928,-1.381,.128,.179,4.286,brick);
    for(let j=0;j<4;j++){
     const x=(j-1.5)*2.132;
     rod([x,2.436,3.136],[x,2.943,3.136],.023,iron,5);
     cyl(x,2.256,3.136,.133,.349,0xefab42,6);
     for(let y of [2.094,2.437])cyl(x,y,3.136,.173,.09,brass,6,.114);
    }
   }
   if(level===3){
    cyl(0,3.984,.221,.81,1.157,stone,10);
    dome(0,4.48,.221,.862,.61);
    for(let x of [-3.188,3.188])box(x,.019,2.723,1.768,.035,1.736,rug);
   }
  });
 }
 function loom(){
  box(0,.092,0,6.599,.184,5.739,baseStone);
  at(0,.184,0,0,()=>{
   box(0,2.065,-2.347,5.964,4.129,.387,stone);
   for(const i of [-1,1]){
    box(i*2.983,1.677,1.936,.229,3.354,.229,oak);
    box(i*2.983,2.077,-2.336,.229,4.154,.229,oak);
    box(i*2.983,.481,-.298,.246,.962,4.639,stone);
    beam([i*2.983,3.269,2.039],[i*2.983,4.087,-2.382],.173,timber);
   }
   lean(0,3.326,-.151,6.689,5.139,.933);
   box(0,3.266,1.957,6.215,.216,.236,timber);
   at(-.373,0,.431,0,()=>{
    for(const s of [-1,1]){
     box(s*1.034,1.409,0,.147,2.818,.186,oak);
     box(s*1.034,.107,0,.166,.214,1.423,timber);
     beam([s*1.034,.154,.64],[s*1.034,1.026,0],.107,boards);
    }
    for(const y of [.427,2.368])rod([-1.193,y,0],[1.193,y,0],.096,boards,10);
    for(let i=0;i<33;i++)box((i-16)*.049,1.824,.018,.03,1.146,.024,linen);
    box(0,.984,.079,1.616,1.146,.041,rug);
    table(0,0,1.162,1.363,.51,.472);
   });
   for(let j=0;j<4;j++)box(2.159,.272+.665*j,-1.373,1.181,.081,1.268,boards);
   for(const s of [-1,1])box(2.155+s*.551,1.31,-1.373,.091,2.652,1.258,timber);
   for(let j=0;j<3;j++)for(let i=-1;i<=1;i++){
    const x=2.151+i*.297,y=.472+.663*j;
    rod([x,y,-1.832],[x,y,-.741],.144,[scarlet,rug,linen,teal][(j+i+2)%4]);
   }
   for(let i=0;i<6+level;i++){
    const a=tau*i/8;
    sphere(2.11+.351*cos(a),.461+(.06*rnd()),1.681+.351*sin(a),.185,.184,.185,[0x9e2421,0x0a6568,0xe4ae4e][i%3]);
   }
   cyl(2.11,.221,1.681,.41,.442,boards,12,.57);ring(2.11,.443,1.681,.562,.044,oak);
   box(-2.235,2.446,1.905,1.714,.097,.111,timber);
   for(let s of [-1,1])box(-2.235+s*.721,2.834,1.905,.046,.774,.048,oak);
   for(let i=0;i<5;i++){
    const u=-2.813+i*.294,col=[0xaa2f24,0xdaa03e,0x1c6261,0x744034,0xe4c791][i];
    const q=j=>[u+.078*sin(j*tau/12),2.066+.414*cos(j*tau/12),1.934+.046*cos(j*tau/12)];
    for(let j=0;j<12;j++)rod(q(j),q(j+1),.054,col,6);
    box(u,2.027,1.945,.214,.102,.086,0xb17339);
   }
   if(level>1)box(-.365,.016,2.213,2.367,.026,.967,rug);
   if(level>1){
    for(let i=0;i<4;i++){
     const z=-1.677+i*.817;
     box(3.121,1.566,z,.054,2.144,.77,[scarlet,rug,teal,rug][i]);
     box(3.123,.599,z,.079,.111,.779,brass);
    }
    box(3.124,2.688,-.451,.121,.147,3.725,oak);
   }
   if(level===3){
    barrel(-2.413,0,-.473);
    shadeLine(-2.962,2.959,3.162,2.045,13);
   }
  });
 }
 return {market,barn,drill,forge,inn:()=>courtyard(false),mill,stable,watchtower,bazaar,imaret,loom,school:()=>courtyard(true)};
}
