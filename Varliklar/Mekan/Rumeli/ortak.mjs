// R01–02. Taş sıraları, almaşık cepheler, erken cami örtüleri ve revaklar.
import {stone,brick,baseStone,lightStone,boards,oak,timber,tile,slate,black,brass} from '../geometri.mjs';
const {sin,cos,PI:pi,ceil}=Math,tau=2*pi;
export function rumeliParts(k,p,h,e,s,u){
 const {at,box,beam,face,panel,cyl,rod,ring,pick,rnd}=k;
 const {arch,spandrel}=p;
 const {both,archWindow,canopy}=h;
 const {pale,honey,gable}=s;
 const {fort,local,granit,ochre,patches}=u;
 const warm={...brick,size:2.289,tint:0xd8a88b,base:0x9a472e};
 const burnt={...brick,size:2.166,tint:0xcba08e,base:0x8e412b};
 const rust={...tile,size:2.643,tint:0xf0c9af,base:0xb66141};
 const ashlar={...stone,size:2.718,tint:0xf1e7da,base:0xcdb398};
 const lead={...slate,tint:0x999b9e,base:0x87817c,size:2.519};
 function banded(x,z,w,d,heights,mat=warm,thickness=.142){
  for(let y of heights)box(x,y,z,w+.066,thickness,d+.066,mat);
 }
 // Farklı derinliklerdeki yontu bloklar. Sol ve sağ kenarlar aynı
 // izdüşümde biter, orta sıranın derzleri bir üst sırada şaşar.
 function ashlarWall(x,y,z,w,H,rows,cols,depth=.146){
  const step=H/rows;
  for(let j=0;j<rows;j++){
   const n=cols+j%2;
   let a=-w/2;
   for(let i=0;i<n;i++){
    const b=i===n-1?w/2:-w/2+w*(i+.887+rnd()*.226)/n;
    const r=.566+.432*rnd();
    box(x+(a+b)/2,y+(j+.5)*step,z+(r-.49)*depth,b-a-.021,step-.018,depth,pick([local,fort,honey,ashlar,granit]));
    a=b;
   }
  }
 }
 // Üstteki tonozun uzunluğu Z yönündedir. Ön ve arka alınlıklarda
 // aynı profil kullanılır. Metal örtüyü enine ince kuşaklar böler.
 function vault(x,y,z,w,d,H,mat=lead,fill=fort,n=10){
  const point=(i,s,f=0)=>[x-(w/2+f)*cos(pi*i/n),y+(H+f)*sin(pi*i/n),z+s*d/2];
  for(let i=0;i<n;i++){
   panel(point(i,-1),point(i+1,-1),point(i+1,1),point(i,1),mat);
   for(let t of [-1,1]){
    face(point(i,t),point(i+1,t),[x,y,z+t*d/2],null,fill,[[i/n,.047],[(i+1)/n,.052],[.5,.47]]);
   }
   for(let a of [-.943,-.311,.311,.943])face(point(i,a,.022),point(i+1,a,.022),point(i+1,a+.024,.022),point(i,a+.024,.022),0x66666b);
  }
 }
 function screen(x,y,z,w,H,rim=brick,decorate=true){
  archWindow(x,y,z,w,H,rim,true,true);
  if(!decorate)return;
  arch(x,y+H-.491*w,z+.079,1.221*w,.622*w,.124,.134,rim,true,true,9);
  const dx=w*.284;
  for(let j=0;j<3;j++){
   const a=y+.088+H*.225*j;
   for(let t of [-1,1]){
    const P=(u,v)=>[x+t*(u-.5)*dx,a+H*.222*v,z+.068];
    const A=P(-.123,.487),B=P(.462,1),C=P(1.051,.476),D=P(.462,0);
    const mat=0xe2d2ba;
    face(A,B,P(.462,.834),P(.069,.487),mat);
    face(B,C,P(.857,.476),P(.462,.834),mat);
    face(C,D,P(.462,.166),P(.857,.476),mat);
    face(D,A,P(.069,.487),P(.462,.166),mat);
   }
  }
 }
 function porch(w,F,Y,H,D,mode){
  const n=5,run=(w-.342)/n,W=run-.296,R=W*.447,A=Y+H-R-.206;
  const z=F+D;
  box(0,Y*.5,F+D*.503,w+.084,Y,D+.197,ashlar);
  h.steps(0,0,z+.109,run*1.239,Y,2,.221,pale);
  for(let i=0;i<=n;i++){
   const a=(i-n*.5)*run;
   cyl(a,(A+Y)*.5,z,.144,A-Y,pale,9,.124);
   for(let y of [Y+.193,A-.137]){
    box(a,y,z,.369,.267,.396,fort);
    cyl(a,y+.123,z,.228,.087,pale,8);
   }
   if(i===n)break;
   const m=a+run/2;
   arch(m,A,z,W,R,.184,.306,warm,true,true,10);
   spandrel(m,A,z-.037,W,R,.224,ashlar,true);
   box(a,A+R*.5,z-.037,.313,R+.286,.222,ashlar);
  }
  box(n*.5*run,A+R*.5,z-.037,.313,R+.286,.222,ashlar);
  for(let t of [-1,1])at(t*n*run*.5,0,F+D*.5,t*pi/2,()=>{
   const L=D-.089;
   spandrel(0,A,0,L,R,.177,fort,true);
   arch(0,A,0,L,R,.187,.263,warm,true,true,10);
  });
  const top=H+Y;
  box(0,top,F+D*.5,w+.273,.172,D+.411,mode==='tile'?timber:lead);
  if(mode==='tile')p.lean(0,top+.094,F+D*.49,w+.368,D+.638,1.047,rust);
  else for(let i=-2;i<=2;i++){
   const a=i*run,b=F+D*.487;
   if(mode==='mixed'&&Math.abs(i)===1)vault(a,top+.094,b,run*.953,D+.127,.597);
   else canopy(a,top+.134,b,run*.483,run*.339,true,false,12);
  }
 }
 // Tek şerefeli minare. Tuğla gövdedeki zikzak motifini taşıyan
 // şeritleri gövdenin daralmasını izleyen düşey eksende ör.
 function decoratedShaft(x,z,H,r=.438,diamond=false){
  u.minaret(x,z,H,r,brick);
  const start=H*.258+.48,L=H*.446-.48;
  for(let j=0;j<9;j++)for(let i=0;i<16;i++){
   const pt=(i,t,sign)=>{
    const f=(j+.167+t+sign*.281*Math.abs((i%4)-2))/9;
    const a=tau*i/16,R=r*(1.017-.135*f);
    return [x+R*sin(a),start+L*f,z+R*cos(a)];
   };
   for(let s of diamond?[1,-1]:[1]){
    const color=s>0?0xe9bd83:0xb88149;
    face(pt(i,0,s),pt(i+1,0,s),pt(i+1,.239,s),pt(i,.239,s),color);
   }
  }
 }
 return {warm,burnt,rust,ashlar,lead,banded,ashlarWall,vault,screen,porch,decoratedShaft};
}
