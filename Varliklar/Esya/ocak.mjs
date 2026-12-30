import {PI,TAU,sin,cos,abs,sqrt,pow,max,min,hypot,signs,X,Y,Z,plus,sub,mul,cross,unit,lerp,each,row,around,wood,linen,metal,leather,stone,leaf,straw,oak,dark,grain,edge,ivory,tan,red,petrol,blue,gold,bronze,iron,steel,coal,hide,rope,rug} from './tezgah.mjs';
import {goods} from './carsi.mjs';
import {wheels} from './yol.mjs';
// E04 · Ordugâhın kumaşları, ocak ve teçhizat.
export function camp(b){
 const {at,box,beam,rod,ball,face,grid,lathe,ring,pipe,rnd,noise,pick}=b;
 function flag(){
  const x=-.395;
  for(const s of signs)at([x,.061,0],s*PI/4,()=>box(oak,0,0,0,.693,.122,.132,.009));
  rod(oak,[x,.063,0],[x,2.88,0],.044,.033,10);
  for(const y of [.164,1.736,2.632,2.69])rod(gold,[x,y,0],[x,y+.043,0],.051,.051,10);
  ball(gold,x,2.792,0,.073,.066,.073,10,6);
  rod(bronze,[x,2.831,0],[x,3.037,0],.07,.004,10);
  const pt=(u,v,d=0)=>[x+.029+.983*u,1.827+.815*v+(.5-v)*u*.808+.048*sin(TAU*u*1.08),d+(.047+.044*u)*sin(u*TAU*1.4+v*.573)];
  grid(red,26,6,(u,v)=>pt(u,v));
  for(const s of [0,1]){
   const y=1.858+s*.757;
   for(const d of [-.036,0,.036])ring(red,[x,y+d,0],.051,.016,'y',12,.05,5);
   for(const a of signs)each(12,(i,t)=>{
    const v=.074+s*.852;
    const p=(u,v)=>pt(u,v,.006*a);
    face(gold,p(t,v),p(t+.04,v-.066),p(t+.081,v),p(t+.04,v+.066))
   })
  }
 }
 function carpet(){
  const {fringe}=goods(b);
  box(red,0,.013,0,2.288,.019,1.651);
  grid(rug,24,16,(u,v)=>[(u-.5)*2.297,.028+.0039*sin(21*u)*cos(v*7),(.5-v)*1.668]);
  for(const side of signs){
   for(const z of [-.393,.393])fringe(1.146*side,.017,z,.811,'z');
   box(tan,0,.024,side*.829,2.294,.009,.017)
  }
 }
 function fire(){
  around(15,(i,a)=>{
   const x=.519*sin(a),z=.519*cos(a),r=.128+noise(.019);
   ball(stone(pick([0x7a7063,0x998364,0x786552,0xc0aa8a])),x,.101,z,r,.112+noise(.036),r,7,5,.151)
  });
  ball(coal,0,.072,0,.419,.064,.419,14,4,.132);
  each(33,()=>ball(pick([0xe75512,0x801f0c,0xfe9417,0x462113]),noise(.283),.139,noise(.248),.044,.026,.046,6,3));
  around(7,(i,a)=>{
   const q=(r,y,f)=>[sin(a+f)*r,y,cos(a+f)*r];
   rod(i%3?oak:dark,q(.398,.161,0),q(.099,.487,.682),.071,.059,8);
   rod(grain,q(.416,.153,-.021),q(.399,.17,-.014),.059,.057,8);
   const x=sin(a)*.14,z=cos(a)*.14,h=.72+rnd()*.352;
   lathe(i%3===0?0xffaa26:0xfb681b,x,z,[[.244,.034],[.419,.105],[.564,.076,.06,.055,0],[.725*h,.067,.057,-.017,.027],[.864*h,.034,.028,.045,0],[h,.002,.002,.014,0]],7)
  });
  lathe(0xffcd47,0,0,[[.399,.121],[.665,.119],[.814,.067,.05,.044,0],[.981,.059,.044,-.045,0],[1.14,.002,.002,.034,-.012]],8)
 }
 function shield(){
  const y=.407;
  at([0,y,0],[PI/2-.21,0,0],()=>{
   lathe(dark,0,0,[[-.045,.005],[-.042,.329],[-.024,.398],[.006,.392],[.071,.164],[.089,.005]],24);
   lathe(leather(0xa82722),0,0,[[.009,.387],[.053,.286],[.079,.155],[.092,.018]],32);
   for(const [r,z,d] of [[.389,.004,.017],[.366,.021,.005],[.122,.082,.008],[.099,.091,.013]])ring(gold,[0,z,0],r,d,'y',32,r,6);
   ball(bronze,0,.087,0,.102,.101,.102,18,10);
   around(8,(_,a)=>{
    ball(gold,.309*sin(a),.051,.309*cos(a),.027,.022,.027,9,5);
    around(7,(j,t)=>ball(j%2?bronze:gold,.383*sin(a+t/8),.022,.383*cos(a+t/8),.008,.008,.008,5,3))
   });
   for(const s of signs)pipe(hide,[[.118*s,-.034,-.111],[.118*s,-.098,-.075],[.118*s,-.098,.091],[.118*s,-.034,.141]],.018)
  })
 }
 function spear(){
  rod(dark,[0,.057,0],[0,2.049,0],.024,.022,11);
  lathe(iron,0,0,[[0,.012],[.026,.024],[.155,.028],[.18,.023]],10);
  rod(red,[0,1.602,0],[0,1.98,0],.028,.025,10);
  for(const s of signs)pipe(hide,row(60,(_,t)=>[.027*sin(11*PI*t),1.612+.352*t,.027*cos(11*PI*t)*s]),.004,5);
  lathe(steel,0,0,[[1.957,.031],[2.012,.028],[2.107,.093,.032],[2.222,.061,.025],[2.49,.001]],6,true);
  for(const y of [1.601,1.952,1.993])ring(gold,[0,y,0],.032,.0047,'y',12,.032,5);
 }
 function bow(){
  for(const s of signs){
   const path=[[0,-.204],[.159,-.237],[.312,-.252],[.476,-.203],[.631,-.069],[.717,.105],[.801,.19],[.913,.184],[.991,.139]];
   const pts=path.map(([y,x])=>[x,s*y,0]);
   pipe(oak,pts,t=>.048-.026*t,9);
   pipe(petrol,pts.slice(0,7).map(([x,y,z])=>[x,y,.017]),t=>.039-.025*t,7);
   for(const i of [1,3,4,6,7]){
    rod(gold,pts[i],lerp(pts[i],pts[i+1],.088),.053-.0036*i,.052-.0036*i,9)
   }
   at([-.217,.064*s,0],[0,0,s*.161],()=>rod(red,[0,-.098,0],[0,.098,0],.054,.054,12));
  }
  rod(ivory,[.18,-.87,0],[.18,.87,0],.005,.005,6)
 }
 return {flag,rug:carpet,fire,shield,spear,bow}
}
// E08 · Kuşatma sahneleri için dış kabuklar.
export function siege(b){
 const {at,box,beam,rod,ball,face,grid,lathe,ring,pipe,rnd,noise,pick}=b;
 const {wheel,drum}=wheels(b);
 function gun(big){
  const r=big?.833:.342,z=big?4.688:2.668,y=big?1.334:1.121;
  const bell=metal(0x84653e),darkMetal=metal(0x494538);
  at([0,y,.002],[-.106,0,0],()=>{
   const pt=u=>[0,0,z*(u-.5)];
   const shell=[[0,.28],[.022,.597],[.058,.72],[.223,.748],[.327,.73],[.371,.855],[.488,.899],[.511,.942],[.552,.947],[.81,.932],[.839,.973],[.891,.973],[.938,.964],[.952,1.024],[1,1.003]];
   for(let i=1;i<shell.length;i++){
    const [a,f]=shell[i-1],[d,g]=shell[i];
    rod(i%3?darkMetal:bell,pt(a),pt(d),r*f,r*g,24,true)
   }
   rod(bronze,pt(0),pt(.023),r*.28,r*.59,20);
   rod(coal,pt(.847),pt(1),r*.675,r*.754,24,true);
   rod(0x140e0a,pt(.849),pt(.851),r*.675,r*.676,24);
   at(pt(1),[PI/2,0,0],()=>lathe(bell,0,0,[[0,r*.751],[.016,r*.786],[.016,r*.956],[0,r*1.006]],24));
   for(const [t,q] of [[.055,.736],[.093,.751],[.36,.847],[.425,.893],[.53,.955],[.565,.965],[.811,.94],[.938,.987],[.988,1.01]]){
    ring(bell,pt(t),r*q,r*.044,'z',24,r*q,6)
   }
   around(24,(i,a)=>ball(bronze,r*.961*sin(a),r*.961*cos(a),z*.072,r*.047,r*.047,r*.047,6,4));
   for(const u of [.273,.715])ring(bell,[0,r*(u>.5?1.003:.794),z*(u-.5)],r*.119,r*.03,'x',13,r*.139);
   for(const s of signs)rod(bell,[s*r*.625,0,0],[s*r*1.471,0,0],r*.204,r*.181,11)
  });
  if(big){
   for(const s of signs){
    box(oak,s*.827,.213,-.172,.412,.368,5.481,.05);
    box(grain,s*.742,.543,0,.37,.348,4.113,.044);
    for(const z of [-1.927,-.225,1.728]){
     box(grain,0,.263,z,2.361,.317,.381,.031);
     box(oak,.901*s,.841,z,.274,.868,.311,.019);
     ring(iron,[s*1.083,.771,z],.147,.032,'x',14,.134,5);
     for(const h of [.587,.636,.68])ring(rope,[s*.91,h,z],.206,.026,'y',8,.222,5)
    }
    box(dark,s*.814,.583,-2.227,.376,.876,.311,.021);
   }
  }else{
   rod(iron,[-.91,.648,.076],[.91,.648,.076],.106,.106,10);
   for(const s of signs){
    at([.816*s,.668,.065],0,()=>wheel(.671,.137,10));
    box(oak,s*.431,.824,-.174,.231,.416,1.663,.039);
    for(const z of [-.829,.482])box(iron,s*.431,.822,z,.249,.439,.117,.012);
    beam(grain,[s*.444,.899,-.501],[s*.283,.162,-1.671],.236,.255,.021);
   }
   box(oak,0,.167,-1.652,1.004,.216,.308,.026)
  }
 }
 function shot(){
  each(4,k=>each(4-k,i=>each(4-k,j=>ball(stone(pick([0x605750,0x443d39,0x55514c])),(i-(3-k)*.5)*.367,.183+.297*k,(j-(3-k)*.5)*.367,.186,.181,.183,8,6,.035))))
 }
 function mantlet(){
  for(const s of signs){
   beam(oak,[s*.638,.035,-.616],[s*.638,1.247,.125],.133,.125,.009);
   box(grain,s*.635,.077,0,.147,.145,1.482,.012)
  }
  at([0,1.082,.21],[-.227,0,0],()=>{
   each(12,i=>{
    const x=(i-5.5)*.159,m=i%3?oak:grain;
    if(i>=4&&i<8){
     box(m,x,-.316,0,.156,1.453,.122,.008);
     box(m,x,.83,0,.156,.473,.122,.008)
    }else box(m,x,.015,0,.155,2.119,.122,.01);
    for(const y of [-.832,.696])ball(iron,x,y,.099,.024,.024,.019,6,3)
   });
   for(const y of [-.334,.889]){
    box(y>0?red:blue,0,y,.081,1.963,.275,.059,.011);
    for(const s of signs)box(bronze,0,y+.123*s,.116,1.959,.019,.016);
    each(7,i=>ring(gold,[(i-3)*.261,y,.116],.082,.011,'z',4,.082,4))
   }
  })
 }
 function ladder(h=5.217,l=2.449,w=.436){
  for(const s of signs)beam(grain,[s*w,0,l/2],[s*w,h,-l/2],.103,.111,.01);
  const n=Math.round(h/.381);
  each(n,i=>{
   const u=(i+.574)/n;
   rod(oak,[-w-.079,h*u,(.5-u)*l],[w+.079,h*u,(.5-u)*l],.048,.05,8);
   for(const s of signs)rod(iron,[s*w,h*u,(.5-u)*l],[s*(w+.053),h*u,(.5-u)*l],.055,.056,8)
  })
 }
 function tower(){
  const height=7.661;
  const x=y=>1.547-.068*y;
  for(const a of signs)for(const t of signs){
   at([1.676*a,.459,1.382*t],0,()=>drum(0,0,0,.456,.39));
   beam(oak,[a*x(0),.622,t*x(0)],[a*x(height),height,t*x(height)],.193,.191,.016);
  }
  for(let i=0;i<4;i++){
   const y=.781+i*2.175,r=x(y);
   box(oak,0,y,0,2*r+.161,.177,r*2+.157,.014);
   for(const s of signs){
    box(dark,s*r,y,0,.168,.256,2*r+.166);
    box(dark,0,y,s*r,2*r+.159,.253,.157);
    box(i===2?red:petrol,0,y,s*(r+.093),2*r,.19,.03);
    for(const j of [-.72,-.42,-.136,.136,.42,.72])ring(gold,[j*r,y,s*(r+.122)],.07,.011,'z',4,.061,4);
    if(i<3){
     const n=x(y+2.175);
     for(const a of signs)beam(grain,[s*r,y,a*r],[s*n,y+2.175,-a*n],.123,.114);
     grid(i===1?red:tan,5,4,(u,v)=>[s*(x(y+v*2.156)-.137),y+v*2.156,(2*u-1)*x(y+v*2.156)]);
     if(i!==0)box(oak,0,y+.413,s*r,2*r,.552,.061)
    }
    if(i===3)for(const t of [-1,-.5,0,.5,1]){
     box(grain,t*r,y+.461,s*r,.321,.784,.162);
     box(oak,s*r,y+.461,t*r,.166,.784,.31)
    }
   }
  }
  each(11,i=>box(i%2?grain:oak,(i-5)*.194,1.81,1.696,.187,1.961,.117,.011));
  for(const s of signs){
   box(iron,0,1.811+s*.693,1.76,2.209,.087,.056);
   rod(rope,[s*1.119,2.681,1.719],[s*1.339,3.42,1.276],.034,.034,6);
  }
 }
 return {bombard:()=>gun(true),cannon:()=>gun(false),cannonballs:shot,mantlet,ladder,'siege-tower':tower}
}
