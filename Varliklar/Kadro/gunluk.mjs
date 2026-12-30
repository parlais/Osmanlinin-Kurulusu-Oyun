import {mix,clamp,tau} from './dokum.mjs';

const oak=0x875128,honey=0xbb803d,hide=0x62351e,dark=0x372219,gilt=0xd0a055,
 steel=0x71665c,paper=0xe4c794,rope=0xb08652,wax=0x8a281f;
const offset=([x,y,z],u,v,w)=>[x+u,y+v,z+w];
const middle=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));

// Paftanın aynı sütunundan örnek alan kalın, köşeleri yuvarlatılmış cilt,
// çanta ya da katlanmış kumaş. Yan kalınlık ve arka yüz de gerçek hacimdir.
function casework(p,b,center,w,h,d,color,tx,ty,angle=0,curved=false){
 const [x,y,z]=center;
 const small=p.small;
 b.surface('gear',color,small?12:20,small?5:9,(a,v)=>{
  const sa=Math.sin(a),ca=Math.cos(a);
  const k=curved?.59:.25;
  const radius=v===0||v===1?.01:v<=.15||v>=.84?.91:1;
  const localX=w*.5*Math.sign(sa)*Math.pow(Math.abs(sa),k)*radius;
  const localY=h*(v-.5),localZ=d*.5*Math.sign(ca)*Math.pow(Math.abs(ca),k)*radius;
  const x1=localX*Math.cos(angle)+localY*Math.sin(angle);
  const y1=localY*Math.cos(angle)-localX*Math.sin(angle);
  return [x+x1,y+y1,z+localZ,p.axis+tx+x1*.93,ty+y1*.94,clamp(ca*2),color,.91+.09*Math.sin(v*Math.PI)]
 });
}
function satchel(p,b){
 const {rod,block,ring,egg,surface}=b;
 const [x,y,w,h]={
  mihal:[-67,384,90,101],sinan:[80,384,79,114],ayse:[65,366,53,54],
  'bayezid-pasa':[51,382,53,61],turahan:[-69,378,52,61]
 }[p.id];
 const size=w>70?.99:.81;
 const s=Math.sign(x),z=67;
 if(!['ayse','turahan'].includes(p.id)){
  const points=[[-s*45,p.shoulderTop-2,7],[-s*44,p.shoulderTop+16,42],[-s*23,p.shoulderTop+74,58],
   [s*6,p.beltTop-15,62],[s*22,p.beltTop+26,65],[x*.79,y-h*.42,67]];
  surface(null,hide,2,5,(_,v,j,u)=>{
   const [x1,y1,z1]=points[j];return [x1+(u-.5)*13*size,y1,z1,0,0,0,hide,u===.5?1.13:.7]
  },false);
  const back=[points[0],[-s*44,p.shoulderTop+15,-42],[-s*39,p.shoulderTop+59,-53],[s*11,p.beltTop-23,-56],[s*63,p.beltBase,-43],[s*(p.waist+9),p.beltBase+21,5],[x,y-h*.4,60]];
  surface(null,hide,2,6,(_,v,j,u)=>{
   const [x1,y1,z1]=back[j];return [x1+(.5-u)*13*size,y1,z1,0,0,0,hide,u===.5?1.12:.75]
  },false)
 }
 if(p.id==='ayse')block(x,y,z,w,h,23,hide,[0,0,.12]);
 else casework(p,b,[x,y,z],w,h,37,hide,x,y,-s*.10,true);
 const hz=86;
 rod([x-10,y-3,hz],[x-9,y+17,hz+1],5,hide,.86,6);
 ring(x-10,y+3,hz+3,6,6,1.8,gilt,null,10,true);
 egg(x-10,y+16,hz+3,2.2,2.2,2,gilt,null,6,true);
}
function manuscript(p,b){
 const {block,egg,ring,rod}=b;
 const [side,x,y,w,h,angle]={
  davud:[1,49,265,69,96,.19],'ali-kuscu':[1,67,303,60,96,-.09],
  idris:[-1,-65,382,96,78,.12],hurrem:[-1,-63,359,89,83,.16],
  zehra:[1,75,265,70,128,-.10],student:[1,68,325,52,82,-.05]
 }[p.id];
 const q=side<0?p.left:p.right;
 const z=q[2]-34,color=p.id==='student'||p.id==='zehra'?0x58331f:0x6a2823;
 block(x,y,z,w-5,h-6,24,paper,[0,0,angle]);
 block(x,y,z-13,w,h,4,color,[0,0,angle]);
 block(x-side*(w*.5-4),y+side*angle*w*.5,z,8,h,27,color,[0,0,angle]);
 if(p.id==='ali-kuscu')block(x,y,z+13,w,h,4,color,[0,0,angle]);
 else casework(p,b,[x,y,z+14],w,h,6,color,x,y,angle);
 if(p.id==='idris'||p.id==='zehra'){
  const t=p.id==='idris'?wax:gilt;
  egg(x,y,z+19,9,9,3,t,null,8,true);
  ring(x,y,z+21,6,6,.9,gilt,null,10,true)
 }else if(p.id==='ali-kuscu'){
  ring(x+4,y,z+17,13,18,1.8,gilt,null,12,true);
  egg(x+4,y,z+18,5,7,2,gilt,null,6,true);
 }
}
function scroll(p,b){
 const {rod,ring}=b;
 const [s,dx,dy,dz,r]={
  mihal:[-1,43,21,32,13],'candarli-ali':[1,26,45,9,12],
  'candarli-halil':[-1,43,-38,10,13],'haci-ivaz':[1,-37,52,21,16],
  'mimar-sinan':[1,-29,78,23,16],'piri-reis':[1,-26,83,10,18]
 }[p.id];
 const q=s<0?p.left:p.right;
 const at=t=>offset(q,t*dx,t*dy,t*dz-4);
 rod(at(-1.08),at(1.03),r,paper,1,12);
 for(const t of [-1.08,1.03]){
  const d=Math.sign(t);
  rod(at(t),at(t+.012*d),r*.84,oak,1,12);
  rod(at(t+.012*d),at(t+.02*d),r*.67,paper,1,12);
  rod(at(t+.02*d),at(t+.03*d),r*.44,hide,1,10);
 }
 for(const t of [-.55,-.48])rod(at(t),at(t+.06),r+1.5,t<-.5?hide:oak,1,10)
}
function square(q,b,short=false){
 const {rod,block,egg}=b;
 const points=short?[offset(q,-77,26,0),q,offset(q,32,104,3)]:
  [q,offset(q,47,-72,-3),offset(q,92,36,5),q];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],t=points[i],size=Math.hypot(t[0]-a[0],t[1]-a[1]);
  const tilt=-Math.atan2(t[1]-a[1],t[0]-a[0]);
  block(...middle(a,t,.5),size+7,short?15:14,6,honey,[0,0,tilt]);
  rod(offset(a,0,0,3.5),offset(t,0,0,3.5),1,oak,1,4);
  egg(...offset(t,0,0,4),2.5,2.5,2.3,gilt,null,6,true);
  if(short)for(let j=1;j<=6;j++){
   const center=middle(a,t,j/7);
   block(...offset(center,0,0,4),1,j%3?4:7,1,hide,[0,0,tilt])
  }
 }
}
function astrolabe(p,b){
 const {egg,ring,rod,surface}=b;
 const [x,y,z]=p.left,cy=y+113;
 ring(x,y+21,z,15,15,2.5,gilt,null,12,true);
 rod([x,y+34,z],[x,cy-50,z],4,gilt,1.9,6,true);
 egg(x,cy,z,56,56,7,0x805421,null,14,true);
 surface('gear',0xc89548,28,8,(a,v)=>{
  const rx=Math.sin(a)*(1+v*54),ry=Math.cos(a)*(1+v*54);
  return [x+rx,cy+ry,z+8-3*v*v,p.axis-29+rx,455+ry,1]
 });
 for(const radius of [37,54])ring(x,cy,z+6,radius,radius,1.8,gilt,null,22,true);
 rod([x-43,cy+16,z+10],[x+43,cy-16,z+10],2.2,gilt,1,7,true);
 egg(x,cy,z+12,6,6,4,gilt,null,7,true)
}
function rolledRope(p,b,yarn=false){
 const {ring,rod,pipe}=b;
 const [x,y,z]=p.id==='yusuf'?[72,354,65]:yarn?p.right:p.left;
 const count=p.small?4:yarn?8:7;
 const length=yarn?62:p.id==='yusuf'?71:78;
 const color=yarn?0x7c241f:rope;
 for(let i=0;i<count;i++){
  const dx=(i-count*.45)*3,dy=length+(i%3)*5;
  const a=Math.sin(i*2.4)*.17;
  ring(x+dx,y+dy,z+(i%4)*5,33-i*.7,length,4.1,i%2?color:yarn?0x912f24:0x9c7244,[a*.56,.1+i*.083,a],p.small?12:16)
 }
 const a=[x+16,y+1,z+19];
 pipe([a,offset(a,17,11,1),offset(a,20,55,6),offset(a,15,102,4),offset(a,24,144,6)],3.5,color,5);
}
function tradeTools(p,b){
 const {rod,block,egg,ring,pipe}=b;
 const {id,left:L,right:R}=p;
 if(['ali','niko','marko'].includes(id)){
  const v=id==='ali'?29:id==='niko'?-17:-7;
  const tip=offset(L,v,85,13);
  rod(offset(L,-v*.41,-43,-7),tip,7.6,oak,1.22,8);
  rod(middle(L,tip,.78),tip,10.4,hide,1,8);
  if(id==='ali'){
   block(...tip,58,29,31,steel,[.15,.35,.32]);
   block(...offset(tip,24,-8,-7),11,30,32,0x8b7970,[.15,.35,.32]);
   block(...offset(tip,-22,7,8),15,21,26,0x504440,[.15,.35,.32])
  }else if(id==='marko'){
   rod(offset(tip,-30,-6,0),offset(tip,30,6,0),20,oak,1,11);
   for(const s of [-1,1])rod(offset(tip,s*24,s*5,0),offset(tip,s*28,s*6,0),21,hide,1,9);
   block(64,398,67,13,154,7,honey,[0,0,.02]);
   for(let i=1;i<15;i++)block(68,321+i*10,71,i%3?5:8,1.2,1,dark)
  }else{
   rod(offset(tip,0,-14,0),offset(tip,0,14,0),14,steel,1,9,true);
   block(...offset(tip,25,-3,0),49,23,12,steel,[0,0,.14],true);
   block(...offset(tip,49,-9,0),17,40,7,0x99887b,[0,0,-.1],true);
  }
 }
 if(id==='haci-ivaz'||id==='mimar-sinan')square(L,b);
 if(id==='hasan'){
  square(R,b,true);
  rod(L,offset(L,1,134,3),1.2,dark,1,5);
  ring(...offset(L,1,128,3),5,6,1.8,gilt,null,10,true);
  egg(...offset(L,1,141,3),11,10,11,gilt,null,8,true);
  rod(offset(L,1,144,3),offset(L,1,180,3),12,gilt,.1,10,true);
 }
 if(id==='piri-reis'){
  for(const s of [-1,1])rod(L,offset(L,s*23,104,13),3.4,gilt,.17,7,true);
  rod(offset(L,-10,39,5),offset(L,10,39,5),2,gilt,1,6,true);
  ring(...offset(L,0,6,2),6,7,1.7,gilt,null,9,true)
 }
 if(id==='eleni'){
  const at=t=>offset(L,-t*.08,t,5);
  rod(at(-56),at(193),4,honey,.68,9);
  egg(...at(96),19,43,18,0xe4cb9e,[0,0,-.08],12);
  for(let i=0;i<7;i++){
   const d=i*9-27;
   ring(...at(96+d),18.6-d*d*.005,18.6-d*d*.005,1.6,0xcda979,[Math.PI/2,0,.16],9)
  }
  for(const d of [44,145])rod(at(d),at(d+6),10,honey,1.1,9);
  rolledRope(p,b,true)
 }
 if(id==='zehra'){
  const top=[-25,318,65],end=[-45,413,73];
  ring(...top,9,10,2.4,gilt,null,10,true);
  rod(top,end,10,0xa17137,1,10,true);
  for(const t of [.09,.17,.8,.95])rod(middle(top,end,t),middle(top,end,t+.055),13,gilt,1,9,true)
 }
 if(id==='ester'){
  const q=offset(L,14,35,-3);
  block(...q,78,65,5,paper,[0,0,-.4]);
  pipe([offset(q,-23,-41,4),offset(q,1,0,4),offset(q,46,-10,4)],1.2,oak,5);
  egg(...offset(q,2,1,5),10,10,3,wax,null,8)
 }
 if(id==='barbaros'){
  const at=t=>offset(L,t*53,-t*66,t*7);
  rod(at(-.74),at(1),7,0x94632d,1.1,9,true);
  for(const t of [-.72,.54,.72,.94])rod(at(t),at(t+.08),10,gilt,1,9,true);
  egg(...at(1.03),14,15,13,gilt,null,9,true);
 }
}
function purse(p,b){
 const {ring,rod,surface,egg}=b;
 const [x,y,z]=p.id==='nilufer'?p.left:[-34,316,67];
 const color=p.id==='nilufer'?0x722622:0x7b5636;
 const line=t=>[x,y+t,z+4];
 for(const s of [-1,1])rod([x+s*7,y,z],[x+s*4,y+47,z+3],1.8,gilt,1,5);
 const widths=[6,14,11,19,28,32,33,31,22,.7];
 surface(null,color,14,widths.length-1,(a,v,j)=>{
  const w=widths[j]+(1-v)*2*Math.sin(a*6);
  return [x+w*Math.sin(a),y+43+v*74,z+4+w*.8*Math.cos(a),0,0,0,color,.91+.1*Math.cos(a*7)]
 });
 ring(...line(54),14,12,2.4,gilt,[Math.PI/2,0,0],12);
 rod([x,y+54,z+19],[x,y+124,z+34],1.5,gilt,1,5);
 egg(x,y+124,z+34,4,4,4,gilt,null,6,true);
 rod([x,y+127,z+34],[x+2,y+150,z+35],2,gilt,2.8,6)
}
function sheaf(p,b){
 const {rod,egg,surface,ring}=b;
 const herbs=p.id==='meryem',s=p.id==='farmer'?-1:1;
 const q=s<0?p.left:p.right;
 const count=herbs?12:p.small?10:14;
 const seed=herbs?0x87913b:0xe3b559;
 for(let i=0;i<count;i++){
  const phase=i*2.4,u=Math.cos(phase),v=Math.sin(phase);
  const top=offset(q,s*(23+u*38),-87+v*29+(i%3)*7,v*17);
  const at=offset(q,u*9,-6,v*9);
  const end=offset(q,-s*17+u*17,61+12*v,v*9);
  const stalk=herbs?0x546431:i%2?0xae7c2e:0xc89a48;
  rod(end,at,2.3,stalk,.92,4);rod(at,top,2.2,stalk,.56,4);
  if(herbs){
   for(const side of [-1,1]){
    const leaf=middle(at,top,.68+side*.15);
    egg(...offset(leaf,7*side,0,0),6,15,3,i%2?0x435323:0x677739,[0,.3,side*.67],5)
   }
   egg(...top,5,5,4,i%3?0xd8a62a:seed,null,5)
  }else{
   const peak=offset(top,s*(7+u*7),-22,v*4);
   rod(top,peak,4.6,seed,.13,5);
   for(const side of [-1,1])rod(offset(top,side*1,4,0),offset(peak,5*side,-7,0),1.4,seed,.08,3)
  }
 }
 ring(...offset(q,0,13,0),13,11,2.4,hide,[Math.PI/2,0,0],9);
 if(p.id==='selma'){
  ring(-42,372,68,12,13,2.4,gilt,null,13,true);
  rod([-42,327,59],[-42,361,68],2.8,hide,1,5);
  for(const i of [-1,0,1]){
   const top=[-42+i*8,383,69],end=offset(top,i*3,42+i*7,3);
   rod(top,end,2,gilt,1,6,true);
   rod(end,offset(end,5,-1,0),2.3,gilt,1,6,true)
  }
 }
 if(herbs){
  const pot=offset(p.left,4,42,5);
  egg(...pot,24,27,24,0x754323,null,11);
  rod(offset(pot,0,-15,0),offset(pot,0,-39,0),10,0x744529,.88,9);
  ring(...offset(pot,0,-37,0),10,10,2.2,honey,[Math.PI/2,0,0],10);
  purse(p,b)
 }
}
function pack(p,b){
 const {surface,rod,block,pipe}=b;
 const w=128,h=241;
 // Birbirinin üstüne geçen söğüt şeritlerin rengi ve örgüsü paftadaki
 // sepetin omuz ile baş arasındaki açıkta kalan kısmından örneklenir.
 const section=(a,v)=>{
  const x=Math.sin(a),z=Math.cos(a);
  const k=.93+.07*(1-v);
  return [Math.sign(x)*Math.pow(Math.abs(x),.32)*w*k,47+v*h,-111+Math.sign(z)*Math.pow(Math.abs(z),.42)*54*k]
 };
 surface('gear',0x9d703d,20,13,(a,v,j)=>{
  const q=section(a,v);
  const f=j%2?.975:1;
  return [q[0]*f,q[1],q[2]*f,p.axis-96+21*Math.sin(a*7),53+85*(.5+.49*Math.sin(v*18)),.95,0x906836,.85+(j%2)*.14]
 });
 block(0,50,-111,244,9,99,0x5f3f24);
 block(0,285,-111,221,10,94,hide);
 for(const h of [0,.17,.94]){
  b.ring(0,47+h*241,-111,129-9*h,56,4.6,rope,[Math.PI*.5,0,0],13)
 }
 for(const s of [-1,1]){
  const path=[[s*89,44,-152],[s*90,46,-77],[s*67,115,-37],
    [s*61,139,3],[s*64,167,38],[s*72,213,49],[s*76,258,27],[s*77,286,-46],[s*83,278,-150]];
  for(let i=1;i<path.length;i++)rod(path[i-1],path[i],7.3,hide,1,5);
  block(s*71,207,54,17,14,5,gilt,null,true);
  rod(path[0],path.at(-1),5,rope,1,5);
 }
}
export function belongings(p,b){
 const {id}=p;
 if(['mihal','ayse','sinan','bayezid-pasa','turahan'].includes(id))satchel(p,b);
 if(['davud','ali-kuscu','idris','hurrem','zehra','student'].includes(id))manuscript(p,b);
 if(['mihal','candarli-ali','candarli-halil','haci-ivaz','mimar-sinan','piri-reis'].includes(id))scroll(p,b);
 if(['kemal-reis','yusuf','sailor'].includes(id))rolledRope(p,b);
 if(id==='ali-kuscu')astrolabe(p,b);
 if(id==='nilufer')purse(p,b);
 if(['meryem','selma','farmer'].includes(id))sheaf(p,b);
 if(id==='porter')pack(p,b);
 if(id==='ayse'){
  const q=offset(p.left,4,15,-11);
  casework(p,b,q,65,194,57,0xc28739,-92,404,.25,true);
  b.rod(offset(q,-5,-72,0),offset(q,41,-63,0),27,honey,1,11)
 }
 tradeTools(p,b)
}
