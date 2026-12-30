// Y03. Taçkapılar, geçme şeritler, oyuklu kavsaralar ve çini yüzeyler
// ayrı yüzlerden kurulur. Avlu ve eyvanların üstü gerçekten açıktır.
import {stone,lightStone,baseStone,black,brick,oak,timber,boards,brass,iron,slate,teal} from '../../geometri.mjs';
import {glaze,blue,lime,ochre,basalt} from './ortak.mjs';
const {PI:pi,sin,cos,min,max}=Math;
export function sivas(k,p,h,a,f){
 const {box,beam,at,cyl,rod,ring,face,panel}=k;
 function star(x,y,z,r,light=lime,dark=baseStone){
  const q=(i,d,h)=>[x+r*d*sin(i*pi/8),y+r*d*cos(i*pi/8),z+h];
  for(let j=0;j<16;j++){
   face([x,y,z+.066],q(j,j%2?.44:1,.03),q(j+1,j%2?1:.44,.03),null,j%2?dark:light);
   face(q(j,.85,0),q(j+1,.85,0),q(j+1,.98,0),q(j,.98,0),j%2?dark:light);
  }
 }
 function relief(x,y,z,w,H,n,light,dark){
  box(x,y+H/2,z,w,H,.099,dark);
  const d=H/n,q=(u,v)=>[x+u*w,y+d*v,z+.061];
  for(let i=0;i<n;i++)for(let s of [-1,1]){
   face(q(0,i),q(s*.469,i+.5),q(s*.366,i+.5),q(0,i+.172),light);
   face(q(0,i+1),q(s*.469,i+.5),q(s*.366,i+.5),q(0,i+.828),light);
  }
 }
 function crown(x,z,w,H,col=lime,trim=baseStone,pattern=0){
  const u=w*.452,r=H*.346,spring=H*.499;
  at(x,0,z,0,()=>{
   // Devşirme ya da kabartma sövelerin gerisinde asıl ahşap girişi.
   box(0,H*.498,-.227,w,H*.996,.437,col);
   for(let s of [-1,1]){
    box(s*(u+w)/4,H/2,.29,(w-u)/2,H,.633,col);
    box(s*w*.464,H*.472,.65,.105,H*.939,.15,trim);
    box(s*w*.244,spring*.5,.669,.152,spring,.171,col);
    relief(s*w*.363,.254,.656,w*.126,H-.622,pattern===1?11:8,col,trim);
    for(const y of [.199,H*.49,H-.249])star(s*w*.367,y,.748,.19,col,pattern===2?blue:trim);
   }
   p.spandrel(0,spring,.309,u,r,.603,col,true);
   p.arch(0,spring,.623,u-.081,r-.036,.124,.219,col,false,true,12);
   box(0,.5*(H+spring+r+.16),.29,u,H-spring-r-.16,.631,col);
   box(0,H-.066,.149,w+.19,.166,1.162,trim);
   box(0,H+.042,.154,w+.29,.069,1.238,col);
   for(let i=-2;i<=2;i++)star(i*w*.137,H*.917,.659,w*.061,col,trim);
   // Yükseldikçe daralan mukarnas dizileri. Koyu dip önüne ters prizma.
   box(0,spring*.474,.026,u-.036,spring*.953,.107,basalt);
   const rows=5;
   for(let row=0;row<rows;row++){
    const n=7-row,span=u*(1-.164*row),t=span/n;
    for(let j=0;j<n;j++){
     const u0=(j-(n-1)*.5)*t,y=spring-.137+.064*H*row;
     const f=.149+.078*row,b=f-.156;
     const q=(s,u,z)=>[u0+s*t*.459,y+u*H*.068,z];
     const tip=q(0,-.173,f+.064);
     face(tip,q(-1,1,f),q(0,.92,b),null,col);
     face(tip,q(0,.92,b),q(1,1,f),null,trim);
     for(const s of [-1,1])face(q(s,1,f),q(s,.12,b),tip,null,s<0?col:baseStone);
    }
   }
   p.door(0,.117,.106,u*.66,spring*.711,false,true);
   p.arch(0,.17+spring*.664,.308,u*.777,.331,.108,.117,col,false,true,8);
   h.steps(0,0,.374,u+.267,.212,2,.237);
  });
 }
 function iwan(x,y,z,w,H,angle=0,glazed=false){
  const trim=glazed?glaze:lightStone;
  at(x,y,z,angle,()=>{
   const d=1.092,S=H*.493;
   box(0,H/2,-.974,w,H,.154,baseStone);
   for(const s of [-1,1])box(s*w*.462,H/2,-d*.45,w*.102,H,d,stone);
   p.spandrel(0,S,-.416,w*.837,H-S-.171,.992,stone,true);
   p.arch(0,S,.071,w*.777,H-S-.189,.129,.207,trim,false,true,10);
   box(0,H,-.397,w+.143,.117,1.341,lightStone);
   if(glazed){
    for(let s of [-1,1])box(s*w*.397,S*.5,.104,.12,S,.127,glaze);
    star(0,H*.649,-.844,.286,lime,blue);
   }
   box(0,.122,-.262,w,.186,1.392,lightStone);
  });
 }
 function college(w,d,H,opts){
  const {b,facade,flank,levels,eyvan,arcades,striped=false,color=stone}=opts;
  const x=w/2-b,z=d/2-facade,back=d/2-2.511;
  const c=(z-back)/2,L=z+back;
  box(0,.091,0,w,.182,d,baseStone);
  a.block(0,d/2-facade/2,w,facade,H,{levels,mat:color});
  a.block(0,-d/2+1.243,w,2.484,H-.381,{levels:[],mat:color});
  // Zemin döşeme derzleri avlunun ortasında kesişir.
  box(0,.187,c,x*2,.066,L,lightStone);
  for(let j=-2;j<=2;j++)box(0,.221,c+j*L/6,x*2,.012,.041,baseStone);
  for(let j=-2;j<=2;j++)box(x*j*.33,.222,c,.044,.013,L,baseStone);
  for(const s of [-1,1]){
   const u=s*(w/2-b/2+.496);
   a.block(u,c,b-1.02,L+.157,H-.573,{levels:[],mat:color});
   box(s*(x+b*.5),H-.471,c,b+.068,.199,L+.265,lightStone);
   box(s*(w/2-.083),H-.274,c,.258,.413,L+.056,color);
   at(s*w/2,0,c,s*pi/2,()=>{
    h.panes(0,.811,.017,flank,L/flank,.483,.841,baseStone,false,true);
    for(let j=0;j<flank;j++){
     const ax=(j-(flank-1)*.5)*L/flank;
     box(ax-L/flank*.439,(H-.503)*.5,.021,.191,H-.503,.258,baseStone);
    }
   });
   at(s*x,.201,c,-s*pi/2,()=>{
    if(eyvan){
     const short=(L-2.28)*.5;
     for(let sign of [-1,1])a.porch(sign*(short+2.29)*.5,0,.052,short-.067,H-.907,arcades,{striped});
     iwan(0,-.013,.175,2.341,H-.499,0,eyvan===2);
    }else a.porch(0,0,0,L-.25,H-.87,arcades,{striped});
    h.panes(0,.626,-.984,flank,L/flank,.443,.773,baseStone);
   });
  }
  // Ana eyvan avlunun dar kenarından yükselir.
  const span=x*.797;
  iwan(0,.184,-back+1.147,span,H+.455,0,eyvan===2);
  box(0,H-.143,-d/2+.954,span+.06,.548,2.091,stone);
  at(0,0,-d/2-.021,pi,()=>h.panes(0,.881,.012,5,w*.171,.549,1.113,baseStone,true));
  for(const s of [-1,1]){
   const t=(x+span*.5)*.5*s;
   h.archWindow(t,.798,-back+.046,.568,1.029,brick,true,true);
   at(0,0,z-.051,pi,()=>h.archWindow(t,.784,.013,.488,1.016,baseStone,true,true));
  }
  at(0,0,z-.021,pi,()=>p.door(0,.207,0,1.205,1.782));
  box(0,H-.273,-d/2+.094,w+.103,.272,.267,lightStone);
  for(const s of [-1,1]){
   box(s*w*.466,1.711,-d/2-.066,.411,3.412,.379,baseStone);
   box(s*w*.466,3.427,-d/2-.066,.493,.133,.476,lightStone);
   for(let i=0;i<3;i++)box(s*(x+b*.511),H-.297,c+(i-1)*L*.343,.489,.191,.421,baseStone);
  }
 }
 function ulu(){
  const w=14.027,d=9.083,H=3.58,z=-1.483;
  a.block(.607,z,w,d,H,{mat:ochre,levels:[]});
  for(let s of [-1,1]){
   at(.598+s*w/2,0,z,s*pi/2,()=>{for(let j=-2;j<=2;j++)a.lattice(j*1.57,1.629,.046,.432,.808)});
   for(let j of [1,2])a.lattice(.607+s*j*2.252,1.85,z+d/2+.062,.486,.856);
  }
  at(.607,0,z-d/2,pi,()=>{for(let j=-3;j<=3;j++)a.lattice(j*1.772,1.867,.038,.419,.824)});
  // Toprak damdaki ışıklık ve görünen ahşap kiriş uçları.
  box(.607,H+.087,z,w+.426,.188,d+.465,basalt);
  for(let j=-10;j<=10;j++)box(.607+j*.679,H-.117,z,.093,.156,d+.628,oak);
  box(.607,H+.191,z,.644,.043,.643,black);
  for(let t of [-1,1]){
   box(.607+t*.337,H+.227,z,.057,.113,.733,boards);
   box(.607,H+.227,z+t*.338,.688,.112,.063,boards);
  }
  a.entry(.607,.038,z+d/2,1.712,2.956,lime);
  for(const s of [-1,1]){
   box(.607+s*4.82,.622,4.601,.319,1.231,3.387,stone);
   box(.607+s*2.89,.622,6.187,4.024,1.231,.336,stone);
   box(.607+s*2.89,1.262,6.187,4.097,.104,.408,lightStone);
  }
  a.entry(.607,.014,6.197,1.45,2.099);
  a.minare(-6.782,2.274,10.039,{r:.608,foot:1.386,style:'ulu'});
 }
 function gok(){
  const w=12.031,d=15.256,H=4.182,z=d/2;
  college(w,d,H,{b:3.268,facade:2.395,flank:5,levels:[],eyvan:2,arcades:3,color:lime});
  crown(0,z,4.597,5.964,lime,baseStone,2);
  for(const s of [-1,1]){
   const x=s*5.756;
   cyl(x,2.087,z-.098,.481,4.139,lime,12);
   for(let y of [.22,1.165,3.09,4.182])cyl(x,y,z-.098,.536,.107,baseStone,12);
   a.minare(s*1.676,z-.125,11.526,{r:.418,foot:5.93,first:0,style:'gok'});
   h.archWindow(s*3.524,.835,z+.022,.898,2.263,baseStone,true,true);
   star(s*3.534,3.491,z+.041,.43,lime,glaze);
   relief(s*4.729,.314,z+.093,.451,3.588,7,lime,baseStone);
  }
  a.dome(4.093,H+.031,z-1.327,1.041,.729,.221,{gold:false});
 }
 function cifte(){
  const w=12.908,d=15.834,z=d/2,H=4.949;
  college(w,d,H,{b:3.507,facade:2.552,flank:5,levels:[.155,.493,.923],eyvan:1,arcades:2});
  crown(0,z,5.006,6.284,lightStone,ochre,1);
  for(let s of [-1,1]){
   const x=s*1.929;
   a.minare(x,z-.073,12.578,{r:.447,foot:6.213,first:0,style:'cifte'});
   box(x,5.675,z-.048,1.141,1.356,1.236,stone);
   star(x,5.92,z+.707,.363,lime,blue);
   for(const t of [1.518,3.575])h.panes(s*(t<2?4.721:4.187),t-.474,z+.033,2,1.321,.631,1.135,brick,true);
   relief(s*6.219,.266,z+.098,.297,4.467,10,lightStone,baseStone);
   star(s*(s===1?3.126:5.664),3.809,z+.085,.448,lime,ochre);
  }
  box(0,1.93,-d/2-.263,4.16,3.837,.58,stone);
  at(0,0,-d/2-.565,pi,()=>h.panes(0,.921,.009,2,1.925,.662,1.142,lightStone,true));
 }
 function sifaiye(){
  const w=14.193,d=16.821,H=3.818,z=d/2;
  college(w,d,H,{b:3.843,facade:2.619,flank:5,levels:[.693],eyvan:1,arcades:3});
  a.block(-w/2-.54,-2.32,1.217,6.824,3.018,{levels:[.713],mat:ochre});
  at(-w/2-1.156,0,-2.32,-pi/2,()=>h.panes(0,.872,.035,3,1.912,.569,.988,baseStone,true));
  crown(0,z,4.443,5.057,lightStone,baseStone,1);
  for(const s of [-1,1]){
   h.panes(s*4.579,1.049,z+.029,2,1.782,.648,1.263,baseStone,true);
   relief(s*3.074,.374,z+.061,.504,2.883,7,stone,baseStone);
   star(s*2.626,3.144,z+.084,.314,lightStone,ochre);
  }
  // Dârüşşifâya dönük türbe cephesi, tuğla kasnak ve dilimli firuze külâh.
  const x=5.186,t=.164,r=1.648;
  cyl(x,4.409,t,r,2.091,stone,10);
  for(let j=0;j<10;j++)at(x,3.52,t,(j+.5)*pi/5,()=>{
   h.archWindow(0,.139,r*.953,.522,1.319,glaze,false);
   star(0,1.62,r*.964,.202,lime,blue);
  });
  for(let y of [3.518,5.431,5.705])cyl(x,y,t,r+.09,.145,glaze,10);
  cyl(x,5.57,t,r+.091,.158,blue,10);
  cyl(x,7.176,t,1.856,2.873,teal,20,.039);
  for(let j=0;j<20;j++){
   const u=j*pi/10;
   beam([x+1.845*sin(u),5.738,t+1.845*cos(u)],[x,8.642,t],.052,j%2?0x93bcad:blue);
  }
  h.finial(x,8.642,t,.839);
  at(3.096,.211,.165,-pi/2,()=>{p.arch(0,1.588,.118,1.78,1.126,.148,.106,glaze,false,true);star(0,1.67,.177,.297,lime,glaze)});
 }
 function buruciye(){
  const w=12.513,d=13.562,H=3.803,z=d/2;
  college(w,d,H,{b:3.181,facade:2.707,flank:4,levels:[.306,.716],eyvan:1,arcades:2});
  crown(0,z,4.417,4.958,lime,baseStone,1);
  for(const s of [-1,1]){
   const x=s*2.157;
   cyl(x,2.304,z+.73,.391,4.534,lightStone,12);
   for(let j=0;j<12;j++)at(x,0,z+.731,j*pi/6,()=>{
    cyl(0,2.313,.382,.039,2.807,stone,5);
   });
   for(let y of [.215,.825,3.804,4.337])cyl(x,y,z+.731,.477,.157,baseStone,12);
   relief(x,.981,z+1.167,.315,2.659,6,lime,baseStone);
   a.dome(s*4.128,H+.054,z-1.378,1.175,.857,.11,{gold:false});
   h.panes(s*4.496,.928,z+.035,2,1.667,.628,1.18,brick,true);
   star(s*4.481,2.736,z+.089,.447,lime,ochre);
   cyl(s*6.126,1.852,z-.148,.326,3.711,lightStone,10);
  }
 }
 return {kale:f.sivas,ulu,gok,cifte,sifaiye,buruciye};
}
