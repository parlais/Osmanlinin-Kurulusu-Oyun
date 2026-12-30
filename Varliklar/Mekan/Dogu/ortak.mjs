// G paftalarının tekrar kullanılan ölçülü parçaları.
import {stone,baseStone,lightStone,oak,timber,boards,brass,slate} from '../geometri.mjs';
import {details,pi,sin,cos,sides,row,honey,baked,pale,shade} from '../Irak/bezeme.mjs';

export const turquoise={...slate,base:0x267f84,tint:0x329298};
export const cobalt=0x245065,glaze=0x239a9e;
export const sand={...honey,size:3.4},warm={...baked,size:3.1};
export function ornaments(k,p){
 const {at,box,cyl,sphere,ring,beam}=k,a=details(k,p);
 function band(x,y,z,w,h,n){
  a.sheet(x,y,z,w,h,cobalt);
  for(const s of sides)a.sheet(x,y+s*h*.42,z+.004,w,h*.069,glaze);
  row(n,w,u=>{
   a.diamond(x+u,y,z+.007,w/n*.86,h*.707,glaze);
   a.diamond(x+u,y,z+.01,w/n*.39,h*.55,0xfee1a3);
  });
 }
 // Silindir kapağını tek bir büyük taş dokusuna germeden döşe.
 function terrace(x,y,z,r,n){
  const edge=(j,s)=>[x+s*r*sin(pi*j/n),y,z+r*cos(pi*j/n)];
  for(let j=0;j<n;j++){
   const a=edge(j,-1),b=edge(j,1),c=edge(j+1,1),d=edge(j+1,-1);
   if(j===0)k.face(a,c,d,null,honey);
   else if(j===n-1)k.face(a,b,c,null,honey);
   else k.panel(a,b,c,d,honey)
  }
 }
 function crenels(x,y,z,w,n,mat=stone,top=lightStone,scale=1){
  const d=.39*scale;
  box(x,y+.157*scale,z,w,.319*scale,d,mat);
  row(n,w,u=>{
   box(x+u,y+.54*scale,z,w/n*.564,.48*scale,d+.012,mat);
   box(x+u,y+.797*scale,z,w/n*.615,.077*scale,d+.071,top);
  });
 }
 function slit(x,y,z,h=.75,m=baseStone){
  const w=h*.192;
  a.sheet(x,y,z,w*1.72,h,m);
  a.sheet(x,y,z+.013,w*.71,h*.87,shade);
  box(x,y-h*.5,z+.02,w*2.56,.081,.138,m)
 }
 // Açık kemer ve iki doğrultuda örülen çerçeve. Yüksekliğe baş taşı dahildir.
 function passage(x,y,z,w,h,d,span,high,rise,mat=stone,rim=lightStone,pointed=true){
  at(x,y,z,0,()=>{
   const spring=high-rise,edge=(w-span)/2,fill=h-high-.162;
   for(const s of sides){
    box(s*(span+edge)*.5,h*.5,0,edge,h,d,mat);
    for(const t of sides){
     box(s*(span+.208)*.5,spring*.5,t*(d/2+.046),.208,spring,.143,rim);
     box(s*(span+.265)*.5,spring-.025,t*(d/2+.076),.356,.149,.236,rim);
    }
    p.arch(0,spring,s*(d*.5+.033),span,rise,.214,.157,rim,false,pointed,12);
   }
   p.spandrel(0,spring,0,span,rise,d,mat,pointed);
   if(fill>0)box(0,h-.5*fill,0,span,fill,d,mat);
  });
 }
 function gallery(x,y,z,w,h,n){
  at(x,y,z,0,()=>{
   box(0,0,.372,w+.241,.157,1.051,timber);
   row(n+1,w,u=>{
    box(u,.59,.802,.14,1.18,.164,timber);
    beam([u,-.604,-.05],[u,-.031,.862],.119,oak);
    box(u,-.082,.476,.163,.126,1.13,oak);
   });
   for(const h of [.491,1.18])box(0,h,.802,w+.212,.113,.127,oak);
   row(n,w,u=>{
    for(const s of sides)beam([u-s*w/n*.414,.071,.844],[u+s*w/n*.414,.463,.844],.046,oak)
   });
   row(3*n,w,u=>box(u,.273,.783,w/(n*3)*.838,.482,.074,boards));
   for(const s of sides)box(s*w*.5,.261,.367,.117,.523,.858,boards);
   p.lean(0,1.123,.445,w+.462,1.237,.423,boards)
  },h/1.6)
 }
 // İçi dolu, renkleri enlem sırasına göre değişen tuğla kubbe.
 function dome(x,y,z,r,rise,mat=turquoise,finial=true){
  const n=r>1.25?24:16;
  const profile=[[0,1],[.133,1.022],[.321,.984],[.51,.885],[.71,.694],[.884,.392],[.989,.101],[1,0]];
  for(let j=1;j<profile.length;j++){
   const [v,w]=profile[j-1],[t,u]=profile[j];
   cyl(x,y+rise*(v+t)/2,z,r*w,rise*(t-v),j===1&&mat===turquoise?cobalt:mat,n,r*u,false)
  }
  if(mat===turquoise)ring(x,y+rise*.145,z,r*1.023,.027,glaze,n,4);
  if(finial){
   cyl(x,y+rise+.124,z,.036,.338,brass,6,.024);
   sphere(x,y+rise+.113,z,.086,.11,.086,brass,7,4);
  }
 }
 return {...a,band,terrace,crenels,slit,passage,gallery,dome};
}
