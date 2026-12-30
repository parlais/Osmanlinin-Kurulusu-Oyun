import {PI,TAU,sin,cos,abs,sqrt,pow,max,min,hypot,signs,X,Y,Z,plus,sub,mul,cross,unit,lerp,each,row,around,wood,linen,metal,leather,stone,leaf,straw,oak,dark,grain,edge,ivory,tan,red,petrol,blue,gold,bronze,iron,steel,coal,hide,rope,rug} from './tezgah.mjs';
// E09 · Masa yüzeyi 82 cm. Üzerindeki görev nesneleri planda ayrıca yerleştirilir.
export function council(b){
 const {at,box,beam,rod,ball,face,grid,lathe,ring,pipe,rnd,noise,pick,chart}=b;
 const walnut=wood(0x703b1b),heart=wood(0x854424);
 function rosette(p,r,n=8,axis='z',m=gold){
  ring(m,p,r*.352,r*.061,axis,n,r*.352,4);
  for(const a of [0,PI/4]){
   at(p,axis==='z'?[0,0,a]:a,()=>ring(m,[0,0,0],r,r*.056,axis,4,r,4))
  }
 }
 function desk(){
  box(walnut,0,.764,0,2.152,.088,1.071,.018);
  box(heart,0,.811,0,2.113,.023,1.051,.01);
  for(const s of signs){
   box(dark,0,.627,s*.414,1.945,.184,.075);
   box(dark,s*.948,.622,0,.091,.201,.884);
   for(const t of signs){
    const x=s*.947,z=t*.414;
    lathe(walnut,x,z,[[0,.024],[.007,.068],[.129,.056],[.153,.077],[.191,.078],[.223,.061],[.406,.083],[.44,.05],[.47,.056],[.526,.094],[.564,.097],[.61,.081]],12);
    for(const y of [.144,.422,.516])ring(bronze,[x,y,z],.079,.009,'y',12,.079,5);
    box(heart,x,.621,z,.195,.205,.191,.011);
    ring(ivory,[x,.634,z+.099*t],.049,.007,'z',4,.049,4);
    for(const y of [.551,.712]){
     box(grain,0,y,s*.456,1.713,.017,.011);
     box(grain,.992*s,y,0,.011,.015,.644)
    }
    pipe(heart,row(21,(_,u)=>[u*.884*s,.457+.063*sin(PI*u),t*.421]),.049,6);
    pipe(bronze,row(21,(_,u)=>[u*.866*s,.45+.056*sin(PI*u),t*.472]),.008,5);
   }
   rosette([0,.608,s*.477],.103,8,'z',ivory);
   for(const side of signs)for(const dy of [-.017,.017])
    pipe(bronze,row(27,(_,t)=>[(.091+.735*t)*side,.635+dy+.036*sin(TAU*2*t),.455*s]),.007,4)
  }
 }
 function ledger(){
  const leatherCover=leather(0x7c2c19);
  for(const s of signs){
   const page=(u,v,extra=0)=>[s*(.012+u*.282),.061+.035*sin(PI*u)+.015*u+extra,(v-.5)*.386];
   box(leatherCover,.149*s,.024,0,.304,.035,.431,.008);
   for(const y of [-.038,-.023,-.012,0])grid(y<0?tan:ivory,18,2,(u,v)=>page(u,v,y),s>0);
   for(const side of [0,1])grid(tan,18,1,(u,v)=>page(u,side,-.036*v));
   grid(tan,12,1,(u,v)=>page(1,u,-.037*v));
   for(const u of [.12,.852])pipe(red,[page(u,.069,.001),page(u,.937,.001)],.0017,4);
   each(12,i=>{
    const v=.125+.066*i;
    pipe(i%3?0xab825b:0xb05032,row(14,(_,u)=>page(.105+.78*u,v,.002)),.00091,4)
   });
   for(const x of [.26,.32,.47])pipe(tan,[page(x,.073,.002),page(x,.928,.002)],.001,4);
  }
  rod(hide,[0,.032,-.214],[0,.032,.213],.029,.029);
  grid(red,1,18,(u,v)=>[.019*(u-.5)+.009*sin(v*6),.072-.067*v**8,v*.328-.04]);
 }
 function map(){
  // Aynı çizim sefer haritasının zemininde kullanılır.
  const pt=(u,v)=>[(u-.5)*.845+noise(.0003),.023+.006*sin(19.1*u)*sin(5.66*v)+.019*abs(cos(PI*4*u))**9+.035*(abs(u-.5)*2)**14*(1-.5*v),(.5-v)*.696];
  grid(chart||ivory,48,23,pt);
  if(!chart){
   for(const r of [.101,.09])ring(red,[.206,.056,-.144],r,.003,'y',22,r,4);
   rosette([.206,.056,-.144],.084,8,'y',petrol);
   pipe(petrol,row(31,(_,u)=>[-.157+.056*sin(u*11)+.013*sin(u*39),.05,(u-.5)*.53]),.012,5)
  }
 }
 function scroll(){
  const paper=stone(0xf7d399);
  rod(paper,[-.23,.076,0],[.231,.076,0],.073,.074,24);
  for(const s of signs)pipe(tan,row(95,(_,u)=>[s*.232,.076+.074*u*cos(u*5*TAU),.074*u*sin(u*5*TAU)]),.005,4);
  for(const d of [-.013,.001,.015])ring(red,[d,.076,0],.074,.008,'x',20,.074,6);
  ball(red,.008,.108,.078,.021,.019,.022,7,5);
  for(const s of signs){
   const p=[.057*s,.006,.172];
   pipe(red,[[.008,.108,.082],[.024*s,.093,.097],[.031*s,.024,.126],p],.006);
   rod(red,p,plus(p,[s*.022,-.001,.039]),.004,.016,8)
  }
 }
 function seal(){
  lathe(bronze,0,0,[[0,.002],[0,.081],[.004,.099],[.038,.095],[.047,.082],[.055,.052],[.078,.033],[.092,.044],[.1,.027],[.127,.03],[.161,.062],[.185,.063],[.219,.047],[.262,.018],[.27,.006]],20);
  for(const [y,r] of [[.017,.094],[.043,.089],[.095,.039],[.124,.031],[.191,.061],[.255,.022]])ring(gold,[0,y,0],r,.004,'y',18,r,5);
  around(10,(i,a)=>{
   pipe(gold,row(9,(_,t)=>{
    const r=.033+.031*sin(t*PI)-t**4*.012;
    return [sin(a+.645*t)*r,.133+.127*t,cos(a+.645*t)*r]
   }),.0031,5)
  });
  ball(gold,0,.279,0,.021,.023,.021,10);
  rosette([0,-.003,0],.063,8,'y')
 }
 function chest(){
  box(walnut,0,.24,0,.998,.48,.592,.012);
  box(dark,0,.038,0,1.061,.076,.629,.01);
  box(heart,0,.443,0,1.057,.073,.621,.008);
  const arch=(x,u,d=0)=>[x,.471+(.223+d)*sin(u*PI),(.312+d)*cos(u*PI)];
  grid(heart,1,24,(u,v)=>arch(u-0.5,v));
  for(const s of signs){
   const a=[s*.5,.466,0];
   each(16,(i,t)=>face(walnut,a,arch(.499*s,t),arch(.499*s,t+1/16)));
   box(blue,0,.244,.303*s,.792,.268,.011);
   for(const t of signs){
    box(bronze,0,.239+t*.138,.312*s,.834,.016,.019);
    box(bronze,t*.419,.231,.312*s,.064,.358,.024,.006);
    box(bronze,s*.493,.077,.276*t,.108,.119,.089,.011);
    for(const y of [.086,.196,.332])ball(gold,t*.419,y,.332*s,.012,.013,.009,6,4);
    ball(petrol,t*.213,.244,.317*s,.127,.118,.015,8,4);
    rosette([t*.213,.244,.34*s],.115);
   }
   for(const x of [.387,.469]){
    grid(x>.43?iron:gold,1,24,(u,v)=>arch(s*x+.028*(2*u-1),v,.009));
    each(9,(i,t)=>ball(gold,...arch(s*x,t+.049,.019),.013,.012,.012,5,3))
   }
   at([.503*s,.245,0],s*PI/2,()=>rosette([0,0,0],.141));
  }
  box(gold,0,.409,.338,.091,.221,.034,.016);
  box(coal,0,.371,.357,.023,.044,.003);
  ball(gold,0,.513,.354,.017,.018,.019,8,4);
  rosette([0,.701,0],.143,8,'y')
 }
 return {desk,ledger,map,scroll,seal,chest}
}
