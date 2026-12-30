// S10 · İzmir ve Gördüs. Sarnıç ve kaynağın birer kesiti açıktır.
import {stone,baseStone,lightStone,oak,boards,timber,slate,iron} from '../../geometri.mjs';
import {limestone,ashlar,clay} from '../../Kiyi/ortak.mjs';
import {dockwork,rope} from './deniz.mjs';
const {PI,sin,cos}=Math;
const basin={...slate,tint:0x557962,base:0x3e665d};
const rock={...baseStone,tint:0xb1b2b4,base:0x83776b,size:1.59};
const field={...stone,tint:0xe4dcd2,base:0xc9b9a7,size:1.68};
export function smyrnaCorinth(k,p,h,s,e,a){
 const {at,box,face,cyl,rod,beam,pick,rnd,ring,panel}=k;
 const {roof,arch,door,lean}=p;
 const {archWindow}=h;
 const d=dockwork(k,p,h,s,e,a);
 function boulder(x,z,y,w,H,d,mat=rock){
  at(x,y,z,rnd()*.561,()=>{
   const n=6,rows=[[],[]];
   for(let j=0;j<n;j++){
    const v=2*PI*j/n,r=.726+.269*rnd();
    rows[0].push([w*r*sin(v),0,d*r*cos(v)]);
    rows[1].push([w*.654*r*sin(v),H*(.47+.32*rnd()),d*.741*r*cos(v)]);
   }
   for(let j=0;j<n;j++){
    const i=(j+1)%n;
    face(rows[0][i],rows[0][j],rows[1][j],rows[1][i],mat,undefined,.618+.301*rnd());
    face(rows[1][i],rows[1][j],[.097,H,.061],null,mat);
   }
  });
 }
 function hisar(){
  const pts=[[-5.478,-4.387],[5.478,-4.387],[0,4.429]],H=4.744;
  a.mass(pts,0,.29,ashlar,1.216,limestone);
  for(let j=0;j<3;j++){
   const pt=pts[j],[x,z]=pt,front=j===2;
   s.edge(pt,pts[(j+1)%3],L=>{
    box(0,H/2,0,L,H,.881,limestone);
    box(0,H-.101,0,L,.211,1.021,lightStone);
    for(let y of [1.265,3.93])box(0,y,0,L,.11,.937,clay);
    for(let i=-3;i<=3;i++){
     const X=i*1.173;
     box(X,H+.322,0,.675,.601,.874,limestone);
     at(X,0,-.456,PI,()=>a.slit(0,H-1.384,.008,.132,.478));
    }

   });
   const r=front?1.936:1.783;
   cyl(x,.971,z,r+.486,1.938,ashlar,16,r);
   cyl(x,3.423,z,r,3.103,limestone,16);
   for(let y of [1.979,3.639,4.863])cyl(x,y,z,r+.048,.116,clay,16);
   for(let i=0;i<16;i++)at(x,0,z,(i+.5)*PI/8,()=>{
    beam([0,4.451,r-.052],[0,5.113,r+.312],.173,ashlar);
    if(!front&&i%4===1)a.slit(0,2.42,r-.012,.176,.641);
   });
   cyl(x,5.516,z,r+.184,1.011,limestone,16);
   for(let i=0;i<8;i++)at(x,0,z,i*PI/4,()=>a.slit(0,5.263,r+.168,.161,.549));
   s.facetRoof(x,5.988,z,r+.361,1.019,16);
   h.finial(x,7.016,z,.421);
  }
  for(let x of [-1,1])at(x*2.106,.261,-1.273,-x*.553,()=>{
   box(0,.779,0,1.393,1.538,2.728,stone);
   roof(0,1.548,0,1.812,2.989,.662,.18);
  });
  box(0,1.277,-3.038,6.281,1.971,1.564,limestone);
  s.arcade(0,.312,-1.509,4.276,1.698,4,false,stone);
  lean(0,2.164,-2.672,6.073,2.723,.901);
  const moat=[[-6.314,-8.176],[6.314,-8.176],[8.191,-7.226],[9.347,-4.427],[8.883,-2.561],[3.294,6.364],[1.562,8.251],[-1.562,8.251],[-3.294,6.364],[-8.883,-2.561],[-9.347,-4.427],[-8.191,-7.226]];
  a.mass(moat,.002,.161,blockEdge,1,basin);
  for(let j=0;j<moat.length;j++)if(j!==6)s.edge(moat[j],moat[(j+1)%moat.length],L=>{
   box(0,.169,0,L+.159,.34,.243,ashlar);
   box(0,.369,0,L+.155,.129,.288,lightStone);
  });
  archWindow(0,.309,6.52,1.594,2.524,pale,true);
  arch(0,2.019,6.556,1.722,.843,.232,.209,lightStone,true,true,11);
  door(0,.297,6.656,1.498,1.837,true,true);
  box(0,.186,7.717,2.271,.371,3.457,ashlar);
  for(let q of [-1,1])box(q*1.039,.347,7.824,.184,.149,3.198,lightStone);
 }
 const blockEdge={...stone,base:0x84694c};
 const pale={...stone,tint:0xf8ede1,base:0xefddbf};
 function vault(x,y,z,w,depth,H,mat,n=12){
  const pt=(i,dir,d)=>[x-(w/2+d)*cos(i*PI/n),y+(H+d)*sin(i*PI/n),z+dir*depth/2];
  for(let i=0;i<n;i++){
   panel(pt(i,-1,.131),pt(i+1,-1,.131),pt(i+1,1,.131),pt(i,1,.131),mat,i%2?.847:.991);
   panel(pt(i,1,0),pt(i+1,1,0),pt(i+1,-1,0),pt(i,-1,0),ashlar,.644);
   for(let q of [-1,1])face(pt(i,q,0),pt(i+1,q,0),pt(i+1,q,.131),pt(i,q,.131),i%2?stone:mat);
  }
 }
 // İki dik beşik tonozun kesişimindeki dört kavisli yüzü ayrı kur.
 function crossVault(x,y,z,w,D){
  for(let side=0;side<4;side++){
   const pt=(j,q,r)=>{
    const t=Math.cos(j*PI/10),u=t*q;
    return [x+[t,u,-t,-u][side]*w/2,y+.918*Math.sin(j*PI/10)+r,z+[u,-t,-u,t][side]*D/2];
   };
   for(let j=0;j<5;j++)for(let r of [0,.119])
    face(pt(j,-1,r),pt(j,1,r),pt(j+1,1,r),j===4?null:pt(j+1,-1,r),r?clay:ashlar);
  }
 }
 function cistern(){
  const z=-.414,W=10.763,D=16.093,H=4.327;
  box(0,.188,z,W+.983,.363,D+.717,basin);
  box(0,2.797,z-D/2,W+.641,5.604,.681,field);
  box(0,.227,z+D/2+.236,W+.438,.462,.461,ashlar);
  for(let q of [-1,1]){
   box(q*(W/2+.049),2.73,z,.525,5.481,D+.315,field);
   for(let j=0;j<15;j++){
    const v=z+(j/14-.5)*D;
    boulder(q*(W/2+.292),v,0,.789,4.785+.929*rnd(),.816);
    box(q*W/2,5.504,v,.673,.173,1.147,limestone);
   }
   for(let j=0;j<5;j++)box(q*(W/2-.266),2.261,z+(j-2)*2.682,.369,4.457,.541,ashlar);
  }
  for(let j=-6;j<=6;j++)boulder(j*.876,-8.411,0,.998,5.171+.603*rnd(),.697);
  for(let col=0;col<4;col++){
   const x=(col-1.5)*2.087;
   for(let row=-2;row<=2;row++){
    const u=z+row*2.682;
    box(x,H/2,u,.422,H,.431,field);
    box(x,.647,u,.62,.603,.611,ashlar);
    box(x,H-.117,u,.591,.239,.578,lightStone);
    if(row<2)arch(x,H,u+1.341,2.269,.813,.094,.34,ashlar,false,false,7);
   }
  }
  for(let col=-2;col<=2;col++){
   const x=col*2.087;
   box(x,2.291,z-D/2+.326,.513,4.527,.441,ashlar);
   for(let row=-2;row<=3;row++)crossVault(x,H,z+(row-.5)*2.682,2.086,2.681);
   for(let q of [-1,1])arch(x,H,z+q*8.039,2.037,.909,.116,.259,clay,false,false,10);
   for(let row=-2;row<=2;row++)arch(x,H,z+row*2.682,1.677,.817,.133,.306,field,false,false,8);
  }
  for(let j=0;j<42;j++){
   const x=(rnd()-.5)*W,z=(rnd()-.5)*D;
   box(x,.372,z,.197+.365*rnd(),.009,.044,pick([0x507466,0x43645e,0x738e74]),.198);
  }
 }
 function yard(){
  box(0,.062,-1.537,10.177,.124,12.372,limestone);
  at(-.672,.122,-.428,0,()=>d.hull(10.478,1.562,1.827,true));
  for(let dir of [-1,1]){
   box(-.67+dir*.832,.202,5.695,.201,.352,6.511,timber);
   for(let j=0;j<10;j++)box(-.669+dir*.461,.122,3.412+j*.534,.898,.168,.161,oak);
  }
  rod([-.578,3.552,4.853],[-.611,3.484,-5.951],.132,boards,9,.214);
  for(let j=-3;j<=3;j++)ring(-.589,3.518,j*1.388,.186,.046,rope,9,4,'xy');
  for(let q of [-1,1])box(-.63,3.331,q*2.92,1.363,.214,.314,oak);
  at(-3.944,.102,-1.067,PI/2,()=>{
   box(0,1.615,-.793,9.526,3.261,.418,limestone);
   for(let q of [-1,1])box(q*4.479,1.611,.016,.459,3.248,2.021,stone);
   s.arcade(0,0,.954,8.737,3.026,4,false,stone);
   roof(0,3.164,.011,9.875,2.669,.964,.387);
   p.crate(-1.638,.051,0,.861);p.barrel(1.274,.07,0,.96);p.barrel(2.133,.07,.016,.916);
  });
  const z=-6.337;
  for(let q of [-1,1]){
   const x=q*2.58;
   for(let j=0;j<3;j++){
    const u=z+(j-1)*1.366;
    box(x,2.058,u,.227,4.127,.237,timber);
    beam([x,3.114,u],[x*.697,4.051,u],.147,oak);
   }
   box(0,4.052,z+q*1.366,5.733,.154,.212,timber);
  }
  roof(0,4.116,z,6.171,3.344,1.171,.499);
  d.lumber(3.894,.142,-4.034,5.491,5);
  for(let j=0;j<3;j++)p.barrel(4.136,.124,j*.917,.916);
  at(2.731,.139,3.477,.266,()=>{
   for(let q of [-1,1]){
    for(let u of [-1,1])beam([q*.784,0,u*.688],[q*.784,1.467,0],.194,timber);
    rod([q*.749,1.206,0],[q*.924,1.206,0],.453,oak,11);
   }
   rod([-1.13,1.206,0],[1.21,1.206,0],.163,iron,9);
   for(let j=-5;j<=5;j++)ring(.119*j,1.206,0,.257,.071,rope,10,5,'yz');
  });
  d.lash(2.59,.194,1.783,.508,3);
 }
 function gate(){
  const W=3.527,D=5.642,H=8.834;
  e.gate(0,0,3.583,4.711,3.353,1.997,5.983,7.824,true,field);
  for(let q of [-1,1]){
   const x=q*4.072;
   box(x,H/2,0,W,H,D,field);
   a.mass([[x-W/2,D/2],[x+W/2,D/2],[x+W/2,-D/2],[x-W/2,-D/2]],0,2.121,ashlar,1.135);
   h.belt(x,0,W,D,[3.076,5.749,7.849],clay,.152);
   h.both(x,0,W,D,(l,dir,side)=>{
    for(let y of [3.652,6.425])a.slit(0,y,.023,.217,1.075);
    for(let i of [-1,1])a.slit(.795*i,7.985,.031,.16,.597);
   });
   roof(x,H,0,W+.464,D+.49,1.059,.064);
   a.wing(q,4.693,-1.443,2.594,5.592,1.687,field,q*.739);
   e.lancet(q*.94,6.079,2.366,.928,1.259,true,lightStone);
  }
  roof(0,7.787,0,5.139,5.408,1.123,.463);
  box(0,.038,.123,4.201,.076,6.664,limestone);
  for(let i=0;i<5;i++)box(0,.083,2.696+.339*i,4.104,.084,.312,ashlar);
  for(let j=0;j<24;j++){
   const x=(j%2?1:-1)*(4.735+1.55*rnd()),z=4.963*(rnd()-.5);
   boulder(x,z,0,.727,.387+.748*rnd(),.752);
  }
 }
 function tower(){
  const x=-1.411,z=-.564,w=4.578,t=5.259,H=9.246;
  const rockPts=[[-4.552,1.633],[-2.172,3.943],[2.912,3.044],[4.788,.264],[2.537,-3.874],[-3.287,-3.63]];
  a.mass(rockPts,0,1.222,rock,1.073,field);
  for(let i=0;i<6;i++)s.edge(rockPts[i],rockPts[(i+1)%6],L=>{
   for(let j=0;j<8;j++)boulder(L*(j/8-.5),-.438,0,.864,1.04+rnd()*.956,.886,pick([rock,ashlar]));
  });
  box(x,(H+1.206)/2,z,w,H-1.206,t,field);
  a.mass([[x-w/2,z+t/2],[x+w/2,z+t/2],[x+w/2,z-t/2],[x-w/2,z-t/2]],1.177,3.96,field,1.092);
  h.both(x,z,w,t,L=>{
   for(let j=-3;j<=3;j++)box(L*(j/7),H+.188,0,L/7-.014,.387,.494,ashlar);
   a.slit(-.819,6.179,.021,.139,.932);
  });
  for(let q of [-1,1])for(let dir of [-1,1])box(x+q*(w/2-.016),H+.271,z+dir*(t/2-.011),.471,.651,.463,field);
  const f=z+t/2,y=4.349;
  archWindow(x,y,f+.047,1.363,2.143,lightStone,true);
  door(x,y,f+.117,1.166,1.575,true,true);
  for(let j=0;j<11;j++){
   const u=f+.292+j*.264,Y=y-.278*j;
   box(x,Y-.111,u,1.453,.222,.284,j<7?boards:ashlar);
   if(j===0||j===6||j===10)for(let q of [-1,1])box(x+q*.674,(Y+1.063)/2,u,.135,Y-1.063,.152,timber);
  }
  for(let q of [-1,1]){
   const X=x+q*.639;
   beam([X,y-.178,f+.14],[X,y-3.08,f+3.123],.134,timber);
   beam([X,y+.737,f+.14],[X,y-2.162,f+3.116],.111,oak);
   for(let j of [0,5,10])box(X,y+.281-j*.278,f+.273+j*.266,.105,.982,.117,timber);
  }
  const points=[[.716,1.472],[3.394,1.359],[4.014,-.874],[2.782,-2.724],[.711,-2.393]];
  for(let i=0;i<4;i++)s.edge(points[i],points[i+1],L=>{
   box(0,2.312,0,L+.171,2.366,.561,field);
   box(0,3.451,0,L+.217,.171,.624,ashlar);
  });
 }
 // ASCSA, Corinth III.1, Levha V. Sahanlık güneyde, su haznesi kuzeyde.
 function peirene(){
  const W=2.6,step=.306,drop=.207,rear=-5.555,top=5.528;
  const last=top-25*step,screen=top-17.5*step;
  box(0,.162,-2.547,W+.245,.324,6.027,basin);
  box(0,2.172,rear,3.451,4.371,.632,ashlar);
  vault(0,3.33,-3.202,2.449,4.374,1.099,ashlar,12);
  arch(0,3.315,-1.001,2.314,1.041,.267,.332,lightStone,false,false,12);
  for(let q of [-1,1]){
   const x=q*1.581;
   box(x,1.687,-2.788,.793,3.379,5.634,field);
   for(let j=0;j<12;j++){
    const z=(j+.5)*.518,H=3.535+j*.246;
    if(q===1||j<10){
     box(x,H/2,z,.611,H,.529,field);
     box(x,H,z,.698,.171,.517,ashlar);
    }
   }
   for(let j=0;j<15;j++){
    const z=-5.178+j*.788;
    if(q<0&&z>4.854)continue;
    boulder(x+.445*q,z,0,1.027,3.571+1.013*rnd()+Math.max(0,z*.429),.949,pick([rock,field]));
    boulder(x+1.121*q,z+.284,0,.801,1.42+.442*rnd()+Math.max(0,z*.419),.855,pick([rock,ashlar]));
   }
  }
  for(let j=0;j<6;j++)boulder((j-2.5)*.845,rear,0,.827,4.55+.605*rnd(),.829,pick([rock,ashlar]));
  for(let i=0;i<25;i++){
   const y=.318+(25-i)*drop,z=top-(i+.5)*step,w=z>screen?W:2.291;
   box(0,y/2,z,w+.016,y,step+.007,i%2?ashlar:limestone);
   box(0,y,z,w+.035,.071,step-.019,i%2?field:pale);
  }
  const H=.318+drop*25;
  box(-1.235,H/2,top+.403,5.041,H,.819,limestone);
  for(let j=0;j<4;j++)box(-2.701-j*.273,H+.097*j,top+.394,.291,.189*(j+1),.811,field);
  // 18. basamak üzerindeki iki anta ve ortadaki taşıyıcı.
  for(let j=-1;j<=1;j++){
   const x=1.159*j;
   box(x,2.771,screen,.219,1.962,.244,pale);
   box(x,1.868,screen,.319,.198,.329,ashlar);
   box(x,3.689,screen,.328,.166,.328,lightStone);
  }
  box(0,3.836,screen,2.771,.242,.433,ashlar);
  face([-1.344,3.952,screen+.189],[1.344,3.952,screen+.189],[0,4.511,screen+.189],null,field);
  for(let q of [-1,1])beam([q*1.417,3.952,screen],[0,4.521,screen],.151,pale,.434);
  for(let i=0;i<17;i++)box((rnd()-.5)*1.911,.329,last-rnd()*2.883,.194+.305*rnd(),.008,.043,0x809579,.095);
 }
 return {
  'smyrna-hisar':hisar,'smyrna-cistern':cistern,'smyrna-yard':yard,
  'acrocorinth-gate':gate,'acrocorinth-tower':tower,'acrocorinth-peirene':peirene
 };
}
