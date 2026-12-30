// M07–M08 ile uyumlu açıklıklar, kuleler ve tonozlar.
import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,scarlet,teal,rug,brick,slate,brass,iron,umber,black,cream} from '../geometri.mjs';
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
export function historicParts(k,p){
 const {at,box,face,panel,beam,rod,cyl,sphere,ring,pick,rnd}=k;
 const {roof,lean,door,arch,spandrel,column,arcade,dome,pennant}=p;
 const pale={...plaster,base:0xe9d6b3,tint:0xfff6ec};
 const mortar={...stone,base:0xccaf80,tint:0xf0dfcb,size:1.93};
 const lead=0x727782,trim=0x999994;
 // Yüzey üstünde kemer ve iç gölge. Yakından izlenen geçitlerin taşı gerçek açıklıklı.
 function archWindow(x,y,z,w,h,rim=lightStone,deep=false,grille=false){
  const t=w*.107,u=h-w*.494,r=w*.5,L=x-r,R=x+r;
  const pt=(i,rad,dz)=>[x-rad*cos(i*pi/6),y+u+rad*sin(i*pi/6),z+dz];
  face([L,y,z+.012],[R,y,z+.012],[R,y+u,z+.012],[L,y+u,z+.012],(deep?0x291f1a:0x493326));
  for(let i=0;i<6;i++){
   face([x,y+u-.014,z+.012],pt(i,r,.012),pt(i+1,r,.012),null,(deep?0x291f1a:0x493326));
   face(pt(i,r,.032),pt(i+1,r,.032),pt(i+1,r+t,.032),pt(i,r+t,.032),rim,[[.33,.25],[.437,.25],[.437,.31],[.33,.31]],i%2?.9:1);
  }
  for(const s of [-1,1]){
   const xx=x+s*(r+t/2);
   if(deep)box(xx,y+u/2,z+.019,t,u,.049,rim);
   else panel([xx-t/2,y,z+.032],[xx+t/2,y,z+.032],[xx+t/2,y+u,z+.032],[xx-t/2,y+u,z+.032],rim);
   if(grille){
    const a=x+s*w*.161;
    face([a-.011,y,z+.041],[a+.011,y,z+.041],[a+.011,y+h-.045,z+.041],[a-.011,y+h-.045,z+.041],0xab8459);
   }
  }
  if(deep)box(x,y,z+.043,w+3*t,.063,.122,baseStone);
  if(grille)for(let i=1;i<4;i++){
   const yy=y+i*(h*.203);
   face([L,yy,z+.043],[R,yy,z+.043],[R,yy+.024,z+.043],[L,yy+.024,z+.043],0x956e46);
  }
 }
 function drum(x,y,z,r,h,n,mat,edge,grille=false){
  const sides=n*2;
  cyl(x,y+h/2,z,r,h,mat,sides);
  const ap=r*cos(pi/sides),w=Math.min(.466,.782*h,1.37*r*sin(pi/n));
  for(let i=0;i<n;i++)at(x,y,z,tau*(i+.25)/n+pi/2,()=>{
   archWindow(0,.127*h,ap+.003,w,h*.756,edge,false,grille);
  });
  for(const yy of [.063,h-.034])cyl(x,y+yy,z,r+.059,.094,edge,sides);
 }
 function coneRoof(x,y,z,r,h,n=16){
  cyl(x,y+.054,z,r+.066,.116,lead,n);
  cyl(x,y+h/2+.105,z,r,h,slate,n,.032);
  for(let i=0;i<n;i+=2){
   const pt=j=>[x+(r+.018)*sin(j*tau/n),y+.09,z+(r+.018)*cos(j*tau/n)];
   face(pt(i-.052),pt(i+.052),[x,y+h+.139,z],null,trim);
  }
  sphere(x,y+h+.134,z,.059,.088,.059,brass,7,3);
 }
 function crenels(x,z,y,w,d,nx,nz,size,brickTop=false){
  const t=size*.606;
  box(x,y-.127,z,w+.174,.228,d+.174,baseStone);
  const unit=(x,z,a,b)=>{
   box(x,y+size*.356,z,a,size*.764,b,stone);
   if(brickTop)box(x,y+size*.744,z,a+.013,.044,b+.013,brick);
  };
  for(let s of [-1,1]){
   for(let i=0;i<nx;i++)unit(x+(i-(nx-1)/2)*(w-t)/(nx-1),z+s*(d-t)/2,size*.879,t);
   for(let i=1;i<nz-1;i++)unit(x+s*(w-t)/2,z+(i-(nz-1)/2)*(d-t)/(nz-1),t,size*.829);
  }
 }
 function towerBox(x,z,w,d,h,nx=4,nz=4,banded=true,top=false){
  box(x,h/2,z,w,h,d,stone);
  box(x,.157,z,w+.147,.316,d+.138,baseStone);
  if(banded)for(let t of [.269,.579,.883])box(x,t*h,z,w+.053,.17,d+.057,brick);
  crenels(x,z,h,w,d,nx,nz,Math.min(.569,w/nx*.697),top);
 }
 function wall(ax,az,bx,bz,h,d=.522,n=5,hy=h,banded=true){
  const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx);
  at((ax+bx)/2,0,(az+bz)/2,yaw,()=>{
   for(let i=0;i<n;i++){
    const x=len*((i+.5)/n-.5),y=h+(hy-h)*(i+.5)/n;
    box(x,y/2,0,len/n,y,d,stone);
    box(x,y-.095,0,len/n,.169,d+.046,baseStone);
    box(x,y+.219,0,len/n*.575,.487,d*.788,stone);
    if(banded)box(x,y*.691,0,len/n,.127,d+.044,brick);
   }
  });
 }
 function passage(x,z,w,d,spring,rise,edge=lightStone,striped=true,body=stone){
  const t=Math.min(.234,w*.087);
  spandrel(x,spring,z,w,rise,d,body);
  arch(x,spring,z,w-.142,rise-.061,t,d+.124,edge,striped,false,12);
  for(let s of [-1,1]){
   box(x+s*w/2,spring/2,z,t,spring,d+.064,lightStone);
   box(x+s*w/2,spring-.061,z,t+.114,.157,d+.192,baseStone);
  }
 }
 function canopy(x,y,z,r,h,gold=true,half=false,n=12){
  const count=half?n/2:n;
  const q=(i,j)=>{
   const a=tau*i/n-(half?pi/2:0),t=pi*j/8;
   return [x+r*cos(t)*sin(a),y+h*sin(t),z+r*cos(t)*cos(a)];
  };
  for(let i=0;i<count;i++){
   const edge=idx=>{const [u,v,w]=q(idx,0);return [u,v-.101,w]};
   face(edge(i),edge(i+1),q(i+1,0),q(i,0),lead);
   for(let j=0;j<4;j++){
    face(q(i,j),q(i+1,j),q(i+1,j+1),j===3?null:q(i,j+1),i%3?0x777980:0x717680);
    if(n>=16&&i%2===0)face(q(i-.041,j),q(i+.041,j),q(i+.041,j+1),j===3?null:q(i-.041,j+1),trim);
   }
  }
  if(gold)cyl(x,y+h+.061,z,.061,.19,brass,6,.009);
 }
 function buttress(x,z,w,h,d){
  // Dışa açılan payandanın dalgalı taş dokusunu dört yüze taşı.
  const q=(s,b,top)=>[x+w*.5*s,top?h:0,z+(b?d*(top?.16:.72):-d*.28)];
  for(let i of [-1,1])panel(q(i,0,false),q(i,1,false),q(i,1,true),q(i,0,true),lightStone);
  for(let b of [0,1])panel(q(-1,b,false),q(1,b,false),q(1,b,true),q(-1,b,true),lightStone);
  box(x,h,z-.061*d,w+.081,.123,d*.496,slate);
 }
 // Silindirik gövdede zikzak, burma ve baklava desenleri taşın üstüne oturur.
 function minaret(x,z,h,b=1,mat=lightStone,r=.315,style='',start=.31){
  const n=16,top=h*.837,a=h*start,L=top-a;
  box(x,a/2,z,r*3.06,a,r*3.06,stone);
  box(x,.14,z,r*3.52,.28,r*3.52,baseStone);
  cyl(x,a+.04,z,r*1.95,.53,baseStone,8,r*1.034);
  for(let j=0;j<3;j++)cyl(x,a+L*(j+.5)/3,z,r*(1-.042*j),L/3,mat,n,r*(1-.042*(j+1)),false);
  if(style){
   const line=(i,y)=>[x+r*(1.024-.126*y)*sin(tau*i/n),a+L*y,z+r*(1.024-.126*y)*cos(tau*i/n)];
   const dy=i=>style==='zig'?Math.abs((i%4)-2)*.027:0;
   for(let j=0;j<8;j++)for(let i=0;i<n;i++){
    const q=(v,t)=>line(i+v,(j+.34+t)/8+dy(i+v));
    if(style==='zig')face(q(0,0),q(1,0),q(1,.42),q(0,.42),0x9f3e29);
    if(style==='ring'&&j%2===0)face(q(0,0),q(1,0),q(1,.35),q(0,.35),0xa94c2a);
    if(style==='diamond'||style==='spiral'||style==='blue'){
     for(const side of style==='spiral'?[1]:[1,-1]){
      const p=(i,j)=>line(i,j/24);
      const mat=style==='blue'?0x115960:0x9c402d;
      if((j*3+i)%4===0)for(let m=0;m<3;m++){
       const t=i+m*side,l=j*3+m;
       face(p(t,l),p(t+side,l+1),p(t+side,l+1.48),p(t,l+.48),mat);
      }
     }
    }
   }
  }
  for(let j=0;j<b;j++){
   const y=h*(.72-(b-1-j)*.141),e=r*1.61;
   cyl(x,y-r*.584,z,r*.88,r*1.14,baseStone,12,e);
   cyl(x,y+.028,z,e+.075,.104,lightStone,12);
   cyl(x,y+r*.54,z,e*.911,r*.87,0x8e754f,12,e*.911,false);
   cyl(x,y+r,z,e+.036,.073,lightStone,12);
   for(let i=0;i<12;i++)at(x,y,z,tau*i/12,()=>{
    face([-.049,.034,e*.913],[.049,.034,e*.913],[.049,r,e*.913],[-.049,r,e*.913],cream);
   });
  }
  coneRoof(x,top-.08,z,r*1.127,h*.157,16);
  cyl(x,h+.115,z,.02,.271,brass,6,.009);
 }
 function finial(x,y,z,s=1){
  cyl(x,y+s*.106,z,s*.12,s*.212,brass,8,.05*s);
  sphere(x,y+s*.238,z,.088*s,.099*s,.088*s,brass,8,4);
  cyl(x,y+s*.369,z,s*.055,s*.164,brass,6,0);
 }
 function cypress(x,y,z,s=1){
  cyl(x,y+s*.642,z,.108*s,1.284*s,timber,7);
  for(let i=0;i<4;i++){
   const a=x+(rnd()-.5)*s*.172,b=z+(rnd()-.5)*s*.139;
   sphere(a,y+(1.248+.448*i)*s,b,s*(.449-.056*i),s*(.73+.079*i),s*(.459-.06*i),[0x364627,0x4e602e,0x526b2e,0x5c742f][i],7,4);
  }
 }
 function plants(x,y,z,w,count,col=0x922c24){
  for(let i=0;i<count;i++){
   const a=x+w*((i+.5)/count-.5),b=z+(rnd()-.5)*.21,h=.197+rnd()*.177;
   sphere(a,y+h*.56,b,.264,h,.231,i%2?0x586331:0x657437,6,3);
   for(let j=0;j<2;j++)sphere(a+rnd()*.281-.141,y+h*1.29,b+rnd()*.22-.11,.053,.058,.051,j?col:0xe5a752,4,2);
  }
 }
 function steps(x,y,z,w,h,n=5,run=.271,mat=lightStone){
  for(let i=0;i<n;i++)box(x,y+h*(n-i)/(2*n),z+(i+.5)*run,w,h*(n-i)/n,run+.003,mat);
 }
 function belt(x,z,w,d,ys,mat=brick,t=.114){
  for(let y of ys)box(x,y,z,w+.052,t,d+.052,mat);
 }
 function panes(x,y,z,n,step,w,h,mat=brick,deep=false,grille=true){
  for(let i=0;i<n;i++)archWindow(x+(i-(n-1)/2)*step,y,z,w,h,mat,deep,grille);
 }
 function both(x,z,w,d,fn){
  for(let s of [-1,1]){
   at(x,0,z+s*d/2,s<0?pi:0,()=>fn(w,s,false));
   at(x+s*w/2,0,z,s*pi/2,()=>fn(d,s,true));
  }
 }
 function basin(x,y,z,r,roofed=true){
  cyl(x,y+.078,z,r+.132,.156,baseStone,8);
  cyl(x,y+.289,z,r,.379,lightStone,8);
  cyl(x,y+.491,z,r+.035,.095,baseStone,8);
  cyl(x,y+.548,z,r-.09,.031,0x406e6e,8);
  cyl(x,y+.756,z,.128,.443,lightStone,8,.082);
  finial(x,y+.92,z,.57);
  for(let i=0;i<8;i++)at(x,y,z,tau*i/8,()=>{
   if(roofed)cyl(0,1.109,r*.876,.054,1.159,lightStone,7);
   face([-.124,.254,r*.979],[0,.379,r*.999],[.124,.254,r*.979],[0,.164,r*.999],teal);
  });
  if(roofed)coneRoof(x,y+1.618,z,r*1.249,.529,8);
 }
 // Lojman ve avlu revaklarında ayakların içi de okunur. Düz taş saçak
 // üzerindeki kemer dolgusu tek sıra, iki yüzlü taş dilimlerinden oluşur.
 function gallery(x,y,z,w,h,count,striped=true,pointed=true){
  const span=w/count,r=Math.min(span*.396,h*.35),spring=y+h-r-.121;
  for(let i=0;i<=count;i++){
   const a=x-w/2+i*span;
   box(a,y+.116,z,.366,.231,.354,baseStone);
   cyl(a,(y+spring)/2,z,.133,spring-y,lightStone,8,.11,false);
   box(a,spring-.088,z,.331,.176,.338,lightStone);
  }
  for(let i=0;i<count;i++){
   const a=x-w/2+(i+.5)*span;
   arch(a,spring,z,span-.167,r-.042,.142,.326,lightStone,striped,pointed,8);
   for(let j=0;j<8;j++){
    const q=(t,top)=>[a-span*.499*cos(pi*t/8),top?y+h:spring+r*sin(pi*t/8)*(pointed?1-.29*Math.abs(cos(pi*t/8)):1),z];
    face(q(j,false),q(j+1,false),q(j+1,true),q(j,true),stone,[[.1,.1],[.183,.1],[.183,.35],[.1,.35]]);
   }
  }
  box(x,y+h,z,w+.279,.147,.409,baseStone);
 }
 function portal(x,y,z,w,h=2.7,col=lightStone){
  const a=h*.723;
  box(x,y+h*.538,z,w*1.516,h*1.076,.355,col);
  box(x,y+h*1.076,z,w*1.614,.128,.459,baseStone);
  for(let s of [-1,1]){
   box(x+s*w*.651,y+h*.516,z+.203,.132,h*.997,.152,col);
   box(x+s*w*.651,y+.118,z+.222,.242,.236,.248,baseStone);
  }
  archWindow(x,y,z+.185,w,h*.889,baseStone);
  arch(x,y+a-.195,z+.231,w+.099,h*.255,.13,.176,col,true,true,10);
  door(x,y+.038,z+.18,w*.807,a-.219,false,true);
 }
 function canopyRow(x,y,z,count,step,r){
  for(let i=0;i<count;i++){
   const u=x+(i-(count-1)/2)*step;
   cyl(u,y+.058,z,r,.121,baseStone,10);
   canopy(u,y+.125,z,r+.016,r*.748,true);
  }
 }
 return {pale,mortar,lead,trim,archWindow,drum,coneRoof,crenels,towerBox,wall,passage,canopy,buttress,
  minaret,finial,cypress,plants,steps,belt,panes,both,basin,gallery,portal,canopyRow};
}
