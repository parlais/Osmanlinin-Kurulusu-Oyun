// Galata, Y05 / 6. Uzun kolun +X ucu kıyıda, dönüş −X ucundadır.
// Araştırma rıhtımın kollarını ölçtü. Tekne ve palamarlar dönem yorumudur.
import {stone,baseStone,lightStone,timber,boards,oak,linen,iron} from '../../geometri.mjs';
const {PI:pi,sin,cos}=Math,tau=2*pi;
const algae={...baseStone,tint:0x929360,base:0x6d6c41,size:1.7};
const rope=0xba8240,sides=[-1,1];
export function quay(k){
 const {at,box,beam,cyl,rod,sphere,face,panel,ring,rnd,pick}=k;
 function cobble(x,z,w,d,y){
  const x0=x+.012,x1=x+w-.012,z0=z+.012,z1=z+d-.012,j=.051+.033*rnd();
  const pts=[[x0+j,z0],[x1-j,z0],[x1,z0+j],[x1,z1-j],[x1-j,z1],[x0+j,z1],[x0,z1-j],[x0,z0+j]];
  const hi=pts.map(([u,v])=>[u,y,v]),lo=pts.map(([u,v])=>[u,.935,v]);
  const mat=pick([lightStone,stone,baseStone,stone,stone]);
  for(const [i,a] of hi.entries()){
   const n=(i+1)%8;
   panel(lo[i],lo[n],hi[n],a,mat);
   const uv=p=>[(p[0]-x)/1.942,(p[2]-z)/1.941];
   const ctr=[x+w/2,y,z+d/2];
   face(a,hi[n],ctr,null,mat,[uv(a),uv(hi[n]),uv(ctr)])
  }
 }
 function course(x,z,L,D,rows,N){
  box(x+L/2,.475,z+D/2,L-.034,.951,D-.034,baseStone);
  for(const s of sides){
   for(const [j,y] of [.126,.402,.772].entries()){
    let u=x;
    for(let i=0;i<N;i++){
     const a=x+L/N*(i+1+(i===N-1?0:.35*(rnd()-.5)));
     box((u+a)/2,y,z+D/2+s*(D/2-.118),a-u-.006,j===2?.413:j===1?.313:.239,.246+rnd()*.038,j?pick([baseStone,stone,stone]):algae);
     u=a
    }
    box(x+L/2+s*(L/2-.089),y,z+D/2,.183,j===2?.413:j===1?.313:.239,D-.171,j?baseStone:algae)
   }
  }
  for(let j=0;j<rows;j++){
   let a=x;
   for(let i=0;i<N;i++){
    const b=x+L/N*(i+1+(i===N-1?0:.39*(rnd()-.5)));
    cobble(a,z+j*D/rows,b-a,D/rows,1.253+rnd()*.055);
    a=b
   }
  }
 }
 function cable(path,r=.032){
  for(let i=1;i<path.length;i++)rod(path[i-1],path[i],r,rope,5,r,false)
 }
 function bollard(x,z){
  cyl(x,1.597,z,.292,.716,baseStone,10,.247);
  cyl(x,1.979,z,.351,.146,stone,10,.324);
  cyl(x,1.316,z,.373,.122,baseStone,10);
  const path=[];
  for(let i=0;i<=32;i++){
   const a=tau*i/14;
   path.push([x+.312*sin(a),1.389+i*.0069,z+.312*cos(a)])
  }
  cable(path,.042)
 }
 function boat(){
  const n=13;
  // İçbükey omurga ve kırık borda profili baş ile kıçta daralır.
  const width=t=>.075+.708*Math.sin(pi*t)**.72;
  const y=t=>.121+.349*(2*t-1)**4;
  const point=(i,j,s)=>{
   const t=i/n;
   return [5.612*(t-.5),y(t)+[0,.122,.304,.506,.668][j],s*width(t)*[.117,.493,.792,.982,1][j]]
  };
  for(const s of sides){
   for(let i=0;i<n;i++){
    for(let j=0;j<4;j++){
     const A=point(i,j,s),B=point(i+1,j,s),C=point(i+1,j+1,s),D=point(i,j+1,s);
     panel(A,B,C,D,[timber,oak,boards,oak][j]);
     if(j===3||j===1)beam(D,C,j===3?.083:.044,j===3?0xd29152:timber);
    }
    if(i%2===1)for(let j=0;j<4;j++)beam(point(i,j,s),point(i,j+1,s),.069,boards)
   }
   const i=s===1?n:0;
   for(let j=0;j<4;j++)panel(point(i,j,-1),point(i,j,1),point(i,j+1,1),point(i,j+1,-1),oak);
   beam([s*2.716,.385,0],[s*2.92,1.338,0],.165,oak);
   box(s*2.924,1.295,0,.188,.086,.214,iron)
  }
  for(let i=0;i<n;i++){
   const A=point(i,0,1),B=point(i+1,0,1);
   beam([A[0],A[1],0],[B[0],B[1],0],.148,timber);
   panel(point(i,1,-1),point(i,1,1),point(i+1,1,1),point(i+1,1,-1),boards)
  }
  for(let i of [2,5,8,11]){
   const t=i/n;
   box(5.612*(t-.5),y(t)+.486,0,.269,.082,width(t)*1.943,boards)
  }
  for(let i=0;i<3;i++)ring(1.105,.326+i*.059,.193,.24+i*.024,.029,rope,11,4);
  for(const s of sides){
   rod([-1.964,.739,.249+s*.07],[1.545,.718,-.35+s*.07],.036,boards,7);
   beam([-1.91,.739,.263+s*.07],[-2.447,.806,.297+s*.07],.123,oak,.041)
  }
  // Baştaki küçük keten yük örtüsü.
  sphere(-1.714,.698,-.173,.513,.177,.279,linen,10,5);
  for(const x of [-1.85,-1.568])cable([[x,.672,-.432],[x,.873,-.229],[x,.871,-.114],[x,.698,.083]],.023);
 }
 function galata(){
  course(-8.75,-3.5,17.5,2.529,3,19);
  at(-8.75,0,3.5,pi/2,()=>course(0,0,4.471,2.529,3,5));
  bollard(-7.405,2.229);
  bollard(7.356,-2.16);
  for(const [x,z] of [[6.57,-2.014],[-7.496,1.392]]){
   for(let i=0;i<3;i++)ring(x,1.334+i*.069,z,.286-i*.013,.037,rope,13,4);
  }
  at(-.809,0,.328,-.047,boat);
  cable([[-7.274,1.551,2.511],[-6.762,1.562,2.102],[-6.172,1.491,1.773],[-5.823,1.133,1.509],[-5.119,.878,1.099],[-4.36,.994,.652],[-3.689,1.249,.189]]);
  cable([[7.297,1.512,-1.862],[6.373,1.429,-1.579],[5.205,1.357,-.893],[4.071,1.188,-.487],[3.005,1.066,-.071],[2.017,1.247,.47]]);
  cable([[-7.636,1.41,2.463],[-7.762,1.391,3.147],[-7.633,1.315,3.535],[-7.568,.634,3.587],[-7.857,.215,3.553]]);
 }
 return {'varna-galata':galata}
}
