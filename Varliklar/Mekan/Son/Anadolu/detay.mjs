// S05–S08 için yüzeyden ayrı yontu, kesme taş kemer ve örtü profilleri.
// Yerel +Z dışarı, +Y yukarı. Geçitlerin iç yüzleri de bağımsız örülür.
import {stone,lightStone,baseStone,brick,oak,tile} from '../../geometri.mjs';
import {ochre,lime,basalt,blue} from '../../Yeni/Anadolu/ortak.mjs';
const {sin,cos,PI:pi,abs,min,atan2,hypot}=Math,tau=2*pi;
const shades=[.86,.98,.94,1,.88,.935],uv=[[.08,.12],[.35,.12],[.35,.34],[.08,.34]];
export const dark={...stone,base:0x575351,tint:0x6e717b,size:2.4};
export const copper=0xaf7744,lead=0x707077;
export function details(k,p,h,a){
 const {at,box,face,panel,cyl,rod}=k;
 function edge([x,z],[u,v],fn){
  const w=hypot(u-x,v-z);
  at((x+u)/2,0,(z+v)/2,-atan2(v-z,u-x),()=>fn(w));
 }
 // Kapının görünür iki cephesi ve halka halindeki kemer taşları.
 // Ortada tepe taşının iki yarısı aynı renktedir (12 parça, 11 taş).
 function arch(x,y,z,w,rise,t,d,mat=lightStone,alt=brick,sharp=true,N=12,keystone=false){
  const q=(i,offset,s)=>{
   const a=pi*i/N;
   return [x-(w/2+offset)*cos(a),y+(rise+offset)*sin(a)*(sharp?1-.31*abs(cos(a)):1),z+s*d/2];
  };
  for(let i=0;i<N;i++){
   const j=keystone&&i>=N/2?i-1:i;
   const c=j%2?alt:mat;
   for(const s of [-1,1])face(q(i,0,s),q(i+1,0,s),q(i+1,t,s),q(i,t,s),c,uv,j%2?.92:1);
   panel(q(i,0,-1),q(i+1,0,-1),q(i+1,0,1),q(i,0,1),c,.8);
   panel(q(i,t,-1),q(i+1,t,-1),q(i+1,t,1),q(i,t,1),c);
  }
 }
 function knot(x,y,z,r,c=basalt){
  const q=(i,m)=>[x+sin(i*pi/8)*m*r,y+cos(i*pi/8)*m*r,z];
  for(let j=0;j<16;j++){
   face(q(j,1),q(j+1,1),q(j+1,.83),q(j,.83),c,uv);
   face(q(j,j%2?.35:.757),q(j+1,j%2?.757:.35),[x,y,z+.027],null,j%2?c:ochre,uv);
  }
 }
 // Mukarnas hücrelerinin her sırasını azalan enle içe yatır.
 function hood(x,y,z,w,H,shell=false){
  const N=shell?15:11;
  const P=(i,r)=>[x-r*w*.5*cos(i*pi/N),y+r*H*sin(i*pi/N),z+.234*r];
  if(shell){
   for(let i=0;i<N;i++){
    const a=P(i,1),b=P(i+1,1),u=P(i+.5,.92);u[2]-=.084;
    face(P(i,0),a,u,null,ochre,uv,.81);
    face(P(i,0),u,b,null,lightStone,uv,.88);
    face(a,u,b,null,lime,uv);
   }
   return;
  }
  for(let j=0;j<4;j++){
   const count=6-j,u=(w*(1-j*.201))/count,lo=y+j*H*.229;
   for(let i=0;i<count;i++){
    const t=x+(i-(count-1)/2)*u;
    const a=[t-u/2,lo,z+.19+j*.031],b=[t+u/2,lo,z+.19+j*.031],
     c=[t,lo+H*.287,z+.32+j*.03],e=[t,lo+.029,z+.062+j*.045];
    face(a,e,c,null,ochre,uv,.736);
    face(b,e,c,null,lime,uv,.918);
    face(a,b,e,null,basalt,uv,.735);
    if(j||i>0&&i<count-1)face(a,b,[t,lo-.11,z+.255+j*.033],null,lightStone,uv);
   }
  }
 }
 function portal(x,y,z,W,H,style='stone',open=false){
  const shell=style==='shell',striped=style==='striped';
  const side=striped?dark:lightStone;
  at(x,y,z,0,()=>{
   const w=W*.48,spring=H*.57;
   if(!open){
    box(0,H/2,.048,W,H,.305,stone);
    h.archWindow(0,.102,.211,W*.528,H*.832,baseStone,false);
    p.door(0,.099,.245,w*.852,spring-.211,false,true);
    hood(0,spring+.087,.242,w*1.12,H*.29,shell);
   }else{
    for(const s of [-1,1])box(s*(W+w)*.25,H/2,.043,(W-w)*.5,H,.462,stone);
    p.spandrel(0,spring,.044,w,H*.271,.461,stone,true);
    box(0,H*.923+.066,.032,w,H*.156-.13,.491,lightStone);
   }
   arch(0,spring+.012,.42,w+.046,H*.308,.157,.17,lime,striped?dark:ochre,true);
   for(const s of [-1,1]){
    for(const [factor,a0,b0,c] of [[.482,.077,.261,baseStone],[.432,.181,.252,lime],[.379,.064,.285,side]]){
     box(s*W*factor,H*.487,b0,a0,H*.966,.18,c);
    }
    const j=s*(w*.5+.089);
    box(j,spring*.5,.391,.159,spring,.218,lightStone);
    box(j,spring-.086,.4,.237,.171,.269,ochre);
    box(s*W*.423,.203,.306,W*.201,.406,.474,baseStone);
    for(let i=0;i<11;i++){
     const a=s*W*.43,b=.435+(i+.5)*(H-.655)/11,r=min(.093,W*.029);
     face([a-r,b,.354],[a,b+r,.354],[a+r,b,.354],[a,b-r,.354],i%2?baseStone:ochre,uv);
    }
    knot(s*W*.281,H*.81,.257,W*.079,striped?dark:basalt);
   }
   box(0,H-.2,.222,W*.919,.102,.227,lightStone);
   box(0,H-.082,.131,W+.13,.17,.697,baseStone);
   box(0,H+.015,.149,W+.202,.098,.743,lime);
  });
 }
 // Kubbede değişebilir siluet. Satırlar, derz ve kiremit halkaları ayrı.
 function surface(x,y,z,r,H,profile,mats,N=16,lines=false){
  const pt=(i,j,e=0)=>[x+sin(tau*i/N)*(r*profile[j][0]+e),y+H*profile[j][1],z+cos(tau*i/N)*(r*profile[j][0]+e)];
  for(let j=0;j<profile.length-1;j++)for(let i=0;i<N;i++){
   const color=mats[(i+3*j)%mats.length],hi=profile[j+1][0]>0;
   face(pt(i,j),pt(i+1,j),pt(i+1,j+1),hi?pt(i,j+1):null,color,uv,shades[(i*7+j)%6]);
   if(lines&&i%2===0)face(pt(i-.037,j,.01),pt(i+.037,j,.01),pt(i+.037,j+1,.01),hi?pt(i-.037,j+1,.01):null,lines);
  }
 }
 function terra(x,y,z,r,H,n=12){
  cyl(x,y+.051,z,r+.069,.142,baseStone,n);
  cyl(x,y+.199,z,r,.187,ochre,n);
  surface(x,y+.28,z,r+.039,H,[[1,0],[.942,.33],[.761,.66],[.45,.91],[.109,1],[0,1.006]],[tile,brick,tile],n,0x985030);
  cyl(x,y+.28+H,z,.15*r,.052,lime,n);
  if(r>1.4)for(let i=0;i<8;i++)at(x,y+.28,z,tau*i/8,()=>{
   const p=[0,H*.739,r*.575],q=[0,H*.856,r*.64];
   rod(p,q,.119,lime,8,.15);
   rod(q,[0,q[1]+.022,q[2]+.016],.095,blue,8);
  });
 }
 function porchRoof(x,y,z,w,d,rise=.46,mat=tile){
  p.lean(x,y,z,w,d,rise,mat);
  for(const xx of [x-w/2,x+w/2]){
   face([xx,y,z-d/2],[xx,y+rise,z-d/2],[xx,y,z+d/2],null,oak,uv,.85);
  }
 }
 return {edge,arch,hood,knot,portal,surface,terra,porchRoof};
}
