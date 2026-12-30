// İstanbul ve Edirne'de ticaret yapıları, kanatlı camiler ve klasik örtü düzeni.
import {stone,baseStone,lightStone,oak,boards,timber,tile,brick,slate,teal,scarlet,linen,brass,black} from '../geometri.mjs';
import {architecture,silver,warm,sides,row,pi,tau,sin,cos} from './ortak.mjs';

export function Y05(k,p){
 const {at,box,face,panel,cyl,rod,ring}=k;
 const {block,polygon,around,sidesOf,opening,archFace,gallery,steps,portal,cap,drum,minaret,diamond}=architecture(k,p);
 function small(x,y,z,r,h=.621,gold=true){
  cap(x,y,z,r,h,slate,{n:12,m:3,trim:true});
  if(gold)cyl(x,y+h+.08,z,.046,.226,brass,6,.009);
 }
 function basin(x,z,r,canopy=false){
  polygon(x,.082,z,r+.173,.129,8,baseStone);
  polygon(x,.188,z,r,.424,8,lightStone);
  polygon(x,.558,z,r+.048,.128,8,warm);
  polygon(x,.689,z,r-.093,.025,8,0x54858b);
  cyl(x,.719,z,.114,.18,lightStone,8);
  cyl(x,.818,z,.216,.053,lightStone,10);
  if(canopy){
   polygon(x,1.692,z,r+.173,.143,8,lightStone);
   around(x,0,z,r,8,(i,w)=>{
    cyl(-w*.5,1.088,0,.063,1.049,lightStone,6);
    p.arch(0,1.341,0,w-.091,.275,.071,.14,lightStone,false,false,6);
   });
   small(x,1.831,z,r+.105,.526);
  }
 }
 // Pencere, dükkân ve kumaş farklı ölçekte aynı duvara oturur.
 function shop(x,width,cloth,j){
  at(x,0,0,0,()=>{
   box(0,.961,.144,width-.052,1.922,.206,timber);
   box(0,.918,.27,width-.17,1.784,.073,oak);
   for(const s of sides)box(s*(width*.5-.118),.969,.928,.11,1.938,.09,timber);
   const shades=[0xd3a761,0xa67442,0xc69455];
   for(let i=0;i<6;i++){
    const a=width*(i/6-.5),b=a+width/6;
    panel([a,1.896,1.167],[b,1.896,1.167],[b,2.392,.049],[a,2.392,.049],i%2?linen:shades[j%3]);
   }
   box(0,1.837,1.139,width,.126,.094,oak);
   if(cloth){
    box(0,1.641,.524,width-.227,.079,.077,boards);
    row(5,width-.29,(x,i)=>{
     const h=1.286-(i+j)%3*.117;
     box(x,1.619-h*.5,.591,width/5-.089,h,.117,[teal,scarlet,0xc18a3f,linen,0x303d4e][(i+j)%5]);
    });
   }else{
    box(0,.408,.631,width-.294,.792,.716,boards);
    box(0,.843,.647,width-.222,.083,.766,timber);
    for(const s of sides){
     const x=s*width*.193;
     box(x,.931,.664,width*.334,.112,.474,brass);
     box(x,.962,.664,width*.285,.076,.416,0x56261d);
     for(let i=0;i<4;i++)cyl(x+(i-1.5)*.107,1.013,.702,.045,.027,brass,6);
    }
   }
  });
 }
 function bazaar(edirne){
  const cols=edirne?7:5,rows=edirne?2:3,span=2.328,w=cols*span,d=rows*span,h=4.471;
  const bands=edirne?[[.592,.124],[1.268,.159],[1.906,.103],[2.534,.193],[3.45,.102],[3.932,.147],[4.166,.081]]:[];
  block(0,0,w,d,h,edirne?stone:warm,bands);
  box(0,h+.031,0,w+.267,.123,d+.259,slate);
  row(cols,w,x=>row(rows,d,z=>{
   box(x,h+.16,z,2.286,.139,2.286,lightStone);
   small(x,h+.286,z,1.083,.774);
  }));
  sidesOf(0,0,0,w,d,(side,length)=>{
   const count=side%2?rows:cols;
   row(count,length,(dx,i)=>{
    if((!dx&&count%2)||(length<5&&Math.abs(dx)<1.3))return;
    const a=edirne?.664:.456;
    if(edirne)opening(dx,2.818,.018,a,1.101,{pointed:true,frame:brick,stripe:true,th:.083});
    else archFace(dx,3.026,.047,a,.87,baseStone);
   });
   // Dıştaki çarşı kemerleri iç kapının iki yanında açık kalır.
   for(const s of sides){
    const n=Math.floor((length-2.684)/4.017);
    if(n<1)continue;
    const shopWidth=(length-2.734)*.5/n;
    for(let j=0;j<n;j++){
     const x=s*(1.367+shopWidth*(j+.5));
     if(edirne)p.arch(x,1.761,.212,shopWidth-.254,.67,.117,.124,brick,false,true,8);
     shop(x,shopWidth,edirne||j%2===1,j+side+(s<0?1:0));
    }
   }
   opening(0,.104,0,1.891,2.988,{pointed:true,door:true,th:.223,frame:lightStone});
   portal(0,.401,2.728,.659,3.622,1.919,1.824,1.231,{pointed:true,crown:false});
   box(0,3.646,.407,2.871,.108,.757,lightStone);
   p.arch(0,1.837,.816,2.243,1.473,.127,.164,baseStone,false,true,8);
  });
 }
 // Ana kubbenin yalnız dışa taşan yarısı. Koyu çizgiler kurşun levha ekleridir.
 function halfDome(x,y,z,angle,r,h){
  at(x,y,z,angle,()=>{
   const q=(i,j,off=0)=>{
    const a=(i/12-.5)*pi,v=j*pi/10;
    return [(r+off)*sin(a)*cos(v),(h+off)*sin(v),(r+off)*cos(a)*cos(v)];
   };
   for(let i=0;i<12;i++)for(let j=0;j<5;j++){
    face(q(i,j),q(i+1,j),q(i+1,j+1),j===4?null:q(i,j+1),slate);
    if(i%2===0)face(q(i-.041,j,.015),q(i+.041,j,.015),q(i+.041,j+1,.015),j===4?null:q(i-.041,j+1,.015),0x9d9e9c);
   }
   for(let j=0;j<12;j++){
    const panelPoint=(i,h)=>[r*sin((i/12-.5)*pi),h,r*cos((i/12-.5)*pi)];
    panel(panelPoint(j,-1.292),panelPoint(j+1,-1.292),panelPoint(j+1,-.019),panelPoint(j,-.019),lightStone);
    panel(panelPoint(j,-.048),panelPoint(j+1,-.048),q(j+1,0),q(j,0),baseStone);
   }
   for(let j=0;j<7;j++){
    const a=((j+.5)/7-.5)*pi;
    at((r+.027)*sin(a),-.633,(r+.027)*cos(a),a,()=>archFace(0,0,0,.236,.451,baseStone));
   }
  });
 }
 function court(z,prince){
  const w=prince?10.13:9.654,d=6.933,cx=w*.5;
  box(0,.063,z,w,.126,d,lightStone);
  for(const s of sides)at(s*(cx-.749),0,z,s*pi/2,()=>{
   box(0,1.168,.639,d,2.316,.221,stone);
   box(0,2.431,.006,d+.069,.191,1.564,slate);
   at(0,0,-.631,pi,()=>gallery(0,.123,0,d-.417,2.212,4,'light'));
   row(4,d,(dx,i)=>{
    archFace(dx,.826,.773,.538,1.049,baseStone);
    small(dx,2.611,0,.719,.449);
   });
  });
  const end=z+d/2-.703,span=w-2.994;
  if(!prince){
   portal(0,end+.493,span,.516,2.321,1.461,1.238,.751,{pointed:true,crown:false});
   box(0,2.381,end,span,.206,1.553,slate);
   row(5,span,(dx,i)=>{
    small(dx,2.573,end,.629,.449);
    if(i!==2)archFace(dx,.704,end+.779,.407,.896,baseStone);
   });
  }else{
   for(const s of sides)archFace(s*(cx-.748),.793,end+.707,.515,1.107,baseStone);
   steps(0,z+d*.5+.159,2.361,0,.152,2,.404);
  }
  const back=z-d*.5+.711;
  gallery(0,.127,back+.521,span,2.632,5,prince?'banded':'light');
  box(0,2.857,back,span+.389,.189,1.593,slate);
  row(5,span,dx=>small(dx,3.003,back,.619,.391));
  basin(0,z+.456,prince?.836:.799,prince);
 }
 function tallMinaret(x,z){
  const n=12;
  polygon(x,0,z,.623,2.91,8,lightStone);
  polygon(x,2.902,z,.618,.706,8,stone,.367);
  polygon(x,3.608,z,.354,6.254,n,lightStone);
  for(const y of [6.868,9.098]){
   polygon(x,y,z,.361,.266,n,baseStone,.597);
   polygon(x,y+.264,z,.626,.081,n,warm);
   polygon(x,y+.341,z,.551,.346,n,lightStone);
   polygon(x,y+.672,z,.612,.101,n,warm);
   around(x,y+.515,z,.551,n,(i,w)=>diamond(0,0,.012,w*.571,.241,0x917650));
  }
  around(x,4.173,z,.362,n,(i,w)=>{
   for(let j=0;j<5;j++)diamond(0,j*.493,0,w*.866,.485,0xb19465);
  });
  cyl(x,10.349,z,.294,.979,lightStone,n);
  cyl(x,10.857,z,.369,.097,baseStone,n);
  cyl(x,11.63,z,.347,1.529,slate,n,0);
  cyl(x,12.394,z,.041,.234,brass,6,.01);
 }
 function selatin(prince){
  const z=-3.394,w=prince?10.398:10.417,depth=9.362;
  block(0,z,w,depth,4.244,warm);
  sidesOf(0,0,z,w,depth,(side,length)=>{
   row(5,length,(x,i)=>{
    if(!side&&i===2)opening(0,.149,0,1.097,2.134,{door:true,pointed:true,th:.127});
    else{
     archFace(x,.728,.052,.713,1.218,baseStone);
     archFace(x,2.453,.052,.46,.912,baseStone);
    }
   });
  });
  const r=2.381;
  block(0,z,4.795,4.861,2.183,stone,[],4.172);
  box(0,6.379,z,4.947,.128,5.035,slate);
  polygon(0,6.423,z,r+.048,1.047,20,warm);
  around(0,6.423,z,r+.048,20,(i,span)=>archFace(0,.164,.012,.337,.695,baseStone));
  cap(0,7.499,z,r+.086,1.793,slate,{n:24,m:6,gold:true});
  for(const s of sides){
   halfDome(0,5.503,z+s*2.41,s===1?0:pi,2.232,1.335);
   if(prince){
    halfDome(s*2.392,5.503,z,s*pi/2,2.231,1.335);
    for(const a of sides){
     const x=3.799*s,dz=z+a*3.388;
     small(x,4.347,dz,1.235,.793);
     box(2.298*s,5.656,z+a*2.317,.734,2.672,.775,lightStone);
     small(2.298*s,7.037,z+a*2.317,.437,.349);
    }
    tallMinaret(5.174*s,z+4.201);
   }else{
    row(4,depth-.181,dz=>small(s*3.721,4.379,z+dz,1.096,.796));
    for(const a of sides)box(s*2.546,5.352,z+a*1.755,.637,2.41,.727,lightStone);
    const x=6.293*s;
    block(x,z+3.187,2.619,3.185,3.214,stone);
    small(x,3.357,z+3.187,1.173,.824);
    archFace(x,1.025,z+4.81,.733,1.344,baseStone);
    minaret(7.736*s,z+4.373,0,11.33,'stone',.867);
   }
  }
  court(4.711,prince);
 }
 function yildirim(){
  const x=5.253;
  box(0,.064,4.216,10.633,.128,5.21,lightStone);
  for(const s of sides){
   box(s*x,.72,4.113,.311,1.44,5.61,stone);
   box(s*3.083,.72,6.721,4.543,1.44,.288,stone);
   box(s*3.083,1.462,6.721,4.55,.125,.327,baseStone);
   box(s*x,1.462,4.113,.328,.122,5.611,baseStone);
  }
  basin(0,4.264,.993);
  // Dört kısa beşik tonoz kolunun dış örtüsü kiremittendir.
  const z=-2.376;
  block(0,z,3.633,3.652,5.227,stone);
  drum(0,5.24,z,1.631,1.041,lightStone,10,{frame:brick});
  cap(0,6.353,z,1.689,1.223,slate,{gold:true,n:20});
  for(let i=0;i<4;i++){
   const a=i*pi/2;
   at(3.177*sin(a),0,z+3.177*cos(a),a,()=>{
    const width=i===0?3.166:3.856,h=i===0?3.618:4.106;
    block(0,0,width,3.072,h,stone);
    at(0,h+.021,0,pi/2,()=>p.roof(0,0,0,3.392,width+.21,.902,.5));
    if(i)opening(0,1.669,1.574,.712,1.46,{frame:brick,grill:true});
    else opening(0,.162,1.59,1.165,2.056,{frame:brick,door:true});
   });
  }
  for(const s of sides){
   block(s*3.024,.802,2.934,3.165,3.012,stone);
   small(s*3.024,3.175,.803,1.287,.789);
   archFace(s*3.024,1.201,2.442,.649,1.033,brick);
  }
  minaret(-4.697,.532,0,8.282,'stone',.862);
  gallery(0,.134,3.409,9.162,2.659,5,'plain');
  box(0,2.882,2.934,9.575,.163,1.535,slate);
  for(const sign of sides)box(sign*4.482,1.407,2.243,.138,2.773,.422,stone);
 }
 function mihal(){
  block(0,-1.371,4.191,6.057,4.189,stone);
  block(0,-3.117,4.511,3.794,4.573,stone);
  p.roof(0,4.621,-3.267,4.773,3.959,1.184,.5);
  at(0,0,-5.036,pi,()=>row(3,3.487,x=>opening(x,1.132,0,.531,1.883,{pointed:true,frame:baseStone})));
  drum(0,4.233,-.225,2.013,1.365,lightStone,12,{frame:baseStone,pointed:true});
  cap(0,5.67,-.225,2.093,1.398,slate,{n:24,m:5,gold:true});
  for(const s of sides){
   const x=s*3.884;
   block(x,-.423,3.712,5.164,3.51,stone);
   drum(x,3.547,-.463,1.496,.941,warm,8,{frame:baseStone});
   small(x,4.571,-.463,1.548,.934);
   at(s*5.742,0,-.431,s*pi/2,()=>row(3,4.831,dx=>opening(dx,.933,0,.668,1.286,{grill:true,pointed:true})));
   for(let j=0;j<2;j++){
    const t=s*(2.577+j*2.137);
    opening(t,.232,2.189,.781,1.887,{door:true,pointed:true});
    // Aynalı tonozun alçak, düz tepeli üst yüzeyi.
    box(t,3.152,3.173,2.069,.137,2.312,slate);
    polygon(t,3.216,3.173,1.009,.321,8,silver,.733);
   }
   gallery(s*3.662,.211,4.192,4.293,2.803,2,'plain');
  }
  minaret(-5.674,1.413,0,8.98,'stone',.853);
  box(0,.106,3.054,11.792,.212,2.899,lightStone);
  opening(0,.225,1.689,1.443,2.448,{door:true,pointed:true,frame:baseStone});
  portal(0,4.078,3.291,.571,3.962,2.379,2.056,1.332,{pointed:true,crown:false});
  box(0,4.037,3.136,3.334,.168,2.684,baseStone);
  small(0,4.213,3.109,1.278,.762);
  steps(0,4.699,2.689,0,.229,2,.532);
 }
 return {'old-bedesten':()=>bazaar(false),beyazit:()=>selatin(false),sehzade:()=>selatin(true),
         'edirne-yildirim':yildirim,'gazi-mihal':mihal,'edirne-bedesten':()=>bazaar(true)};
}
