// Y02. Ovaya inen camiler, tekke ve avlulu yapılarda +Z ön cephedir.
// Batıdaki Fethiye Medresesi, kuzeye bakan caminin yerel +X tarafındadır.
import {stone,baseStone,lightStone,boards,timber,oak,tile,plaster,brick,slate,black,brass} from '../../geometri.mjs';
import {lime} from './ortak.mjs';
const {PI:pi}=Math;
export function manisa(k,p,h,a,f){
 const {at,box,cyl,beam,rod,face}=k;
 function ulu(){
  const x=-2.909,z=-3.318;
  a.block(x,z,10.646,6.078,3.567,{levels:[.297,.68]});
  a.windows(x,z,10.646,6.078,3.56,{y:1.015,count:6,sides:3});
  a.roof(x,3.591,z,11.117,6.435,.685,.18);
  a.dome(x,4.168,z-.282,2.138,1.642,.867,{n:20});
  h.panes(x,1.493,-.265,5,1.734,.671,1.031,lightStone);
  box(x,.104,3.134,10.603,.208,6.912,lightStone);
  for(const side of [-1,1]){
   const u=x+side*5.119;
   box(u,1.32,3.166,.363,2.625,6.725,stone);
   at(u+side*.2,0,3.153,side*pi/2,()=>h.panes(0,.661,0,3,1.849,.56,.936,brick,true));
   at(x+side*3.855,.185,3.093,side*pi/2,()=>{
    a.porch(0,0,0,5.219,2.322,3,{striped:true});
    p.lean(0,2.346,.541,5.609,1.676,.578,tile);
   });
  }
  for(const side of [-1,1]){
   const v=side===1?5.376:.474;
   a.porch(x,.185,v,7.648,2.307,5,{striped:true});
   at(x,2.548,v,side===1?pi:0,()=>p.lean(0,0,.495,8.064,1.649,.498,tile));
  }
  box(x,1.281,6.451,10.413,2.549,.349,stone);
  for(const t of [-1,1])h.panes(x+t*3.08,.748,6.643,2,1.516,.687,1.051,brick,true);
  a.entry(x,.05,6.622,1.683,2.814);
  p.roof(x,2.547,6.037,10.879,1.688,.499,.43);
  h.basin(x,.21,3.021,.515,false);
  // Fethiye'nin ayrı avlusu, iki katlı batı hücreleri, kuzeyde iki çeşme.
  const u=5.257;
  box(u,.104,-1.911,5.722,.207,8.973,baseStone);
  for(const s of [-1,1]){
   a.block(u,-1.861+s*3.618,5.646,1.79,3.389,{levels:[.454]});
   p.roof(u,3.402,-1.861+s*3.619,5.927,2.019,.644,.327);
   at(u,0,-1.861+s*4.532,s===1?0:pi,()=>h.panes(0,2.189,.013,3,1.474,.612,.801,brick,true));
   at(u,.162,-1.861+s*2.728,s===1?pi:0,()=>a.porch(0,0,0,3.439,2.2,2,{striped:true}));
  }
  a.block(7.30,-1.855,1.69,5.535,3.371,{levels:[.517]});
  at(8.172,0,-1.862,pi/2,()=>{for(const y of [.57,2.08])h.panes(0,y,0,3,1.55,.568,.947,brick,true)});
  a.roof(7.239,3.392,-1.871,2.19,5.767,.643,.333);
  for(let j of [0,1])at(6.37,.191+1.62*j,-1.836,-pi/2,()=>a.porch(0,0,0,5.258,1.526,3,{striped:true}));
  a.entry(u,.092,2.697,1.439,2.844);
  for(let s of [-1,1]){
   const t=u+1.928*s;
   h.archWindow(t,.488,2.689,.851,1.173,lightStone,true);
   box(t,.22,2.83,.981,.391,.505,baseStone);
   box(t,.421,2.903,.827,.049,.298,0x47818a);
   cyl(t,.91,2.81,.044,.121,brass,6);
  }
  a.minare(2.235,-.316,9.831,{r:.388,foot:3.697});
  a.dome(3.341,3.393,-5.293,.915,.718,.232);
 }
 function saruhan(){
  // Beşik tonozlu enine giriş, bir basamak daha yüksek kubbeli mezar odası.
  a.block(0,-1.447,6.802,6.739,4.783,{levels:[.301,.609,.885]});
  a.dome(0,4.802,-1.447,3.044,2.349,.372);
  a.windows(0,-1.447,6.802,6.739,4.78,{count:2,sides:2,y:1.233});
  a.block(0,3.177,6.902,2.573,3.227,{levels:[.338,.769]});
  at(0,3.257,3.183,pi/2,()=>a.vault(0,0,0,2.908,7.147,1.042));
  for(let s of [-1,1]){
   h.archWindow(s*2.263,1.023,4.481,.678,1.17,brick,true,true);
   at(s*3.469,0,3.171,s*pi/2,()=>h.archWindow(0,.932,0,.621,1.238,brick,true,true));
   at(s*3.432,0,-1.449,s*pi/2,()=>p.arch(0,2.171,.039,5.615,1.896,.119,.104,brick,false,true));
  }
  a.entry(0,.375,4.487,1.56,2.817);
  box(0,3.006,4.798,1.235,.296,.085,baseStone);
  h.steps(0,0,4.659,2.656,.484,4,.231);
  for(let j=0;j<2;j++)box(0,4.257+j*.171,-1.448,6.84,.055,6.795,brick);
 }
 function saray(){
  // Üst odaların çıkması, ahşap sofa, üç katlı kule ve avlu duvarı.
  box(0,.074,0,14.25,.148,13.391,baseStone);
  function wing(x,z,L,d,H,yaw,n){
   at(x,.142,z,yaw,()=>{
    a.block(0,0,L,d,H,{mat:lime,levels:[],trim:boards});
    p.frame(0,H,0,L+.563,d+.715,2.263,plaster);
    p.roof(0,H+2.298,0,L+1.249,d+1.359,1.329,.211);
    for(const s of [-1,1])at(0,0,s*(d/2+.389),s===1?0:pi,()=>{
     for(let j=0;j<n;j++){
      const t=L*((j+.5)/n-.5);
      a.lattice(t,H+1.149,.006,.654,1.206);
      beam([t,H-.922,-.465],[t,H-.12,.105],.161,timber);
      if(s<0)a.lattice(t,H*.497,-.364,.596,.945);
     }
    });
    for(const s of [-1,1])at(s*(L/2+.298),0,0,s*pi/2,()=>{
     for(const u of [-.653,.653])a.lattice(u,H+1.127,.036,.65,1.245);
    });
    const y=H-.167,v=d/2+1.437;
    box(0,.163,d/2+.78,L,.318,1.713,boards);
    for(let j=0;j<=n;j++){
     const t=L*(j/n-.5);
     box(t,y/2,v,.141,y,.141,oak);
     for(let m of [-1,1])beam([t,y-.621,v],[t+m*.491,y-.104,v],.106,timber);
    }
    box(0,.961,v,L,.095,.097,oak);
    for(let i=1;i<n*5;i++)box(L*(i/(n*5)-.5),.626,v,.052,.674,.051,oak);
    p.lean(0,y-.108,v-.549,L+.553,1.641,.486);
    for(let i=0;i<n-1;i++){
     const t=L*((i+1)/n-.5);
     box(t,1.076,d/2+.031,.945,1.64,.132,timber);
     box(t,1.076,d/2+.114,.805,1.495,.063,boards);
     for(let y of [.598,1.526])box(t,y,d/2+.15,.79,.061,.033,oak);
     cyl(t+.283,1.044,d/2+.204,.057,.098,brass,6);
    }
   });
  }
  wing(-1.336,-4.609,10.481,3.13,2.716,0,6);
  wing(-5.617,.265,6.689,2.391,2.656,pi/2,4);
  wing(5.46,-.144,6.008,2.521,2.487,-pi/2,4);
  p.frame(5.129,.158,-4.689,3.31,3.462,2.333,stone);
  for(let j of [0,1]){
   const H=2.469+j*1.804;
   p.frame(5.13,H,-4.69,3.493,3.548,1.838);
   h.both(5.13,-4.69,3.53,3.58,()=>{for(const d of [-.674,.674])a.lattice(d,H+.883,.019,.54,.958)});
  }
  p.roof(5.13,6.134,-4.689,4.152,4.139,1.635,.037);
  for(let x of [-4.399,1.824])p.chimney(x,5.777,-4.892,.437,1.414);
  for(const s of [-1,1]){
   a.block(4.137*s,6.493,5.971,.38,1.782,{levels:[.336]});
   a.block(6.935*s,4.65,.384,3.856,1.803,{levels:[.316]});
   at(6.93*s,1.852,4.726,pi/2,()=>p.roof(0,0,0,4.188,.756,.181,.407));
   p.roof(4.136*s,1.821,6.488,6.161,.758,.189,.436);
  }
  a.entry(0,.119,6.514,1.994,2.975);
  a.pool(0,.156,1.42,2.859,1.786);
 }
 function sultan(){
  const z=-1.429;
  a.block(0,z,7.176,7.152,5.383,{levels:[.307,.635,.846]});
  box(0,5.371,z,7.502,.184,7.487,slate);
  a.dome(0,5.454,z,3.187,2.652,1.44,{n:24});
  for(const s of [-1,1]){
   a.block(s*5.111,z,3.274,7.265,4.033,{levels:[.314,.771]});
   box(s*5.148,4.067,z,3.502,.122,7.593,slate);
   for(const t of [-1,1])a.dome(s*5.125,4.138,z+t*1.749,1.557,1.194,.277);
   at(s*6.751,0,z,s*pi/2,()=>{
    h.panes(0,1.054,.022,4,1.534,.647,1.083,brick,true);
    for(const i of [-1,0,1])h.buttress(i*3.274,0,.27,3.73,.53);
   });
   a.minare(s*6.624,2.144,12.141,{mat:lightStone,r:.471,foot:3.668,solid:true});
   h.panes(s*3.597,1.02,2.245,3,1.885,.715,1.082,brick,true);
  }
  at(0,0,-5.119,pi,()=>{h.panes(0,.939,.032,7,1.79,.71,1.211,brick,true);h.panes(0,3.223,.111,3,1.984,.733,1.156,lightStone)});
  box(0,.167,3.567,13.931,.324,3.061,lightStone);
  a.porch(0,.331,4.65,12.989,3.372,5,{ends:true});
  for(const s of [-1,1])at(6.502*s,.336,3.531,s*pi/2,()=>a.porch(0,0,0,2.188,3.365,1,{ends:true}));
  box(0,3.787,3.472,13.507,.197,2.931,baseStone);
  for(let j=-2;j<=2;j++)a.dome(j*2.587,3.879,3.541,1.197,1.056,.103);
  a.entry(0,.338,2.207,1.896,3.061);
  h.steps(0,0,5.046,3.216,.335,3,.215);
 }
 function sifa(){
  // Açık döşeli avlu. Güneye üç kubbeli giriş, karşısına eyvan.
  const w=14.246,d=11.415;
  box(0,.118,0,w,.237,d,lightStone);
  for(const s of [-1,1]){
   a.block(s*5.704,0,2.822,d,3.029,{levels:[.611]});
   for(let j=0;j<4;j++){
    const q=-4.198+2.812*j;
    a.dome(s*5.713,3.084,q,1.249,.836,.11,{gold:false});
    at(s*4.279,0,q,-s*pi/2,()=>a.entry(0,.241,.012,1.149,2.151));
   }
   at(s*7.121,0,0,s*pi/2,()=>h.panes(0,.812,.024,4,2.805,.642,1.063,brick,true));
   for(const t of [-1,1]){
    const u=s*3.433;
    a.block(u,t*4.53,1.831,2.33,2.911,{levels:[.61]});
    a.dome(u,2.952,t*4.533,.85,.635,.076,{gold:false});
    at(s*4.263,0,t*5.706,t===1?0:pi,()=>h.panes(0,.917,.02,2,2.097,.602,1.067,brick,true));
   }
  }
  box(0,1.565,-5.539,5.285,3.097,.32,stone);
  a.porch(0,.231,-3.623,4.904,3.323,1,{square:true});
  box(0,3.577,-4.631,5.379,.204,2.487,lightStone);
  at(0,0,-5.733,pi,()=>h.panes(0,1.046,.033,2,2.453,.706,1.169,brick,true));
  a.porch(0,.231,3.48,4.887,2.624,3);
  box(0,2.936,4.467,5.271,.193,2.41,lightStone);
  for(let j=-1;j<=1;j++)a.dome(j*1.673,3.029,4.453,.749,.524,.096);
  box(0,1.464,5.569,5.157,2.863,.231,stone);
  a.entry(0,.162,5.728,2.135,3.553);
  h.steps(0,0,5.869,3.128,.265,2,.231);
  h.basin(0,.233,0,.863,false);
 }
 return {kale:f.manisa,ulu,saruhan,saray,sultan,sifa};
}
