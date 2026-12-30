import {stone,lightStone,plaster,boards,oak,timber,iron,black,cream,tile,brick,brass,scarlet,teal} from '../geometri.mjs';
import {limestone,ashlar} from './ortak.mjs';
const {PI:pi,sin,cos}=Math;
const roof={...tile,size:2.289,tint:0xc3a292,base:0x944125};
const pale={...lightStone,size:2.114,base:0xe1d4bd,tint:0xfffbf6};
export function vienna(k,p,h,e,s,a){
 const {at,box,face,panel,cyl,beam,rod,ring,sphere,rnd}=k;
 const {wing,shield,slit,leaves}=a;
 const {portal,pointed,pier,gable}=s;
 function dormer(x,y,z,w){
  box(x,y+.329,z-.363,w,.683,.804,boards);
  gable(x,y+.654,z-.363,w,.811,.497,oak,roof,.092);
  slit(x,y+.107,z+.057,.251,.429,oak);
 }
 function stuben(){
  const w=5.746,d=4.692,H=8.324;
  e.gate(0,0,2.642,d,2.592,1.814,w,H,true,limestone);
  p.arch(0,2.59,d/2+.117,3.058,2.011,.168,.229,ashlar,false,true);
  leaves(2.599,2.459,d/2+.073,.693);
  for(let t of [-1,1]){
   wing(t,w*.493,-.57,3.264,3.663,1.437,ashlar,.086);
   slit(t*2.183,2.264,d/2+.017,.113,.872);
   slit(t*2.171,5.886,d/2+.017,.139,.809);
   pointed(.423*t,6.241,d/2+.028,.539,1.285,true);
   at(t*w/2,0,0,t*pi/2,()=>{
    for(let i of [-1,1]){
     slit(i*1.213,2.457,.029,.118,.897);
     h.archWindow(i*1.213,5.904,.026,.461,.957,ashlar,false,true);
    }
   });
  }
  at(0,0,-d/2,pi,()=>h.panes(0,5.947,.039,3,1.533,.593,1.211,ashlar,false,true));
  shield(0,5.389,d/2+.04,1.064);
  e.band(0,0,w,d,5.977,ashlar,.172);
  e.fascia(0,0,w,d,H-.064);
  p.roof(0,H,0,w+.569,d+.597,3.936,.206,roof);
  for(let j of [-1,1])at(0,0,0,j<0?pi:0,()=>dormer(0,H+.88,1.966,.819));
  for(let j of [-1,1]){
   rod([j*1.241,12.159,0],[j*1.241,12.941,0],.04,iron,6);
   sphere(j*1.241,12.791,0,.099,.099,.099,brass,6,4);
  }
 }
 function widmer(){
  const w=7.356,d=4.991;
  e.gate(0,0,3.226,d,2.137,1.629,w,7.075,false,ashlar);
  p.arch(0,2.131,2.609,3.651,1.827,.266,.208,brick,false,false,17);
  for(let j of [-1,1]){
   box(j*1.964,1.071,2.591,.274,2.142,.259,limestone);
   wing(j,w*.498,-1.971,3.202,3.64,1.203,limestone);
   slit(j*2.924,2.399,2.501,.204,.873,lightStone,true);
  }
  shield(0,4.503,2.538,.841);
  // Üst kattaki ahşap çıkma kuleyi üç yönden dolaşır.
  h.both(0,0,w,d,(len,j,side)=>{
   const n=side?5:7,L=len+.876;
   for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*L/n,d=L/n;
    beam([x,4.662,-.029],[x,5.48,.582],.151,oak);
    box(x,5.863,.539,d,.738,.169,boards);
    box(x,6.066,.523,.103,1.292,.154,timber);
    box(x+d*.403,6.383,.563,.132,.383,.119,oak);
   }
   for(let v of [5.507,6.186,6.668])box(0,v,.486,L,.139,.347,timber);
   p.lean(0,6.699,.261,L+.254,.879,.443,roof);
  });
  h.crenels(0,0,7.288,w,d,8,6,.814);
  box(0,7.677,0,w-.849,.981,d-.849,stone);
  p.roof(0,8.127,0,w-.377,d-.409,2.162,.276,roof);
  // İç taraftan çıkma katına bağlanan taş kol.
  at(4.587,0,-.949,0,()=>{
   h.steps(0,0,0,1.467,4.118,17,.254,ashlar);
   beam([.722,4.748,.044],[.722,.683,4.322],.124,timber);
   for(let i=0;i<6;i++)box(.714,4.395-i*.812,.095+i*.833,.105,.775,.105,oak);
  });
  box(4.562,3.807,-1.547,1.493,.633,1.231,ashlar);
  at(3.693,0,-1.597,pi/2,()=>p.door(0,4.117,.013,.813,1.362,true));
 }
 function roter(){
  const w=4.585,d=4.267,f=d/2;
  e.gate(0,0,2.297,d,2.631,1.143,w,4.94,false,limestone);
  box(0,7.601,0,w,5.371,d,plaster);
  // Babenberg soy ağacında görülen kırmızı beyaz damalı yüz.
  h.both(0,0,w,d,(len,j,side)=>{
   const count=6,n=7;
   for(let i=0;i<count;i++)for(let t=0;t<n;t++){
    const u=len*(i/count-.5),v=4.943+t*.758;
    if((i+t)%2===0)panel([u,v,.014],[u+len/count,v,.014],[u+len/count,v+.758,.014],[u,v+.758,.014],scarlet);
   }
   for(let t of [-1,1]){
    p.window(t*.939,8.662,.054,.628,.94,true);
    slit(t*1.605,5.982,.038,.159,.882,ashlar);
   }
   if(!side&&j===1)shield(0,4.394,.033,.801);
  });
  for(let v of [4.934,7.872,10.246])e.fascia(0,0,w,d,v);
  p.roof(0,10.302,0,w+.521,d+.493,5.207,0,tile);
  for(let t of [-1,1])at(0,0,0,t<0?pi:0,()=>dormer(0,11.482,1.822,.747));
  rod([0,15.291,0],[0,16.371,0],.053,iron,7);
  sphere(0,15.933,0,.161,.161,.161,brass,7,4);
  e.drawbridge(0,f,2.723,6.461,.599,false);
  for(let j of [-1,1])for(let i=0;i<5;i++){
   const z=f+.229+i*1.491;
   cyl(j*1.119,.324,z,.126,.648,oak,8);
   beam([j*1.119,.081,z],[j*.528,.548,z],.104,timber);
  }
 }
 // C03D. Yedi yüzde yükselen açık taş örgü.
 function steeple(){
  const sides=7,ang=2*pi/sides;
  cyl(0,4.107,0,1.118,8.214,pale,sides);
  cyl(0,9.148,0,.991,1.887,limestone,sides);
  for(let y of [.421,5.673,7.997,10.142])cyl(0,y,0,y<9?1.182:1.103,.172,ashlar,sides);
  for(let i=0;i<sides;i++){
   const r=ang*i,pt=(t,y,d)=>[d*sin(t),y,d*cos(t)];
   at(0,0,0,r+ang/2,()=>{
    pointed(0,8.357,.899,.59,1.526,true);
    slit(0,6.542,1.034,.148,1.062);
   });
   beam(pt(r,.254,1.118),pt(r,8.101,1.118),.145,pale);
   const low=pt(r,10.157,.984),high=pt(r,11.941,1.142);
   beam(low,high,.151,lightStone);
   rod(high,pt(r,12.919,1.171),.142,pale,5,.014);
   const mid=pt(r+ang/2,11.678,.834);
   for(let j of [-1,1]){
    const u=r+ang*(.5+j*.5);
    beam(pt(u,10.833,1.053),mid,.094,pale);
    beam(mid,pt(u,12.131,.651),.088,lightStone);
    beam(pt(u,12.079,.707),pt(r+ang/2,12.968,.43),.081,pale);
   }
   for(let v of [[10.519,1.03],[11.451,1.121],[12.336,.661],[13.221,.33]])
    beam(pt(r,...v),pt(r+ang,...v),.108,ashlar);
   beam(high,pt(r,12.381,.672),.107,pale);
   beam(pt(r,12.381,.672),pt(r,14.054,.076),.102,pale);
   at(0,0,0,r+ang/2,()=>s.oval(0,10.968,.961,.209,.218,.058,0xf3d8ac,8));
  }
  cyl(0,13.917,0,.236,.517,pale,7,.093);
  e.crosses(0,14.103,0,1.083);
 }
 function maria(){
  const w=2.752,f=7.325,H=6.013;
  box(0,H/2,f/2,w,H,f,pale);
  gable(0,H,f/2,w,f,2.838,pale,roof);
  for(let j of [-1,1]){
   at(j*w/2,0,f/2,j*pi/2,()=>{
    for(let i=-2;i<=2;i++)pier(i*1.765,0,H-.153,.214,.422,ashlar);
    for(let i=0;i<4;i++)pointed((i-1.5)*1.765,1.836,.02,1.037,3.768,true);
    for(let v of [.242,1.639,5.931])box(0,v,0,f,.136,.199,limestone);
   });
   const x=j*1.294;
   pier(x,f,H+.22,.23,.346,ashlar);
   box(x,6.291,f+.053,.259,.938,.309,pale);
   cyl(x,7.226,f+.053,.209,1.138,pale,5,.013);
  }
  portal(0,.436,f+.05,1.155,2.34,true);
  pointed(0,3.137,f+.031,1.694,3.744,true);
  s.rose(0,7.449,f+.068,.311,7);
  h.steps(0,0,f+.021,1.944,.421,4,.179);
  e.crosses(0,8.827,f+.174,.618);
  // Dar arsa boyunca koro bölümü eksenden hafifçe sapar.
  at(0,0,.206,-.128,()=>{
   const len=7.159;
   box(0,2.998,-len/2,3.335,5.996,len,pale);
   gable(0,5.991,-len/2,3.335,len,2.173,pale,roof);
   s.apse(0,-len,1.667,5.991,2.173,5,pale,roof);
   for(let j of [-1,1])at(j*1.671,0,-len/2,j*pi/2,()=>{
    box(0,.258,0,len,.528,.156,ashlar);
    for(let i=-2;i<=2;i++)pier(i*1.774,0,5.819,.224,.382,limestone);
    for(let i=0;i<4;i++)pointed((i-1.5)*1.774,1.787,.018,1.134,3.861,true);
   });
  });
  at(2.126,0,.001,0,steeple);
 }
 function minoriten(){
  const f=6.107,W=10.217,H=6.605;
  box(0,H/2,0,W,H,2*f,pale);
  e.band(0,0,W,2*f,.248,ashlar,.492);
  e.band(0,0,W,2*f,2.51,ashlar,.137);
  e.fascia(0,0,W,2*f,H-.121);
  gable(0,H,0,W,2*f,4.356,limestone,roof);
  for(let j of [-1,0,1]){
   const x=j*3.203;
   portal(x,.299,f+.132,j?1.39:2.019,j?2.428:3.143,!j);
   pointed(x,j?3.103:3.928,f+.125,j?1.899:2.287,j?3.117:4.202,true);
   if(j)at(x,0,-f,pi,()=>pointed(0,2.714,.116,1.717,3.401,true));
  }
  s.rose(0,9.319,f+.052,.514,8);
  e.crosses(0,10.915,f+.151,.772);
  h.steps(0,0,f+.073,8.891,.314,3,.22);
  for(let j of [-1,1]){
   pier(j*1.792,f,7.081,.411,.682,ashlar);
   at(j*4.911,0,f,j*pi/4,()=>pier(0,0,6.854,.485,.947,ashlar));
   at(j*W/2,0,0,j*pi/2,()=>{
    for(let i=0;i<6;i++)pier((i-2.5)*2.259,0,6.421,.428,.713,ashlar);
    for(let i=-2;i<=2;i++)pointed(i*2.259,2.677,.021,1.507,3.473,true);
   });
  }
  // Kule orta koronun yerinde. 1529’da yıkılan külahın yerine 1685 örtüsü konmaz.
  at(0,0,-f-.591,0,()=>{
   box(0,4.379,0,2.819,8.761,2.973,limestone);
   for(let v of [.257,3.608,6.494,8.741])e.band(0,0,2.819,2.973,v,ashlar,.181);
   h.both(0,0,2.819,2.973,()=>slit(0,7.241,.022,.167,.863));
   cyl(0,10.144,0,1.384,2.721,pale,8);
   for(let t of [8.95,11.459])cyl(0,t,0,1.462,.195,ashlar,8);
   for(let j=0;j<8;j++){
    const u=j*pi/4;
    at(0,0,0,u+pi/8,()=>pointed(0,9.377,1.287,.612,1.609,true));
    const d=.887+rnd()*.308;
    beam([1.217*sin(u),11.406,1.217*cos(u)],[d*sin(u),11.79+rnd()*.716,d*cos(u)],.138,0x392c26);
   }
   cyl(0,11.554,0,1.275,.063,0x60483b,8);
  });
 }
 function booth(col){
  for(let j of [-1,1]){
   box(j*1.598,1.499,-.987,.127,2.989,.129,oak);
   beam([j*1.598,2.905,-.972],[j*1.598,2.239,.903],.094,timber);
  }
  box(0,2.877,-.984,3.332,.121,.151,timber);
  p.awning(0,2.292,0,3.369,1.985,col);
  p.table(0,0,.238,3.061,1.082,.808);
  box(0,.435,.704,3.014,.641,.068,boards);
  for(let j=-2;j<=2;j++)box(j*.711,.428,.762,.091,.651,.068,timber);
 }
 function loaf(x,z,tint){
  sphere(x,.913,z,.158,.134,.256,tint,6,3);
  for(let i of [-1,1])rod([x-.096,1.018,z+.078*i-.031],[x+.096,1.018,z+.078*i+.031],.014,cream,4);
 }
 function fish(x,y,z,r){
  at(x,y,z,0,()=>{
   sphere(0,0,0,.136,.294,.081,0x9aa3a1,6,4);
   face([0,-.208,.014],[.154,-.422,.014],[-.143,-.431,.014],null,0x70817e);
   sphere(.043,.138,.072,.025,.026,.016,black,5,3);
   rod([0,.218,0],[0,.627,0],.013,timber,4);
  },r);
 }
 function tub(x,z){
  cyl(x,.313,z,.404,.608,oak,10,.523);
  cyl(x,.621,z,.454,.015,0x55767a,10);
  for(let y of [.094,.549])cyl(x,y,z,.438+.181*y,.055,iron,10);
 }
 function well(){
  cyl(0,.441,0,.961,.881,ashlar,12);
  cyl(0,.854,0,1.057,.204,pale,12);
  cyl(0,.961,0,.772,.039,black,12);
  for(let j of [-1,1]){
   box(j*.89,1.516,0,.159,1.879,.193,timber);
   beam([j*.898,1.997,0],[j*.325,2.447,0],.114,oak);
  }
  box(0,2.446,0,2.356,.159,.244,boards);
  rod([-1.028,1.792,0],[1.302,1.792,0],.138,boards,9);
  for(let i=-3;i<=3;i++)ring(i*.056,1.792,0,.147,.033,0xc29963,8,3,'yz');
  beam([1.229,1.792,0],[1.229,1.462,.171],.087,iron);
  beam([1.229,1.462,.171],[1.521,1.462,.171],.087,boards);
  rod([0,1.795,.153],[0,.921,.153],.026,0xbe9a6a,4);
 }
 function paving(){
  box(0,-.157,0,12.011,.276,8.259,ashlar);
  box(0,-.046,0,11.848,.091,8.088,lightStone);
  for(let j of [-1,1])for(let i=0;i<18;i++)
   box((i-8.5)*.66,-.078,j*4.049,.646,.179,.242,i%3?ashlar:limestone);
 }
 function hoher(){
  paving();
  at(-3.335,0,-.761,.118,()=>{
   gable(0,2.967,-.251,4.196,3.879,1.542,plaster,roof);
   box(0,1.476,-2.091,4.154,2.951,.171,plaster);
   for(let v of [.155,1.183,2.917])box(0,v,-2.184,4.149,.136,.151,timber);
   for(let j of [-1,1]){
    box(j*.861,1.508,-2.168,.111,2.915,.132,oak);
    beam([j*.851,1.194,-2.209],[j*1.883,2.851,-2.209],.119,timber);
    box(j*1.962,1.482,-.537,.164,2.965,3.161,plaster);
    for(let z of [-2.038,1.002])box(j*1.962,1.481,z,.224,2.962,.166,timber);
    for(let v of [.166,1.176,2.861])box(j*1.962,v,-.537,.222,.161,3.187,oak);
    beam([j*2.053,1.253,-1.994],[j*2.053,2.803,.916],.126,oak);
    box(j*1.953,1.501,1.532,.213,2.997,.191,timber);
    beam([j*1.984,1.993,1.525],[j*1.09,2.929,1.525],.162,oak);
    beam([j*1.321,3.012,1.709],[0,4.421,1.709],.119,timber);
   }
   box(0,2.879,1.614,4.284,.214,.263,timber);
   box(0,3.729,1.748,.141,1.473,.095,timber);
   box(0,2.36,1.264,3.922,.128,.101,oak);
   p.table(0,0,1.382,3.968,1.368,.856);
   box(0,.481,2.014,3.953,.689,.142,boards);
   for(let j=-3;j<=3;j++)fish(j*.457,1.839,1.278,.819+.133*rnd());
   for(let j of [-1,1])tub(j*1.201,2.864);
  });
  at(1.151,0,-1.983,0,well);
  for(let t of [0,1])at(1.032+3.072*t,0,t?-.753:1.911,-.147-t*.388,()=>{
   booth(scarlet);
   for(let j=0;j<7;j++)for(let l of [0,1])loaf((j-3)*.389,.003+l*.462,l?0xd49952:0xc47832);
  });
  p.barrel(-.873,0,-2.178,.816);
  p.barrel(4.719,0,2.144,.905);
 }
 function scale(){
  beam([0,2.908,-.744],[0,2.454,-.037],.095,oak);
  rod([0,2.476,-.049],[0,1.956,-.049],.035,iron,5);
  beam([-.644,1.972,-.049],[.645,1.893,-.049],.05,brass);
  for(let j of [-1,1]){
   const y=1.385-.041*j;
   cyl(j*.573,y,-.049,.131,.089,brass,9,.281);
   for(let i=0;i<3;i++)rod([j*.573,1.934-.041*j,-.049],[.573*j+.281*sin(i*2*pi/3),y+.053,-.049+.281*cos(i*2*pi/3)],.015,iron,4);
  }
 }
 function cart(){
  box(0,.807,0,1.591,.137,2.582,boards);
  rod([-1.163,.693,0],[1.163,.693,0],.104,oak,8);
  for(let j of [-1,1]){
   const x=j*1.018;
   ring(x,.701,0,.625,.077,oak,13,5,'yz');
   ring(x,.701,0,.693,.037,iron,13,4,'yz');
   for(let i=0;i<9;i++)beam([x,.701,0],[x,.701+.624*cos(i*2*pi/9),.624*sin(i*2*pi/9)],.053,boards);
   rod([j*.884,.701,0],[j*1.181,.701,0],.149,iron,8);
   beam([j*.58,.689,-1.541],[j*.641,.116,3.276],.114,oak);
   for(let v of [.961,1.161,1.361])box(.784*j,v,0,.091,.155,2.698,boards);
   for(let t of [-1,1])box(.796*j,1.088,1.175*t,.108,.793,.122,timber);
   p.sack(j*.376,.877,-.733,.845);
   p.sack(j*.354,.877,.043,.97);
  }
  box(0,1.129,-1.292,1.506,.712,.09,oak);
 }
 function neuer(){
  paving();
  for(let i of [-1,0,1])at(i*3.811,0,-2.145+.398*i*i,-i*.186,()=>{
   booth(teal);
   if(i===0)scale();
   for(let j of [-1,0,1]){
    const x=.964*j;
    if(i===1&&j!==1)p.sack(x,.817,.186,.849);
    else{
     box(x,.917,.237,.874,.219,.753,oak);
     sphere(x,1.013,.241,.407,.126,.343,j?0xdeb359:0xbf793c,7,4);
     for(let n=0;n<5;n++)box(x-.273+.13*n,1.119,.163+.163*rnd(),.068,.05,.051,cream);
    }
   }
  });
  at(3.403,0,1.327,-1.149,cart);
  for(let i=-1;i<=1;i++)for(let j=0;j<2;j++)p.sack(-3.614+i*.679,0,1.341+j*.713,(i===0?.888:.798)+.184*j);
  p.barrel(-1.842,0,1.703,.939);
  p.barrel(-1.215,0,2.345,1.087);
 }
 return {'vienna-stuben-gate':stuben,'vienna-widmer-gate':widmer,'vienna-roter-gate':roter,
  'vienna-maria':maria,'vienna-minoriten':minoriten,'vienna-hoher':hoher,'vienna-neuer':neuer};
}
