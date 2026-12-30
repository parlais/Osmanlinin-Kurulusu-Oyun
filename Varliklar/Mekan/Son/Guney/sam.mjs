// S13. Emeviyye’nin avlusu kuzeyde. Kütüphane, geç dönem türbe
// ilaveleri ve 1566 sonrasının medrese/çarşı kanatları bu kesitte yok.
import {stone,baseStone,lightStone,slate,black,plaster} from '../../geometri.mjs';
import {bone,basalt,sand,lapis} from './ortak.mjs';
const {PI}=Math;
export function damascus(k,p,h,m,f){
 const {box,cyl,at,beam}=k;
 function umayyad(){
  const width=18.5;
  f.court(width,7.87,2.21,6.31,5,false);
  box(0,1.322,-3.881,width,2.644,4.7,stone);
  for(const z of [-5.476,-3.89,-2.301]){
   p.roof(0,2.647,z,18.73,1.57,.59,.496,slate)
  }
  for(const s of [-1,1]){
   at(s*5.41,.172,-1.064,0,()=>f.walk(6.9,5,1.876,.79,false,true));
   at(0,0,0,s*PI/2,()=>{for(let i=0;i<5;i++)f.slit(s*(1.955+.87*i),1.67,9.25,.282,.907)});
   at(0,0,-6.232,PI,()=>{
    for(let q=0;q<5;q++)f.slit(s*(1.914+q*1.215),1.626,0,.26,.786)
   });
  }
  // Transept üstünde Kubbetü’n-nesr.
  box(0,1.947,-3.51,3.354,3.894,5.788,bone);
  at(0,3.873,-3.51,PI/2,()=>p.roof(0,0,0,6.03,3.47,.95,.499,slate));
  m.dome(0,4.39,-3.595,1.484,1.33,1.237,{lit:true,n:16});
  for(const x of [-.906,0,.906]){
   f.arc(x,1.438,-.582,.784,.648,.107,.22,sand);
   h.archWindow(x,2.637,-.59,.509,.861,baseStone,true);
   box(x,.846,-.578,.739,1.32,.08,black)
  }
  for(const x of [-1.366,-.448,.448,1.366])cyl(x,.82,-.431,.119,1.336,bone,7,.114,false);
  for(const s of [-1,1])beam([s*1.723,3.884,-.477],[0,4.86,-.477],.151,sand);
  // Üç minarenin tabanları farklı yapı evrelerine dayanır.
  f.pinnacle(-8.536,2.662,-5.643,5.61,.65,true);
  f.pinnacle(8.536,2.662,-5.643,5.38,.633);
  f.pinnacle(0,2.182,5.96,4.365,.641,true);
  for(const x of [-8.536,8.536])box(x,1.59,-5.643,1.674,3.18,1.664,stone);
  // Sekiz sütunlu hazine ve avlu şadırvanı.
  at(5.532,.174,3.911,.138,()=>{
   for(let j=0;j<8;j++)at(0,0,0,j*PI/4,()=>{
    cyl(0,.59,.877,.084,1.18,lightStone,7,.075,false);
    box(0,1.059,.877,.217,.176,.216,bone)
   });
   cyl(0,1.199,0,1.108,.169,bone,8);
   cyl(0,1.639,0,1.033,.787,sand,8);
   for(let j=0;j<8;j++)at(0,0,0,(j+.5)*PI/4,()=>{
    box(0,1.645,.962,.649,.53,.046,lapis);
    box(0,1.644,.997,.503,.392,.041,0xb59b58)
   });
   cyl(0,2.061,0,1.132,.135,bone,8);
   h.canopy(0,2.162,0,.987,.751)
  });
  h.basin(0,.18,2.23,.759,true)
 }
 function citadel(){
  box(0,.18,0,17.36,.36,10.89,baseStone);
  const xs=[-8.27,-3.06,2.63,8.27],zs=[-5.16,-.36,5.21];
  h.wall(-8.27,-5.16,8.27,-5.16,3.37,.813,23,3.37,false);
  for(const s of [-1,1]){
   h.wall(8.27*s,-5.16,8.27*s,5.21,3.37,.78,15,3.37,false);
   h.wall(8.27*s,5.21,.877*s,5.21,3.37,.78,10,3.37,false)
  }
  for(const z of zs)for(const x of z===-.36?[-8.27,8.27]:xs){
   const H=4.347+k.rnd()*.708,w=2.743+.21*k.rnd(),d=2.696+.235*k.rnd();
   h.towerBox(x,z,w,d,H,4,4,false);
   h.both(x,z,w,d,L=>{
    for(const a of [-.76,0,.76]){
     box(a,H-.699,.03,.188,.312,.061,baseStone);
     box(a,H-1.552,.045,.097,.655,.07,black)
    }
    for(let j=0;j<6;j++)box((j-2.5)*.415,H-.417,.089,.202,.458,.236,stone)
   })
  }
  // Kapının iki yanında öne taşan dar kuleler.
  for(const s of [-1,1]){
   h.towerBox(s*1.169,5.757,.754,1.641,4.041,2,3,false);
   f.slit(s*1.169,2.968,6.594,.106,.416)
  }
  h.passage(0,5.466,1.59,1.696,1.71,.763,bone,false);
  box(0,3.289,5.466,1.648,1.643,1.699,stone);
  f.arc(0,1.714,6.376,1.445,.697,.162,.178,basalt,13,0);
  p.door(0,.143,5.888,1.505,1.662,true,true);
  for(let j=0;j<3;j++)box((j-1)*.603,4.29,5.922,.298,.389,.325,stone);
  box(0,3.208,6.357,1.19,.469,.126,bone);
  for(const s of [-1,1]){
   m.block(s*4.943,-.451,2.255,5.472,2.317,{levels:[]});
   for(let i=0;i<4;i++)at(s*3.809,0,-2.36+i*1.246,-s*PI/2,()=>p.door(0,.31,0,.731,1.476));
   box(s*4.947,2.318,-.45,2.416,.118,5.501,plaster)
  }
  m.block(0,-3.046,7.347,2.457,2.762,{levels:[]});
  for(let j=-2;j<=2;j++)h.archWindow(j*1.296,.804,-1.796,.605,1.393,baseStone);
  h.basin(0,.349,.123,.741,false)
 }
 function tomb(){
  m.block(0,0,6.92,6.92,5.27,{mat:bone,levels:[],trim:sand});
  f.bands(0,0,6.95,6.95,.345,4.722,6,.321);
  h.both(0,0,6.99,6.99,(l,s,side)=>{
   if(s===1&&!side)f.gate(0,.036,.036,2.624,4.132);
   else{
    h.archWindow(0,.793,.065,1.688,2.959,bone,true,true);
    f.arc(0,2.836,.148,1.873,1.18,.196,.294,basalt)
   }
   for(const j of [-1,1]){
    box(j*2.767,2.636,.035,.259,5.172,.214,sand);
    f.slit(j*2.118,3.27,.075,.281,.984)
   }
  });
  cyl(0,5.968,0,3.541,1.45,stone,8);
  for(let j=0;j<8;j++)at(0,5.286,0,(j+.5)*PI/4,()=>{
   h.archWindow(0,.17,3.274,.789,.998,basalt,true);
   for(const s of [-1,1])box(s*1.081,.696,3.296,.13,1.421,.175,bone)
  });
  cyl(0,6.664,0,3.648,.135,bone,8);
  cyl(0,6.843,0,3.226,.326,sand,16);
  cyl(0,7.035,0,3.376,.116,bone,16);
  k.sphere(0,7.043,0,3.108,2.782,3.108,{...plaster,tint:0xf7d3af},24,12);
  h.finial(0,9.775,0,1.15);
  h.steps(0,0,3.867,2.489,.221,2,.201)
 }
 function easternGate(){
  // Roma geçitlerinden yalnız bir yan açıklığı bırak.
  const H=5.3,d=2.398;
  for(const s of [-1,1]){
   box(s*2.829,H/2,0,1.21,H,d,stone);
   box(s*5.83,H/2,0,1.711,H,d,stone);
   h.passage(s*4.231,0,1.718,d,1.989,.878,bone,false);
   box(s*4.231,4.106,0,1.671,2.413,d,stone);
   for(const z of [-1.2,1.2]){
    box(s*2.52,1.47,z,.356,2.94,.283,lightStone);
    box(s*2.517,2.963,z,.746,.241,.592,baseStone)
   }
   f.slit(s*5.901,4.248,1.213);
   f.slit(s*3.443,4.417,1.211)
  }
  h.passage(0,0,4.556,d,2.939,2.08,bone,false);
  box(0,2.511,-.042,4.396,5.019,1.81,sand);
  box(-4.231,1.435,-.036,1.628,2.87,1.839,sand);
  f.arc(0,2.948,1.318,4.38,2.06,.277,.31,basalt,19,0);
  box(0,5.206,0,5.084,.46,d,stone);
  box(0,5.402,0,13.437,.198,2.619,lightStone);
  for(let j=-9;j<=9;j++)if(Math.abs(j-5)>1)box(j*.694,5.73,.705,.419,.541,.55,stone);
  f.pinnacle(3.68,5.42,-.05,4.28,.632,true);
  // Doğu kapısının yanındaki dörtgen savunma kulesi.
  h.towerBox(-5.43,-1.797,2.27,2.944,5.896,4,4,false);
  for(const x of [-6.021,-4.841])f.slit(x,4.653,-3.337,.116,.497);
  for(let i=0;i<7;i++)box(-5.671,1.329+i*.416,1.251,.467,.118,.152,baseStone)
 }
 function selim(){
  f.court(12.22,6.715,2.213,5.92,4,true);
  m.block(0,-3.071,12.124,4.598,3.122,{levels:[],mat:bone});
  f.bands(0,-3.071,12.16,4.612,.28,2.6,3,.146);
  at(0,.172,-.008,0,()=>f.walk(10.02,6,2.17,1.22));
  for(let i=-2;i<=2;i++)h.archWindow(i*1.88,.62,-.739,.639,1.13,basalt,true);
  m.block(-4.53,-4.656,3.754,3.883,3.972,{levels:[]});
  f.bands(-4.53,-4.656,3.764,3.894,.121,3.842,5,.135);
  m.dome(-4.53,3.949,-4.656,1.724,1.54,.617);
  for(const q of [-1,1])h.archWindow(-4.53+q*.843,1.16,-6.644,.747,1.372,basalt,true);
  // Minare girişin üzerine oturur.
  box(0,2.778,5.292,2.108,.971,1.471,stone);
  f.pinnacle(0,3.256,5.256,5.563,.803);
  for(const s of [-1,1])for(let j=0;j<4;j++)f.slit(s*(2.618+j*.807),1.333,-5.433,.37,.704)
 }
 function takiyya(){
  const w=8.34,H=4.472;
  m.block(0,-4.657,w,w,H,{levels:[],mat:bone});
  f.bands(0,-4.657,w+.023,w+.023,.235,4.029,5,.19);
  m.dome(0,H,-4.657,4.003,3.355,1.151);
  h.both(0,-4.657,w,w,(l,s,side)=>{
   for(const i of [-1,0,1]){
    if(!side&&s>0&&!i)f.gate(0,0,.061,1.761,3.38);
    else h.archWindow(i*2.457,.872,.066,.986,1.793,basalt,true,true)
   }
  });
  at(0,.109,1.48,0,()=>f.walk(8.1,3,3.357,2.11));
  for(const x of [-2.7,0,2.7])m.dome(x,3.62,.626,1.286,.949,.127,{gold:false});
  p.lean(0,3.173,2.397,9.627,1.817,.557);
  for(let j=-3;j<=3;j++)p.column(1.414*j,0,3.039,3.109,.101);
  for(const s of [-1,1]){
   m.minare(s*4.638,-1.311,13.714,{r:.389,foot:3.063,mat:lightStone});
   m.block(s*7.307,2.222,2.992,12.63,2.071,{levels:[]});
   at(s*4.896,0,2.223,-s*PI/2,()=>f.walk(12.477,7,1.961,1.126));
   for(let i=0;i<5;i++)m.dome(s*7.303,2.081,-2.808+i*2.504,1.164,.844,.116,{gold:false})
  }
  box(0,.031,4.124,10.299,.063,9.638,stone);
  m.pool(0,.075,5.984,5.541,3.714,false)
 }
 return [umayyad,citadel,tomb,easternGate,selim,takiyya]
}
