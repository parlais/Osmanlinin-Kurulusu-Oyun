// Tarihî siluetler ve ortak malzemeler. Bütün ölçüler küçültülmüş oyun ölçeğinde.
import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,scarlet,teal,rug,brick,slate,brass,iron,umber,black,cream} from '../geometri.mjs';
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
import {historicParts} from './parcalar.mjs';
export function sheet01(k,p){
 const {at,box,face,panel,beam,rod,cyl,sphere,ring,pick,rnd}=k;
 const {roof,lean,frame,window,door,arch,spandrel,column,arcade,dome,barrel,sack,pot,crate,table,chimney,fence}=p;
 const {pale,mortar,lead,trim,archWindow,drum,coneRoof,crenels,towerBox,wall,passage,canopy,buttress,
  minaret,finial,cypress,plants,steps,belt,panes,both,basin,gallery,portal,canopyRow}=historicParts(k,p);
 function sophia(late){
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
  finial(0,8.249,0,1.33);
  // Ahşap minare batı yarım kubbesinin yanındaki güney baskı kulesindedir.
  const x=-3.55,z=2.994;
  box(x,3.925,z,.977,2.736,1.121,mortar);
  box(x,5.339,z,1.058,.146,1.187,baseStone);
  cyl(x,7.428,z,.313,4.09,boards,12,.272);
  for(let i=0;i<12;i++)at(x,0,z,tau*i/12,()=>{
   beam([0,5.406,.298],[0,9.451,.262],.039,timber);
   box(0,8.469,.426,.049,.438,.053,oak);
   beam([0,7.901,.249],[0,8.279,.413],.06,timber);
  });
  for(let y of [8.235,8.672])cyl(x,y,z,.487,.096,timber,12);
  coneRoof(x,9.359,z,.417,1.516);
  if(late)minaret(-5.295,4.119,11.092,1,brick,.353,'',.263);
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const a=sx*2.749,b=sz*3.056;
   box(a,5.839,b,.657,.739,.687,stone);
   archWindow(a,5.768,b+.348,.231,.338,brick);
   cyl(a,6.328,b,.539,.342,slate,4,.036);
  }
 }
 function hippodrome(part){
  if(!part){
  box(0,.082,0,4.296,.164,17.627,baseStone);
  for(let s of [-1,1]){
   for(let j=-10;j<=10;j++)if(j!==s*7)box(s*2.157,.172,j*.83,.366,.314,.789,pick([stone,mortar,baseStone]));
   for(let i=0;i<6;i++)box(s*2.648,.098,(rnd()-.5)*14,.397,.219,.647,mortar,rnd()*.744);
  }
  steps(0,0,8.654,2.182,.18,2,.266);
  }
  // Mısır dikilitaşı. Kaide üzerine kabartma kuşaklar ve granit piramit.
  const red={...plaster,base:0xa15b42,tint:0xb46d55,size:1.5};
  const tapered=(z,y,h,w,v,mat)=>{
   const q=(i,top)=>[(top?v:w)*(i===0||i===3?-.5:.5),y+(top?h:0),z+(top?v:w)*(i<2?.5:-.5)];
   for(let j=0;j<4;j++)panel(q(j,0),q((j+1)%4,0),q((j+1)%4,1),q(j,1),mat);
  };
  if(!part||part==='theodosius'){
  for(const [y,w,h,mat] of [[.32,2.321,.36,baseStone],[.578,2.094,.179,lightStone],[1.321,1.806,1.414,stone],[2.104,2.09,.164,lightStone],[2.308,1.861,.237,baseStone],[2.459,2.044,.118,lightStone]])box(0,y,5.668,w,h,w,mat);
  both(0,5.668,1.81,1.81,()=>{
   for(let j=-2;j<=2;j++){
    const x=j*.329;
    archWindow(x,.846,0,.231,.824,lightStone);
    cyl(x,1.079,.05,.084,.525,lightStone,6,.061);
    sphere(x,1.438,.044,.094,.119,.074,lightStone,6,3);
   }
   box(0,1.856,.056,1.828,.102,.105,lightStone);
  });
  tapered(5.668,2.512,5.874,1.309,.878,red);
  tapered(5.668,8.386,.879,.878,.009,red);
  both(0,5.668,1,1,()=>{
   for(let j=0;j<16;j++){
    const y=2.8+j*.339,z=.16-(y-2.51)*.0367;
    box(0,y,z,.164,.031,.015,0x864e3d);
    beam([-.088,y+.051,z],[.1,y+.128,z-.003],.024,0x894934);
   }
  });
  }
  if(!part||part==='delphi'){
  // Yılanlı Sütun, üç ayrı sarmal tunç gövde.
  for(let j=0;j<3;j++)cyl(0,.281+j*.216,.489,.941-j*.117,.216,stone,12);
  for(let j=0;j<3;j++){
   const bronze=j===1?0x7f713e:0x70623a;
   const q=t=>{const r=.258+Math.max(0,t-.84)*1.82,a=j*tau/3+t*tau*1.681;return [r*sin(a),.766+t*3.877,.489+r*cos(a)]};
   for(let i=0;i<36;i++)rod(q(i/36),q((i+1)/36),.169,bronze,7,.168,false);
   at(...q(1),j*tau/3+tau*1.681,()=>{
    sphere(0,.026,.108,.175,.157,.324,bronze,8,4);
    sphere(0,-.043,.336,.149,.071,.144,0x665736,7,3);
    for(let s of [-1,1])sphere(s*.116,.089,.242,.035,.034,.035,black,6,3);
   });
  }
  }
  if(!part||part==='walled'){
  // Örme dikilitaşta kaplama yok, sökülmüş taş yüzler görünür.
  for(let j=0;j<3;j++)box(0,.346+j*.301,-5.972,2.66-j*.26,.302,2.66-j*.26,stone);
  for(let i=0;i<26;i++){
   const w=1.961-i*.048;
   tapered(-5.972,1.097+i*.327,.329,w,w-.051,i%5===2?mortar:stone);
   if(i%3===0)box(0,1.098+i*.327,-5.972,w+.031,.058,w+.031,baseStone);
  }
  tapered(-5.972,9.594,.453,.716,.244,stone);
  box(0,10.05,-5.972,.261,.088,.254,mortar);
  }
  if(!part)for(let j=0;j<5;j++)plants(j%2?-2.348:2.348,.064,j*2.771-6,.631,3,0x918045);
 }
 function fatih(){
  box(0,.119,0,13.329,.238,15.561,baseStone);
  box(0,1.842,-3.712,12.236,3.684,7.971,stone);
  belt(0,-3.712,12.236,7.971,[.573,3.275],baseStone);
  box(0,4.034,-2.773,6.174,3.428,5.984,lightStone);
  for(let s of [-1,1]){
   for(let i=0;i<3;i++){
    const x=s*4.528,z=-.977-i*2.585;
    cyl(x,3.847,z,1.256,.36,stone,8);
    canopy(x,4.012,z,1.256,1.127,true,false,16);
   }
   at(s*6.122,0,-3.715,s*pi/2,()=>{
    for(let i=-1;i<=1;i++){
     archWindow(i*2.553,.751,0,.693,1.337,baseStone,true,true);
     archWindow(i*2.553,2.305,0,.555,.742,brick,false,true);
     arch(i*2.553,1.952,.032,2.196,1.098,.116,.139,lightStone,false,true,8);
    }
   });
   box(s*2.913,5.467,-.006,.526,1.481,.758,lightStone);
   coneRoof(s*2.913,6.156,-.006,.411,.343,8);
   at(s*3.106,0,-2.831,s*pi/2,()=>panes(0,4.311,0,5,1.042,.547,.998,brick,false,true));
   at(s*4.452,0,-7.701,pi,()=>panes(0,.865,0,2,1.211,.741,1.756,baseStone,true,true));
   minaret(s*6.378,.126,10.979,1,lightStone,.345);
  }
  at(0,0,-5.381,pi,()=>{
   cyl(0,2.33,0,2.497,4.656,stone,20);
   cyl(0,4.599,0,2.602,.142,baseStone,20);
   for(let i=-4;i<=4;i++)at(0,0,0,pi*i/10,()=>{
    archWindow(0,.896,2.499,.597,1.263,baseStone,true,true);
    archWindow(0,3.763,2.499,.428,.641,brick);
   });
   canopy(0,4.704,0,2.591,1.716,false,true,20);
  });
  arch(0,3.197,.28,4.806,2.219,.187,.283,lightStone,true,true,16);
  panes(0,3.536,.228,3,1.106,.604,1.134,brick,true,true);
  portal(0,.221,.306,1.633,2.671);
  drum(0,5.726,-2.733,3.029,.93,16,stone,baseStone);
  dome(0,6.471,-2.733,3.136,2.353);
  // Ortası açık avlu. Revakların altından şadırvana kadar görülebilir.
  gallery(0,.213,1.979,11.667,2.879,5);
  box(0,3.161,1.136,12.191,.175,2.142,slate);
  canopyRow(0,3.251,1.2,5,2.367,1.021);
  for(let s of [-1,1]){
   at(s*5.601,0,4.666,-s*pi/2,()=>{
    box(0,1.548,-.744,5.803,3.071,.342,stone);
    gallery(0,.217,.749,5.263,2.732,3);
    box(0,3.041,0,5.869,.162,2.006,slate);
    canopyRow(0,3.099,0,3,1.854,.841);
    at(0,0,-.925,pi,()=>panes(0,.84,0,3,1.858,.552,1.172,baseStone,false,true));
   });
   box(s*3.682,1.026,7.268,5.681,2.051,.634,stone);
   box(s*3.682,2.059,7.268,5.743,.191,.749,slate);
   panes(s*3.611,.768,7.59,3,1.694,.491,.824,baseStone,false,true);
  }
  passage(0,7.259,1.773,.746,1.656,.829);
  box(0,2.646,7.259,2.319,.12,.973,slate);
  basin(0,.229,4.267,1.01);
 }
 function topkapi(){
  box(0,.101,0,15.793,.202,10.587,baseStone);
  for(let s of [-1,1]){
   const x=s*3.062,z=3.268;
   wall(s*3.807,2.339,s*7.869,2.339,4.146,.671,5,4.146,false);
   box(s*2.389,2.331,2.336,1.937,4.661,1.683,stone);
   cyl(x,3.622,z,1.457,7.243,lightStone,8);
   for(let y of [.397,.686,6.212,6.369,7.204])cyl(x,y,z,1.526,.13,baseStone,8);
   for(let i=0;i<8;i++)at(x,0,z,tau*(i+.5)/8,()=>{
    for(let y of [2.031,4.195])archWindow(0,y,1.355,.159,.622,baseStone);
    archWindow(0,6.516,1.355,.292,.554,brick,true);
    for(let j of [-1,0,1])box(j*.356,6.078,1.383,.136,.307,.205,lightStone);
   });
   coneRoof(x,7.252,z,1.614,2.781,16);
   finial(x,10.149,z,.849);
   at(s*5.024,.176,-2.82,0,()=>{
    box(0,1.332,-.979,4.622,2.664,1.804,pale);
    panes(0,.819,-.066,3,1.264,.546,1.191,timber,true,true);
    at(0,0,-1.891,pi,()=>panes(0,.724,0,3,1.277,.539,1.107,timber,true,true));
    at(s*2.323,0,-.962,s*pi/2,()=>archWindow(0,.798,0,.572,1.128,timber,true,true));
    box(0,.209,-1.904,4.639,.283,.104,baseStone);
    for(let j=-1;j<=1;j++){
     const a=j*1.881;
     box(a,1.318,1.317,.163,2.637,.175,oak);
     for(let h of [-1,1])beam([a,1.961,1.314],[a+h*.553,2.536,1.314],.112,timber);
    }
    box(0,2.593,1.316,4.635,.172,.195,timber);
    roof(0,2.656,-.268,5.147,4.135,1.129,.165);
   });
   cypress(s*6.394,.18,.232,s<0?1.069:.824);
   plants(s*4.776,.181,.395,2.641,6);
  }
  passage(0,2.334,2.919,1.696,2.652,1.521,lightStone,false);
  box(0,4.493,2.335,3.092,.363,1.721,stone);
  box(0,4.689,2.325,6.714,.196,1.819,baseStone);
  for(let i=-2;i<=2;i++){
   box(i*.953,5.038,2.834,.584,.609,.632,stone);
   box(i*.953,5.367,2.834,.631,.072,.681,tile);
  }
  for(let j=-1;j<=1;j++)for(let s of [-1,1])box(j*.729+s*.169,4.409,3.223,.214,.489,.146,lightStone);
  box(0,1.349,-4.649,5.927,2.691,1.122,plaster);
  at(0,0,-5.229,pi,()=>panes(0,.787,0,4,1.35,.523,1.194,timber,true,true));
  gallery(0,.182,-3.572,5.702,2.422,3,false,false);
  roof(0,2.731,-4.166,6.51,2.451,.932,.314);
  door(0,.197,-4.085,1.121,1.902);
 }
 function galata(){
  const r=y=>2.467-.036*y;
  for(let j=0;j<5;j++){
   const y=j*1.739;
   cyl(0,y+.87,0,r(y),1.743,mortar,24,r(y+1.74));
   for(let i=0;i<8;i++)if(j||i!==0)at(0,0,0,(i+j%2*.5)*tau/8,()=>{
    const width=j>2?.462:.269;
    const sill=y+(j===2?1.193:.522);
    archWindow(0,sill,r(sill+.049),width,j===2?.658:.918,j===4?brick:baseStone,j>1);
    if(j===4)arch(0,y+1.202,r(y+1.153),width,.342,.074,.124,brick,false,true,8);
   });
  }
  for(let y of [.162,3.526,4.377,4.556,8.574])cyl(0,y,0,r(y)+.052,y<1?.312:.117,y<1?baseStone:brick,24);
  for(let i=0;i<48;i++)at(0,0,0,tau*i/48,()=>{
   const q=(dx,dy)=>[dx,4.469+dy,r(4.46)+.027];
   face(q(-.121,0),q(0,.074),q(.121,0),q(0,-.074),0xa45739);
  });
  steps(0,0,2.467,1.29,.443,3,.226);
  door(0,.425,2.389,.977,1.439);
  arch(0,1.778,2.589,1.119,.53,.148,.197,lightStone,false,false);
  for(let i=0;i<16;i++)at(0,0,0,i*tau/16,()=>{
   const w=2.303*Math.tan(pi/16);
   beam([0,7.987,2.098],[0,8.797,2.439],.151,timber);
   box(0,9.343,2.294,2*w,1.217,.112,plaster);
   box(-w,9.371,2.36,.093,1.349,.11,oak);
   window(0,9.417,2.381,.423,.624);
  });
  for(let y of [8.728,8.899,9.979])cyl(0,y,0,2.529,.146,oak,16);
  cyl(0,10.198,0,2.746,.387,slate,24,1.967);
  coneRoof(0,10.271,0,2.061,2.38,24);
  finial(0,12.768,0,1.015);
 }
 return {hippodrome,'hagia-fatih':()=>sophia(false),'hagia-kanuni':()=>sophia(true),'fatih-old':fatih,topkapi,'galata-late':galata};
}
