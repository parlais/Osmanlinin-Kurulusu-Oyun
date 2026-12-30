import {stone,baseStone,lightStone,oak,tile,brick,iron,black} from '../geometri.mjs';
const PI=Math.PI,tau=2*PI;
 const {sin,cos,sqrt}=Math;
export function I01(k,p,h,e){
 const {at,box,face,panel,cyl,rnd,pick}=k;
 const {roof,lean,arch,barrel,pot,crate}=p;
 const {archWindow,drum,crenels,towerBox,wall,canopy,belt,panes,both,gallery,portal}=h;
 const {gate}=e;
 function entrance(pege){
  const front=pege?-2.95:-1.1;
  gate(0,front,2.8,3.48,2.58,1.38,6.37,6.31);
  for(const sign of [-1,1]){
   at(0,0,front+sign*1.77,sign>0?0:PI,()=>{
    arch(0,2.59,.085,3.26,1.63,.13,.15,lightStone,true);
    panes(0,4.59,0,3,1.18,.73,1.11,brick,false,false);
    for(const y of [4.35,5.99])box(0,y,0,6.38,.148,.145,brick)
   });
   if(!pege&&sign>0){
    const x=4.87;
    cyl(x,3.6,front,2.31,7.21,stone,10,1.897);
    for(const level of [.34,.49,.81])cyl(x,7.2*level,front,2.37-.414*level,.19,brick,10);
    cyl(x,7.814,front,2.04,1.39,tile,10,.02);
    for(let i=0;i<10;i++)at(x,0,front,tau*(i+.5)/10,()=>archWindow(0,5.69,1.89,.235,.98,baseStone));
   }else{
    const x=sign*4.72;
    towerBox(x,front,3.49,4.03,8.22,4,4,true,true);
    both(x,front,3.49,4.03,()=>{for(const y of [2.75,5.17,6.98])box(0,y,.006,.113,.685,.043,black)})
   }
   if(pege)wall(sign*6,front+.71,sign*7.8,front+.71,3.45,.76,3);
   else wall(sign*5.37,front-.28,sign*4.73,-6.77,5.895,1.1,7);
  }
  if(pege){
   roof(0,6.31,front,6.65,3.77,1.791,.22);
   gate(0,2.29,2.29,1.27,1.71,1.12,4.15,3.34);
   crenels(0,2.29,3.37,4.14,1.184,6,2,.484,true);
   for(const side of [-1,1]){
    wall(1.96*side,2.29,7.65*side,2.29,2.951,1.02,7);
    at(side*1.33,0,4.97,PI/2,()=>{
     for(const x of [-.976,.976])gate(x,0,1.44,.247,.34,.56,1.96,1.39);
     box(0,1.464,0,4.19,.18,.29,lightStone)
    })
   }
   box(0,1.106,4.96,2.85,.24,4.1,stone);
   for(let j=0;j<8;j++)box(0,1.244-j*.153,2.82-j*.309,2.48,.156,.32,stone)
  }else{
   crenels(0,front,6.31,6.18,3.43,8,4,.523,true);
   for(const sign of [-1,1])at(sign*1.34,0,front+1.42,sign*1.215,()=>{
    for(let i=0;i<6;i++)box(-sign*(i+.5)*.21,1.335,0,.204,2.67,.125,oak);
    for(const y of [.34,1.4,2.422])box(-sign*.628,y,.085,1.26,.111,.046,iron)
   });
  }
  box(0,.049,front,3,.096,5,baseStone)
 }
 // I01'deki açık kesit, enine 12 ve boyuna 28 sütuna tamamlanır.
 // Buradaki her birim 10 m. Tek tek başlık tipleri temsili.
 function cistern(){
  box(0,.021,0,6.5,.042,14,baseStone);
  box(0,.06,0,6.31,.041,13.81,0x265556);
  for(const q of [[-3.152,.612,0,.18,1.196,14],[0,.612,-6.9,6.5,1.196,.197],
   [3.152,.612,-5.49,.18,1.196,2.989],[3.152,.131,1.39,.18,.124,11.18],
   [0,.131,6.926,6.48,.124,.141]])box(...q,brick);
  for(let i=0;i<12;i++)for(let j=0;j<28;j++){
   const x=(i-5.5)*.486,z=(j-13.5)*.478;
   const m=pick([lightStone,lightStone,stone]);
   const a=(i+j)%4===0;
   box(x,.126,z,.155,.103,.155,baseStone);
   cyl(x,.536,z,.051,.724,m,8,.044,false);
   cyl(x,.891,z,.057,.107,lightStone,a?8:6,.092,false);
   box(x,.961,z,.184,.052,.184,m);
   if(j>22||i>=9){
    cyl(x,.187,z,.074,.028,lightStone,8,.059,false);
    for(let t=0;t<4;t++)at(x,.896,z,t*PI/2,()=>box(0,0,.063,.032,.054,.041,m));
   }
   // Küresel kubbe yerine dört koldan birleşen tuğla tonoz.
   if(i===11||j===27||j>20&&i>31-j)continue;
   const q=(a,b)=>{
    const u=.5-.5*cos(PI*a/6),v=.5-.5*cos(PI*b/6);
    const inner=Math.min(Math.abs(2*u-1),Math.abs(2*v-1));
    return [x+u*.486,.98+.22*sqrt(1-inner**2),z+v*.478]
   };
   for(let a=0;a<6;a++)for(let b=0;b<6;b++){
    const u=a/6,v=b/6,w=(a+1)/6,l=(b+1)/6;
    const pts=[q(a,b),q(a,b+1),q(a+1,b+1),q(a+1,b)];
    const uv=[[u,v],[u,l],[w,l],[w,v]];
    if(a+b===5){pts.push(pts.shift());uv.push(uv.shift())}
    face(...pts,brick,uv)
   }
   if(i===10||j===20||i>=30-j){
    arch(x+.243,.971,z+.478,.46,.222,.036,.089,brick,false,false,8);
    at(x+.486,0,z+.239,PI/2,()=>arch(0,.971,0,.46,.222,.036,.089,brick,false,false,8))
   }
  }
 }
 function nave(x,z,w,d,y){
  box(x,y/2,z,w,y,d,stone);
  belt(x,z,w,d,[.54,y*.47,y-.32],brick);
  roof(x,y,z,w+.159,d+.227,1.178,.5);
  for(const a of [-1,1])at(x+a*w/2,0,z,a*PI/2,()=>panes(0,1.1,0,5,d*.182,.403,1.44,brick,false,true))
 }
 function cupola(x,z,y,r,high){
  drum(x,y,z,r,high,12,brick,lightStone,true);
  canopy(x,y+high,z,r*1.083,r*.803,false,false,20);
  for(let j=0;j<12;j++)at(x,y,z,j*tau/12,()=>box(0,high*.51,r,.093,high,.128,lightStone))
 }
 function apse(x,z,r,h){
  cyl(x,h/2,z,r,h,stone,14);
  for(const y of [.39,h*.45,h-.24])cyl(x,y,z,r+.04,.135,brick,14);
  cyl(x,h+.39,z,r+.178,.913,tile,14,.072);
  for(let i=0;i<7;i++)at(x,0,z,PI*2*(i-3.5)/14,()=>archWindow(0,h*.49,r*.985,.352,h*.364,brick,false,true))
 }
 function apostles(){
  nave(0,0,4.94,13.73,4.86);
  at(0,0,0,PI/2,()=>nave(0,0,4.91,13.23,4.9));
  for(let i=0;i<4;i++)at(0,0,0,i*PI/2,()=>{
   cupola(0,4.3,5.372,1.63,1.45);
   box(3.78,1.52,3.8,2.9,3.04,2.85,stone);
   roof(3.78,3.02,3.8,3.101,3.04,.722,.13);
   if(i===2){apse(0,6.273,1.581,4.07);return}
   portal(0,0,6.88,1.66,2.938);
   panes(0,3.491,6.869,3,.81,.445,1.044,brick,true)
  });
  box(0,5.767,0,4.853,1.64,4.843,brick);
  cupola(0,0,6.49,2.332,1.837);
  for(const s of [-1,1])wall(s*5.31,3.18,s*5.31,6.201,1.94,.321,5,1.12)
 }
 function pammakaristos(){
  nave(-2.28,-1.48,5.962,7.979,4.31);
  cupola(-2.24,-1.66,4.882,2.04,1.817);
  nave(2.493,-.748,3.575,9.288,3.443);
  cupola(2.46,.095,4.13,1.443,1.669);
  for(const x of [1.52,2.493,3.47])apse(x,3.715,x===2.493?.771:.587,x===2.493?3.19:2.56);
  apse(4.2,.067,1.253,2.71);
  gallery(-2.174,0,3.976,5.993,2.417,5,true,false);
  lean(-2.174,2.379,3.339,6.25,1.69,.557);
  portal(-2.18,0,2.546,1.51,2.381);
  panes(-2.18,3.198,2.541,3,.881,.43,1,brick,true);
  for(const x of [-4.66,-.238]){cyl(x,2.693,3.266,.7,.574,brick,12);canopy(x,2.976,3.266,.843,.571,false)}
 }
 function vault(){
  box(0,.162,0,9.67,.324,10.44,stone);
  box(0,2.77,-4.662,9.65,5.18,1.063,stone);
  for(const a of [-1,1])box(a*4.49,2.78,0,.738,5.212,10.31,stone);
  for(let i=-1;i<2;i++)for(let j=-2;j<3;j++){
   const x=i*4.165,z=j*2.031+.527;
   box(x,1.325,z,.763,2.19,.768,stone);
   box(x,2.512,z,.942,.24,.937,lightStone);
   if(i!==0){
    const u=x*.5;
    arch(u,2.59,z,3.597,1.81,.279,.573,brick,false,false,14);
    if(j===2)continue;
    for(let step=0;step<12;step++){
     const q=t=>[u+1.934*cos(PI*t/12),2.635+1.867*sin(PI*t/12)];
     const A=q(step),B=q(step+1);
     panel([...A,z],[...B,z],[...B,z+2.03],[...A,z+2.03],brick)
    }
   }
  }
  for(let i=-2;i<=2;i++)box(i*1.84,4.73,0,1.86,.421,9.8,stone);
  for(let i=0;i<15;i++){
   const x=pick([-3.281,3.295]),z=4.101-.559*i;
   if(i%3===1)pot(x,.325,z,.91);else if(i%2)barrel(x,.32,z,.772);else crate(x,.32,z,.614)
  }
  for(let j=0;j<9;j++)box(-4.45,5.48,-3.99+j,.51,.4+rnd(),.94,baseStone)
 }
 return [()=>entrance(true),()=>entrance(false),cistern,apostles,pammakaristos,vault]
}
