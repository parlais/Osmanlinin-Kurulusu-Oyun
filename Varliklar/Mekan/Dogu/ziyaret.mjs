// G02. İlk sıra 1534'e giriş, ikinci sıra kış aylarındaki imar.
// İki tarihte de avlu, mihver ve kabir yerleri aynı koordinatları korur.
import {oak,boards,timber,slate} from '../geometri.mjs';
import {pi,sin,cos,row,sides,honey,baked,pale,russet,shade} from '../Irak/bezeme.mjs';
import {sand,warm,turquoise,glaze} from './ortak.mjs';

function court(k,p,a){
 const {box,at,beam,cyl,face,pick,rnd}=k;
 function pavement(w,d){
  box(0,.066,0,w,.132,d,{...pale,size:3.9});
  for(const s of sides){
   for(const x of [.459,.573])box(s*(w/2-x),.134,0,.062,.013,d-.827,warm);
   for(const z of [.459,.573])box(0,.134,s*(d/2-z),w-.819,.013,.069,warm)
  }
 }
 // Sökülmüş duvar yüzeyi. Yeni evre aynı eksende tam bir duvara oturur.
 function wall(cx,cz,len,rot,peak,dead=false,d=.438){
  at(cx,.131,cz,rot,()=>{
   if(!dead){
    box(0,peak*.5,0,len,peak,d,honey);
    box(0,peak+.038,0,len+.071,.097,d+.129,pale);
    box(0,.089,0,len+.027,.178,d+.075,baked);
    row(Math.max(2,Math.floor(len/1.34)),len,x=>{
     box(x,peak/2,.073,.17,peak+.063,d+.177,baked);
     box(x,peak+.081,.073,.233,.109,d+.235,pale)
    });
    return
   }
   const n=Math.ceil(len/.523);
   row(n,len,(x,i)=>{
    const h=.177+peak*(.41+.31*cos(.43*i)+rnd()*.241);
    box(x,h*.5,0,len/n+.007,h,d,sand);
    box(x,h+.044,(rnd()-.5)*.13,len/n*.947,.116,d*.988,pick([baked,pale,honey]),(rnd()-.5)*.127);
    if(i%2===0)rubble(x,.002,-.423,2,.361)
   });
  })
 }
 function rubble(x,y,z,n,spread){
  for(let i=0;i<n;i++){
   const u=x+(rnd()-.5)*spread,v=z+(rnd()-.5)*spread;
   const h=.077+rnd()*.179;
   box(u,y+h*.5,v,.149+rnd()*.237,h,.153+rnd()*.211,pick([honey,baked,sand,russet,pale]),rnd()*pi);
  }
 }
 function portico(x,z,angle,w,n,dead=false,cups=false,tiles=false){
  at(x,.132,z,angle,()=>{
   const span=w/n;
   const intact=dead?Math.max(1,Math.floor(n*.556)):n;
   for(let j=0;j<=n;j++){
    const cx=(j-n/2)*span;
    const h=j<=intact?1.361:.29+rnd()*.968;
    box(cx,h*.5,.066,.229,h,.286,honey);
    box(cx,.113,.066,.306,.226,.355,baked);
    box(cx,h-.048,.066,.363,.121,.361,pale);
    if(j>intact)rubble(cx,0,.317,5,.821)
   }
   row(n,w,(cx,i)=>{
    if(i<intact){
     at(cx,0,.212,0,()=>a.arch(span,2.071,.728,.322,6,.087));
     box(cx,2.224,-.593,span,.133,1.981,honey);
     box(cx,2.307,-.593,span,.073,2.046,pale);
     box(cx,1.091,-1.384,span,2.185,.312,sand);
     a.blind(cx,.173,-1.214,.577,1.367,true);
     if(cups)a.dome(cx,2.337,-.562,Math.min(.733,span*.471),.508,honey,false);
     if(tiles)a.band(cx,2.203,.426,span,.17,4);
    }else wall(cx,-1.384,span,0,1.247,true,.318);
   })
  })
 }
 function domedHall(x,z,w,h,r,material=turquoise){
  at(x,.132,z,0,()=>{
   box(0,h/2,0,w,h,w,sand);
   box(0,.144,0,w+.113,.288,w+.113,baked);
   box(0,h-.073,0,w+.137,.138,w+.137,baked);
   box(0,h+.021,0,w+.211,.101,w+.211,pale);
   a.sidesOf(0,0,0,w,w,(i,len)=>{
    if(i===0){
     a.iwan(0,0,.442,2.175,h-.517,.428,{n:1,bright:true,stars:false});
     a.band(0,h-.641,.516,1.931,.178,6);
    }else a.opening(0,.573,.015,.716,1.322,{pointed:true,grill:true,frame:baked,rim:false});
    for(const s of sides){
     a.blind(w*.363*s,.543,.035,.411,1.459,true);
     box(w*.451*s,h*.5,.018,.144,h,.159,baked)
    }
    if(material===turquoise)a.band(0,h-.251,.022,w,.262,12);
    else a.fret(0,h-.331,.018,w,.283,6)
   });
   a.polygon(0,h+.057,0,r*1.139,.241,8,baked,r*1.05);
   a.polygon(0,h+.291,0,r*1.049,.695,16,honey);
   a.around(0,h+.29,0,r*1.049,16,(i,w)=>{
    if(i%2===0)a.blind(0,.055,.012,w*.348,.49,true);
    else a.diamond(0,.304,.022,w*.45,.411,material===turquoise?glaze:shade)
   });
   a.polygon(0,h+.959,0,r*1.071,.126,16,pale);
   a.dome(0,h+1.079,0,r*1.041,r*.969,material)
  })
 }
 function wreck(x,z,w,h,halfDome){
  at(x,.132,z,0,()=>{
   const edge=w*.5;
   box(0,.096,0,w+.093,.192,w+.093,baked);
   a.sidesOf(0,0,0,w,w,(i,len)=>{
    if(i===0){
     a.passage(0,0,-.267,w,h,.562,1.248,2.154,.746,honey,pale);
     a.fret(0,h-.274,.043,w-.081,.225,6);
     for(const s of sides)a.blind(1.282*s,.348,.044,.512,1.677,true)
    }else if(i===1&&!halfDome){
     wall(0,-.271,w-.48,0,h-.291,true,.54);
     return
    }else{
     box(0,h*.5,-.27,w,h,.54,sand);
     a.fret(0,h-.286,.026,w-.064,.269,6);
     for(const s of sides)a.blind(s*.773,.774,.037,.506,1.381,true)
    }
    row(9,w,(u,j)=>{
     const v=h+.065+rnd()*.191;
     if((i+j)%3!==0)box(u,(h+v)*.5,-.27,w/9,v-h,.542,pick([honey,baked,pale]));
    })
   });
   // Mukarnas kasnağının parçalı sıraları ve sıvası dökülen örtü.
   for(let j=0;j<2;j++){
    const r=edge-.037-.187*j;
    a.around(0,h+.389*j,0,r,16,(i,width)=>{
     if(i>0&&i<5+j||!halfDome&&i>9-j&&i<12+j)return;
     box(0,.175,-.208,width*.926,.381,.294,baked);
     a.cell(width,.474,.319,true)
    })
   }
   if(halfDome){
    const q=(i,j,r)=>[(edge-.455-r)*cos(j*pi/14)*sin(i*pi/10),h+.72+(1.462-r)*sin(j*pi/14),(edge-.455-r)*cos(j*pi/14)*cos(i*pi/10)];
    const limit=i=>i>=5&&i<=16?4+(i%3):0;
    for(let i=5;i<=16;i++)for(let j=0;j<limit(i);j++){
     for(const d of [0,.164])face(q(i,j,d),q(i+1,j,d),q(i+1,j+1,d),q(i,j+1,d),d?russet:honey);
     if(j+1===limit(i))face(q(i,j+1,0),q(i+1,j+1,0),q(i+1,j+1,.164),q(i,j+1,.164),pale);
     for(const s of sides)if(limit(i+s)<=j){
      const e=i+(s>0?1:0);
      face(q(e,j,0),q(e,j+1,0),q(e,j+1,.164),q(e,j,.164),baked)
     }
    }
   }
   rubble(edge-.194,.01,edge+.499,16,1.27);
   rubble(.258,.205,.351,12,1.833)
  })
 }
 function scaffold(x,z,angle,w){
  at(x,.133,z,angle,()=>{
   for(const t of sides){
    row(4,w,(u,i)=>{
     cyl(u,1.826,.428*t,.058,3.653,oak,7);
     if(i<3)beam([u,.183,.428*t],[u+w/4,2.438,.428*t],.071,timber);
    });
    for(const y of [.245,1.386,2.602,3.346])box(0,y,.428*t,w,.082,.084,oak);
   }
   for(const y of [1.479,2.684])for(const s of sides)box(0,y,s*.182,w,.085,.333,boards)
  })
 }
 return {pavement,wall,rubble,portico,domedHall,wreck,scaffold}
}

// G02 / 1 ve 4. Medresenin yıkık avlu duvarları aynı çizgide yükselir.
export function azam(k,p,a,id){
 const old=id.endsWith('-old');
 const {pavement,wall,rubble,portico,domedHall,wreck}=court(k,p,a);
 pavement(14.272,13.546);
 for(const s of sides){
  wall(s*4.181,6.434,5.533,0,1.361,old);
  wall(s*6.848,4.899,2.953,s*pi/2,1.366,old);
  wall(s*6.848,-4.755,3.531,s*pi/2,1.476,old);
  portico(s*5.067,.115,-s*pi/2,7.052,4,old,!old);
 }
 wall(0,-6.437,13.731,pi,1.799,old);
 if(old){
  wreck(-2.445,-3.142,4.183,2.834,true);
  portico(2.172,-1.641,0,4.267,3,true);
  rubble(1.432,.136,-.52,29,2.155);
  rubble(-1.438,.136,4.684,18,1.447);
  for(const s of sides)wall(s*1.373,6.22,.921,0,1.462,true,.941);
 }else{
  domedHall(-2.445,-3.142,4.183,3.182,1.791);
  domedHall(2.055,-3.327,4.307,2.779,1.63,slate);
  portico(2.055,.628,0,4.318,3,false,false,true);
  a.iwan(0,.131,6.824,3.089,3.128,.941,{through:true});
  a.band(0,3.076,6.891,2.891,.232,9);
 }
}

// G02 / 2 ve 5. Türbe ve kısa bir revak. 1574’teki büyük cami burada yok.
export function gilani(k,p,a,id){
 const old=id.endsWith('-old');
 const {pavement,wall,rubble,portico,domedHall,wreck}=court(k,p,a);
 pavement(11.558,9.387);
 wall(0,-4.395,11.241,pi,1.353,old);
 for(const s of sides){
  wall(s*5.458,-.138,8.753,s*pi/2,1.276,old);
  wall(s*3.271,4.363,4.672,0,.822,old)
 }
 if(old){
  wreck(-1.922,-1.313,4.687,3.346,false);
  wall(2.437,-3.057,4.176,pi,2.28,true,.715);
  wall(4.167,-1.376,2.665,pi/2,1.733,true,.628);
  rubble(2.217,.136,-1.643,39,2.921);
  rubble(-3.938,.136,2.782,19,1.606)
 }else{
  domedHall(-1.922,-1.313,4.687,3.594,2.083);
  portico(2.812,-1.949,0,4.566,4,false,true,true);
  a.passage(0,.131,4.273,2.509,2.475,.673,1.323,2.029,.707,honey,pale);
  a.fret(0,2.467,4.643,2.427,.195,6);
 }
}

// G02 / 3 ve 6. İki kubbe 1520'de de var. Yeni evrede yalnız çevre
// revakları, duvarlar ve taçkapı tamamlanır, üst örtü altın kaplanmaz.
export function kazim(k,p,a,id){
 const old=id.endsWith('-old');
 const {pavement,wall,rubble,portico,domedHall,scaffold}=court(k,p,a);
 pavement(15.593,13.431);
 for(const s of sides){
  domedHall(s*2.029,-2.076,4.017,3.343,1.814);
  portico(s*5.783,.128,-s*pi/2,10.736,6,old,false,!old);
  wall(s*4.492,6.386,5.862,0,1.281,old);
  wall(s*6.344,-5.666,2.256,pi,1.892,old)
 }
 portico(0,-4.357,0,10.632,6,false,false,!old);
 if(old){
  scaffold(1.039,1.237,0,5.643);
  scaffold(5.103,3.085,-pi/2,4.751);
  rubble(3.242,.136,4.169,27,1.614);
  for(const s of sides)wall(s*1.438,6.207,.782,0,1.239,true,.694)
 }else{
  a.iwan(0,.132,6.597,3.252,3.492,.856,{through:true});
  a.band(0,3.449,6.667,3.013,.248,9);
  for(const s of sides)portico(3.755*s,4.599,pi,4.241,3,false,false,true)
 }
}
