// K01. Malta, Mayıs 1565. Kireçtaşı yüzlerde alçak eğimli şevler,
// teraslar, düşey mazgal aralıkları ve düz damlar.
import {stone,baseStone,lightStone,boards,oak,timber,brick,tile,iron,black,brass} from '../geometri.mjs';
const {PI:pi,sin,cos,hypot,ceil,atan2}=Math,tau=pi*2;
export function malta(k,p,h,e,s,u){
 const {box,at,panel,face,beam,rod,cyl,ring,sphere,rnd,pick}=k;
 const {roof,door,arch}=p;
 const {archWindow,both,steps,belt,panes}=h;
 const {edge,arcade,rose,honey,pale}=s;
 const {boulder,hill,patches}=u;
 const limestone={...stone,base:0xe0c4a5,tint:0xfff4e3,size:2.173};
 const sun={...stone,base:0xe6c195,tint:0xffe8b7,size:1.787};
 const weathered={...stone,base:0xcba479,tint:0xebd6ba,size:2.176};
 const terrace={...stone,base:0xd7ab90,tint:0xffc8b1,size:2.269};
 const cordon={...brick,base:0xc08663,tint:0xeedaad,size:2.67};
 const slabs=[pale,limestone,sun,limestone];
 // Dik olmayan dış yüzlerin aralarına yer yer kabartmalı kesme taş sıraları.
 function masonry(a,b,c,d,mat){
  panel(a,b,c,d,mat);
  const length=hypot(a[0]-b[0],a[2]-b[2]),H=d[1]-a[1];
  const n=Math.max(1,Math.round(length/.644)),rows=Math.max(1,Math.round(H/.343));
  const nx=-(b[2]-a[2])/length,nz=(b[0]-a[0])/length;
  function q(f,y,r){
   const mix=i=>(a[i]+(b[i]-a[i])*f)*(1-y)+(d[i]+(c[i]-d[i])*f)*y;
   return [mix(0)+nx*r,mix(1),mix(2)+nz*r];
  }
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
   const l=(i+.033+(j%2)*.481)/n,r=Math.min(.99,l+.933/n);
   if(r-l<.043||rnd()<.644)continue;
   const y=(j+.044)/rows,t=(j+.958)/rows,h=.013+.046*rnd();
   const A=q(l,y,h),B=q(r,y,h),C=q(r,t,h),D=q(l,t,h);
   const uv=[[.021,.01],[.291,.01],[.291,.162],[.021,.162]];
   face(A,B,C,D,pick([limestone,weathered,sun,honey]),uv,.863+rnd()*.179);
   face(B,q(r,y,0),q(r,t,0),C,weathered,uv,.884);
   face(D,C,q(r,t,0),q(l,t,0),pale,uv);
  }
 }
 // Çokgenin tabanı, taş silme ve üst platform aynı köşeleri paylaşır.
 // Yüzey sırası XZ düzleminde saat yönündedir. İşaretli kenarlara
 // top mazgalları veya açık avlu bırakılır.
 function bastion(points,y,H,slope=.141,closed=[],ports=[],mat=limestone,rail=.547,center=null){
  const n=points.length;
  const x=center?.[0]??points.reduce((t,p)=>t+p[0],0)/n,z=center?.[1]??points.reduce((t,p)=>t+p[1],0)/n;
  const atLevel=(i,f,extra=0)=>{
   const [a,b]=points[i%n],r=1+slope*(1-f)+extra;
   return [x+(a-x)*r,y+H*f,z+(b-z)*r];
  };
  for(let j=0;j<n;j++){
   const a=atLevel(j,0),b=atLevel(j+1,0),c=atLevel(j+1,1),d=atLevel(j,1);
   masonry(a,b,c,d,mat);
   if(H>.87){
    const body=(f,t,material)=>panel(atLevel(j,f,.016),atLevel(j+1,f,.016),atLevel(j+1,t,.016),atLevel(j,t,.016),material);
    body(.749,.819,cordon);body(.821,.859,pale);
   }
   face(d,c,[x,y+H,z],null,H<.3?baseStone:terrace,[[.073,.023],[.982,.012],[.446,.941]],.967+.029*rnd());
   if(closed.includes(j)||!rail)continue;
   edge(points[j],points[(j+1)%n],L=>{
    const count=ports.includes(j)?Math.max(1,Math.floor(L/2.477)):0;
    const interval=L/(count+1),gap=.459;
    for(let i=0;i<=count;i++){
     const a=-L/2+i*interval+(i?gap/2:-.084),b=-L/2+(i+1)*interval+(i<count?-gap/2:.084);
     box((a+b)/2,y+H+rail*.48,-.124,b-a,rail,.417,mat);
     box((a+b)/2,y+H+rail-.018,-.124,b-a+.026,.113,.486,pick(slabs));
    }
    for(let i=0;i<count;i++){
     const a=(i-(count-1)/2)*interval;
     box(a,y+H+.081,-.114,gap,.162,.423,baseStone);
     if(i%2)continue;
     box(a,y+H+.178,-.582,.333,.184,.691,timber);
     rod([a,y+H+.26,-.987],[a,y+H+.345,.067],.122,iron,7,.093);
     rod([a,y+H+.343,.059],[a,y+H+.35,.114],.113,0x32291d,7);
     for(let offset of [-.783,-.193]){
      const p=y+H+.343+offset*.082;
      rod([a,p,offset],[a,p+.007,offset+.081],.137,0x735536,7,.137,false);
     }
     rod([a,y+H+.35,.111],[a,y+H+.35,.123],.077,black,7);
    }
   });
  }
 }
 function parapet(x,z,w,d,y,mat=limestone,H=.442,open=false){
  if(!open)box(x,y-.048,z,w+.146,.134,d+.137,pale);
  both(x,z,w,d,(L)=>{
   if(open)box(0,y-.048,-.086,L+.146,.134,.326,pale);
   box(0,y+H*.5,-.049,L+.076,H,.231,mat);
   box(0,y+H+.019,-.047,L+.112,.084,.273,pale);
  });
 }
 function square(x,y,z,w,H,frame=true){
  box(x,y+H*.5,z+.029,w,H,.061,0x3f2f22);
  if(!frame)return;
  for(let t of [-1,1]){
   box(x+t*(w*.5+.046),y+H*.5,z+.047,.082,H,.117,pale);
   box(x,y+H*(t+1)*.5,z+.049,w+.257,.112,.15,pale);
  }
 }
 function room(x,z,y,w,d,H,mat=limestone){
  box(x,y+H*.5,z,w,H,d,mat);
  parapet(x,z,w,d,y+H,mat,.235);
  box(x,y+H+.028,z,w-.247,.131,d-.252,terrace);
  both(x,z,w,d,(L,t,side)=>{
   if(t===1&&!side)archWindow(0,y+.034,.018,.594,.703*H,baseStone,true);
   else for(let i=0,n=ceil(L/1.724);i<n;i++)square((i-(n-1)/2)*L/n,y+.5*H,.001,.232,.426,false);
  });
 }
 function chapel(x,z,y){
  at(x,y,z,0,()=>{
   box(0,.961,0,2.466,1.922,2.863,limestone);
   s.gable(0,1.944,0,2.468,2.865,.81,limestone,tile,.133);
   archWindow(0,.013,1.451,.681,1.337,limestone,true);
   door(0,.027,1.475,.592,1.012);
   for(let t of [-1,1])at(t*1.234,0,0,t*pi/2,()=>panes(0,.868,.009,2,1.035,.369,.736,baseStone,false,true));
   at(0,2.377,1.399,0,()=>e.gate(0,0,.339,.377,.492,.157,.762,.889,false,limestone));
   box(0,3.276,1.399,.873,.113,.485,pale);
   cyl(0,2.638,1.398,.137,.241,brass,7,.071);
   e.crosses(0,3.327,1.399,.481);
  });
 }
 function elmo(){
  const H=2.376;
  box(0,.237,-1.761,9.189,.474,7.856,limestone);
  for(let a of [-1,1])for(let t of [-1,1]){
   // Dört ayrı köşe tabyası.
   const path=[[3.036,.951],[3.155,3.611],[7.891,5.817],[6.188,1.416],[4.684,1.412],[4.517,.951]];
   let pts=path.map(([x,z])=>[a*x,-1.761+t*z]);
   if(a*t===-1)pts.reverse();
   bastion(pts,0,H,.182,[0,4,5],[1,2,3],limestone,.458);
  }
  for(let t of [-1,1]){
   at(t*4.297,0,-1.761,t*pi/2,()=>{
    bastion([[-1.893,.209],[1.893,.209],[1.893,-.677],[-1.893,-.677]],0,H,.073,[1,2,3],[0]);
   });
   box(t*2.79,H*.5,1.641,2.177,H,1.113,limestone);
   box(t*2.79,H+.183,1.898,2.193,.392,.418,sun);
  }
  box(0,H*.5,-5.301,6.592,H,1.051,limestone);
  box(0,H+.214,-5.644,6.565,.422,.356,limestone);
  e.gate(0,1.641,1.481,1.117,1.34,.776,3.667,H,false,limestone);
  arch(0,1.349,2.333,1.481,.774,.155,.168,pale,false,false,11);
  for(let t of [-1,1])box(t*.953,1.161,2.356,.196,2.309,.328,pale);
  box(0,H-.076,2.326,2.407,.242,.319,pale);
  // Öndeki üçgen toprak eser ana gövdeden yalnız dar yolla ulaşılır.
  bastion([[-2.824,6.917],[0,9.976],[2.824,6.917],[1.446,6.217],[-1.446,6.217]],0,.853,.14,[3],[0,1],limestone,.379);
  box(0,.222,4.159,1.374,.443,4.563,weathered);
  for(let j=0;j<15;j++)box(0,.483+j*.024,2.196+j*.28,1.367,.084+.023*j,.289,limestone);
  for(let t of [-1,1])beam([t*.718,.682,2.207],[t*.718,1.063,6.438],.192,pale);
  chapel(.197,-3.465,.472);
  room(-2.614,-2.93,.474,1.951,2.614,1.223);
  room(2.587,-1.296,.474,1.742,2.557,1.338);
 }
 function angelo(){
  const F=2.961;
  const shore=[[-4.922,3.342],[-3.796,6.338],[-1.991,7.615],[.748,7.531],[3.163,6.018],[4.592,3.126],[4.559,-4.464],[3.588,-7.113],[-2.794,-7.48],[-4.909,-4.218]];
  hill(shore,F,1.987,1,limestone);
  for(let j=0;j<shore.length;j++)edge(shore[j],shore[(j+1)%shore.length],L=>{
   for(let i=0;i<ceil(L/1.13);i++){
    const a=(i+.544)*L/ceil(L/1.13)-L*.5;
    if(i%2===0||rnd()>.317)boulder(a,.791+rnd()*.354,0,1.508+rnd()*.904,1.863,.57+2.097*rnd(),null,.321*rnd()-.174,6);
    boulder(a+.231,1.627,0,1.143+rnd()*.472,1.218,.281+.826*rnd(),null,-.103,5);
   }
  });
  const front=Array.from({length:8},(_,i)=>[-4.041*cos(pi*i/7),3.219+3.704*sin(pi*i/7)]);
  bastion([...front,[3.881,-6.278],[-3.663,-6.483]],F,1.271,.063,[],[0,1,2,3,4,5,6,7,9]);
  const L=F+1.271;
  bastion([[-3.444,3.454],[.667,4.371],[3.437,3.374],[3.655,-5.778],[-3.321,-6.114]],L,1.578,.081,[2,4],[0,1]);
  room(2.197,4.824,L,1.441,1.732,1.083);
  const Y=L+1.578;
  room(-2.276,2.551,Y,1.483,1.218,1.274);
  room(-.917,2.911,Y,.929,.927,.901);
  bastion([[-2.819,.917],[.324,1.45],[.656,-4.808],[-2.704,-5.399]],Y,1.713,.084,[],[0]);
  // İzlenen üst kapı, iki kademeli terastan iç kaleye bağlanır.
  at(1.854,Y,.437,0,()=>e.gate(0,0,1.033,.681,1.299,.603,2.666,2.413,false,limestone));
  box(2.918,Y+1.149,-2.316,.498,2.298,5.819,limestone);
  box(1.717,Y+1.155,-5.225,2.867,2.314,.479,limestone);
  room(1.246,-3.485,Y,1.476,2.398,1.339);
  const top=Y+1.713;
  room(-1.638,-2.242,top,1.818,5.099,2.297);
  for(let j=-2;j<=2;j++)box(-1.652+j*.362,top+1.779,.411,.148,.489,.296,weathered);
  room(-.339,-4.287,top,1.494,1.466,3.298);
  for(let t of [-1,1]){
   at(-.339,0,-4.287,t*pi*.5,()=>square(0,top+1.14,.745,.167,.369,false));
  }
  at(-.227,L,4.027,0,()=>steps(0,0,0,1.049,1.601,7,.289,limestone));
  for(let j=0;j<6;j++)box(1.829,Y+.03,1.021+.391*j,.919,.065,.372,pale);
 }
 function michael(){
  const H=2.417;
  box(0,.268,-1.593,11.66,.536,7.148,limestone);
  const wedge=[[-2.813,1.253],[-3.066,3.123],[0,6.428],[3.066,3.123],[2.813,1.253]];
  bastion(wedge,0,H,.178,[4],[1,2]);
  for(let t of [-1,1]){
   const points=[[2.761,1.747],[6.196,2.311],[5.716,-5.481],[4.352,-5.324],[4.371,.415],[2.716,.597]];
   const p=points.map(([x,z])=>[x*t,z]);
   bastion(t<0?p.reverse():p,0,H,.129,[3,4,5],t<0?[1,4]:[0,1]);
   box(t*4.102,1.382,-2.291,.557,1.865,5.492,limestone);
   at(t*3.82,0,-2.093,-t*pi*.5,()=>panes(0,.503,.016,3,1.518,.717,1.189,weathered,true,false));
  }
  box(0,H*.579,-4.657,9.237,H*1.158,2.218,limestone);
  box(0,2.825,-4.657,9.187,.243,2.242,limestone);
  roof(0,2.971,-4.657,9.287,2.744,.871,.5,tile);
  for(let t of [-1,1]){
   box(t*4.346,2.239,-4.823,.474,2.783,2.369,sun);
   box(t*4.346,3.682,-4.823,.569,.156,2.512,pale);
   panes(t*2.266,1.47,-3.526,2,1.536,.474,.674,baseStone,true,true);
   at(0,0,-5.775,pi,()=>panes(t*2.077,1.467,.014,3,1.333,.311,.562,baseStone,false,false));
  }
  door(0,.559,-3.534,.896,1.597,true);
  steps(0,.513,1.266,1.893,H-.505,7,.191,limestone);
 }
 function castile(){
  // Açık hendeğe düşen taşlar ve yıkılan köşenin gerisinde kalan iç duvar.
  const base=.247,H=4.381;
  const ground=[[-7.092,1.916],[.947,6.821],[6.92,2.067],[6.512,-3.766],[-5.744,-5.694],[-7.197,-2.976]];
  bastion(ground,0,base,.02,[],[],baseStone,0);
  const block=[[-5.779,-.434],[-.288,3.493],[2.542,2.869],[5.146,.183],[3.052,-3.381],[-3.094,-3.741]];
  bastion(block,base,H,.205,[1],[0,2,3],weathered,.711);
  for(let n of [0,2])edge(block[n],block[n+1],L=>{
   for(let j=0;j<4;j++){
    const x=(n===0?1:-1)*(L*.5-.117*j-.192);
    const y=H+.358-.918*j;
    box(x,y,.224+.149*j,.545,.367,.675,limestone,n*.057+j*.038);
    boulder(x+.142,.328+.187*j,y-.526,.778,.704,.624,weathered,-.311,6);
   }
  });
  for(let j=0;j<2;j++)edge(ground[j],ground[j+1],L=>{
   box(0,.497,-.089,L+.079,.516,.431,sun);
   for(let i=0;i<ceil(L/.657);i++)box((i+.5)*L/ceil(L/.657)-L/2,.781,-.089,L/ceil(L/.657)-.019,.137,.484,pale);
  });
  at(1.184,base,3.522,.183,()=>{
   for(let j=0;j<63;j++){
    const x=rnd()*3.312-1.428,z=rnd()*1.548+.871,d=.357+rnd()*.614;
    boulder(x,z,0,d,.897*d,d*.727,pick(slabs),-.213+ .461*rnd(),5);
   }
   for(let i=0;i<3;i++){
    const x=(i-1)*.731;
    beam([x,.017,1.811],[x,4.127,-.142],.192,oak);
    beam([x,.071,.814],[x,3.617,-.016],.169,boards);
   }
   for(let j=0;j<3;j++){
    box(.022,1.349+j*.964,1.362-j*.461,2.084,.183,.173,boards);
    for(let t of [-1,1])box(t*.72,1.364+j*.964,1.402-j*.461,.129,.286,.218,iron);
   }
   for(let j=0;j<17;j++)boulder(rnd()*2.373-1.078,-.426-rnd()*.556,H-.019,.41+.546*rnd(),.458+rnd()*.552,.233+rnd()*.487,pick([limestone,sun,weathered]),.104,6);
  });
 }
 function doubleWindow(x,y,z){
  for(let t of [-1,1]){
   const a=x+t*.306;
   archWindow(a,y,z,.497,1.219,weathered,true,false);
   arch(a,y+.958,z+.078,.568,.323,.089,.137,pale,false,false,7);
   box(x+t*.716,y+.651,z+.071,.118,1.311,.169,pale);
   box(a,y+.477,z+.037,.042,.954,.049,iron);
  }
  box(x,y-.054,z+.094,1.702,.152,.211,pale);
  box(x,y+1.429,z+.083,1.664,.151,.227,pale);
  cyl(x,y+.524,z+.124,.069,1.038,pale,7);
  for(let a of [y+.101,y+.948])cyl(x,a,z+.121,.116,.168,honey,7);
 }
 function flue(x,y,z){
  box(x,y+.391,z,.478,.809,.471,limestone);
  box(x,y+.764,z,.583,.119,.587,pale);
  box(x,y+.831,z,.314,.023,.296,0x695440);
 }
 function auberge(){
  const w=9.741,d=8.898,H=6.173,F=d*.5,y=.158;
  box(0,y*.5,0,w,y,d,weathered);
  e.gate(0,F-1.081,1.739,2.162,2.281,1.174,w,H,true,limestone);
  s.gateCarving(0,.106,F+.038,1.741,3.336,true);
  rose(0,4.786,F+.111,.264,8);
  for(let t of [-1,1]){
   box(3.491*t,H/2,-.318,2.759,H,5.814,limestone);
   for(let j=0;j<2;j++)doubleWindow(t*2.931,1.073+j*2.783,F+.027);
   at(t*w*.5,0,0,t*pi/2,()=>{
    for(let j=0;j<2;j++)for(let i=-1;i<=1;i++)square(i*2.531,1.203+j*2.911,.018,.591,1.038);
    patches(0,.223,.016,d,5.831,63,[sun,pale,honey]);
   });
   at(t*2.108,0,0,-t*pi/2,()=>{
    door(.826,y,.026,.887,1.917);
    square(-1.258,1.12,.029,.527,.883);
    panes(0,3.824,.018,3,1.346,.569,1.209,pale,true,true);
   });
   for(let a of [-1,1])flue(t*4.588,H,a*4.214);
   box(t*3.332,3.028,F+.036,3.016,.174,.151,cordon);
  }
  box(0,H*.5,-3.684,w,H,1.533,limestone);
  at(0,0,-d*.5,pi,()=>{
   for(let a of [1.063,3.913])panes(0,a,.018,5,1.826,.639,1.309,pale,true,true);
   box(0,3.071,.031,w,.131,.157,cordon);
  });
  // Çevresi dolanan damın ortası açıktır. Avlu köşelerinde çift revak.
  arcade(0,y,-1.814,4.017,2.713,2,false,limestone);
  arcade(0,3.041,-1.814,4.017,2.867,2,false,limestone);
  box(0,2.953,-2.307,4.558,.217,1.417,pale);
  box(0,H-.163,-2.307,4.558,.391,1.417,pale);
  parapet(0,0,w,d,H,limestone,.442,true);
  both(0,.242,4.318,4.125,L=>{
   box(0,H+.201,.041,L+.142,.431,.226,limestone);
   box(0,H+.449,.041,L+.176,.104,.276,pale);
  });
  for(let j=0;j<14;j++){
   const a=(j-6.5)*.679;
   box(a,H-.247,F+.057,.168,.284,.276,weathered);
  }
 }
 function well(x,y,z){
  const r=.514,n=12;
  cyl(x,y+.074,z,r+.169,.148,baseStone,n);
  cyl(x,y+.182,z,r-.061,.126,0x255857,n);
  for(let j=0;j<n;j++)at(x,y,z,j*tau/n,()=>{
   box(0,.403,r-.034,.251,.547,.139,j%3?sun:limestone);
   box(0,.703,r-.036,.262,.115,.184,pale);
  });
  for(let t of [-1,1])box(x+t*.452,y+1.093,z,.091,1.129,.109,iron);
  arch(x,y+1.646,z,.848,.477,.073,.081,iron,false,false,10);
  rod([x,y+.256,z],[x,y+1.972,z],.017,oak,5);
  ring(x,y+1.977,z,.097,.026,iron,8,4,'xy');
 }
 function hospital(){
  const L=12.174,w=5.797,H=5.431,F=2.979,X=-1.031,Z=F-L/2;
  at(-.069,0,-3.201,0,()=>{
   hill([[-4.152,5.617],[2.827,5.648],[3.121,-5.414],[2.814,-5.984],[-3.988,-6.147]],1.433,.721,0,sun);
  });
  box(X,(H+1.4)/2,Z,w,H-1.401,L,limestone);
  parapet(X,Z,w,L,H,limestone,.429);
  for(let j of [-1,1]){
   doubleWindow(X+j*1.519,3.427,F+.011);
   box(X+j*2.687,3.421,F+.027,.279,3.972,.253,sun);
  }
  archWindow(X,2.948,F+.033,.883,1.913,pale,true);
  door(X,2.983,F+.077,.78,1.39,true);
  box(X,5.061,F+.063,w,.164,.194,sun);
  for(let t of [-1,1])at(X+t*w*.5,0,Z,t*pi*.5,()=>{
   for(let i=-4;i<=4;i++){
    const a=i*1.271;
    archWindow(a,2.337,.015,.613,2.436,weathered,true,true);
    arch(a,4.489,.049,.682,.385,.128,.093,pale,false,false,7);
   }
   box(0,1.724,.033,L,.128,.119,weathered);
   patches(0,1.571,.011,L,H-1.697,51);
  });
  for(let j of [-1,1]){
   flue(X+j*2.181,H,Z-j*4.327);
   flue(X-j*2.281,H,Z-j*1.047);
  }
  const B=.242,W=9.386;
  box(0,B*.5,5.986,W,B,6.107,limestone);
  box(0,1.523,3.089,W,2.783,.364,sun);
  box(0,2.898,3.812,W,.174,1.617,terrace);
  arcade(.108,B,4.565,8.857,2.611,6,false,limestone);
  for(let t of [-1,1]){
   const x=t*4.513;
   box(x,1.499,6.038,.361,2.691,6.019,limestone);
   box(t*4.039,2.887,6.708,1.352,.172,4.703,sun);
   box(t*4.539,3.064,6.473,.248,.372,5.171,pale);
   at(t*3.419,0,6.677,-t*pi*.5,()=>arcade(0,B,0,4.416,2.6,3,false,limestone));
   box(t*4.012,1.588,8.953,1.358,2.863,.243,limestone);
   box(t*2.194,.422,8.947,2.413,.384,.213,sun);
   archWindow(t*4.041,.242,9.087,.721,1.739,weathered,true);
   at(0,0,Z-L*.5,pi,()=>panes(-X+t*1.168,2.314,.018,2,1.176,.579,2.259,weathered,true,true));
  }
  for(let j=-1;j<=1;j++)door(j*2.463,B,3.297,.719,1.743);
  well(.069,B,7.241);
  // Avlu girişinden koğuş terasına çıkan yan merdiven.
  steps(3.861,0,-3.112,1.487,1.578,17,.351,weathered);
  for(let j=0;j<9;j++)box(4.643,1.014-.084*j,-2.773+j*.651,.201,2.011-.168*j,.661,limestone);
 }
 return {'st-elmo':elmo,'st-angelo':angelo,'st-michael':michael,'castile-post':castile,'birgu-auberge':auberge,'birgu-hospital':hospital};
}
