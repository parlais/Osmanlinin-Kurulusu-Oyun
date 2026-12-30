// T02 · Selanik surları. Kapılar boydan boya açıktır.
// Kayıp burç ve kapılarda günümüze ulaşmayan yükseltiler yorumdur.
import {stone,baseStone,lightStone,oak,timber,brick,boards,iron} from '../geometri.mjs';
const pi=Math.PI;
export function forts(k,p,h,s,c){
 const {at,box,beam,cyl,rod,ring,rnd,pick}=k;
 const {arch,roof,lean}=p;
 const {passage,belt,panes,archWindow,both,steps,wall}=h;
 const {pale,gray}=s;
 function merlons(w,y,d,n,edge=false){
  box(0,y-.061,0,w+.058,.171,d+.21,baseStone);
  for(let i=0;i<n;i++){
   const x=w*((i+.5)/n-.5),a=w*.586/n;
   box(x,y+.282,d*.292,a,.564,.514,stone);
   box(x,y+.576,d*.292,a+.075,.071,.548,edge?brick:pale);
   box(x,y+.111,-d*.371,w/n,.236,.235,stone);
  }
 }
 function curtain(w,d,H,width,spring,rise,trim=brick,roman=false){
  const q=(w-width)/2;
  for(const a of [-1,1]){
   const x=a*(w+width)/4;
   box(x,H/2,0,q,H,d,stone);
   belt(x,0,q-.067,d,[.92,1.084,2.232,2.373,H-.719],brick,.104);
   box(x,.181,0,q,.361,d+.145,baseStone);
  }
  const L=spring+rise+.147;
  box(0,(H+L)/2,0,width,H-L,d,roman?pale:stone);
  if(rise)passage(0,0,width,d,spring,rise,trim,!roman,roman?pale:stone);
  else box(0,spring+.074,0,width+.811,.304,d+.244,pale);
  merlons(w,H,d,Math.floor(w/1.042),!roman);
 }
 function anna(){
  curtain(11,1.827,4.675,1.838,2.638,0);
  for(const a of [-1,1])at(0,0,.918*a,a===1?0:pi,()=>{
   for(const sign of [-1,1]){
    box(sign*1.019,1.252,.054,.257,2.51,.316,pale);
    for(let j=0;j<4;j++)box(sign*1.443,.417+j*.62,.041,.473,.273,.119,baseStone);
   }
   box(0,2.85,.087,2.715,.223,.304,pale);
   arch(0,2.994,.029,2.298,.502,.179,.356,brick,false,false,12);
   box(0,3.082,.103,1.311,.301,.081,lightStone);
   for(let j=0;j<3;j++)box(0,3.017+j*.072,.147,1.037-.094*j,.015,.007,0x95795b);
   belt(0,0,10.901,.031,[3.961,4.174],brick,.109);
  });
  // Batıya alçalan merdiven duvara dayanır, yaya aksı açıktır.
  at(-1.192,0,-1.516,-pi/2,()=>steps(0,0,0,1.135,4.644,17,.244));
  box(-1.563,4.641,-.877,.812,.083,1.297,lightStone);
  for(let j=0;j<13;j++)box(1.489+rnd()*3.917,.063,.981+rnd()*.394,.273,.144,.287,pick([gray,stone,brick]),rnd()*.74);
 }
 function golden(){
  curtain(14,2.844,6.381,4.165,2.923,2.11,pale,true);
  for(const side of [-1,1])at(0,0,side*1.43,side===1?0:pi,()=>{
   box(0,5.65,.136,7.795,.968,.443,pale);
   for(const [a,y] of [[7.895,5.279],[8.285,5.961],[8.587,6.151]])box(0,y,.199,a,.16,.693,baseStone);
   arch(0,2.946,.174,4.234,2.098,.319,.433,pale);
   for(const t of [-1,1]){
    const x=t*3.16;
    box(x,2.67,.205,.834,5.344,.493,pale);
    box(x,2.705,.441,.544,4.302,.133,lightStone);
    for(const y of [.376,.589,4.842,5.097])box(x,y,.282,1.027,.236,.675,baseStone);
    box(t*2.272,1.469,.115,.358,2.942,.578,lightStone);
    box(t*2.272,2.92,.132,.664,.231,.695,pale);
    for(const m of [-1,1])box(x+m*.166,2.734,.534,.055,4.127,.046,baseStone);
   }
  });
  for(const t of [-1,1]){
   c.courses(t*5.631,1.966,2.565,1.982,2.789,gray);
   lean(t*5.631,2.812,2.209,2.918,2.116,.777);
   archWindow(t*5.631,.881,2.969,.33,1.089,brick,true);
   panes(t*5.438,4.306,1.432,2,1.219,.248,.928,brick,true);
  }
 }
 function tower(x,z,w,d,H,covered=false){
  if(covered){
   c.courses(x,z,w,d,H,stone,[.191,.43,.839,.913]);
   roof(x,H,z,w+.574,d+.524,1.301,.079);
  }else h.towerBox(x,z,w,d,H,5,5,true,true);
  both(x,z,w,d,(a,sign,side)=>{
   const upper=H*.687;
   panes(0,upper,.024,2,a*.255,.349,H*.153,brick,true);
   panes(0,H*.341,.024,side?2:1,a*.379,.168,H*.127,lightStone,true);
   for(const t of [-1,1])for(let j=0;j<6;j++)box(t*(a*.5-.147),.615+j*1.071,.017,.36,.235,.149,lightStone);
   if(sign>0&&!side)arch(0,upper+H*.128,.053,1.805,.373,.113,.15,brick);
   for(let j=0;j<4;j++)box(a*((j+.5)/4-.5),H*.914,.077,.206,.231,.256,baseStone);
  });
 }
 function east(){
  curtain(12.406,2.93,5.333,3.516,2.529,1.764);
  tower(-4.244,.336,4.271,5.331,7.417);
  tower(4.003,-.821,4.36,5.018,6.769);
  c.leaves(0,.048,-1.173,3.308,2.344,1.412);
  for(let a of [-1,1])at(0,0,1.486*a,a===1?0:pi,()=>{
   arch(0,2.543,.036,3.533,1.771,.19,.147,brick);
   box(0,4.937,.086,3.943,.146,.215,brick);
   box(0,4.701,.072,.866,.233,.119,lightStone);
  });
 }
 function upper(){
  curtain(12.059,2.797,4.713,3.102,2.281,1.56);
  tower(3.879,-.228,4.023,5.306,6.587,true);
  c.leaves(0,.035,.959,2.872,2.264,1.223);
  at(-1.91,0,2.344,-pi/2,()=>steps(0,0,0,1.668,4.709,16,.248));
  box(-2.145,4.705,1.339,.583,.155,1.515,pale);
  for(const sign of [-1,1])at(0,0,1.414*sign,sign===1?0:pi,()=>{
   arch(0,2.309,.084,3.24,1.616,.186,.187,brick,true);
   box(0,4.331,.093,3.56,.187,.16,lightStone);
   archWindow(-3.5,2.845,.018,.156,.629,brick,true);
  });
 }
 function sea(){
  // Duvarlar batı ve kuzey yönlerinde uzanır.
  tower(2.686,2.686,5.452,5.452,8.631);
  for(let sign of [-1,1])at(0,0,0,sign===1?0:pi/2,()=>{
   if(sign===1)wall(-5.611,2.686,.262,2.686,4.473,1.778,6);
   else wall(-.09,2.686,5.611,2.686,4.473,1.778,6);
  });
  for(let j of [0,1])at(2.686,0,2.686,j*pi/2,()=>{
   box(0,.337,2.79,5.447,.676,.688,gray);
   for(let i=-3;i<=3;i++)box(i*.756,.795,2.807,.653,.261,.432,stone);
   archWindow(0,1.11,2.73,.367,1.046,brick,true);
  });
 }
 function mole(){
  // Açık deniz tarafında iri tahkimat taşları, içeride kısa ahşap iskele.
  function segment(len,n){
   box(0,.424,0,2.886,.848,len,gray);
   for(let i=0;i<n;i++){
    const z=len*((i+.5)/n-.5);
    box(-.901,.836,z,.991,.822+rnd()*.172,len/n-.017,pick([gray,baseStone,stone]));
    for(let j=0;j<3;j++)box(-.17+j*.589,.876,z,.575,.207,len/n-.018,pick([gray,lightStone,stone]));
    for(let j=0;j<3;j++){
     box(-1.153-j*.416,.809-j*.286,z,.77+rnd()*.334,.369+rnd()*.277,.87,pick([stone,gray,baseStone]),rnd()*1.004);
    }
   }
  }
  at(-.01,0,3.617,0,()=>segment(11.041,12));
  at(1.354,0,-5.426,-.362,()=>segment(8.143,9));
  for(let x of [1.645,3.164])box(x,.721,3.377,.222,.207,9.299,timber);
  for(let i=0;i<29;i++)box(2.429,.864,-1.075+i*.323,2.008,.135,.312,i%3?boards:oak);
  for(let j=0;j<6;j++){
   const z=-1.037+j*1.779;
   for(let x of [1.694,3.274])cyl(x,.683,z,.114,1.366,oak,9,.098);
   for(let i=0;i<3;i++)ring(3.274,1.096+i*.054,z,.118,.032,0xb9955b,8,3);
   if(j!==5){
    for(let i=0;i<4;i++){
     const q=j=>[3.274,1.169-.133*Math.sin(pi*j/4),z+1.779*j/4];
     rod(q(i),q(i+1),.027,0xc69959,5,.027,false);
    }
   }
  }
  at(1.437,0,-3.431,pi/2,()=>steps(0,.019,0,1.361,.914,5,.329,gray));
  for(let j=0;j<2;j++)ring(2.138,.965+j*.046,4.667,.351-.071*j,.031,0xcfa366,12,3);
 }
 return {'thess-anna-gate':anna,'thess-golden-gate':golden,'thess-east-gate':east,
  'thess-upper-gate':upper,'thess-sea-tower':sea,'thess-mole-port':mole};
}
