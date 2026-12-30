import {lightStone,boards,oak,timber,tile,iron,black,cream} from '../geometri.mjs';
import {limestone,ashlar} from './ortak.mjs';
const {PI:pi,sin,cos}=Math;
export function rhodes(k,p,h,e,s,a){
 const {at,box,face,beam,cyl,rod,ring}=k;
 const {shield,slit,notches,ringwall,mass,corbels,wing}=a;
 const {door,arch,barrel}=p;
 const {band,lancet,gate}=e;
 const {gable,pointed,apse,edge,pier}=s;

 // C01A. Dört çıkmalı köşe kulesi ve sekizgen seyir katı.
 function naillac(){
  at(0,0,-2.015,0,()=>{
   const w=4.02;
   mass([[-2.02,2.02],[2.02,2.02],[2.02,-2.02],[-2.02,-2.02]],0,1.94,ashlar,1.205);
   box(0,6.294,0,w,8.71,w,limestone);
   band(0,0,w,w,1.944,lightStone,.186);
   band(0,0,w,w,7.742,ashlar,.105);
   h.both(0,0,w,w,(_,t,side)=>{
    for(let y of [3.191,5.679,8.437])for(let j of [-1,1])slit(j*.827,y,.023,.109,.593);
    if(t===1&&!side){
     arch(0,3.051,.096,1.017,.553,.137,.226,ashlar);
     door(0,1.573,.087,.923,1.373,true);
     shield(0,4.552,.061,.981);
    }else lancet(0,6.17,.003,.481,.913);
   });
   corbels(0,0,w,w,10.24,8);
   h.crenels(0,0,10.604,4.37,4.37,7,7,.608);
   for(let t of [-1,1])for(let j of [-1,1]){
    const x=t*2.044,z=j*2.044;
    cyl(x,9.749,z,.119,1.09,ashlar,10,.549);
    cyl(x,10.781,z,.548,1.019,limestone,10);
    cyl(x,10.378,z,.596,.115,lightStone,10);
    for(let d=0;d<3;d++)at(x,0,z,Math.atan2(t,j)+(d-1)*1.042,()=>slit(0,10.571,.537,.081,.349));
    ringwall(x,z,11.373,.623,7,.251);
   }
   cyl(0,11.665,0,1.049,2.293,limestone,8);
   cyl(0,12.722,0,1.16,.236,lightStone,8);
   for(let i=0;i<8;i++)at(0,0,0,(i+.5)*pi/4,()=>lancet(0,11.349,.981,.367,.998));
   s.facetRoof(0,12.839,0,1.258,1.068,8,tile);
   rod([0,13.75,0],[0,14.265,0],.064,iron,6,.028);
  });
  // Kule girişine çıkan çift kemerli bağlantı.
  at(0,0,2.018,pi/2,()=>{
   for(let i of [-1,1])gate(i*1.028,0,1.53,1.667,.551,.739,2.056,1.524,false,ashlar);
   box(0,1.53,0,4.198,.127,1.809,lightStone);
   for(let j of [-1,1]){
    box(0,1.723,j*.795,4.183,.329,.196,limestone);
    box(0,1.92,j*.795,4.216,.107,.238,lightStone);
   }
  });
  h.steps(0,0,4.115,1.798,1.585,7,.201,limestone);
 }
 // C01B. Mendireğin kıvrımına doğru uzanan alçak savunma platformu.
 function angel(){
  const pts=[[-3.078,2.017],[0,5.117],[3.078,2.017],[3.445,-1.292],[2.083,-3.351],[-2.083,-3.351],[-3.445,-1.292]];
  mass(pts,0,1.619,ashlar,1.136);
  for(let i=0;i<pts.length;i++)edge(pts[i],pts[(i+1)%pts.length],w=>{
   notches(0,1.758,0,w,Math.ceil(w/1.45),.51,limestone,.422);
   box(0,1.43,.046,w+.078,.129,.125,lightStone);
   for(let j of [-1,1])box(j*w*.3,.767,.219,.247,.131,.167,black);
  });
  at(0,1.618,-1.29,0,()=>{
   cyl(0,.582,0,3.034,1.164,ashlar,24,2.661);
   cyl(0,3.299,0,2.661,4.274,limestone,24);
   cyl(0,1.128,0,2.774,.193,lightStone,24);
   cyl(0,4.67,0,2.746,.136,ashlar,24);
   for(let i=0;i<12;i++)at(0,0,0,i*pi/6,()=>{
    slit(0,3.39,2.663,.157,.709);
    if(i)slit(0,1.735,2.663,.113,.601);
   });
   ringwall(0,0,5.631,3.174,24,.619,limestone,true);
   arch(0,1.965,2.698,1.353,.814,.206,.289,lightStone,false,true);
   for(let j of [-1,1])box(j*.76,1.123,2.715,.181,1.823,.354,lightStone);
   door(0,.398,2.791,1.036,1.361,true,true);
   shield(0,2.392,2.808,.519);
   h.steps(0,0,2.968,1.654,.399,3,.247);
  });
  barrel(-1.795,1.618,1.631,.643);
  barrel(-1.331,1.618,2.078,.556);
 }
 function john(){
  // Kademeli dış kapı. Sağdaki küçük açıklığın da içi boş.
  gate(0,0,2.962,3.861,2.472,1.641,5.391,6.68,true,limestone);
  gate(3.904,.536,1.27,2.79,1.705,.832,2.417,4.294,true,ashlar);
  box(-3.89,2.149,.536,2.388,4.299,2.787,limestone);
  arch(0,2.473,2.043,3.377,1.847,.169,.227,ashlar,false,true);
  for(let t of [-1,1]){
   box(t*1.784,1.217,2.046,.159,2.433,.192,ashlar);
   slit(t*2.29,3.121,1.956,.121,.712);
   wing(t,4.949,-.781,2.232,3.081,1.271,ashlar,.209);
   const x=t*5.742;
   cyl(x,1.066,1.245,1.999,2.132,ashlar,18,1.619);
   cyl(x,2.597,1.245,1.619,.931,limestone,18);
   ringwall(x,1.245,3.141,1.794,12,.426);
   for(let j=-2;j<=2;j++)at(x,0,1.245,j*pi/5,()=>slit(0,2.287,1.616,.139,.382));
   notches(t*3.894,4.441,1.742,2.244,3);
  }
  for(let i of [-1,0,1])shield(i*.793,4.988,1.949,i?.736:.943);
  corbels(0,0,5.391,3.861,6.667,8);
  h.crenels(0,0,7.034,5.949,4.419,8,6,.781);
  for(let j=-2;j<=2;j++)slit(j*.938,5.593,1.958,.106,.469);
  // Açık ahşap köprü ve taş ayakları.
  for(let t of [-1,1])box(t*1.326,.235,5.673,.403,.474,1.631,ashlar);
  e.drawbridge(0,2.017,3.071,4.487,.51);
  box(0,.281,1.899,2.921,.556,.333,ashlar);
  at(0,0,1.749,pi,()=>h.steps(0,0,0,2.794,.56,3,.267,limestone));
  h.steps(0,0,6.526,2.994,.569,3,.211);
 }
 function catherine(){
  gate(0,0,2.861,2.029,2.434,2.032,5.879,5.831,true,limestone);
  for(let j of [-1,1]){
   wing(j,2.899,-.342,2.258,4.527,1.215,ashlar,.281);
   slit(j*2.219,2.439,1.033,.142,.951);
   box(j*1.782,1.21,1.082,.184,2.421,.235,ashlar);
  }
  arch(0,2.432,1.086,3.371,2.294,.173,.217,ashlar,false,true);
  shield(0,5.217,1.077,.694);
  h.crenels(0,0,5.996,5.953,2.164,7,3,.74);
  const x=2.978,z=1.014;
  cyl(x,4.212,z,.195,1.29,ashlar,12,.912);
  cyl(x,5.893,z,.894,2.171,limestone,12);
  for(let y of [4.823,6.913])cyl(x,y,z,.966,.162,lightStone,12);
  for(let j=0;j<6;j++)at(x,0,z,j*pi/3,()=>slit(0,5.553,.891,.124,.671));
  s.facetRoof(x,7.017,z,1.038,1.417,12,tile);
  a.leaves(2.847,2.356,1.124,.562);
 }
 // C01E. 1516 yapısının açık revakı, üst kata çıkan iç merdiven.
 function hospice(){
  const w=12.347,d=7.977,f=d/2,H=6.949;
  box(0,.081,0,w,.162,d,ashlar);
  box(0,H/2,-1.698,w,H,4.583,limestone);
  for(let j of [-1,1]){
   box(j*4.427,H/2,2.296,3.489,H,3.403,limestone);
   for(let t of [-1,1]){
    const x=j*4.427+t*.718;
    h.archWindow(x,.993,f+.014,.697,1.206,ashlar,true,true);
    pointed(x,4.464,f+.021,.858,1.704,true);
   }
   box(j*4.427,.323,f,3.513,.618,.165,ashlar);
   box(j*4.427,3.652,f,3.513,.167,.147,lightStone);
   shield(j*3.274,2.978,f+.052,.691);
   at(j*w/2,0,0,j*pi/2,()=>{
    h.panes(0,1.047,.047,4,1.832,.631,1.137,ashlar,false,true);
    h.panes(0,4.361,.047,4,1.832,.769,1.569,lightStone);
    box(0,3.649,0,d,.179,.158,lightStone);
   });
  }
  at(0,0,-d/2,pi,()=>{
   h.panes(0,1.042,.021,6,1.905,.643,1.418,ashlar,false,true);
   h.panes(0,4.288,.021,6,1.905,.8,1.699,ashlar);
  });
  gate(0,f-.274,3.582,.551,1.723,1.608,5.43,3.66,true,limestone);
  arch(0,1.725,f+.116,4.032,1.805,.119,.151,ashlar,false,true);
  door(-1.621,.163,.638,1.271,2.336,true);
  door(0,3.725,.638,1.293,2.377,false,true);
  // Başlangıç solda, sahanlık sağda.
  at(1.327,.16,2.391,-pi/2,()=>{
   h.steps(0,0,0,1.242,3.527,14,.221,limestone);
   beam([.632,4.264,.021],[.632,.941,3.126],.098,timber);
   for(let i=0;i<5;i++)box(.632,3.783-.832*i,i*.768,.095,1.021,.095,oak);
  });
  box(1.993,3.618,2.092,1.409,.182,2.871,ashlar);
  box(0,3.613,1.029,5.7,.186,1.096,boards);
  box(0,3.623,f-.346,5.468,.178,.884,ashlar);
  s.arcade(0,3.692,f-.139,5.329,2.977,3,true,limestone);
  for(let v of [3.877,4.543])box(0,v,f+.064,5.38,.114,.116,timber);
  for(let i=0;i<3;i++)for(let j of [-1,1]){
   const x=(i-1)*1.776;
   beam([x+j*.779,3.896,f+.076],[x-j*.779,4.562,f+.076],.082,oak);
  }
  box(0,6.808,0,w,.326,d,limestone);
  e.fascia(0,0,w,d,6.989);
  h.both(0,0,w,d,len=>box(0,7.219,-.127,len,.423,.29,limestone));
 }
 function borgo(){
  // Üç ayrı gotik apsis. Ana giriş yerel +Z tarafında.
  const f=5.22,r=1.99;
  box(0,3.798,0,4.01,7.596,2*f,limestone);
  gable(0,7.596,0,4.017,2*f,1.437,limestone);
  apse(0,-f,r,7.596,1.441,5,limestone);
  s.portal(0,.152,f+.056,1.937,3.674);
  s.rose(0,5.663,f+.066,1.134,8);
  e.crosses(0,8.999,f+.144,.683);
  h.steps(0,0,f+.111,2.338,.174,2,.221);
  for(let t of [-1,1]){
   const x=t*3.241;
   box(x,2.215,0,2.489,4.431,2*f,limestone);
   apse(x,-f,1.23,4.457,1.006,5,limestone);
   at(x,0,0,t*pi/2,()=>p.lean(0,4.435,0,2*f+.352,2.791,1.491));
   for(let j of [-1,1]){
    const z=f*j;
    face([t*1.953,4.411,z],[t*4.479,4.411,z],[t*1.953,5.85,z],null,limestone);
    beam([t*1.96,5.888,z],[t*4.54,4.422,z],.174,lightStone);
   }
   pointed(x,1.381,f+.039,.946,2.545,true);
   pier(t*1.943,f,7.244,.349,.698);
   at(t*4.483,0,0,t*pi/2,()=>{
    box(0,.238,0,2*f,.476,.227,ashlar);
    box(0,4.319,0,2*f,.174,.212,lightStone);
    for(let i=-2;i<=2;i++)pier(i*2.533,0,4.271,.33,.54);
    for(let i=0;i<4;i++){
     const u=(i-1.5)*2.533;
     pointed(u,1.137,.016,.941,2.547,true);
     lancet(u,6.144,-2.45,.733,1.098);
    }
   });
  }
 }
 function mills(){
  box(0,.488,0,3.649,.975,17.636,ashlar);
  box(0,.997,0,3.794,.161,17.811,lightStone);
  for(let j of [-1,1]){
   box(j*1.783,1.147,0,.256,.167,17.766,limestone);
   for(let t=-3;t<=3;t++){
    const z=t*2.717;
    cyl(j*1.685,1.352,z,.107,.344,iron,7,.176);
    ring(j*1.865,.757,z,.183,.041,iron,10,4,'yz');
   }
  }
  h.steps(0,0,8.93,2.121,1.071,5,.185);
  for(let i=-1;i<=1;i++)at(.078,1.074,i*5.572,-pi/2,()=>{
   const H=3.813+i*.159;
   cyl(0,H/2,0,1.474,H,limestone,16,1.221);
   cyl(0,.166,0,1.483,.33,ashlar,16);
   cyl(0,H-.098,0,1.288,.187,lightStone,16);
   s.facetRoof(0,H,0,1.416,1.06,16,oak);
   at(0,0,0,pi*.625,()=>{
    door(0,.034,1.442,.654,1.219,true);
    arch(0,1.341,1.414,.787,.389,.135,.158,ashlar);
   });
   for(let j of [-1,1])at(0,0,0,j*pi/2,()=>slit(0,2.352,1.311,.195,.512));
   // Ege tipi üçgen bez. Her kiriş ortak göbeğe ve komşu yelkenin ucuna bağlı.
   const q=(t,r,z=1.768)=>[sin(t)*r,H-.169+cos(t)*r,z];
   rod(q(0,0,.931),q(0,0,2.163),.144,oak,10);
   rod(q(0,0,1.728),q(0,0,1.923),.212,iron,8);
   for(let j=0;j<6;j++){
    const v=j*pi/3+i*.157;
    beam(q(v,0),q(v,2.586),.071,boards);
    rod(q(v,2.572),q(v+pi/3,2.572),.017,timber,4);
    face(q(v,.386,1.806),q(v,2.407,1.806),q(v+.587,1.971,1.796),null,cream);
    rod(q(v+.587,1.971,1.796),q(v+pi/3,2.572),.019,timber,4);
   }
  });
 }
 function hospital(){
  const w=15.916,d=16.391,f=d/2,t=3.027,H=6.817;
  box(0,.076,0,w,.154,d,ashlar);
  gate(0,f-t/2,2.017,t,2.233,1.423,w,H,true,limestone);
  at(0,0,f,0,()=>{
   s.gateCarving(0,.08,.193,2.017,3.605);
   for(let j of [-1,1])for(let i=1;i<4;i++){
    const x=j*(i*2.113+.37);
    h.archWindow(x,.891,.039,.602,1.224,ashlar,false,true);
    pointed(x,4.311,.037,.774,1.593,i===1);
   }
   box(0,H-.129,.018,w,.239,.227,lightStone);
  });
  // Kuzeyde örtü bitmiş, güneyde ve ön cephede makaslar açık.
  function trusses(len){
   box(0,H-.033,0,len,.133,t+.36,boards);
   beam([-len/2,H+.896,0],[len/2,H+.896,0],.143,timber);
   for(let i=0;i<=Math.ceil(len/1.177);i++){
    const x=len*(i/Math.ceil(len/1.177)-.5);
    beam([x,H,0],[x,H+.892,0],.105,boards);
    for(let j of [-1,1])beam([x,H+.896,0],[x,H,t*j*.563],.137,oak);
   }
  }
  at(0,0,f-t/2,0,()=>{
   at(w/4,0,0,0,()=>trusses(w*.493));
   at(-w/4,0,0,pi/2,()=>gable(0,H+.026,0,t,w/2-.328,.871,limestone));
  });
  for(let j of [-1,0,1])at(j*(w-t)/2,0,j?0:-f+t/2,j?j*pi/2:pi,()=>{
   const len=j?d-2*t:w;
   box(0,H/2,.459,len,H,t-.918,limestone);
   s.arcade(0,.152,-t/2+.154,len-.337,3.213,j?4:6,true,limestone);
   box(0,4.994,-.967,len,3.312,1.095,limestone);
   box(0,3.379,-t/2,len,.124,.27,ashlar);
   for(let u of [-1,1])at(0,0,u*t/2,u<0?pi:0,()=>{
    for(let i=0;i<(j?4:6);i++){
     const x=(i-(j?1.5:2.5))*2.431;
     pointed(x,4.138,.034,.686,1.674);
     if(u>0)slit(x,1.148,.04,.193,.924);
    }
    box(0,6.662,.025,len,.252,.228,lightStone);
   });
   if(j===1)trusses(len);
   else at(0,0,0,pi/2,()=>gable(0,H+.026,0,t,len-.328,.871,limestone));
  });
  at(5.055,0,f+.727,0,()=>{
   for(let j of [-1,1])for(let i=-1;i<=1;i++)
    beam([2.456*i,.081,j*.527],[2.456*i,7.74,j*.527],.123,oak);
   for(let v of [2.192,4.464,6.736]){
    for(let i of [-1,0,1])box(0,v,i*.333,5.294,.108,.302,boards);
    for(let j of [-1,1]){
     beam([j*2.454,v-2.139,.546],[0,v,.546],.119,timber);
     box(0,v-.138,j*.532,5.336,.161,.149,timber);
    }
    for(let i=-1;i<=1;i++)box(2.456*i,v-.14,0,.16,.183,1.498,timber);
    box(0,v+.798,.539,5.33,.081,.083,oak);
   }
   for(let i of [-1,1])beam([-3.336+i*.312,.014,1.51],[-3.336+i*.312,4.937,-.255],.095,oak);
   for(let i=1;i<15;i++)box(-3.336,i*.331,1.51-i*.119,.701,.072,.087,boards);
  });
  for(let i=0;i<3;i++)for(let j=0;j<4-i;j++)box(-2.899+j*.654+i*.293,.306+i*.33,2.796,.621,.322,.538,i%2?ashlar:limestone);
  for(let i=0;i<5;i++)box(3.008,.201+i*.129,1.456,1.011,.104,4.696,boards,i*.024);
 }
 return {'rhodes-naillac':naillac,'rhodes-angel':angel,'rhodes-john-gate':john,
  'rhodes-catherine-gate':catherine,'rhodes-hospice':hospice,'rhodes-borgo':borgo,
  'rhodes-mills':mills,'rhodes-hospital-site':hospital};
}
