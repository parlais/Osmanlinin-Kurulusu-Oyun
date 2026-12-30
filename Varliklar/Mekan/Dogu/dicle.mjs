import {oak,timber,boards,linen} from '../geometri.mjs';
import {pi,sin,cos,sides,row,honey,baked,pale,russet,shade} from '../Irak/bezeme.mjs';
import {sand,warm,glaze} from './ortak.mjs';

// G01 / 1. Salonun iki uzun kenarında odalar, sekiz enine kemer arasında
// yükseltilmiş ışıklıklar. 45 m uzunluğundaki hanın ana kütlesi 16,5 sahne birimidir.
export function khan(k,p,a){
 const {box,at,panel}=k;
 const w=11.55,d=16.5,h=3.786;
 box(0,h/2,0,w,h,d,sand);
 box(0,.128,0,w+.103,.256,d+.103,warm);
 box(0,1.907,0,w+.075,.097,d+.075,pale);
 box(0,h,0,w+.137,.155,d+.137,warm);
 box(0,h+.091,0,w+.211,.088,d+.211,pale);
 a.sidesOf(0,0,0,w,d,(i,len)=>{
  const n=i%2?12:9;
  box(0,h+.251,-.097,len,.273,.251,honey);
  box(0,h+.39,-.098,len+.031,.081,.319,pale);
  row(n,len-.061,(x,j)=>{
   if(!i&&Math.abs(x)<1.976)return;
   box(x,.287,.034,.691,.081,.085,baked);
   for(const y of [.467,2.247])a.blind(x,y,.021,.504,1.075,true);
   if(j>0)box(x-(len-.061)/n/2,1.946,.033,.106,3.548,.095,honey);
  });
  a.fret(0,3.553,.021,len-.115,.237,n*2);
 });
 a.iwan(0,0,d/2+.481,3.769,4.773,.466);
 a.band(0,4.526,d/2+.562,3.484,.353,13);
 for(const s of sides){
  a.star(1.341*s,3.752,d/2+.584,.244,glaze);
  a.band(s*1.516,2.384,d/2+.559,.427,.354,1);
 }
 // Yukarıda kesintisiz bir örtü. Kemerlerin alınları ve yan ışıklıklar
 // ayrı örülür. Uçlarda zikzak yerine kapalı yarım alınlıklar bulunur.
 const hall=10.817,span=3.96;
 const profile=(i,z,off=0)=>{
  const v=pi*i/12;
  return [-(span*.5+off)*cos(v),4.629+(.957+off)*sin(v)*(1-.29*Math.abs(cos(v))),z]
 };
 for(const s of sides){
  box(s*1.866,4.224,0,.222,.698,hall,honey);
  row(9,hall,z=>{
   at(s*1.998,3.957,z,s*pi/2,()=>{
    a.blind(0,0,0,.477,.539,true);
    box(0,.627,.011,1.196,.091,.113,pale);
   });
  });
  at(0,0,s*hall*.5,s===1?0:pi,()=>{
   box(0,4.216,-.177,span,.81,.354,honey);
   for(let i=0;i<12;i++){
    const l=profile(i,0),r=profile(i+1,0);
    k.face([0,4.43,0],r,l,null,honey);
   }
   a.blind(0,4.129,.011,.692,1.177,true);
   for(const u of sides)a.blind(u*.998,4.132,.013,.41,.828,true);
  });
 }
 for(let i=0;i<12;i++){
  panel(profile(i,hall/2),profile(i+1,hall/2),profile(i+1,-hall/2),profile(i,-hall/2),sand);
 }
 row(8,hall-.061,z=>{
  p.arch(0,4.619,z,span,.957,.198,.73,baked,false,true);
  p.arch(0,4.632,z,span+.314,1.105,.071,.652,pale,false,true)
 });
}

// G01 / 2. Sühreverdî'nin dörtgen türbe odası, on bir sıra mukarnas örtü.
export function shrine(k,p,a){
 const {box}=k;
 box(0,3.488,0,4,6.976,4,honey);
 box(0,.15,0,4.129,.3,4.129,baked);
 a.sidesOf(0,0,0,4,4,(i,w)=>{
  for(const s of sides){
   box(s*1.817,3.431,.027,.232,6.832,.118,pale);
   box(s*1.678,3.428,.047,.066,6.759,.144,baked);
  }
  if(!i){
   a.opening(0,.113,.036,1.38,2.563,{pointed:true,door:true,frame:pale,th:.151});
   box(0,.069,.159,1.858,.137,.317,pale);
  }else{
   a.blind(0,.672,.015,1.448,2.184);
   a.opening(0,.842,.052,.817,1.72,{grill:true,pointed:true,frame:pale});
  }
  a.fret(0,3.28,.027,3.254,.381,6);
  a.blind(0,3.878,.035,1.628,2.292);
  a.opening(0,4.007,.082,.645,1.637,{pointed:true,frame:pale,grill:true});
  for(const s of sides)a.star(s*1.167,5.831,.055,.234);
  a.fret(0,6.556,.022,3.322,.373,7)
 });
 a.polygon(0,6.953,0,2.225,.339,8,baked,2.117);
 a.polygon(0,7.281,0,2.151,.227,8,pale);
 const counts=[16,16,16,16,16,14,14,12,12,10,8];
 for(const [j,n] of counts.entries()){
  const r=2.147-.16*j,y=7.5+.923*j;
  a.polygon(0,y,0,r-.167,.951,n,russet,r-.313);
  a.around(0,y,0,r,n,(i,w)=>{
   a.cell(w*1.01,1.125,.39,true);
   if((j+i)%4===1)a.sheet(0,.221,-.234,w*.147,.214,shade);
  },j%2*pi/n);
 }
 a.polygon(0,17.659,0,.418,.138,12,baked);
 a.cap(0,17.793,0,.413,.542);
}

// G01 / 3. İki ayrı söve grubu ve birbiriyle dik kesişen girişler.
// Arşivdeki çift ejder motifi kabartma olarak işlenir.
export function talisman(k,p,a){
 const {at,box,panel,beam,rod,sphere}=k;
 const n=24,r=4.147,top=4.462;
 a.around(0,0,0,r,n,(i,w)=>{
  if(i<2||i===23||i>4&&i<8)return;
  const q=(s,y,t)=>[s*w*.5*(1-t*.29),y,-1.18*t];
  panel(q(-1,0,0),q(1,0,0),q(1,top,0),q(-1,top,0),honey);
  panel(q(1,0,1),q(-1,0,1),q(-1,top,1),q(1,top,1),russet);
  for(const s of sides)panel(q(s,0,1),q(s,0,0),q(s,top,0),q(s,top,1),baked);
  box(0,.183,-.091,w+.016,.366,.29,baked);
  a.slit(0,3.856,.018,.781,baked);
  a.fret(0,.663,.015,w,.34,2);
 });
 for(const turn of [0,pi/2])at(0,0,0,turn,()=>{
  a.passage(0,0,3.424,3.268,4.499,1.522,2.16,3.172,1.305,honey,pale);
  for(const s of sides){
   const path=[[.207,3.563],[.43,3.736],[.716,3.636],[1.058,3.208],[1.39,3.109],[1.473,3.377],[1.272,3.562],[1.079,3.349],[.924,2.998],[.727,2.908]];
   for(let i=1;i<path.length;i++){
    const q=([x,y])=>[x*s,y,4.273+.059*sin(i*pi/2)];
    rod(q(path[i-1]),q(path[i]),.076,baked,6,.069);
    sphere(...q(path[i]),.078,.078,.078,baked,6,3);
   }
   sphere(.277*s,3.579,4.29,.152,.124,.123,pale,8,4);
   sphere(.3*s,3.602,4.399,.032,.032,.032,shade,5,3);
   box(s*1.565,2.035,4.214,.177,4.07,.158,pale);
  }
  a.star(0,3.951,4.232,.193);
  a.fret(0,4.198,4.25,3.19,.275,7)
 });
 a.polygon(0,4.44,0,r,.738,24,honey);
 a.polygon(0,4.457,0,r+.076,.139,24,pale);
 a.polygon(0,5.045,0,r+.068,.119,24,baked);
 a.polygon(0,5.365,0,r-.152,1.211,24,sand);
 a.around(0,4.663,0,r,n,(i,w)=>{
  a.band(0,.15,.024,w+.009,.389,2);
  for(const s of sides){
   beam([s*w*.261,.39,0],[s*w*.288,1.048,.579],.161,baked);
   box(s*w*.288,1.026,.219,.218,.169,.806,pale)
  }
 });
 a.polygon(0,5.741,0,r+.551,.193,24,baked);
 a.polygon(0,5.931,0,r+.603,.074,24,pale);
 a.polygon(0,5.997,0,r-.201,1.479,24,honey);
 a.around(0,6.012,0,r-.201,n,(i,w)=>a.blind(0,.012,0,w*.551,1.048,true));
 a.around(0,6.012,0,r+.591,n,(i,w)=>{
  box(0,.179,-.113,w+.064,.358,.247,honey);
  a.diamond(0,.183,.022,w*.373,.266,glaze)
 });
 a.polygon(0,7.219,0,r-.107,.184,24,pale);
 a.terrace(0,7.487,0,r-.275,12);
 a.around(0,7.421,0,r-.179,n,(i,w)=>a.crenels(0,0,-.088,w,1,honey,pale,.814))
}

// G01 / 4. Planları bilinmeyen iki Rusâfe kapısına ortak yorum.
export function rusafa(k,p,a){
 const {box,at}=k;
 a.passage(0,0,-.664,5.371,5.938,4.36,2.716,4.026,1.764,honey,pale);
 a.iwan(0,0,1.839,4.257,4.716,.316,{through:true});
 a.gallery(0,4.766,1.459,4.105,1.835,5);
 a.crenels(0,5.938,-2.649,5.338,6,honey,pale);
 for(const s of sides){
  const x=s*4.476;
  a.polygon(x,0,0,2.872,1.904,20,baked,2.618);
  a.polygon(x,.306,0,2.911,.157,20,pale,2.89);
  a.polygon(x,1.902,0,2.618,4.753,20,honey);
  a.polygon(x,2.237,0,2.694,.16,20,pale);
  a.polygon(x,5.619,0,2.674,.152,20,baked);
  a.polygon(x,6.491,0,2.697,.278,20,pale,2.85);
  a.around(x,0,0,2.618,20,(i,w)=>{
   if(!(i%2))a.slit(0,4.716,.01,1.182,baked);
   a.fret(0,6.085,.013,w,.525,1);
  });
  a.terrace(x,6.778,0,2.709,10);
  a.around(x,6.762,0,2.824,16,(i,w)=>a.crenels(0,0,-.151,w+.03,1,honey,pale,.944));
 }
 at(0,0,-2.849,pi,()=>{
  a.fret(0,4.734,.017,3.97,.409,8);
  for(const x of [-1,0,1])a.blind(x,5.064,.018,.314,.588,true);
 })
}

// G01 / 5. +Z Dicle’ye açılır. Tekne, iskelenin suya basan yarısına bağlanır.
export function quay(k,p,a){
 const {box,at,rod,cyl,beam,face,panel,ring}=k,reed=0xdcb778,cord=0xb88445;
 for(const x of [-3.88,-1.177,1.529]){
  box(x,.576,0,.205,.273,14.066,timber);
  row(7,14.106,(z,i)=>{
   const h=x===-1.177?.733:1.41+.28*k.rnd();
   cyl(x,h*.5,z,.182,h,oak,9,.144);
   if(h>1){
    cyl(x,h+.014,z,.134,.018,boards,9);
    ring(x,1.311,z,.163,.03,cord,9);
    ring(x,1.385,z,.159,.027,cord,9);
   }
   if(i<6&&x!==-1.177)beam([x,.148,z],[x,.603,z+2.016],.115,oak)
  })
 }
 row(37,14.172,(z,i)=>box(-1.185,.773,z,4.857+k.rnd()*.223,.142,.372,i%4?boards:oak));
 for(const z of [-5.042,-2.232,.547]){
  for(const x of [-3.338,.879]){
   cyl(x,1.943,z,.11,2.336,oak,8,.078);
   beam([x,2.342,z],[x+(x<0?.649:-.649),3.022,z],.116,oak)
  }
  box(-1.229,3.007,z,4.757,.123,.172,timber)
 }
 for(const x of [-3.32,-1.212,.865])box(x,x===-1.212?3.682:3.081,-2.26,.147,.127,6.411,oak);
 for(const s of sides){
  const mid=-1.212,end=mid+s*2.417;
  panel([mid,3.749,-5.465],[end,3.066,-5.465],[end,3.066,.955],[mid,3.749,.955],linen);
  row(32,6.493,(z,i)=>{
   const e=z-2.26;
   rod([mid,3.778,e],[end+s*(.052+k.rnd()*.159),3.045,e],.044,i%4?reed:cord,5)
  });
  for(const z of [-5.042,-2.232,.547])beam([mid,3.687,z],[end,2.994,z],.143,oak);
 }
 for(const [x,z] of [[-2.734,-4.664],[-1.592,-4.651],[-2.833,-3.617],[.279,-1.177],[-2.602,1.422]])p.crate(x,.844,z);
 p.crate(-2.618,1.729,-4.455,.814);
 for(const [x,z] of [[-.155,-3.514],[.409,-3.134],[-2.771,-1.472],[-2.256,-.96],[-2.647,.032],[-2.821,4.734]])p.sack(x,.844,z,.936);
 p.pot(-1.73,.844,1.479,1.15);
 p.pot(-1.667,.844,2.281,1.38,0xb35d37);
 p.barrel(.434,.844,3.795);
 p.barrel(-2.644,.844,3.107,.825);
 // Sicimle bağlanmış ticari yük ve iskelede istiflenmiş palamar.
 function bale(x,y,z,s){
  at(x,y,z,0,()=>{
   box(0,.324,0,.972,.648,.801,linen);
   for(const t of sides){
    box(.297*t,.325,0,.049,.664,.82,cord);
    box(0,.325,.214*t,.987,.678,.044,cord)
   }
  },s)
 }
 bale(.162,.844,5.419,1.237);
 bale(.048,.844,6.557,1.061);
 bale(.195,1.681,5.464,.97);
 for(let i=0;i<4;i++)ring(-1.983,.911,5.943,.263+i*.078,.043,cord,16,6);
 // Sekiz aralıkta daralan bordalar, oturaklar ve kamış tente.
 at(3.171,.022,4.057,0,()=>{
  const stations=[-1,-.878,-.65,-.354,0,.354,.65,.878,1];
  const point=(t,s,l)=>[s*(.083+.924*(1-Math.abs(t)**2.55))*(.537+l*.463),.379*t**4+.651*l,t*2.916];
  for(let j=1;j<stations.length;j++){
   const u=stations[j-1],v=stations[j];
   panel(point(u,-1,0),point(v,-1,0),point(v,1,0),point(u,1,0),timber);
   for(const s of sides){
    for(let y=0;y<3;y++)panel(point(u,s,y/3),point(v,s,y/3),point(v,s,(y+1)/3),point(u,s,(y+1)/3),y%2?boards:oak);
    beam(point(u,s,1),point(v,s,1),.097,boards);
   }
  }
  for(const s of sides){
   face(point(s,-1,0),point(s,1,0),point(s,1,1),point(s,-1,1),timber);
   beam([0,.323,s*2.92],[0,1.247,s*2.989],.133,oak)
  }
  for(const z of [-1.585,-.461,.568,1.624])box(0,.493,z,1.701,.083,.264,boards);
  bale(0,.535,1.651,.777);
  const v=(j,z)=>[.907*cos(j*pi/10),.658+.826*sin(j*pi/10),z];
  for(let i=0;i<10;i++){
   panel(v(i,-1.401),v(i,1.004),v(i+1,1.004),v(i+1,-1.401),linen);
   for(const z of [-1.401,-.197,1.004])rod(v(i,z),v(i+1,z),.033,cord,6);
  }
 });
 for(const [z,b] of [[2.017,1.221],[6.047,6.947]])rod([1.529,1.343,z],[3.173,1.039,b],.037,cord,5)
}

// G01 / 6. Minyatürde nehre dayanan iç kale. Ortadaki açık alan ve kapı
// dışında tam plan bilinmediğinden kuleler ve hizmet yapıları temsilîdir.
export function fort(k,p,a){
 const {at,box}=k;
 box(0,.068,0,14.358,.136,15.188,sand);
 a.sidesOf(0,0,0,13.252,14.118,(i,w)=>{
  if(i)box(0,1.956,0,w,3.912,1.08,sand);
  else{
   a.passage(0,0,0,w,3.912,1.08,2.198,2.957,1.275,honey,pale);
   a.iwan(0,.128,1.264,3.643,3.679,.728,{through:true});
   row(5,3.567,x=>k.beam([x,3.467,.897],[x,4.011,1.585],.17,baked));
   box(0,4.124,.668,3.923,.276,2.161,pale);
   box(0,4.637,.621,3.757,.751,2.082,sand);
   for(const x of [-1.273,0,1.273])a.slit(x,4.643,1.683,.439,baked);
   a.sidesOf(0,5.008,.621,3.757,2.082,(j,len)=>a.crenels(0,0,-.111,len,j%2?2:4,honey,pale,.783))
  }
  if(i)a.crenels(0,3.901,.314,w,Math.round(w/1.111),honey,pale,.925);
  else for(const s of sides)a.crenels(s*4.326,3.901,.314,4.838,4,honey,pale,.925);
  a.fret(0,3.592,.559,w,.279,18);
  row(9,w-.311,x=>{
   if(Math.abs(x)>2.42||i)a.slit(x,2.806,.561,.788,baked);
  })
 });
 for(const s of sides)for(const t of sides)at(6.653*s,0,7.088*t,0,()=>{
  const h=t===1?6.36:5.749;
  box(0,h/2,0,3.164,h,3.164,honey);
  box(0,.239,0,3.335,.478,3.335,baked);
  box(0,h-.126,0,3.439,.251,3.439,pale);
  a.sidesOf(0,0,0,3.164,3.164,(i,w)=>{
   a.crenels(0,h,-.049,w,3,honey,pale,.967);
   a.fret(0,h-.617,.015,w,.364,4);
   for(const u of sides)a.slit(.663*u,h-1.762,.012,.914,baked)
  });
 });
 for(const s of sides)at(s*4.764,.136,0,-s*pi/2,()=>{
  box(0,1.028,-.514,9.811,2.056,1.687,honey);
  row(5,9.72,x=>a.blind(x,.132,.337,.723,1.644,true));
  row(6,11.417,x=>box(x,1.049,1.638,.187,2.098,.191,oak));
  box(0,2.093,.129,9.853,.214,3.33,warm);
  box(0,2.173,.165,10.027,.116,3.505,pale)
 });
 box(0,1.719,-5.114,7.592,3.166,2.674,honey);
 box(0,3.347,-5.102,7.843,.169,2.943,pale);
 a.iwan(0,.136,-3.17,2.876,3.627,.614,{n:2});
 for(const s of sides)for(const x of [1.987,3.065])a.blind(x*s,.871,-3.76,.584,1.378,true);
}
