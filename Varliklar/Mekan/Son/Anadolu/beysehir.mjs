// S05. Ana yapıların oranlarını oyun metresine getirip her parçayı
// bağımsız, etrafında dolaşılabilir bir geometri olarak kuruyoruz.
import {stone,lightStone,baseStone,brick,boards,timber,oak,tile,iron,black} from '../../geometri.mjs';
import {lime,ochre,basalt,glaze,blue} from '../../Yeni/Anadolu/ortak.mjs';
import {dark} from './detay.mjs';
const {cos,PI:pi,min}=Math,tau=pi*2;
export function beysehir(k,p,h,a,d){
 const {at,box,cyl,face,panel,beam,rod}=k;
 const ground={...baseStone,base:0xb39876,tint:0xc2ab8d,size:2.36};
 function esref(){
  // Yerel -X doğu tarafıdır. Beşinci duvar kuzeydoğuda yolu izler.
  const H=3.34;
  const outside=[[-5.35,2.46],[-.16,7.65],[5.35,7.65],[5.35,-7.65],[-5.35,-7.65]];
  const inside=[[-1.19,.09],[-1.19,1.12],[1.19,1.12],[1.19,-1.12],[-1.19,-1.12]];
  for(let i=0;i<5;i++){
   const j=(i+1)%5;
   d.edge(outside[i],outside[j],w=>{
    box(0,H/2,-.15,w+.11,H,.3,i?stone:lightStone);
    box(0,.117,-.121,w+.145,.234,.41,baseStone);
    for(const y of [.69,.855,2.37,2.49])box(0,y,-.09,w+.05,.093,.284,brick);
    box(0,H-.054,-.12,w+.198,.172,.485,lightStone);
    if(!i){
     const t=-1.04;
     d.portal(t,.17,.115,2.77,4.34);
     h.steps(t,0,.67,2.17,.24,2,.28);
     for(let j=0;j<2;j++){
      box(-3.217+j*.53,H+.228,-.135,.338,.453,.319,stone);
      box(-3.217+j*.53,H+.469,-.135,.411,.067,.38,lightStone);
     }
     a.minare(1.581,-.043,10.84,{r:.472,foot:3.64,style:'ulu'});
     h.archWindow(1.581,.44,.712,.974,1.631,ochre,true);
     box(1.581,.501,.91,1.261,.395,.433,lightStone);
     box(1.581,.707,.91,1.082,.031,.327,blue);
     return;
    }
    const n=[0,2,6,5,4][i];
    for(let v=0;v<n;v++){
     const x=(v-(n-1)/2)*w/n;
     if(v===1&&(i===2||i===4)){
      a.entry(x,.034,.094,1.08,2.27,lightStone);
     }else{
      h.archWindow(x,.9,.063,.594,1.23,ochre,false,true);
      box(x,.843,.088,.792,.085,.138,lightStone);
     }
     if(v>0){
      const t=x-w/(2*n);
      h.buttress(t,.118,.347,H-.17,.462);
      box(t,.225,.152,.475,.39,.475,baseStone);
     }
    }
   });
   const q=([x,z],y)=>[x,y,z];
   panel(q(outside[i],H),q(outside[j],H),q(inside[j],H),q(inside[i],H),ground);
   panel(q(inside[i],H),q(inside[j],H),q(inside[j],H-.325),q(inside[i],H-.325),oak);
   beam(q(inside[i],H+.04),q(inside[j],H+.04),.102,lime);
   face(q(outside[i],.046),q(outside[j],.046),q(inside[j],.046),q(inside[i],.046),timber);
  }
  // Açık kar çukuru. İç halkada harim kirişleri ve ahşap başlıklar okunur.
  box(0,.018,0,2.42,.036,2.28,basalt);
  for(const v of [-1,1]){
   box(v*1.16,.112,0,.198,.22,2.387,stone);
   box(0,.112,v*1.081,2.371,.22,.195,stone);
  }
  for(let i=0;i<6;i++){
   const x=(i-2.5)*1.56,hi=[2.893,4.376,5.939,6.632,6.632,6.632][i];
   const n=Math.min(i+4,7);
   for(let j=0;j<n;j++){
    const z=-6.28+(hi+6.28)*j/(n-1);
    cyl(x,1.503,z,.112,2.913,oak,8,.097);
    cyl(x,2.993,z,.133,.237,boards,8,.252);
    box(x,3.136,z,.633,.157,.336,timber);
   }
   if(i!==2&&i!==3)box(x,3.23,(hi-6.34)*.5,.167,.211,hi+6.53,timber);
  }
 }
 function kumbet(){
  // Kare cenazelikten sekizgene geçiş. İki kollu merdiven alttaki
  // cenazelik kapısının önünü açık bırakır.
  a.block(0,0,5.91,5.91,1.38,{mat:stone,levels:[]});
  a.entry(0,.016,2.953,.77,1.221,ochre);
  box(0,1.368,3.164,3.213,.146,.718,lightStone);
  for(const side of [-1,1])beam([.761*side,.916,2.949],[.761*side,1.292,3.427],.141,baseStone);
  for(const x of [-1.623,0,1.623])at(x,0,-2.983,pi,()=>h.archWindow(0,.367,.017,.232,.639,ochre));
  for(const s of [-1,1]){
   h.steps(1.084*s,0,3.118,1.055,1.401,6,.248);
   box(s*1.093,.707,3.036,1.083,1.413,.318,stone);
   beam([1.61*s,1.541,3.068],[1.61*s,.313,4.58],.186,lightStone);
   for(const z of [-1.561,1.561])at(2.96*s,0,z,s*pi*.5,()=>h.archWindow(0,.29,.018,.244,.66,ochre));
  }
  const r=3.022,ap=r*cos(pi/8);
  at(0,0,0,pi/8,()=>{
   cyl(0,3.579,0,r,4.371,stone,8);
   for(const [y,t] of [[1.512,.16],[3.379,.165],[3.57,.114],[5.593,.141],[5.791,.214]])
    cyl(0,y,0,r+.123,t,lightStone,8);
  });
  for(let i=0;i<8;i++)at(0,0,0,i*pi/4,()=>{
   if(i===0)d.portal(0,1.398,ap,1.949,2.429);
   else h.archWindow(0,1.862,ap+.017,.431,1.13,baseStone,false,true);
   h.archWindow(0,3.849,ap+.017,.566,1.223,ochre,false,true);
   d.arch(0,4.391,ap+.065,1.369,.863,.119,.132,lightStone,ochre,true,8);
   for(const s of [-1,1]){
    const q=(x,y)=>[s*x,y,ap+.022];
    face(q(.137,5.316),q(1.048,5.316),q(1.048,4.484),null,glaze);
    d.knot(.72*s,5.072,ap+.041,.167,blue);
    box(s*.836,4.603,ap+.064,.138,1.797,.151,lightStone);
   }
  });
  const layers=Array.from({length:8},(_,i)=>[1-i/7,i/7]);
  d.surface(0,5.91,0,3.245,3.13,layers,[lightStone,stone,ochre,stone,lightStone],16,0xa99478);
  for(let i=0;i<7;i++)cyl(0,5.923+i*.446,0,3.253*(1-i/7),.044,baseStone,16,3.24*(1-i/7),false);
  h.finial(0,9,0,.87);
 }
 function hamam(){
  const H=3.063;
  box(0,H/2,.424,.216,H,11.958,baseStone);
  for(const side of [-1,1]){
   const x=side*2.71;
   a.block(x,.424,5.283,11.913,H,{levels:[.406,.453]});
   const portalX=x-side*.287;
   a.entry(portalX,.08,6.373,1.344,2.818,stone);
   d.arch(portalX,1.621,6.649,1.575,.906,.214,.215,lime,brick,false);
   h.archWindow(portalX,1.897,6.628,.273,.455,ochre,false,true);
   for(const z of [-4.571,-2.642,-.17,2.476,4.665])
    at(x+side*2.648,0,z,side*pi/2,()=>h.archWindow(0,1.703,.022,.428,.788,baseStone,false,true));
   at(x,0,-5.54,pi,()=>h.panes(0,1.394,.003,3,1.309,.469,.792,ochre,false,true));
   // Dıştan tuğla kubbeler. Külhan arkasındaki duman bacası tek.
   d.terra(x,H,-1.243,2.398,1.626,18);
   for(const r of [-1,1])for(const z of [2.23,4.847])
    d.terra(x+r*1.236,H,z,1.016,.615,12);
   h.both(x,.386,5.281,11.936,L=>box(0,H+.079,0,L,.159,.201,lime));
   box(x,3.315,-4.626,5.095,.589,1.608,stone);
   a.roof(x,3.596,-4.626,5.28,1.812,.425);
  }
  a.block(0,-6.042,4.457,2.316,3.986,{levels:[.435,.479]});
  a.roof(0,4.002,-6.042,4.716,2.659,.778);
  at(0,0,-7.213,pi,()=>{
   h.archWindow(0,.196,.122,1.283,1.755,brick,true);
   p.door(0,.08,.143,1.14,1.262,true);
   for(const s of [-1,1])for(let i=0;i<4;i++)
    rod([s*1.609,.164+.173*i,.047],[s*1.544,.164+.173*i,.819-i*.077],.102,oak,7);
  });
  box(1.324,4.795,-5.754,.647,2.071,.651,stone);
  box(1.324,5.737,-5.754,.784,.194,.784,ochre);
  box(1.324,5.852,-5.754,.475,.042,.475,black);
 }

 function kapi(){
  // 2,80 m açıklığın eşiği, iki kanadı ve iç taşları gerçek açıklıklı.
  const r=1.253,top=6.241;
  for(const side of [-1,1]){
   const x=2.963*side;
   box(2.246*side,top/2,-.431,1.689,top,2.069,stone);
   box(1.509*side,1.224,-.406,.188,2.448,2.165,lime);
   box(1.532*side,2.428,-.401,.343,.149,2.299,baseStone);
   box(1.337*side,1.224,-.458,.114,2.438,1.274,boards);
   for(const y of [.288,1.219,2.145])box(1.256*side,y,-.458,.061,.139,1.289,iron);
   for(const z of [-.91,-.392,.102])box(1.268*side,1.213,z,.054,2.336,.061,timber);
   // Kısa kalkan duvarları ve iç taraftan seğirdim merdiveni.
   const v=side*5.043;
   a.block(v,.004,3.76,.901,3.287,{levels:[.626]});
   for(let i=0;i<5;i++){
    box(v+.832*(i-2),3.592,.139,.497,.61,.607,stone);
    box(v+.832*(i-2),3.908,.139,.566,.064,.662,lightStone);
   }
   at(side*5.101,0,-.461,pi,()=>h.steps(0,0,0,.964,3.087,10,.247));
   // Sekizgen gövdeden taş konsollar üzerinde çıkma katına geçiş.
   const z=.911;
   at(x,0,z,pi/8,()=>{
    for(const [y,H,w,t,mat] of [[.271,.542,r+.223,r+.178,baseStone],[.561,.136,r+.208,r+.003,ochre],
      [2.84,4.526,r,r,stone],[2.51,.151,r+.04,r+.04,brick],[2.733,.136,r+.04,r+.04,brick],
      [5.366,.599,r,r+.279,ochre],[6.196,1.201,r+.264,r+.264,lightStone],[6.801,.142,r+.343,r+.343,baseStone]])
     cyl(0,y,0,w,H,mat,8,t);
   });
   for(let j=0;j<8;j++)at(x,0,z,j*pi/4,()=>{
    const a=r*cos(pi/8);
    for(const s of [-1,1])beam([s*.298,5.046,a],[s*.298,5.677,a+.305],.167,lightStone,.199);
    h.archWindow(0,3.433,a+.022,.168,.713,ochre);
    box(0,6.364,(r+.264)*cos(pi/8)+.012,.143,.395,.033,black);
   });
   d.surface(x,6.838,z,1.738,.961,[[1,0],[.646,.383],[0,1]],[tile,brick,tile],16,0x994c31);
   cyl(x,7.836,z,.112,.14,ochre,8,.078);
   at(x,0,-1.481,pi,()=>a.entry(0,.07,.052,.918,1.957));
  }
  p.spandrel(0,2.455,-.43,2.805,1.736,2.077,stone,true);
  d.arch(0,2.457,-.439,2.776,1.717,.254,2.324,lime,dark,true,12,true);
  box(0,5.276,-.43,2.808,1.934,2.077,stone);
  for(const s of [-1,1])at(0,0,-.43+s*1.047,s>0?0:pi,()=>{
   box(0,5.341,.037,2.114,1.026,.159,baseStone);
   box(0,5.341,.123,1.912,.836,.082,lightStone);
   box(0,6.183,.023,6.158,.17,.25,lime);
   for(let j=-4;j<=4;j++){
    box(j*.683,6.549,-.129,.397,.604,.439,stone);
    box(j*.683,6.884,-.129,.44,.078,.491,lightStone);
   }
  });
  box(0,6.228,-.412,6.25,.159,1.458,baseStone);
 }
 function medrese(){
  box(0,.082,0,12.52,.164,14.66,lightStone);
  for(const s of [-1,1]){
   const x=4.705*s;
   a.block(x,0,3.061,14.44,3.312,{levels:[]});
   a.roof(x,3.309,0,3.241,14.686,.684,.076);
   at(6.239*s,0,0,s*pi/2,()=>{
    h.panes(0,.888,.04,5,2.602,.589,1.214,ochre,false,true);
    for(const q of [-1,1])h.buttress(5.694*q,0,.391,3.062,.388);
   });
   at(3.16*s,0,0,-s*pi/2,()=>{
    for(let i=0;i<5;i++)a.entry((i-2)*2.18,.24,.017,.698,1.81,baseStone);
    a.porch(0,.217,1.048,10.963,2.564,5,{striped:true});
    d.porchRoof(0,2.782,.499,11.278,1.833,.641);
    box(0,.183,.639,11.135,.158,1.401,baseStone);
   });
   a.block(2.498*s,6.362,2.841,1.723,3.209,{levels:[]});
   a.roof(2.498*s,3.212,6.362,2.85,1.934,.36);
   h.archWindow(s*3.871,.856,7.241,.605,1.373,baseStone,false,true);
   at(0,0,-7.241,pi,()=>h.panes(3.78*s,.932,.013,2,2.31,.549,1.266,ochre,false,true));
   box(s*2.61,1.761,-6.081,1.51,3.388,2.273,stone);
   h.archWindow(2.455*s,.711,-4.917,.653,1.533,baseStone,true,true);
  }
  // Taçkapının arkasından avluya, karşı eyvandan arka duvara kadar görüş açık.
  d.portal(0,.161,7.198,4.014,4.218,'stone',true);
  p.spandrel(0,2.479,6.13,2.181,1.212,1.928,stone,true);
  for(const s of [-1,1])box(s*1.166,1.941,6.143,.242,3.671,1.921,lightStone);
  box(0,3.871,6.115,2.566,.175,2.193,baseStone);
  // İki kanat avlu tarafına açık kalır.
  for(const s of [-1,1])at(.866*s,0,6.358,-.164*s,()=>{
   box(0,1.213,0,.12,2.147,1.084,boards);
   for(const y of [.38,1.23,2.017])box(-s*.079,y,0,.051,.092,1.051,iron);
  });
  a.block(0,-6.942,4.106,.609,4.785,{levels:[]});
  for(const s of [-1,1])box(s*1.704,2.413,-5.826,.44,4.72,2.337,lightStone);
  d.portal(0,.16,-4.525,4.121,4.997,'stone',true);
  box(0,4.777,-5.836,3.944,.173,2.661,stone);
  a.roof(0,5.134,-5.893,4.278,2.83,.552);
  d.hood(0,2.338,-6.571,2.418,1.89);
  a.entry(0,.215,-6.61,1.156,2.321,lightStone);
  box(0,.199,-5.641,3.318,.172,2.469,stone);
  at(0,0,-7.272,pi,()=>h.archWindow(0,2.562,.041,.682,1.082,ochre,false,true));
 }
 function bedesten(){
  // İki iç pâye. Boyunca üçer kubbe ve iki uçta gerçek geçiş.
  const X=6.024,Z=4.086,H=4.181;
  box(0,.072,0,X*2,.144,Z*2,lightStone);
  for(const s of [-1,1]){
   box(s*2,1.88,0,.541,3.72,.541,lightStone);
   box(s*2,.266,0,.721,.337,.721,baseStone);
   box(s*2,3.72,0,.733,.279,.733,baseStone);
   box(s*5.831,H/2,0,.421,H,8.125,stone);
   at(0,0,s*3.884,s>0?0:pi,()=>{
    for(const v of [-1,1])box(v*3.459,H/2,0,5.086,H,.408,stone);
    h.passage(0,0,1.973,.462,1.657,.762);
    box(0,3.342,0,2.067,1.652,.408,stone);
    box(0,2.606,.286,2.278,.106,.354,lightStone);
    for(let j=-1;j<=1;j++)d.arch(j*4.022,2.498,.225,2.913,1.189,.147,.143,lightStone,brick,true,10);
   });
  }
  box(0,H-.031,0,X*2+.3,.22,Z*2+.28,lightStone);
  for(const z of [-1.98,1.98])for(const x of [-3.972,0,3.972]){
   a.dome(x,H+.083,z,1.827,1.432,.247,{n:16});
  }
  h.both(0,0,X*2,Z*2,(L,s,side)=>{
   box(0,H-.335,.01,L,.091,.124,brick);
   const n=side?2:3;
   for(let i=0;i<n;i++){
    const x=L*((i+.5)/n-.5);
    h.archWindow(x,2.724,.058,.547,.811,ochre,false,true);
    if(side)d.arch(x,2.49,.073,2.955,1.204,.139,.135,lime,brick,true,10);
   }
   const stall=(x,w,m)=>{
    d.porchRoof(x,1.883,.699,w,1.642,.537,boards);
    box(x,1.694,1.437,w,.154,.128,timber);
    for(let j=0;j<=m;j++){
     const u=x+w*(j/m-.5);
     box(u,.918,1.347,.097,1.836,.117,oak);
     beam([u,1.36,1.361],[u,2.104,.559],.076,timber);
     box(u,.117,1.347,.201,.234,.213,baseStone);
    }
    for(let j=0;j<m;j++){
     const u=x+w*((j+.5)/m-.5);
     box(u,.791,.047,w/m-.127,1.337,.098,timber);
     p.table(u,.024,.72,w/m-.191,.818,.523);
     if(j%2)p.crate(u,.561,.773,.483);
     else{
      cyl(u-.198,.787,.744,.196,.422,boards,8,.271);
      cyl(u-.198,1.005,.744,.215,.024,black,8);
      p.sack(u+.264,.561,.779,.392);
     }
    }
   };
   if(side)stall(0,L-.45,4);
   else for(const v of [-1,1])stall(v*3.602,4.49,2);
  });
 }
 return [esref,kumbet,hamam,kapi,medrese,bedesten];
}
