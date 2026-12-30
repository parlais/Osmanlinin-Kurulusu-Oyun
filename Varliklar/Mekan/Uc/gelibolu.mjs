// U02 · Yalakdere sırtı, Boğaz kıyısı ve erken Gelibolu deniz üssü.
// Modellerde +Z iç kalenin girişi, liman ağzı ve çekeklerin deniz tarafıdır.
import {stone,lightStone,baseStone,brick,boards,oak,timber,slate,iron,black,brass} from '../geometri.mjs';
const {PI:pi,cos,sin,hypot,sqrt,pow,ceil}=Math,tau=pi*2;
export function coast(k,p,h,e,s,u){
 const {box,at,panel,face,beam,rod,cyl,ring,sphere,rnd,pick}=k;
 const {roof,door,arch,spandrel,barrel,crate}=p;
 const {archWindow,both,steps,panes,finial,belt}=h;
 const {honey,pale,edge,gable,facetRoof}=s;
 const {local,fort,granit,shell,clay,ochre,boulder,hill,footing,walk,patches,turret,wall,minaret,water}=u;
 function house(x,z,w,d,H,theta=0,hip=false){
  at(x,0,z,theta,()=>{
   box(0,H/2,0,w,H,d,fort);
   box(0,.157,0,w+.053,.313,d+.063,baseStone);
   if(hip)roof(0,H,0,w+.284,d+.263,.425*w,.091,ochre);
   else gable(0,H,0,w,d,.713,fort,ochre,.116);
   archWindow(-.131*w,.089,d*.5+.019,.526,Math.min(H*.811,1.264),clay,true);
   for(let t of [-1,1])at(t*w/2,0,0,t*pi/2,()=>panes(0,H*.467,.022,2,d*.386,.218,.407,baseStone,false,false));
   archWindow(.281*w,H*.443,d*.5+.019,.216,.391,brick);
   if(H>1.989)box(-.258*w,H+.316,-d*.218,.282,1.253,.299,baseStone);
  });
 }
 function roundBastion(x,z,H,r,F){
  cyl(x,F*.5,z,r+.296,F,granit,14,r+.111);
  at(x,F,z,0,()=>{
   cyl(0,H/2,0,r,H,local,14);
   for(let y of [.333,H*.572,H-.269])cyl(0,y,0,r+.039,.112,y===.333?baseStone:clay,14);
   cyl(0,H-.056,0,r+.118,.229,fort,14);
   for(let j=0;j<7;j++)at(0,0,0,tau*(j+.25)/7,()=>{
    box(0,H+.227,r-.108,.347,.412,.338,local);
    if(j%2)box(0,H*.709,r,.106,.371,.049,black);
   });
  });
 }
 function cobankale(){
  const F=3.487;
  const plan=[[-6.537,1.337],[-4.431,3.347],[-1.819,4.191],[1.697,4.069],[4.447,3.324],[6.527,1.554],[6.738,-.866],[5.234,-2.923],[2.014,-4.073],[-1.414,-4.411],[-4.753,-3.429],[-6.379,-1.521]];
  hill(plan.map(([a,b])=>[a*1.092,b*1.117]),F,2.044);
  walk([-.764,4.164],[.658,4.109],F);
  for(let i of [0,2,4,6,8,10])roundBastion(...plan[i],2.713+cos(i*1.62)*.29,.788+sin(i)*.119,F);
  for(let j of [1,5,9]){
   const [x,z]=plan[j],w=1.323;
   footing(x,z,F,w,w);
   at(0,F,0,0,()=>turret(x,z,w,w,2.512,2,fort));
  }
  at(0,F,0,0,()=>{
   for(let j=0;j<plan.length;j++){
    const a=plan[j],b=plan[(j+1)%plan.length];
    if(j!==2)wall(a,b,2.063+.147*cos(j*2.376),.478,true);
    else edge(a,b,L=>{
     e.gate(0,0,1.164,.574,.902,.681,L,2.078,false,local);
     for(let a of [-1,0,1])box(a*.76,2.256,0,.42,.362,.471,fort);
    });
   }
   // Ortadaki sarnıcın üç beşik tonozu açık kesit halinde görülür.
   at(-1.425,0,1.253,-.196,()=>{
    box(0,.063,0,3.169,.126,1.521,granit);
    for(let i=-1;i<=1;i++){
     const x=i*1.013;
     for(let t of [-1,1])box(x+.47*t,.398,0,.125,.612,1.513,local);
     arch(x,.68,0,.831,.493,.11,1.492,baseStone,false,false,9);
     arch(x,.68,.762,.826,.493,.109,.079,pale,false,false,9);
    }
   });
   // Kilisenin merkez göbeğini çevreleyen dört dar çatı kolu.
   at(2.041,0,-1.967,-.133,()=>{
    box(0,1.062,0,1.443,2.122,2.845,fort);
    box(0,.986,0,2.912,1.967,1.323,fort);
    gable(0,2.122,0,1.443,2.863,.681,fort,ochre,.082);
    at(0,0,0,pi/2,()=>gable(0,1.967,0,1.323,2.912,.583,fort,ochre,.082));
    h.drum(0,2.34,0,.862,1.105,8,local,brick);
    facetRoof(0,3.42,0,1.033,.614,8,ochre);
    e.crosses(0,4.017,0,.613);
    archWindow(0,.138,1.438,.541,1.421,brick,true,true);
    for(let t of [-1,1])at(t*1.451,0,0,t*pi/2,()=>archWindow(0,.764,.023,.439,.829,brick));
   });
   const set=[[-4.096,-.184,1.819,1.494,1.544,.996,true],[-2.201,-2.275,2.448,1.626,1.543,-.142,true],[3.069,1.635,1.791,1.344,1.523,-1.607],[4.594,-.483,1.64,1.329,1.764,-1.673,true]];
   for(let dims of set)house(...dims);
   for(let i=0;i<8;i++)box(.116+i*.084,.035,3.417-i*.437,.836,.074,.398,baseStone,-.146);
  });
 }
 // Sol yüz, sağ parça ve enkaz birbirlerinden bağımsız taş kabuklardır.
 // Çatlak boyunca dışarı bakan yüz de kapalıdır, arkaya dönünce kesit sürer.
 function breach(){
  const west=[[.414,0],[.099,.544],[.371,.828],[-.168,1.294],[-.012,1.787],[-.714,2.114],[-.646,2.515],[-.953,2.796],[-.622,3.132],[-1.024,3.761],[-.944,4.162],[-.367,4.967],[-.571,5.337],[-.173,5.746],[-.491,6.174],[-.234,6.523],[-.372,6.854],[.113,7.108],[.034,7.424],[.371,7.481],[.291,8.061]];
  const east=[[.909,0],[1.212,.505],[1.642,.676],[1.706,1.222],[2.168,1.381],[2.391,2.151],[2.858,2.466],[2.966,2.926],[3.496,3.114],[3.233,3.432],[3.827,3.837],[3.731,4.215],[4.119,4.408],[4.058,4.785],[4.539,4.858],[4.67,5.379]];
  function broken(points,bound,z,d){
   for(let j=1;j<points.length;j++){
    const [x,y]=points[j-1],[a,b]=points[j],f=z+d/2,r=z-d/2;
    for(let t of [r,f])panel([bound,y,t],[x,y,t],[a,b,t],[bound,b,t],fort);
    panel([x,y,r],[x,y,f],[a,b,f],[a,b,r],local);
    if(j%3===1)boulder((x+a)*.5,z+rnd()*d*.813-d*.402,y,.528,.583,b-y+.079,baseStone,-.157,5);
    if(j%5===1){
     const w=Math.abs(bound-(x+a)*.5),h=Math.min(.144,b-y);
     box(bound+Math.sign(a-bound)*w*.5,(b+y)*.5,z,w,h,d+.061,brick);
    }
   }
   const [x,H]=points.at(-1);
   panel([bound,H,z-d/2],[bound,H,z+d/2],[x,H,z+d/2],[x,H,z-d/2],local);
   panel([bound,0,z-d/2],[bound,0,z+d/2],[bound,H,z+d/2],[bound,H,z-d/2],local);
   for(let i=0,n=ceil(Math.abs(x-bound)/1.091);i<n;i++){
    const xx=bound+(x-bound)*(i+.5)/n;
    box(xx,H+.371,z+d/2-.381,.641,.764,.772,local);
    box(xx,H+.764,z+d/2-.378,.704,.109,.839,shell);
    if(bound<0)beam([xx,H-.876,z+d/2-.084],[xx,H-.213,z+d/2+.263],.289,baseStone,.324);
   }
  }
  broken(west,-6.89,-.869,4.256);
  broken(east,7.198,-1.784,1.496);
  box(-3.377,7.912,-.872,7.346,.341,4.828,local);
  for(let i=0;i<4;i++)box(-6.513,8.417,.073-i*.968,.762,.793,.534,fort);
  for(let t of [-1,1])at(-3.636,0,-.869+t*2.128,t>0?0:pi,()=>{
   for(let [a,y] of [[-.976,4.667],[1.023,4.667],[0,1.748]]){
    archWindow(a,y,.011,.421,1.357,baseStone,true);
    arch(a,y+1.197,.078,.752,.531,.217,.169,brick,true,false,9);
   }
   patches(0,.124,.012,5.614,6.978,52);
  });
  at(-6.89,0,-.869,-pi/2,()=>{
   for(let y of [1.583,4.405])panes(0,y,.022,2,1.866,.402,1.194,brick,true,false);
  });
  // Eğimli payandaları enine üç kuşak ve halat sarımları tutar.
  at(2.057,0,.216,.094,()=>{
   for(let x of [-1.028,1.028]){
    const lo=[x,.121,4.007],hi=[x,4.377,-.756];
    for(let z of [-.736,.184])beam([x,.061,z],[x,4.517,z-.088],.212,timber);
    beam(lo,hi,.251,boards);
    beam([x,.117,-.679],[x,2.568,1.436],.181,oak);
    beam([x,.113,4.184],[x,.113,-1.348],.241,oak);
   }
   for(let j=0;j<3;j++){
    const y=1.109+j*1.462,z=4.007-(y-.121)*4.763/4.256;
    box(0,y,z+.161,2.647,.151,.151,oak);
    for(let x of [-1.028,1.028])for(let k=-1;k<=1;k++){
     const a=x+.066*k;
     rod([a,y-.151,z+.233],[a,y+.184,z+.219],.032,0xb69a61,5);
    }
   }
   box(0,4.49,-.24,2.916,.263,1.541,boards);
   for(let t of [-1,1])beam([-t,4.283,.186],[t,.246,.559],.133,oak);
  });
  for(let j=0;j<149;j++){
   const x=rnd()*10.293-5.563,z=rnd()*8.546-4.307;
   const amp=1/(1+.154*(x*x+z*z));
   if(x<-.617&&Math.abs(z+.869)<2.164)continue;
   const d=.239+(.419+rnd())*amp;
   boulder(x,z,0,d,d*(.643+rnd()*.67),.09+d*(.463+rnd()*.428),pick([local,honey,granit,baseStone]),.174*rnd()-.096,5);
   if(d>.664)boulder(x-.116,z-.133,d*.424,d*.744,d*.857,d*.787,local,.123,5);
  }
  for(let j=0;j<23;j++){
   const x=1.256+.2*j,z=-1.701-.381*cos(j);
   boulder(x,z,0,1.016,1.448,1.131+j*.119,local,.418*rnd()-.214,6);
  }
  // Moloz içinde büyük kesme taşlar ve askıya alınmış kırık bir duvar ucu.
  for(let j=0;j<32;j++){
   const x=.342+cos(j*2.418)*(.131+j*.141),z=2.577+.991*sin(j);
   const size=1.704-.035*j;
   boulder(x,z,0,size,size*.886,size*(.491+.576*rnd()),pick([fort,honey,granit]),-.238+.361*rnd(),6);
  }
  for(let j=0;j<3;j++){
   const a=2.129+.314*j;
   box(a,4.737+.366*j,-.376,2.396-.614*j,.368,1.547,local,-.124);
   boulder(a-.993,-.149,4.496+.371*j,.833,.511,.546,fort,.268,6);
  }
 }
 function castle(){
  const F=2.565;
  const plan=[[-3.887,4.112],[3.887,4.112],[5.822,.337],[4.016,-4.384],[-3.821,-4.495],[-5.949,-.038]];
  hill(plan.map(([a,b])=>[a*1.117,b*1.117]),F,1.568);
  walk([-1.417,4.124],[1.417,4.124],F);
  for(let [x,z] of plan)footing(x,z,F,1.758,1.658);
  at(0,F,0,0,()=>{
   for(let i=0;i<6;i++){
    const a=plan[i],b=plan[(i+1)%6];
    if(i)wall(a,b,3.733+sin(i)*.146,.717,true,fort);
    turret(...a,1.758,1.658,4.617+sin(i*1.175)*.34,3,fort);
   }
   e.gate(0,4.124,2.262,1.627,1.871,1.202,4.313,4.207,false,fort);
   for(let t of [-1,1]){
    wall([t*1.774,4.117],[t*3.854,4.117],3.737,.717,true,fort);
    for(let i=0;i<5;i++)box(t*1.046,1.071,4.673-i*.181,.148,2.129,.182,boards);
    for(let y of [.362,1.472])box(t*1.046,y,4.301,.202,.116,.919,iron);
   }
   arch(0,1.868,5.069,2.38,1.254,.174,.18,pale,true,false,13);
   for(let j=-2;j<=2;j++)box(j*.861,4.459,4.565,.457,.547,.628,local);
   // İç avlunun ortasında ana burç. Duvar başında kör kemerli silme.
   at(-.437,0,-1.926,0,()=>{
    const w=3.966,d=3.549,H=6.991;
    box(0,H*.5,0,w,H,d,fort);
    belt(0,0,w,d,[.282,4.951,5.136,6.791],brick,.114);
    both(0,0,w,d,(L,t,side)=>{
     if(t>0&&!side)archWindow(0,.086,.016,1.042,1.929,brick,true);
     archWindow(0,3.341,.025,.307,.884,baseStone,true);
     for(let j=-2;j<=2;j++){
      const a=j*L*.183;
      box(a,6.291,.037,.214,.762,.153,baseStone);
      if(j<2)arch(a+L*.0915,5.994,.069,L*.174,.268,.128,.166,local,false,false,6);
     }
    });
    roof(0,H+.013,0,w+.529,d+.476,2.024,0,ochre);
    finial(0,H+2.027,0,.734);
   });
   house(-3.435,.441,1.778,2.948,2.373,.207,true);
   house(2.918,-1.951,1.932,2.462,2.683,-.186,true);
   house(2.613,1.33,1.803,2.877,1.937,-.162);
   for(let i=0;i<9;i++)box(-.271+i*.03,.039,.014+.479*i,1.579,.071,.461,baseStone);
  });
 }
 // Kendi ağırlığıyla sarkan zincir. Ardışık halkaları aynı teğet
 // çevresinde 90° çevirerek her halkanın içinden diğerini geçiririz.
 function chain(y,z,span,sag,n){
  const curvature=span*span/(2*sag);
  const limit=Math.sinh(span/curvature),drop=curvature*(Math.cosh(span/curvature)-1);
  for(let j=0;j<n;j++){
   const slope=limit*((2*j+1)/n-1);
   const x=curvature*Math.asinh(slope),v=1/hypot(1,slope),w=v*slope;
   const height=y-drop+curvature*(1/v-1);
   const a=.338+(j%2)*pi*.5,fy=cos(a),fz=sin(a),rx=.217,ry=.109,r=.038;
   const point=(i,k)=>{
    const t=tau*i/10,phi=tau*k/4;
    const m=(rx+r*cos(phi))*cos(t),b=(ry+r*cos(phi))*sin(t);
    const l=b*fy-r*sin(phi)*fz,h=b*fz+r*sin(phi)*fy;
    return [x+m*v-l*w,height+m*w+l*v,z+h];
   };
   for(let i=0;i<10;i++)for(let k=0;k<4;k++){
    face(point(i,k),point(i+1,k),point(i+1,k+1),point(i,k+1),j%3?0x3d3531:0x544941);
   }
  }
 }
 function port(){
  const X=6.118,w=3.199,d=3.427,H=7.462,z=.188,Y=1.084;
  water(0,.211,0,17.983,10.892,208);
  const levels=[2.692,4.093,5.494];
  for(let t of [-1,1]){
   const x=t*X;
   box(t*6.518,.396,.51,4.842,.79,6.033,granit);
   box(t*6.518,.912,.51,4.661,.323,5.921,honey);
   for(let j=0;j<5;j++)box(t*6.518+(j-2)*.932,.872,3.557,.909,.441,.453,local);
   for(let j=0;j<7;j++)box(t*4.246,.861,.527+.851*(j-3),.421,.465,.821,local);
   for(let j=-2;j<3;j++)box(t*6.518+.886*j,.383,3.553,.895,.334,.265,0x767244);
   at(x,Y,z,0,()=>{
    box(0,H*.5,0,w,H,d,fort);
    box(0,.191,0,w+.151,.382,d+.119,baseStone);
    belt(0,0,w,d,[1.273,3.727,3.912,5.894],brick,.127);
    box(0,H-.112,0,w+.217,.222,d+.244,shell);
    both(0,0,w,d,(L,side,short)=>{
     if(short&&side===-t){
      for(let y of levels){
       box(0,y-Y,.017,.476,.484,.128,iron);
       ring(0,y-Y,.091,.234,.055,0x736351,9,4,'xy');
       box(0,y-Y,.117,.169,.514,.183,black);
      }
     }else{
      if(!short&&side<0)door(0,.091,.016,.914,1.797,true);
      else archWindow(0,.417,.024,.196,.596,clay);
      archWindow(0,2.402,.019,.243,.801,baseStone,true);
      archWindow(0,4.471,.017,.217,.739,baseStone);
     }
     if(short)panes(0,6.277,.031,2,1.146,.341,.778,baseStone,true,false);
     else archWindow(0,6.246,.019,.517,.897,clay,true);
     patches(0,.179,.013,L,H-.34,22);
    });
    roof(0,H+.023,0,w+.548,d+.331,1.762,0,ochre);
    finial(0,H+1.77,0,.773);
   });
   // Kuzeye arka iskele, yükler ve irgat yerleşir. Liman ağzı açık.
   at(t*5.551,0,-3.773,0,()=>{
    for(let a of [-1,1]){
     box(a*1.078,.897,0,.161,.181,2.812,timber);
     for(let b of [-1,1])cyl(a*1.388,.808,b*1.192,.114,1.616,oak,7);
    }
    for(let j=0;j<9;j++)box(0,1.016,(j-4)*.309,2.893,.124,.297,boards);
    if(t===1)crate(.576,1.072,-.126,.842);
    else {
     barrel(-.654,1.078,-.323,.814);
     barrel(.158,1.078,-.731,.696);
    }
   });
   ring(t*5.501,1.631,1.964,.227,.047,iron,9,4,'xy');
   box(t*5.501,1.671,1.93,.283,.291,.191,iron);
  }
  for(let j=0;j<3;j++)chain(levels[j],z,X-w*.5-.053,1.423-j*.094,29);
 }
 // Omurga kesitlerine postalar oturur. Üstte borda kaplamasının
 // iki sırası henüz bağlanmadığı için kaburgalar özellikle başta görünür.
 function hull(){
  const n=15;
  function frame(i,j,t){
   const f=i/n,m=2*f-1,z=-4.747+f*11.449;
   const r=.061+1.432*pow(Math.max(0,1-m*m),.703);
   const width=r*[0,.568,.887,1,.997][j];
   const height=[0,.331,.744,1.219,1.633][j];
   return [t*width,1.296-.047*z+.546*pow(m,4)+height,z+m*.113*j];
  }
  for(let i=0;i<=n;i++){
   if(i<n)beam(frame(i,0,1),frame(i+1,0,1),.191,timber,.194);
   for(let t of [-1,1]){
    for(let j=0;j<4;j++){
     const a=frame(i,j,t),b=frame(i,j+1,t);
     beam(a,b,.122,boards,.133);
     if(i<n&&(j<2||i<3||i>12)){
      const c=frame(i+1,j+1,t),d=frame(i+1,j,t);
      const outside=([x,y,z])=>[x+t*(.03+.034*j),y-.038,z];
      panel(outside(a),outside(b),outside(c),outside(d),j===1?oak:boards);
     }
    }
    if(i===n)continue;
    for(let j of [2,4])beam(frame(i,j,t),frame(i+1,j,t),.121,j===2?timber:boards);
   }
   if(i%2===0)beam(frame(i,3,-1),frame(i,3,1),.102,oak);
  }
  beam([0,1.421,6.617],[0,3.648,7.242],.198,boards,.177);
  beam([0,1.642,-4.714],[0,3.922,-5.331],.199,oak,.137);
 }
 function yard(){
  const span=5.421,D=9.923,F=2.888,Z=F-D*.5,H=5.467,Y=.685;
  water(0,.197,0,17.871,14.924,188);
  box(0,Y*.5,Z,16.964,Y,D,granit);
  for(let t of [-1,1]){
   // Bağlama iskelesi ve suya inen çekek kızakları.
   box(t*span,.311,F+1.476,1.821,.619,3.276,local);
   for(let j=0;j<7;j++)box(t*span,.632,F+.21+j*.441,1.795,.117,.43,fort);
   box(t*1.311,.189,F+1.874,.816,.376,4.237,granit);
   for(let j=0;j<8;j++)box(t*1.311,.467-.031*j,F+.21+j*.514,.787,.119,.493,local);
   beam([t*.767,.954,-5.346],[t*.767,.408,7.126],.238,oak,.189);
   for(let i=0;i<10;i++){
    const z=-4.702+i*1.184;
    beam([t*.798,.913-z*.043,z],[t*.341,1.389-z*.043,z],.144,boards);
   }
  }
  for(let i=0;i<11;i++){
   const z=-4.944+i*1.131;
   box(0,.922-z*.048,z,1.953,.178,.153,timber);
  }
  hull();
  for(let j=-1;j<=1;j++){
   const x=span*j,W=span-.719,A=3.313,rise=1.924;
   spandrel(x,A,F,W,rise,.862,fort);
   arch(x,A,F+.518,W,rise,.261,.202,shell,true,false,17);
   arch(x,A,F+.479,W+.511,rise+.247,.112,.173,baseStone,false,false,15);
   gable(x,H,Z,span-.382,D+.216,1.749,null,ochre,.192);
   for(let z of [F+.317,Z-1.531,Z-D*.477]){
    box(x,H-.057,z,span,.267,.227,oak);
    box(x,H+.756,z,.212,1.776,.202,boards);
    for(let t of [-1,1]){
     beam([x+t*.193,H+.062,z],[x+t*1.263,H+.768,z],.151,boards);
     beam([x,H+1.652,z],[x+t*2.584,H+.01,z],.214,timber);
    }
   }
   box(x,3.031,Z-D*.5,span,4.799,.366,local);
   face([x-span/2,H,Z-D*.5],[x+span/2,H,Z-D*.5],[x,H+1.732,Z-D*.5],null,boards);
   at(x,0,Z-D*.5-.212,pi,()=>{
    door(0,.684,.01,1.558,2.323,true,true);
    panes(0,3.387,.019,3,1.314,.539,1.114,brick,true,true);
   });
  }
  for(let j=-1.5;j<=1.5;j++){
   const x=span*j;
   box(x,H/2,F,.719,H,.862,fort);
   box(x,.569,F,.957,1.138,1.052,local);
   box(x,3.268,F,.879,.211,.987,shell);
   box(x,H-.116,Z,.289,.294,D,timber);
   if(Math.abs(j)<1){
    for(let i=0;i<4;i++){
     const z=-5.838+i*2.262;
     box(x,(H+Y)*.5,z,.246,H-Y,.247,timber);
     box(x,Y+.342,z,.419,.692,.427,local);
     for(let t of [-1,1])beam([x,H-1.329,z],[x,H-.231,z+t*1.057],.163,oak);
    }
   }else{
    box(x,H*.5,Z,.594,H,D,fort);
    at(x+Math.sign(j)*.304,0,Z,Math.sign(j)*pi/2,()=>{
     panes(0,3.341,.027,4,2.316,.882,1.499,brick,true,true);
     panes(0,1.123,.027,4,2.316,.533,1.216,baseStone,true,true);
     for(let j=0;j<2;j++)box(0,2.79+.187*j,.037,D,.098,.11,brick);
    });
   }
  }
  for(let j=0;j<8;j++){
   const x=-6.093+.447*(j%4),y=.872+Math.floor(j/4)*.357;
   rod([x,y,2.387-rnd()*.321],[x,y,-4.883+rnd()*.671],.171,boards,7);
  }
  for(let j=0;j<4;j++){
   const x=3.815+j*.24;
   box(x,.787,-.294,.195,.184,4.091+rnd(),boards);
  }
  barrel(6.731,.697,2.293,.768);
  barrel(6.602,.697,1.41,.897);
  crate(5.536,.694,.879,.857);
 }
 function mosque(){
  const x=-.585,z=-.467,w=10.422,d=8.678,F=z+d*.5,H=5.271;
  box(x,H*.5,z,w,H,d,fort);
  box(x,.176,z,w+.117,.352,d+.122,baseStone);
  belt(x,z,w,d,[.462,H-.573],honey,.139);
  box(x,H-.162,z,w+.136,.273,d+.147,pale);
  both(x,z,w,d,(L,t,side)=>{
   for(let j=-1;j<=1;j++){
    const a=j*(side?2.439:3.241);
    if(!side&&t===1){
     const W=j?1.126:1.473,top=j?2.664:3.158,base=.195,rise=.534*W;
     steps(a,0,.015,W+.49,base,2,.228);
     archWindow(a,base,.049,W,top-base,local,true);
     door(a,base+.005,.066,W-.062,top-base-rise+.084,true,true);
     arch(a,top-rise,.112,W,rise,.155,.176,shell,false,true,11);
     for(let k of [-1,1]){
      box(a+k*(W*.5+.156),(top-.057)*.5,.172,.184,top-.063,.309,lightStone);
      box(a+k*(W*.5+.156),.431,.193,.271,.436,.363,baseStone);
     }
     box(a,top+.102,.151,W+.626,.152,.424,pale);
     if(j)box(a,top+.242,.157,W+.688,.131,.471,clay);
     archWindow(a,top+.341,.022,.563,1.027,pale,true,true);
     arch(a,top+1.037,.072,1.123,.549,.166,.137,brick,true,false,11);
    }else{
     for(let y of [1.013,3.117]){
      archWindow(a,y,.018,.783,1.394,shell,true,true);
      arch(a,y+.947,.056,.977,.542,.139,.132,brick,true,false,12);
     }
    }
   }
   for(let j of [-1,1])box(L*j*.292,H*.49,.039,.177,H*.941,.147,local);
   patches(0,.671,.013,L,3.399,36);
  });
  // Geniş yatay örtü tek kırma çatıdır. Taş minare ön köşeye bitişir.
  roof(x,H,z,w+.912,d+.926,2.496,.086,ochre);
  minaret(x+w*.5+.507,F-.287,11.047,.486,fort);
 }
 return {cobankale,'gelibolu-breach':breach,'gelibolu-castle':castle,'saruca-port':port,'gelibolu-yard':yard,'gelibolu-mosque':mosque};
}
