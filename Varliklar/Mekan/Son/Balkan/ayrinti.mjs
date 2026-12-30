// S01–S04. Yüzleri gerçek kalınlıkta kapı, duvar, prizmatik kule ve kaya parçaları.
import {stone,baseStone,lightStone,boards,timber,oak,brick,tile,plaster,brass,black,umber} from '../../geometri.mjs';
export const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
export const rock=[0x948577,0xad9e8c,0xb7a48a,0x887662,0x938373];
export const moss=[0x626336,0x7a7b42,0x888143,0x9a894d];
export const sand=[0xd2b682,0xbca378,0xc9b184,0x9e8963];
export const snow=[0xd4deef,0xecf3ff,0xefede9,0xfefefe];
export const coal=0x291d18;
export const bark=0x5d3921;
export const sides=[-1,1];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export const polar=(x,y,z,r,a)=>[x+r*sin(a),y,z+r*cos(a)];

export function details(k,p,h){
 const {at,box,beam,rod,cyl,face,panel,pick,rnd,sphere}=k;
 function edges(loop,fn,closed=true){
  for(let i=0;i<loop.length-Number(!closed);i++){
   const [x,z]=loop[i],[bx,bz]=loop[(i+1)%loop.length],w=Math.hypot(bx-x,bz-z);
   // Saat yönüne göre yüzeyin dış normali yerel +Z olur.
   at((x+bx)/2,0,(z+bz)/2,-Math.atan2(bz-z,bx-x),()=>fn(w,i))
  }
 }
 // Çokgeni dip ile tepe arasında kademeli daralt. Bir seviyenin üst kapağı
 // ile diğerinin tabanını üst üste çizmekten kaçın.
 function prism(n,y,b,r,t,r2,mat,cap=false,start=-pi/n){
  const point=(i,H,R)=>polar(0,H,b,R,start+tau*i/n);
  for(let i=0;i<n;i++){
   panel(point(i,y,r),point(i+1,y,r),point(i+1,t,r2),point(i,t,r2),mat);
   if(cap)face(point(i,t,r2),point(i+1,t,r2),[0,t,b],null,mat)
  }
 }
 function cutRock(x,y,z,a,b,d,cols=rock,n=6,tilt=0){
  const q=Array.from({length:n},(_,i)=>[tau*(i+.18*rnd())/n,.78+.28*rnd(),.78+.32*rnd(),.37+.26*rnd()]);
  const loc=(i,j)=>{
   const [u,r,t,v]=q[i%n],s=r*[.86,1,.37][j];
   return [x+a*(sin(u)*s+tilt*j*.41),y+b*[0,v,t][j],z+d*cos(u)*s]
  };
  for(let i=0;i<n;i++){
   const A=loc(i,0),B=loc(i+1,0),D=loc(i,1),C=loc(i+1,1),E=loc(i,2),F=loc(i+1,2);
   face(A,B,D,null,pick(cols));face(B,C,D,null,pick(cols));
   face(D,C,F,null,pick(cols));face(D,F,E,null,pick(cols));
   face(E,F,[x+tilt*a*.78,y+b*1.19,z],null,pick(cols))
  }
 }
 // Alt kenarı dışarı taşan taş teras, düzensiz yüzler, çimenli iç yüzey.
 function cliff(loop,height,widen=1.13,stony=rock,grass=moss,clear=null){
  const top=loop.map(([x,z])=>[x*1.026,0,z*1.026]);
  const bottom=loop.map(([x,z])=>[x*widen,-height,z*widen]);
  for(let i=0;i<top.length;i++){
   const j=(i+1)%top.length,N=Math.max(2,Math.round(Math.hypot(top[i][0]-top[j][0],top[i][2]-top[j][2])/1.13));
   face([0,0,0],top[i],top[j],null,pick(grass));
   face([0,-height,0],bottom[j],bottom[i],null,pick(stony));
   for(let t=0;t<N;t++){
    const a=mix(top[i],top[j],t/N),b=mix(top[i],top[j],(t+1)/N);
    const d=mix(bottom[i],bottom[j],t/N),c=mix(bottom[i],bottom[j],(t+1)/N);
    face(a,b,c,null,pick(stony));face(a,c,d,null,pick(stony));
    const [x,y,z]=mix(d,c,.42);
    if(clear?.(x,z))continue;
    cutRock(x,y,z,.35+.47*rnd(),height*(.42+.43*rnd()),.47+rnd()*.36,stony,5,-x*.05);
   }
  }
 }
 function slit(x,y,z,w=.136,r=.506){
  box(x,y,z+.017,w+.055,r+.043,.038,baseStone);
  box(x,y-.009,z+.046,w,r,.031,black);
  box(x,y-r*.5-.019,z+.044,w+.126,.067,.121,lightStone)
 }
 // Sığ kör kemerler önünde silmeli tuğla kuşak.
 function blind(y,w,n=3,rise=.3,rim=brick){
  const pitch=w/n;
  for(let i=0;i<n;i++){
   const x=pitch*(i+.5-n/2),r=pitch*.421;
   const q=(j,R,d,z)=>[x-R*cos(j*pi/6),y+(rise+d)*sin(j*pi/6),z];
   for(let j=0;j<6;j++){
    face(q(j,r,0,.058),q(j+1,r,0,.058),q(j+1,pitch*.494,.091,.058),q(j,pitch*.494,.091,.058),rim,undefined,j%2?.88:1);
    face(q(j,r,0,.003),q(j+1,r,0,.003),q(j+1,r,0,.058),q(j,r,0,.058),umber)
   }
   box(x-r,y-.056,.044,.118,.112,.143,baseStone)
  }
 }
 function cornice(x,y,z,w,d,count=10){
  box(x,y,z,w+.17,.156,d+.17,lightStone);
  box(x,y-.141,z,w+.118,.111,d+.118,brick);
  h.both(x,z,w,d,L=>{
   const n=Math.max(3,Math.round(L*count/w));
   for(let i=0;i<n;i++)box(L*((i+.5)/n-.5),y-.237,.07,.133,.162,.18,baseStone,pi/4)
  })
 }
 function parapet(w,H,d,pitch=.8,merlon=.42){
  const count=Math.max(2,Math.round(w/pitch));
  box(0,H-.056,0,w,.123,d+.085,baseStone);
  for(let i=0;i<count;i++)box(w*((i+.5)/count-.5),H+merlon*.5,0,.544*w/count,merlon,d*.84,stone)
 }
 function wall(w,H,d=.53,belt=true,pitch=.82,merlon=.435){
  box(0,H/2,0,w,H,d,stone);
  box(0,.113,0,w,.231,d+.088,baseStone);
  if(belt)h.belt(0,0,w-.013,d,[H*.39,H*.806],brick,.114);
  parapet(w,H,d,pitch,merlon)
 }
 // Açık geçit. Üst köşelerdeki taşlar kemer eğrisini gerçekten takip eder.
 function opening(x,z,w,d,H,spring,rise,W,gothic=false,t=.148,rim=lightStone,body=stone){
  at(x,0,z,0,()=>{
   const j=(W-w)/2;
   for(const s of sides){
    const u=s*(w+j)/2;
    box(u,H/2,0,j,H,d,body);
    box(s*w/2,spring/2,.001,t*1.17,spring,d+.121,rim);
    box(s*w/2,.119,0,t*1.71,.241,d+.216,baseStone);
    box(s*w/2,spring-.074,0,t*1.84,.146,d+.219,lightStone)
   }
   p.spandrel(0,spring,0,w,rise,d,body,gothic);
   p.arch(0,spring,0,w-t*.95,rise-.054,t,d+.134,rim,false,gothic,12);
   const u=spring+rise+.152;
   if(H>u)box(0,(u+H)/2,0,w+.002,H-u,d+.002,body)
  })
 }
 function conic(y,r,rise,n=12,finial=false,drip=.08){
  cyl(0,y-.04,0,r+.028,.08,timber,n);
  cyl(0,y+rise/2,0,r,rise,tile,n,.058);
  for(let i=0;i<n;i++){
   const a=pi/2+tau*i/n;
   rod(polar(0,y+.03,0,r+.02,a),polar(0,y+rise+.026,0,.055,a),drip,i%3?0xbe512b:0xd8773e,5,.024,false)
  }
  if(finial)sphere(0,y+rise+.136,0,.124,.167,.124,brass,7,4)
 }
 function pentRoof(x,y,z,w,d,hgt,hip=0){
  p.roof(x,y,z,w,d,hgt,hip);
  const N=Math.max(4,Math.floor(w/.399));
  for(const s of sides)for(let i=1;i<N;i++){
   const a=(i/N-.5)*w;
   rod([x+a,y+.038,z+s*d/2],[x+a*(2*hip||.048),y+hgt+.027,z],.048,i%3?0xcf6331:0xb14f2e,5,.022,false)
  }
 }
 function dwelling(x,z,w,d,H,rot=0,loft=false){
  at(x,0,z,rot,()=>{
   box(0,H/2,0,w,H,d,stone);
   box(0,.093,0,w+.13,.188,d+.13,baseStone);
   if(loft)p.frame(0,H,0,w+.17,d+.15,1.427);
   const top=H+Number(loft)*1.427;
   h.both(0,0,w,d,(L,s,side)=>{
    if(!side&&s>0)p.door(0,.053,0,.577,Math.min(H*.75,1.214));
    else slit(0,H*.577,0,.155,.392);
    if(loft)for(let t of sides)h.archWindow(t*L*.22,H+.386,.095,.334,.723,oak)
   });
   p.roof(0,top,0,w+.41,d+.38,.875,.164)
  })
 }
 function shed(x,z,w,d,H,rot=0){
  at(x,0,z,rot,()=>{
   for(let s of sides){
    box(0,H-.16,s*d/2,w+.22,.17,.134,oak);
    for(let a of [-1,0,1]){
     const x=a*w*.48;
     box(x,H/2,s*d/2,.15,H,.146,oak);
     if(a)beam([x,H-.641,s*d/2],[x-a*.622,H-.171,s*d/2],.104,timber)
    }
   }
   box(0,H*.463,-d/2,w,.926*H,.084,boards);
   p.roof(0,H-.046,0,w+.55,d+.424,.767,.28)
  })
 }
 return {edges,cutRock,cliff,prism,slit,blind,cornice,wall,parapet,opening,conic,pentRoof,dwelling,shed};
}
