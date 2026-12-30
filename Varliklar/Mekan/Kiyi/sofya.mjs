import {baseStone,lightStone,boards,timber,oak,brick,tile,black} from '../geometri.mjs';
import {clay,ashlar,limestone} from './ortak.mjs';
const {PI:pi,sin,cos}=Math;
export function sofia(k,p,h,e,s,a){
 const {at,box,beam,cyl,rod,rnd,pick}=k;
 const {edge}=s;
 const {slit,mass,notches}=a;
 const reuse={...baseStone,size:1.443,tint:0xe9dcc1,base:0xc7ad8e};
 function blocks(len,y=0){
  const n=Math.ceil(len/1.021),step=len/n;
  for(let j=0;j<3;j++){
   const stagger=j%2;
   for(let i=0;i<n+stagger;i++){
    const L=step*Math.max(0,i-.5*stagger);
    const R=step*Math.min(n,i+1-.5*stagger);
    box((L+R-len)/2,y+.207+j*.417,.036,R-L-.016,.399,.165+.029*rnd(),pick([limestone,reuse,ashlar]));
   }
  }
 }
 function curtain(x,z,len,H,angle,d=1.597){
  at(x,0,z,angle,()=>{
   box(0,H/2,0,len,H,d,clay);
   box(0,.619,0,len,1.237,d+.062,ashlar);
   for(let j of [-1,1])at(0,0,j*d*.5,j>0?0:pi,()=>{
    blocks(len);
    box(0,1.261,.073,len,.108,.227,lightStone);
    box(0,H-.135,.043,len,.123,.175,ashlar);
   });
   notches(0,H+.197,(d-.391)/2,len,Math.ceil(len/1.127),.416,clay,.628);
  });
 }
 function tower(poly,H,outer){
  mass(poly,0,1.417,ashlar,1.052);
  mass(poly,1.417,H-1.417,clay,1,boards);
  for(let i=0;i<poly.length;i++)edge(poly[i],poly[(i+1)%poly.length],len=>{
   blocks(len);
   for(let v of [1.303,H-.637])box(0,v,.048,len+.087,.135,.212,lightStone);
   box(0,H-.237,.039,len+.131,.165,.176,ashlar);
   notches(0,H+.211,0,len,Math.ceil(len/1.184),.411,clay,.714);
   if(i<outer){
    for(let j of [-1,1])slit(j*len*.232,H-1.996,.014,.164,.843,ashlar,true);
    if(H>5.706)slit(0,2.194,.019,.134,.778,ashlar);
   }
  });
 }
 function west(){
  // Batı kapısının kuzey kulesi, sivri beşgen cephe. Güney yanını
  // eşbiçimli yorumluyoruz. Üst katlar için arkeolojik yükseklik bilinmiyor.
  e.gate(0,-.878,2.697,2.172,2.462,1.394,5.521,4.826,false,clay);
  p.arch(0,2.455,.303,3.084,1.596,.27,.221,brick,false,false,16);
  for(let j of [-1,1]){
   box(j*1.681,1.217,.309,.258,2.436,.192,limestone);
   at(j*4.121,0,0,0,()=>{
    const pts=[[-2.051,2.353],[0,5.121],[2.051,2.353],[2.051,-2.228],[-2.051,-2.228]];
    tower(pts,6.967,3);
    at(-2.051,0,.327,-pi/2,()=>slit(0,5.038,.029,.171,.769,ashlar,true));
    for(let i=-2;i<=2;i++)box(.699*i,6.994,.471,.651,.05,4.763,i%2?oak:boards);
    box(0,7.047,-.967,1.143,.071,1.389,black);
    for(let i=-2;i<=2;i++)box(0,7.088,-.976+.244*i,1.205,.056,.188,timber);
   });
   curtain(j*7.163,-1.004,2.382,4.198,0);
  }
  box(0,4.596,.173,4.26,.107,.222,ashlar);
  notches(0,5.024,.011,4.151,4,.439,clay,.588);
  a.leaves(2.696,2.321,.352,.417);
 }
 function cardo(){
  e.gate(0,0,2.794,1.953,2.157,1.413,4.619,4.189,false,clay);
  p.arch(0,2.159,1.052,3.183,1.568,.162,.238,brick,false,false,16);
  for(let t of [-1,1]){
   curtain(t*3.955,-.229,3.336,3.679,0,1.68);
   box(t*1.782,1.048,1.058,.213,2.095,.199,limestone);
   box(t*1.922,.654,0,.671,1.309,2.028,ashlar);
   at(t*2.039,0,0,t*pi/2,()=>h.steps(0,0,.101,1.396,.921,4,.192));
   for(let j of [-1,1]){
    const x=t*1.864;
    box(x,4.523,j*.952,.167,1.295,.146,timber);
    beam([x,3.202,.863*j],[x,4.088,1.401*j],.138,oak);
    box(x,4.127,.023,.204,.137,2.97,boards);
   }
  }
  box(0,4.199,0,4.509,.149,2.763,boards);
  for(let j of [-1,1]){
   box(0,4.569,j*1.231,4.291,.546,.145,boards);
   box(0,4.938,j*1.228,4.452,.113,.125,timber);
  }
  at(0,0,0,pi/2,()=>s.gable(0,5.147,0,2.631,4.338,.824,oak,tile));
  // Arka yüzde sur yürüyüş yoluna çıkan kol, geçidi kesmez.
  at(2.254,0,-1.676,pi/2,()=>{
   h.steps(0,0,0,1.201,3.669,15,.227,ashlar);
   beam([.632,4.221,.092],[.632,.663,3.363],.084,oak);
   for(let i=0;i<5;i++)box(.632,3.827-.852*i,.119+.804*i,.104,.806,.109,oak);
  });
 }
 function triangle(){
  const pts=[[-2.975,.222],[0,5.317],[2.975,.222]];
  curtain(0,-.517,10.719,4.115,0);
  tower(pts,6.568,2);
  // İki dış kapı kayıtta var, taş plint üzerindeki tam konumları temsili.
  for(let i=0;i<2;i++)edge(pts[i],pts[i+1],()=>{
   at(i?.862:-.862,0,.186,0,()=>{
    p.door(0,.092,0,.954,1.663,true);
    p.arch(0,1.843,.107,1.193,.58,.138,.254,brick);
    for(let j of [-1,1])box(j*.656,.945,.089,.166,1.825,.253,ashlar);
   });
  });
  // Döşeme duvarın sivri ucuna doğru daralır.
  for(let i=0;i<10;i++)box(0,6.584,.492+i*.391,5.146-i*.49,.044,.374,i%2?oak:boards);
  box(0,6.616,1.387,1.303,.051,1.089,timber);
  for(let j=-2;j<=2;j++)box(j*.211,6.659,1.391,.171,.051,1.014,boards);
 }
 function round(){
  // İki sur kolu köşeden 90° ayrılır.
  const r=2.429;
  for(let t of [-1,1])at(0,0,0,t*pi/4,()=>{
   curtain(t*3.946,0,5.941,4.277,0);
  });
  cyl(0,.656,0,r+.184,1.313,reuse,24,r+.085);
  cyl(0,3.739,0,r,4.89,clay,24);
  for(let y of [1.268,5.677,6.094])cyl(0,y,0,r+.121,.177,lightStone,24);
  for(let i=0;i<16;i++)at(0,0,0,(i+.5)*pi/8,()=>{
   for(let j=0;j<3;j++){
    const u=(i+j)%2;
    box(0,.206+.417*j,r+.052,.982,.387,.142,u?ashlar:limestone);
   }
   if(i%2===0)slit(0,4.613,r+.006,.237,.617,ashlar,true);
   if(i%2===1)slit(0,2.402,r+.006,.117,.743,ashlar);
  });
  a.ringwall(0,0,6.374,2.596,16,.721,clay);
  for(let i=0;i<8;i++)at(0,0,0,i*pi/4,()=>box(0,6.841,1.872,.194,1.021,.201,timber));
  s.facetRoof(0,7.313,0,2.42,1.938,16,tile);
  rod([0,9.211,0],[0,9.491,0],.062,0x5c4631,6);
 }
 function petka(){
  // Belediye kaydı penceresiz, dış süslemesiz bir kilise tarif ediyor.
  // Paftadaki dış haçı uygulamıyoruz. Taş sıraları arasında ince tuğla örgüler var.
  const W=4.738,D=6.718,H=2.933,z=D/2;
  box(0,H/2,0,W,H,D,reuse);
  h.both(0,0,W,D,(len,j,side)=>{
   for(let y of [.732,1.543,2.478,2.649])box(0,y,0,len+.041,.108,.113,clay);
   for(let i=0;i<7;i++){
    const w=.249+rnd()*.371,x=(len-.752)*(rnd()-.5);
    if(!(j>0&&!side&&Math.abs(x)<.951))box(x,.368+.759*(i%3),.031,w,.22,.057,pick([limestone,ashlar,baseStone]));
   }
  });
  s.gable(0,H,0,W,D,1.174,reuse,tile,.189);
  // Yuvarlak apsiste açıklık yok.
  at(0,0,-z,pi,()=>{
   const r=1.496,n=9;
   const pt=i=>[r*sin(i*pi/n-pi/2),r*cos(i*pi/n-pi/2)];
   for(let i=0;i<n;i++)edge(pt(i),pt(i+1),L=>{
    box(0,1.133,0,L+.023,2.266,.156,reuse);
    for(let y of [.746,1.541,2.098])box(0,y,.054,L+.082,.102,.109,clay);
   });
   s.facetRoof(0,2.274,0,r+.199,.852,n*2,tile,-pi/2,true);
  });
  p.door(0,.024,z+.079,1.047,1.513,true);
  p.arch(0,1.624,z+.113,1.341,.669,.181,.237,brick);
  for(let t of [-1,1]){
   box(t*.757,.821,z+.126,.176,1.648,.224,limestone);
   box(t*1.867,.421,z+1.332,1.058,.846,2.711,reuse);
   box(t*1.398,.83,z+1.298,.289,.16,2.716,lightStone);
   box(t*2.396,.397,0,.702,.804,D,ashlar);
   box(t*2.412,.812,0,.729,.084,D,lightStone);
  }
  // Basamakların üst kotu dışarıda. Sıfır kotu girişte.
  at(0,0,z+2.683,pi,()=>h.steps(0,0,0,2.529,.818,5,.334,limestone));
 }
 return {'sofia-west-gate':west,'sofia-cardo-gate':cardo,'sofia-triangle':triangle,
  'sofia-round':round,'sofia-petka':petka};
}
