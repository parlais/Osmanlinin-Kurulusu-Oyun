import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,scarlet,teal,brick,brass,iron,black} from '../geometri.mjs';
const PI=Math.PI,tau=2*PI;
 const {sin,cos,min,floor}=Math;
export function N02(k,p,h,e){
 const {at,box,panel,beam,rod,cyl,sphere,ring,rnd,pick}=k;
 const {roof,barrel,sack,crate,table,stall}=p;
 const {archWindow,crenels,wall,steps,both}=h;
 const {sand,fascia,lancet,gate,drawbridge,taper}=e;

 function synagogue(){
  const w=8.672;
  box(0,.183,0,w,.366,14,baseStone);
  for(let side of [-1,1])at(side*4.076,0,0,side*PI/2,()=>{
   box(0,3.345,0,13.993,6.69,.523,stone);
   fascia(0,0,13.968,.522,6.417);
   for(let i=0;i<4;i++){
    const x=(i-1.5)*3.42;
    lancet(x,1.338,.267,1.549,4.425,true,lightStone);
    at(x,0,-.265,PI,()=>lancet(0,1.338,0,1.467,4.425));
   }
   for(let j=-2;j<=2;j++)taper(j*3.372,.548,.541,.782,5.68,.37)
  });
  box(0,3.381,-6.779,w,6.762,.52,sand);
  for(let s of [-1,1])lancet(1.863*s,1.313,-6.506,1.771,4.397,true);
  for(let j=-1;j<=1;j++){
   const z=j*3.495;
   cyl(0,.668,z,.614,.621,baseStone,8,.404);
   cyl(0,3.514,z,.377,5.365,lightStone,8);
   cyl(0,6.284,z,.418,.404,sand,8,.613);
   for(let s of [-1,1])beam([s*.236,6.306,z],[s*1.127,7.063,z+.042],.228,lightStone)
  }
  for(let i=0;i<12;i++){
   const z=-6.642+i*.687;
   for(const s of [-1,1]){
    if(i===0||i===5||i===10)beam([0,10.184,z],[s*4.417,6.537,z],.151,timber);
    if(i>7&&rnd()>.47)continue;
    const x=i<8?4.71:rnd()*3.713+.677;
    const pt=(u,v)=>[u*s,10.315-u*.807,z+v];
    panel(pt(0,-.351),pt(0,.351),pt(x,.351),pt(x,-.351),tile)
   }
  }
  for(const s of [-1,1]){
   for(let i=0;i<9;i++){
    const y=1.083+.406*i+rnd()*.735;
    box(s*(1.078+i*.362),y/2,6.653,.362,y,.718,stone)
   }
   beam([2.941*s,.336,3.466],[s*3.722,4.693,6.547],.221,timber)
  }
  for(let j=0;j<95;j++){
   const x=(rnd()-.5)*7.371,z=1.276+rnd()*5.283;
   box(x,.402+rnd()*.134,z,.192+rnd()*.47,.147+rnd()*.107,.333,pick([brick,tile,baseStone,sand]),rnd()*tau)
  }
 }
 function john(){
  const y=2.141;
  box(0,y/2,-3.615,8.766,y,4.513,baseStone);
  at(0,y,-3.271,0,()=>{
   gate(0,0,2.146,3.831,2.332,1.351,4.279,6.026,true);
   fascia(0,0,4.264,3.804,5.686);
   crenels(0,0,6.061,4.336,3.911,5,4,.59);
   for(let s of [-1,1]){
    archWindow(.684*s,4.339,1.918,.257,.949,lightStone,true);
    wall(s*2.076,0,s*5.221,-.478,4.928,.842,4,4.435,false)
   }
   cyl(2.176,2.992,1.688,1.222,5.984,sand,14);
   cyl(2.176,6.333,1.688,1.328,.967,stone,14);
   for(let i=0;i<7;i++)at(2.176,0,1.688,(i+.25)*tau/7,()=>box(0,6.298,1.299,.175,.539,.052,black));
   cyl(2.176,7.951,1.688,1.543,2.409,tile,14,.058)
  });
  steps(0,0,-1.371,3.252,y,18,.381,stone);
  for(let s of [-1,1])wall(1.621*s,-1.409,2.358*s,5.513,4.442,.672,9,1.29,false)
 }
 function west(){
  gate(0,-1.733,3.194,5.446,2.412,1.648,6.021,7.642,true);
  for(let s of [-1,1]){
   wall(2.835*s,-2.213,6.333*s,-1.572,4.882,.938,4,4.461,false);
   taper(2.472*s,1.061,.814,1.168,5.477,.613);
   archWindow(.728*s,4.711,.995,.251,1.292,lightStone,true)
  }
  fascia(0,-1.733,6.017,5.462,6.26);
  box(0,7.353,-1.733,7.129,1.606,6.486,boards);
  both(0,-1.733,7.129,6.486,len=>{
   for(let j=0;j<9;j++){
    const x=(j-4)*len/9;
    beam([x,5.439,-.597],[x,6.558,.083],.189,timber);
    box(x,7.313,.036,.142,1.711,.158,timber);
    if(j!==4)box(x+len/18,7.427,.02,.253,.574,.047,black)
   }
   for(let y of [6.676,8.063])box(0,y,.045,len,.172,.209,oak)
  });
  roof(0,8.172,-1.733,7.836,7.055,3.561,.127);
  drawbridge(0,1.017,3.112,5.216,.19)
 }
 function gun(x,y,z,a){
  at(x,y,z,a,()=>{
   for(const s of [-1,1]){
    box(s*.257,.55,0,.18,.664,2.311,oak);
    for(let v of [-.815,.728]){
     rod([s*.357,.388,v],[s*.521,.388,v],.383,boards,11);
     ring(s*.446,.388,v,.394,.059,iron,11,4,'yz');
     rod([s*.334,.388,v],[s*.597,.388,v],.091,iron,8)
    }
   }
   const bore=0x796340;
   rod([0,.859,-1.118],[0,1.146,2.312],.318,bore,14,.185);
   for(const t of [0,.081,.273,.971]){
    const pt=f=>[0,.859+f*.287,-1.118+3.43*f];
    rod(pt(t),pt(t+.032),.352-.124*t,0x968157,14)
   }
   rod([0,1.143,2.307],[0,1.151,2.351],.127,black,14)
  })
 }
 function roundFort(big){
  const r=big?5.765:4.762,n=big?32:24,y=big?2.687:3.49;
  cyl(0,y*.49,0,r+.588,y*.98,baseStone,n,r);
  cyl(0,y-.023,0,r+.061,.293,sand,n,r);
  cyl(0,y+.128,0,r-.391,.052,0x897047,n);
  const unit=tau/n;
  for(let i=0;i<n;i++){
   const a=i*unit,v=min(i,n-i),port=big?v%4===0&&v<16:v===0||v===4;
   if(v>n/2-2)continue;
   at(0,0,0,a,()=>{
    const z=r-.518,w=(r-.168)*unit;
    box(0,y+.351,z,w,.482,1.149,stone);
    if(!port)box(0,y+1.089,z,w,1.127,1.154,stone);
    box(0,y+1.724,z,w,.152,1.172,lightStone);
    if(i%2===1&&big)box(0,y+1.966,z,w*.756,.517,.861,stone);
    if(port&&(v===0||v===4&&big))gun(0,y+.154,r-1.644,0)
   })
  }
  if(!big){
   for(const x of [-3.088,-1.152])for(let z of [-2.482,-.416])box(x,y+1.241,z,.178,2.209,.172,boards);
   roof(-2.113,y+2.441,-1.451,2.723,2.901,1.128,.102);
   barrel(-1.894,y+.158,-1.192,.921);
   for(let j=0;j<6;j++)sphere(1.913+j%3*.415,y+.353,.046+floor(j/3)*.427,.194,.192,.194,iron,7,4)
  }else{
   for(let j=0;j<3;j++)crate(-3.161+j*.902,y+.152,-1.436,.87);
   for(let j=0;j<4;j++)barrel(1.928+j*.65,y+.15,-1.576,.839)
  }
  at(0,0,-2.849,PI,()=>steps(0,y+.155,0,2.201,.272,3,.381,boards))
 }
 function saturday(){
  box(0,3.729,-3.378,10.411,2.113,2.427,plaster);
  for(let i=-3;i<=3;i++){
   const x=i*1.684;
   for(const z of [-2.173,-4.595])box(x,2.444,z,.151,4.888,.151,timber);
   if(i===3)continue;
   beam([x,1.914,-2.169],[x+.544,2.721,-2.169],.142,oak);
   beam([x+1.67,1.914,-2.169],[x+1.133,2.721,-2.169],.142,oak);
   if(i%2)archWindow(x+.844,3.037,-2.145,.714,1.172,brick,true);
   else for(let f of [-1,1])beam([x+.832-f*.721,2.834,-2.126],[x+.832+f*.721,4.602,-2.126],.137,boards)
  }
  box(0,2.738,-3.367,10.577,.219,2.639,oak);
  roof(0,4.839,-3.378,11.078,3.317,1.864,.427);
  for(const f of [-1,1])for(const j of [0,1]){
   const x=f*(j?1.609:3.941),z=j?2.736:.115;
   at(x,0,z,f*(j?-.244:.377),()=>stall(0,0,2.824,f>0?scarlet:teal,!!j),.934);
   if(j)sack(x+f*1.635,0,z+.669,.922);
   else barrel(x,0,z+1.459,.924)
  }
  table(0,0,-.013,2.468,1.378,.881);
  box(0,1.639,0,.096,1.561,.12,oak);
  beam([-1.021,2.425,.12],[1.021,2.261,.12],.087,iron);
  for(const f of [-1,1]){
   const x=f*.863,y=2.337-f*.066;
   for(let j=0;j<3;j++)rod([x,y,.114],[x+cos(j*tau/3)*.354,y-.819,.114+sin(j*tau/3)*.354],.021,timber,5);
   cyl(x,y-.927,.114,.165,.211,brass,9,.367)
  }
 }
 return [synagogue,john,west,()=>roundFort(true),saturday,()=>roundFort(false)]
}
