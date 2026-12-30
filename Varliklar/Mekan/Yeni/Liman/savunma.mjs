// Y07–10 · Ege, Kefe ve Otranto. +Z kapıların dışı, Krisko'da avlu yüzü.
import {
 stone,baseStone,lightStone,brick,oak,boards,timber,iron,black,brass,umber,cream
} from '../../geometri.mjs';
import {limestone,ashlar,clay} from '../../Kiyi/ortak.mjs';
const {PI,cos,sin,ceil,hypot}=Math;
const pale={...stone,base:0xd9c9ae,tint:0xf0f2ef};
const weather={...baseStone,base:0x91816c,tint:0xbaafa5};
const earth={...baseStone,base:0xa57648,tint:0xbe996a,size:2.9};
const moss={...baseStone,base:0x8c8349,tint:0xaba257};
const bronze=0x99814e;
export function defenses(k,p,h,s,e,a){
 const {at,box,face,beam,rod,cyl,ring,pick,rnd,sphere}=k;
 const {arch,spandrel,roof,lean}=p;
 const {slit,notches,corbels,wing,mass}=a;
 const {edge}=s;
 function blockCurtain(u,z,W,D,H,sides=6){
  box(u,H/2,z,W,H,D,limestone);
  box(u,.276,z,W+.031,.553,D+.215,ashlar);
  box(u,H-.586,z,W+.018,.106,D+.069,lightStone);
  notches(u,H+.126,z+(D-.431)/2,W,sides,.453,limestone,.604);
 }
 // Enine atılmış kiriş ve dışa taşan taş konsolların birlikte taşıdığı devriye yolu.
 function parapet(W,D,H,nx,nd){
  const x=W+.632,d=D+.632;
  corbels(0,0,W,D,H,2*nx-1,ashlar);
  for(let side of [-1,1]){
   notches(0,H+.444,side*(d-.496)/2,x,nx,.502,pale,.747);
   notchesOriented(side*(x-.5)/2,H+.443,d-.994,nd-1);
   box(0,H+.177,side*(d-.482)/2,x,.278,.459,limestone);
   box(side*(x-.493)/2,H+.173,0,.477,.259,d-.962,limestone);
  }
  function notchesOriented(u,y,d,n){
   at(u,y,0,PI/2,()=>notches(0,0,0,d,n,.476,pale,.746));
  }
  for(let j=0;j<9;j++)box(0,H+.117,d*.082*(j-4),x-.966,.081,d*.081,ashlar);
 }
 function tablet(x,y,z,w=1.98){
  at(x,y,z,0,()=>{
   box(0,0,.023,2.04,.914,.103,ashlar);
   box(0,0,.076,1.932,.796,.093,lightStone);
   for(let side of [-1,1])box(0,side*.444,.103,2.094,.101,.218,pale);
   for(let i=-1;i<=1;i++)at(i*.617,.067,.128,0,()=>{
    const t=i?.196:.227;
    face([-t,.23,.008],[t,.23,.008],[t,-.059,.008],[-t,-.059,.008],ashlar);
    face([-t,-.059,.008],[t,-.059,.008],[0,-.245,.008],null,ashlar);
    box(0,-.011,.027,.053,.39,.032,cream);
    box(0,.049,.028,.329,.056,.038,cream);
   });
   for(let i=0;i<2;i++)box(0,-.317+.051*i,.126,1.761-i*.188,.016,.035,0xb5a082);
  },w/2);
 }
 function venetianGate(){
  const w=5.38,d=3.74,H=8.123;
  e.gate(0,0,2.631,d,2.689,1.657,w,H,true,limestone);
  a.leaves(2.606,2.736,d/2-.373,.431);
  for(let side of [-1,1]){
   wing(side,w/2-.016,.327,4.042,4.398,1.17,limestone,.078);
   box(side*4.718,2.592,.172,3.998,.134,1.258,clay,side*.078);
  }
  h.belt(0,0,w,d,[4.791,7.378],clay,.143);
  h.belt(0,0,w,d,[4.603,7.555],lightStone,.134);
  h.both(0,0,w,d,(len,dir,side)=>{
   const n=side?2:3;
   for(let j=0;j<n;j++){
    const x=1.458*(j-(n-1)/2);
    h.archWindow(x,5.073,.012,1.024,1.932,lightStone,true);
    h.archWindow(x,5.101,.058,.912,1.85,ashlar,false);
    box(x,5.786,.138,.818,1.393,.095,ashlar);
    cyl(x,6.48,.132,.047,.476,ashlar,8);
    slit(x,5.488,.191,.159,.954,limestone,true);
    arch(x,6.475,.119,.837,.473,.119,.145,limestone,false,false,9);
   }
   if(side)for(let x of [-.712,.712])slit(x,2.579,.017);
  });
  parapet(w,d,H,6,4);
 }
 function openTower(bell){
  // Krisko ve Clemens. Açık iç yüzde merdivenin çıkacağı boşluk döşemede bırakılır.
  const w=bell?6.496:6.733,d=bell?5.432:5.946;
  const H=bell?7.462:11.609,t=.831,step=H/(bell?2:3);
  const faces=fn=>{
   at(0,0,(t-d)/2,PI,()=>fn(w,false));
   for(let side of [-1,1])at(side*(w-t)/2,0,t/2,side*PI/2,()=>fn(d-t,true));
  };
  at(0,0,0,bell?0:PI,()=>{
   faces((len,side)=>{
    for(let lvl=0;lvl<(bell?2:3);lvl++){
     const y=step*lvl,large=!bell&&lvl===2;
     const count=side?1:2,span=len/count;
     for(let j=0;j<count;j++){
      const x=span*(j-(count-1)/2),gap=large?1.082:.167;
      const lower=y+(large?1.061:1.342),upper=lower+(large?1.128:.908);
      box(x,(lower+y)/2,0,span-.003,lower-y+.003,t,pale);
      for(let q of [-1,1]){
       box(x+q*(span+gap)/4,(lower+upper)/2,0,(span-gap)/2-.004,upper-lower,t,pale);
       box(x+q*(gap+.14)/2,(lower+upper)/2,t/2+.017,.14,upper-lower,.104,lightStone);
      }
      let cap=upper;
      if(large){
       spandrel(x,upper,0,gap,.517,t,pale);
       arch(x,upper,t*.5+.037,gap,.517,.167,.149,ashlar,false,false,10);
       arch(x,upper,-t*.5-.026,gap,.515,.127,.119,limestone,false,false,9);
       cap+=.161+.517;
      }else box(x,upper,t*.5+.042,gap+.215,.135,.138,ashlar);
      box(x,(cap+y+step)/2,0,span-.004,y+step-cap,t,pale);
      box(x,lower-.041,t*.5+.031,gap+.438,.11,.162,lightStone);
     }
     box(0,y+step-.151,0,len+.023,.128,t+.071,bell?clay:ashlar);
     if(bell)box(0,y+step-.358,0,len+.032,.083,t+.067,clay);
    }
    box(0,.198,0,len+.146,.401,t+.142,ashlar);
    notches(0,H+.171,0,len,side?4:6,t+.097,pale,.745);
    for(let i=0;i<(side?6:8);i++){
     const x=((i+.5)/(side?6:8)-.5)*len;
     box(x,H-.195,t*.5,.206,.338,.314,ashlar);
    }
    if(!bell&&!side)tablet(0,7.591,t/2,2.344);
   });
   // İlk basamağın ayakları avlu kotunda, üst basamaklar açık döşeme kenarında.
   for(let lvl=1;lvl<=(bell?2:3);lvl++){
    const y=lvl*step-.289,dir=lvl%2?1:-1;
    const z0=d/2-.558,land=(w/2-t-.718)*dir;
    for(let j=0;j<7;j++){
     const z=(d-t-.312)*(j/6-.5)+t/2-.083;
     box(0,y-.224,z,w+.133,.225,.221,timber);
     for(let side of [-1,1])beam([side*(w*.5-t),y-.927,z],[side*(w*.5-t-.847),y-.254,z],.153,oak);
    }
    const width=w-2*t;
    for(let i=0;i<15;i++){
     const x=width/15*(i-7),end=Math.abs(x-land)<.61?z0-1.055:d/2-.094;
     const start=-d/2+t-.025;
     box(x,y-.051,(end+start)/2,width/15-.012,.109,end-start,pick([boards,boards,oak]));
    }
    const floor=lvl===1?0:y-step;
    for(let q of [-1,1])beam([land+q*.395,floor,z0+.179],[land+q*.395,y+.416,z0-1.19],.124,timber);
    for(let j=0;j<11;j++){
     const f=(j+.51)/11;
     box(land,floor+(y-floor)*f,z0+.174-f*1.267,.879,.098,.143,boards);
    }
    for(let x of [-1.981,0,1.981])box(x,y+.381,d*.5-.143,.139,.796,.119,timber);
    box(0,y+.783,d*.5-.143,w-2*t,.107,.113,oak);
   }
   if(!bell)return;
   const y=H-.282,z=-.342;
   for(let q of [-1,1]){
    box(0,y+.113,z+q*.939,4.795,.25,.284,oak);
    for(let r of [-1,1]){
     box(r*1.823,y+1.364,z+q*.939,.244,2.716,.254,timber);
     beam([r*1.796,y+1.682,z+q*.939],[r*.914,y+2.654,z+q*.939],.176,oak);
    }
    box(0,y+2.693,z+q*.939,4.626,.222,.27,timber);
   }
   box(0,y+2.56,z,.266,.303,2.359,oak);
   rod([0,y+2.621,z],[0,y+2.18,z],.089,iron);
   cyl(0,y+1.821,z,.538,.821,bronze,16,.327);
   cyl(0,y+1.325,z,.799,.235,bronze,16,.529);
   ring(0,y+1.194,z,.765,.066,brass,16);
   ring(0,y+1.459,z,.555,.041,brass,16);
   sphere(0,y+2.199,z,.322,.176,.322,bronze);
   sphere(0,y+1.044,z,.128,.141,.128,iron);
   for(let q of [-1,1])for(let r of [-1,1])
    beam([r*1.974,y+2.707,z+q*1.279],[r*1.974,y+3.564,z],.154,oak);
   roof(0,y+2.773,z,4.938,2.992,.947,.5);
  });
 }
 function constantine(){
  const w=6.748,H=10.533;
  box(0,H*.5,0,w,H,w,pale);
  mass([[-w/2,w/2],[w/2,w/2],[w/2,-w/2],[-w/2,-w/2]],0,.977,ashlar,1.082);
  h.belt(0,0,w,w,[1.131,4.655,7.788],lightStone,.186);
  h.belt(0,0,w,w,[1.322,4.466,7.611,9.846],clay,.107);
  h.both(0,0,w,w,(_,dir,side)=>{
   for(let j=-1;j<=1;j++){
    const x=j*1.823;
    for(let y of [1.873,5.353,8.308])slit(x,y,.016,.147,.993,pale);
    arch(x,3.284,.065,1.539,.789,.163,.163,clay,false,false,11);
    arch(x,6.335,.064,1.541,.794,.151,.178,clay,false,false,11);
   }
   for(let j=-1.5;j<2;j++)for(let y of [1.469,4.828]){
    const x=j*1.823,height=y<2?1.795:1.492;
    cyl(x,y+height/2,.117,.105,height,lightStone,8);
    for(let c of [y,y+height])box(x,c,.098,.327,.155,.321,ashlar);
   }
   if(!side&&dir>0)tablet(0,7.599,.052,1.392);
  });
  parapet(w,w,H,6,6);
 }
 function dock(){
  const w=6.501,d=5.093,H=7.836;
  e.gate(0,0,3.136,d,2.356,1.546,w,H,false,pale);
  for(let side of [-1,1])at(0,0,side*(d*.5+.108),side>0?0:PI,()=>{
   arch(0,2.347,0,3.162,1.588,.277,.246,lightStone,false,false,15);
   for(let q of [-1,1]){
    box(q*1.747,1.159,.03,.312,2.329,.261,pale);
    box(q*1.754,2.356,.065,.482,.201,.416,ashlar);
   }
   for(let j=-1;j<=1;j++)slit(j*1.729,5.438,-.077,.215,.956,lightStone,true);
  });
  h.both(0,0,w,d,(l,q,side)=>{
   if(side)for(let x of [-1.047,1.047])for(let y of [1.433,5.251])slit(x,y,.021,.176,.891);
  });
  h.belt(0,0,w,d,[4.499,6.973],ashlar,.169);
  for(let q of [-1,1]){
   box(q*1.468,1.556,1.768,.162,3.119,.216,oak);
   beam([q*1.472,1.978,1.793],[q*.753,2.779,1.793],.201,timber);
  }
  box(0,2.746,1.734,2.972,.206,.241,oak);
  for(let i=-4;i<=4;i++){
   const x=i*.292;
   box(x,3.269,1.603,.106,1.604,.135,timber);
   rod([x,2.539,1.604],[x,2.257,1.604],.093,iron,5,0);
   rod([x,2.753,1.747],[x,2.753,1.908],.052,iron,6);
  }
  box(0,3.247,1.597,2.697,.122,.173,oak);
  parapet(w,d,H,6,5);
 } function stable(x,z,len,angle){
  at(x,0,z,angle,()=>{
   lean(0,1.87,0,len,1.939,.699);
   box(0,1.01,-.764,len,2.021,.239,limestone);
   let n=ceil(len/1.314);
   for(let j=0;j<=n;j++){
    const u=(len-.212)*(j/n-.5);
    box(u,.939,.801,.121,1.878,.134,timber);
    beam([u,1.859,.814],[u,2.487,-.887],.112,timber);
    if(j<n)beam([u,1.294,.806],[u+.526,1.853,.804],.105,oak);
   }
  });
 }
 function castle(){
  const p0=[-6.762,4.722],p1=[6.452,4.722],p2=[5.976,-5.084],p3=[-5.563,-5.723];
  mass([p0,p1,p2,p3],0,.591,ashlar,1.084,pale);
  at(0,.563,0,0,()=>{
   for(let [v,u] of [[p1,p2],[p2,p3],[p3,p0]])edge(v,u,L=>{
    blockCurtain(0,0,L+.029,1.093,3.279,Math.round(L/.976));
    for(let i=-3;i<=3;i++)slit(i*1.166,1.769,.55,.11,.498,pale);
   });
   const x=.874;
   e.gate(x,p0[1],2.081,1.572,1.531,1.031,4.423,4.26,false,limestone);
   notches(x,4.411,p0[1]+.54,4.411,5,.508,pale);
   arch(x,1.523,p0[1]+.883,2.098,1.023,.241,.148,lightStone);
   for(let q of [-1,1]){
    const u=x+q*2.188,v=(q<0?p0:p1)[0],L=Math.abs(v-u);
    blockCurtain((u+v)/2,p0[1],L,1.135,3.331,Math.round(L/.878));
    slit((u+v)/2,1.577,p0[1]+.574,.143,.678,pale);
   }
   function keep(v,y,w,d){
    at(v[0],0,v[1],0,()=>{
     box(0,y/2,0,w,y,d,limestone);
     box(0,.302,0,w+.227,.612,d+.238,ashlar);
     h.belt(0,0,w,d,[y-1.832,y-.602],lightStone,.16);
     h.both(0,0,w,d,(L,q,side)=>{
      for(let x of [-.645,.645])slit(x,y-1.736,.022,.151,.802,pale,true);
      if(q>0&&!side)slit(0,1.271,.032,.166,.874);
     });
     h.crenels(0,0,y,w+.291,d+.291,5,5,.636);
     for(let q of [-1,1])for(let t of [-1,1])box(q*(w-.142)/2,y-.454,t*(d-.136)/2,.331,.452,.349,ashlar);
    });
   }
   keep(p0,5.184,3.424,3.341);
   keep(p2,6.249,3.517,3.644);
   box(-1.554,1.888,-2.956,6.993,3.776,3.891,limestone);
   roof(-1.554,3.779,-2.956,7.331,4.225,1.407,.26);
   p.door(-3.754,.014,-.982,1.129,2.101,true,true);
   for(let j=0;j<3;j++)h.archWindow(-2.222+j*1.343,1.291,-.996,.648,1.413,pale,true,true);
   stable(5.137,.256,4.983,-PI/2);
   stable(-4.994,.487,3.327,PI/2);
  });
  for(let j=0;j<6;j++)box(.876,.048*(6-j),5.524+j*.244,2.256,.098*(6-j),.259,ashlar);
 }
 function landGate(){
  const z=-1.594,y=1.146;
  for(let q of [-1,1]){
   box(q*3.125,y/2,z,4.232,y,4.949,ashlar);
   blockCurtain(q*3.603,z,3.933,1.037,4.087,4);
  }
  box(0,y/2,z,3.848,y,4.972,ashlar);
  at(0,y,z,0,()=>{
   e.gate(-.351,.293,2.789,2.492,1.913,1.373,4.701,5.251,false,limestone);
   e.gate(-.351,-1.843,2.463,1.787,1.989,1.208,4.603,4.254,false,limestone);
   for(let j=0;j<2;j++)arch(-.351,1.928,1.697+j*.089,2.787+j*.446,1.375+j*.217,.214,.181,j?pale:ashlar);
   notches(-.351,5.394,1.331,4.866,5,.491,pale);
   notches(-.351,4.439,-2.486,4.654,5,.491,limestone);
   for(let x of [-1,1])slit(-.351+1.625*x,3.726,1.553,.163,.729);
   tablet(-.351,4.217,1.566,1.364);
   const tx=3.45,tz=.118,w=3.577,d=4.033,H=6.929;
   box(tx,H/2,tz,w,H,d,limestone);
   h.belt(tx,tz,w,d,[3.423,5.966,6.667],ashlar,.133);
   h.both(tx,tz,w,d,(_,q,side)=>{
    for(let j of [-1,1])slit(j*.676,4.384,.027,.151,.872,pale,true);
    if(side||q>0)slit(0,1.385,.031,.158,.795);
   });
   h.crenels(tx,tz,H,w+.136,d+.135,4,5,.701);
   for(let q of [-1,1]){
    const x=-.351+q*1.063;
    box(x,3.747,1.661,.356,.401,.489,ashlar);
    ring(x,3.636,1.893,.141,.039,iron,10,4,'xy');
   }
   e.drawbridge(-.351,1.497,2.372,5.084,.047,true);
  });
  for(let q of [-1,1]){
   for(let v of [2.318,4.713])cyl(-.351+q*.976,.538,v,.134,1.089,timber,8);
   beam([-.351+q*.987,.182,2.329],[-.351+q*.987,.971,4.706],.145,oak);
  }
 }
 function breach(){
  // İki dış yüzü ve zikzaklı kırık kenarı ayrı taşlarla ör. Gedik zemine kadar açık.
  const levels=[1.439,1.473,1.697,1.887,2.274,2.038,2.596,2.882,3.307,3.992,4.137];
  for(let q of [-1,1]){
   const W=6.393,shift=q*.264;
   for(let i=0;i<levels.length;i++){
    const u=levels[i]+shift+rnd()*.332,D=1.646+.137*rnd(),y=.466*i;
    const len=W-u;
    box(q*(W+u)*.5,y+.229,0,len,.463,D,i===6||i===1?clay:limestone);
    for(let k=0;k<3;k++){
     const depth=D/3*(.883+.197*rnd()),l=.62+rnd()*.57;
     box(q*(u-.281),y+.233,.55*(k-1),l,.445+.087*rnd(),depth,pick([stone,pale,ashlar,limestone]),rnd()*.288-.144);
    }
    for(let j=0;j<3;j++){
     const x=q*(u+len*(j+.536)/3);
     for(let side of [-1,1])box(x,y+.234,side*D/2,.266+len*.173,.407,.097,pick([stone,limestone,ashlar,pale]));
    }
   }
   for(let j=0;j<17;j++){
    const row=Math.floor(rnd()*10),y=row*.466+rnd()*.374;
    const x=q*(levels[row]+shift+.158+rnd()*.35),w=.369+rnd()*.528;
    const det=pick([pale,limestone,ashlar,stone]);
    const a=[x+q*w,y+.29,.906],b=[x+q*.117,y+.366,1.139],
     c=[x-q*w*.355,y-.084,.895],d=[x+q*w*.823,y-.191,1.031],f=[x,y+.254,.426];
    face(a,b,c,d,det);face(b,c,f,null,det);face(b,a,f,null,limestone);
    face(c,d,f,null,ashlar);face(a,d,f,null,pale);
   }
   notches(q*5.314,5.253,.529,2.193,3,.574,limestone,.759);
   slit(q*5.266,3.784,.907,.155,.668);
  }
  for(let i=0;i<98;i++){
   const q=i%2?1:-1,x=q*(.399+3.602*rnd()),z=(rnd()-.49)*4.689,y=Math.max(0,1-.456*Math.abs(z)-.413*Math.abs(Math.abs(x)-1.834));
   const w=.228+rnd()*.621,d=.171+rnd()*.497,H=.141+rnd()*.319;
   const points=[[-w*.54,d*.372],[w*.388,d*.489],[w*.54,-d*.41],[-w*.474,-d*.57]];
   at(x,0,z,PI*rnd(),()=>{
    const col=pick([stone,pale,ashlar,limestone]);
    if(i%5===0){mass(points,0,H+y*.617,col,1.118,pick([weather,pale,ashlar]));return}
    const tip=[w*(rnd()-.6),H+y*.974,d*(rnd()-.5)];
    const cap=points.map(([x,z])=>[x,H*(.389+.416*rnd())+y*.611,z]);
    for(let j=0;j<4;j++){
     const s=cap[j],t=cap[(j+1)%4];
     face([s[0],0,s[2]],[t[0],0,t[2]],t,s,col);
     face(s,t,tip,null,i%3?col:pale);
    }
   });
  }
 }
 function bouka(){
  const X=6.682,Z=5.286,wallH=2.632;
  // Kare avlu, iki gölgelik ve altlarında erzak istifi.
  box(0,.028,0,X*2,.056,Z*2,ashlar);
  for(let i=0;i<9;i++)for(let j=0;j<7;j++)
   box((i-4)*1.37,.06,(j-3)*1.377,1.365,.034,1.369,pick([stone,limestone,pale]));
  for(let x of [-5.288,-4.899,3.647,4.754]){
   let z=x<0?-.788:2.979;
   if(x===-5.288)z=2.322;
   cyl(x,.556,z,.441,.976,boards,9,.418);
   for(let y of [.231,.828])cyl(x,y,z,.455,.102,iron,9);
  }
  for(let x of [-5.431,-4.511]){
   box(x,.436,-2.616,.839,.717,.899,boards);
   for(let f of [-1,1])box(x+f*.246,.439,-2.616,.087,.776,.934,timber);
  }
  for(let dir of [-1,1]){
   at(dir*X,0,0,dir*PI/2,()=>blockCurtain(0,0,Z*2,.832,wallH,13));
   for(let end of [-1,1])at(dir*X,0,end*Z,0,()=>{
    const n=10,r=1.569;
    cyl(0,.578,0,1.888,1.156,ashlar,n,r);
    cyl(0,2.353,0,r,2.465,limestone,n);
    for(let i of [1.187,2.313,3.349])cyl(0,i,0,r+.037,.121,clay,n);
    for(let i=0;i<n;i++)at(0,0,0,(.5+i)*2*PI/n,()=>{
     if(i%2)slit(0,2.484,1.493,.119,.534);
     box(0,3.471,1.483,.213,.251,.266,ashlar);
    });
    cyl(0,3.579,0,r+.09,.147,pale,n);
    s.facetRoof(0,3.689,0,1.861,1.066,n);
    cyl(0,4.763,0,.062,.279,brass,7);
   });
   const x=dir*(X+1.962)*.5;
   blockCurtain(x,Z,X-1.915,.811,wallH,5);
   for(let z of [Z,-Z])box(x,1.699,z,X-1.952,.106,.875,clay);
   box(dir*X,1.69,0,.899,.101,Z*2,clay);
  }
  blockCurtain(0,-Z,X*2,.849,wallH,16);
  e.gate(0,Z,1.731,1.523,1.527,.846,3.937,3.537,false,limestone);
  arch(0,1.522,Z+.917,1.754,.862,.163,.179,lightStone,true,false,13);
  notches(0,3.681,Z+.546,4.011,5,.485,pale,.491);
  for(let q of [-1,1])slit(q*1.478,2.349,Z+.787,.127,.626);
  stable(-5.318,-.151,6.957,PI/2);
  stable(4.421,2.551,3.888,PI);
  box(1.424,1.097,-3.446,7.293,2.194,2.818,limestone);
  roof(1.424,2.206,-3.446,7.635,3.246,1.021,.329);
  p.door(.463,0,-2.021,1.164,1.831,true,true);
  for(let x of [-1.373,2.382,4.027])h.archWindow(x,.783,-2.023,.512,1.036,pale,false,true);
 }
 function gabion(x,y,z,r,H){
  const n=12;
  cyl(x,y+H*.484,z,r*.925,H*.968,earth,n,r*.968);
  // Hasır örgü, her sıra bir önceki söğüt çubuğunu karşı yüzden dolaşıyor.
  for(let i=0;i<n;i++){
   const angle=i*2*PI/n;
   rod([x+r*.984*sin(angle),y,z+r*.984*cos(angle)],[x+r*sin(angle),y+H+.064,z+r*cos(angle)],.032,timber,4);
   const corner=(j,t,u)=>{
    const a=j*2*PI/n,d=r+((j+t)%2?.051:-.026);
    return [x+d*sin(a),y+H*(t+u)/11,z+d*cos(a)];
   };
   for(let j=0;j<11;j++)face(corner(i,j,.028),corner(i+1,j,.028),corner(i+1,j,.961),corner(i,j,.961),j%2?0xb88243:0x9d673b);
  }
 }
 function gun(x,z,theta){
  at(x,.255,z,theta,()=>{
   for(let q of [-1,1]){
    beam([q*.394,.214,-1.641],[q*.394,.851,.541],.191,timber,.392);
    rod([q*.366,.548,-.016],[q*.821,.548,-.016],.105,iron,7);
    ring(q*.68,.548,-.016,.462,.073,iron,14,5,'yz');
    ring(q*.678,.548,-.016,.389,.084,boards,13,4,'yz');
    for(let j=0;j<4;j++){
     let g=j*PI/4,l=.426*cos(g),h=.426*sin(g);
     beam([q*.68,.548-l,-.016-h],[q*.68,.548+l,-.016+h],.066,oak);
    }
   }
   box(0,.167,-1.472,1.011,.255,.391,oak);
   rod([-.562,1.042,.197],[.562,1.042,.197],.124,bronze,9);
   const q=z=>[0,1.062+.068*z,z];
   rod(q(-1.017),q(2.016),.371,bronze,14,.237,false);
   sphere(0,.999,-1.067,.377,.342,.285,bronze,11,5);
   rod(q(-1.218),q(-1.511),.11,bronze,8,.098);
   for(let [z,r] of [[-.923,.409],[-.719,.391],[.47,.341],[1.863,.286]])
    rod(q(z),q(z+.089),r,0xb89458,14,r,false);
   rod(q(1.947),q(2.153),.278,bronze,14,.327,false);
   rod(q(2.153),q(2.151),.327,0xb3945c,14,.196,false);
   rod(q(2.151),q(1.373),.196,0x372c1b,14,.176,false);
   rod(q(1.361),q(1.373),.177,black,14);
  });
 }
 function battery(){
  const tri=[[-5.813,3.244],[5.813,3.244],[.077,-5.111]];
  mass(tri,0,.264,earth,1.076,earth);
  for(let u of [-1,1]){
   edge([u*5.846,3.177],[0,-5.093],len=>{
    const w=.727;
    mass([[-len/2,w],[len/2,w],[len/2,-w],[-len/2,-w]],.103,.781,earth,1.096,moss);
    for(let j=0;j<27;j++){
     const x=len*(j/27-.491),z=(rnd()-.5)*.228,H=1.125+.669*rnd();
     const radius=.098+.056*rnd();
     rod([x,.467,z],[x,H,z],radius,oak,5);
     rod([x,H,z],[x,H+.384,z],radius,0xc58c54,5,0);
    }
   });
   gun(2.301*u,.875,u*.058);
   for(let j of [0,1,4,5])gabion(u*(.518+1.048*j),.187,2.898,.482,j===5?1.051:1.436);
   for(let i=0;i<2;i++){
    const l=1.78+i*.817;
    box(l*u,.463,3.011,.944,.423,.928,earth);
   }
  }
  for(let i=0;i<12;i++)sphere((i%4-1.5)*.32,.412,.68+Math.floor(i/4)*.317,.152,.152,.152,iron,7,4);
  for(let i=0;i<6;i++)sphere((i%3-1)*.321,.657,.842+Math.floor(i/3)*.311,.149,.149,.149,iron,7,4);
  for(let j=0;j<3;j++)ring(.565,.298+.083*j,-1.151,.432,.049,0xad844f,11,4);
  for(let i=0;i<2;i++){
   const x=-.425+i*.951;
   box(x,.574,-2.557,.9,.622,.793,boards);
   for(let q of [-1,1])box(x+.322*q,.574,-2.557,.077,.659,.837,iron);
  }
 }
 return {
  'euripus-gate':venetianGate,
  'caffa-crisco':()=>openTower(true),
  'caffa-clement':()=>openTower(false),
  'caffa-constantine':constantine,
  'caffa-dock':dock,
  'otranto-castle':castle,
  'otranto-gate':landGate,
  'otranto-breach':breach,
  'preveza-bouka':bouka,
  'preveza-battery':battery
 };
}
