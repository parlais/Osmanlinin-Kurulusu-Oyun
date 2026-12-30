// Almaşık kesme taş, sivri kemer, köşeli minare ve avlu parçaları.
// Koyu bazalt sıralarını kırmızı tuğlalı Anadolu revaklarından ayır.
import {stone,baseStone,lightStone,slate,brass,black} from '../../geometri.mjs';
export const basalt={...stone,base:0x504746,tint:0x645a56,size:2.49};
export const bone={...lightStone,base:0xf3e2c1,tint:0xfffcff,size:2.61};
export const sand={...stone,base:0xca9e70,tint:0xe4c59e};
export const lapis=0x236673;
const {PI,sin,cos,abs,min}=Math;
export function syrian(k,p,h,m){
 const {box,cyl,at,face}=k;
 // Sivri kemerin iki yüzünde kilit taşı dahil almaşık taş örgü.
 function arc(x,y,z,w,r,t=.137,depth=.19,dark=basalt,n=11,point=.205){
  const leg=(j,s,d)=>{
   const a=j*PI/n;
   return [x-(w*.5+s)*cos(a),y+(r+s)*sin(a)*(1-point*abs(cos(a))),z+d*depth*.5]
  };
  for(let j=0;j<n;j++){
   const col=(j+(n>>1))%2?bone:dark;
   for(const d of [1,-1])face(leg(j,0,d),leg(j+1,0,d),leg(j+1,t,d),leg(j,t,d),col);
   face(leg(j,0,-1),leg(j,0,1),leg(j+1,0,1),leg(j+1,0,-1),col);
   face(leg(j,t,-1),leg(j,t,1),leg(j+1,t,1),leg(j+1,t,-1),col)
  }
 }
 function bands(x,z,w,d,y,h,n,depth=.097,col=basalt){
  for(let j=0;j<n;j++)box(x,y+(j+.5)*h/n,z,w+.041,depth,d+.041,col)
 }
 function slit(x,y,z,w=.22,H=.55,rim=baseStone){
  box(x,y,z+.014,w+.104,H+.086,.077,rim);
  box(x,y,z+.058,w,H,.053,black);
  box(x,y-H*.54,z+.063,w+.174,.067,.117,bone)
 }
 function gate(x,y,z,w,H,opts={}){
  const {recess=false,style=basalt}=opts;
  const pier=w*.31,opening=w*.72,spring=H*.537;
  at(x,y,z,0,()=>{
   box(0,H*.5,0,w*1.46,H,.242,bone);
   for(const s of [-1,1]){
    box(s*w*.667,H*.5,.157,.122,H,.131,sand);
    box(s*w*.566,H*.46,.158,.049,H*.89,.086,style);
    for(let j=0;j<6;j++)box(s*(opening+pier)*.5,spring*(j+.5)/6,.236,pier,spring/6,.248,j%2?bone:style)
   }
   box(0,H,.067,w*1.56,.133,.373,bone);
   box(0,H*.918,.163,w*1.16,.081,.065,style);
   box(0,spring*.5,.155,opening,spring,.087,black);
   const rise=H*.267;
   for(let i=0;i<10;i++){
    const a=i*PI/10,b=(i+1)*PI/10;
    const v=u=>[-cos(u)*opening*.51,spring+rise*sin(u)*(1-.205*abs(cos(u))),.222];
    face([0,spring,.222],v(a),v(b),null,black)
   }
   arc(0,spring,.266,opening,rise,pier*.68,.212,style);
   if(!recess)p.door(0,.057,.221,opening*.869,spring*.96,true,true);
   for(const s of [-1,1]){
    box(s*w*.369,H*.815,.186,.162,.162,.087,lapis,0);
    cyl(s*w*.369,H*.815,.221,.051,.045,brass,6)
   }
  })
 }
 function walk(w,n,H,depth=1,striped=true,double=false){
  const bay=w/n,r=bay*.43,base=H*.99-min(.7,r)-.132;
  for(let j=0;j<=n;j++){
   const x=bay*(j-n*.5);
   box(x,.117,0,.34,.234,.323,baseStone);
   cyl(x,base*.5,0,.122,base,lightStone,8,.104,false);
   box(x,base-.035,0,.334,.168,.344,bone)
  }
  for(let j=0;j<n;j++){
   const x=bay*(j-(n-1)/2);
   arc(x,base,0,bay-.211,min(.7,r),.118,.267,striped?basalt:sand,striped?9:7);
  }
  box(0,H+.025,-depth*.5+.14,w+.265,.19,depth+.038,stone);
  if(double){
   for(let j=0;j<n*2;j++){
    const x=bay*(j*.5+.25-n/2);
    box(x-bay*.25,H+.402,0,.105,.597,.168,bone);
    const a=i=>[x-(bay*.25-.037)*cos(i*PI/6),H+.516+.261*sin(i*PI/6),.083];
    for(let i=0;i<6;i++){
     const u=a(i),v=a(i+1);
     face(u,v,[v[0],H+.836,.083],[u[0],H+.836,.083],bone)
    }
   }
   box(0,H+.427,-.198,w,.64,.122,0x53412c);
   box(0,H+.89,-depth*.5+.154,w+.252,.154,depth+.06,baseStone)
  }
 }
 function pinnacle(x,y,z,H,r=.52,square=false){
  at(x,y,z,0,()=>{
   const n=8;
   const step=(a,h,m=1,col=stone,top=m)=>{
    const w=r*m;
    if(square)box(0,a,0,w*2,h,w*2,col);
    else cyl(0,a,0,w,h,col,n,r*top)
   };
   step(H*.346,H*.692,1,stone,.946);
   for(const v of [.10,.34,.59,.67])step(H*v,.092,1.065,baseStone);
   for(let i=0;i<4;i++)at(0,0,0,i*PI/2,()=>{
    for(const f of [.216,.469])slit(0,H*f,r*(square?1:.914),r*.38,H*.118)
   });
   step(H*.707,H*.058,1.386,bone);
   step(H*.748,H*.058,1.324,basalt);
   step(H*.836,H*.14,.68,bone);
   step(H*.909,.119,.867,baseStone);
   cyl(0,H*.95,0,r*.883,H*.089,slate,8,r*.21);
   h.finial(0,H,0,.57)
  })
 }
 // Geniş dikdörtgen avlunun kapısı üç taraftaki revakların karşısındadır.
 function court(w,d,H,front,rows,striped=true){
  const center=front-d*.5;
  box(0,.093,center,w,.186,d,lightStone);
  for(const x of [-1,1]){
   box(x*(w/2-.148),H*.5,center,.296,H,d,stone);
   box(x*(w/2-.148),H,center,.46,.118,d+.081,baseStone);
   at(x*(w/2-1.29),.18,center-.48,-x*PI/2,()=>walk(d-1.45,rows,H-.27,1.1,striped))
  }
  box(0,H*.5,front-.13,w,H,.26,stone);
  box(0,H,front-.13,w+.094,.162,.411,bone);
  at(0,.18,front-1.32,PI,()=>walk(w-2.58,rows+2,H-.27,1.12,striped));
  for(const v of [-1,1])for(let j=1;j<4;j++)slit(v*(1.2+(w*.5-1.72)*j/4),H*.54,front,.27,.569);
  gate(0,0,front+.022,1.63,H*1.14)
 }
 return {arc,bands,slit,gate,walk,pinnacle,court}
}
