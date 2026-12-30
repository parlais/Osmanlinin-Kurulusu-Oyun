// S06 · Domaniç ve İnegöl. Külliye bölümleri ayrı tarihlerde açılır.
import {stone,lightStone,baseStone,brick,oak,timber,slate,tile,black} from '../../geometri.mjs';
import {lime,ochre,basalt} from '../../Yeni/Anadolu/ortak.mjs';
import {pasture} from './yayla.mjs';
const {PI:pi,sin,cos,round}=Math,tau=2*pi;
export function uc(k,p,h,a,d){
 const {at,face,box,rod,cyl,pick,rnd}=k;
 function kulaca(){
  // Eğimli kaya platformu ve kırıklı savunma çevrimi varsayımsaldır.
  const Y=1.574;
  const plot=[[-4.489,3.521],[-5.412,.51],[-4.155,-3.058],[-2.373,-4.169],[2.833,-4.028],[4.995,-2.221],[5.138,1.946],[3.521,4.073],[-2.359,4.049]];
  let last=[0,0,0];
  for(let i=0;i<=38;i++){
   const theta=tau*i/38,u=sin(theta),v=cos(theta),
    x=5.841*Math.sign(u)*Math.pow(Math.abs(u),.641),z=5.049*Math.sign(v)*Math.pow(Math.abs(v),.647),
    cur=[x,Y,z],q=[x*1.054,0,z*1.054];
   if(i){
    face(last,cur,[0,Y,0],null,baseStone);
    face(last,cur,q,[last[0]*1.054,0,last[2]*1.054],basalt);
    const H=1.094+rnd()*.71;
    rod([x*1.039,0,z*1.039],[x*.932,H,z*.954],.511+rnd()*.336,pick([baseStone,basalt,ochre]),6,.253+rnd()*.251);
    rod([x*1.159,0,z*1.164],[x*1.026,.44+rnd()*.578,z*1.083],.522,pick([basalt,stone,baseStone]),5,.234);
   }
   last=cur;
  }
  at(0,Y,0,0,()=>{
   plot.forEach((point,i)=>d.edge(point,plot[(i+1)%plot.length],w=>{
    box(0,1.428,0,w+.196,2.856,.451,stone);
    box(0,1.421,0,w+.168,.103,.476,brick);
    box(0,2.805,0,w+.253,.148,.511,lightStone);
    const n=Math.max(2,round(w/.858));
    for(let j=0;j<n;j++)box(w*((j+.5)/n-.5),3.056,0,.459,.466,.423,stone);
   }));
   for(const i of [1,7,8]){
    const [x,z]=plot[i];
    const H=i===1?4.065:3.695,r=.857;
    cyl(x,H/2,z,r,H,stone,12);
    for(const y of [1.1,1.278,H-.179])cyl(x,y,z,r+.022,.099,brick,12);
    for(let j=0;j<6;j++)at(x,0,z,tau*j/6,()=>h.archWindow(0,2.482,r-.01,.117,.567,baseStone));
    d.surface(x,H,z,r+.192,.614,[[1,0],[.998,.12],[0,1]],[tile,brick,tile],16,0x96482f);
   }
   for(const i of [0,3,4,6]){
    const [x,z]=plot[i],H=i===3?4.827:3.821;
    at(x,0,z,.045*(i-3),()=>{
     a.block(0,0,1.374,1.419,H,{levels:[.312]});
     h.both(0,0,1.374,1.419,()=>h.archWindow(0,H-.991,.018,.187,.515,baseStone));
     a.roof(0,H,0,1.645,1.676,.59,.04);
    });
   }
   at(.636,0,4.144,0,()=>{
    a.block(0,0,2.31,1.311,3.92,{levels:[.774]});
    h.archWindow(0,.048,.689,1.457,2.686,baseStone);
    d.arch(0,1.879,.752,1.633,.906,.161,.266,lightStone,brick,false);
    p.door(0,.07,.709,1.379,1.817,true,true);
    a.roof(0,3.899,0,2.652,1.652,.683,.42);
    at(0,0,-.68,pi,()=>a.entry(0,.072,.042,1.033,2.312));
   });
   // İçte tek bir taş barınak. Ana duvarla arasında seğirdim bırakılır.
   at(-.027,0,-1.83,-.037,()=>{
    a.block(0,0,4.512,1.955,2.012,{levels:[]});
    a.windows(0,0,4.512,1.955,2.023,{y:.61,count:3,sides:1});
    a.entry(0,.038,.997,.802,1.693);
    for(const s of [-1,1])a.lattice(s*1.51,1.028,.986,.438,.693);
    a.roof(0,2.022,0,4.829,2.347,1.133,.469);
   });
   for(const x of [-2.9,-1.8,1.9,3.117])p.barrel(x,.001,2.18,.647);
  });
  h.steps(.626,0,4.86,2.111,Y,6,.268,baseStone);
 }

 function ishak(){
  // E. H. Ayverdi planı, iki geniş açıklık ve önde beş göz.
  const H=4.287,r=2.524,L=5.154,K=11.4;
  const bands=[.278,.568,.792,.904];
  for(const z of [-3.495,1.594]){
   a.block(0,z,5.421,L,H,{levels:bands});
   a.dome(0,H,z,r,1.796,.88,{lit:true,n:20,gold:z<0});
   if(z<0)for(const s of [-1,1])at(2.716*s,0,z,s*pi/2,()=>{
    h.panes(0,.746,.058,2,2.437,.617,1.171,baseStone,false,true);
    h.panes(0,2.619,.055,2,2.437,.496,1.103,ochre,false,true);
   });
  }
  // Altıgen aydınlık feneri ön kubbenin üstündedir.
  const y=7.015,z=1.594;
  cyl(0,y,z,.568,.185,baseStone,6);
  cyl(0,y+.37,z,.414,.61,black,6);
  for(let i=0;i<6;i++)at(0,y,z,tau*i/6,()=>box(0,.326,.406,.11,.589,.127,lime));
  h.canopy(0,y+.71,z,.511,.251,true,false,12);
  at(0,0,-6.079,pi,()=>{
   for(const x of [-1.29,1.29])h.archWindow(x,.819,.062,.646,1.277,baseStone,false,true);
   h.panes(0,2.636,.057,3,1.549,.555,1.09,ochre,false,true);
  });
  for(const s of [-1,1]){
   const x=4.226*s;
   a.block(x,1.554,3.104,5.265,3.133,{levels:[.341,.563,.773]});
   a.dome(x,.006+3.133,1.984,1.483,.93,.408,{n:14,lit:false});
   a.dome(x,3.141,-.006,.637,.361,.131,{n:10,gold:false});
   at(x,0,-1.085,pi,()=>h.panes(0,.849,.049,2,1.419,.483,1.14,baseStone,false,true));
   at(s*5.781,0,1.53,s*pi/2,()=>h.panes(0,.779,.053,3,1.493,.558,1.123,ochre,false,true));
   a.entry(x,.173,4.141,.915,2.102);
   h.archWindow(s*1.676,.877,4.202,.515,1.077,brick,false,true);
  }
  h.panes(0,3.268,4.21,3,1.366,.474,.722,brick,false,true);
  a.entry(0,.185,4.155,1.412,2.649);
  box(0,.094,5.164,11.703,.188,2.489,lightStone);
  a.porch(0,.17,6.092,K,2.866,5,{striped:true,square:true});
  for(const s of [-1,1])at(s*5.684,0,5.121,s*pi/2,()=>a.porch(0,.17,0,1.951,2.866,1,{striped:true,square:true}));
  box(0,3.062,5.111,11.847,.162,2.456,slate);
  for(let j=-2;j<=2;j++)a.dome(j*2.286,3.155,5.093,.965,.564,.099,{n:12,gold:false});
  a.minare(5.807,3.563,12.626,{r:.399,foot:3.956,mat:lightStone,solid:true});
 }
 function medrese(){
  // Altı arka hücreye üçer yan hücre eklenir, ortada yüksek dershane.
  // İki kanat arasındaki açık güney tarafına giriş duvarı eklenmez.
  box(0,.082,0,14.539,.164,9.756,lightStone);
  const H=2.277;
  function cell(x,z,turn){
   at(x,0,z,turn,()=>{
    a.block(0,0,1.883,1.902,H,{levels:[.293,.729]});
    a.dome(0,H,0,.863,.581,.19,{n:10,lit:false,gold:false});
    h.archWindow(0,.684,-.979,.434,.985,brick,false,true);
    box(0,.95,.967,.645,1.529,.107,oak);
    for(const s of [-1,1])box(s*.244,.937,1.037,.051,1.515,.082,timber);
    d.arch(0,1.693,.98,.655,.222,.109,.138,lightStone,brick,false,6);
   });
  }
  for(const s of [-1,1]){
   for(let j=0;j<3;j++){
    const x=s*(2.788+1.79*j);
    cell(x,-2.128,0);
    at(x,0,-3.108,pi,()=>h.archWindow(0,.782,.013,.493,.921,baseStone,false,true));
    cell(s*6.367,-.254+1.957*j,-s*pi/2);
    box(x+.572*s,2.532,-2.986,.187,.793,.227,brick);
    box(x+.572*s,2.947,-2.986,.291,.083,.334,baseStone);
   }
   at(s*7.332,0,.708,s*pi/2,()=>h.panes(0,.689,.043,4,1.928,.47,1.013,brick,false,true));
   h.archWindow(s*6.358,.661,4.609,.588,1.086,brick,false,true);
   at(s*4.024,0,1.895,-s*pi/2,()=>{
    a.porch(0,.177,0,5.574,2.201,3,{striped:true});
    box(0,2.388,-.682,5.892,.131,1.866,slate);
    for(let i=-1;i<=1;i++)a.dome(i*1.831,2.461,-.628,.669,.395,.042,{n:8,gold:false});
   });
  }
  // Dershanenin dört yan duvarı avluya doğru yükselir.
  a.block(0,-2.85,3.738,3.954,4.043,{levels:[.211,.361,.612,.774,.852]});
  a.dome(0,4.047,-2.912,1.744,1.163,.336,{n:16});
  a.entry(0,.185,-.868,1.268,2.028,lightStone);
  h.panes(0,2.652,-.842,3,1.097,.446,.917,ochre,false,true);
  at(0,0,-4.846,pi,()=>h.panes(0,1.257,.029,2,1.594,.65,1.357,brick,false,true));
  a.porch(0,.173,-.876,8.072,2.208,5,{striped:true});
  box(0,2.426,-1.089,10.936,.153,.774,slate);
  for(const s of [-1,1])a.dome(s*3.205,2.493,-1.051,.494,.328,.062,{gold:false,n:8});
 }
 function turbe(){
  const r=3.47,H=4.137,ap=r*cos(pi/6);
  // Altıgen duvar üzerinde kasnaksız örtü. Arkada pencere yerine mihrap.
  at(0,0,0,0,()=>{
   cyl(0,H/2,0,r,H,stone,6);
   for(const [y,dr,dh,c]of [[.182,.142,.364,baseStone],[1.295,.056,.131,brick],[1.471,.047,.073,brick],[2.619,.055,.141,brick],[2.811,.035,.099,brick],[3.683,.051,.135,brick],[3.858,.099,.088,brick],[4.024,.177,.21,lightStone]])
    cyl(0,y,0,r+dr,dh,c,6);
  });
  for(let i=1;i<6;i++)at(0,0,0,tau*i/6,()=>{
   if(i!==3){
    a.lattice(0,1.165,ap+.076,.897,1.094);
    d.arch(0,1.802,ap+.147,1.102,.415,.11,.13,lime,brick,true,8);
    h.archWindow(0,2.489,ap+.078,.579,1.064,brick,false,true);
    d.knot(0,1.978,ap+.082,.17,basalt);
   }else{
    for(const s of [-1,1])box(1.167*s,1.995,ap+.092,.123,3.292,.156,lightStone);
    box(0,3.496,ap+.143,2.493,.152,.163,lightStone);
    d.knot(0,2.034,ap+.091,.483,ochre);
   }
   for(let j=0;j<11;j++)box((j-5)*.295,3.862,ap+.065,.176,.136,.184,ochre,.559);
  });
  h.canopy(0,H+.012,0,3.097,1.836,false,false,24);
  h.finial(0,H+1.84,0,1.161);
  p.door(0,.251,ap+.105,1.203,1.968,false,true);
  for(const s of [-1,1]){
   box(s*.988,1.349,ap+.485,.324,2.696,1.093,stone);
   p.column(s*.886,.196,ap+1.033,1.848,.113);
   box(s*.99,.218,ap+1.035,.417,.436,.55,baseStone);
  }
  p.spandrel(0,2.082,ap+.502,1.724,.776,1.048,stone,true);
  d.arch(0,2.074,ap+1.087,1.657,.756,.162,.189,lime,brick,true);
  at(0,3.01,ap+.562,pi/2,()=>p.roof(0,0,0,1.625,2.726,.683,.5));
  h.steps(0,0,ap+.077,1.783,.259,3,.351);
 }
 return [...pasture(k,p),kulaca,ishak,medrese,turbe];
}
