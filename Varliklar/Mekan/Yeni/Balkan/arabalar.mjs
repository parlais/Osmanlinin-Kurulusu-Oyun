// Y06 / 2–3. Kosova'da topu taşıyan tek araba, Varna'da zincirle bağlı iki araba.
// Oran ve donanım paftanın yorumudur. Kalkan yarıkları ile namlu ağzı açıktır.
import {boards,oak,timber,iron,black,umber} from '../../geometri.mjs';
const {PI:pi,sin,cos}=Math,tau=pi*2;
const sides=[-1,1],russet=0x914529,edge=0xc5884c,nail=0x593528;
const hull={...boards,tint:0xe9d4ad,base:0x9d663d,size:1.66};
export function wagons(k){
 const {at,box,beam,cyl,rod,panel,face,ring,sphere}=k;
 function wheel(){
  // Eksen yerel Z. Tekerin iç ve dış yanağı ayrı kesitlerle kapanır.
  const n=20;
  const q=(i,r,z)=>[r*sin(i*tau/n),r*cos(i*tau/n),z];
  for(let i=0;i<n;i++){
   for(let s of sides){
    const z=s*.112;
    panel(q(i,.656,z),q(i+1,.656,z),q(i+1,.771,z),q(i,.771,z),i%4?boards:oak);
    face(q(i,.771,z),q(i+1,.771,z),q(i+1,.807,z),q(i,.807,z),edge)
   }
   panel(q(i,.656,-.112),q(i+1,.656,-.112),q(i+1,.656,.112),q(i,.656,.112),timber);
   face(q(i,.807,-.112),q(i+1,.807,-.112),q(i+1,.807,.112),q(i,.807,.112),i%2?iron:0x705744);
   if(i%2===0){
    beam(q(i,.088,0),q(i,.683,0),.103,boards,.092);
    const [x,y]=q(i,.718,0);
    box(x,y,.123,.049,.049,.028,russet)
   }
  }
  rod([0,0,-.161],[0,0,.187],.224,oak,10,.208);
  rod([0,0,.153],[0,0,.218],.227,russet,10);
  rod([0,0,.21],[0,0,.297],.157,boards,9,.132);
  rod([0,0,.283],[0,0,.324],.102,iron,8);
  box(0,0,.332,.044,.167,.024,edge)
 }
 function chassis(armed){
  for(let f of sides){
   const x=f*1.442;
   beam([x,.813,-1.347],[x,.813,1.347],.233,timber);
   for(const s of sides){
    at(x,.808,s*1.193,s>0?0:pi,wheel);
    box(x,.915,s*.701,.441,.25,.171,timber);
    box(x,.944,s*.812,.115,.294,.053,iron);
   }
   box(0,1.008,f*.733,4.46,.217,.18,timber)
  }
  for(let i=0;i<13;i++)box((i-6)*.33,1.148,0,.327,.105,1.923,i%3?hull:oak);
  for(let s of sides){
   at(0,0,0,s>0?0:pi,()=>{
    for(let i=0;i<4;i++)box(0,1.234+.192*i,.922,4.426,.186,.106,i%2?hull:boards);
    for(const x of [-2.121,-.814,.814,2.121]){
     box(x,1.499,.985,.096,.924,.089,oak);
     box(x,1.566,.85,.134,.877,.101,timber)
    }
    box(0,1.958,.934,4.544,.117,.219,oak);
    box(0,1.119,.97,4.473,.103,.119,timber);
    shield(armed);
   });
   at(2.174*s,0,0,s*pi/2,()=>{
    for(let i=0;i<4;i++)box(0,1.253+.199*i,0,1.814,.195,.104,i%2?boards:hull);
    box(0,1.958,.021,1.953,.106,.17,oak);
    for(let x of [-.763,.763]){
     box(x,1.502,.079,.123,.966,.067,russet);
     box(x,1.972,-.031,.132,.119,.285,russet);
     for(const y of [1.144,1.406,1.669,1.939])box(x,y,.126,.064,.064,.061,nail)
    }
    box(0,1.101,.053,1.939,.113,.128,russet)
   })
  }
 }
 function shield(armed){
  const P=(x,y,inset)=>[x,2.011+y,.945+.251*y+inset];
  // Eğimli panolar iki yüzlüdür. Kesilmiş tahta uçları mazgal boşluğunu sarar.
  function slat(a,b,u,v,mat){
   for(let s of sides){
    const t=.058*s;
    panel(P(a,u,t),P(b,u,t),P(b,v,t),P(a,v,t),mat)
   }
   for(let j of [a,b])panel(P(j,u,-.058),P(j,u,.058),P(j,v,.058),P(j,v,-.058),timber);
   for(let y of [u,v])panel(P(a,y,-.058),P(b,y,-.058),P(b,y,.058),P(a,y,.058),mat)
  }
  if(armed){
   for(let i=0;i<13;i++){
    const a=(i-6.5)*.328,b=a+.321;
    if(i===2||i===10){
     slat(a,b,0,.404,hull);slat(a,b,.842,1.084,hull)
    }else slat(a,b,0,1.084,i%3?hull:boards)
   }
   for(const x of [-1.948,1.948]){
    beam(P(x,0,-.069),P(x,1.029,-.069),.092,timber);
    beam([x,1.906,.607],P(x,.977,-.083),.055,iron);
    beam(P(x,0,.074),P(x,1.063,.074),.071,russet)
   }
  }else{
   for(let i=0;i<5;i++){
    const v=i*.198;
    if(i===2||i===3){
     for(const [l,r] of [[-2.094,-.884],[-.631,.631],[.884,2.094]])slat(l,r,v,v+.192,hull)
    }else slat(-2.094,2.094,v,v+.192,i<1?oak:boards)
   }
   for(const x of [-1.618,1.618]){
    beam(P(x,0,-.095),P(x,.986,-.095),.141,oak);
    beam([x,1.897,.513],P(x,.853,-.111),.099,boards);
    beam(P(x,-.157,.087),P(x,.994,.087),.124,russet,.055);
    beam(P(x,.994,-.128),P(x,.994,.09),.14,russet,.071);
    for(const y of [-.044,.277,.628,.891]){
     const [u,v,w]=P(x,y,.137);
     box(u,v,w,.067,.069,.046,nail)
    }
   }
  }
 }
 function cannon(){
  // Araba eksenine paralel top ve ahşap yatağı. Ön yüzü −X'e bakar.
  box(.055,1.357,0,2.381,.281,1.256,oak);
  for(let s of sides){
   const z=s*.414;
   for(let j=0;j<3;j++)box(.223+j*.099,1.611+j*.212,z,1.837-.263*j,.206,.268,j%2?hull:boards);
   box(.26,2.146,z,.865,.219,.249,oak);
   for(const x of [-.286,.851]){
    box(x,1.784,z+s*.143,.126,.631,.081,russet);
    for(let y of [1.617,1.944])rod([x,y,z+s*.171],[x,y,z+s*.223],.053,nail,7)
   }
   beam([-.613,1.505,z],[-.381,2.105,z],.146,boards,.217)
  }
  rod([.174,2.336,-.644],[.174,2.336,.644],.142,iron,10);
  for(let s of sides)rod([.174,2.336,s*.612],[.174,2.336,s*.691],.114,edge,10,.093);
  const x0=-2.262,y=2.413;
  const muzzle=0x8b6b50,cast=0x4b4140;
  const n=18,pt=(i,x,r)=>[x,y+r*sin(tau*i/n),r*cos(tau*i/n)];
  // Taç bileziği ile iç cidarı yana çevrilmiş, önden boş dairesel yüzler.
  for(let i=0;i<n;i++){
   face(pt(i,x0,.148),pt(i+1,x0,.148),pt(i+1,x0,.294),pt(i,x0,.294),muzzle);
   face(pt(i,x0,.148),pt(i+1,x0,.148),pt(i+1,-1.767,.144),pt(i,-1.767,.144),black);
   face(pt(i,-1.767,.144),pt(i+1,-1.767,.144),[-1.767,y,0],null,0x0f0b09)
  }
  const axis=x=>[x,y,0];
  rod(axis(x0),axis(-2.151),.294,cast,n,.294,false);
  rod(axis(-2.151),axis(-.187),.26,iron,n,.321,false);
  rod(axis(-.187),axis(1.274),.334,cast,n,.352,false);
  rod(axis(1.274),axis(1.519),.357,cast,n,.156);
  sphere(1.577,y,0,.145,.147,.146,iron,8,5);
  for(const [x,r] of [[-2.146,.269],[-2.026,.267],[-.924,.314],[-.207,.338],[.517,.343],[1.118,.354],[1.269,.359]])
   ring(x,y,0,r,.034,muzzle,16,4,'yz');
  cyl(.699,y+.357,0,.064,.057,0x2e2319,7)
 }
 function tabur(){
  const gap=2.615;
  for(const s of sides)at(s*gap,0,0,0,()=>chassis(false));
  for(const s of sides){
   // Zincirin halkaları biri düşey, diğeri yatay olacak şekilde iç içe geçer.
   for(const f of sides){
    box(f*.638,1.719,s*1.047,.19,.31,.092,russet);
    ring(f*.638,1.667,s*1.154,.128,.029,iron,9,4,'yz')
   }
   for(let j=0;j<9;j++){
    const t=j/8;
    ring((t-.5)*1.245,1.653-.302*sin(pi*t),s*1.174,.113,.027,j%2?iron:0x754532,10,4,j%2?'xz':'xy')
   }
  }
 }
 return {'kosova-wagon':()=>{chassis(true);cannon()},'varna-tabur':tabur}
}
