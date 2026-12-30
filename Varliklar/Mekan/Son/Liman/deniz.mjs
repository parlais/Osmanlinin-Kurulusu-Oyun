import {boards,oak,timber,linen,rug,iron,brass,black} from '../../geometri.mjs';
const {sin,PI,abs}=Math;
export const rope=0xb88b54,darkCord=0x8d6238,hemp=0xc29763;
export function dockwork(k,p,h,s,e,a){
 const {at,box,cyl,face,beam,rod,ring,pick}=k;
 function lash(x,y,z,r,n=3){
  for(let j=0;j<n;j++)ring(x,y+.073*j,z,r,.042,rope,10,4);
 }
 function bundle(x,y,z,w,d,H,col=linen){
  box(x,y+H*.5,z,w,H,d,col);
  for(let q of [-1,1]){
   box(x+q*w*.24,y+H*.5,z,.059,H+.024,d+.033,darkCord);
   box(x,y+H*.5,z+q*d*.227,w+.041,H+.035,.055,darkCord);
  }
 }
 function jug(x,y,z,s=1){
  at(x,y,z,0,()=>{
   const profile=[[.161,0],[.297,.115],[.366,.377],[.287,.596],[.115,.722],[.155,.795]];
   for(let i=1;i<profile.length;i++){
    const [a,b]=profile[i-1],[c,d]=profile[i];
    cyl(0,(d+b)/2,0,a,d-b,0xad6134,10,c,false);
   }
   ring(0,.79,0,.154,.031,0xb77945,11,4);
   cyl(0,.77,0,.148,.013,black,10);
   ring(.269,.579,0,.124,.035,0xa2572a,9,4,'xy');
  },s);
 }
 function pile(x,z,H,r=.19,high=true){
  cyl(x,H/2,z,r,H,timber,8,r+.029);
  for(let y of [H*.309,H-.7])cyl(x,y,z,r+.044,.095,iron,8);
  if(high)lash(x,H-.371,z,r+.031,2);
 }
 function pier(w,d,y,z,rows=4,freight=true){
  const W=w/2-.172;
  for(let j=0;j<rows;j++){
   const a=z+(d-.462)*(j/(rows-1)-.5),b=a+(d-.462)/(rows-1);
   for(let q of [-1,1]){
    const X=q*W;
    pile(X,a,y+(.764+.154*(j%2)));
    if(j<rows-1){
     beam([X,.179,a],[X,y-.198,b],.166,oak);
     beam([X-.084*q,y-.209,a],[X-.084*q,.169,b],.171,timber);
    }
    if(j===rows-1)beam([X,y-.407,a],[q*W*.634,.227,a],.174,boards);
   }
   box(0,y-.294,a,w,.265,.278,timber);
   pile(0,a,y-.251,.143,false);
  }
  const count=Math.ceil(d/.438);
  for(let j=0;j<count;j++)box(0,y-.103,z+d*((j+.5)/count-.5),w-.203,.206,d/count-.018,pick([oak,boards,boards]));
  if(freight){
   bundle(-.727,y,z-.394,1.355,1.095,.877,rug);
   bundle(-.458,y,z+1.164,1.552,1.307,.797);
   jug(.761,y,z-.341,1.039);
   lash(-W+.677,y+.041,z+d/2-.733,.364,3);
  }
 }
 function dinghy(L,W,H,full=false){
  const shape=(i,q,t)=>{
   const a=2*i/10-1,end=abs(a);
   const x=q*W*(1-.967*Math.pow(end,2.65))*(.283+.717*t);
   return [x,H*(t+.331*Math.pow(end,3)),L*a*(.428+.072*t)];
  };
  for(let i=0;i<10;i++){
   const pt=(j,q,t)=>shape(i+j,q,t);
   for(let dir of [-1,1]){
    for(let t of [0,.473,.8]){
     const upper=t===0?.473:t===.473?.8:1;
     face(pt(0,dir,t),pt(1,dir,t),pt(1,dir,upper),pt(0,dir,upper),t===0?oak:t===.8?timber:boards);
    }
    beam(pt(0,dir,1),pt(1,dir,1),.086,boards);
    if(i%2===0&&i)beam(pt(0,dir,.989),pt(0,dir,0),.082,oak);
   }
   face(pt(0,-1,0),pt(1,-1,0),pt(1,1,0),pt(0,1,0),timber);
  }
  for(let q of [-1,1]){
   beam([0,H*.164,L*.406*q],[0,H*1.461,L*.505*q],.132,timber);
   const u=shape(5+q*3,1,.732);
   box(0,u[1],u[2],u[0]*2,.126,.371,boards);
  }
  const z=shape(5,1,.153);
  box(0,z[1],0,z[0]*2,.142,L*.511,boards);
  bundle(0,H*.276,-.622,W*1.202,1.291,H*.671);
  if(full){
   bundle(0,H*.258,1.218,W*1.103,1.634,H*.833,rug);
   p.sack(.184,H*.341,-2.126,.834);
   p.sack(-.442,H*.373,-2.312,.792);
   p.barrel(.281,H*.348,2.631,.819);
  }
 }
 function lumber(x,y,z,len,n=3){
  for(let row=0;row<3;row++)for(let i=0;i<n;i++)
   box(x+.349*(i-(n-1)/2),y+.124+.231*row,z+.078*(i%2),.321,.229,len-.191*row,(i+row)%2?boards:oak);
 }
 function trestle(x,y,z,w=1.726){
  for(let q of [-1,1])for(let dir of [-1,1])
   beam([x+q*w*.393,y,z+dir*.369],[x+q*w*.393,y+.797,z],.131,timber);
  box(x,y+.811,z,w,.149,.211,boards);
  box(x,y+.285,z,w*.857,.133,.155,oak);
 }
 function ladder(A,B,w=.563,n=8){
  const step=(q,t)=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+q*w*.5];
  for(let dir of [-1,1])beam(step(dir,0),step(dir,1),.092,oak);
  for(let i=0;i<n;i++)beam(step(-1,(i+.5)/n),step(1,(i+.5)/n),.082,boards);
 }
 function hoist(x,z,H,dir){
  const end=x-dir*2.823;
  box(x,H*.5,z,.304,H,.334,timber);
  box(x-dir*1.018,H-.291,z,4.039,.263,.305,oak);
  beam([x,H-2.271,z],[end+dir*.584,H-.356,z],.218,oak);
  box(x,H-.614,z,.37,.129,.391,iron);
  for(let q of [-1,1]){
   box(x,1.064,z+q*.527,.155,2.129,.19,timber);
   beam([x,.046,z+q*1.117],[x,2.962,z],.176,boards);
   box(x,.087,z+q*.583,1.967,.19,.304,timber);
   rod([x,1.773,z+q*.529],[x,1.773,z+q*.781],.091,iron,8);
   rod([x,1.773,z+q*.389],[x,1.773,z+q*.479],.418,oak,10);
  }
  rod([x,1.773,z-.368],[x,1.773,z+.372],.253,timber,10);
  for(let i=0;i<6;i++)ring(x,1.773,z+(i-2.5)*.113,.268,.061,rope,9,4,'xy');
  const A=[x+dir*.291,1.836,z+.302],B=[x,H-.103,z+.246],C=[end,H-.106,z],D=[end,H-1.28,z];
  for(let [v,u] of [[A,B],[B,C],[C,D]])rod(v,u,.038,darkCord,6);
  rod([end,H-1.28,z-.166],[end,H-1.28,z+.154],.265,oak,11);
  rod([end,H-1.28,z-.188],[end,H-1.28,z+.181],.086,brass,7);
  for(let q of [-1,1])rod([end+q*.211,H-1.28,z],[end+q*.06,H-3.09,z],.031,rope,5);
  ring(end,H-3.206,z,.166,.052,iron,9,4,'xy');
 }
 // Omurga tahtası, kaburga postaları ve sökülebilen yan dayamalar.
 function hull(L,W,H,full=false){
  const n=16,y=1.146;
  const point=(i,t,q)=>{
   const u=2*i/n-1,r=abs(u),s=.09+.91*sin(t*PI*.606);
   return [q*W*(1-.966*Math.pow(r,2.8))*s,y+H*(t+.263*Math.pow(r,3)),L*u*(.426+.075*t)];
  };
  box(0,.974,0,.419,.373,L*.858,timber);
  for(let q of [-1,1]){
   box(q*W*.517,.169,0,.36,.338,L*1.198,timber);
   for(let j=-4;j<=4;j++){
    const z=j*L*.102;
    box(q*W*.514,.6,z,.268,.562,.268,oak);
    beam([q*W*.981,.122,z],[q*.188,1.064,z],.172,boards);
   }
   beam(point(q>0?n:0,0,0),point(q>0?n:0,1.162,0),.343,timber);
  }
  for(let j=-4;j<=4;j++)box(0,.774,j*L*.102,W*1.514,.197,.291,boards);
  for(let i=0;i<=n;i++){
   for(let q of [-1,1]){
    for(let row=0;row<5;row++){
     const low=row/5,high=low+.2;
     const A=point(i,low,q),B=point(i,high,q);
     beam(A,B,.161,pick([boards,oak,boards]));
     if(i===n)continue;
     const C=point(i+1,low,q),D=point(i+1,high,q);
     if(full||row===0||i<=1||i>=n-2){
      const pushed=t=>[t[0]+q*.066,t[1],t[2]];
      face(pushed(A),pushed(C),pushed(D),pushed(B),row%2?boards:oak);
      beam(pushed(B),pushed(D),.053,timber);
     }
    }
    if(i!==n){
     for(let t of [1,.346])beam(point(i,t,q),point(i+1,t,q),.16,t<.6?timber:boards);
     if(full)face(point(i,1,0),point(i+1,1,0),point(i+1,1,q),point(i,1,q),wood);
    }
    if(i%2===0&&i>0&&i<n){
     const b=point(i,.453,q);
     const base=[b[0]+q*.958,0,b[2]];
     beam(base,b,.212,timber);
     box(base[0],.127,base[2],.553,.264,.421,oak);
    }
   }
   if(i>0&&i<n){
    const u=point(i,0,1);
    box(0,u[1],u[2],u[0]*2+.127,.177,.178,timber);
   }
  }
  if(!full){
   for(let j=0;j<7;j++){
    const pos=point(1,.613+j*.091,1);
    box(0,pos[1],pos[2],1.361,.306,.174,j%2?boards:oak);
   }
  }
 }
 const wood={...boards,tint:0xf1dab8};
 return {jug,lash,bundle,pile,pier,dinghy,lumber,trestle,ladder,hoist,hull};
}
