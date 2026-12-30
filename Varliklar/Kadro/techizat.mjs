import {mix,clamp,tau} from './dokum.mjs';

const oak=0x744523,dark=0x372316,hide=0x653920,copper=0xb27b3f,brass=0xd9ab5e,iron=0x888073;
const shift=([x,y,z],u,v,w)=>[x+u,y+v,z+w];

// Kalkanın ön yüzü paftada kısmen dönük. Geometri üzerinde de kol etrafında
// aynı yöne yatırılır. Arka tabla ve deri kol tutamağı ayrı hacimlerdir.
function shield(p,b){
 const {rod,ring,egg,surface}=b;
 const bronze=p.id==='timurtas',large=p.id==='guard';
 const [x,y,z]=p.right;
 const radius=bronze?68:large?91:87;
 const a=bronze?.75:.95,dx=Math.cos(a),dz=Math.sin(a);
 const cx=x-(bronze?34:16),cy=y+(large?7:bronze?-16:31),cz=z+26;
 const color=bronze?0xb68341:0x744529;
 const local=(u,v,d)=>[cx+dx*u+dz*d,cy+v,cz+dx*d-dz*u];
 const rows=[[1,23],[.22,22],[.5,18],[.83,12],[.99,10],[1,4],[.99,-2],[.95,-4],[.4,3],[0,4]];
 const turn=bronze?[82,408]:large?[102,382]:[91,446];
 surface('gear',color,large?16:26,rows.length-1,(t,v,j)=>{
  const r=j===0?1:rows[j][0]*radius,d=rows[j][1];
  const u=r*Math.sin(t),h=r*Math.cos(t);
  const front=j<6;
  const [x1,y1,z1]=local(u,h,d);
  const shade=front?1:.75+.13*Math.cos(u*.19);
  return [x1,y1,z1,p.axis+turn[0]+u*(large?.49:.57),turn[1]+h*.97,front?1:0,color,shade]
 });
 ring(...local(0,0,9),radius-2,radius-2,3.6,bronze?brass:iron,[0,a,0],large?14:22,true);
 egg(...local(0,0,24),radius*.21,radius*.22,radius*.21,bronze?brass:0x92673b,[0,a,0],large?6:10,true);
 if(!large){
  ring(...local(0,0,22),radius*.23,radius*.23,2.5,copper,[0,a,0],14,true);
  for(let i=0;i<10;i++){
   const t=i*tau/10;
   egg(...local(Math.sin(t)*radius*.93,Math.cos(t)*radius*.93,12),2.5,2.5,2.5,brass,null,5,true);
  }
 }
 rod([x,y,z],local(-15,0,1),5,dark,1,5);
 rod(local(-22,0,-10),local(22,0,-10),4,dark,1,6)
}
function spear(p,b){
 const {rod,pipe,egg}=b;
 const q=p.id==='guard'?p.left:p.right;
 const [x,y,z]=q,s=p.id==='guard'?-1:1;
 const at=h=>[x+(h-y)*.015*s,h,z+(h-y)*.021];
 const h=p.id==='guard'?15:5;
 rod(at(p.floor-.33),at(h+99),6.2,oak,.9,9);
 rod(at(h+118),at(h+82),7.2,iron,.86,8,true);
 rod(at(h+85),at(h+66),5.5,iron,2.13,5,true);
 rod(at(h+66),at(h),11.7,iron,.04,5,true);
 if(!p.small){
  for(const v of [100,107,114])rod(at(h+v),at(h+v+4),7.7,copper,1,7,true);
  for(let i=0;i<5;i++)rod(at(h+116),shift(at(h+182),7*Math.sin(i*1.4),i%2*6,7*Math.cos(i*1.4)),3,0x7a211c,1.36,5)
 }
}
function sword(p,b){
 const {rod,pipe,egg,ring}=b;
 const q=p.id==='lala-sahin'?34:p.id==='suleyman-pasa'?44:56;
 const v=p.beltTop-10;
 const at=t=>[q+Math.sin(t*.93)*88+22*t*t,v+284*t,65-t*46+Math.sin(t*3)*9];
 const bronze=p.id==='hadim-sinan'||p.id==='zaganos';
 const edge=bronze?brass:copper;
 const start=at(.2);
 for(let j=0;j<6;j++){
  const a=.2+j*.14;
  rod(at(a),at(a+.141),j===5?8.1:8.7,j===5?edge:dark,j===5?.18:.98,7,j===5)
 }
 rod(at(.01),start,5.5,bronze?0xe0bb7c:0x774529,1.02,7);
 rod(shift(start,-18,7,0),shift(start,19,-7,0),3.8,edge,1,8,true);
 egg(...at(0),7,7,6,edge,null,8,true);
 for(const t of [.22,.29,.84])rod(at(t),at(t+.023),9.5,edge,1,7,true)
}
function quiver(p,b){
 const {rod,ring,egg}=b;
 const x=p.id==='evrenos'?-70:-78,y=p.beltBase+32;
 const from=[x,y,75],to=[x-31,y+153,67];
 rod(from,to,24,hide,.62,9);
 for(const j of [0,.095,.92]){
  const q=[x-31*j,y+153*j,75-8*j];rod(q,shift(q,-1.3,6,0),26-9*j,copper,1,9,true)
 }
 rod([x,y-.1,75],[x+.5,y-3,75],22,dark,1,8);
 const count=p.small?5:7;
 for(let i=0;i<count;i++){
  const back=Math.cos(i*3.5)*7,apex=[x+(i-(count-1)/2)*7.4+10,y-63+Math.sin(i*13)*11,75+back];
  const base=[x+Math.sin(i*3)*13,y+9,75+back];
  rod(base,apex,1.8,oak,.7,4);
  rod(apex,shift(apex,-3,23,-.7),3.6,i%3?0xe4cba0:0xa7763d,.27,4)
 }
}
function bow(p,b){
 const {rod,pipe}=b;
 const s=p.id==='evrenos'?-1:1,grip=s<0?p.left:p.right;
 const points=[[0,0,0],[4,49,4],[22,98,4],[27,137,0],[12,191,-4],[12,215,-5],[19,222,-5]];
 const ends=[];
 for(const v of [-1,1]){
  const path=points.map(([x,y,z])=>shift(grip,s*(x+v*y*.026),v*y,z));
  ends.push(path.at(-1));
  for(let i=1;i<path.length;i++)rod(path[i-1],path[i],i===1?5.2:i===6?3:4.1,i===1?hide:oak,i===6?.57:.94,6);
  for(let i=0;i<3;i++){
   const y=(23+i*8)*v;
   rod(shift(grip,i*s,y,2),shift(grip,i*s,y+4*v,2),5.5,copper,1,5,true)
  }
 }
 rod(...ends,1.15,0x684023,1,4);
}
function mantle(p,b){
 const {surface,egg}=b;
 const {id,shoulder:O,shoulderTop:S}=p;
 const broad=id==='evrenos'||id==='mihal';

 const tone=id==='evrenos'?0x886443:id==='mihal'?0x654328:0x39251b;
 // Açık yakalı kürk veya omuz pelerini, arka tarafta sırta kadar iner.
 surface('collar',tone,36,9,(_,v,j,u)=>{
  const a=mix(.51,Math.PI*2-.51,u),c=Math.cos(a);
  const edge=(id==='mihal'?1:3)*Math.cos(a*20+v*3);
  const f=1-(1-v)**2;
  const x=Math.sin(a)*(mix(32,O+(broad?33:22),f)+edge);
  const z=c*(mix(27,65,f)+edge);
  const y=mix(S-9,S+(broad?99:64),v)+(broad?13:9)*Math.sin(a*3+v)*v;
  return [x,y,z,p.axis+x,y,clamp(c*1.48),tone,.9+.075*Math.sin(17*a)]
 },false);

}
function epaulets(p,b){
 if(p.small||!p.mail||p.id==='timurtas'||p.id==='konur')return;
 const color=p.id==='akca'?0x794327:0x605341;
 for(const side of [-1,1]){
  // Yalnız dış kenarda zırh katı. Ön yüzdeki asıl işleme kolda kalır.
  b.surface(null,color,9,6,(_,v,j,u)=>{
   const a=mix(.65,2.76,u)+(side<0?Math.PI:0);
   const r=(12+18*Math.sin(v*1.58))*(j%2?1.09:.96);
   return [side*(p.shoulder*.78+24*v)+Math.sin(a)*r,p.shoulderTop+15+v*56,Math.cos(a)*r,0,0,0,color,j%2?.79:1.13]
  },false)
 }
}
export function equipment(p,b){
 const {id}=p;
 if(['akca','timurtas','guard'].includes(id))shield(p,b);
 if(['guard','gedik-ahmed'].includes(id))spear(p,b);
 if(['suleyman-pasa','lala-sahin','zaganos','kemal-reis','hadim-sinan'].includes(id))sword(p,b);
 if(['konur','evrenos','archer'].includes(id))quiver(p,b);
 if(['konur','evrenos','turahan','archer'].includes(id))bow(p,b);
 if(['mihal','evrenos','idris','barbaros','candarli-halil'].includes(id))mantle(p,b);
 if(id==='gedik-ahmed'){
  b.egg(5,240,57,36,36,10,iron,null,12,true);
  b.ring(5,240,61,33,33,2,copper,null,16,true);
  b.egg(5,240,68,11,11,5,copper,null,9,true);
 }
 epaulets(p,b)
}
