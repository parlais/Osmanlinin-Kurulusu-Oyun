// Y01. İki küçük camide beden, kasnak ve giriş ayrı kurulmuştur.
// Ahşap direkli Ulucami için geç dönemin iki büyük kubbesi kullanılmaz.
import {stone,lightStone,baseStone,brick,boards,oak,timber,tile,slate,rug} from '../../geometri.mjs';
const pi=Math.PI;
export function kutahya(k,p,h,a,f){
 const {box,at,cyl,beam,panel}=k;
 function balikli(){
  a.block(0,0,7.434,8.21,4.14,{levels:[.326,.772]});
  box(0,4.131,0,7.82,.133,8.58,slate);
  a.dome(0,4.187,0,3.423,2.218,.286);
  a.minare(3.058,2.963,9.814,{foot:4.38,r:.432});
  a.windows(0,0,7.434,8.21,4.14,{count:3,sides:3,y:1.036});
  for(let s of [-1,1])h.archWindow(2.307*s,1.027,4.113,.69,1.185,brick,true,true);
  a.entry(0,.103,4.105,1.784,3.567);
  for(let i=0;i<3;i++)for(let j=-i;j<=i;j++)
   cyl(j*.176,3.081-i*.144,4.438,.111,.179,lightStone,5,.028);
  h.steps(0,0,4.305,2.518,.24,2,.261);
 }
 function kursunlu(){
  const H=4.065,z=-1.434;
  a.block(0,z,8.13,8.014,H,{levels:[.41,.83]});
  a.windows(0,z,8.13,8.014,H,{y:.76,count:3,sides:3,high:true});
  box(0,H,z,8.503,.143,8.392,slate);
  a.dome(0,H+.056,z,3.634,2.38,1.125,{n:20});
  // Doğu köşesinde tek şerefeli minare. Ortada tonoz, yanlarda kubbe.
  a.minare(-3.827,2.384,10.745,{r:.395,foot:3.557});
  box(0,.12,4.097,8.404,.241,3.047,lightStone);
  a.porch(0,.241,5.222,7.712,2.923,3,{ends:true,striped:false,square:true});
  for(let s of [-1,1]){
   at(s*3.842,.24,3.933,s*pi/2,()=>a.porch(0,0,0,2.449,2.923,1,{square:true}));
   h.archWindow(s*2.387,.914,2.582,.673,1.145,brick,true,true);
   a.dome(s*2.561,3.296,4.038,1.17,.784,.105);
  }
  box(0,3.208,4.018,8.211,.179,3.042,baseStone);
  a.vault(0,3.297,4.016,2.44,3.14,.894,tile);
  a.entry(0,.231,2.593,1.589,2.58);
  h.steps(0,0,5.589,2.884,.242,2);
 }
 function vacidiye(){
  const w=12.27,d=12.842,Y=3.783;
  box(0,.117,0,w,.234,d,baseStone);
  // İki eyvan arasındaki kubbeli sofa, yanlardaki ışıklıklar ve revak.
  for(const s of [-1,1]){
   a.block(s*5.186,0,1.902,d-.06,Y,{levels:[.709]});
   at(s*6.143,0,0,s*pi/2,()=>h.panes(0,.986,.008,5,2.085,.628,1.26,brick,true));
   at(s*4.277,0,0,-s*pi/2,()=>h.panes(0,1.036,0,4,1.975,.423,.813,baseStone));
   at(s*3.279,.224,0,s*pi/2,()=>a.porch(0,0,0,8.582,2.904,4));
   box(s*4.742,Y+.054,0,3.062,.154,d+.227,slate);
   a.block(0,s*5.32,8.597,2.192,Y,{levels:[.71]});
   box(0,Y+.052,s*5.416,8.623,.151,2.239,slate);
   at(0,0,s*6.414,s===-1?pi:0,()=>{
    for(let j of [-1,1])h.panes(j*3.722,1.064,.027,2,1.553,.683,1.283,brick,true);
   });
   at(0,.21,s*4.175,s===1?pi:0,()=>a.porch(0,0,0,6.539,2.934,3));
  }
  box(0,1.706,0,6.378,3.06,6.435,stone);
  a.dome(0,3.176,0,3.182,2.136,1.279,{gold:false,n:20});
  a.lantern(0,6.493,0,.493);
  box(0,2.155,6.326,3.04,4.311,1.176,lightStone);
  box(0,4.351,6.326,3.421,.157,1.376,slate);
  a.entry(0,.083,6.889,1.857,4.023);
  h.steps(0,0,7.016,2.763,.19,2);
  at(0,0,-6.47,pi,()=>h.panes(0,.911,.072,3,1.275,.61,1.248,baseStone,true));
 }
 function yakub(){
  const m=-2.088,w=6.208,d=6.053;
  a.block(0,m,w,d,5.153,{levels:[.346,.731]});
  a.dome(0,5.19,m,2.986,1.942,1.033);
  for(const s of [-1,1]){
   a.block(4.81*s,-.984,3.619,6.271,3.557);
   box(4.81*s,3.58,-.984,3.822,.172,6.548,slate);
   a.dome(4.844*s,3.652,.281,1.626,1.019,.252);
   at(6.626*s,0,-.984,s*pi/2,()=>h.panes(0,1.146,.036,3,1.587,.511,1.037,brick,true));
   at(4.814*s,0,-4.144,pi,()=>h.panes(0,.983,.009,2,1.467,.538,1.135,brick,true));
   h.panes(4.83*s,.981,2.152,2,1.188,.589,1.144,brick,true);
  }
  at(0,0,-5.14,pi,()=>h.panes(0,1.151,.026,3,1.615,.711,1.378,brick,true));
  box(0,.176,2.052,6.879,.351,2.582,lightStone);
  a.porch(0,.344,3.105,6.252,3.422,3,{ends:true});
  for(const s of [-1,1])box(s*3.113,1.992,2.104,.394,3.56,2.156,stone);
  box(0,3.803,2.119,6.746,.19,2.707,baseStone);
  for(let j=-1;j<=1;j++)a.dome(j*2.113,3.88,2.039,.986,j===0?.852:.61,.095);
  // Taş vakfiyenin yeri düz satır kabartmalarıyla belirtilir.
  box(-1.911,1.889,1.016,1.219,1.947,.112,baseStone);
  for(let j=0;j<14;j++)box(-1.911,1.078+.119*j,1.084,1.022,.029,.029,lightStone);
  a.entry(0,.347,.964,1.699,3.072);
  h.steps(0,0,3.333,5.846,.357,3,.204);
  a.pool(0,.016,4.993,3.966,2.055);
 }
 function ulu(){
  const w=10.109,d=15.451,H=4.016;
  // Ön kapıdan bakıldığında direk sıraları ve kirişler okunur.
  box(0,.096,0,w,.191,d,baseStone);
  for(const s of [-1,1]){
   box(s*(w/2-.15),H/2,0,.305,H,d,stone);
   box(s*(w/4+.454),H/2,d/2-.157,w/2-.908,H,.315,stone);
   box(s*w/2,H*.715,0,.065,.124,d,brick);
   box(s*(w/4+.454),H*.715,d/2,w/2-.908,.124,.081,brick);
  }
  box(0,H/2,-d/2+.156,w,H,.317,stone);
  box(0,H*.715,-d/2,w,.124,.074,brick);
  box(0,3.702,d/2-.159,1.832,.654,.318,stone);
  p.spandrel(0,2.355,d/2-.156,1.831,.879,.324,stone,true);
  a.windows(0,0,w,d,H,{y:.995,count:5,sides:7});
  a.eaves(0,0,w,d,H+.116);
  a.roof(0,H+.061,0,w+.976,d+.991,2.802,.181);
  for(const s of [-1,1]){
   h.panes(s*3.083,.977,d/2+.02,2,1.431,.736,1.238,brick,true);
   at(s*w*.5,0,0,s*pi/2,()=>a.entry(0,.067,.113,1.48,2.623,baseStone));
  }
  p.arch(0,2.355,d/2+.082,1.744,.839,.152,.221,lightStone,false,true);
  for(const s of [-1,1]){
   box(.946*s,1.177,d/2+.072,.153,2.36,.251,lightStone);
   at(s*.872,.199,d/2-.165,-s*1.175,()=>p.door(-s*.396,0,0,.706,1.982,true));
  }
  for(let j=-3;j<=3;j++)box(0,.216,j*1.924,8.604,.033,1.516,rug);
  for(let j=-2;j<=2;j++)box(0,3.859,j*2.699,9.944,.217,.233,oak);
  h.steps(0,0,d/2+.22,2.427,.254,2,.213);
  a.minare(5.366,-5.636,10.315,{foot:3.863,r:.419});
  for(const i of [-2,-1,1,2])for(const j of [-2,-1,0,1,2]){
   const x=i*1.856,z=j*2.699;
   box(x,.209,z,.372,.418,.38,baseStone);
   box(x,2.118,z,.227,3.768,.227,oak);
  }
 }
 return {kale:f.kutahya,balikli,kursunlu,vacidiye,yakub,ulu};
}
