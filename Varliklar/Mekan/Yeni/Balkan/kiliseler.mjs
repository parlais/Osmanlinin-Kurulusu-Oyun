// Y05 / 3–4 ve Y06 / 5. Yerel +Z batı cephesi. Yapıların doğu ucu -Z.
// İnce tuğla kemerler cephede, geçitler ve çatı altında gerçek açıklıklar var.
import {stone,baseStone,lightStone,brick,tile,timber,iron,cream} from '../../geometri.mjs';
const {PI:pi,sin,cos}=Math,tau=2*pi;
const sides=[-1,1],terra=0xa33e22,pale=0xf2cf99,dark=0x642b19;
const ashlar={...stone,size:2.03},red={...tile,size:2.26};
export function churches(k,p,h){
 const {at,box,face,panel,beam,cyl,rod,sphere,ring}=k;
 const band=(x,y,z,w,t,d,mat)=>{
  face([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+t,z],[x-w/2,y+t,z],mat,[[.014,.07],[.95,.07],[.95,d],[.014,d]])
 };
 function body(x,z,w,d,H,ys=[]){
  box(x,H/2,z,w,H,d,ashlar);
  box(x,.244,z,w+.108,.486,d+.11,baseStone);
  for(const y of ys){
   box(x,y,z,w+.043,.109,d+.045,brick);
   box(x,y+.124,z,w+.036,.045,d+.037,terra)
  }
  box(x,H-.144,z,w+.147,.17,d+.145,brick);
  box(x,H-.037,z,w+.236,.105,d+.237,lightStone);
 }
 // Düz kemer bezemesinin üst yayları. Gövdede kademeli iki ayrı renk şeridi.
 function arc(x,y,z,r,rise,t,mat,alt=mat,pointed=false,n=10){
  const point=(i,q)=>{
   const a=i*pi/n;
   return [x-(r+q)*cos(a),y+(rise+q)*sin(a)*(pointed?1-.29*Math.abs(cos(a)):1),z]
  };
  for(let i=0;i<n;i++)
   face(point(i,0),point(i+1,0),point(i+1,t),point(i,t),i%2?alt:mat,[[0,0],[.21,0],[.21,.06],[0,.06]]);
 }
 function relief(x,y,z,w,H,inner=true,deep=false){
  const r=w*.43,v=y+H-r;
  arc(x,v,z+.056,r,r,.103,terra,pale);
  arc(x,v,z+.062,r-.115,r-.115,.061,brick);
  for(const s of sides)band(x+s*(r+.049),y,z+.052,.104,v-y,.91,brick);
  if(inner)h.archWindow(x,y+H*.234,z+.037,w*.243,H*.548,brick,deep);
 }
 // Maşa ve mahya süsleri dahil kırmızı kiremit, kalkan duvarları taş.
 function gable(x,y,z,w,d,rise,front=true){
  const a=w/2,b=d/2,W=a+.159,D=b+.158;
  for(const s of sides){
   face([x-a,y-.01,z+s*b],[x+a,y-.01,z+s*b],[x,y+rise,z+s*b],null,ashlar,[[0,0],[1,0],[.5,.72]]);
   panel([x+s*W,y,z+D],[x+s*W,y,z-D],[x,y+rise,z-D],[x,y+rise,z+D],red);
   box(x+s*W,y-.027,z,.085,.108,d+.37,timber);
   if(front)band(x,y+.114,z+s*(b+.035),w*.829,.092,.063,brick);
   // Çatı yüzeyini kenetleyen sırt kiremitleri tepeden saçağa iner.
   const n=Math.ceil(d/.536);
   for(let i=1;i<n;i++){
    const Z=z+D*(2*i/n-1);
    beam([x+s*W,y+.008,Z],[x,y+rise+.014,Z],.038,0xaa4c29)
   }
   for(const t of sides)rod([x+t*W,y,z+s*D],[x,y+rise,z+s*D],.074,terra,6);
  }
  rod([x,y+rise+.026,z-D-.069],[x,y+rise+.026,z+D+.069],.119,terra,7);
  if(rise>2)for(let i=0;i<14;i++){
   const Z=z+D*(i/7-1);
   rod([x,y+rise+.028,Z],[x,y+rise+.028,Z+.226],.136,0xc96132,7,.122)
  }
 }
 // Ana ve ikincil tamburların pencereleri sekiz yüzün merkezine oturur.
 function dome(x,y,z,r,H,rich=false){
  at(x,y,z,0,()=>{
   const count=8,a=r*cos(pi/count),w=2*r*sin(pi/count);
   at(0,0,0,pi/count,()=>{
    cyl(0,H*.5,0,r,H,ashlar,count);
    for(const u of [.032,.102,.937,.98])cyl(0,H*u,0,r+.042,.078,u<.08?baseStone:brick,count)
   });
   for(let i=0;i<count;i++)at(0,0,0,i*tau/count,()=>{
    const rise=w*.38,spr=H*.896-rise;
    arc(0,spr,a+.042,w*.387,rise,.083,terra,pale,false,8);
    band(-w*.469,H*.084,a+.031,w*.078,spr-H*.084,.882,brick);
    if(rich)arc(0,spr,a+.051,w*.303,rise-w*.083,.059,brick,brick,false,8);
    h.archWindow(0,H*.156,a+.006,w*(rich?.342:.381),H*.58,brick,false)
   });
   const R=r+.17,T=.578*r,n=rich?24:16;
   const pt=(i,t)=>[R*cos(t)*sin(tau*i/n),H+T*sin(t),R*cos(t)*cos(tau*i/n)];
   for(let i=0;i<n;i++){
    const l=pt(i,0),u=pt(i+1,0),v=pt(i,.763),w0=pt(i+1,.763),top=[0,H+T+.061,0];
    face(l,u,w0,v,red,[[0,0],[.246,0],[.208,.444],[.053,.444]]);
    face(v,w0,top,null,red,[[0,.445],[.19,.445],[.095,.837]]);
    if(i%2===0){
     beam(l,v,.043,terra);beam(v,top,.037,terra)
    }
   }
   cyl(0,H-.006,0,R+.025,.083,dark,n);
   cyl(0,H+T+.079,0,.16,.143,iron,6,.062);
   sphere(0,H+T+.201,0,.066,.115,.066,0xaf8054,6,3)
  })
 }
 function apse(x,z,r,H,deep=false){
  at(x,0,z,pi,()=>{
   const n=5,a=r*cos(pi/(2*n)),b=r*sin(pi/(2*n));
   for(let i=-2;i<=2;i++)at(0,0,0,i*pi/n,()=>{
    const L=[-b,0,a],R=[b,0,a],u=[-b,H,a],v=[b,H,a];
    panel(L,R,v,u,ashlar);
    const A=[-b*1.095,H+.074,a*1.095],B=[b*1.095,H+.074,a*1.095],T=[0,H+r*.63,0];
    face(A,B,T,null,red,[[0,0],[.464,0],[.235,.673]]);
    beam(A,T,.058,terra);
    beam(A,B,.096,terra);
    box(0,.237,a,b*2+.03,.472,.107,baseStone);
    for(let y of [H*.233,H*.533,H-.163])band(0,y,a+.019,2*b,.096,.326,brick);
    relief(0,H*.245,a,b*1.813,H*.601,!(i%2),deep&&i===0)
   });
   face([-r,H-.23,0],[r,H-.23,0],[0,H+r*.63,0],null,ashlar)
  })
 }
 function petrus(){
  body(0,0,6.819,6.244,4.443,[.677,1.826,3.919]);
  gable(0,4.431,0,6.819,6.244,1.159);
  for(const s of sides)at(s*3.411,0,0,s*pi/2,()=>{
   for(let i=-1;i<=1;i++){
    const x=i*2;
    relief(x,1.958,0,1.951,2.016,true,true);
    // İki örgü bordürü arasındaki mermer baklavalar.
    band(x,.774,.033,1.731,.998,.776,brick);
    for(let t=-1;t<=1;t++){
     const a=x+t*.508,b=1.283;
     for(const f of sides)for(const u of sides)
      beam([a,b+f*.392,.069],[a+u*.267,b,.069],.073,cream);
     face([a-.153,b,.094],[a,b+.223,.094],[a+.153,b,.094],[a,b-.223,.094],null,pale)
    }
   }
   for(let i=0;i<=3;i++){
    const x=i*2-3;
    box(x,2.185,.064,.206,3.428,.111,lightStone);
    box(x,2.194,.119,.067,3.336,.039,brick)
   }
  });
  for(const s of sides)at(0,0,3.122*s,s>0?0:pi,()=>{
   if(s<0)for(const f of sides)relief(f*2.526,.782,0,1.343,3.258,true,true);
   h.archWindow(0,4.611,.011,.216,.553,brick);
  });
  box(0,5.074,0,3.336,.91,3.196,ashlar);
  box(0,5.529,0,3.428,.114,3.283,brick);
  dome(0,5.551,0,1.624,2.301,true);
  apse(0,-3.079,1.698,3.923,true);
  // Ana kapı batıya, narteksin dış açıklığı güneye bakar.
  p.door(0,.128,3.121,1.297,2.254,false,true);
  p.arch(0,2.377,3.25,1.545,.628,.193,.189,lightStone,true);
  box(0,.081,4.237,6.926,.16,2.321,baseStone);
  const z=5.136;
  for(const s of sides){
   const x=s*2.751;
   box(x,1.451,z,1.364,2.84,.478,ashlar);
   box(x,2.887,z,1.412,.11,.568,brick);
   relief(x,.318,z+.24,1.012,2.372,false);
   if(s<0)box(-3.192,1.544,4.134,.448,2.851,2.128,ashlar);
   else at(3.191,.081,4.095,pi/2,()=>{
    h.passage(0,0,1.619,.419,1.919,.722,lightStone,true);
    box(0,2.877,0,2.237,.213,.444,stone)
   });
   at(s*3.421,0,4.107,s*pi/2,()=>{
    if(s<0)relief(0,.324,0,1.591,2.386,true);
    box(0,3.062,0,2.373,.172,.168,brick)
   })
  }
  for(const x of [-1.013,1.013])p.column(x,.14,z,1.922,.19);
  for(const [x,w] of [[0,1.814],[-1.597,.881],[1.597,.881]]){
   p.spandrel(x,2.033,z,w,.686,.42,ashlar);
   p.arch(x,2.033,z,w-.061,.665,.161,.56,lightStone,true);
  }
  box(0,2.919,z,6.82,.204,.44,brick);
  box(0,3.085,z,6.947,.146,.532,lightStone);
  p.lean(0,3.154,4.235,7.08,2.597,.782);
  for(let i=-7;i<=7;i++)beam([i*.448,3.153,5.527],[i*.448,3.944,2.942],.049,terra);
  for(const s of sides)face([s*3.405,3.034,5.341],[s*3.405,3.034,3.049],[s*3.405,3.851,3.049],null,ashlar)
 }
 function gracanica(){
  const a=4.5,b=5.166;
  body(0,0,2*a,2*b,5.609,[.834,2.91,5.109]);
  // Ana kütleye oturan iki katlı haçın kolları.
  for(const s of sides){
   for(const f of sides){
    const x=s*3.021,z=f*3.622;
    p.roof(x,5.644,z,3.262,3.444,.754,.118,red);
    box(x,6.186,z,1.876,1.193,1.876,ashlar);
    box(x,6.78,z,2.032,.128,2.044,brick);
    dome(x,6.854,z,.921,2.417)
   }
  }
  for(const [yaw,w,d] of [[0,4.684,b*2],[pi/2,4.802,a*2]])at(0,0,0,yaw,()=>{
   // Özdeş örtü kollarının taş alınları karşılıklı aynı düzlemde kalır.
   const H=yaw?7.185:7.207;
   box(0,(H+5.454)/2,0,w,H-5.454,d+.023,ashlar);
   box(0,H-.128,0,w+.112,.145,d+.09,brick);
   gable(0,H,0,w,d,1.222,false);
   for(const s of sides)at(0,0,s*d/2,s>0?0:pi,()=>{
    for(const t of sides){
     box(t*w*.464,3.668,.07,.233,6.928,.149,ashlar);
     box(t*w*.464,3.814,.146,.074,6.404,.044,brick);
     box(t*w*.464,5.589,.109,.31,.147,.251,lightStone)
    }
    arc(0,5.778,.127,2.038,1.847,.118,brick,pale,false,14);
    arc(0,5.778,.129,1.883,1.695,.078,terra,terra,false,14);
    for(let i=-1;i<=1;i++)h.archWindow(i*.66,4.53,.122,.429,i===0?2.393:1.827,brick,false);
    for(let t of sides)relief(t*(yaw?3.657:3.37),.912,0,yaw?2.263:1.656,4.178,true);
    if(yaw)for(const i of [-1,0,1])relief(i*1.307,1.024,0,1.193,2.933,true);
   })
  });
  box(0,8.752,0,3.53,1.765,3.53,ashlar);
  for(const y of [8.546,9.003,9.501])box(0,y,0,3.683,.126,3.683,brick);
  dome(0,9.654,0,1.671,3.363,true);
  for(const s of sides)apse(2.991*s,-b+.025,1.178,4.537);
  apse(0,-b+.028,1.749,5.439,true);
  // Açık revak, daha geç kapatılmış dış narteksin yerini gösterir.
  box(0,.116,6.215,6.719,.232,2.273,baseStone);
  p.door(0,.217,b,1.275,2.214,false,true);
  p.arch(0,2.572,b+.12,1.584,.651,.202,.198,brick,true);
  const P=7.076;
  for(const s of sides){
   const x=s*3.014;
   box(x,1.843,P,.54,3.492,.513,ashlar);
   box(x,.327,P,.688,.373,.645,baseStone);
   at(x,.216,6.142,s*pi/2,()=>{
    h.passage(0,0,1.529,.471,2.166,.716,brick,true,ashlar);
    box(0,3.143,0,2.111,.312,.466,brick)
   });
   p.column(s*1.013,.195,P,2.199,.188)
  }
  for(const x of [-1.972,0,1.972]){
   p.spandrel(x,2.39,P,1.981,.807,.408,ashlar);
   p.arch(x,2.39,P,1.821,.819,.131,.552,brick,true,false,10)
  }
  box(0,3.47,P,6.496,.257,.53,brick);
  box(0,3.616,P,6.638,.115,.605,lightStone);
  p.lean(0,3.63,6.315,6.903,2.666,.832);
  for(const s of sides){
   face([3.249*s,3.498,7.309],[3.249*s,3.498,5.123],[3.249*s,4.363,5.123],null,ashlar);
   for(let i=0;i<6;i++)beam([s*(.239+i*.58),3.637,7.632],[s*(.239+i*.58),4.474,5.002],.057,terra)
  }
  h.steps(0,0,7.357,2.079,.221,2,.229)
 }
 // Y06. Sonradan yapılmış barok kule yerine küçük, payandalı bir nef.
 function gothicWindow(x,y,z,w,H){
  const r=w/2,spr=y+H-w*.757;
  band(x,y,z+.062,w,spr-y,.787,0x292727);
  for(let i=0;i<12;i++){
   const a=j=>[x-r*cos(j*pi/12),spr+w*.757*sin(j*pi/12)*(1-.29*Math.abs(cos(j*pi/12))),z+.062];
   face([x,spr-.012,z+.062],a(i),a(i+1),null,0x292727)
  }
  for(const s of sides){
   const u=x+s*(r+.071);
   box(u,(spr+y)/2,z+.093,.152,spr-y,.156,lightStone);
   box(u,(spr+y)/2,z+.173,.043,spr-y,.045,baseStone);
   arc(x+s*w*.225,spr-.238,z+.16,w*.193,w*.29,.067,lightStone,lightStone,true,8);
   for(let i=0;i<6;i++){
    const v=y+.022+i*(spr-y-.321)/6,dx=w*.182;
    for(let t of sides)beam([x+s*w*.226-dx*t,v,z+.099],[x+s*w*.226+dx*t,v+.309,z+.099],.018,0x706454)
   }
  }
  p.arch(x,spr,z+.074,w,w*.757,.128,.177,lightStone,false,true,12);
  arc(x,spr,z+.176,r+.082,w*.757+.082,.054,baseStone,baseStone,true);
  box(x,(y+spr-.172)/2,z+.109,.099,spr-y-.169,.119,lightStone);
  for(let i=0;i<3;i++){
   const a=tau*i/3;
   ring(x+sin(a)*w*.117,spr+w*.227+cos(a)*w*.117,z+.131,w*.11,.027,lightStone,9,3,'xy')
  }
  box(x,y,z+.109,w+.456,.105,.291,lightStone)
 }
 function buttress(x,z,yaw){
  at(x,0,z,yaw,()=>{
   const ramp=(y0,y1,t,b)=>{
    const pt=(s,y,d)=>[s*.343,y,d];
    for(let s of sides)panel(pt(s,y0,-.072),pt(s,y0,b),pt(s,y1,t),pt(s,y1,-.072),ashlar);
    panel(pt(-1,y0,b),pt(1,y0,b),pt(1,y1,t),pt(-1,y1,t),lightStone);
    beam(pt(-1,y0,b),pt(1,y0,b),.088,baseStone)
   };
   box(0,.347,.399,.752,.694,.937,baseStone);
   box(0,1.387,.318,.659,1.417,.804,ashlar);
   ramp(2.066,2.545,.445,.756);
   box(0,3.37,.153,.622,1.656,.592,ashlar);
   ramp(4.142,4.773,.021,.489)
  })
 }
 function majs(){
  const a=2.878,b=3.95,H=5.355;
  body(0,0,2*a,2*b,H,[1.866,3.318,5.063]);
  gable(0,H,0,2*a,2*b,3.391,false);
  for(let t of sides){
   at(t*a,0,0,t*pi/2,()=>{
    for(const x of [-1.853,1.853])gothicWindow(x,1.801,0,1.046,2.802);
    for(const x of [-3.557,0,3.557])buttress(x,0,0);
   });
   beam([t*a,H+.096,b+.119],[0,8.807,b+.119],.143,lightStone);
   buttress(t*2.577,b,0)
  }
  // Kırıklı doğu korosunun her penceresini iki kademeli payanda çevirir.
  const r=2.372,dist=r*cos(pi/8),hw=r*sin(pi/8);
  at(0,0,-b+.025,pi,()=>{
   for(let i=0;i<4;i++)at(0,0,0,(i-1.5)*pi/4,()=>{
    const L=[-hw,0,dist],R=[hw,0,dist],U=[hw,4.549,dist],V=[-hw,4.549,dist];
    panel(L,R,U,V,ashlar);
    box(0,.193,dist,2*hw,.386,.096,baseStone);
    for(const y of [1.426,3.27,4.423])band(0,y,dist+.02,2*hw,.106,.123,brick);
    gothicWindow(0,1.504,dist,.85,2.445);
    const u=[-hw*1.087,4.629,dist*1.087],v=[hw*1.087,4.629,dist*1.087],t=[0,7.587,0];
    face(u,v,t,null,red,[[0,0],[.912,0],[.46,1]]);
    beam(u,v,.131,timber);
    beam(u,t,.114,terra);
    box(0,4.52,dist,hw*2,.15,.196,lightStone);
   });
   for(let i=-1;i<=1;i++)at(0,0,0,i*pi/4,()=>buttress(0,r-.063,0))
  });
  // Yivli giriş ve yonca göz. Kapı iki kanatlı, dış kademeler sivri kemerli.
  p.door(0,.239,b,1.454,2.325,false,true);
  const spr=2.567;
  for(let i=0;i<4;i++){
   const r=.784+i*.15,d=b+.209-i*.047;
   p.arch(0,spr,d,2*r,1.079+i*.189,.139,.167,i%2?lightStone:baseStone,false,true,14);
   for(const s of sides){
    cyl(s*(r+.074),1.386,d,.107,spr-.157,i%2?lightStone:baseStone,7);
    box(s*(r+.074),.324,d,.212,.526,.203,baseStone)
   }
  }
  for(let i=0;i<3;i++){
   const t=i*tau/3;
   ring(sin(t)*.116,3.179+cos(t)*.12,b+.159,.114,.043,lightStone,10,4,'xy')
  }
  h.steps(0,0,b+.244,1.974,.236,2,.244);
  h.archWindow(0,5.937,b+.044,.197,.725,baseStone);
  band(0,7.174,b+.023,2.262,.096,.063,brick);
  // Haç biçimli küçük mahya taşı, apsiste ayrı bir kule yok.
  box(0,8.842,b,.332,.287,.349,baseStone);
  box(0,9.28,b,.128,.694,.14,lightStone);
  box(0,9.357,b,.566,.13,.14,lightStone);
  for(const [x,y] of [[-.284,9.357],[.284,9.357],[0,9.604]])sphere(x,y,b,.098,.099,.092,lightStone,7,4)
 }
 return {'nikopol-peter':petrus,'kosova-gracanica':gracanica,'mohac-church':majs}
}
