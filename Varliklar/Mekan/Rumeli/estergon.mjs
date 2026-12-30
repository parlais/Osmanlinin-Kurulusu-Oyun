// R02 son dört göz. Estergon 1543 ve teslimin hemen sonrası.
import {stone,brick,baseStone,lightStone,boards,oak,timber,tile,black,iron,brass,slate,plaster} from '../geometri.mjs';
const {PI:pi,sin,cos,hypot,ceil}=Math,tau=pi*2;
export function estergon(k,p,h,e,s,u,r){
 const {at,box,beam,face,panel,cyl,rod,sphere,ring,rnd,pick}=k;
 const {roof,door,arch,lean}=p;
 const {archWindow,panes,both,steps}=h;
 const {edge,gable,pale,honey,arcade,apse,portal,pointed,facetRoof,rose,oval}=s;
 const {hill,boulder,patches,local,fort,granit,water}=u;
 const {ashlar,rust,lead,banded}=r;
 const marble={...stone,tint:0xffe4c9,base:0xd8ba9a,size:2.408};
 const coral={...stone,tint:0xc5937f,base:0xa4624d,size:1.773};
 const metal=0x76806c;
 function bifora(x,y,z,w,H,ornate=false){
  const gap=w*.473;
  for(let t of [-1,1])archWindow(x+t*gap*.5,y,z,w*.404,H,pale,false,false);
  cyl(x,y+H*.411,z+.05,.059,H*.822,lightStone,7);
  for(let y1 of [y+.077,y+H*.794])box(x,y1,z+.043,.185,.147,.198,pale);
  box(x,y-.021,z+.067,w+.256,.137,.216,pale);
  if(ornate){
   for(let t of [-1,1])box(x+t*w*.523,y+H*.409,z+.078,.114,H*.841,.141,pale);
   arch(x,y+H*.782,z+.073,w*.97,w*.598,.123,.146,marble,false,true,9);
   oval(x,y+H+.118,z+.096,.103,.117,.043,pale,7);
  }
 }
 function cornice(x,z,w,d,H,n,a=.353){
  box(x,H-.467,z,w+.152,.172,d+.152,baseStone);
  box(x,H+.013,z,w+a+.122,.147,d+a+.122,pale);
  both(x,z,w,d,L=>{
   for(let i=0;i<n;i++)beam([L*((i+.5)/n-.5),H-.441,.012],[L*((i+.5)/n-.5),H-.028,a*.5],.154,local,.242);
  });
 }
 function stronghold(x,z,w,d,H,mat){
  box(x,H*.5,z,w,H,d,mat);
  box(x,.174,z,w+.126,.351,d+.126,baseStone);
  cornice(x,z,w,d,H-.942,5);
  box(x,H-.453,z,w+.449,.991,d+.446,mat);
  both(x,z,w,d,(L,t,side)=>{
   archWindow(0,H*.531,.025,.249,.789,baseStone);
   archWindow(0,H*.318,.023,.171,.427,baseStone);
   patches(0,.556,.016,L,H*.651,31,[local,ashlar,fort]);
   for(let j=-1;j<=1;j++)box(j*L*.314,H-.36,.237,.224,.439,.039,black);
  });
  roof(x,H+.054,z,w+.821,d+.784,1.714,0,rust);
 }
 function palace(){
  const F=2.546;
  hill([[-5.797,2.489],[-4.412,4.217],[-2.899,4.664],[-.913,3.229],[5.937,3.743],[6.469,1.576],[5.792,-3.312],[1.233,-4.22],[-4.745,-3.726],[-6.194,-2.459]],F,1.894);
  at(0,F,0,0,()=>{
   stronghold(-4.133,-1.143,3.521,3.849,8.641,marble);
   // Laik saray salonunun altı kalın kâgir temel. Öndeki açık
   // galeri ile kat pencereleri aynı düşey eksenlere oturur.
   const x=1.749,z=-.823,W=8.394,D=5.036,H=6.431,L=z+D*.5;
   box(x,H*.5,z,W,H,D,ashlar);
   banded(x,z,W,D,[.52,2.391,4.061,6.279],pale,.12);
   both(x,z,W,D,(span,t,side)=>{
    for(let j=-1;j<=1;j++){
     const a=j*span*.316;
     if(side)bifora(a,4.621,.018,.929,1.074);
     else bifora(a,4.603,.021,1.231,1.011,true);
     archWindow(a,2.079,.017,.478,1.099,baseStone);
    }
    patches(0,.291,.023,span,1.603,33,[ashlar,fort,local]);
   });
   roof(x,H,z,W+.542,D+.668,2.067,.462,rust);
   for(let t of [-1,1]){
    box(x+t*2.469,H+1.699,z-.386,.491,1.907,.424,fort);
    box(x+t*2.469,H+2.587,z-.386,.536,.194,.553,baseStone);
   }
   box(x,.932,L+.621,W,1.887,1.586,fort);
   box(x,1.927,L+.642,W+.192,.158,1.647,pale);
   const f=L+1.366;
   arcade(x,1.973,f,W-.148,1.899,6,false,marble);
   lean(x,3.902,L+.827,W+.448,1.999,.598,rust);
   for(let j=0;j<6;j++){
    const a=x+(j-2.5)*(W-.148)/6;
    box(a,2.177,f+.027,1.296,.423,.132,marble);
    box(a,2.177,f+.104,1.093,.328,.042,honey);
    oval(a,2.184,f+.139,.313,.112,.039,pale,8);
    box(a,2.412,f+.034,1.407,.073,.179,pale);
    for(let t of [-1,1])box(a+t*.396,2.179,f+.139,.061,.198,.044,pale);
   }
   // Saray şapeli ve yuvarlak apsis. Rozet yarım koninin üzerinde kalır.
   at(-4.024,0,1.61,.186,()=>{
    box(0,2.788,0,3.199,5.541,2.264,marble);
    gable(0,5.57,0,3.233,2.342,1.391,marble,rust,.108);
    at(0,0,1.114,pi,()=>apse(0,.011,1.248,3.219,.811,7,marble,rust,false));
    rose(0,4.884,1.176,.558,8);
    for(let t of [-1,1])at(t*1.599,0,0,t*pi*.5,()=>panes(0,1.464,.031,2,1.033,.498,2.321,baseStone,true,true));
    e.crosses(0,6.912,1.147,.566);
   });
  });
 }
 function bakocz(x,z){
  at(x,0,z,0,()=>{
   const W=3.317,H=3.766;
   box(0,H*.5,0,W,H,W,marble);
   banded(0,0,W,W,[.231,.597,2.478,3.49],coral,.123);
   box(0,H-.079,0,W+.274,.237,W+.279,pale);
   both(0,0,W,W,(L,t,side)=>{
    if(side&&t<0)return;
    for(let x of [-1.406,1.406]){
     box(x,H*.481,.039,.197,H*.966,.154,pale);
     for(let y of [.337,3.386])box(x,y,.057,.369,.181,.244,marble);
    }
    if(!side&&t>0)door(0,.368,.022,.797,1.521,false,true);
    else archWindow(0,.733,.046,.706,1.209,coral,true,true);
    box(0,2.148,.086,1.276,.159,.195,pale);
    for(let t of [-1,1])box(t*.559,1.38,.083,.11,1.521,.184,pale);
    rod([0,2.936,.012],[0,2.936,.133],.346,black,14);
    ring(0,2.936,.147,.357,.071,pale,14,4,'xy');
    ring(0,2.936,.155,.252,.031,coral,14,4,'xy');
   });
   cyl(0,H+.366,0,1.531,.784,marble,8);
   cyl(0,H+.731,0,1.581,.089,coral,8);
   const q=(i,j,r=0)=>{
    const a=tau*i/16,v=pi*j/10;
    return [(1.536+r)*cos(v)*sin(a),H+.824+1.404*sin(v),(1.536+r)*cos(v)*cos(a)];
   };
   for(let i=0;i<16;i++)for(let j=0;j<5;j++){
    face(q(i,j),q(i+1,j),q(i+1,j+1),j===4?null:q(i,j+1),i%2?metal:0x6e7968);
    face(q(i-.046,j,.026),q(i+.046,j,.026),q(i+.046,j+1,.026),j===4?null:q(i-.046,j+1,.026),0xafa887);
   }
   e.crosses(0,H+2.218,0,.623);
  });
 }
 function cathedral(){
  const L=4.731,Z=.347,H=8.431,D=13.268,W=9.188,F=Z+D*.5;
  box(0,.226,Z,W+.128,.452,D+.076,baseStone);
  box(0,2.144,Z,W,4.289,D,ashlar);
  box(0,6.298,Z,L,4.306,D,marble);
  gable(0,H,Z,L,D,2.207,ashlar,rust,.245);
  for(let t of [-1,1]){
   at(t*3.424,0,Z,t*pi*.5,()=>{
    lean(0,4.251,.027,D+.202,2.661,1.524,rust);
    for(let j=-2;j<=2;j++){
     const a=j*2.434;
     pointed(a,6.116,-1.032,.818,1.851,true);
     pointed(a,1.316,1.179,.719,2.078,false);
    }
    for(let j=-2;j<=3;j++){
     const x=(j-.5)*2.479;
     box(x,1.956,1.253,.37,3.86,.497,ashlar);
     box(x,5.816,-1.037,.337,2.626,.371,marble);
     beam([x,3.471,1.394],[x,6.412,-1.058],.341,marble,.45);
     beam([x,3.843,1.374],[x,6.686,-.983],.452,pale,.119);
    }
   });
  }
  // Batı kapısı +Z. Taçkapıdaki açık ve kızıl taşlar mermer giriş
  // düzenini temsil eder. Kuleler karşı uçta, doğu korosundadır.
  at(0,0,F,0,()=>{
   portal(0,.157,.044,1.986,3.857,true);
   arch(0,2.723,.347,2.529,1.512,.118,.109,coral,false,true,12);
   steps(0,0,.358,2.411,.184,2,.22);
   for(let j of [-1,0,1])bifora(j*1.149,5.34,.031,.927,1.202);
   rose(0,7.593,.038,.424,8);
   for(let t of [-1,1]){
    pointed(t*3.476,1.671,.023,.674,1.695,true);
    box(t*2.111,4.178,.176,.357,8.344,.374,pale);
    box(t*2.111,3.88,.251,.463,.217,.449,baseStone);
   }
   e.crosses(0,H+2.202,.152,.714);
  });
  apse(0,-5.907,2.396,7.76,1.938,5,marble,rust,true);
  for(let t of [-1,1]){
   const x=t*3.687,z=-5.938,w=2.862,R=9.674;
   box(x,R/2,z,w,R,w,ashlar);
   banded(x,z,w,w,[.388,3.678,5.533,7.363,9.494],pale,.147);
   both(x,z,w,w,(L,a,side)=>{
    if(side&&a===-t)return;
    for(let y of [5.939,7.931])bifora(0,y,.02,1.339,1.097);
    archWindow(0,2.001,.021,.239,.814,baseStone);
   });
   roof(x,R,z,w+.311,w+.321,2.678,0,rust);
   cyl(x,R+2.734,z,.067,.351,brass,7,.027);
  }
  // Yaw −π/2 olduğunda +X güneyi gösterir.
  bakocz(5.996,3.674);
 }
 function millWheel(x,z,R){
  at(x,R+.143,z,0,()=>{
   const p=(i,r,x=0)=>[x,r*cos(tau*i/16),r*sin(tau*i/16)];
   for(let j=0;j<16;j++){
    for(let t of [-1,1]){
     const a=t*.341;
     beam(p(j,R-.16,a),p(j+1,R-.16,a),.135,boards,.191);
     if(j%2===0)beam([a,0,0],p(j,R-.138,a),.116,weathered());
     rod(p(j,R-.168,a),p(j,R-.168,a+t*.114),.036,0x6a503d,6);
    }
    beam(p(j,R-.058,-.489),p(j,R-.058,.489),.177,oak,.232);
   }
   function weathered(){return pick([oak,boards])}
   rod([-1.156,0,0],[1.339,0,0],.172,timber,9);
   for(let t of [-1,1]){
    rod([t*.213,0,0],[t*.48,0,0],.233,iron,9);
    rod([t*.49,0,0],[t*.543,0,0],.128,brass,8);
   }
  });
 }
 function waterTower(){
  water(-2.714,.227,2.664,8.979,5.866,92);
  box(0,.173,-2.412,14.291,.346,5.749,local);
  at(-2.644,.347,-2.801,0,()=>stronghold(0,0,5.169,4.884,8.673,ashlar));
  // Tuna Kapısı ve komşu sur. Geçit, önündeki döşemeli iskeleye açılır.
  const x=3.416,z=-2.148,H=4.207,W=7.537;
  e.gate(x,z,2.277,1.664,2.183,1.226,W,H,false,fort);
  arch(x,2.183,z+.926,2.274,1.227,.264,.188,pale,false,false,14);
  for(let i=-4;i<=4;i++){
   const a=x+i*.838;
   box(a,H+.257,z+.353,.533,.561,.541,ashlar);
   box(a,H+.566,z+.351,.584,.093,.599,pale);
  }
  for(let t of [-1,1]){
   box(x+t*1.254,1.085,z+.871,.229,2.177,.287,pale);
   patches(x+t*2.537,.072,z+.846,2.181,H-.17,31);
  }
  box(3.331,.193,1.393,4.317,.384,2.166,granit);
  for(let j=0;j<5;j++)box(3.383,.427,.497+j*.438,2.849,.103,.419,ashlar);
  // Değirmen, akış kanalı ve düşük kıyı burcu. Tuna geçidi ile
  // değirmenin besleme kanalı ayrı açıklıklar olarak okunur.
  box(-4.792,1.792,1.812,3.184,3.584,4.721,fort);
  box(-4.792,.326,1.812,3.382,.648,4.834,granit);
  gable(-4.792,3.593,1.812,3.193,4.721,1.032,ashlar,rust);
  panes(-4.792,1.766,4.188,3,.831,.268,.838,baseStone);
  at(-6.401,0,1.772,-pi/2,()=>{
   panes(0,1.811,.037,3,1.173,.317,.892,baseStone);
   door(0,.356,.042,.914,1.482,true);
  });
  box(-1.694,1.627,.287,2.836,3.254,1.639,ashlar);
  roof(-1.694,3.259,.287,3.162,1.958,.849,.461,rust);
  box(-.839,.794,2.754,.501,1.588,3.497,local);
  box(-.835,1.593,2.741,.634,.101,3.568,pale);
  box(-.462,.229,4.759,1.114,.458,1.049,granit);
  millWheel(-2.176,2.846,1.547);
  for(let j=0;j<17;j++){
   const a=-2.522+.876*rnd(),b=4.11+1.172*rnd(),c=.051+rnd()*.114;
   face([a-c,.259,b],[a,.261,b+c*.377],[a+c,.259,b],[a,.259,b-.043],0xb3d3ca);
  }
 }
 // Devşirme taşları yerleştirmek için yarıçapın yüksekliğe göre
 // değiştiği eğik düzlemi izleyen bir çerçeve.
 function spolia(x,y,z,w,H,slope,carved){
  function q(a,b,t){return [x+a,y+b,z+t-slope*b]}
  const a=q(-w*.483,0,.061),b=q(w*.483,0,.061),c=q(w*.483,H,.061),d=q(-w*.483,H,.061);
  panel(a,b,c,d,carved?marble:fort);
  for(let t of [-1,1]){
   beam(q(t*w*.447,0,.074),q(t*w*.447,H,.074),.082,local);
   if(carved){
    const C=H*.687;
    const path=[q(t*w*.258,.118,.094),q(t*w*.258,C,.094),q(t*w*.224,C+.137,.094),q(0,H-.113,.094)];
    for(let i=0;i<3;i++)beam(path[i],path[i+1],.066,pale);
   }
  }
  if(carved){
   beam(q(0,.146,.093),q(0,H*.629,.093),.067,pale);
   for(let t of [-1,1])beam(q(0,H*.629,.093),q(t*w*.217,H*.737,.093),.059,pale);
  }
  for(let h of [.053,H-.038])beam(q(-w*.507,h,.129),q(w*.507,h,.129),.118,ashlar,.154);
 }
 function buda(){
  const N=40,H=5.211,R=5.062,extra=.827,S=extra/H;
  // Alt ve üst kuşaklar hafifçe içeri çekilir. On mazgal açıklığı
  // kâgir iç yüzeyleri olan derin yuvalardır.
  const q=(i,y,dr=0)=>[(R+extra-y*S+dr)*sin(i*tau/N),y,(R+extra-y*S+dr)*cos(i*tau/N)];
  const A=3.491,B=4.319;
  // Dış döşemeyle çekirdeğin kapağı aynı düzleme gelmemeli.
  cyl(0,(H-.093)/2,0,R-1.132,H-.093,granit,40);
  const paving=([x,_,z])=>[.5+.49*x/R,.5-.49*z/R];
  for(let j=0;j<N;j++){
   const span=(lo,hi,mat,r=0)=>panel(q(j,lo,r),q(j+1,lo,r),q(j+1,hi,r),q(j,hi,r),mat);
   span(0,.486,baseStone,.032);
   span(.479,A,j%3?ashlar:local);
   span(B,H,fort);
   if(j%4!==0)span(A,B,ashlar);
   else{
    const p=(i,y,t)=>q(j+i,y,t);
    for(let i of [0,1])panel(p(i,A,0),p(i,A,-1.14),p(i,B,-1.14),p(i,B,0),baseStone);
    for(let y of [A,B])panel(p(0,y,0),p(1,y,0),p(1,y,-1.141),p(0,y,-1.141),local);
    panel(p(0,A,-.923),p(1,A,-.923),p(1,B,-.923),p(0,B,-.923),0x392e29);
    for(let n=0;n<9;n++){
     const point=(i,t)=>p(-.16+1.32*i/9,B+.103*sin(pi*i/9)+t,.051);
     face(point(n,0),point(n+1,0),point(n+1,.177),point(n,.177),n%2?brick:0xb66545);
    }
   }
   span(H-.319,H-.199,local,.029);
   const a=q(j,H),b=q(j+1,H);
   face(a,b,[0,H,0],null,fort,[paving(a),paving(b),[.5,.5]]);
   edge([a[0],a[2]],[b[0],b[2]],L=>{
    if(j%5!==3){
     box(0,H+.202,-.105,L,.437,.446,ashlar);
     box(0,H+.463,-.102,L,.096,.458,pale);
    }
    const y=1.091+.407*rnd(),z=S*(H-y)-.019;
    if([0,3,6,11,16,20,25,33,37].includes(j))spolia(0,y,z,.789,1.354,S,true);
    else if(j%2===0)spolia(0,y+.431,z-S*.431,.822,.329,S,false);
   });
  }
  // Sahanlığa açılan ahşap kapak ve ferforje menteşeler.
  at(1.663,H,-1.684,.311,()=>{
   box(0,.028,0,1.212,.103,1.518,baseStone);
   box(0,.084,0,1.014,.06,1.314,timber);
   for(let i=-2;i<=2;i++)box(i*.192,.109,0,.18,.044,1.245,boards);
   for(let t of [-1,1]){
    box(-.121,.141,t*.406,.806,.049,.092,iron);
    cyl(.207,.17,t*.406,.028,.039,brass,6);
   }
   ring(.296,.152,0,.085,.017,iron,9,4);
  });
  at(-1.774,H,-1.124,0,()=>{
   const r=1.247;
   cyl(0,1.218,0,r,2.449,ashlar,14);
   cyl(0,2.319,0,r+.137,.217,pale,14);
   for(let i=0;i<7;i++)at(0,0,0,(i+.25)*tau/7,()=>{
    if(!i)archWindow(0,.031,r-.017,.521,1.297,baseStone,true);
    else archWindow(0,.737,r-.021,.238,.689,baseStone,true);
    box(0,2.14,r,.134,.245,.162,local);
   });
   facetRoof(0,2.448,0,r+.286,.927,14,rust);
   cyl(0,3.498,0,.064,.448,brass,7,.019);
  });
  u.wall([3.097,-3.413],[7.929,-3.994],4.042,1.103,false,fort);
 }
 return {'esztergom-palace':palace,'esztergom-adalbert':cathedral,'esztergom-water':waterTower,'esztergom-buda':buda};
}
