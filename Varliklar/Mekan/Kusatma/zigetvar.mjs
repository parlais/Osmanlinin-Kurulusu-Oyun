// K02. Zigetvar, 1566. Ahşap, koyu tuğla, suya oturan temel ve ıslak arazi.
import {stone,lightStone,baseStone,brick,boards,oak,timber,iron,brass,black,slate,plaster,tile} from '../geometri.mjs';
const {PI:pi,sin,cos,ceil,hypot}=Math,tau=pi*2;
export function sziget(k,p,h,e,s,u){
 const {at,box,beam,panel,face,rod,cyl,sphere,ring,rnd,pick}=k;
 const {arch,door,roof}=p;
 const {both,panes,archWindow,steps,belt}=h;
 const {edge,honey,pale,gable,facetRoof}=s;
 const {fort,granit,local,ochre,patches,boulder}=u;
 const darkBrick={...brick,tint:0xd6a483,base:0x953f2d,size:2.923};
 const redBrick={...brick,tint:0xf9ce9d,base:0xb95036,size:2.712};
 const weathered={...boards,tint:0xb69a83,base:0x785337,size:2.306};
 const russet={...tile,tint:0xe9c295,base:0xbf502e,size:2.842};
 const earth={...plaster,tint:0xab8053,base:0x916944,size:1.986};
 const sod={...plaster,tint:0x8c7a42,base:0x968542,size:2.457};
 const straw=0xb59a56,rust=0x5b3928,reed=0x76743d;
 function grasses(x,y,z,H=1,n=9){
  for(let j=0;j<n;j++){
   const a=rnd()*tau,r=.377*rnd(),w=.041+.068*rnd(),l=H*(.446+.554*rnd()),t=.076+rnd()*.131;
   const xx=x+r*sin(a),zz=z+r*cos(a);
   const q=(s,c)=>[xx+t*c*sin(a)+w*s*cos(a),y+l*c,zz+t*c*cos(a)-w*s*sin(a)];
   const col=pick([straw,reed,0x626339,0x797b48,0x807643]);
   face(q(-.5,0),q(.5,0),q(.33,.67),q(-.33,.67),col);
   face(q(-.33,.67),q(.33,.67),q(0,1),null,col);
  }
 }
 function marsh(w,d,n,clear=1.891){
  u.water(0,.218,0,w,d,ceil(w*d*.841));
  for(let t of [-1,1])for(let i=0;i<n;i++){
   const x=t*(clear+(w*.5-clear-.593)*rnd()),z=(rnd()-.5)*(d-1.116);
   grasses(x,.209,z,.291+rnd()*.723,8);
   if(i%3)for(let j=0;j<3;j++)cyl(x+.278*t,.221+j*.007,z-.174*j,.089+.07*rnd(),.009,pick([reed,0x989343,0x6b7938]),6);
  }
 }
 function stonePlinth(w,d,H,slope=.326,mat=local){
  both(0,0,w,d,(L,t,side)=>{
   const a=L*.5,b=a+slope;
   panel([-b,0,slope],[b,0,slope],[a,H,0],[-a,H,0],mat);
   for(let i=1;i<=2;i++){
    const y=H*i/3;
    beam([-b+slope*i/3,y,slope*(1-i/3)],[b-slope*i/3,y,slope*(1-i/3)],.063,baseStone);
   }
  });
  box(0,H-.061,0,w+.128,.182,d+.142,fort);
 }
 function quoin(x,z,w,d,y,H){
  const count=ceil(H/.446);
  for(let t of [-1,1])for(let a of [-1,1])for(let j=0;j<count;j++){
   const u=j%2?.447:.301,v=j%2?.294:.491;
   box(x+t*(w*.5-u/2+.036),y+H*(j+.5)/count,z+a*(d*.5-v/2+.036),u,H/count-.021,v,j%3?fort:pale);
  }
 }
 function slit(x,y,z,w=.396,H=.968){
  box(x,y+H*.5,z+.024,w,H,.046,black);
  for(let t of [-1,1]){
   box(x+t*(w*.5+.069),y+H*.5,z+.056,.122,H,.151,fort);
   box(x,y+H*(t+1)*.5,z+.073,w+.376,.139,.228,pale);
  }
  for(let i of [-1,0,1])box(x+i*.257*w,y+.5*H,z+.068,.033,H,.031,iron);
  for(let i of [1,2])box(x,y+H*i/3,z+.066,w,.033,.035,iron);
 }
 function flue(x,y,z,w,H){
  box(x,y+H*.5,z,w,H,w,redBrick);
  box(x,y+H-.062,z,w+.116,.122,w+.116,fort);
  box(x,y+H+.294,z,w+.036,.498,w+.036,pale);
  box(x,y+H+.542,z,w+.178,.112,w+.178,baseStone);
  both(x,z,w,w,()=>panes(0,y+H+.104,.022,2,w*.435,.147,.322,baseStone,false,false));
 }
 function railing(L,H,n,open=false){
  box(0,.044,0,L,.144,.157,timber);
  box(0,H-.028,0,L,.156,.167,timber);
  if(!open)box(0,.773,.018,L,.121,.119,boards);
  for(let j=0;j<=n;j++){
   const x=L*(j/n-.5);
   box(x,.509*H,0,.144,H,.136,weathered);
   if(j===n)continue;
   const w=L/n;
   if(!open)for(let t of [-1,1])beam([x+w*(t+1)*.5,.125,.027],[x+w*(1-t)*.5,.729,.027],.086,boards);
   beam([x,H-.418,0],[x+.344,H,0],.084,oak);
   beam([x+w,H-.418,0],[x+w-.344,H,0],.084,oak);
  }
 }
 function clock(x,y,z,r){
  rod([x,y,z-.156],[x,y,z+.023],r+.094,iron,24);
  rod([x,y,z+.015],[x,y,z+.072],r,0xe4d4a5,24);
  ring(x,y,z+.081,r,.047,0xa3804f,24,5,'xy');
  const atTime=(a,l,d)=>[x+l*sin(a),y+l*cos(a),z+d];
  for(let i=0;i<12;i++){
   const a=tau*i/12;
   beam(atTime(a,r*.791,.087),atTime(a,r*.938,.087),i%3?.034:.061,rust);
  }
  for(let [a,l] of [[-.961,.448],[.739,.558]])beam(atTime(a,-.091,.096),atTime(a,l,.096),.054,black);
  sphere(x,y,z+.106,.091,.091,.058,brass,7,4);
 }
 function bell(y){
  const rows=[[.048,.621],[.091,.677],[.172,.657],[.344,.481],[.746,.389],[.856,.246],[.904,.138]];
  const gold=0xa97a3e;
  for(let j=1;j<rows.length;j++){
   const [a,r]=rows[j-1],[b,s]=rows[j];
   cyl(0,y+(a+b)*.5,0,r,b-a,j===1||j===4?0x7e5531:gold,14,s,false);
  }
  cyl(0,y+.171,0,.613,.049,0x402919,14);
  sphere(0,y+.023,0,.109,.113,.114,0x6f5431,7,4);
  box(0,y+1.066,0,.142,.434,.163,iron);
 }
 function tower(){
  const F=9.991,R=2.162;
  box(-1.294,.114,-.511,11.831,.224,8.227,local);
  at(-1.247,0,3.053,0,()=>{
   e.gate(0,0,1.413,1.357,1.569,.831,10.583,3.109,false,fort);
   arch(0,1.562,.815,1.528,.894,.213,.16,pale,false,false,11);
   for(let t of [-1,1]){
    box(t*3.205,1.492,0,4.179,.236,1.393,redBrick);
    box(t*3.205,1.149,0,4.179,.144,1.393,darkBrick);
    panes(t*3.234,2.084,.703,3,1.166,.221,.518,weathered,false,false);
   }
   roof(0,3.128,0,10.714,1.719,.871,.452,russet);
  });
  for(let t of [-1,1]){
   const x=-1.468+t*5.188;
   at(x,0,-.628,t*pi/2,()=>{
    stonePlinth(8.174,1.789,1.294,.261);
    box(0,2.328,0,8.174,2.341,1.789,fort);
    belt(0,0,8.174,1.789,[1.592,1.932],redBrick,.153);
    panes(0,2.33,.912,5,1.469,.226,.641,granit,false,false);
    roof(0,3.498,0,8.603,2.213,1.137,.476,russet);
   });
  }
  box(-1.389,1.963,-4.111,10.961,3.928,2.003,fort);
  roof(-1.389,3.957,-4.111,11.228,2.429,1.124,.419,russet);
  at(-1.389,0,-5.114,pi,()=>panes(0,2.193,.028,6,1.712,.336,.721,baseStone,true,false));
  flue(-4.827,4.477,-4.024,.483,1.101);
  flue(-6.578,3.921,.186,.441,.894);
  roomInYard();
  function roomInYard(){
   box(-2.883,2.294,-1.692,4.991,4.356,2.723,fort);
   roof(-2.883,4.483,-1.692,5.327,3.062,1.33,.416,russet);
   panes(-2.883,2.69,-.311,3,1.419,.374,.779,baseStone,true);
   door(-2.883,.231,-.311,1.063,1.881,false,true);
  }
  at(4.661,0,1.357,0,()=>{
   cyl(0,.691,0,R+.319,1.382,local,20,R+.074);
   cyl(0,(F+1.181)*.5,0,R,F-1.181,darkBrick,20);
   // Katlar ayrı tuğla sıraları kullanır. Tek bir döşemenin doku
   // yoğunluğu, yüksek silindirin tamamına gerilmez.
   for(let i=0;i<20;i++)at(0,0,0,tau*(i+.5)/20,()=>{
    const r=R*cos(pi/20),w=R*2*sin(pi/20);
    for(let j=0;j<4;j++){
     const a=1.33+j*2.151;
     panel([-w/2,a,r+.017],[w/2,a,r+.017],[w/2,a+2.152,r+.017],[-w/2,a+2.152,r+.017],j===2?darkBrick:redBrick);
    }
    if(i%3===0)archWindow(0,3.923,r+.033,.158,.759,darkBrick);
    if(i%4===2)archWindow(0,6.513,r+.033,.143,.807,fort);
    beam([0,F-.723,r],[0,F-.129,r+.457],.134,oak);
   });
   for(let y of [1.369,3.272,7.952,F-.222])cyl(0,y,0,R+.061,.134,y===3.272?redBrick:pale,20);
   at(0,0,0,.298,()=>clock(0,8.911,R+.093,.739));
   cyl(0,F,0,2.632,.211,weathered,12);
   for(let j=0;j<12;j++)at(0,F,0,j*pi/6,()=>{
    at(0,0,2.437,0,()=>railing(1.307,2.172,1,j===0||j===1||j===6));
   });
   box(0,F+2.027,.971,4.533,.248,.216,timber);
   box(.398,F+1.892,.971,.187,.474,.186,iron);
   at(.398,0,.971,0,()=>bell(F+.627));
   // İki eğimli, döşeme tahtaları koyu renkli ahşap külah.
   for(let i=0;i<12;i++){
    const point=(j,y,r)=>[r*sin(j*pi/6+pi/12),F+y,r*cos(j*pi/6+pi/12)];
    const a=point(i,2.196,2.917),b=point(i+1,2.196,2.917),c=point(i+1,3.294,1.658),d=point(i,3.294,1.658);
    panel(a,b,c,d,weathered);
    const top=[0,F+5.571,0];
    face(d,c,top,null,weathered,[[.109,.015],[.831,.015],[.47,.974]]);
    for(let [v,w] of [[a,d],[d,top],[a,b]])beam(v,w,.086,timber);
   }
   cyl(0,F+5.691,0,.056,.657,iron,7);
   sphere(0,F+5.841,0,.142,.142,.142,brass,9,4);
  });
 }
 function manor(){
  const w=9.986,d=7.072,Y=1.319,H=6.813;
  marsh(11.918,11.972,13,3.271);
  at(0,0,-1.069,0,()=>{
   stonePlinth(w,d,Y,.568);
   box(0,(Y+H)*.5,0,w,H-Y,d,redBrick);
   quoin(0,0,w,d,Y,H-Y);
   belt(0,0,w,d,[1.556,4.164,4.26],fort,.082);
   roof(0,H+.073,0,w+.876,d+.927,3.476,.211,russet);
   both(0,0,w,d,(L,t,side)=>{
    const n=side?2:3;
    for(let j=0;j<n;j++){
     const x=(j-(n-1)*.5)*L/(n+1);
     if(side||t<0||j!==1)slit(x,2.279,.016,.693,1.166);
     slit(x,4.969,.016,.719,1.213);
    }
    box(0,H-.044,.054,L,.119,.198,oak);
    for(let j=0,n=ceil(L/.68);j<n;j++){
     const x=((j+.5)/n-.5)*L;
     beam([x,H-.514,.013],[x,H-.023,.417],.109,weathered);
    }
    patches(0,1.639,.011,L,4.966,56,[darkBrick,redBrick,brick]);
   });
   // Kabartmalı taş kapı çerçevesi ve küçük üçgen alınlık.
   at(0,Y,d*.5+.046,0,()=>{
    archWindow(0,.047,.064,1.638,2.239,fort,true);
    door(0,.058,.122,1.482,1.534,true,true);
    arch(0,1.423,.227,1.631,.826,.222,.215,pale,false,false,13);
    box(0,2.596,.168,2.612,.182,.371,pale);
    for(let t of [-1,1]){
     box(t*1.058,1.263,.201,.288,2.552,.389,fort);
     for(let y of [.146,2.229,2.422])box(t*1.058,y,.201,.423,.161,.501,pale);
     beam([t*1.372,2.644,.196],[0,3.092,.196],.156,pale,.298);
    }
    face([-1.264,2.659,.166],[1.264,2.659,.166],[0,3.086,.166],null,fort);
    s.rose(0,2.891,.353,.194,8);
    steps(0,-Y,.21,2.524,Y+.041,7,.369,fort);
    for(let t of [-1,1])for(let j=0;j<7;j++){
     const a=Y*(7-j)/7+.336;
     box(t*1.296,a/2-Y,.407+j*.369,.252,a,.372,local);
     box(t*1.296,a-Y,.407+j*.369,.293,.091,.39,pale);
    }
   });
   flue(2.161,8.674,.926,.767,2.649);
  });
 }
 function deck(z0,z1,y,w,bays){
  const S=(z1-z0)/bays,n=ceil((z1-z0)/.319);
  const r=w*.458;
  for(let i=0;i<n;i++){
   const s=(z1-z0)/n,Z=z0+(i+.5)*s;
   box(0,y-.051,Z,w+.084*rnd(),.144,s-.006,pick([boards,boards,weathered,oak]),(rnd()-.5)*.009);
   if(i%2===0)for(let t of [-1,1])cyl(t*r,y+.031,Z,.034,.029,iron,5);
  }
  for(let a of [-1,0,1])box(a*w*.416,y-.207,(z0+z1)*.5,.187,.232,z1-z0,timber);
  for(let i=0;i<=bays;i++){
   const z=z0+S*i;
   box(0,y-.401,z,w+.451,.171,.232,weathered);
   for(let t of [-1,1]){
    const x=t*r;
    cyl(x,(y-.383)/2,z,.153,y-.383,timber,7,.13);
    box(x,y+.361,z,.143,1.297,.164,weathered);
    box(x,y+.954,z,.166,.176,.181,boards);
    beam([x,.391,z],[-x,y-.487,z],.107,oak);
    if(i===bays)continue;
    beam([x,.387,z],[x,y-.407,z+S],.141,boards);
    if(i%2===0)beam([x,.387,z+S],[x,y-.417,z],.127,weathered);
    box(x,y+.871,z+S*.5,.133,.121,S+.078,boards);
    box(x,y+.477,z+S*.5,.076,.091,S+.069,oak);
   }
  }
 }
 function bridge(){
  marsh(7.957,19.976,48,2.031);
  deck(-9.787,9.787,2.192,3.181,11);
 }
 function gate(){
  marsh(15.937,12.978,26,3.431);
  const w=5.281,D=4.241,z=-2.596,F=z+D*.5,E=1.32,H=7.14;
  box(0,E*.5,z,w+.153,E,D+.251,local);
  at(0,E,z,0,()=>{
   e.gate(0,0,2.243,D,1.928,1.134,w,H-E,false,redBrick);
   for(let t of [-1,1])at(0,0,D*.5*t,t>0?0:pi,()=>{
    arch(0,1.919,.144,2.309,1.196,.324,.197,pale,false,false,13);
    for(let j of [-1,1]){
     for(let i=0;i<5;i++)box(j*1.319,.188+.387*i,.116,.37,.372,.262,i%2?fort:pale);
     archWindow(j*1.093,3.971,.027,.194,1.023,darkBrick);
    }
    slit(0,3.302,.034,.197,.775);
    patches(0,3.33,.017,w,2.137,29,[brick,darkBrick,redBrick]);
   });
   quoin(0,0,w,D,0,3.746);
  });
  const W=w+.443,L=D+.511;
  box(0,H-.173,z,W+.212,.282,L+.138,weathered);
  both(0,z,W,L,(span,t,side)=>{
   at(0,H-.031,0,0,()=>railing(span,1.739,side?4:5));
   for(let i=0,n=ceil(span/.695);i<n;i++){
    const x=((i+.5)/n-.5)*span;
    beam([x,H-.871,-.29],[x,H-.268,.061],.146,timber);
   }
  });
  roof(0,H+1.721,z,W+.582,L+.554,2.94,0,russet);
  cyl(0,H+4.867,z,.058,.583,iron,8);
  sphere(0,H+5.018,z,.123,.126,.132,brass,7,4);
  for(let t of [-1,1])at(5.089*t,0,z-.923,0,()=>{
   stonePlinth(4.856,2.612,1.433,.449);
   box(0,2.887,0,4.856,3.026,2.612,fort);
   for(let y of [1.772,1.973])box(0,y,0,4.899,.182,2.644,redBrick);
   roof(0,4.403,0,5.171,3.067,1.072,.478,russet);
   for(let a of [-1,1])at(0,0,1.325*a,a>0?0:pi,()=>panes(0,2.56,.024,3,1.176,.243,.693,baseStone,false,false));
  });
  deck(F-.016,6.178,E,2.687,4);
  box(0,E*.5,-5.584,3.871,E,1.737,granit);
  for(let j=-1;j<=1;j++)box(j*1.218,E-.031,-5.584,1.196,.147,1.729,fort);
 }
 // Su kıyısındaki toprak dolgunun her kenarı iki ayrı eğime sahiptir.
 function embankment(points,H,skirt,top=earth){
  const n=points.length;
  for(let i=0;i<n;i++){
   const q=(j,y,f)=>[points[j%n][0]*(1+skirt*f),y,points[j%n][1]*(1+skirt*f)];
   const profile=[[0,1],[.412*H,.739],[.818*H,.251],[.944*H,.094],[H,0]];
   for(let j=0;j<4;j++){
    const a=profile[j],b=profile[j+1];
    panel(q(i,...a),q(i+1,...a),q(i+1,...b),q(i,...b),j===3?sod:earth,.826+j*.055);
   }
   face(q(i,H,0),q(i+1,H,0),[0,H,0],null,top,[[.037,.022],[.946,.025],[.529,.892]]);
   // Eğim boyunca ince çim sırası. Bütün üst çevrede saçak oluşturmasın.
   for(let j=0;j<5;j++){
    const a=q(i,H*.909,.159),b=q(i+1,H*.909,.159);
    const v=(j+.167+rnd()*.636)*.2;
    grasses(a[0]+(b[0]-a[0])*v,H*.91,a[2]+(b[2]-a[2])*v,.143+rnd()*.187,4);
   }
  }
 }
 function palisade(){
  const H=4.127;
  const outline=[[-4.829,-.127],[-.339,4.016],[4.961,.157],[4.363,-3.011],[2.146,-2.431],[.152,-1.879],[-2.744,-2.93],[-4.554,-3.39]];
  marsh(14.929,12.978,38,5.849);
  embankment(outline,H,.347);
  for(let j=0;j<outline.length;j++)edge(outline[j],outline[(j+1)%outline.length],L=>{
   for(let i=0,n=ceil(L/.227);i<n;i++){
    const x=((i+.5)/n-.5)*L;
    if(i%2===0)grasses(x,H-.091,-.187,.193+.236*rnd(),6);
    if(j>=3&&j<=6)continue;
    const h=1.096+.227*rnd(),z=-.077+.068*rnd();
    const color=pick([oak,timber,weathered,boards]);
    rod([x,H-.203,z],[x,H+h,z+.048],.144,color,7,.122,false);
    cyl(x,H+h+.129,z+.048,.122,.262,0xb9824c,7,.001,false);
   }
   if(j<3||j===7)for(let h of [.172,.849])box(0,H+h,-.216,L,.136,.141,weathered);
  });
  // Karşı eğimli kazıklar ve yatay kütükler, iki yüzde de dolguya dayanır.
  const toe=outline.map(([x,z])=>[x*1.362,z*1.362]);
  for(let j of [0,1,2,7])edge(toe[j],toe[(j+1)%toe.length],L=>{
   for(let i=0;i<8;i++){
    const y=.388+i*.274,z=-i*.061+.023;
    rod([-L*.5-.113,y,z],[L*.5+.107,y,z],.171,pick([boards,weathered,timber]),8,.165);
   }
   const n=ceil(L/1.706);
   for(let i=0;i<=n;i++){
    const x=L*(i/n-.5);
    rod([x,.144,.338],[x,2.639,-.254],.137,weathered,7);
    for(let y of [.795,2.11])box(x,y,.337-y*.228,.249,.089,.257,0x694325);
    grasses(x,.209,.441,.382,14);
   }
  });
  for(let i=0;i<39;i++){
   const x=rnd()*5.897-2.928,z=rnd()*2.282-1.831;
   boulder(x,z,H-.043,.493,.434,.101+rnd()*.139,pick([earth,sod,0x987449]),.152,5);
  }
 }
 function basket(x,y,z,r,H){
  at(x,y,z,rnd()*.369,()=>{
   const n=20,rowH=H/13;
   cyl(0,H*.491,0,r*.907,H*.982,rust,10,r*.989);
   // Dikey çıtaların önce önünden, sonra arkasından geçen söğüt dalları.
   for(let j=0;j<10;j++){
    const a=tau*j/10;
    rod([sin(a)*r*.941,0,cos(a)*r*.941],[sin(a)*r*1.036,H+.097,cos(a)*r*1.036],.044,0x70492a,6);
   }
   for(let j=0;j<13;j++){
    const q=(i,b)=>{
     const a=tau*i/n,h=rowH*(j+b)+.023*sin(3*a+j*.619);
     const R=(.948+.008*j)*r+.061*cos(a*5+j*pi);
     return [R*sin(a),h,R*cos(a)];
    };
    for(let i=0;i<n;i++)face(q(i,.067),q(i+1,.067),q(i+1,.889),q(i,.889),pick([0xa57848,0x976334,0xb9854b,0xaf7643]));
   }
   sphere(0,H-.027,0,r,.273,r,earth,9,4);
   for(let j=0;j<5;j++){
    const a=tau*j/5;
    boulder(sin(a)*r*.5,cos(a)*r*.5,H-.076,.551,.523,.283+rnd()*.116,earth,.087,5);
   }
  });
 }
 function historicalGun(x,y,z){
  const bronze=0x9d7740,gold=0xc09a5d,patina=0x806435;
  at(x,y,z,0,()=>{
   const center=a=>[0,1.424+.062*a,a];
   rod(center(-1.212),center(2.149),.471,bronze,16,.342,false);
   rod(center(2.149),center(2.813),.342,patina,16,.388,false);
   sphere(0,1.342,-1.211,.462,.472,.321,patina,12,5);
   sphere(0,1.341,-1.582,.147,.147,.163,gold,8,4);
   for(let [a,r] of [[-1.186,.512],[-.924,.499],[.251,.464],[.514,.449],[1.236,.413],[2.473,.419],[2.771,.447]]){
    rod(center(a-.047),center(a+.048),r,gold,14,r,false);
   }
   // Boyalı ağız karanlığı ve döküm kuşakları yalnız dış siluete aittir.
   rod(center(2.806),center(2.844),.443,bronze,16);
   rod(center(2.843),center(2.852),.331,black,16);
   ring(0,1.594,2.858,.309,.031,gold,14,4,'xy');
   for(let t of [-1,1]){
    const a=.586*t;
    beam([a,.426,-2.107],[a,1.303,.668],.284,oak,.483);
    box(a,.807,-.321,.287,.456,1.923,boards);
    for(let z of [-.822,-.471,.527])box(a,.969,z,.344,.566,.103,iron);
    const X=.952*t,Y=.721,Z=.204;
    ring(X,Y,Z,.654,.092,boards,14,5,'yz');
    ring(X,Y,Z,.736,.044,iron,14,4,'yz');
    for(let j=0;j<9;j++){
     const d=j*tau/9;
     beam([X,Y,Z],[X,Y+.628*sin(d),Z+.628*cos(d)],.081,boards);
    }
    rod([X-.166,Y,Z],[X+.166,Y,Z],.163,weathered,9);
    rod([X-.191,Y,Z],[X+.191,Y,Z],.083,iron,7);
    box(a,.251,-1.845,.363,.499,.596,weathered);
   }
   rod([-1.079,.731,.189],[1.079,.731,.189],.124,timber,7);
   box(0,.478,-1.858,1.434,.261,.559,boards);
   box(0,1.186,.074,1.483,.189,.316,oak);
  });
 }
 function battery(){
  const ground=[[-4.578,3.912],[4.551,3.961],[4.847,.129],[4.382,-3.877],[-4.581,-3.918],[-4.826,-.191]];
  const H=1.412;
  embankment(ground,H,.196);
  for(let t of [-1,1]){
   for(let i=0;i<12;i++)box(t*2.114,H+.134,-2.493+.429*i,3.319,.273,.411,pick([weathered,boards,weathered]));
   historicalGun(t*2.114,H+.268,-.663);
   for(let j=0;j<14;j++)grasses(4.395*t,H-.071,.476*j-3.164,.307,6);
  }
  at(0,H,-3.177,0,()=>embankment([[-3.794,.557],[3.811,.553],[3.948,-.521],[-3.953,-.537]],1.122,.137,sod));
  for(let j=-2;j<=2;j++)basket(j*1.704,H,3.142,.813,1.036+rnd()*.171);
  for(let j=0;j<34;j++){
   const x=-4.341+j*.261;
   boulder(x,4.149,.998,.548,.374,.194+.226*rnd(),pick([sod,earth,0x9f7954]),.19,5);
   grasses(x,1.046,4.148,.346,5);
  }
  for(let j=0;j<23;j++)grasses(rnd()*8.058-4.029,H+1.056,-3.849+rnd()*.933,.409,7);
 }
 return {'sziget-tower':tower,'sziget-manor':manor,'sziget-gate':gate,'sziget-bridge':bridge,'sziget-palisade':palisade,'sziget-battery':battery};
}
