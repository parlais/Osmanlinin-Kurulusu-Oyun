// L02. Selanik'in 1430 kuşatmasından önceki mimari katmanları.
import {stone,baseStone,oak,brick,black,cream} from '../geometri.mjs';
const {PI:pi,sin,cos,ceil,round}=Math,tau=pi*2;
export function thessaloniki(k,p,h,e,s){
 const {at,box,face,panel,beam,cyl,rnd}=k;
 const {arch,spandrel,door,lean,roof}=p;
 const {archWindow,crenels,both,belt,panes}=h;
 const {honey,gray,pale,russet,chalk,edge,gable,apse,facetRoof}=s;
 const worn={...brick,base:0xbc7856,tint:0xe6ae94,size:2.682};
 const plain={...stone,base:0xcdb490,tint:0xeddaca,size:2.381};
 // Sığ tuğla sıraları radyal olarak dizilir, derzler ışığa göre değişir.
 function radial(x,y,z,W,H,t,n,mat=brick){
  const q=(j,r)=>[x+(W/2+r)*cos(pi*j/n),y+(H+r)*sin(pi*j/n),z];
  for(let j=0;j<n;j++){
   const c=j%3?mat:worn;
   const uv=[[.042,.06],[.163,.06],[.163,.197],[.042,.197]];
   face(q(j,0),q(j+.936,0),q(j+.936,t),q(j,t),c,uv);
   face(q(j+.936,0),q(j+1,0),q(j+1,t),q(j+.936,t),0xcdac88);
  }
 }
 function doorArch(x,y,z,w,h){
  const rise=w*.556,t=h-rise;
  archWindow(x,y,z,w,h,baseStone,true);
  door(x,y+.094,z+.026,w-.272,t-.206,false,true);
  box(x,y+t-.009,z+.156,w+.487,.162,.367,pale);
  arch(x,y+t,z+.154,w+.152,rise+.062,.217,.267,brick,false,false,10);
  radial(x,y+t,z+.294,w+.148,rise+.059,.211,21);
  for(let s of [-1,1]){
   const a=x+s*(w*.5+.122);
   box(a,y+t*.496,z+.146,.235,t,.291,pale);
   for(let j of [.109,t-.103])box(a,y+j,z+.159,.348,.192,.376,baseStone);
  }
  for(let j=-4;j<=4;j++){
   const t1=j*pi/9,r=w*.386;
   beam([x,y+t+.068,z+.147],[x+r*sin(t1),y+t+.064+r*cos(t1),z+.147],.043,oak);
  }
 }
 function fort(){
  // Heptapyrgion adıyla anılan iç kalede kuzey ve güneyde beşer burç.
  const plan=[
   [-2.51,5.507,3.35,2.42,6.856],[2.288,5.114,2.338,2.471,5.865],
   [6.839,3.293,2.479,2.613,6.699],[7.174,-.857,1.986,2.367,7.222],
   [5.787,-5.091,2.57,3.049,8.229],[1.874,-5.727,2.919,2.781,9.311],
   [-2.453,-5.022,2.332,2.762,7.998],[-6.273,-3.828,2.326,2.618,8.469],
   [-7.416,.263,2.141,2.186,6.995],[-6.427,3.714,2.041,2.097,6.394]
  ];
  for(let j=0;j<10;j++){
   const [x,z,w,d,H]=plan[j],next=plan[(j+1)%10];
   const high=4.446+1.648*(5.951-z)/11.678;
   face([x,.193,z],[next[0],.193,next[1]],[0,.193,0],null,baseStone);
   edge([x,z],next,L=>{
    let start=j===0?1.17:0,end=j===9?1.317:0;
    const width=L-start-end;
    at((start-end)/2,0,0,0,()=>{
     box(0,high/2,0,width,high,.917,plain);
     for(let y of [high*.621,high*.661,high-.128])box(0,y,0,width+.041,.137,.974,brick);
     const count=ceil(width/.837);
     for(let u=0;u<count;u++)box(width*((u+.5)/count-.5),high+.308,.169,width/count*.615,.649,.472,plain);
    });
   });
   at(x,0,z,j===0?0:j===4?.278:j===7?-.267:0,()=>{
    if(j===0){
     e.gate(0,0,1.712,d,1.867,.928,w,H,false,plain);
     panes(0,4.607,d/2+.022,3,.778,.415,1.119,brick,true);
    }else{
     box(0,H/2,0,w,H,d,plain);
     box(0,.318,0,w+.236,.652,d+.226,baseStone);
    }
    const wedge=j===2||j===8;
    if(wedge)at(0,0,0,j===2?pi/2:-pi/2,()=>{
     const q=(a,b)=>[a*d/2,b*H,w/2+(a===0?.929:0)];
     for(let t of [-1,1]){
      panel(q(t,0),q(0,0),q(0,1),q(t,1),plain);
      for(let b of [.237,.538,.889])panel(q(t,b),q(0,b),q(0,b+.023),q(t,b+.023),brick);
     }
     face(q(0,1),q(1,1),q(-1,1),null,pale);
    });
    both(0,0,w,d,(L,s,side)=>{
     if(j===0&&!side)return;
     archWindow(0,H-1.649,.018,.355,.821,brick);
     box(0,H*.507,.037,.111,.542,.081,black);
     for(let l=-1;l<=1;l++)box(l*L*.313,H-.386,.073,.136,.354,.194,baseStone);
    });
    belt(0,0,w,d,[H*.523,H*.559,H-.188],brick,.136);
    if(wedge)crenels(0,0,H,w,d,3,3,.552,true);
    else roof(0,H,0,w+.447,d+.478,j===5?1.248:.897,.083,russet);
   });
  }
  at(0,0,-1.321,0,()=>{
   for(let t of [-1,1]){
    box(t*4.283,1.279,-1.477,.416,2.542,3.568,gray);
    for(let j=0;j<9;j++)box(t*4.284,.172*(j+1),1.966-j*.299,1.275,.344*(j+1),.301,plain);
   }
   box(0,1.386,-2.559,9.095,2.747,2.249,plain);
   box(0,2.734,-2.561,9.291,.201,2.438,pale);
   // İç kaleye çıkan basamaklar ve eğimli avlu.
   for(let j=0;j<9;j++)box(0,.146*(j+1),1.112-.309*j,2.737,.292*(j+1),.314,honey);
  });
 }
 function rotunda(){
  const n=12,r=4.696,w=2*r*sin(pi/n),d=r*cos(pi/n),H=7.878;
  for(let j=0;j<n;j++){
   at(0,0,0,j*tau/n,()=>{
    const wall=(y,H,Z,m,rim=0)=>panel([-w/2-rim,y,Z],[w/2+rim,y,Z],[w/2+rim,y+H,Z],[-w/2-rim,y+H,Z],m);
    wall(0,H,d,worn);
    wall(0,.978,d+.051,baseStone,.029);
    for(let y of [1.053,1.193,5.946,6.089,7.731])wall(y,.108,d+.026,y<5?plain:brick,.029);
    archWindow(0,6.596,d+.036,.298,.563,brick);
    if(j===6)return;
    // Taş söveli kör kemerlerin gerisinde tamburun ikinci katı yükselir.
    box(-w*.5,2.859,d+.021,.412,5.706,.719,worn);
    box(-w*.5,.518,d+.107,.491,1.038,.849,baseStone);
    box(-w*.5,5.692,d+.063,.512,.221,.819,pale);
    spandrel(0,4.631,d+.174,w-.233,.917,.304,worn);
    arch(0,4.631,d+.233,w-.412,.83,.227,.408,brick,false,false,12);
    radial(0,4.631,d+.441,w-.411,.829,.221,17);
    if(j===0){
     doorArch(0,.028,d+.036,1.492,2.578);
     archWindow(0,3.38,d+.019,.526,1.241,pale,false,true);
    }else{
     archWindow(0,2.349,d+.046,.615,1.872,pale,true,true);
     radial(0,3.919,d+.081,.649,.356,.124,9);
    }
    for(let y of [5.754,6.357])box(0,y,d+.069,w+.211,.161,.549,y>6?brick:baseStone);
   });
  }
  cyl(0,7.822,0,r+.116,.182,brick,24);
  facetRoof(0,H,0,r+.336,1.388,32,russet);
  e.crosses(0,H+1.366,0,.691);
  apse(0,-4.295,1.767,4.644,1.109,7,worn,russet,false);
  for(let t of [-1,1]){
   box(t*1.65,2.088,-4.552,.306,4.166,.633,worn);
   box(t*1.65,.378,-4.55,.386,.731,.726,baseStone);
  }
 }
 // Roma kemerindeki mermer kabartma kuşaklarının ritmi.
 function relief(x,y,z,w,h,n,direction){
  at(x,y,z,0,()=>{
   box(0,h/2,0,w,h,.079,baseStone);
   for(let j=0;j<n;j++){
    const a=w*((j+.5)/n-.5),q=(x,y,d)=>[a+x*w/n*direction,y*h,d];
    const pose=sin(j*1.669+y),hi=pose*.142;
    for(let t of [-1,1]){
     face(q(.281*t,.059,.067),q(.08*t,.059,.067),q(0,.442,.111),q(.177*t,.442,.111),0xe1bf8d);
     face(q(.38*t,.608+t*hi,.111),q(.424*t,.519+t*hi,.088),q(.162*t,.573,.082),q(.149*t,.734,.102),chalk);
    }
    face(q(-.279,.277,.124),q(.269,.277,.124),q(.204,.743,.112),q(-.178,.743,.112),0xf0cf9e);
    face(q(-.138,.287,.129),q(-.07,.287,.129),q(.102,.705,.129),null,0xb08759);
    const pt=(i,r)=>q(.031+r*.227*sin(tau*i/7),.818+r*.146*cos(tau*i/7),.148);
    for(let i=0;i<7;i++)face(pt(i,1),pt(i+1,1),q(.031,.821,.189),null,pale);
    if(j%2===0){
     const pt=(i)=>q(-.194+.189*sin(tau*i/9),.486+.17*cos(tau*i/9),.16);
     for(let i=0;i<9;i++)face(pt(i),pt(i+1),q(-.194,.486,.231),null,i%2?0xe8c896:0xe3c092);
    }else face(q(.398,.075,.104),q(.445,.075,.104),q(.495,.954,.104),q(.437,.954,.104),cream);
   }
   for(let t of [0,1])box(0,t*h,.038,w+.037,.086,.152,pale);
  });
 }
 function archOfGalerius(){
  const left=-5.453,mid=1.243,right=6.037;
  for(const [x,w,d,a,b] of [[left,2.447,3.692,4.506,2.394],[mid,2.496,3.692,4.506,2.016],[right,1.486,2.799,3.494,.757]]){
   box(x,.629,0,w+.084,1.263,d+.083,plain);
   box(x,.162,0,w+.296,.339,d+.319,baseStone);
   box(x,a*.5+.444,0,w,a-.871,d,pale);
   for(const y of [.596,1.017,a-.174,a-.056])box(x,y,0,w+.21,.123,d+.201,y===a-.174?baseStone:pale);
   both(x,0,w,d,(span,s,side)=>{
    const L=span-.027,rows=a>4?3:2;
    for(let j=0;j<rows;j++)relief(0,1.227+j*(a-1.553)/rows,.052,L,(a-1.553)/rows-.084,round(L/.532),s);
   });
   box(x,a+b*.5,0,w,b,d-.064,worn);
   for(let j=0;j<5;j++)for(let l=0;l<6;l++){
    const h=.124+Math.floor(rnd()*4)*.103+.177*(1-Math.abs(l-2.5)/3);
    const u=x+w*((j+.5)/5-.5),v=(l-2.5)*(d-.244)/6;
    box(u,a+b+h/2-.029,v,w/5-.019,h,(d-.224)/6,rnd()<.814?worn:plain,(rnd()-.5)*.081);
    if(rnd()<.361)box(u,a+b+h+.019,v,w*.17,.124,d*.123,brick,(rnd()-.5)*.289);
   }
  }
  for(const [a,b,y,d] of [[left+2.447*.5,mid-2.496*.5,4.496,3.641],[mid+2.496*.5,right-1.486*.5,3.501,2.738]]){
   const w=b-a,x=(a+b)/2,r=w*.5;
   arch(x,y,0,w,r,.573,d,worn,false,false,24);
   for(let t of [-1,1])radial(x,y,t*(d/2+.012),w,r,.557,36);
   for(let j=0;j<16;j++){
    const theta=(j+.5)*pi/16,h=(.066+sin(theta)*.47)*(.578+rnd()*.882);
    const p=(u,k,dz)=>[x+(r+.538+k*h)*cos(u*pi/16),y+(r+.538+k*h)*sin(u*pi/16),dz];
    const span=d*.47-rnd()*.17;
    for(let t of [-span,span]){
     panel(p(j,0,t),p(j+1,0,t),p(j+1,1,t),p(j,1,t),worn);
    }
    for(let i of [j,j+1])panel(p(i,0,-span),p(i,1,-span),p(i,1,span),p(i,0,span),brick);
    panel(p(j,1,-span),p(j+1,1,-span),p(j+1,1,span),p(j,1,span),worn);
    if(j>3&&j<13)for(let m=-2;m<=2;m++){
     const [u,v]=p(j+.517,1,0);
     box(u,v+.009,m*span*.369,.297,.133+rnd()*.18,span*.331,rnd()>.221?brick:plain,(rnd()-.5)*.422);
    }
   }
  }
 }
 // Kasnağın kenarları ve yuvarlak pencere kemerleri aynı düşey düzlemde.
 function lantern(x,y,z,r,H,rise,n,tall){
  const width=2*r*sin(pi/n),d=r*cos(pi/n);
  for(let j=0;j<n;j++)at(x,y,z,j*tau/n,()=>{
   panel([-width/2,0,d],[width/2,0,d],[width/2,H,d],[-width/2,H,d],plain);
   const a=width*.536,b=H*(tall?.807:.656),sill=tall?.348:.296;
   archWindow(0,sill,d+.019,a,b,brick,false,true);
   if(tall){
    radial(0,sill+b-a*.483,d+.063,a*1.051,a*.492,width*.114,10);
    beam([-width/2,.091,d],[-width/2,H-.132,d],.111,pale);
    box(0,H*.245,d+.007,width,.076,.047,worn);
   }
  });
  for(let v of [.132,H-.069])cyl(x,y+v,z,r+.078,.141,brick,n);
  // Yarım elipse yakın çokgen kubbe. Mahya çizgileri eteklere doğru açılır.
  const q=(j,t,extra=0)=>{
   const a=tau*j/n,b=pi*t/2;
   return [x+(r+.147+extra)*cos(b)*sin(a),y+H+rise*sin(b)+extra,z+(r+.147+extra)*cos(b)*cos(a)];
  };
  for(let j=0;j<2*n;j++){
   for(let m=0;m<4;m++){
    const a=m/4,b=(m+1)/4,l=j/2,u=(j+1)/2;
    const uv=(i,t)=>[.517+i*(r+.147)*sin(pi/(n*2))*cos(pi*t/2)/2.469,.022+.954*t];
    face(q(l,a),q(u,a),q(u,b),m===3?null:q(l,b),russet,[uv(-1,a),uv(1,a),uv(1,b),uv(-1,b)]);
    if(j%2===0)face(q(l-.032,a,.007),q(l+.032,a,.007),q(l+.032,b,.007),m===3?null:q(l-.032,b,.007),0x923e24);
   }
  }
  cyl(x,y+H,z,r+.162,.108,0xb5522f,n*2);
  e.crosses(x,y+H+rise-.028,z,tall?.791:.582);
 }
 function arm(W,D,H,R,yaw,z=0,front=true){
  at(0,0,z,yaw,()=>{
   box(0,H/2,0,W,H,D,plain);
   belt(0,0,W,D,[.518,2.767,H-.417],brick,.117);
   gable(0,H,0,W,D,R,plain,russet);
   for(let t of [-1,1]){
    if(t<0&&front)continue;
    at(0,0,t*(D/2+.048),t>0?0:pi,()=>{
     panes(0,H-2.044,0,3,W*.202,W*.152,1.78,brick,false,true);
     radial(0,H-1.208,.04,W*.687,1.649,.158,24);
    });
   }
  });
 }
 function sophia(){
  // Kubbeli orta nef iki yandan alçak örtülü dolaşım kollarıyla çevrilir.
  const w=11.158,d=10.287,r=w/2,b=d/2,H=4.984;
  box(0,H/2,0,w,H,d,plain);
  belt(0,0,w,d,[.337,1.481,2.846,4.512],brick,.137);
  roof(0,H,0,w+.523,d+.528,1.699,.217,russet);
  arm(5.211,d+.872,6.354,1.276,0);
  arm(5.203,w+.872,6.305,1.296,pi/2,-.423,false);
  lantern(0,6.879,-.393,2.133,2.629,.773,12,false);
  doorArch(0,.029,b+.507,1.957,3.523);
  apse(0,-b-.282,2.087,5.348,1.543,7,plain,russet,false);
  for(let t of [-1,1]){
   apse(t*3.488,-b+.041,1.209,3.967,.926,5,plain,russet,false);
   at(t*4.066,0,b+.049,0,()=>{
    archWindow(0,1.729,.012,.893,2.262,brick,true,true);
    radial(0,3.553,.046,.958,.467,.197,12);
    for(let side of [-1,1])box(side*.714,2.198,.038,.142,4.372,.181,plain);
   });
   at(t*r,0,0,t*pi/2,()=>{
    for(let j of [-4.237,-3.115,3.268,4.381])archWindow(j,1.477,.039,.546,2.347,brick,true,true);
    panes(t*.423,1.37,.477,3,1.194,.661,1.927,brick,true,true);
    for(let j of [-1,1])box(t*.423+1.842*j,1.969,.478,.236,3.958,.301,plain);
   });
  }
 }
 function basilica(){
  const w=4.487,D=15.847,F=D/2,H=8.65;
  box(0,H/2,0,w,H,D,plain);
  gable(0,H,0,w,D,1.286,plain);
  belt(0,0,w,D,[.35,1.639,3.626,6.149,8.409],brick,.116);
  e.crosses(0,H+1.271,F-.066,.846);
  doorArch(0,.042,F+.03,2.139,3.448);
  for(let y of [4.055,6.647])panes(0,y,F+.033,3,1.111,.753,1.688,brick,true,true);
  const T=1.774;
  for(let t of [-1,1]){
   for(let level=0;level<2;level++){
    const x=w/2+T*level,y=level?3.981:5.982,f=F-.114-level*.117;
    box(t*(x+T/2),y/2,0,T,y,2*f,plain);
    const wall=x+T;
    at(t*wall,0,0,t*pi/2,()=>{
     for(let v of [.379,y-.163])box(0,v,.021,f*2,.167,.119,brick);
     lean(0,y+.097,-T/2,2*f+.391,T+.362,.809,russet);
     const count=level?8:12;
     for(let i=0;i<count;i++){
      const a=(i+.5-count/2)*(f*2/count);
      archWindow(a,level?.892:4.894,.027,level?.864:.598,level?2.518:.91,brick,false,true);
      if(level===1)box(a-f/count,y*.47,.117,.271,y*.935,.294,plain);
     }
    });
    for(let b of [-1,1]){
     const thick=level?2.497:.997;
     face([t*x,y-.029,b*f],[t*(x+T),y-.029,b*f],[t*x,y+.912,b*f],null,plain);
     beam([t*x,y+.912,b*(f+.112)],[t*(x+T+.107),y+.144,b*(f+.112)],.145,pale);
     if(b===1)archWindow(t*(x+T/2),y-thick-.222,b*f+.04,.689,thick,brick,true,true);
    }
   }
   at(t*w/2,0,0,t*pi/2,()=>{
    panes(0,7.015,.023,13,1.193,.646,1.228,brick,false,true);
   });
   doorArch(t*3.311,.041,F-.049,1.331,2.573);
   apse(t*3.113,-F+.294,1.057,4.096,.806,5,plain,russet,false);
  }
  apse(0,-F+.066,2.172,6.517,1.474,7,plain,russet,false);
 }
 function apostles(){
  const w=9.557,d=9.894,f=d/2;
  box(0,1.957,0,w,3.914,d,plain);
  belt(0,0,w,d,[.329,1.397,2.341,3.211],brick,.128);
  roof(0,3.919,0,w+.226,d+.193,1.322,.079,russet);
  arm(3.912,d+.612,5.423,1.287,0);
  arm(3.963,w+.615,5.568,1.213,pi/2,-.012,false);
  doorArch(0,.031,f+.387,1.537,2.863);
  lantern(0,6.125,-.193,1.917,3.648,1.15,12,true);
  for(const t of [-1,1]){
   for(const dir of [-1,1]){
    const x=t*3.372,z=dir*3.517;
    box(x,2.222,z,2.561,4.444,2.489,plain);
    belt(x,z,2.561,2.489,[.428,1.537,3.677,4.248],brick,.141);
    roof(x,4.431,z,3.011,2.997,.616,0,russet);
    lantern(x,4.82,z,1.112,1.778,.773,8,false);
   }
   for(const a of [0,t*pi*.5])at(0,0,0,a,()=>{
    const dz=a===0?f:w/2,dir=a===0?t:1;
    const side=q=>{
     for(const x of [2.732*q,4.037*q]){
      archWindow(x,1.424,dz+.061,.593,1.713,brick,true,true);
      radial(x,2.869,dz+.116,.686,.328,.124,10);
     }
     for(let j of [2.048,3.38,4.686])box(q*j,1.898,dz+.081,.186,3.817,.276,plain);
    };
    side(dir);
    if(a!==0){
     side(-dir);
     panes(0,.915,dz+.341,3,.871,.464,1.619,brick,true,true);
    }
   });
   apse(t*2.836,-f+.047,1.201,3.574,.76,5,plain,russet,false);
  }
  apse(0,-f-.179,1.678,4.887,1.281,5,plain,russet,false);
 }
 return {heptapyrgion:fort,'thess-rotunda':rotunda,'galerius-arch':archOfGalerius,
  'thess-sophia':sophia,'hagios-demetrios':basilica,'thess-apostles':apostles};
}
