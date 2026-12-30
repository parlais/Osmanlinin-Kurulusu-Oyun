// A01. İki farklı kapı kurgusu, nehir bataryası ve kalenin iki kesimi.
import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,brick,slate,brass,iron,black} from '../geometri.mjs';
const {PI,sin,cos,abs,sqrt,hypot,atan2}=Math;
export function belgrade(k,p,h,e){
 const {at,box,rod,beam,cyl,face,panel,ring,pick,rnd}=k;
 const {arch,roof,barrel,crate,door,lean}=p;
 const {archWindow,crenels,passage,wall,towerBox,canopy,both,steps,panes}=h;
 const {crosses,squareTower,drawbridge,gate,band,sand,fascia,coral}=e;
 // Her iki kapı ve iç kemer gerçekten açıktır. Kule kapıya yandan bakar.
 function despot(){
  const span=8.1;
  for(const [z,y,d] of [[3.92,5.41,1.47],[-3.78,6.32,1.2]]){
   gate(0,z,2.467,d,2.01,1.19,span,y);
   crenels(0,z,y,span+.051,d,9,2,.658,true);
   for(const s of [-1,1]){
    archWindow(s*2.745,3.589,z+d/2,.233,.773,baseStone);
    archWindow(s*2.648,3.588,z-d/2-.04,.225,.717,baseStone);
    box(s*3.638,.204,z,.644,.408,d+.328,baseStone)
   }
  }
  for(const s of [-1,1]){
   wall(s*3.66,-3.23,s*3.66,3.29,4.92,.81,7,4.15,false);
   if(s<0){
    box(-3.99,3.037,-2.33,.336,6.07,2.45,sand);
    for(let i=0;i<13;i++)box(-3.096,.18+i*.18,1.991-i*.312,.894,(i+1)*.36,.34,baseStone)
   }
   towerBox(3.677*s,3.868,1.762,2.04,5.581,3,3,false,true);
   for(const level of [1.8,3.881])archWindow(3.677*s,level,4.892,.184,.58,sand)
  }
  const tx=4.622,tz=-3.009;
  // Batı kanadı, iç ve dış geçitlerin orta hattını da aynı eksende tutar.
  wall(-6.718,-3.78,-3.874,-3.78,5.673,1.199,4,5.673,false);
  for(const sign of [-1,1])at(-5.323,0,-3.78+sign*.601,sign<0?PI:0,()=>{
   for(const x of [-.599,.599])archWindow(x,3.42,0,.193,.734,sand)
  });
  towerBox(tx,tz,3.86,3.95,9.734,5,5,false,true);
  fascia(tx,tz,4.141,4.178,8.853);
  both(tx,tz,3.86,3.95,(w,s,side)=>{
   for(let i=0;i<5;i++)box((i-2)*.773,8.563,.096,.218,.51,.265,baseStone);
   for(const x of [-.593,.593])archWindow(x,7.107,0,.298,.782,brick,true);
   if(side&&s===1||!side&&s===-1)for(const y of [2.035,4.76])archWindow(0,y,0,.229,.73,baseStone)
  });
  // Sağanağa karşı kiremit saçaklı çıkma ve duvar nişi.
  const balcony=(z,y,w,paint)=>{
   box(0,y,z,w,.659,.694,paint);
   box(0,y-.314,z,w+.121,.145,.79,baseStone);
   for(let i=-2;i<=2;i++){
    box(i*w*.192,y-.571,z-.013,.213,.45,.557,sand);
    box(i*w*.178,y+.017,z+.35,.121,.313,.028,black)
   }
   roof(0,y+.378,z,w+.3,.988,.283,.391)
  };
  balcony(4.895,4.268,2.634,lightStone);
  balcony(-2.913,4.362,2.832,sand);
  archWindow(0,5.033,-3.17,.594,.895,brick,true);
  for(let j=0;j<4;j++)box(0,.045,2.51-j*1.667,2.98,.088,1.67,j%2?sand:baseStone)
 }
 function drumTower(x,z,r,height){
  const n=24,m=16;
  cyl(x,.57,z,r+.384,1.14,baseStone,n,r+.027);
  for(let i=0;i<4;i++){
   const row=(height-.84)/4;
   cyl(x,.84+(i+.5)*row,z,r,row+.017,stone,n)
  }
  for(const a of [.93,height*.484,height-.6])cyl(x,a,z,r+.066,.154,a===.93?sand:brick,n);
  cyl(x,height-.152,z,r+.105,.363,baseStone,n,r+.235);
  cyl(x,height+.154,z,r+.242,.321,stone,n);
  for(let j=0;j<m;j++)at(x,0,z,j*PI*2/m,()=>{
   box(0,height+.627,r+.023,.636,.68,.425,stone);
   box(0,height+.982,r+.023,.692,.088,.486,brick);
   box(0,height-.429,r+.051,.235,.443,.244,sand);
   if(j%2===0)for(const y of [height*.235,height*.657]){
    box(0,y,r-.04,.196,.69,.11,black);
    box(0,y-.348,r,.346,.078,.165,sand);
   }
  })
 }
 function zindan(){
  const r=2.832;
  for(const x of [-4.067,4.067])drumTower(x,1.715,r,6.44);
  gate(0,1.95,2.61,1.522,1.892,1.249,4.38,5.196,false,sand);
  crenels(0,1.95,5.196,4.343,1.524,6,2,.539,true);
  for(let i=-2;i<=2;i++){
   box(i*.529,4.423,2.74,.227,.366,.194,baseStone);
   box(i*.529,4.144,2.707,.17,.235,.11,black)
  }
  box(0,4.794,2.819,3.116,.428,.32,stone);
  box(0,5.01,2.835,3.253,.105,.38,brick);
  drawbridge(0,2.704,2.417,4.389,.209);
  for(let i=0;i<16;i++)box(0,.047,2.486-i*.45,2.531,.096,.456,sand);
  // Yuvarlak ön avlu arka kapıya bağlanır.
  gate(0,-6.427,2.64,.811,1.92,1.173,3.483,4.398);
  for(const s of [-1,1]){
   let ax=5.834,az=.23;
   for(let j=1;j<=5;j++){
    const a=j*PI/10,x=1.511+4.323*cos(a),z=.23-6.657*sin(a);
    wall(s*ax,az,s*x,z,4.398,.845,3,4.398,false);
    ax=x;az=z
   }
   for(let i=0;i<14;i++){
    const u=i*.319;
    box(s*3.83,(i+1)*.158,-.903-u,.882,(i+1)*.315,.351,stone)
   }
  }
 }
 function nebojsa(){
  const n=8,r=3.19,ap=r*cos(PI/n),height=10.866;
  at(0,0,0,PI/n,()=>{
   cyl(0,.673,0,r+.36,1.346,baseStone,n,r);
   cyl(0,.108,0,r+.42,.216,sand,n);
   for(let j=0;j<5;j++){
    cyl(0,2.193+j*1.857,0,r,1.869,j%2?coral:stone,n);
    cyl(0,1.303+j*1.857,0,r+.118,.151,j%2?sand:brick,n)
   }
   cyl(0,10.484,0,r+.166,.37,sand,n);
   cyl(0,10.766,0,r+.112,.261,stone,n);
  });
  steps(0,0,ap+.041,1.514,.954,4,.231);
  for(let j=0;j<n;j++)at(0,0,0,j*PI/4,()=>{
   for(let i=0;i<5;i++){
    const y=2.191+i*1.857,x=(i%2?-.15:.15);
    if(j===0&&!i){
     door(0,.949,ap+.016,.945,1.631,false);
     arch(0,2.408,ap+.034,1.02,.482,.132,.138,brick);
     continue
    }
    if(j%4===1&&i%2===1||j%4===3&&i%2===0)continue;
    box(x,y,ap+.014,.851,.772,.038,sand);
    box(x,y,ap+.046,.647,.532,.048,black);
    box(x,y-.32,ap+.087,.973,.142,.242,baseStone);
    if(i%3!==2){
     rod([x,y,ap+.074],[x,y,ap+.47],.181,iron,10,.133);
     ring(x,y,ap+.441,.135,.03,0x786851,10,4,'xy');
     rod([x,y,ap+.465],[x,y,ap+.477],.089,black,9)
    }
   }
   for(const u of [-.832,0,.832]){
    box(u,height+.355,ap-.054,.564,.782,.439,stone);
    box(u,height+.778,ap-.054,.596,.067,.48,brick)
   }
  })
 }
 function citadel(){
  gate(0,6.139,2.297,1.48,1.503,.91,4.281,4.336);
  crenels(0,6.139,4.336,4.32,1.495,5,2,.51,false);
  drawbridge(0,6.854,2.069,2.36,.183,false);
  for(const sign of [-1,1]){
   wall(1.953*sign,6.092,8.024*sign,.641,3.528,.64,9,3.759,false);
   wall(8.024*sign,.64,6.933*sign,-5.471,3.759,.64,7,3.895,false);
   const z=sign<0?.826:-4.931;
   squareTower(sign*(sign<0?7.648:6.625),z,3.112,3.17,sign<0?7.627:8.433,2.008);
  }
  wall(-7.06,-5.4,6.926,-5.4,3.874,.663,16,3.888,false);
  towerBox(-6.889,-5.221,2.407,2.568,4.93,3,3,false,true);
  towerBox(7.909,.485,2.212,2.358,4.948,3,3,false,true);
  box(0,.057,0,9.39,.111,6.6,sand);
  box(-1.083,2.422,-3.845,8.831,4.83,2.537,plaster);
  for(let i=0;i<5;i++)passage(i*1.717-4.537,-2.052,1.476,.493,1.209,.577,lightStone,false);
  box(-1.083,3.429,-2.3,8.831,2.97,1.259,sand);
  for(let i=-2;i<=2;i++)p.window(-1.083+i*1.732,3.269,-1.657,.716,1.09,true);
  for(let i=-5;i<=5;i++)box(-1.083+i*.857,3.423,-1.651,.118,2.331,.126,timber);
  for(const y of [2.28,4.694])box(-1.083,y,-1.639,8.927,.188,.149,oak);
  roof(-1.083,4.831,-3.385,9.553,4.176,1.582,.34);
  // Küçük saray şapeli ve erzak yapısı.
  at(3.747,0,.393,-.227,()=>{
   box(0,1.29,0,2.638,2.58,3.768,lightStone);
   door(0,.111,1.891,.801,1.32);archWindow(0,1.68,1.888,.356,.593,brick);
   at(0,0,0,PI/2,()=>roof(0,2.608,0,4.199,3.08,.883));
   h.drum(0,3.1,-.464,.72,1.101,5,sand,brick);
   canopy(0,4.201,-.464,.806,.538,false);crosses(0,4.705,-.464,.797)
  });
  at(-3.16,0,1.313,.469,()=>{
   box(0,1.161,0,3.477,2.32,2.48,plaster);
   door(.05,.077,1.247,1.241,1.825);
   roof(0,2.35,0,3.896,3.027,1.014,.197);
  });
  for(let i=-1;i<=1;i++)barrel(i*.661-1.264,.116,.278*i,.825)
 }
 function church(){
  const redband=(x,z,w,d,hgt)=>{
   box(x,hgt/2,z,w,hgt,d,lightStone);
   for(const y of [.45,1.007,2.987,hgt-.143])band(x,z,w,d,y,brick,.124)
  };
  box(0,.149,0,9.238,.297,10.243,baseStone);
  redband(0,0,8.786,9.947,3.762);
  redband(0,.919,4.089,9.572,5.869);
  redband(0,0,10.112,3.78,5.733);
  for(const s of [-1,1]){
   for(const n of [-1,1])roof(s*2.937,3.755,n*3.347,3.567,3.59,.995,.051);
   at(s*4.401,0,0,s*PI/2,()=>{
    for(const dir of [-1,1])panes(dir*3.408,1.253,0,2,1.028,.503,1.29,brick,false,false);
    panes(0,1.306,.662,3,.877,.586,1.647,brick,true);
    archWindow(0,3.624,.662,.713,1.321,brick,true);
    arch(0,3.642,.747,3.494,1.724,.154,.106,brick);
   });
   archWindow(s*3.274,1.21,4.982,.708,1.69,brick,true)
  }
  for(const x of [-2.882,0,2.882]){
   const r=x===0?1.724:1.116,height=x===0?4.671:3.631,z=-4.849;
   cyl(x,height/2,z,r,height,stone,12);
   for(const y of [.354,1.034,2.856,height-.178])cyl(x,y,z,r+.047,.121,brick,12);
   for(let i=-2;i<=2;i++)at(x,0,z,PI+PI/12+i*PI/6,()=>archWindow(0,1.391,r*cos(PI/12),.371,1.265,brick));
   cyl(x,height+.526,z,r+.236,1.11,tile,12,.132)
  }
  roof(0,5.711,0,10.834,4.293,1.281);
  at(0,0,.369,PI/2,()=>roof(0,5.897,0,11.404,4.73,1.414));
  // Yüksek kasnak, kurşun kubbe ve yatay tuğla sıraları.
  const r=2.059;
  cyl(0,6.892,0,r+.163,.33,sand,12);
  cyl(0,8.107,0,r,2.26,lightStone,12);
  for(const y of [7.214,8.967,9.236])cyl(0,y,0,r+.085,.099,brick,12);
  for(let i=0;i<12;i++)at(0,0,0,(i+.5)*PI/6,()=>{
   archWindow(0,7.473,r*cos(PI/12),.478,1.336,brick,true);
   box(.496,8.201,r*cos(PI/12),.117,1.907,.167,sand)
  });
  canopy(0,9.304,0,r+.196,1.47,false,false,24);crosses(0,10.749,0,1.215);
  door(0,.427,5.717,1.567,2.269,true,true);
  for(const s of [-1,1])p.column(1.185*s,.371,5.869,2.333,.173);
  for(const dir of [-1,1])archWindow(.391*dir,4.044,5.727,.478,1.039,brick);
  arch(0,2.664,5.825,2.019,1.11,.184,.413,lightStone);
  arch(0,2.664,5.818,2.413,1.337,.177,.254,brick);
  steps(0,0,6.023,3.174,.438,3)
 }
 function port(){
  // Popović şek. 78 ve 88'deki doğal koyun açık iskelesi. A01'deki
  // zincirli havuz ve çifte kule bu iki kuşatma için dışarıda kalır.
  const pool=0x256e70;
  box(0,.236,-.403,14.163,.467,12.419,pool);
  box(0,.236,6.224,14.163,.467,.842,pool);
  for(let i=0;i<88;i++){
   const x=(rnd()-.5)*13.16,z=(rnd()-.5)*11.202;
   box(x,.48,z,.19+rnd()*.617,.018,.026+rnd()*.073,pick([0x318881,0x508e82,0x225d5e]))
  }
  // Kara tarafında taş tahkimat ve tahta yükleme sahanlığı.
  box(0,.528,-6.158,14.248,1.044,1.12,sand);
  for(let i=0;i<18;i++){
   box(-6.71+i*.79,.641,-5.585,.76,.739+rnd()*.125,.287,pick([stone,baseStone,sand]));
   box(-6.71+i*.79,1.131,-6.166,.779,.18,1.248,pick([lightStone,sand]))
  }
  function jetty(length){
   const n=Math.ceil(length/.361);
   for(let i=0;i<n;i++)box(0,1.16,(i+.5)*length/n,2.02,.156,length/n-.013,pick([oak,boards,boards]));
   for(let x of [-.849,.849])for(let j=0;j<=Math.ceil(length/1.47);j++)cyl(x,.71,j*length/Math.ceil(length/1.47),.118,1.405,oak,8)
  }
  at(-5.75,0,-6.02,0,()=>jetty(10.994));
  at(-4.721,0,-4.966,PI/2,()=>jetty(11.472));
  at(5.775,0,-4.021,0,()=>jetty(7.338));
  for(const x of [-3.672,-.494,2.77,5.93]){
   box(x,2.313,-4.196,.206,2.491,.211,timber);
   box(x,2.313,-6.141,.206,2.491,.211,timber);
   beam([x,2.683,-4.196],[x+.585,3.552,-4.196],.134,oak);
   beam([x,3.52,-6.5],[x,3.52,-3.761],.19,timber)
  }
  roof(1.23,3.518,-5.17,10.752,3.332,1.197,.4);
  for(let i=0;i<5;i++)barrel(-5.892,1.23,i*.924-5.307,.857);
  for(let i=0;i<6;i++)crate(-2.964+i*1.456,1.245,-5.039,.954);
  for(const z of [-2.74,-1.67,-.58])barrel(6.046,1.237,z,.927);
  crate(5.823,1.24,.784,.852);
  crate(5.426,1.24,1.762,.823);
  // Kıyı kazıklarına bağlı halatlar.
  for(const s of [-1,1]){
   rod([-2.663+s*.36,1.657,s*3.462],[-4.92,1.441,s*3.497],.035,linen,6);
   cyl(-4.92,.784,s*3.497,.107,1.551,oak,9);
   ring(-4.92,1.416,s*3.497,.135,.036,linen,9,4,'xz')
  }
  at(-2.663,.473,-.274,.107,()=>{
   const parts=10;
   const hull=(j,dir,top)=>{
    const u=j*2/parts-1,w=dir*(1-u*u);
    return [w*(top?1.155:.917),top?.82+.42*u*u:0,u*(top?3.592:3.397)]
   };
   for(let i=0;i<parts;i++){
    const a=hull(i,-1,true),b=hull(i,1,true),c=hull(i+1,1,true),d=hull(i+1,-1,true);
    if(i===0)face(a,c,d,null,oak);else if(i===parts-1)face(a,b,c,null,oak);else panel(a,b,c,d,boards);
    for(const dir of [-1,1]){
     const u=hull(i,dir,true),v=hull(i+1,dir,true);
     panel(hull(i,dir,false),hull(i+1,dir,false),v,u,oak);
     rod(u,v,.061,boards,6)
    }
   }
   cyl(0,2.513,0,.099,4.812,oak,8,.058);
   rod([0,3.362,-2.341],[0,3.528,2.343],.058,oak,7);
   for(let i=0;i<9;i++)at(0,3.279+.03*i,-2.011+i*.496,0,()=>k.sphere(0,0,0,.159,.224,.391,linen,6,4));
   for(const s of [-1,1]){
    rod([0,4.876,0],[0,1.235,s*3.502],.026,timber,5);
    rod([.125,1.167,s*2],[.936,1.263,s*2.422],.05,oak,6);
    barrel(0,.864,.953*s,.716)
   }
  })
 }
 return {'despot-gate':despot,'zindan-gate':zindan,nebojsa,'despot-castle':citadel,'belgrade-church':church,'danube-port':port}
}
