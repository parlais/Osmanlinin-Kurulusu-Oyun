// S14. Eğimli köprü kaleye doğru yükselir. Kuzeybatı köşesindeki
// Selçuklu minaresi ile tabhâneli Osmanlı camisini ayrı kesitlerde göster.
import {stone,baseStone,lightStone,slate,brass,black,cream} from '../../geometri.mjs';
import {bone,basalt,sand,lapis} from './ortak.mjs';
const {PI,cos,sin}=Math;
export function aleppo(k,p,h,m,f){
 const {box,at,cyl,beam,face,panel,sphere}=k;
 function citadel(){
  const N=24,center=-3.72;
  const pole=(i,y,u=7.86,v=4.74)=>[u*sin(i*2*PI/N),y,center+v*cos(i*2*PI/N)];
  for(let i=0;i<N;i++){
   const a=pole(i,3.08),b=pole(i+1,3.08);
   panel(pole(i,0,9.67,6.09),pole(i+1,0,9.67,6.09),b,a,baseStone);
   face(a,b,[0,3.08,center],null,stone);
   h.wall(a[0],a[2],b[0],b[2],4.36,.48,3,4.36,false);
   if(i%3===1||i===23)at(a[0],0,a[2],i*2*PI/N,()=>{
    h.towerBox(0,0,1.47,1.66,4.96,3,3,false);
    for(const x of [-.463,0,.463])box(x,4.195,.839,.092,.428,.067,black)
   })
  }
  for(const [x,z,w,d,H] of [[-3.79,-3.21,3.54,2.59,4.08],[3.56,-5.09,3.48,2.34,4.292],
   [-1.87,-6.16,2.95,1.51,4.44],[4.9,-2.439,1.84,1.263,4.035]]){
   box(x,(H+3)*.5,z,w,H-3,d,stone);
   box(x,H,z,w+.168,.13,d+.168,bone)
  }
  box(-.435,3.978,-3.673,3.15,1.812,3.121,sand);
  m.dome(-.435,4.882,-3.673,1.227,.998,.269,{n:12});
  f.pinnacle(2.178,3.105,-3.117,4.93,.48,true);
  // Kapının üstü taş konsol sırası ve taht salonuyla genişler.
  box(0,2.722,1.465,4.79,5.444,3.222,stone);
  box(0,5.698,1.465,5.12,1.519,3.454,sand);
  box(0,6.407,1.465,5.28,.235,3.605,bone);
  h.both(0,1.465,5.12,3.454,(L,s,side)=>{
   const n=side?7:11;
   for(let i=0;i<n;i++)box(L*((i+.5)/n-.5),4.889,-.062,.199,.477,.362,baseStone);
   for(let j=side?-1:-2;j<=(side?1:2);j++)h.archWindow(j*.842,5.251,0,.471,.765,bone,true)
  });
  f.gate(0,2.865,3.079,1.211,1.594,{recess:true});
  // Yedi bağımsız göz. Yükselen tabliye kemer dolgularının üstünde.
  const floor=z=>.842+(10.06-z)*.29,depth=1.238;
  at(0,0,10.06,PI/2,()=>{
   for(let i=0;i<=7;i++){
    const H=floor(10.06-i);
    box(i,(H-.12)*.5,0,.231,H-.12,depth,stone);
    if(i===7)break;
    const spring=H-.613;
    p.spandrel(i+.5,spring,0,.77,.344,depth,stone);
    p.arch(i+.5,spring,0,.718,.309,.071,depth+.064,lightStone,false,false,8);
    const u=(x,y,s)=>[x,y,s*depth*.5];
    for(const s of [-1,1]){
     panel(u(i,H-.126,s),u(i+1,H-.126,s),u(i+1,H+.283,s),u(i,H-.007,s),stone)
    }
   }
   beam([0,.83,0],[7,2.86,0],1.39,bone,.127);
   for(const s of [-1,1])beam([0,1.002,s*.664],[7,3.032,s*.664],.136,stone,.258)
  });
  for(const s of [-1,1]){
   h.towerBox(s*1.254,10.647,1.424,1.395,2.732,4,4,false);
   f.slit(s*1.254,1.81,11.345,.117,.55);
   f.bands(s*1.254,10.647,1.424,1.395,.42,1.897,2,.099,sand)
  }
  box(0,.406,10.542,1.167,.812,1.087,baseStone);
  for(let i=0;i<5;i++)box(0,(i+1)*.075,11.95-i*.203,1.209,(i+1)*.15,.237,bone);
  at(0,.822,10.625,0,()=>{
   h.passage(0,0,1.102,.877,.706,.497,bone,false);
   f.arc(0,.716,.46,.973,.419,.119,.171,basalt,9,.023);
   box(0,1.492,0,1.335,.366,.902,stone)
  })
 }
 function umayyad(){
  f.court(16.42,9.61,2.38,6.501,6,true);
  box(0,1.41,-4.843,16.429,2.82,3.79,stone);
  box(0,2.794,-4.843,16.734,.19,3.914,bone);
  box(0,2.198,-4.843,16.694,.178,3.863,sand);
  m.dome(0,2.891,-4.887,1.446,1.053,.573);
  at(0,.184,-2.556,0,()=>f.walk(13.9,9,2.392,1.175));
  for(const s of [-1,1])for(let i=1;i<=4;i++){
   h.archWindow(i*1.566*s,.551,-2.949,.669,1.337,sand,true);
   at(0,0,-6.742,PI,()=>f.slit(i*1.669*s,1.399,0,.432,1.178))
  }
  // Koyu ve açık renk döşeme, sekizgen iki abdest havuzu.
  for(let j=-2;j<=2;j++)for(let i=0;i<3;i++){
   at(j*2.55,.198,-1.188+2.374*i,0,()=>{
    for(let t=0;t<4;t++)at(0,0,0,t*PI/2,()=>{
     box(0,.006,1.117,2.166,.021,.065,basalt);
     box(0,.012,.516,.796,.032,.062,baseStone,PI/4);
     box(.644,.014,.625,.413,.031,.414,basalt,PI/4)
    });
    cyl(0,.013,0,.265,.047,basalt,8)
   })
  }
  for(const [x,z,r] of [[-3.71,.16,1.122],[3.82,2.897,.824]]){
   h.basin(x,.233,z,r,false);
   for(let i=0;i<8;i++)at(x,.18,z,PI*i/4,()=>cyl(0,.857,r*.975,.071,1.673,lightStone,7,.06,false));
   cyl(x,1.905,z,r*1.118,.186,bone,8);
   m.dome(x,2.003,z,r*1.093,r*.76,.159)
  }
  at(7.36,1.969,5.636,0,()=>{
   for(let j=0;j<4;j++){
    const y=1.355*j;
    box(0,y+.659,0,1.177,1.331,1.177,sand);
    box(0,y+.067,0,1.372,.126,1.372,bone);
    box(0,y+.277,0,1.294,.068,1.294,baseStone);
    h.both(0,0,1.177,1.177,()=>{
     if(j>0)for(const x of [-.356,0,.356])h.archWindow(x,y+.411,0,.203,.652,bone);
     else f.slit(0,y+.813,0,.167,.49)
    })
   }
   box(0,5.441,0,1.559,.19,1.559,bone);
   box(0,5.89,0,.893,.754,.893,stone);
   for(const s of [-1,1])for(const t of [-1,1])cyl(.584*s,5.883,.584*t,.065,.731,bone,7);
   box(0,6.312,0,1.524,.142,1.524,bone);
   h.finial(0,6.394,0,.66)
  })
 }
 function khan(){
  const z=5.52,W=11.39,D=11.64,H=5.887;
  box(0,.076,-.3,W,.152,D,bone);
  // Dört kanatlı han. Gösterilen üst kattaki revaklar avluya bakar.
  h.both(0,-.3,W,D,(L,s,side)=>{
   const w=L-(side?3.91:0);
   box(0,H/2,-.971,w,H,1.951,stone);
   for(const y of [1.193,1.453,3.057,3.563,3.885,5.479])
    box(0,y,-.97,w+.081,.132,2.019,sand);
   box(0,H+.033,-.96,w+.143,.174,2.128,bone);
   for(let i=-2;i<=2;i++){
    const x=i*(L-1.17)/5;
    if((!side&&s===1&&Math.abs(i)<2)||(side&&Math.abs(i)>1))continue;
    h.archWindow(x,.439,.013,.882,1.911,bone,true,true);
    h.archWindow(x,3.556,.013,.739,1.487,bone,true,true)
   }
   const n=4;
   at(0,.153,-2.788,PI,()=>{
    f.walk(L-5.47,n,2.621,1.023,true);
    for(let i=0;i<n;i++){
     const x=(i-1.5)*(L-5.47)/n;
     h.archWindow(x,3.088,-.813,.622,1.334,bone,true)
    }
    for(let j=0;j<=n;j++)box((j-2)*(L-5.47)/n,4.17,0,.194,2.771,.226,bone);
    box(0,3.162,0,L-5.31,.602,.152,sand);
    box(0,3.513,0,L-5.31,.123,.221,bone);
    box(0,5.633,-.384,L-5.28,.147,1.059,bone)
   })
  });
  // Taçkapı. Pencere üstünde iki çapraz taştan örülü kafes bulunur.
  box(0,3.446,z+.097,3.878,6.892,.412,bone);
  box(0,6.88,z+.1,4.038,.171,.698,sand);
  for(const s of [-1,1]){
   box(s*1.736,3.412,z+.324,.181,6.696,.196,baseStone);
   for(let j=0;j<13;j++)box(s*1.516,.258+.496*j,z+.363,.168,.342,.179,j%2?basalt:sand)
  }
  f.gate(0,.028,z+.331,2,3.967);
  h.archWindow(0,4.188,z+.326,2.07,2.164,basalt,true);
  f.arc(0,5.208,z+.457,2.118,1.202,.186,.22,sand,15,.045);
  for(let i=-4;i<=4;i++){
   for(const s of [-1,1]){
    const a=i*.225,b=Math.min(1.008,1.046-s*a);
    beam([a,4.208,z+.492],[a+b*s,4.208+b,z+.492],.047,bone);
    if(Math.abs(i)<4)beam([a,5.19,z+.514],[a+.465*s,5.655,z+.514],.046,bone)
   }
  }
  for(let i=0;i<8;i++)at(0,5.311,z+.502,0,()=>{
   const u=i*PI/4;
   beam([.815*cos(u),.815*sin(u),.046],[.815*cos(u+3*PI/4),.815*sin(u+3*PI/4),.046],.076,bone)
  });
  h.basin(.7,.153,-.38,.739,false)
 }
 function gate(){
  for(const s of [-1,1]){
   const x=s*3.747;
   h.towerBox(x,.33,4.104,5.036,9.743,6,7,false);
   f.bands(x,.33,4.104,5.036,.977,6.933,3,.305,sand);
   h.both(x,.33,4.104,5.036,(L,t,side)=>{
    for(let j=0;j<6;j++){
     const u=L*((j+.5)/6-.5);
     box(u,8.204,.148,.249,.582,.414,baseStone);
     box(u,8.485,.22,.342,.192,.51,lightStone)
    }
    box(0,8.904,.095,L+.376,.782,.469,stone);
    for(const y of [2.711,6.822])f.slit(0,y,0,.284,1.209);
    if(!side&&t===1)at(0,4.717,.123,0,()=>{
     k.rod([0,0,0],[0,0,.206],.487,baseStone,12);
     k.rod([0,0,.13],[0,0,.247],.368,bone,8);
     k.rod([0,0,.228],[0,0,.286],.226,sand,8)
    })
   });
   box(s*5.769,3.254,-1.196,1.056,6.508,3.166,stone)
  }
  h.passage(0,.158,3.537,4.054,3.185,1.922,baseStone,false);
  box(0,6.213,.158,3.787,1.898,4.073,stone);
  h.crenels(0,.158,7.088,3.85,4.085,6,6,.515);
  for(const t of [-1,1])at(0,0,.158+t*2.181,t<0?PI:0,()=>{
   f.arc(0,3.163,0,3.153,1.819,.437,.382,basalt,13,.066);
   for(const s of [-1,1])for(let j=0;j<7;j++)box(1.668*s,.227+.453*j,0,.471,.453,.382,j%2?bone:basalt);
   box(0,5.956,.027,2.91,.587,.293,bone);
   for(let j=-4;j<=4;j++)box(j*.286,5.949,.176,.107,.317,.066,sand)
  })
 }
 function bath(){
  const zs=[3.251,-.937,-3.408,-5.826],depths=[5.59,2.81,2.437,2.557];
  zs.forEach((z,i)=>{
   const D=depths[i],H=i?3.846:4.941;
   box(0,H/2,z,7.12,H,D,stone);
   f.bands(0,z,7.12,D,.793,H-.96,i?2:3,.148,sand);
   box(0,H,z,7.351,.16,D+.133,bone);
   for(const s of [-1,1])at(s*3.577,0,z,s*PI/2,()=>{
    f.arc(0,H-1.949,.016,D*.657,1.305,.188,.161,sand,9,.047);
    for(const t of [-1,1])box(D*.364*t,(H-1.973)*.5,.046,.227,H-1.931,.188,sand);
    h.archWindow(0,H-2.133,.025,.477,.83,baseStone,true)
   });
   const dome=(x,r)=>{
    cyl(x,H+.196,z,r*1.031,.389,bone,16);
    cyl(x,H+.39,z,r*1.069,.119,baseStone,16);
    const rise=r*.774;
    for(let j=0;j<4;j++)for(let i=0;i<16;i++){
     const v=(a,b)=>[x+r*cos(b*PI/8)*sin(a*PI/8),H+.42+rise*sin(b*PI/8),z+r*cos(b*PI/8)*cos(a*PI/8)];
     face(v(i,j),v(i+1,j),v(i+1,j+1),j===3?null:v(i,j+1),sand)
    }
    const light=(a,d)=>{
     const u=x+d*r*sin(a),v=z+d*r*cos(a);
     const y=H+.408+rise*Math.sqrt(1-d*d);
     sphere(u,y,v,r*.091,r*.078,r*.091,baseStone,7,3);
     sphere(u,y+.032,v,r*.07,r*.092,r*.07,0xb2d1cc,6,3)
    };
    for(let j=0;j<(i?5:10);j++)light(j*2*PI/(i?5:10),.592);
    if(!i)for(let j=0;j<5;j++)light(j*2*PI/5,.287);
    h.finial(x,H+.429+rise,z,.694)
   };
   if(!i)dome(0,2.682);
   else for(const x of [-1.647,1.647])dome(x,1.208)
  });
  box(0,2.721,6.283,4.589,5.442,.52,bone);
  f.bands(0,6.283,4.589,.52,.044,5.053,5,.369,basalt);
  box(0,5.374,6.283,4.846,.259,.858,sand);
  f.gate(0,0,6.604,2.526,5.121)
 }
 function husrev(){
  box(0,.156,0,13.571,.312,9.952,lightStone);
  for(const x of [-1,1]){
   box(5.179*x,1.809,-1.127,3.071,3.327,5.874,stone);
   f.bands(5.179*x,-1.127,3.071,5.874,.83,2.45,3,.132,sand);
   m.dome(5.179*x,3.449,-1.334,1.371,1.108,.41);
   h.archWindow(5.179*x,.913,1.818,.721,1.462,bone,true,true);
   at(6.729*x,0,-1.127,x*PI/2,()=>{
    for(let j=-1;j<=1;j++)h.archWindow(j*1.803,.722,0,.774,1.352,bone,true,true)
   })
  }
  box(0,3.077,-1.304,7.42,5.915,7.064,stone);
  f.bands(0,-1.304,7.42,7.064,.411,5.41,9,.176,basalt);
  box(0,6.067,-1.304,7.716,.231,7.316,bone);
  m.dome(0,6.186,-1.304,3.466,2.645,.824,{n:20});
  h.both(0,-1.304,7.42,7.064,(L,t,side)=>{
   for(let i=-1;i<=1;i++){
    h.archWindow(i*1.954,4.081,.05,.803,1.362,bone,true,true);
    if(!side&&t<0)h.archWindow(i*1.954,.856,.05,.936,1.735,bone,true,true)
   }
  });
  f.gate(0,.313,2.274,1.994,3.121);
  for(const x of [-2.509,2.509])h.archWindow(x,.814,2.287,.873,1.738,bone,true,true);
  at(0,.315,4.543,0,()=>f.walk(12.961,5,3.49,2.317));
  for(let i=-2;i<=2;i++)m.dome(2.596*i,3.891,3.424,1.214,.701,.221);
  m.minare(5.919,-3.238,12.99,{r:.456,mat:bone,foot:3.959})
 }
 return [citadel,umayyad,khan,gate,bath,husrev]
}
