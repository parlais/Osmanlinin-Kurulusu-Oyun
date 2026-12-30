// Y06 / 1, 4, 6. Sabit tohumla üretilen kırık zemin ve bitki kümeleri.
// Her yaprak eğri bir şerit, her sıra bağı silindirik ip parçalarından oluşur.
import {oak,timber,boards,baseStone} from '../../geometri.mjs';
const {PI:pi,sin,cos,sqrt}=Math,tau=pi*2;
const soil={...baseStone,base:0x856240,tint:0xb38659,size:1.44};
const green={...baseStone,base:0x878841,tint:0x9f9c4f,size:1.82};
const flint=[0x89735e,0x816951,0xab9876,0x756854],grass=[0x939443,0xb6994c,0x8d7f32,0x656930,0xb7ac59,0x8e8639];
export function fields(k){
 const {face,rod,ring,rnd,pick}=k;
 function rocky(x,y,z,s){
  const n=6,u=.68+rnd()*.31,v=.67+rnd()*.44,cl=pick(flint);
  const pp=Array.from({length:n},(_,i)=>{
   const a=tau*i/n;
   return [[x+s*sin(a),y-s*.189,z+s*cos(a)*u],[x+s*(.119+.643*sin(a)),y+s*v*(.448+rnd()*.347),z+s*.69*cos(a)*u]]
  });
  for(let i=0;i<n;i++){
   const [a,b]=pp[i],[c,d]=pp[(i+1)%n];
   face(a,c,d,b,cl,undefined,.8+rnd()*.198);
   face(b,d,[x,y+s*v*.807,z],null,cl);
   face(a,c,[x,y-s*.228,z],null,0x654e33)
  }
 }
 function tuft(x,y,z,s,n=9){
  for(let i=0;i<n;i++){
   const a=i*2.394,y0=y-.08,t=s*(.36+rnd()*.74),u=sin(a),v=cos(a);
   const pt=(l,h,w)=>[x+t*u*l+v*w,y0+s*h,z+t*v*l-u*w];
   const w=.122*s;
   face(pt(.05,0,w),pt(.05,0,-w),pt(.36,.695,-w*.44),pt(.36,.695,w*.44),pick(grass));
   face(pt(.36,.695,-w*.44),pt(.36,.695,w*.44),pt(.84,.578+.43*rnd(),0),null,pick(grass))
  }
 }
 function mound(){
  const n=39,rows=9,coefs=Array.from({length:n},()=>.941+rnd()*.075);
  // Kenarlar düz bir plaka oluşturmaz. İlk halka doğrudan zemine iner.
  const pt=(j,i)=>{
   const t=j/rows,a=tau*i/n,r=(1-t)*coefs[i];
   return [5.558*sin(a)*r-t*.35,3.257*(1-t*t*.047)*sin(t*pi*.5)+(j?rnd()*.12:0),4.637*cos(a)*r+.216*t]
  };
  const nodes=Array.from({length:rows},(_,j)=>coefs.map((_,i)=>pt(j,i)));
  for(let i=0;i<n;i++){
   const b=(i+1)%n;
   face(nodes[0][i],nodes[0][b],[0,0,0],null,0x7b5536);
   const [x,,z]=nodes[0][i];
   if(i%3===0)rocky(x*.986,.067,z*.989,.147+rnd()*.164);
   else tuft(.966*x,.137,.965*z,.212+rnd()*.14,8);
   for(let j=0;j<rows;j++){
    const [A,B]=[nodes[j][i],nodes[j][b]],C=nodes[j+1]?.[i]||[-.35,3.197,.216];
    const mat=rnd()<.68+j*.031?green:pick([soil,0x938039,0x928744]);
    const uv=[[.11,.11],[.798,.081],[.48,.622]];
    face(A,B,C,null,mat,uv,.886+rnd()*.114);
    if(j<rows-1){
     face(B,nodes[j+1][b],C,null,mat,uv,.892+rnd()*.108);
     if(j>0&&rnd()>.327){
      const [x,y,z]=A;
      if(rnd()<.149&&j<6)rocky(x,y-.093,z,.144+rnd()*.522);
      else tuft(x,y,z,.205+rnd()*.247,8)
     }
    }
   }
  }
 }
 function stakes(){
  const n=10,L=8.209,rope=0xc89552;
  // Tek sıra seçilmiş, arkada kısa dayamalar var. Geçiş cephesi +Z.
  for(let i=0;i<n;i++){
   const x=L*(i/(n-1)-.5),first=[x,.146,.432],s=(rnd()-.5)*.183;
   const top=[x+s,2.106+s,-.614-s*.53],tip=[x+s*1.389,2.799+s,-1.028-s*.65];
   rod(first,top,.204,i%3?oak:boards,8,.169);
   rod(top,tip,.179,pick([0xefbd78,0xe6a658,0xefca8a]),8,0);
   if(i%3===0){
    rod([x,.075,-1.508],[x,1.606,-.354],.13,timber,7,.081);
    rod([x,.165,-1.416],[x,.227,.393],.085,oak,7)
   }
   for(let t of [.861,1.609]){
    const z=.432-.534*(t-.146)+.219;
    for(let f of [-1,1]){
     // Karşılıklı çapraz sargı önde, bir yatay ilmek sırığın arkasında görünür.
     rod([x+.162*f,t-.134,z+.137],[x-.16*f,t+.141,z+.147],.031,rope,5);
     ring(x+f*.087,t,z,.158,.028,rope,8,4,'yz');
    }
    ring(x,t,z-.222,.212,.025,rope,9,3)
   }
   for(let j=0;j<6;j++)rocky(x+.127*j-.273,.13,.596+rnd()*.325,.128+rnd()*.221);
   for(let j=0;j<2;j++)tuft(x+.71*rnd()-.395,.163,.698+rnd()*.245,.218,7)
  }
  for(const y of [.861,1.609]){
   const z=.432-.534*(y-.146)+.219;
   rod([-4.68,y,z],[4.68,y,z],.136,boards,10);
   for(const f of [-1,1])rod([f*4.685,y,z],[f*4.72,y,z],.137,0xd49a59,10)
  }
  // Her iki tarafta tokmaklanmış küçük toprak sırtı ve yüzey kırıkları.
  const row=[];
  for(let i=0;i<=32;i++){
   const x=9.241*(i/32-.5),a=rnd()*.276;
   row.push([[x,0,-1.673+a*.623],[x,.118+rnd()*.074,-1.268],[x,.23+rnd()*.125,.369],[x,.146+rnd()*.119,.865],[x,0,1.079+a]])
   if(i%2===1)rocky(x,.038,-1.384+a,.13+rnd()*.173);
  }
  for(let i=1;i<row.length;i++)for(let j=0;j<4;j++)
   face(row[i-1][j],row[i][j],row[i][j+1],row[i-1][j+1],soil,undefined,.81+rnd()*.19);
  for(const i of [0,row.length-1])for(let j=0;j<3;j++)face(row[i][j],row[i][j+1],row[i][4],null,soil);
 }
 function leaves(x,y,z,S){
  const a=rnd()*tau,u=sin(a),v=cos(a),H=S*(.546+.502*rnd()),L=(1.247-H*.307)*(.513+rnd()*.664),w=.04+rnd()*.041;
  const low=rnd()>.624,m=pick(grass),q=(t,s)=>{
   const width=w*(1-.87*t*t)*s;
   return [x+u*L*t*t+width*v,y+H*(t*(low?2.83:2.05)-t*t*(low?2.376:1.182)),z+v*L*t*t-width*u]
  };
  for(let i=0;i<5;i++){
   const t=i*.2,v=t+.2;
   face(q(t,-1),q(t,1),q(v,1),q(v,-1),m,undefined,.643+i*.088)
  }
  face(q(1,-1),q(1,1),q(1.146,0),null,m)
 }
 function plume(x,z,H){
  const a=rnd()*tau,u=sin(a),v=cos(a),L=.379+rnd()*.588;
  const pos=t=>[x+L*u*t*t*t,H*t,z+L*v*t*t*t];
  for(let i=0;i<4;i++)rod(pos(i*.25),pos(i*.25+.25),.024-i*.004,0xa78839,5,.021-i*.004,false);
  // İki yanda kıvrılan başağı sarmal küçük dallarla kur.
  for(let i=0;i<21;i++){
   const A=pos(.798+.009*i),b=a+2.399*i,len=.151+.071*rnd();
   const B=[A[0]+len*(u*.706+sin(b)*.662),A[1]+.152+rnd()*.057,A[2]+len*(v*.706+cos(b)*.662)];
   rod(A,B,.047-i*.0009,pick([0xab6e31,0xd29b55,0xd7b77b]),4,0,false)
  }
 }
 function reeds(){
  const n=27;
  for(let i=0;i<n;i++){
   const a=tau*i/n,b=tau*(i+1)/n;
   const P=(u,w,y)=>[2.04*w*sin(u),y,1.792*w*cos(u)];
   face(P(a,1,0),P(b,1,0),P(b,.642,.128),P(a,.642,.128),soil);
   face(P(a,.642,.128),P(b,.642,.128),[0,.164,0],null,0x685433)
  }
  for(let i=0;i<36;i++){
   const t=sqrt(i/36),a=i*2.399,x=1.958*t*sin(a),z=1.677*t*cos(a),H=2.313-t*t*1.012;
   for(let j=0;j<14;j++)leaves(x+rnd()*.253-.126,.055,z+rnd()*.231-.116,H);
   if(i%3===1||i<3)plume(x,z,H+.421+rnd()*.832);
   if(i>25){rocky(x,.055,z,.082+rnd()*.144);tuft(x*1.059,.076,z*1.056,.348,8)}
  }
 }
 return {'nikopol-stakes':stakes,'varna-mound':mound,'balkan-reeds':reeds}
}
