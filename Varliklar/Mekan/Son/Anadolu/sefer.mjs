// S08 · Üçağızlı, Çaldıran ve Turnadağ. Eşyalar olay simgeleridir.
// Kaya, çadır ve yük dizilimleri bir arkeolojik vaziyet planı önermez.
import {stone,baseStone,boards,oak,timber,plaster,linen,scarlet,rug,brass,iron,umber,black,cream} from '../../geometri.mjs';
import {copper} from './detay.mjs';
import {hanlar} from './hanlar.mjs';
const {sin,cos,abs,PI:pi,round,hypot}=Math,tau=2*pi;
const ochre={...linen,base:0xc58136,tint:0xdd9640,size:1.89};
const felt={...linen,base:0x503930,tint:0x664538,size:1.4};
const sand={...plaster,base:0xccaf82,tint:0xf4ddb1,size:2.2};
const rope=0xbe9456,bronze=0x8c7446,patina=0x766847,russet=0xa94b29;
export function sefer(k,p,h,a,d){
 const {at,rnd,pick,face,panel,box,beam,rod,cyl,ring,sphere}=k;
 const halves=[-1,1];
 // Çatlaklı yüzeyde art arda iki kaya aynı yönelim ve renge düşmez.
 function boulder(x,y,z,w,H,D,shift=0){
  const N=7,offset=tau*rnd();
  const xx=Array.from({length:N},(_,i)=>offset+tau*(i+rnd()*.36)/N);
  const path=(t,r)=>xx.map(u=>[x+t*shift+sin(u)*w*(r+.096*rnd()),y+H*t*(1-.198*rnd()),z+cos(u)*D*(r+.134*rnd())+shift*t*.362]);
  const base=pick([0xab8d72,0x95745e,0x827464,0x9e806a,0x887365]),c={...plaster,base,tint:base};
  const uv=[[.11,.09],[.94,.14],[.35,.81]];
  let row=path(0,.936);
  for(let i=0;i<N;i++)face(row[i],row[(i+1)%N],[x,y,z],null,c,uv,.66);
  for(const [t,r] of [[.312,.998],[.739,.821],[1,.557]]){
   const next=path(t,r);
   for(let i=0;i<N;i++){
    const j=(i+1)%N;
    face(row[i],row[j],next[j],null,c,uv,.75+rnd()*.36);
    face(row[i],next[j],next[i],null,c,uv,.83+rnd()*.39);
    if(t===1)face(next[i],next[j],[x+shift,y+H,z+shift*.362],null,c,uv,1.29);
   }
   row=next;
  }
 }
 function ledge(x,z,w,D,H,steps){
  box(x,H*.473,z,w,H*.946,D,baseStone);
  box(x,H-.057,z,w+.14,.114,D+.096,sand);
  h.both(x,z,w,D,(len)=>{
   const n=round(len/.86),u=len/n;
   for(let i=0;i<n;i++){
    const t=u*(i-(n-1)/2);
    box(t,H-.166,.057,u-.022,.273+rnd()*.106,.343,pick([stone,baseStone]),rnd()*.117-.06);
   }
  });
  for(let i=0;i<steps;i++){
   const l=H*(1-(i+1)/(steps+1));
   for(let j=-1;j<=1;j++)box(x+.489*j,l*.5,z+D/2+.272+i*.291,.476,l,.405,stone);
  }
 }
 function peg(A,B){
  rod(A,[B[0],B[1]+.147,B[2]],.021,rope,5);
  rod(B,[B[0]*1.026,B[1]+.346,B[2]*1.021],.053,oak,6,.042);
 }
 // Mahya ortası sehimli, kazık ipleri kumaşın birleşim noktalarından çıkar.
 function tent(w,D,H,cloth,canopy=false){
  const depth=D/2,l=w*.5,eave=l*(canopy?.742:.872),up=H*(canopy?.686:.469),low=H*.019;
  const peak=z=>H-.148*(1-(z/depth)**2);
  const pt=(s,j,z,level=0)=>{
   const u=abs(z/depth),sink=.058*(1-u*u),t=j/4;
   if(level)return [s*(eave*(1-t)+l*t+.042*sin(z*8)*sin(pi*t)),up*(1-t)+low*t-sink*(1-t),z];
   return [s*eave*t,peak(z)*(1-t)+up*t-.091*sin(pi*t)-sink*t,z];
  };
  for(const z of [-depth,depth]){
   cyl(0,(H+.17)*.5,z,.064,H+.17,timber,7);
   cyl(0,H+.143,z,.076,.096,bronze,8);
   for(const s of halves){
    rod([s*eave,.012,z],[s*eave,up+.06,z],.043,timber,6);
    if(!canopy||z<0)peg([s*eave,up,z],[s*(l+.334),0,z*1.19]);
   }
  }
  for(const s of halves){
   for(let i=0;i<8;i++){
    const z0=depth*(i/4-1),z1=depth*((i+1)/4-1);
    for(let v=0;v<2;v++)for(let j=0;j<4;j++)
     panel(pt(s,j,z0,v),pt(s,j,z1,v),pt(s,j+1,z1,v),pt(s,j+1,z0,v),cloth,.903+.076*((j+i)%2));
    if(cloth!==linen){
     for(const t of [2.26,3.24]){
      const Q=(u,z)=>{
       const q=pt(s,u,z,canopy?0:1);
       q[0]+=s*.035;q[1]+=.018;return q;
      };
      face(Q(t,z0),Q(t,z1),Q(t+.17,z1),Q(t+.17,z0),scarlet);
      if(!canopy)for(let j=0;j<4;j++){
       const u=z0+(z1-z0)*(j+.5)/4;
       face(Q(2.494,u),Q(2.826,u+.053),Q(3.148,u),Q(2.826,u-.053),i%2?cream:russet);
      }
     }
    }
    if(i&&i%2===0)beam(pt(s,4,z0),pt(s,4,z0,1),.024,rope);
   }
   // Arka kanat ve girişte ayrı toplanmış iki ön kanat.
   for(const z of [-depth,depth]){
    const apex=pt(s,0,z),mid=[s*(z<0?0:l*.48),low,z],edge=pt(s,4,z,1);
    if(z>0&&canopy)continue;
    for(let j=0;j<4;j++){
     const Q=u=>[mid[0]+(edge[0]-mid[0])*u/4,low,z+.05*(u%2)];
     const top=u=>pt(s,u,z);
     face(top(j),top(j+1),Q(j+1),Q(j),cloth,undefined,j%2?.934:.841);
    }
    rod(apex,mid,.022,z>0?rope:umber,5);
   }
   peg(pt(s,4,0),[s*(l+.437),0,.041]);
  }
  if(canopy){
   for(let j=-4;j<=3;j++){
    const v=u=>[u*eave/4,up-.081*cos(pi*u/4),depth+.956];
    const top=u=>pt(Math.sign(u)||1,abs(u),depth);
    face(top(j),top(j+1),v(j+1),v(j),cloth);
   }
   const f=[-4,4].map(j=>[j*eave/4,up-.081*cos(pi*j/4),depth+.956]);
   for(const t of f){
    rod([t[0],0,t[2]],t,.052,timber,7);
    peg(t,[t[0]*1.23,0,t[2]+.651]);
   }
  }
 }
 function bale(x,y,z,s){
  at(x,y,z,.159,()=>{
   box(0,.348,0,1.042,.696,.828,ochre);
   for(let i=-3;i<=3;i++){
    const x=.127*i;
    rod([x,.679,-.416],[x,.679,.416],.063,ochre,6);
    for(const t of halves)box(t*.532,.385+i*.086,0,.032,.023,.786,i%2?rope:0xac7840);
   }
   for(const x of [-.391,0,.391]){
    for(const t of halves)box(x,.379,.418*t,.046,.752,.043,umber);
    box(x,.736,0,.051,.033,.88,umber);
   }
   for(const y of [.139,.531])box(0,y,0,1.089,.038,.856,rope);
  },s);
 }
 function shield(x,y,z,angle,r){
  at(x,y,z,angle,()=>{
   rod([0,0,0],[0,0,.106],r,iron,16,.776*r);
   ring(0,0,.01,r*.994,.027,copper,16,4,'xy');
   ring(0,0,.121,r*.338,.024,bronze,12,4,'xy');
   sphere(0,0,.121,r*.259,r*.259,.118,brass,8,4);
   for(let i=0;i<8;i++)box(r*.684*sin(i*pi/4),r*.684*cos(i*pi/4),.122,.041,.043,.042,copper);
  });
 }
 function ordugah(){
  ledge(-1.728,1.432,5.49,3.808,.584,3);
  ledge(1.778,-1.672,5.271,3.581,1.53,5);
  ledge(2.37,1.367,2.785,2.481,.543,1);
  for(let i=0;i<6;i++)
   boulder(-4+i*.738,0,-1.268-i*.344,1.083,2.613+i*.39,1.459,.717);
  for(let i=0;i<5;i++)boulder(-4.134+i*.672,.162,-.031-i*.308,.673,1.672+i*.331,.879,.362);
  at(-2.011,.584,1.452,-.227,()=>tent(2.781,2.458,2.327,ochre));
  at(1.995,1.53,-1.694,-.224,()=>tent(2.802,2.286,2.193,linen));
  for(let i=0;i<5;i++){
   const x=-.214+i*.173,tip=3.58+i*.102;
   const q=t=>[x-t*.699,.585+(tip-.585)*t,1.363-t*.472];
   rod(q(0),q(.966),.041,oak,6);
   rod(q(.697),q(.85),.051,scarlet,6);
   rod(q(.836),q(.861),.056,brass,7);
   rod(q(.92),q(.967),.049,iron,6,.077);
   rod(q(.966),q(1.091),.077,0xa7a5a1,6,0);
  }
  shield(-.473,1.18,1.848,-.357,.576);
  shield(.37,1.09,2.118,.421,.498);
  shield(.991,.979,1.72,.758,.43);
  p.sack(1.613,.543,1.067);p.sack(2.054,.543,1.753,.791);
  bale(2.994,.543,1.071,1.164);
  for(let j=0;j<7;j++)boulder(.07+j*.613,0,2.628+rnd()*.266,.176+rnd()*.234,.209+rnd()*.198,.341);
 }
 // Sandık demirleri iki yanda ve kapak boyunca döner.
 function chest(x,y,z,angle,s=1,luxury=false){
  at(x,y,z,angle,()=>{
   const W=1.266,D=.846,H=.681,band=luxury?brass:iron;
   for(let i=0;i<4;i++)box(0,(i+.5)*H*.25,0,W,H*.244,D,i%2?oak:boards);
   for(const v of [.047,H-.023])box(0,v,0,W+.057,.079,D+.05,band);
   for(const j of halves){
    box(.501*j,H/2,0,.094,H,D+.083,band);
    for(const u of halves)for(const v of [.126,.554])box(.501*j,v,.475*u,.037,.039,.036,bronze);
    ring(.677*j,.399,.025,.106,.02,band,8,4,'yz');
   }
   if(luxury){
    const Q=(x,i,L=1)=>[x,H+.304*L*sin(pi*i/8),D*.505*L*cos(pi*i/8)];
    for(let i=0;i<8;i++){
     panel(Q(-.631,i),Q(.631,i),Q(.631,i+1),Q(-.631,i+1),oak,i%2?.913:1);
     for(const t of halves){
      face(Q(t*.631,i),Q(t*.631,i+1),[t*.631,H-.021,0],null,boards);
      face(Q(t*.548,i,1.026),Q(t*.452,i,1.026),Q(t*.452,i+1,1.026),Q(t*.548,i+1,1.026),brass);
     }
     face(Q(-.055,i,1.026),Q(.055,i,1.026),Q(.055,i+1,1.026),Q(-.055,i+1,1.026),brass);
    }
    for(const u of halves)for(const t of halves)at(t*.26,.341,u*.445,u>0?0:pi,()=>d.knot(0,0,0,.159,brass));
   }else{
    box(0,.759,0,1.276,.156,.868,boards);
    for(const u of halves)box(u*.501,.767,0,.094,.201,.923,band);
   }
   box(0,.57,.456,.151,.302,.079,band);
   rod([0,.451,.462],[0,.451,.534],.107,luxury?brass:scarlet,10);
   ring(0,.451,.544,.079,.017,luxury?copper:russet,8,3,'xy');
  },s);
 }
 // Tekerlekler yan yüzü açık çember, ispitler ve içte dışta mil başı.
 function wheel(x,y,z,r,n=12,rich=false){
  at(x,y,z,0,()=>{
   const u=r*.128;
   const Q=(i,w,s)=>[u*s,w*sin(i*tau/n),w*cos(i*tau/n)];
   for(let i=0;i<n;i++){
    for(const t of halves)face(Q(i,r,t),Q(i+1,r,t),Q(i+1,r*.829,t),Q(i,r*.829,t),i%2?boards:oak);
    for(const w of [r,r*.829])face(Q(i,w,-1),Q(i+1,w,-1),Q(i+1,w,1),Q(i,w,1),w===r?iron:timber);
    if(rich&&i%2===0)for(const t of halves){
     const [a,b,c]=Q(i,r*.913,t);
     box(a,b,c,.038,.044,.042,bronze);
    }
   }
   for(let i=0;i<10;i++)beam([0,0,0],[0,.884*r*sin(i*pi/5),.884*r*cos(i*pi/5)],r*.106,i%2?oak:boards);
   rod([-u*1.71,0,0],[u*1.71,0,0],r*.205,oak,10);
   for(const t of halves){
    rod([t*u*1.413,0,0],[t*u*1.872,0,0],r*.178,iron,10);
    rod([t*u*1.859,0,0],[t*u*2.113,0,0],r*.119,bronze,8);
   }
  });
 }
 function cannon(x,z){
  at(x,0,z,0,()=>{
   rod([-1.099,.873,0],[1.099,.873,0],.138,timber,10);
   for(const s of halves){
    wheel(s*.851,.879,0,.879,16,true);
    const start=[s*.357,1.238,.586],end=[s*.281,.218,-2.278];
    beam(start,end,.244,oak,.334);
    beam([s*.364,1.189,.592],[s*.361,1.163,-.474],.271,boards,.603);
    for(const t of [.164,.361,.713,.956]){
     const q=(v)=>start.map((a,i)=>a+(end[i]-a)*(t+v));
     beam(q(-.025),q(.025),.284,iron,t<.38?.661:.379);
    }
    rod([s*.313,1.394,.096],[s*.554,1.394,.096],.131,iron,10);
    for(const t of [-.344,.448])box(s*.482,1.211,t,.085,.089,.082,bronze);
   }
   box(0,.142,-2.234,.939,.284,.317,timber);
   box(0,.037,-2.231,.996,.074,.349,iron);
   box(0,.772,-1.212,.734,.208,.218,oak);
   // Namlunun ağzı önden kapatılmaz. Boşluk karanlık bir iç gövdeye uzanır.
   const q=z=>[0,1.631+.074*z,z];
   const layers=[[-1.066,.227],[-.931,.389],[-.756,.408],[-.688,.362],[-.207,.348],[.526,.284],[1.433,.257],[1.738,.284],[1.909,.338],[2.061,.327]];
   for(let i=1;i<layers.length;i++){
    const [z0,r0]=layers[i-1],[z1,r1]=layers[i];
    rod(q(z0),q(z1),r0,i%3?patina:bronze,16,r1,false);
   }
   sphere(...q(-1.066),.23,.225,.153,bronze,10,4);
   for(const [z,r] of [[-.903,.417],[-.705,.434],[-.219,.379],[.466,.318],[1.412,.286],[1.897,.358]]){
    for(const t of halves)rod(q(z+t*.052-.018),q(z+t*.052+.018),r,t>0?bronze:brass,16,r,false);
   }
   const P=(i,r)=>[r*sin(tau*i/16),1.631+.074*2.061+r*cos(tau*i/16),2.061-.074*r*cos(tau*i/16)];
   for(let i=0;i<16;i++)face(P(i,.327),P(i+1,.327),P(i+1,.197),P(i,.197),i%3?bronze:brass);
   rod(q(.744),q(2.061),.183,black,16,.197,false);
   rod(q(.737),q(.751),.192,0x120f0b,16);
   cyl(0,2.032,-.401,.078,.093,iron,8);
  });
 }
 function chain(A,B,dip){
  // Halka merkezleri yatay iz boyunca değil sarkmış yayın uzunluğu
  // boyunca eşit aralıklı. Her yeni halka bir öncekine dik düzlemde.
  const delta=A.map((a,i)=>B[i]-a),[dx,dy,dz]=delta;
  const point=t=>[A[0]+dx*t,A[1]+dy*t-4*dip*t*(1-t),A[2]+dz*t];
  const norm=v=>v.map(u=>u/hypot(...v));
  const cross=norm([-dz,0,dx]),track=[0];
  for(let i=1;i<=80;i++){
   const a=point((i-1)/80),b=point(i/80);
   track.push(track[i-1]+hypot(...a.map((q,j)=>q-b[j])));
  }
  const N=round(track[80]/.139);
  for(let i=0;i<=N;i++){
   const u=track[80]*i/N,j=Math.max(1,track.findIndex(q=>q>=u));
   const t=((j-1)+(u-track[j-1])/(track[j]-track[j-1]))/80,C=point(t);
   const T=norm([dx,dy+4*dip*(2*t-1),dz]);
   const normal=[-cross[2]*T[1],cross[2]*T[0]-cross[0]*T[2],cross[0]*T[1]];
   const V=i%2?normal:cross,W=i%2?cross:normal;
   const Q=(v,w)=>C.map((x,j)=>x+(.095+.023*cos(w*pi/2))*(T[j]*cos(v*pi/5)+V[j]*sin(v*pi/5))+.023*W[j]*sin(w*pi/2));
   for(let v=0;v<10;v++)for(let w=0;w<4;w++)
    face(Q(v,w),Q(v+1,w),Q(v+1,w+1),Q(v,w+1),i%2?iron:0x302b27);
  }
 }
 function top(){
  cannon(-1.522,.146);cannon(1.522,-.146);
  for(const [z,H,dip] of [[.083,.901,.627],[-1.716,.464,.328]]){
   const r=z>0?.448:1.141;
   chain([-r,H,z+.146],[r,H,z-.146],dip);
  }
  chest(-2.558,0,1.693,-.161,.877);
  for(let l=0;l<3;l++){
   for(let i=0;i<3-l;i++)for(let j=0;j<3-l;j++){
    const x=2.511+(i-1+l*.5)*.394,z=1.455+(j-1+l*.5)*.394;
    sphere(x,.204+l*.28,z,.2,.2,.2,(j+i)%2?iron:0x6a655c,8,4);
   }
  }
 }
 function girth(x,y,z,w,D,H,cloth){
  // Yükün kavisli üstünü takip eden, yanlarda saçaklı heybe kilimi.
  const f=u=>[w*.5*sin(pi*u/8),H*cos(pi*u/8)];
  const Q=(j,t)=>[x+f(j)[0],y+f(j)[1],z+t*D*.5];
  for(let j=-4;j<4;j++)face(Q(j,-1),Q(j,1),Q(j+1,1),Q(j+1,-1),cloth,
   [[0,(j+4)/8],[1,(j+4)/8],[1,(j+5)/8],[0,(j+5)/8]]);
  for(const sign of halves){
   const a=Q(sign*4,-1),b=Q(sign*4,1),down=v=>[v[0]+sign*.033,v[1]-.361,v[2]];
   face(a,b,down(b),down(a),cloth);
   for(let j=0;j<=10;j++)box(a[0]+sign*.033,a[1]-.411,a[2]+j*D/10,.013,.139,.027,rope);
   for(const side of halves){
    const P=(u,t)=>[x+f(u)[0]*1.017,y+f(u)[1]*1.041,z+side*D*t];
    for(let i=0;i<4;i++){
     const a=sign*i,b=a+sign;
     face(P(a,.35),P(a,.421),P(b,.421),P(b,.35),cloth===rug?rope:russet);
     face(P(a,.294),P(a,.309),P(b,.309),P(b,.294),cream);
    }
   }
  }
 }
 function cart(red){
  // Dingiller eşikler altında. Her iki yan kapakta ahşap dikme ve çember.
  for(const z of [-1.146,1.054]){
   rod([-1.131,.757,z],[1.131,.757,z],.12,timber);
   for(const s of halves)wheel(s*.938,.761,z,.761);
  }
  for(const s of halves)box(s*.472,.918,0,.149,.221,3.214,timber);
  for(let i=0;i<7;i++)box((i-3)*.199,1.034,0,.195,.163,3.405,boards);
  h.both(0,0,1.37,3.231,L=>{
   for(let i=0;i<5;i++)box(0,1.249+i*.213,0,L,.203,.107,i%2?oak:boards);
   for(const y of [1.139,1.991])box(0,y,.087,L+.169,.132,.091,timber);
   for(const u of [-.422,0,.422]){
    box(u*L,1.637,.101,.132,1.348,.126,oak);
    for(const y of [1.179,2.041])box(u*L,y,.134,.148,.122,.129,iron);
   }
  });
  const z0=red?1.047:-1.011;
  bale(0,1.113,z0,1.414);
  const bodyZ=red?-.505:.466;
  sphere(0,2.009,bodyZ,.657,.567,.881,ochre,10,4);
  girth(0,2.203,bodyZ,1.787,1.642,.459,red?rug:linen);
  for(const x of [-.373,.373]){
   rod([x,2.284,z0-.418],[x,2.284,z0+.435],.232,linen,10);
   for(const v of [-.303,.303])rod([x,2.284,z0+v],[x,2.284,z0+v+.067],.25,copper,10);
  }
  for(const s of halves){
   for(const u of [-.217,.217]){
    const x=.913*s,z=z0+u;
    sphere(x,1.831,z,.132,.195,.169,0x934a27,8,4);
    cyl(x,2.021,z,.108,.261,0x7d3f20,8,.051);
    rod([s*.681,2.191,z],[x,2.139,z],.034,rope,6);
   }
  }
 }
 function siper(){
  for(const s of halves)at(s*2.102,0,-.417,-s*.956,()=>cart(s>0));
  at(0,0,1.632,-.058,()=>{
   for(let i=-5;i<=5;i++){
    const H=2.073+.153*rnd();
    box(i*.204,H*.5,0,.199,H,.169,i%3?boards:oak);
   }
   for(const y of [.443,1.766]){
    box(0,y,.107,2.401,.149,.14,oak);
    for(let j=-2;j<=2;j++)box(j*.494,y,.185,.06,.061,.033,iron);
   }
   for(const s of halves){
    box(s*1.117,1.128,.161,.161,2.256,.226,timber);
    for(const t of halves)beam([s*1.131,1.267,t*.112],[s*1.131,.053,t*.874],.151,boards);
    box(s*1.13,.068,0,.171,.136,1.827,timber);
   }
  });
 }
 function saddle(){
  for(const s of halves){
   for(const t of halves)beam([s*.244,1.056,t*.483],[s*.833,.044,t*.582],.139,oak);
   beam([s*.248,1.098,.591],[s*.248,1.098,-.591],.103,timber);
   rod([0,.945,.713*s],[0,1.28,.742*s],.219,oak,9,.313);
   for(const t of halves)ring(.659*t,.534,.383*s,.137,.037,copper,9,4,'yz');
  }
  sphere(0,.774,0,.639,.369,.727,oak,10,4);
  girth(0,1.013,0,1.427,.931,.264,rug);
 }
 function hazine(){
  for(let i=0;i<7;i++){
   const x=-3.362+i*1.096;
   const v=sin(i*pi/6);
   boulder(x,0,-2.811,1.024,3.741+.851*v+rnd()*.517,.783+rnd()*.214,.226);
   boulder(x+.452,2.991,-2.206,1.098,1.191+.779*v+rnd()*.229,1.247,-.93);
   boulder(x-.461,3.026,-1.349,.759,.803+.642*v+rnd()*.122,.843,-.694);
  }
  for(let i=0;i<4;i++){
   boulder(-3.572,0,-1.782+i*.816,.849,3.214-i*.451,1.154,.339);
   boulder(3.58,0,-1.721+i*.68,.828,3.148-i*.634,1.287,.213);
  }
  // Koyu kıl çadır, açık kepenk saçağı ve heybe askısı.
  at(-.671,0,-.267,-.041,()=>tent(3.932,2.815,2.871,felt,true));
  chest(-1.123,0,.157,.18,1.11,true);
  chest(.51,0,1.969,-.177,1.229,true);
  chest(-.966,0,2.739,.293,1.302,true);
  at(2.28,0,.58,.936,()=>saddle(),1.248);
  p.sack(1.711,0,2.566,1.06);p.sack(2.262,0,2.079,.863);
  girth(2.109,.74,2.398,1.277,.805,.413,rug);
  // Kıl çadırın iç döşemesi ışığı keserek öndeki hazineyi ayırır.
  box(-.738,.023,.186,3.738,.046,3.624,felt,-.041);
  for(let j=0;j<15;j++){
   const x=[-2.269,-.07,3.027][j%3]+(rnd()-.5)*.941,z=3.278+(rnd()-.5)*.584;
   boulder(x,0,z,.089+rnd()*.154,.091+rnd()*.167,.177);
  }
  for(let i=0;i<9;i++){
   const side=i%2?1:-1;
   boulder(side*(3.36+rnd()*.61),0,1.261+i*.193,.276+rnd()*.366,.46+rnd()*.38,.466);
  }
 }
 return [ordugah,top,siper,hazine,...hanlar(k,p,h,a,d)];
}
