// S07 · Seyhan ve Ramazanoğulları. Köprünün yerel X ekseni uzundur.
// Tümü ayrı envanter karşılıkları olduğu için bitişik yapılar birleştirilmez.
import {stone,lightStone,baseStone,brick,oak,timber,boards,tile,slate} from '../../geometri.mjs';
import {lime,ochre} from '../../Yeni/Anadolu/ortak.mjs';
import {dark,lead} from './detay.mjs';
const {PI:pi,sin,cos,abs}=Math,tau=2*pi;
export function adana(k,p,h,a,d){
 const {at,face,panel,beam,box,cyl}=k;
 function kopru(){
  // 16 ana ve 5 tahliye gözü. Taş tabliye ortada 2,5 m kadar yükselir.
  const span=2.233,w=1.692,depth=1.375,gap=span-w;
  const height=x=>1.368+.306*(1-abs(x)/(8.5*span));
  const path=(x,u)=>{
   const a=x-u/2,b=x+u/2;
   const pt=(x,z,t)=>[x,height(x)+t,z];
   const slope=(z,dz,t,thick,mat)=>{
    const q=[pt(a,z+dz,t),pt(b,z+dz,t),pt(b,z-dz,t),pt(a,z-dz,t)];
    const layer=q.map(([x,y,z])=>[x,y-thick,z]);
    panel(...q,mat);panel(...layer,mat,.797);
    for(let j=0;j<4;j++)panel(q[j],q[(j+1)%4],layer[(j+1)%4],layer[j],mat);
   };
   slope(0,.747,.051,.147,lightStone);
   for(const s of [-1,1]){
    slope(s*.662,.076,.216,.19,stone);
    slope(s*.657,.095,.254,.057,lightStone);
   }
  };
  function pier(x,D,drain){
   const H=height(x)-.054;
   if(drain){
    for(const s of [-1,1])box(x+s*.212,H*.5,0,.139,H,depth,stone);
    p.spandrel(x,H-.326,0,.308,.148,depth,stone,false);
    d.arch(x,H-.321,0,.304,.162,.063,depth+.069,lightStone,ochre,false,8);
    box(x,.5*(H-.33),0,.314,H-.33,depth,stone);
   }else box(x,H*.5,0,D,H,depth,stone);
   box(x,.127,0,D+.058,.254,depth+.238,baseStone);
   for(const s of [-1,1]){
    // Üçgen memba selyaranı ve mansap mahmuzu.
    const P=[x-D*.537,0,s*.672],Q=[x+D*.537,0,s*.672],V=[x,0,s*(s===1?1.166:1.014)];
    const top=t=>[t[0],.711,t[2]],peak=[x,.952,s*.662];
    panel(P,V,top(V),top(P),baseStone);
    panel(Q,V,top(V),top(Q),stone);
    face(top(P),peak,top(V),null,lightStone);
    face(top(Q),peak,top(V),null,ochre);
   }
  }
  for(let i=0;i<16;i++){
   const x=(i-7.5)*span,H=height(x),spring=H-1.087;
   p.spandrel(x,spring,0,w,.876,depth,stone);
   d.arch(x,spring,0,w-.043,.846,.129,depth+.058,lightStone,ochre,false,12);
   for(const s of [-1,1])box(x+s*(w*.51),spring-.034,0,.219,.097,depth+.121,baseStone);
   if(i>0)pier(x-span/2,gap+.026,[2,5,8,11,14].includes(i));
   path(x,span);
  }
  for(const s of [-1,1]){
   pier(s*(8*span+.281),1.122,false);
   path(s*(8*span+.427),.854);
   for(const z of [-.661,.661])box(s*18.42,1.472,z,.233,.58,.242,baseStone);
  }
 }
 function akca(){
  // 9,60 m kare ve iki yöndeki 3,20 m sundurma aynı 3:1 oranı taşır.
  const H=4.825;
  at(-1.138,0,-1.138,0,()=>{
   a.block(0,0,6.874,6.874,H,{levels:[.554,.591],mat:lightStone});
   d.surface(0,H+.051,0,3.218,2.476,[[1,0],[.978,.177],[.843,.531],[.607,.803],[.325,.943],[0,1]],[brick,tile,brick],24);
   for(let i=0;i<6;i++){
    const v=i*pi/14;
    cyl(0,H+.064+2.469*sin(v),0,3.249*cos(v),.044,ochre,24,3.22*cos(v),false);
   }
   d.portal(0,.154,3.414,2.821,4.207);
   h.steps(0,0,4.098,1.91,.209,2,.244);
   for(const s of [-1,1]){
    h.archWindow(s*2.07,1.097,3.479,.631,1.345,baseStone,false,true);
    at(s*3.464,0,0,s*pi/2,()=>h.panes(0,1.291,.019,2,2.961,.836,1.655,ochre,false,true));
   }
   at(0,0,-3.475,pi,()=>h.panes(0,1.054,.037,3,1.923,.789,1.716,ochre,false,true));
   box(1.119,.069,4.55,9.175,.138,2.281,lightStone);
   box(4.567,.069,-.01,2.228,.138,6.894,lightStone);
   // İki sundurmanın ortak köşesi kırma çatı. Arkadan bakıldığında da
   // birleşim çizgisi açıktaki mahyayı ortadan kaldırır.
   const inner=[3.394,4.302,3.394],outer=[5.852,3.614,5.852];
   for(const side of [false,true]){
    const pt=(x,y,z)=>side?[z,y,x]:[x,y,z];
    const A=pt(-3.612,3.614,5.852),B=pt(-3.612,4.302,3.394);
    panel(A,outer,inner,B,boards);
    beam(A,outer,.118,oak);
    beam(A,B,.103,timber);
    for(let i=0;i<5;i++){
     const u=-3.398+i*1.667;
     beam(pt(u,3.553,5.806),pt(u,4.236,3.389),.089,timber);
    }
    face(A,B,pt(-3.612,3.614,3.394),null,oak);
   }
   beam(outer,inner,.151,timber);
   at(1.121,0,4.613,0,()=>{
    for(const x of [-5.65+1.154,-2.571,.462,2.459,4.414])p.column(x,.133,.916,3.538,.112);
   });
   at(4.54,0,0,pi/2,()=>{
    for(let j=-1;j<=1;j++)p.column(j*2.81,.138,1.058,3.52,.121);
   });
  });
 }
 function konak(){
  const W=10.174,D=6.346,H=7.561;
  const fired={...brick,base:0xbb7550,tint:0xf5ceb3,size:2.049};
  const unit=(x,z,w,b,top)=>{
   box(x,1.189,z,w,2.378,b,stone);
   box(x,(top+2.317)/2,z,w,top-2.317,b,fired);
   for(const y of [2.31,4.977,top-.09])box(x,y,z,w+.109,.125,b+.116,lightStone);
   box(x,top,z,w+.152,.122,b+.144,stone);
   h.both(x,z,w,b,L=>box(0,top+.156,0,L,.26,.144,lightStone));
  };
  unit(0,-2.124,W,2.098,H);
  for(const s of [-1,1]){
   const x=s*4.038;
   unit(x,1.039,2.098,4.265,s<0?5.586:H);
   at(x+s*1.063,0,0,s*pi/2,()=>{
    for(const u of [-2.075,0,2.137])for(const y of [1.115,3.778,6.325]){
     if(s<0&&y>6&&u>-1)continue;
     a.lattice(u,y,.013,.511,.917);
    }
   });
   for(const z of [-2.723,2.577])p.chimney(x,s<0&&z>0?5.62:H,z,.487,.679);
   for(const y of [1.163,3.672,6.343]){
    if(s<0&&y>6)continue;
    a.lattice(x,y,3.206,.539,.832);
   }
   at(s*2.978,0,.634,-s*pi/2,()=>{
    a.porch(0,.157,0,3.246,2.188,2,{square:true});
    for(const u of [-.854,.854])a.lattice(u,3.591,.036,.801,1.328);
   });
  }
  unit(0,2.611,6.041,1.117,4.984);
  d.portal(-.577,.079,3.173,2.153,2.958);
  for(const x of [-2.571,1.265,2.533])a.lattice(x,1.051,3.188,.578,.783);
  for(const x of [-2.347,-.931,.545,2.058])a.lattice(x,3.655,3.183,.473,.872);
  at(0,0,-3.201,pi,()=>{
   for(let j=-2;j<=2;j++)for(const y of [1.101,3.581,6.222])a.lattice(j*1.839,y,.03,.506,.917);
  });
  box(0,.074,.546,6.051,.148,3.542,lightStone);
  a.porch(0,.193,-.438,5.877,2.312,3,{base:ochre});
  box(0,2.45,-.666,6.057,.221,1.317,oak);
  box(0,3.552,-.627,5.947,2.047,1.201,boards);
  for(let i=-3;i<=3;i++)a.lattice(i*.813,3.637,.024,.595,1.373);
  for(let i=-2;i<=2;i++)a.lattice(i*1.126,6.254,-1.067,.576,.914);
  d.porchRoof(0,4.708,-.479,6.014,1.418,.404,oak);
 }
 function yag(){
  const H=4.018;
  a.block(0,-.6,12.443,8.822,H,{levels:[.26,.749,.821],mat:lightStone});
  // Beş nef. Ortada daha geniş beşik tonoz, iki yanda alçak örtü.
  for(let i=-2;i<=2;i++){
   const v=Math.sign(i)*(.388+2.313*abs(i));
   a.vault(v,H+.018,-.598,i?2.353:3.032,8.937,i?.891:1.231,tile);
   at(v,0,-5.056,pi,()=>h.archWindow(0,.996,.085,.854,1.672,baseStone,false,true));
  }
  for(const s of [-1,1]){
   at(s*6.228,0,-.552,s*pi/2,()=>{
    for(let j=-1;j<=1;j++){
     h.archWindow(2.851*j,.882,.067,.768,1.538,baseStone,false,true);
     d.arch(2.851*j,2.122,.088,1.671,.836,.152,.176,brick,ochre,true,8);
    }
   });
   for(const x of [2.596,5.04]){
    a.lattice(s*x,1.422,3.84,.636,1.257);
    d.arch(s*x,2.342,3.913,1.957,.857,.125,.192,brick,ochre,true,8);
   }
   h.buttress(s*3.902,3.892,.393,3.744,.532);
  }
  // Kalan kilise bölümü, yan neflerden alçak ve yarım daire apsisli.
  at(-6.314,0,-2.306,0,()=>{
   a.block(0,0,1.903,3.544,2.889,{levels:[.412,.721]});
   a.vault(0,2.914,0,1.933,3.616,.755,tile);
   cyl(0,1.308,-1.745,.863,2.616,stone,12);
   d.terra(0,2.561,-1.743,.888,.411);
   for(const i of [-1,0,1])at(0,0,-1.745,pi+i*.851,()=>h.archWindow(0,1.103,.869,.199,.756,ochre));
  });
  a.minare(5.326,-4.34,10.611,{r:.382,foot:4.942,mat:lightStone,solid:true});
  d.portal(0,.158,3.876,3.43,4.762);
  h.steps(0,0,4.442,2.531,.191,2,.238);
  // Sıcak iklime uygun geniş sundurma, giriş aksı serbest kalır.
  for(const s of [-1,1])at(s*3.754,0,4.721,0,()=>{
   d.porchRoof(0,2.952,0,4.531,2.126,.63,tile);
   a.porch(0,.089,.738,4.083,2.866,2,{striped:true});
  });
 }

 function ulu(){
  // Yerel kuzey -Z. Batıda dârülkurrâ, doğuda tek minare ve türbe.
  const body=4.237;
  a.block(-.983,4.555,11.968,5.346,body,{levels:[.568,.742],mat:lightStone});
  a.block(5.753,4.67,3.259,5.163,body,{levels:[.521],mat:ochre});
  h.panes(-.914,1.11,7.291,5,2.173,.593,1.55,dark,false,true);
  h.panes(5.739,1.161,7.282,2,1.337,.516,1.37,ochre,false,true);
  for(const x of [-5.409,-3.22,-1.02,1.191,3.396])d.arch(x,2.622,7.297,1.38,.68,.119,.11,lime,dark,true,8);
  for(const s of [-1,1])at(s*(s<0?6.981:7.396),0,4.559,s*pi/2,()=>{
   h.panes(0,1.228,.05,3,1.502,.547,1.412,ochre,false,true);
  });
  // Ana ve türbe kubbeleri benzer sivri profilli. İkincide siyah kuşak yok.
  function cupola(x,z,r,H,s){
   const y=body+.163;
   cyl(x,y+.548,z,r,1.101,s?lightStone:stone,12);
   for(let j=0;j<12;j++)at(x,y,z,tau*(j+.5)/12,()=>{
    h.archWindow(0,.209,r*cos(pi/12)+.013,.357,.711,s?ochre:dark);
   });
   for(const v of [.073,.986])cyl(x,y+v,z,r+.053,.089,s?ochre:dark,12);
   d.surface(x,y+1.126,z,r+.097,H,[[1,0],[.979,.148],[.908,.361],[.671,.61],[.35,.815],[.078,.97],[0,1]],[0x777881,0x737784,lead],20,0xb4b2a8);
   h.finial(x,y+1.123+H,z,.805);
  }
  cupola(-.896,5.244,1.942,2.341,false);
  cupola(5.709,5.403,1.517,1.988,true);
  at(-.901,0,1.866,pi,()=>{
   for(const x of [-3.637,0,3.637]){
    a.entry(x,.207,.053,1.283,2.379,lime);
    d.arch(x,2.216,.423,2.19,1.095,.197,.176,lightStone,dark,true,10);
   }
  });
  // Kuzeyde iki sıra, batıda bir sıra açık revak.
  const arcade=(w,N)=>{
   for(let i=0;i<=N;i++)p.column(w*(i/N-.5),.142,0,1.854,.109);
   for(let j=0;j<N;j++)d.arch(w*((j+.5)/N-.5),1.967,0,w/N-.215,.88,.148,.378,lime,dark,true,8);
   box(0,3.03,0,w+.294,.185,.46,lightStone);
  };
  box(0,.078,-2.614,14.774,.156,9.231,lightStone);
  for(const x of [-6.783,6.845])a.block(x,-4.018,1.016,6.423,3.316,{levels:[.319,.668,.784]});
  a.block(-5.897,.341,2.14,3.364,3.382,{levels:[.364,.42],mat:brick});
  a.block(0,-7.013,14.108,.541,3.42,{levels:[.224,.757]});
  at(0,0,-7.308,pi,()=>h.panes(0,.889,.023,6,1.947,.49,1.046,ochre,false,true));
  for(const z of [-3.234,-5.214])at(.633,0,z,0,()=>arcade(10.975,5));
  for(const z of [-4.136,-6.097])for(let i=-2;i<=2;i++)
   d.terra(.643+i*2.176,3.134,z,.869,.492,8);
  box(.643,3.162,-5.179,11.796,.17,4.146,stone);
  at(-3.788,0,-.731,pi/2,()=>arcade(5.063,2));
  box(-4.93,3.169,-.723,2.659,.172,5.121,stone);
  for(const z of [-1.843,.427])d.terra(-4.901,3.195,z,1.036,.574,10);
  at(-6.961,0,.451,-pi/2,()=>d.portal(0,.049,.073,2.432,3.612,'striped'));
  d.surface(-5.904,3.471,.456,1.131,1.842,[[1,0],[.831,.243],[.888,.247],[.582,.525],[.628,.536],[0,1]],[tile,ochre,brick],12,0xa97954);
  // Doğu kapısı. Avludan ve dışarıdan görülen iki renkli kemer.
  at(7.192,0,.295,pi/2,()=>{
   d.portal(0,.083,0,3.224,4.29,'striped',true);
   for(const s of [-1,1])box(s*1.306,1.543,-.497,1.103,3.087,.988,stone);
   for(const j of [1,2,3,4]){
    for(const s of [-1,1])box(s*1.256,j*.621,-.041,.924,.13,1.009,dark);
   }
  });
  // Sekizgen gövde, işlemeli taş kuşaklar ve üstü sakıflı şerefe.
  at(6.475,0,-1.669,0,()=>{
   a.block(0,0,1.855,1.857,3.914,{levels:[.357,.676,.813]});
   cyl(0,4.149,0,1.111,.634,ochre,8,.792);
   cyl(0,6.917,0,.792,4.936,lightStone,8);
   for(const y of [4.526,5.94,6.236,7.593,7.949,9.02])
    cyl(0,y,0,.851,.104,dark,8);
   for(let j=0;j<8;j++)at(0,0,0,tau*(j+.5)/8,()=>{
    const a=.748;
    for(const y of [4.804,8.115]){
     box(0,y+.403,a,.325,.732,.024,brick);
     h.archWindow(0,y+.204,a+.022,.174,.53,ochre);
    }
    const p=(x,y)=>[x,y,a+.036];
    for(const s of [-1,1])face(p(0,6.354),p(s*.257,6.914),p(0,7.504),p(s*.128,6.914),brick);
   });
   for(let i=0;i<3;i++)cyl(0,9.261+i*.172,0,.801+i*.119,.183,i===1?ochre:lightStone,8,.959+i*.118);
   cyl(0,9.767,0,1.231,.179,dark,8);
   cyl(0,10.38,0,.594,1.045,stone,8);
   cyl(0,10.022,0,1.154,.351,ochre,8);
   for(let j=0;j<8;j++)at(0,0,0,j*pi*.25,()=>box(0,10.404,1.109,.097,1.113,.104,lime));
   cyl(0,11.004,0,1.216,.225,stone,8,.85);
   cyl(0,11.206,0,.754,.262,brick,8);
   d.surface(0,11.336,0,.807,1.313,[[1,0],[.76,.213],[0,1]],[lead,0x7f8288],12,0xb0b3af);
   h.finial(0,12.649,0,.793);
  });
 }
 function medrese(){
  const H=2.784;
  box(0,.086,0,13.134,.172,13.236,lightStone);
  // 5 + 5 + 6 beşik tonozlu oda. Kısa baca ve kiremit üst örtüsü.
  function room(x,z,turn,w,chimney){
   at(x,0,z,turn,()=>{
    a.block(0,0,w,2.246,H,{levels:[.39,.829]});
    for(const side of [-1,1])box(side*w*.295,.96,1.129,.048,1.502,.067,timber);
    box(0,.978,1.127,w*.468,1.503,.064,oak);
    at(0,0,-1.147,pi,()=>h.archWindow(0,.925,.035,.43,1.054,brick,false,true));
    // Profil başına uzanan ince derzler.
    const q=(j,v)=>[-(w*.496)*cos(j*pi/8),H+.042+.515*sin(j*pi/8),v*1.152];
    for(let j=0;j<8;j++){
     panel(q(j,-1),q(j+1,-1),q(j+1,1),q(j,1),tile,j%2?.871:.995);
     for(const v of [-1,1])face(q(j,v),q(j+1,v),[0,H-.051,v*1.152],null,brick);
    }
    if(chimney)p.chimney(w*.242,H+.233,-.848,.271,.773);
   });
  }
  for(const s of [-1,1]){
   for(let i=0;i<5;i++)room(s*5.412,-3.862+i*1.82,-s*pi/2,1.818,i%2===0);
   at(s*3.532,0,-.198,-s*pi/2,()=>{
    a.porch(0,.163,0,8.771,2.196,4,{striped:true,ends:true});
    d.porchRoof(0,2.404,-.419,9.085,1.391,.582,tile);
   });
  }
  for(let i=0;i<6;i++)room((i-2.5)*2.172,5.471,pi,2.171,i===0||i===5);
  at(0,0,3.714,pi,()=>{
   a.porch(0,.162,0,7.124,2.159,3,{striped:true});
   d.porchRoof(0,2.359,-.422,7.48,1.468,.605,tile);
  });
  a.block(0,-5.121,6.683,3.038,4.427,{levels:[.513,.548,.673,.726,.844,.886]});
  for(const s of [-1,1]){
   const x=s*1.627;
   a.dome(x,4.451,-5.148,1.427,.986,.212,{n:14});
   a.entry(x,.151,-3.575,1.044,2.278);
   h.archWindow(x,2.864,-3.521,.605,1.11,brick,false,true);
   a.block(s*4.925,-5.679,3.152,1.792,2.797,{levels:[.291,.77]});
   at(s*4.874,0,-6.591,pi,()=>h.panes(0,.871,.036,2,1.373,.552,1.141,ochre,false,true));
   a.roof(s*4.917,2.801,-5.676,3.252,1.982,.514,.175);
  }
  at(0,0,-6.657,pi,()=>h.panes(0,1.344,.063,4,1.451,.691,1.46,brick,false,true));
  a.porch(0,.157,-3.046,7.026,2.31,3,{striped:true});
  box(0,2.417,-3.383,7.271,.165,1.133,slate);
  // Batıdaki anıtsal kapı, avlunun ortasında geç dönem çeşmesi yok.
  at(-6.557,0,.154,-pi/2,()=>d.portal(0,.113,.044,2.815,3.496,'striped'));
 }
 return [kopru,akca,konak,yag,ulu,medrese];
}
