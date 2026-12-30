// A02. Ön yüz +Z. Katedralde batı cephesi, sağda güney kulesi vardır.
import {stone,lightStone,baseStone,boards,oak,timber,tile,plaster,linen,brick,slate,brass,iron,black} from '../geometri.mjs';
const {PI,sin,cos,abs,floor,ceil}=Math;
export function vienna(k,p,h,e){
 const {at,box,rod,beam,cyl,face,panel,ring,sphere}=k;
 const {arch,roof,door,lean}=p;
 const {archWindow,wall,both,steps,panes,passage}=h;
 const {crosses,drawbridge,gate,band,sand,fascia,lancet,taper}=e;
 const alabaster={...lightStone,tint:0xf6f3eb},tan={...plaster,tint:0xffe6c4};
 const green={...boards,tint:0xaba86a,base:0x7d723f};
 function entrance(z,width,spring,gothic,base=.223){
  const x=width*.5,rise=gothic?x*1.24:x;
  const depth=.272;
  const t=(i,dz)=>[x*cos(i*PI/12),spring+rise*sin(i*PI/12)*(gothic?1-.29*abs(cos(i*PI/12)):1),z+dz];
  for(let i=0;i<12;i++)face([0,spring-.03,z+.067],t(i,.067),t(i+1,.067),null,0x4d301e);
  door(0,base,z+.047,width-.072,spring-base+.046,true,true);
  for(let j=0;j<3;j++){
   const rad=width/2+j*.201,depth=.174+j*.093;
   for(const s of [-1,1]){
    box(s*(rad+.092),(spring+base)*.5,z+depth*.5,.183,spring-base,depth,j===1?baseStone:lightStone);
    box(s*(rad+.092),spring,z+depth*.5,.244,.154,depth+.124,sand)
   }
   arch(0,spring,z+depth*.5,rad*2,rise+.201*j,.182,depth,j===1?sand:alabaster,false,gothic,10)
  }
  steps(0,0,z+.134,width+1.63,base,3,.19,sand)
 }
 function gable(z,y,w,rise,mat=lightStone){
  for(const s of [-1,1]){
   const a=[0,y+rise,z+.019],b=[s*w/2,y,z+.019];
   face(a,b,[0,y,z+.019],null,mat,[[.5,.98],[s<0?0:1,0],[.5,0]]);
   beam(a,b,.127,sand,.143)
  }
 }
 function finial(x,y,z,h,r=.161,n=6){
  cyl(x,y+.092,z,1.102*r,.184,sand,n);
  cyl(x,y+.19+h/2,z,r,h,alabaster,n,.012);
  cyl(x,y+h+.215,z,.049,.171,baseStone,5,.023)
 }
 function nave(x,z,w,d,hgt,rise){
  box(x,hgt/2,z,w,hgt,d,stone);
  band(x,z,w,d,.331,baseStone,.411);fascia(x,z,w,d,hgt-.143);
  at(x,0,z,PI/2,()=>roof(0,hgt,0,d+.521,w+.453,rise,.5));
  at(x,0,z,0,()=>gable(d/2+.032,hgt-.066,w,rise-.085))
 }
 // Çokgen koro bölümü. Pencereler cephelerin orta eksenine bakar.
 function chancel(z,r,height,rise,got=true){
  const n=10,edge=r*cos(PI/n);
  cyl(0,height/2,z,r,height,lightStone,n);
  for(const y of [.271,height-.164])cyl(0,y,z,r+.143,.249,sand,n);
  cyl(0,height+rise/2,z,r+.212,rise,tile,n,.05);
  for(let i=-2;i<=2;i++){
   const a=PI+2*PI*i/n;
   at(0,0,z,a,()=>{
    if(got)lancet(0,height*.311,edge,1.01*r/2.9,height*.569,true);
    else archWindow(0,height*.34,edge,.735,height*.492,sand,true);
   });
   at(0,0,z,a+PI/n,()=>{
    box(0,height*.488,edge+.303,.362,height*.976,.591,sand);
    box(0,.218,edge+.348,.459,.413,.659,baseStone);
    if(got)finial(0,height-.149,edge+.309,1.593,.26);
   })
  }
 }
 function stephansdom(){
  const wallHeight=6.947,top=11.517,half=3.83,front=7.914,back=-6.308;
  box(0,wallHeight/2,.803,7.497,wallHeight,front-back,lightStone);
  band(0,.803,7.497,front-back,.432,baseStone,.677);
  fascia(0,.803,7.497,front-back,wallHeight-.123);
  chancel(back+.132,3.512,6.718,3.407);
  // Renkli kiremitler. Her satırın başlangıcı kırık çizgiye uyar.
  const pattern=[0x204945,0x315953,0xb19945,0xe6ae43,0x9d4c28,0xefe0aa,0x4c624e,0x425254];
  for(const s of [-1,1]){
   const point=(u,v)=>[s*half*(1-v),wallHeight+(top-wallHeight)*v,front+.048-(front-back+.268)*u];
   for(let i=0;i<40;i++)for(let j=0;j<11;j++){
    const phase=abs((i+2)%12-6),paint=pattern[(phase+j)%8];
    const x=i/40,y=j/11;
    face(point(x,y),point(x+1/40,y),point(x+1/40,y+1/11),point(x,y+1/11),paint)
   }
   for(let i=0;i<7;i++){
    const z=6.33-i*1.941;
    at(3.751*s,0,z,s*PI/2,()=>{
     lancet(0,1.833,0,.882,4.078,i%2===0);
     for(const side of [-1,1])beam([side*.673,5.736,.091],[0,6.705,.091],.098,alabaster)
    });
    if(i===3||i===4)continue;
    const X=s*3.921,Z=z-.953;
    box(X,2.998,Z,.76,5.996,.451,stone);
    box(X,.297,Z,.994,.59,.576,baseStone);
    for(const y of [1.303,4.391,5.81])box(X,y,Z,.877,.142,.573,sand);
    finial(X,6.08,Z,1.428,.253);
   }
  }
  beam([0,top,front+.129],[0,top,back-.34],.136,0xaf7b2c);
  for(const s of [-1,1]){
   at(0,0,s>0?front:back-.071,s>0?0:PI,()=>gable(.025,wallHeight-.016,half*2,top-wallHeight-.018));
  }
  // Batı kapısı ve alçak ikiz kuleler.
  entrance(front,1.828,2.224,true,.315);
  for(let n=-2;n<=2;n++)archWindow(.834*n,4.208,front+.006,.517,1.327,sand);
  box(0,3.819,front+.067,5.725,.165,.239,baseStone);
  box(0,5.851,front+.061,5.794,.151,.196,sand);
  for(const s of [-1,1]){
   const x=3.169*s,z=7.479;
   box(x,3.599,z,1.264,7.2,1.561,stone);
   for(let h of [1.09,3.179,5.819,7.165])band(x,z,1.286,1.59,h,sand);
   for(let y of [1.443,3.675,6.024])archWindow(x,y,z+.785,.304,1.036,sand);
   for(let i=0;i<8;i+=2)at(x,0,z,i*PI/4,()=>archWindow(0,7.644,.639,.245,.982,sand));
   cyl(x,7.983,z,.695,1.689,alabaster,8);
   cyl(x,8.778,z,.791,.192,sand,8);
   cyl(x,9.983,z,.773,2.304,stone,8,.032);crosses(x,11.063,z,.693)
  }
  lancet(0,6.917,front+.069,1.187,2.579,true);
  for(const s of [-1,1])lancet(s*1.092,6.508,front+.069,.516,1.792);
  // İnşa hâlindeki kuzey kulesinde Rönesans başlığı yoktur.
  const side=3.324;
  for(const s of [-1,1]){
   const x=s*4.723,z=-.941,y=s<0?8.108:9.779;
   box(x,y/2,z,side,y,side,stone);
   for(const a of [.31,2.247,5.627,y-.076])band(x,z,side,side,a,sand,a===.31?.483:.216);
   both(x,z,side,side,(w,n,lat)=>{
    if(lat&&n!==s)return;
    for(const dir of [-1,1]){
     box(dir*1.472,3.733,.029,.328,7.46,.435,alabaster);
     finial(dir*1.472,7.45,.044,1.459,.249);
     lancet(dir*.526,2.671,.021,.612,2.579)
    }
    if(s>0)lancet(0,6.519,.025,1.283,2.691,true)
   });
   if(s<0){
    for(let i=0;i<4;i++)at(x,0,z,i*PI/2,()=>{
     box(0,y+.113,1.517,3.07,.228,.207,sand);
     lancet(0,6.019,1.677,.779,1.461)
    });
    continue
   }
   const r=1.602,mid=13.989;
   cyl(x,(mid+y)/2,z,r,mid-y,lightStone,8);
   for(let i=0;i<8;i++)at(x,0,z,(i+.5)*PI/4,()=>{
    lancet(0,10.179,r*cos(PI/8),.672,3.051,false);
    finial(0,i%2?9.542:11.71,1.769,2.218,.273);
    beam([-.437,13.06,1.54],[0,13.854,1.54],.093,sand);
    beam([.437,13.06,1.54],[0,13.854,1.54],.093,sand)
   });
   cyl(x,mid,z,r+.091,.174,baseStone,8);
   const tip=20.787;
   cyl(x,(mid+tip)/2,z,r,tip-mid,alabaster,8,.025);
   for(let i=0;i<8;i++)at(x,0,z,i*PI/4,()=>{
    rod([0,mid,1.638],[0,tip,.024],.083,sand,5,.033);
    for(let j=0;j<4;j++){
     const f=.083+j*.189;
     box(0,mid+(tip-mid)*f,(1-f)*1.633,.166,.198,.195,sand)
    }
   });
   for(let i=1;i<=3;i++)cyl(x,mid+(tip-mid)*i/4,z,r*(1-i/4)+.102,.103,baseStone,8);
   crosses(x,tip-.065,z,.914)
  }
 }
 function hofburg(){
  const len=12.26,w=3.624,mid=6.799,height=5.34;
  const smallPane=(x,y,z,dir=1)=>{
   const w=.285,t=.475;
   face([x-w,y-t,z],[x+w,y-t,z],[x+w,y+t,z],[x-w,y+t,z],0x473629);
   for(const [a,v] of [[w,.035],[.031,t]])face([x-a,y-v,z+.023*dir],[x+a,y-v,z+.023*dir],[x+a,y+v,z+.023*dir],[x-a,y+v,z+.023*dir],0xb79d76);
   box(x,y-.473,z+.034*dir,.774,.102,.145,sand);
  };
  box(0,.067,0,11.291,.136,11.291,sand);
  for(let j=0;j<4;j++)at(0,0,0,j*PI/2,()=>{
   if(!j)gate(0,mid,2.021,w,1.521,1.105,len,height,true,tan);
   else box(0,height/2,mid,len,height,w,tan);
   for(const n of [-1,1]){
    box(n*3.568,.265,mid,5.109,.538,w+.177,baseStone);
    if(j)box(n*.541,.263,mid,1.104,.532,w+.182,baseStone)
   }
   const front=mid+w/2;
   for(let i=-3;i<=3;i++){
    const x=i*1.528;
    if(j||abs(i)>1)smallPane(x,1.448,front+.012);
    smallPane(x,3.817,front+.012);
    if(i%2===0){
     box(x,5.995,front-.606,.739,1.316,.841,plaster);
     box(x,6.147,front-.185,.31,.537,.034,black);
     at(x,0,front-.536,PI/2,()=>roof(0,6.619,0,1.139,.96,.452))
    }
   }
   for(let i=-2;i<=2;i++){
    const cx=i*1.987;
    p.spandrel(cx,1.444,mid-2.494,1.781,.828,.421,sand);
    for(const u of [-.936,.936])box(cx+u,.74,mid-2.494,.154,1.51,.461,stone);
    if(j||i!==0)smallPane(cx,1.512,mid-w/2-.037,-1);
    smallPane(cx,3.78,mid-2.83,-1)
   }
   box(0,3.872,mid-2.258,10.324,2.911,1.078,plaster);
   fascia(0,mid-.391,10.694,w+1.139,height-.09);
   roof(0,height,mid-.313,len+.316,w+1.64,2.278,.391)
  });
  for(const x of [-mid,mid])for(const z of [-mid,mid]){
   // Kuzey kulesinin hasarlı üst katı 1549'a kadar yenilenmedi.
   const cut=x<0&&z>0,ty=cut?5.897:8.398;
   box(x,ty*.5,z,3.967,ty,3.973,stone);
   box(x,.378,z,4.169,.757,4.177,baseStone);
   fascia(x,z,3.967,3.973,ty-.35);
   both(x,z,3.967,3.973,(d,dir,lat)=>{
    const outside=(lat?x:z)*dir>0;
    if(outside){
     archWindow(0,1.781,0,.422,1.108,sand);
     archWindow(0,4.042,0,.447,1.179,baseStone)
    }
    if(!cut)panes(0,6.436,0,3,.979,.306,.886,sand,false,false);
   });
   if(cut){
    box(x,ty+.017,z,4.087,.194,4.102,timber);
    roof(x,ty+.164,z,4.35,4.35,.564,0,slate)
   }else{
    roof(x,ty,z,4.396,4.396,2.731,0);
    sphere(x,ty+2.836,z,.134,.161,.134,brass,7,4)
   }
  }
 }

 function fortifiedFront(south){
  const height=south?5.951:8.26,depth=south?3.692:4.442;
  const span=south?4.948:4.65,top=south?3.437:4.206;
  const z=depth/2;
  gate(0,0,2.63,depth,2.079,1.536,span,height,true);
  fascia(0,0,span,depth,height-.118);
  for(const side of [-1,1]){
   const width=south?5.64:4.636,x=side*(span/2+width*.5-.135);
   wall(x-width/2,-.305,x+width/2,-.305,top,1.077,7,top,false);
   for(let i=0;i<2;i++){
    const u=x+(i-.5)*width*.512;
    taper(u,.393,.687,.675,2.701);
    if(!south)archWindow(u,1.623,.244,.159,.666,sand)
   }
  }
  if(south){
   // Kärntnertor'un yanındaki erken gözetleme kulesi.
   box(4.436,5.118,-2.589,4.079,10.236,4.249,stone);
   band(4.436,-2.589,4.079,4.249,6.717,sand,.146);
   fascia(4.436,-2.589,4.137,4.249,10.089);
   both(4.436,-2.589,4.079,4.249,(w,s,side)=>{
    for(const y of [2.688,5.317,7.756]){
     if(y===2.688&&!side&&s>0)continue;
     panes(0,y,0,2,1.476,.327,.953,sand,true,false)
    }
    for(const i of [-1,0,1]){
     box(i*1.19,9.773,.112,.184,.366,.313,baseStone)
    }
   });
   roof(4.436,10.291,-2.589,4.619,4.822,3.438,.176);
   roof(0,height,0,5.443,4.129,1.591,.092);
   drawbridge(0,z,2.601,5.059,.398,false);
   for(const side of [-1,1]){
    for(let j=0;j<4;j++)box(side*1.164,.197,z+.212+j*1.489,.196,.391,.207,timber);
    beam([side*1.224,.091,z+5.814],[side*1.224,.371,z+5.013],.172,oak)
   }
   for(let j=0;j<4;j++)box(0,.363-j*.091,z+5.136+.247*j,2.632,.121,.264,boards);
   box(0,5.223,z+.406,4.492,1.297,1.119,green);
   for(const t of [-1,1])box(0,5.223+t*.593,z+1.012,4.767,.112,.178,oak);
   for(let n=-6;n<=6;n++){
    box(.354*n,5.211,z+.981,.045,1.126,.077,timber);
    if(n%3===0){
     box(n*.354,5.302,z+1.034,.157,.427,.037,black);
     beam([n*.354,3.852,z-.047],[n*.354,4.68,z+.982],.168,timber)
    }
   }
   roof(0,5.928,z+.447,4.942,1.718,.725,.38);
   panes(0,4.021,-z-.05,3,1.265,.503,1.285,sand);
  }else{
   at(0,0,0,PI/2,()=>roof(0,height,0,depth+.812,span+.612,3.301));
   for(let s of [-1,1])at(0,0,0,s<0?PI:0,()=>{
    gable(z+.059,height-.014,span,3.104,stone);
    archWindow(0,8.548,z+.075,.298,.851,sand,true);
    for(const a of [-1,1]){
     box(a*1.877,2.831,z+.021,.42,5.664,.211,sand);
     box(a*1.877,.35,z+.059,.602,.701,.44,baseStone);
     for(const y of [4.428,6.314])archWindow(.749*a,y,z,.257,1.025,sand,true)
    }
    for(let i=-4;i<=4;i++)box(i*.493,7.858,z+.022,.232,.383,.291,baseStone)
   });
   for(const side of [-1,1]){
    const x=side*4.484;
    box(x,3.6,.233,4.558,1.162,1.017,boards);
    for(let i=-3;i<=3;i++)box(x+i*.686,3.715,.743,.608,.785,.032,black);
    for(let y of [3.077,4.167])box(x,y,.738,4.624,.138,.162,timber);
    for(let i=-2;i<=2;i++){
     box(x+.882*i,3.711,.813,.149,1.318,.151,oak);
     beam([x+.882*i,2.291,.148],[x+.882*i,3.043,.756],.156,timber)
    }
    roof(x,4.426,.016,4.924,2.295,.888,.499);
    at(2.328*side,0,0,side*PI/2,()=>panes(0,6.27,0,2,1.68,.311,1.033,sand,true,false));
   }
  }
 }
 function schottenkirche(){
  nave(0,1.418,4.485,13.333,5.806,2.308);
  entrance(8.097,1.729,1.817,false);
  panes(0,3.636,8.09,3,.881,.462,1.249,sand,true,false);
  box(0,6.564,8.131,.097,.944,.093,iron);
  box(0,6.72,8.131,.61,.118,.096,iron);
  for(const s of [-1,1]){
   const x=s*3.158;
   box(x,1.53,3.507,2.046,3.054,9.112,lightStone);
   fascia(x,3.507,2.046,9.112,2.989);
   archWindow(x,1.074,8.066,.615,1.331,sand,true);
   at(x,0,3.428,s*PI/2,()=>lean(0,3.067,0,9.769,2.576,1.266));
   face([s*1.99,3.065,8.08],[s*4.299,3.065,8.08],[s*1.99,4.35,8.08],null,lightStone);
   at(s*4.179,0,3.516,s*PI/2,()=>{
    panes(0,1.034,0,6,1.427,.559,1.403,sand,true,false);
    panes(0,4.271,-1.931,6,1.427,.536,1.021,sand,true,false);
    for(let i=-3;i<=3;i++){
     box(i*1.427,1.476,0,.239,2.957,.28,sand);
     box(i*1.427,2.737,0,.392,.204,.359,baseStone)
    }
   })
  }
  box(0,2.917,-2.512,10.68,5.837,3.777,stone);
  roof(0,5.86,-2.512,11.279,4.398,2.175);
  for(const s of [-1,1])at(s*5.345,0,-2.512,s*PI/2,()=>{
   for(let i of [-1,1])lancet(i*.699,1.474,0,.869,3.636,true);
   gable(0,5.792,3.806,2.152);
   archWindow(0,6.065,.027,.265,.799,sand)
  });
  chancel(-5.439,3.234,6.661,3.372,true);
  box(0,7.416,-2.483,3.28,4.582,3.28,lightStone);
  fascia(0,-2.483,3.28,3.28,9.626);
  both(0,-2.483,3.28,3.28,()=>panes(0,8.248,0,2,1.041,.74,1.151,sand,true,false));
  roof(0,9.743,-2.483,3.856,3.87,2.231,0);
  crosses(0,12.01,-2.483,.84)
 }
 function ruprecht(){
  nave(.664,-.12,4.546,8.418,5.022,2.442);
  chancel(-3.846,2.227,4.612,1.791,false);
  entrance(4.094,1.309,1.688,false);
  for(const i of [-1,1])archWindow(.64*i,3.106,4.099,.415,1.107,sand,true);
  box(.65,5.684,4.154,.102,1.032,.08,iron);
  box(.65,5.86,4.154,.612,.114,.08,iron);
  box(3.689,1.497,.207,2.457,2.992,7.644,stone);
  fascia(3.689,.207,2.43,7.64,2.818);
  at(3.866,0,.207,PI/2,()=>lean(0,3.014,0,8.105,2.812,1.288));
  for(const side of [-1,1]){
   const z=.207+side*3.822;
   face([2.597,2.982,z],[5.109,2.982,z],[2.597,4.311,z],null,sand);
   archWindow(3.875,1.027,z+(side<0?-.051:.013),.544,1.298,sand,true)
  }
  at(4.921,0,.222,PI/2,()=>panes(0,.928,0,5,1.464,.625,1.387,sand,true,false));
  at(-1.618,0,-1.306,-PI/2,()=>panes(0,1.576,0,4,1.531,.641,1.79,sand,true,false));
  const X=-2.838,Z=2.409;
  box(X,4.394,Z,3.174,8.791,3.172,stone);
  for(const y of [.332,4.719,6.647,8.557])band(X,Z,3.265,3.241,y,y===.332?baseStone:sand,y===.332?.458:.189);
  both(X,Z,3.174,3.172,(d,s,side)=>{
   if(!side||s<0)for(let i=0;i<2;i++)archWindow(0,1.303+i*1.734,0,.222,.762,sand);
   for(const y of [5.134,6.998]){
    panes(0,y,0,2,.884,.676,1.194,alabaster,true,false);
    p.column(0,y,0,1.03,.112)
   }
  });
  roof(X,8.794,Z,3.711,3.71,3.048,0);crosses(X,11.87,Z,.692)
 }
 return {stephansdom,hofburg,karntnertor:()=>fortifiedFront(true),schottentor:()=>fortifiedFront(false),schottenkirche,ruprechtskirche:ruprecht}
}
