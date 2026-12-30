// L01. Şövalyeler devrinin köşeli kütleleri ve kıyı topçuluğuna uyarlanan burçlar.
import {stone,baseStone,oak,timber,brick,iron,umber,black,cream} from '../geometri.mjs';
const {PI:pi,sin,cos,round}=Math,tau=pi*2;
export function rhodes(k,p,h,e,s){
 const {at,box,face,panel,beam,rod,cyl,sphere,rnd}=k;
 const {arch,spandrel}=p;
 const {archWindow,crenels}=h;
 const {honey,gray,pale,russet,chalk,edge,rose,pointed,gable,apse,pier,gateCarving,portal,arcade}=s;
 // Uçları çatallı sekiz köşeli haç ve kalkan kabartması.
 function shield(x,y,z,r,flanked=false){
  at(x,y,z,0,()=>{
   const outline=[[-.803,.878],[.803,.878],[.712,-.201],[.498,-.581],[0,-.918],[-.498,-.581],[-.712,-.201]];
   const point=(j,d,b)=>[outline[j%7][0]*d,outline[j%7][1]*d,b];
   for(let j=0;j<7;j++){
    face(point(j,1,.049),point(j+1,1,.049),[0,0,.049],null,0xb37b47);
    face(point(j,1,.089),point(j+1,1,.089),point(j+1,1.117,.089),point(j,1.117,.089),chalk);
    face(point(j,1.117,-.031),point(j+1,1.117,-.031),point(j+1,1.117,.089),point(j,1.117,.089),baseStone);
   }
   for(let i=0;i<4;i++){
    const q=(x,y)=>[x*cos(i*pi/2)+y*sin(i*pi/2),.108-x*sin(i*pi/2)+y*cos(i*pi/2),.112];
    for(let t of [-1,1])face(q(0,0),q(.284*t,.652),q(0,.479),null,cream);
   }
   if(flanked)for(let t of [-1,1]){
    const part=(x,y,ex,ey,w)=>rod([t*x,y,.113],[t*ex,ey,.113],w,pale,6);
    part(1.025,-.741,1.564,-.47,.114);part(1.564,-.47,1.303,.352,.213);
    part(1.299,.359,.915,.12,.076);part(1.349,.385,.982,.546,.084);
    part(1.614,-.427,1.909,-.757,.074);part(1.517,-.317,1.947,.043,.061);
    part(1.947,.043,1.959,.498,.061);part(1.959,.498,1.698,.702,.074);
    sphere(1.344*t,.577,.133,.252,.276,.189,pale,8,4);
    sphere(1.149*t,.466,.164,.165,.126,.133,pale,6,3);
    sphere(1.241*t,.613,.311,.038,.038,.039,umber,6,3);
   }
  },r);
 }
 // Şevli topçu kulesinin duvarı, hizalı moloz taş sıraları ve dar mazgallar.
 function roundTower(x,z,R,H,kind){
  const palace=kind==='palace',battery=kind==='battery',marine=kind==='marine';
  const N=palace?20:24,foot=R*(battery?1.287:marine?1.133:1.052),top=R*(battery?.868:.953);
  const radius=y=>foot+(top-foot)*y/H;
  const point=(j,r,y)=>[x+r*sin(tau*j/N),y,z+r*cos(tau*j/N)];
  function strip(y,b,m,lo=0,hi=lo,fill=false){
   for(let j=0;j<N;j++){
    const q=(a,k)=>point(j+a,radius(k)+((k===y)?lo:hi),k);
    panel(q(0,y),q(1,y),q(1,b),q(0,b),m);
    if(fill)face(q(0,b),q(1,b),[x,b,z],null,pale);
   }
  }
  strip(0,H,honey);
  strip(.009,.596,baseStone,.116,.081);
  strip(.593,.779,pale,.084,.017);
  const bands=palace?[.384]:battery?[.24,.694]:[.349,.643];
  for(let r of bands){
   const y=r*H;
   strip(y-.067,y+.074,palace?baseStone:brick,.031);
   strip(y+.074,y+.138,palace?pale:baseStone,.044);
  }
  const end=H+(battery?.034:.293),r=radius(end)+(battery?.017:.327);
  if(!battery){
   strip(H-.647,H-.373,baseStone,.042,.145);
   strip(H-.373,H-.106,pale,.143,.33);
   strip(H-.106,end,honey,.33,.327,true);
   for(let j=0;j<N;j++)at(x,0,z,tau*(j+.5)/N,()=>{
    const w=2*top*sin(pi/N);
    box(0,H-.603,top+.026,w*.821,.489,.072,0x735336);
    beam([0,H-.946,top-.028],[0,H-.139,top+.204],w*.382,pale,.241);
   });
  }else strip(H-.12,end,pale,.021,.017,true);
  cyl(x,end+.055,z,r,.122,baseStone,N);
  // Açık seyirdim yeri ve dairesel dendan sırası.
  const n=palace?10:12,merlon=palace?.557:.724;
  for(let j=0;j<n;j++)at(x,end,z,tau*j/n,()=>{
   const a=2*r*sin(pi/n),b=r*cos(pi/n);
   box(0,.182,b-.114,a+.019,.323,.336,honey);
   box(0,.34+merlon/2,b-.125,a*(battery?.711:.593),merlon,.349,honey);
   box(0,.337+merlon,b-.123,a*(battery?.711:.593)+.026,.079,.377,pale);
  });
  for(let y of palace?[.242,.506,.748]:[.284,.54,.822]){
   for(let j=0;j<N;j+=4){
    const i=j+(y>.49&&y<.69?2:0),b=y*H,w=palace?.147:.192,d=palace?.353:.292;
    const q=(a,t)=>point(i+.5+a*w*N/(radius(b)*2*tau),radius(b+t*d)*cos(pi/N)+.019,b+t*d);
    face(q(-1,-1),q(1,-1),q(1,1),q(-1,1),black);
    face(q(-1,-1),q(-1.52,-1.126),q(-1.52,1.126),q(-1,1),0x9d734e);
   }
  }
 }
 function battlement(w,H,n,depth=.497){
  box(0,H-.097,0,w,.198,depth,baseStone);
  for(let j=0;j<n;j++){
   const a=w*((j+.5)/n-.5);
   box(a,H+.273,0,w/n*.593,.571,depth*.922,honey);
   box(a,H+.578,0,w/n*.608,.063,depth,pale);
   beam([a,H-.733,-.026],[a,H-.116,.19],.146,pale,.198);
  }
 }
 function galleryRoom(x,z,w,d,H,along,castle){
  at(x,0,z,along,()=>{
   const inner=d*.5,slabs=[0,1];
   box(0,H*.5,.524,w,H,d-1.048,honey);
   const wallZ=-inner+1.048;
   for(const j of slabs){
    const y=j*H/2;
    box(0,y+.143,-inner+.676,w,.241,1.482,baseStone);
    const n=round((w-.156)/2.14);
    at(0,y+.207,-inner+.224,pi,()=>{
     if(j===0||!castle)arcade(0,0,0,w-.261,H/2-.269,n,true,honey);
     else box(0,H/4,0,w,H/2,.191,honey);
    });
    at(0,y,j===1&&castle?-inner+.116:wallZ-.034,pi,()=>{
     for(let l=0;l<n;l++){
      const u=w*((l+.5)/n-.5);
      if(j===0&&l===1)archWindow(u,.208,.009,.745,1.907,pale,true);
      else if(j===1)pointed(u,.859,.009,.527,1.297,false,baseStone);
     }
    });
   }
   box(0,H-.021,-inner+.397,w,.244,1.081,honey);
   at(0,0,inner+.022,0,()=>{
    for(let y of [.264,H*.49,H-.107])box(0,y,.004,w,.152,.119,castle?baseStone:brick);
    for(let j=0;j<5;j++){
     const a=(j-2)*w/5;
     pointed(a,H*.622,.019,.721,1.703,!castle||j%2===1);
     if(castle)pointed(a,1.04,.031,.315,1.091);
     else archWindow(a,1.032,.042,.514,1.027,pale,false,true);
    }
    if(castle){
     box(0,H+.448,-.078,w,.918,.346,honey);
     battlement(w,H+.972,round(w/.997));
    }
   });
   at(0,0,0,pi/2,()=>gable(0,H+.089,0,d-.199,w-.045,.926,honey,russet,.108));
  });
 }
 function compound(castle){
  const H=castle?7.642:6.818,w=castle?15.273:15.916,d=castle?13.628:16.391;
  const t=castle?3.391:3.027,f=d/2;
  box(0,.079,0,w,.158,d,pale);
  galleryRoom(0,-f+t*.5,w,t,H,pi,castle);
  for(let s of [-1,1])galleryRoom(s*(w-t)*.5,0,d-2*t,t,H,s*pi/2,castle);
  at(0,0,f-t*.5,0,()=>{
   const a=castle?2.558:2.017,r=castle?1.709:1.423,spring=castle?2.477:2.233;
   e.gate(0,0,a,t,spring,r,w,H,true,honey);
   for(let dir of [-1,1]){
    at(0,0,dir*t/2,dir<0?pi:0,()=>{
     for(let s of [-1,1]){
      const x=s*(w*.5-1.131);
      for(let j=0;j<(castle?1:2);j++){
       const u=x-s*j*2.386;
       pointed(u,H*.612,.064,.826,1.681,dir>0);
       archWindow(u,1.011,.051,castle?.338:.724,1.261,baseStone,false,true);
      }
      const L=(w-a-1.231)*.5;
      box(s*(w-L)*.5,H*.51,.032,L,.183,.155,castle?pale:brick);
     }
     if(dir>0){
      gateCarving(0,0,.235,a,spring+r,true);
      if(castle)shield(0,6.219,.266,.536);
     }
    });
   }
   if(castle)battlement(w,H,14,.712);
   else at(0,0,0,pi/2,()=>gable(0,H+.023,0,t,w-.354,.872,honey));
  });
  for(let s of [-1,1]){
   for(let u of [-1,1])at(s*w/2,0,u*(f-t/2),s*pi/2,()=>{
    for(const y of [1.093,H*.58])pointed(0,y,.016,.619,1.371,true);
    if(castle){
     box(0,H+.424,-.088,t,.912,.359,honey);
     battlement(t,H+.912,3);
    }
    else box(0,H*.491,.026,t,.141,.109,brick);
   });
   if(castle){
    roundTower(s*3.447,f+.168,1.472,8.263,'palace');
    for(let u of [-1,1]){
     const x=s*(w/2-.475),z=u*(f-.548);
     box(x,4.536,z,1.226,9.072,1.314,honey);
     crenels(x,z,9.071,1.289,1.423,2,2,.438);
    }
   }
  }
  if(!castle){
   // Küçük şapel taçkapının üstündeki üç taş konsola oturur.
   const F=f+.479;
   box(0,5.018,F,2.848,.264,1.553,baseStone);
   for(let j=-1;j<=1;j++)beam([j*1.026,4.183,f+.032],[j*1.026,4.94,F+.658],.241,pale,.381);
   box(0,6.365,F,2.624,2.554,1.434,pale);
   gable(0,7.576,F,2.703,1.533,1.168,pale);
   pointed(0,5.34,F+.748,1.182,2.133,true);
   for(let s of [-1,1])at(s*1.329,0,F,s*pi/2,()=>pointed(0,5.561,0,.516,1.271));
   e.crosses(0,8.777,F+.632,.613);
  }
 }
 function seaside(){
  e.gate(0,-.653,2.837,2.744,2.148,1.444,7.244,6.669,true,honey);
  for(let s of [-1,1]){
   roundTower(s*3.847,.002,2.124,6.317,'marine');
   at(0,0,-.653+s*1.389,s<0?pi:0,()=>{
    battlement(6.077,6.73,7,.447);
    box(0,5.092,.109,3.682,1.839,.261,baseStone);
    for(const t of [-1,1])box(0,5.092+t*.911,.171,3.932,.125,.201,pale);
    shield(0,5.105,.264,.795,true);
   });
  }
 }
 function nicholas(){
  const N=10,q=(j,r)=>[sin(tau*(j+.5)/N)*r,cos(tau*(j+.5)/N)*r];
  const v=(j,r,y)=>[q(j,r)[0],y,q(j,r)[1]];
  for(let j=0;j<N;j++){
   const a=q(j,5.091),b=q(j+1,5.091);
   panel(v(j,5.984,0),v(j+1,5.984,0),v(j+1,5.091,1.881),v(j,5.091,1.881),honey);
   panel(v(j,5.527,1.045),v(j+1,5.527,1.045),v(j+1,5.432,1.249),v(j,5.432,1.249),brick);
   face(v(j,5.091,1.881),v(j+1,5.091,1.881),[0,1.881,0],null,stone);
   edge(a,b,w=>{
    box(0,1.963,0,w+.145,.202,.481,baseStone);
    for(let s of [-1,1])box(s*w*.32,2.394,-.013,w*.42,.813,.566,honey);
    box(0,2.675,-.012,w*.311,.277,.589,pale);
    if(j%2===0){
     box(0,2.131,-.681,.576,.283,1.681,oak);
     rod([0,2.27,-1.58],[0,2.271,.398],.147,iron,9,.122);
     rod([0,2.27,.394],[0,2.271,.452],.152,iron,9);
     rod([0,2.27,.453],[0,2.271,.469],.092,black,8);
    }
   });
   for(let l=0;l<3;l++){
    const [u,w]=q(j+l/3,5.763+.167*rnd());
    const rx=.411+rnd()*.316,ry=.271+rnd()*.469;
    sphere(u,ry,w,rx,ry,.438+rnd()*.295,l%2?baseStone:gray,7,4);
   }
  }
  at(0,1.853,0,0,()=>roundTower(0,0,2.435,5.483,'watch'));
  portal(0,1.904,2.447,1.015,1.934);
  cyl(0,7.783,0,.546,.176,baseStone,16);
  cyl(0,7.889,0,.48,.054,black,16);
 }
 function church(){
  const D=11.689,f=D/2,w=4.367,t=2.049,H=7.593;
  box(0,H/2,.161,w,H,D,honey);
  gable(0,H,.161,w,D,2.497,honey);
  const front=f+.161,back=-f+.161;
  apse(0,back,2.067,7.036,2.11,5,honey,russet);
  e.crosses(0,10.099,front-.284,.87);
  e.crosses(0,10.099,back+.063,.672);
  portal(0,.078,front+.011,1.835,2.938,true);
  pointed(0,4.444,front+.019,1.973,3.447,true);
  rose(0,8.416,front+.023,.394,7);
  for(let s of [-1,1]){
   const a=s*(w+t)/2,F=front-.197,wall=s*(w/2+t),depth=D-.333;
   box(a,2.301,F-depth/2,t,4.599,depth,honey);
   at(a,0,F-depth/2,s*pi/2,()=>{
    const u=t/2+.146,L=depth/2+.179;
    panel([-L,4.681,u],[L,4.681,u],[L,6.061,-u],[-L,6.061,-u],russet);
    box(0,4.583,u,L*2,.153,.16,timber);
    for(let j of [-1,1]){
     face([j*depth*.5,4.596,-u],[j*depth*.5,4.596,u],[j*depth*.5,6.072,-u],null,honey);
     beam([j*L,4.698,u],[j*L,6.081,-u],.143,pale);
    }
   });
   pier(w*s/2,front,H+.379,.364,.593);
   pier(wall,F,4.964,.318,.61);
   for(let [x,y] of [[w*s/2,H+.317],[wall,4.84]]){
    cyl(x,y+.277,front+.151,.193,.649,pale,6,.034);
    sphere(x,y+.639,front+.151,.073,.089,.074,0xe2bd7d,6,3);
   }
   pointed(a,1.366,F+.021,1.036,2.728,true);
   at(wall,0,F-depth/2,s*pi/2,()=>{
    box(0,.94,.021,depth,.143,.141,brick);
    for(let j=0;j<6;j++)pier((j-2.5)*depth/5,0,4.57,.311,.496);
    for(let j=-2;j<=2;j++){
     const u=j*depth/5;
     pointed(u,1.312,.022,1.039,2.826,true);
     pointed(u,6.045,-t+.027,.62,1.277,false);
    }
   });
   at(a,0,F-depth-.029,pi,()=>pointed(0,1.417,0,1.147,2.667,true));
  }
 }
 function amboise(){
  const H=2.674,D=3.433,start=-3.64;
  for(let s of [-1,1])roundTower(s*5.273,-5.732,2.634,5.508,'battery');
  box(0,H/2,-5.224,7.674,H,3.334,honey);
  at(0,H,-5.224,0,()=>{
   e.gate(0,0,3.036,3.318,1.491,1.423,7.674,4.404,false,honey);
   for(let s of [-1,1])at(0,0,s*1.689,s<0?pi:0,()=>{
    battlement(7.769,4.515,9,.589);
    arch(0,1.493,.114,3.044,1.439,.218,.263,pale,false,false,14);
    for(let side of [-1,1])box(side*1.619,.758,.13,.2,1.516,.236,pale);
    shield(0,3.719,.17,.437);
   });
  });
  // Şevli burçların önüne iki yanı korkuluklu, dört gerçek açıklıklı tabliye.
  at(0,0,start,-pi/2,()=>{
   const span=2.84,n=4,L=n*span;
   for(let j=0;j<=n;j++){
    const a=j*span;
    box(a,1.277,0,.544,2.552,D,honey);
    box(a,.339,0,.648,.679,D+.159,baseStone);
    if(j===n)continue;
    const u=(j+.5)*span;
    spandrel(u,1.129,0,span-.541,1.15,D,honey);
    arch(u,1.115,0,span-.593,1.086,.192,D+.174,pale,false,false,14);
    for(let s of [-1,1])box(u,2.489,D/2*s,span,.116,.213,baseStone);
   }
   box(L/2,H-.117,0,L+.591,.234,D,pale);
   for(let s of [-1,1]){
    box(L/2,H+.191,s*(D/2-.118),L+.579,.412,.265,honey);
    for(let j=0;j<20;j++)box((L+.571)*(j+.5)/20-.286,H+.439,s*(D/2-.118),(L+.571)/20-.012,.149,.346,pale);
   }
  });
 }
 return {'rhodes-palace':()=>compound(true),'marine-gate':seaside,'st-nicholas':nicholas,
  'rhodes-castle-church':church,'rhodes-hospital':()=>compound(false),'amboise-gate':amboise};
}
