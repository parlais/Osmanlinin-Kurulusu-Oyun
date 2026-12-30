// Tarihî siluetler ve ortak malzemeler. Bütün ölçüler küçültülmüş oyun ölçeğinde.
import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,scarlet,teal,rug,brick,slate,brass,iron,umber,black,cream} from '../geometri.mjs';
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
import {historicParts} from './parcalar.mjs';
export function sheet05(k,p){
 const {at,box,face,panel,beam,rod,cyl,sphere,ring,pick,rnd}=k;
 const {roof,lean,frame,window,door,arch,spandrel,column,arcade,dome,barrel,sack,pot,crate,table,chimney,fence}=p;
 const {pale,mortar,lead,trim,archWindow,drum,coneRoof,crenels,towerBox,wall,passage,canopy,buttress,
  minaret,finial,cypress,plants,steps,belt,panes,both,basin,gallery,portal,canopyRow}=historicParts(k,p);
 function theatre(){
  // Yarım dairedeki her oturma sırası, taşları sökülmüş geçit ve
  // merdivenler için bağımsız dilimlere ayrılır.
  const center=2.014;
  const polar=(r,a,y)=>[r*sin(a),y,center-r*cos(a)];
  function wedge(r0,r1,a,b,h,mat){
   const q=[polar(r0,a,0),polar(r0,b,0),polar(r1,b,0),polar(r1,a,0)];
   const top=q.map(([x,,z])=>[x,h,z]);
   for(let i=0;i<4;i++)panel(q[i],q[(i+1)%4],top[(i+1)%4],top[i],mat);
   panel(...top,mat);
  }
  box(0,.074,2.573,11.012,.148,2.93,baseStone);
  cyl(0,.059,center,2.354,.124,stone,20);
  for(let row=0;row<9;row++)for(let j=0;j<27;j++){
   const a=pi*(j/27-.5),b=a+pi/27-.002,r=2.171+row*.494;
   const path=j%7===6;
   const lost=(row>5&&j>15&&j<20)||(row>6&&j>3&&j<7)||(j<2&&row>4)||(j>23&&row>6);
   const outerOpening=[1,2,5,6,7,10,11].includes(Math.floor((j+.5)*13/27));
   const h=.418+row*.351-(lost?(1+rnd())*.492:0)-(outerOpening&&row>=6?.83:0);
   if(path){
    wedge(r,r+.237,a,b,h-.147,baseStone);
    wedge(r+.244,r+.49,a,b,h,stone);
   }else wedge(r,r+.484,a,b,h+(rnd()-.5)*.068,pick([stone,stone,baseStone,mortar]));
  }
  for(let i=0;i<13;i++)at(0,0,center,(i-6)*pi/13,()=>{
   const h=3.418+rnd()*1.039;
   if([1,2,5,6,7,10,11].includes(i)){
    passage(0,-6.913,1.108,.822,2.996,.674,brick,false);
    for(let s of [-1,1])box(s*.697,1.871,-6.929,.328,3.743,.814,pick([mortar,stone]));
    box(0,3.717,-6.929,1.634,.184,.813,stone);
    for(let j=0;j<2;j++)if(rnd()>.19)box(j*.681-.416,3.998,-6.927,.664,.378,.724,mortar);
   }else{
    box(0,h*.453,-6.921,1.514,h*.906,.709,mortar);
    box(-.397,h-.244,-6.924,.686,.447,.736,stone);
    box(0,2.423,-6.925,1.532,.117,.751,brick);
    if(i===4||i===8)plants(.216,h*.918,-6.809,.718,3,0x737f39);
   }
  });
  for(let s of [-1,1]){
   const x=s*5.433;
   passage(x,2.242,1.646,.911,1.533,.982,brick,false);
   for(let q of [-1,1]){
    const a=x+q*.967;
    box(a,1.282,2.233,.47,2.562,.921,stone);
    box(a,2.624,2.233,.509,.189,.947,baseStone);
   }
   for(let j=0;j<3;j++)box(x-.839+j*.798,2.837,2.218,.757,.418,.844,stone);
   for(let j=0;j<3;j++){
    const x=s*(1.783+1.212*j),h=.574+rnd()*1.014;
    box(x,.31,4.049,.701,.335,.719,baseStone);
    cyl(x,h/2+.468,4.053,.238,h,lightStone,10,.209);
    cyl(x,.575,4.053,.321,.148,stone,12);
    if(j===2)box(x,h+.494,4.051,.614,.143,.552,lightStone,.178);
   }
   for(let j=0;j<7;j++)box(s*(5.586+rnd()*1.141),.218+j*.065,3.633+rnd()*1.041,.721,.431,.427,pick([baseStone,mortar,stone]),rnd());
   plants(s*3.974,.092,4.271,1.789,4,0x746241);
  }
 }
 function kilns(){
  const clay=0xb86336,blue=0x235467;
  box(0,.11,0,9.413,.23,7.712,baseStone);
  box(0,1.266,-3.704,9.431,2.531,.315,stone);
  box(0,2.593,-3.705,9.587,.146,.446,tile);
  for(let j=-2;j<=2;j++)box(j*2.041,1.138,-3.869,.226,2.276,.174,baseStone);
  for(let j=0;j<9;j++)rod([-3.591,.283+j*.135,-3.952],[-1.457,.283+j*.135,-3.952],.077,oak,6);
  for(const s of [-1,1]){
   box(s*4.538,.472,-.131,.332,.947,7.514,stone);
   box(s*3.274,.441,3.572,2.626,.886,.427,stone);
  }
  for(let j=0;j<2;j++)at(-.4+j*2.653,.196,-2.122,0,()=>{
   const h=j?3.48:3.927;
   const profile=[[0,1.277],[.224,1.315],[1.217,1.297],[1.689,1.164],[2.499,.791],[h-.654,.381],[h,.366]];
   for(let i=1;i<profile.length;i++){
    const [y,r]=profile[i-1],[v,w]=profile[i];
    cyl(0,(y+v)/2,0,r,v-y,brick,16,w);
    if(i!==1)cyl(0,y,0,r+.028,.069,0x945035,16);
   }
   cyl(0,h,0,.414,.115,0xa05532,16);
   cyl(0,h+.054,0,.32,.042,black,16);
   archWindow(0,.031,1.301,.733,.881,brick,true);
   arch(0,.587,1.38,.727,.336,.187,.271,brick,false,false,10);
   for(let s of [-1,1])box(s*.456,.309,1.375,.189,.581,.26,brick);
   for(let s of [-1,0,1])rod([s*.181,.127,1.399],[s*.242,.116,1.831],.079,oak,6);
  });
  at(-3.631,.177,.326,pi/2,()=>{
   box(0,1.824,-.853,5.899,3.645,.246,stone);
   box(0,3.676,-.853,6.054,.159,.311,oak);
   at(0,0,-.989,pi,()=>panes(0,2.469,0,3,1.618,.554,.712,brick,true,true));
   for(let s of [-1,1]){
    box(s*2.752,1.533,1.132,.168,3.067,.183,oak);
    beam([s*2.752,2.394,1.119],[s*2.237,2.987,1.119],.113,timber);
   }
   lean(0,3.109,.219,6.383,2.861,.826);
   box(0,2.982,1.509,6.125,.146,.116,oak);
   for(let j=0;j<3;j++){
    const y=.463+.749*j;
    box(0,y,-.456,4.888,.101,.622,oak);
    for(let i=0;i<5;i++){
     const x=(i-2)*.836;
     if(i===4&&j!==1)pot(x,y+.063,-.434,.462,clay);
     else{
      const z=-.294,a=y+.369;
      rod([x,a,z-.079],[x,a,z],.301,cream,16,.321);
      for(let r of [.102,.282])ring(x,a,z+.019,r,.021,blue,12,3,'xy');
      for(let m=0;m<6;m++){
       const q=(r,t)=>[x+r*sin(t+m*pi/3),a+r*cos(t+m*pi/3),z+.023];
       face(q(.089,0),q(.182,.291),q(.276,0),q(.182,-.291),blue);
      }
     }
    }
   }
   table(0,0,.744,3.239,.921);
   for(let i=-1;i<=1;i++){
    cyl(i*.795,.835,.728,.221,.123,cream,12,.306);
    ring(i*.795,.911,.728,.244,.021,blue,12,3);
   }
  });
  table(1.976,.196,1.846,2.544,1.081,.548);
  for(let j=0;j<2;j++)for(let i=0;i<4;i++)pot(.976+i*.634,.771,1.597+j*.473,.568,clay);
  for(let j=0;j<4;j++)pot(.117+j*.599,.218,2.991,.639+rnd()*.143,clay);
  at(3.899,.18,.461,-pi/2,()=>{
   for(let i=0;i<4;i++)for(let j=0;j<7;j++)rod([(j-3)*.273,i*.223+.139,-.412],[(j-3)*.273,i*.223+.139,.53+rnd()*.092],.134,boards,6);
   lean(0,1.222,.074,2.524,1.446,.512);
   for(let s of [-1,1])box(s*1.092,.607,.669,.136,1.215,.142,oak);
  });
 }
 function timberHall(well){
  const w=well?5.725:6.849,d=well?5.744:7.099,x=well?.988:0,f=d/2,r=-d/2;
  box(0,.242,0,w,.489,d,stone);
  const y=well?2.988:3.446;
  frame(0,.477,-.779,w-.441,d-1.94,y-.483,plaster);
  for(let side of [-1,1]){
   at(side*(w-.441)/2,0,-.798,side*pi/2,()=>{
    if(well){
     window(-.41,1.994,0,.431,.726);
     box(0,1.373,0,d-1.951,.096,.089,oak);
    }else panes(0,1.237,.017,3,1.41,.541,1.169,baseStone,true,true);
   });
   box(side*(w/2-.247),1.741,f-.214,.208,y-.316,.206,timber);
   box(side*(w/2-.247),.594,f-.214,.343,.239,.336,lightStone);
  }
  at(0,0,r+.18,pi,()=>panes(0,1.331,.018,well?2:3,1.681,.526,1.034,timber,true,true));
  door(x,.488,f-1.736,well?1.023:1.317,y-1.023,false,!well);
  for(let s of well?[0]:[-1,1]){
   box(s*1.149,y*.5+.19,f-.217,.187,y-.413,.19,oak);
   box(s*1.149,.57,f-.217,.317,.234,.326,lightStone);
   for(let j of [-1,1])beam([s*1.149,y-.818,f-.207],[s*1.149+j*.698,y-.125,f-.207],.119,timber);
   if(!well){
    for(let i=0;i<3;i++)box(s*(1.764+i*.336),1.966,f-.32,.336,1.881,.042,i!==1?linen:s<0?scarlet:teal);
   }
  }
  box(0,y-.132,f-.194,w-.161,.204,.193,timber);
  roof(0,y,0,w+.429,d+.401,well?1.438:1.699,.106);
  steps(x,0,f,1.809,.514,3,.231);
  if(well){
   at(-1.359,.484,1.792,0,()=>{
    for(let i=0;i<3;i++)for(let j=0;j<12;j++)at(0,0,0,tau*(j+i*.5)/12,()=>box(0,.129+i*.237,.581,.299,.219,.211,j%3?stone:baseStone));
    cyl(0,.099,0,.538,.061,0x294242,12);
    for(let s of [-1,1])box(s*.688,.968,0,.147,1.941,.157,timber);
    rod([-.826,1.712,0],[.829,1.712,0],.122,oak,10);
    for(let i=-2;i<=2;i++)ring(i*.083,1.712,0,.126,.041,0xb3834c,10,4,'yz');
    rod([0,1.621,.123],[0,.779,.123],.027,0x9c6b39,6);
    cyl(0,.792,.088,.172,.316,boards,10,.226);
    for(let i=0;i<2;i++)ring(0,.667+i*.251,.088,.182+i*.041,.027,iron,10,4);
   });
  }else{
   at(2.367,3.472,-1.527,0,()=>{
    cyl(0,1.298,0,.361,2.607,boards,10,.313);
    cyl(0,2.321,0,.362,.346,timber,10,.537);
    for(let j=0;j<8;j++)at(0,0,0,j*pi/4,()=>{
     box(0,3.013,.4,.068,1.081,.079,oak);
     box(.141,2.643,.379,.047,.367,.051,oak);
    });
    for(let v of [2.456,2.876,3.548])cyl(0,v,0,.532,.097,timber,8);
    coneRoof(0,3.45,0,.614,.948,8);
   });
   box(2.64,1.311,-3.536,3.113,2.632,.728,mortar);
   for(let j=0;j<4;j++){
    box(j*.711+1.616,2.743,-3.527,.699,.326,.758,stone);
    box(j*.711+1.616,2.352,-3.527,.699,.138,.758,brick);
   }
   for(let j=0;j<8;j++)sphere(3.446+rnd()*.4,.217,-2.741+j*.644,.302,.411,.331,j%2?baseStone:stone,7,4);
  }
 }
 function wharf(){
  for(let j=0;j<5;j++){
   const z=-5.82+j*2.824;
   box(0,1.367,z,8.136,.255,.272,timber);
   for(let s of [-1,1]){
    box(s*3.716,1.052,z,.327,2.106,.341,oak);
    for(let y of [.22,1.521,2.009])box(s*3.716,y,z,.354,.089,.363,iron);
    if(j<4){
     beam([s*3.708,.313,z],[s*3.709,1.384,z+1.429],.187,oak);
     beam([s*3.708,1.382,z+1.411],[s*3.708,.335,z+2.823],.189,oak);
    }
    beam([s*3.709,.262,z],[s*2.238,1.33,z],.209,timber);
   }
  }
  for(let i=0;i<24;i++)box((i-11.5)*.331,1.567,-.184,.323,.158,11.946,i%3?boards:oak);
  at(-.492,1.637,-3.936,0,()=>{
   box(0,1.492,-1.93,5.739,2.982,.24,mortar);
   for(let s of [-1,1]){
    box(s*2.657,1.499,.012,.422,2.997,4.153,stone);
    box(s*2.657,2.499,.012,.48,.174,4.153,brick);
    box(s*2.233,1.487,1.871,.287,2.973,.241,timber);
    beam([s*2.23,2.207,1.873],[s*1.55,2.895,1.873],.126,oak);
    at(s*2.88,0,0,s*pi/2,()=>panes(0,.622,.031,2,1.609,.653,1.341,brick,true));
   }
   box(0,2.911,1.922,5.157,.208,.231,timber);
   at(0,0,0,pi/2,()=>roof(0,3.012,.019,4.719,6.453,1.283));
   for(let i=0;i<3;i++)for(let j=0;j<2;j++)crate(-1.471+i*.939,.003+j*.713,-.708,.912);
   at(0,0,-2.054,pi,()=>panes(0,.804,0,3,1.522,.571,1.133,brick,true));
  });
  for(let j=0;j<4;j++)barrel(-2.993+(j%2)*.921,1.642,-1.197+Math.floor(j/2)*1.012,.946);
  for(let j=0;j<3;j++)crate(-2.986+.94*j,1.641,2.369,.926);
  at(1.395,1.647,1.209,1.119,()=>{
   box(0,2.675,0,.297,5.347,.308,timber);
   for(let s of [-1,1]){
    box(s*.631,.094,0,.219,.182,2.632,oak);
    beam([s*.627,.188,-.847],[0,3.041,0],.141,oak);
    beam([s*.627,.184,.896],[0,2.755,0],.142,oak);
    box(s*.538,.564,.943,.123,1.063,.136,timber);
   }
   beam([0,4.887,-.367],[0,5.597,3.862],.241,oak);
   beam([0,2.978,0],[0,5.281,2.436],.178,timber);
   for(let i=0;i<4;i++)ring(0,4.651+i*.093,0,.207,.041,0xb5814b,10,4);
   rod([-.799,.817,.937],[.807,.817,.937],.182,oak,8);
   for(let i=-4;i<=4;i++)ring(i*.089,.817,.937,.187,.05,0xb58655,10,4,'yz');
   ring(0,5.183,3.677,.218,.081,timber,12,5,'yz');
   const rope=0xbd8e54;
   rod([0,5.562,3.667],[0,3.952,3.667],.043,rope,6);
   rod([0,1.006,.979],[0,5.045,3.491],.033,rope,6);
   box(0,2.878,3.662,1.216,.942,1.203,linen);
   for(let s of [-1,1]){
    box(s*.291,2.888,3.662,.058,.969,1.235,oak);
    box(0,2.888,3.662+s*.307,1.244,.968,.074,oak);
    for(let h of [-1,1])rod([s*.516,3.345,3.664+h*.508],[0,4.058,3.667],.033,rope,6);
   }
  });
  for(let j=0;j<4;j++)ring(-2.46,1.681+j*.025,4.156,.339+j*.058,.039,0xb88853,12,4);
 }
 function eskihisar(){
  box(0,.124,0,15.478,.249,11.272,baseStone);
  for(const s of [-1,1]){
   for(const t of [-1,1]){
    const x=s*6.285,z=t*4.103,h=t>0?6.143:6.684;
    towerBox(x,z,2.83,2.657,h,4,4,true,true);
    box(x,.529,z,3.06,1.061,2.915,mortar);
    both(x,z,2.83,2.657,()=>{
     archWindow(0,h-1.731,.018,.348,.991,brick,true);
     for(let j=-1;j<=1;j++)arch(j*.823,h-1.406,.047,.687,.611,.114,.129,brick,false,false,8);
    });
   }
   towerBox(s*2.738,-4.61,1.86,1.753,5.297,3,3,true);
   box(s*2.738,3.653,-5.491,.113,.711,.037,black);
   wall(s*6.666,-3.218,s*6.666,3.236,4.193,.716,8);
   wall(s*4.964,4.111,s*1.717,4.111,4.361,1.047,4);
   box(s*1.497,2.48,4.329,.979,4.961,1.894,stone);
   for(let y of [1.911,3.171,4.427])box(s*1.497,y,4.337,1.052,.154,1.959,brick);
   for(let j=0;j<3;j++)arch(s*(2.391+j*.925),2.599,4.634,.728,.584,.124,.201,brick,false,false,8);
   for(let j=0;j<8;j++)sphere(s*(2.281+rnd()*2.826),.239,4.998+rnd()*.64,.549,.513,.498,j%2?baseStone:stone,6,4);
   plants(s*3.031,.23,5.227,2.729,6,0x817738);
  }
  wall(-5.519,-4.286,5.533,-4.286,4.331,.693,12);
  passage(0,4.321,2.263,1.885,2.125,1.179,lightStone,true);
  door(0,.119,4.322,2.013,2.421,true,true);
  box(0,4.198,4.333,2.519,1.628,1.857,stone);
  box(0,4.899,4.324,4.198,.176,2.151,baseStone);
  for(let j=-2;j<=2;j++)box(j*.859,5.261,4.929,.463,.574,.451,stone);
  for(let i=-1;i<=1;i++)arch(i*1.021,3.732,5.311,.747,.473,.107,.133,brick,false,false,8);
  for(let i=0;i<12;i++)box(-5.668,.304+i*.172,1.494-i*.412,1.19,.596+i*.346,.432,stone);
  box(1.179,1.589,-2.743,5.954,3.164,2.037,stone);
  roof(1.179,3.16,-2.737,6.678,2.741,1.21,.296);
  door(.881,.207,-1.721,1.018,1.907);
  for(let s of [-1,1])archWindow(.873+s*1.848,1.128,-1.71,.52,1.017,brick,true,true);
 }
 return {'iznik-theatre':theatre,'iznik-kilns':kilns,'izmit-orhan':()=>timberHall(false),'izmit-wharf':wharf,'sogut-well':()=>timberHall(true),eskihisar};
}
