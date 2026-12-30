// Tarihî siluetler ve ortak malzemeler. Bütün ölçüler küçültülmüş oyun ölçeğinde.
import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,scarlet,teal,rug,brick,slate,brass,iron,umber,black,cream} from '../geometri.mjs';
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
import {historicParts} from './parcalar.mjs';
export function sheet09(k,p){
 const {at,box,face,panel,beam,rod,cyl,sphere,ring,pick,rnd}=k;
 const {roof,lean,frame,window,door,arch,spandrel,column,arcade,dome,barrel,sack,pot,crate,table,chimney,fence}=p;
 const {pale,mortar,lead,trim,archWindow,drum,coneRoof,crenels,towerBox,wall,passage,canopy,buttress,
  minaret,finial,cypress,plants,steps,belt,panes,both,basin,gallery,portal,canopyRow}=historicParts(k,p);
 const marble={...stone,base:0xeadabd,tint:0xfffdfa,size:2.427};
 const rope=0xb1864f,bronze=0x786042;
 function golden(){
  // Mermer kapının büyük Roma açıklıkları duvarla örülmüş durumda.
  // Merkez açıklıkta küçük bir askerî geçiş kalır.
  for(let s of [-1,1]){
   const x=s*5.359;
   box(x,4.061,0,3.093,8.125,4.901,marble);
   box(x,.203,0,3.32,.407,5.089,baseStone);
   belt(x,0,3.093,4.901,[4.772,6.312],brick,.114);
   crenels(x,0,8.116,3.159,4.962,4,5,.636,false);
   both(x,0,3.093,4.901,(w,side,short)=>{
    if(short&&side!==s)return;
    panes(0,5.023,.034,short?3:2,.702,.393,1.073,brick,true);
    box(0,3.163,.023,.089,.716,.058,black);
    for(let j=0;j<6;j++){
     const u=w*(j-2.5)/6;
     beam([u,7.443,.038],[u,7.994,.201],.114,baseStone);
    }
   });
   const a=s*2.504;
   box(a,3.571,-.239,2.677,7.143,2.776,marble);
   box(a,1.429,1.163,2.089,2.858,.216,mortar);
   box(a,1.663,1.317,1.926,3.312,.08,mortar);
   for(let i=0;i<3;i++)box(a,3.252+i*.318,1.327,1.878-i*.446,.319,.079,i%2?baseStone:mortar);
   for(let i=0;i<4;i++)box(a,.49+i*.768,1.391,1.896,.12,.067,brick);
   for(let h of [-1,1])box(a+h*1.138,1.514,1.281,.312,3.022,.458,marble);
  }
  passage(0,-.233,1.447,2.778,1.792,.733,lightStone,false,mortar);
  for(let s of [-1,1])box(.982*s,1.362,-.231,.524,2.717,2.781,mortar);
  box(0,3.643,-.233,2.471,1.959,2.819,mortar);
  box(0,5.876,-.234,2.558,2.63,2.792,marble);
  for(let side of [-1,1])at(0,0,side>0?1.398:-1.709,side<0?pi:0,()=>{
   for(let j=-1;j<=1;j++){
    const x=j*2.494;
    arch(x,3.023,0,2.032,1.204,.237,.389,marble,false,false,14);
    archWindow(x,5.183,.016,.938,1.455,baseStone,true,true);
    arch(x,5.974,.088,1.393,.784,.106,.281,lightStone,false,false,10);
    for(let s of [-1,1])cyl(x+s*.834,5.908,.142,.087,1.722,lightStone,8);
   }
   for(let j=0;j<4;j++){
    const a=(j-1.5)*2.476;
    box(a,1.507,-.026,.447,3.017,.547,marble);
    column(a,.059,.174,3.042,.204);
   }
   for(let y of [4.607,4.863,6.967,7.146])box(0,y,0,7.757,.134,.341,baseStone);
   for(let i=-7;i<=7;i++)box(i*.499,6.882,.126,.129,.241,.247,lightStone);
  });
  box(0,7.203,-.186,7.82,.152,3.527,lightStone);
 }
 function chainLink(a,b,r,rotated){
  const mid=a.map((u,j)=>(u+b[j])*.5);
  const q=t=>mid.map((v,j)=>v+.737*(b[j]-a[j])*cos(t)+(rotated?(j===0?0:j===1?.833:-.549):(j===0?1:0))*sin(t)*r);
  for(let j=0;j<10;j++)rod(q(j*tau/10),q((j+1)*tau/10),.042,iron,6,.042,false);
 }
 function kastellion(){
  box(0,1.37,-1.577,8.537,2.737,6.921,stone);
  belt(0,-1.577,8.537,6.921,[.413,2.123],brick,.153);
  box(0,2.753,-1.577,8.693,.254,7.113,baseStone);
  for(let s of [-1,1]){
   wall(s*4.121,-4.884,s*4.121,1.742,3.063,.355,9,3.063,false);
   wall(s*4.121,1.742,s*1.741,1.742,3.082,.344,3,3.082,false);
   at(s*4.331,0,-1.561,s*pi/2,()=>panes(0,.843,0,4,1.488,.369,.852,baseStone,true));
  }
  wall(-3.943,-4.878,3.942,-4.878,3.271,.352,10,3.271,false);
  at(0,0,-5.086,pi,()=>panes(0,.876,0,5,1.36,.247,.804,baseStone,true));
  at(-.29,2.878,-1.986,0,()=>{
   box(0,2.317,0,3.984,4.634,4.084,mortar);
   belt(0,0,3.984,4.084,[.384,1.899,3.311,4.123],brick);
   crenels(0,0,4.659,4.128,4.252,5,5,.621,true);
   both(0,0,3.984,4.084,(w,s,side)=>{
    panes(0,2.414,.035,2,.711,.483,.972,brick,true);
    if(!side&&s>0)door(.731,.068,0,.91,1.461);
    else archWindow(0,.729,.021,.243,.556,baseStone);
    for(let i=-3;i<=3;i++)box(i*.561,4.348,.04,.147,.359,.247,baseStone);
   });
  });
  passage(0,2.569,2.516,1.629,1.021,1.293,lightStone,false);
  for(let s of [-1,1]){
   box(s*1.556,1.312,2.565,.654,2.626,1.782,stone);
   box(s*1.397,3.304,2.738,.17,1.578,.163,timber);
  }
  box(0,2.57,2.541,3.806,.262,1.981,baseStone);
  rod([-1.474,3.337,2.856],[1.474,3.337,2.856],.337,oak,14);
  roof(0,4.138,2.657,3.558,1.94,.574,.5);
  for(let j=-4;j<=4;j++)ring(j*.184,3.337,2.856,.366,.078,j%3?iron:bronze,12,5,'yz');
  const q=t=>[.067*sin(t*pi),3.336-3.207*Math.pow(t,.708),3.164+2.921*t];
  for(let j=0;j<14;j++)chainLink(q(j/14),q((j+1)/14),.114,j%2);
  for(let s of [-1,1])for(let j=0;j<3;j++){
   box(2.991+.706*s,.414,1.922+j*1.236,.169,.828,.193,timber);
   box(2.991+.706*s,.443,3.168,.114,.145,2.827,oak);
  }
  for(let i=0;i<11;i++)box(2.992,.579,1.864+.246*i,1.756,.127,.237,boards);
 }
 function galley(){
  // Çektirinin kıçı -Z, başı +Z. Omurga kızak üstünde, kızak da iki
  // uzun ahşap yol üzerindeki enine döner kütüklerin üstünde durur.
  const n=28;
  const keel=t=>1.071+.938*Math.abs(t)**4+.143*Math.max(0,-t)**3;
  const width=t=>.086+1.316*(1-Math.abs(t)**2.28)**.79;
  const depth=t=>1.286+.471*Math.max(0,-t)**3+.118*t*t;
  const rib=(t,s,u,inset=0)=>{
   const k=1-(1-u)**2.48;
   const w=.063*(1-k)+width(t)*k;
   return [s*(w-inset),keel(t)+depth(t)*u,-1.357+5.859*t+.369*u*t**5];
  };
  const mats=[timber,oak,boards,oak,boards,timber,scarlet,boards];
  const t=i=>i*2/n-1;
  for(let i=0;i<n;i++){
   const a=t(i),b=t(i+1);
   beam(rib(a,0,0),rib(b,0,0),.163,timber,.111);
   for(let s of [-1,1]){
    for(let j=0;j<8;j++){
     const l=j/8,h=(j+1)/8;
     panel(rib(a,s,l),rib(b,s,l),rib(b,s,h),rib(a,s,h),mats[j]);
     if(j===5||j===7)beam(rib(a,s,h),rib(b,s,h),.044,j===5?0xd1943c:brass);
     if(j>2)panel(rib(a,s,l,.064),rib(b,s,l,.064),rib(b,s,h,.064),rib(a,s,h,.064),j===7?timber:oak);
    }
    beam(rib(a,s,.99,.036),rib(b,s,.99,.036),.101,oak);
    const lift=v=>rib(v,s,1,.04).map((p,k)=>k===1?p+.252:p);
    if(i>1&&i<n-2){
     beam(lift(a),lift(b),.059,boards);
     if(i%2===0)beam(rib(a,s,1,.029),lift(a),.054,oak);
    }
    if(i%2===0)beam(rib(a,s,.49,.092),rib(a,s,.988,.113),.074,boards);
   }
   panel(rib(a,-1,.473,.096),rib(a,1,.473,.096),rib(b,1,.473,.096),rib(b,-1,.473,.096),oak);
  }
  for(let s of [-1,1]){
   const a=rib(s,0,0),b=rib(s,0,1),c=b.map((v,i)=>i===1?v+.422:i===2?v+.148*s:v);
   beam(a,b,.159,timber);beam(b,c,.144,boards);sphere(...c,.119,.124,.13,brass,8,4);
   const x=s*1.009;
   box(x,.11,-.183,.211,.219,14.513,oak);
   box(s*.831,.715,-1.458,.278,.253,10.428,timber);
   for(let j=-2;j<=2;j++){
    const z=-1.389+j*1.827,a=(z+1.357)/5.859;
    const q=rib(a,s,.37);
    box(0,.924,z,3.684,.183,.247,boards);
    beam([s*1.533,.951,z],q,.18,oak);
    box(s*1.514,1.241,z,.172,.568,.196,timber);
   }
  }
  for(let j=0;j<12;j++){
   const z=-6.672+j*.975;
   rod([-1.786,.418,z],[1.786,.418,z],.192,boards,10);
   for(let s of [-1,1])rod([s*1.767,.418,z],[s*1.799,.418,z],.136,0xa86b40,9);
  }
  for(let j=3;j<=25;j+=2){
   const a=t(j),b=rib(a,0,.761);
   box(0,b[1],b[2],2*width(a)-.252,.106,.249,boards);
   for(let s of [-1,1])box(s*(width(a)*.881),b[1]-.087,b[2],.112,.219,.123,timber);
  }
  // Kıç kaplaması ve baş üstü, kırmızı küpeşte ile birleşir.
  for(let s of [-1,1]){
   for(let j=0;j<4;j++){
    const a=t(s<0?j:n-1-j),b=t(s<0?j+1:n-j);
    panel(rib(a,-1,.939),rib(a,1,.939),rib(b,1,.939),rib(b,-1,.939),j%2?scarlet:boards);
   }
  }
  const mast=[0,7.219,-1.081],line=(a,b,r=.026)=>rod(a,b,r,rope,6,r,false);
  rod([0,1.737,-1.081],mast,.144,timber,10,.092);
  for(let j=0;j<4;j++)ring(0,6.826+j*.088,-1.081,.108,.03,rope,10,4);
  sphere(...mast,.113,.142,.109,brass,8,4);
  const yard=t=>[3.096*t,6.069+t*.374,-1.094+t*.815];
  rod(yard(-1.041),yard(1.041),.079,oak,8);
  // Bağlanmış yelkenin kumaş boğumları. Taşıma sırasında yelken açık değil.
  const cloth=(t,u,v)=>{
   const [x,y,z]=yard(t),bulge=sin(pi*u);
   const rad=.123+.107*bulge;
   return [x,y-.149-.116*bulge+rad*sin(v),z+rad*.779*cos(v)];
  };
  for(let j=0;j<9;j++){
   const t=(j-4)*.218;
   for(let l=0;l<4;l++)for(let m=0;m<7;m++){
    const q=(k,i)=>cloth(t-.109+k*.218/4,k/4,tau*i/7);
    face(q(l,m),q(l+1,m),q(l+1,m+1),q(l,m+1),linen,[[0,0],[.129,0],[.129,.119],[0,.119]],m%2?.96:.91);
   }
   const x=yard(t-.106);
   ring(x[0],x[1]-.149,x[2],.142,.024,rope,8,4,'yz');
  }
  for(let s of [-1,1]){
   line(mast,yard(s));
   line(mast,rib(s*.927,0,.944));
   for(let j of [-1,1])line(mast,rib(j*.347,s,.989));
   line(yard(s),rib(.66,s,.983),.019);
   line(rib(.665,s,.429),[s*.434,.931,6.923],.049);
   beam([s*1.086,.204,6.961],[s*.282,.927,6.961],.194,oak);
   box(0,.147,6.946+s*.565,3.017,.279,.224,timber);
  }
  cyl(0,.731,6.955,.494,1.183,boards,12);
  for(let y of [.346,.733,.817,.901,.985,1.281])cyl(0,y,6.955,.548,.083,y===.346||y===1.281?iron:rope,12);
  for(let a of [0,pi/3,2*pi/3])box(0,1.079,6.955,2.581,.096,.082,oak,a);
 }
 function scaffold(x,z,a,n,h,levels=1){
  at(x,0,z,a,()=>{
   for(let j=0;j<=n;j++){
    const xx=(j-n/2)*1.361;
    for(let s of [-1,1]){
     cyl(xx,h/2,s*.542,.064,h,oak,7);
     for(let m=0;m<levels;m++){
      const y=1.376+1.619*m;
      ring(xx,y,s*.542,.081,.021,rope,7,3);
      if(j<n)beam([xx,y-1.273,s*.542],[xx+1.361,y,s*.542],.074,boards);
      if(j>0)beam([xx,y-1.273,s*.542],[xx-1.361,y,s*.542],.074,oak);
     }
    }
    for(let m=0;m<levels;m++)box(xx,1.331+1.619*m,0,.094,.129,1.296,timber);
   }
   for(let m=0;m<levels;m++){
    const y=1.44+m*1.619;
    for(let l=-1;l<=1;l++)box(0,y,.314*l,n*1.361+.314,.076,.293,boards);
   }
   for(let s of [-1,1])box(0,h-.341,s*.536,n*1.361+.411,.072,.069,oak);
  });
 }
 function pile(x,z,a,material=marble){
  at(x,0,z,a,()=>{
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const n=(i===0?1:2)+(j===1?1:0);
    for(let l=0;l<n;l++)box((i-1)*.641,.238+l*.341,(j-1)*.381,.612,.327,.353,material,(rnd()-.5)*.08);
   }
  });
 }
 function hoist(x,z){
  at(x,.096,z,1.419,()=>{
   const tip=[0,6.077,3.07];
   for(let s of [-1,1]){
    box(s*.846,.166,0,.163,.231,2.767,oak);
    beam([s*.844,.194,-.868],[0,5.459,0],.181,timber);
    beam([s*.84,.193,.961],[0,4.601,0],.127,oak);
    box(0,.182,s*.819,2.134,.206,.211,timber);
    box(s*.739,.711,-.852,.211,1.283,.221,oak);
   }
   beam([0,.197,0],[0,5.493,0],.282,oak);
   beam([0,4.292,-.551],tip,.202,oak);
   beam([0,1.743,0],[0,5.564,2.171],.172,timber);
   rod([-.991,1.044,-.886],[.991,1.044,-.886],.242,boards,10);
   for(let j=-4;j<=4;j++)ring(j*.084,1.044,-.886,.259,.041,rope,10,4,'yz');
   for(let y of [4.262,4.348,5.023,5.118])ring(0,y,0,.217,.047,rope,10,4);
   rod([0,1.139,-1.127],[0,4.321,-.608],.033,rope,6);
   rod([0,4.321,-.608],tip,.026,rope,6);
   for(let y of [6.047,4.486]){
    rod([-.099,y,3.051],[.099,y,3.051],.171,oak,10);
    rod([-.113,y,3.051],[.113,y,3.051],.076,iron,8);
   }
   for(let s of [-1,1]){
    rod([0,6.054,3.051+s*.144],[0,4.489,3.051+s*.144],.029,rope,6);
    for(let h of [-1,1])rod([0,4.396,3.051],[s*.417,3.749,3.051+h*.241],.031,rope,6);
    box(s*.372,3.52,3.051,.072,.51,.764,oak);
   }
   box(0,3.517,3.051,1.081,.484,.742,marble);
  });
 }
 function worksite(palace){
  box(0,.054,0,14.698,.123,12.207,0x9d754d);
  for(let s of [-1,1]){
   box(0,.229,s*4.089,10.473,.247,.623,baseStone);
   box(s*5.033,.227,0,.643,.249,8.713,baseStone);
   for(let i=0;i<13;i++){
    box((i-6)*.758,.478,4.111*s,.744,.259,.574,stone);
    box(s*5.021,.474,(i-6)*.63,.581,.258,.612,stone);
   }
  }
  if(!palace){
   for(let s of [-1,1])for(let t of [-1,1]){
    const x=s*2.229,z=t*1.851;
    box(x,.289,z,1.778,.396,1.776,baseStone);
    box(x,.614,z,1.537,.272,1.56,marble);
    for(let j=0;j<3;j++)for(let q of [-1,1])box(x+.316*q,.884+j*.3,z,.617,.292,1.197,stone,j%2?.063:0);
    box(x,.195,z*1.011,.578,.159,4.626,mortar);
   }
   steps(0,.088,4.138,2.881,.524,4,.334);
   hoist(-5.791,-2.419);
   scaffold(1.599,-5.079,0,4,2.441);
   for(let s of [-1,1])beam([s*.802,.568,4.212],[s*.802,.111,2.332],.164,boards,.161);
   pile(-4.477,5.325,.093);
   pile(4.191,5.324,-.064,brick);
   pile(6.29,-1.962,-.314);
   for(let j=0;j<3;j++)beam([6.012+sin(tau*j/3)*.827,.098,1.33+cos(tau*j/3)*.827],[6.013,2.524,1.328],.124,timber);
   ring(6.02,2.336,1.325,.152,.041,rope);
  }else{
   // İki kenarda henüz tek kat. Üst kasır ve bitmiş çatı bu evrede kurulmaz.
   for(let j=0;j<2;j++)at(j?-5.031:0,0,j?-.249:-4.089,j?pi/2:0,()=>{
    const n=j?3:4,w=j?7.677:10.433,span=w/n;
    box(0,1.042,0,w,.911,.582,stone);
    for(let k=0;k<n;k++){
     const a=(k+.5-n/2)*span;
     for(let s of [-1,1])box(a+s*(span/4+.21),2.581,0,span*.5-.418,2.189,.582,stone);
     spandrel(a,2.882,0,.847,.498,.577,stone);
     arch(a,2.871,0,.818,.451,.113,.634,brick,false,false,8);
    }
    box(0,3.708,0,w,.425,.587,stone);
    for(let j=0;j<9;j++){
     const h=1+Math.floor(rnd()*3);
     for(let l=0;l<h;l++)box((j-4)*(w/9),4.033+l*.256,0,w/9-.017,.24,.579,stone);
    }
   });
   scaffold(-3.938,-.636,pi/2,4,4.784,2);
   scaffold(2.368,-3.083,0,3,4.302,2);
   scaffold(5.978,-3.122,pi/2,2,3.823,2);
   for(let j=0;j<12;j++){
    const q=i=>[-3.933,1.459-1.293*i/12,2.041+3.156*i/12];
    beam(q(j),q(j+1),1.124,boards,.102);
   }
   for(let s of [-1,1])beam([s*.343,.126,-1.473],[s*.343,3.179,-3.493],.075,oak);
   for(let j=0;j<9;j++)box(0,.366+j*.304,-1.639-j*.196,.782,.057,.074,boards);
   for(let j=0;j<5;j++)for(let i=0;i<3;i++)rod([5.623+j*.316,.258+i*.264,.534],[5.623+j*.316,.258+i*.264,3.926],.143,boards,7);
   pile(-.984,5.333,-.187);
   pile(1.741,5.108,.088,brick);
   for(let i=-4;i<=4;i++)box(.709*i,.215,1.088,.697,.216,.441,stone);
  }
 }
 function pavilion(){
  const lapis={...teal,tint:0x164775,base:0x103862};
  const turquoise={...teal,tint:0x1a9394,base:0x127577};
  const ivory=0xf0ddad;
  // Sekiz köşeli yıldız, çini kuşağının ön yüzüne iki kare olarak işlenir.
  function star(x,y,z,r){
   for(let k=0;k<2;k++){
    const q=j=>[x+r*cos(j*pi/2+k*pi/4),y+r*sin(j*pi/2+k*pi/4),z+.003*k];
    face(q(0),q(1),q(2),q(3),ivory);
   }
   const q=j=>[x+r*.596*cos(j*pi/2),y+r*.596*sin(j*pi/2),z+.011];
   face(q(0),q(1),q(2),q(3),turquoise);
  }
  box(0,.357,-.603,10.312,.724,7.813,baseStone);
  box(0,.762,-.603,10.371,.126,7.897,lightStone);
  box(0,3.623,-1.637,9.443,5.731,5.831,marble);
  box(0,3.957,-.639,9.584,.323,7.682,lightStone);
  box(0,5.271,-.669,9.583,2.569,7.518,lapis);
  box(0,5.327,-.721,9.639,2.409,7.336,turquoise);
  box(0,6.538,-.668,9.856,.186,7.733,lightStone);
  steps(0,0,3.314,5.482,.823,5,.311,marble);
  door(0,.835,1.296,1.436,2.23,false,true);
  for(let s of [-1,1]){
   panes(s*3.065,1.456,1.304,2,1.437,.811,1.557,timber,true,true);
   archWindow(s*3.306,4.497,3.133,.859,1.396,lightStone,true,true);
   arch(s*3.306,5.459,3.196,1.024,.715,.089,.163,lightStone,false,true,10);
   for(let j=0;j<2;j++)for(let i=0;i<6;i++)star(s*(2.425+j*1.786),4.324+i*.368,3.173,.147);
   at(s*4.837,0,-.703,s*pi/2,()=>{
    panes(0,4.617,0,4,1.604,.674,1.237,lightStone,true,true);
    panes(-s*.851,1.489,-.082,3,1.639,.636,1.486,baseStone,true,true);
    for(let j=-3;j<=3;j++)star(j*.974,6.205,.041,.147);
   });
  }
  // İlk evrenin açık ahşap revakları. Sonraki mermer revak alınmadı.
  for(let j=0;j<6;j++){
   const x=(j-2.5)*1.844;
   box(x,2.406,2.984,.158,3.203,.183,timber);
   box(x,.954,2.984,.311,.291,.304,lightStone);
   box(x,3.727,2.984,.273,.25,.279,boards);
   for(let s of [-1,1])if(Math.abs(x+s*.561)<4.8)beam([x,3.139,2.984],[x+s*.561,3.724,2.984],.107,oak);
  }
  box(0,3.808,2.984,9.523,.191,.228,timber);
  box(0,5.174,3.116,3.919,2.469,.114,0x0c2b4c);
  for(let s of [-1,1]){
   box(s*1.996,4.771,3.259,.108,1.364,.163,lightStone);
   box(s*2.139,4.766,3.247,.114,1.353,.114,turquoise);
  }
  arch(0,5.103,3.218,3.902,1.238,.094,.213,lightStone,false,true,14);
  arch(0,5.109,3.19,4.112,1.342,.099,.165,turquoise,false,true,14);
  for(let j=-2;j<=2;j++)for(let k=0;k<3-Math.abs(j);k++)star(j*.606,4.606+k*.552,3.192,.248);
  for(let y of [4.041,6.463]){
   box(0,y,3.157,9.67,.211,.132,lapis);
   for(let i=-13;i<=13;i++)star(i*.344,y,3.236,.101);
  }
  at(0,0,-4.586,pi,()=>{
   panes(0,1.389,0,5,1.652,.742,1.642,baseStone,true,true);
   panes(0,4.669,.031,5,1.718,.652,1.261,lightStone,true,true);
  });
  const q=(j,k)=>[[1,1,-1,-1][j%4]*(k?2.567:5.727),k?7.388:6.748,-.623+[1,-1,-1,1][j%4]*(k?2.348:4.562)];
  for(let j=0;j<4;j++){
   panel(q(j,0),q(j+1,0),q(j+1,1),q(j,1),slate);
   beam(q(j,0),q(j+1,0),.147,timber);
   for(let i=0;i<8;i++){
    const pt=k=>q(j,k).map((u,l)=>u+(q(j+1,k)[l]-u)*i/8);
    beam(pt(0),pt(1),.043,trim);
   }
  }
  box(0,7.344,-.623,5.155,.171,4.758,baseStone);
  dome(0,7.282,-.623,2.389,1.669);
 }
 return {'golden-gate':golden,kastellion,'halic-haul':galley,'suleymaniye-site':()=>worksite(false),
  cinili:pavilion,'edirne-site':()=>worksite(true)};
}
