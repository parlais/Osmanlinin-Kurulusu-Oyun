// M05 ve M06. Merkezleri tabanda, giriş yönleri +Z.
import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,scarlet,teal,rug,brick,slate,brass,iron,umber,black,cream} from './geometri.mjs';
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
export function surroundings(k,p){
 const {at,box,face,panel,beam,rod,cyl,sphere,ring,pick,rnd}=k;
 const {roof,lean,frame,window,door,arch,arcade,dome,pennant,barrel,sack,pot,crate,table,awning,chimney}=p;
 const flax=0xc09151, band=0x913124;
 function wrap(a,b,r,n=4){
  for(let i=0;i<n;i++){
   const p=t=>a.map((v,j)=>v+(b[j]-v)*t);
   rod(p(i/n),p((i+.84)/n),r,flax,9);
  }
 }
 // Kapı tarafında kumaş kesilerek gerçek iç hacim ve direkler görünür bırakılır.
 function pavilion(bey){
  const n=32,r=bey?2.87:2.34,h=bey?2.68:2.31,peak=bey?4.86:3.59,throat=bey?.088:.338;
  const pt=(i,rad,y)=>[rad*sin(i*tau/n),y,rad*cos(i*tau/n)];
  const width=r*sin(tau*2/n),front=r*cos(tau*2/n);
  cyl(0,.042,0,r-.077,.084,timber,n);
  box(0,.101,.378,r*1.047,.019,r*1.476,rug);
  box(0,.035,front+.432,width*1.823,.059,1.093,rug);
  for(let i=0;i<n;i++){
   const piece=(rad,y,R,Y,mat,s=0,t=1,shade=1)=>{
    const u=i%4/4;
    face(pt(i,rad,y),pt(i+1,rad,y),pt(i+1,R,Y),pt(i,R,Y),mat,[[u,s],[u+.25,s],[u+.25,t],[u,t]],shade);
   };
   if(i>=2&&i<n-2){
    const hem=(y)=>r+.122*(1-y/h);
    piece(hem(.038),.038,r,h,plaster,0,1,i%2?.91:1);
    piece(hem(.067)+.012,.067,hem(.173)+.012,.173,scarlet);
    piece(hem(h*.578)+.015,h*.578,hem(h*.782)+.015,h*.782,rug,.27,.713);
    for(const t of [.577,.779])piece(hem(h*t)+.019,h*t,hem(h*t+.039)+.019,h*t+.039,bey?brass:band);
    if(i%2===0){
     const a=pt(i,r-.044,h),b=pt(i,r+.073,0);
     rod(a,b,.043,oak,6);
     rod(pt(i,r-.091,h-.081),pt(i,throat-.052,peak-.149),.049,oak,6);
    }
   }
   const c=bey&&Math.floor((i+1)/2)%2?scarlet:plaster;
   piece(r+.031,h-.133,r+.019,h+.062,bey?band:scarlet);
   piece(r+.021,h+.062,r-.184,h+.27,c,0,.19);
   piece(r-.184,h+.27,throat,peak,c,.19,1,i%2?.922:1);
   if((i+1)%2===0){
    const a=pt(i,r+.032,h+.066),b=pt(i,r-.176,h+.285),d=pt(i,throat,peak+.013);
    rod(a,b,.022,bey?brass:band,5);rod(b,d,.022,bey?brass:band,5);
   }
   if(bey){
    const a=pt(i,r+.037,h),b=pt(i+1,r+.037,h),c=pt(i+.5,r+.05,h-.266);
    face(a,b,c,null,scarlet);
    rod(a,c,.017,brass,4);rod(b,c,.017,brass,4);
   }
   if(i%4===0&&i!==0){
    const pp=pt(i,r+.598,.211),end=pt(i,r+.664,.345);
    rod(pt(i,r+.032,h-.046),pp,.021,flax,5);
    rod(pt(i,r+.537,0),end,.058,oak,7);
    sphere(...pp,.085,.054,.085,flax,6,3);
   }
  }
  if(bey){
   cyl(0,peak+.153,0,.174,.331,brass,12,.03);
   sphere(0,peak+.286,0,.098,.131,.098,brass);
   pennant(0,peak+.315,0,.852,1.143);
  }else {
   cyl(0,peak-.031,0,.335,.062,black,16);
   ring(0,peak+.02,0,throat,.046,flax,16);
   for(let j=0;j<8;j++)rod(pt(j*4,throat,peak),[0,peak+.156,0],.029,oak,6);
  }
  box(0,h-.107,front+.092,width*2+.333,.155,.185,oak);
  box(0,h-.022,front+.071,2*width,.144,.279,bey?scarlet:linen);
  for(const s of [-1,1]){
   box(s*width,h/2,front+.069,.149,h+.017,.158,oak);
   wrap([s*width,h-.242,front+.069],[s*width,h-.113,front+.069],.114);
   const curtain=(i,j)=>{
    const y=[.023,.192,.261,.858,h-.179][j],u=i/8;
    return [s*(width-.039-u*([.361,.34,.318,.212,width-.081][j])),y,front+.095+.044*sin(.774*pi*i)+.089*sin(j*pi/3)];
   };
   for(let i=0;i<8;i++)for(let j=0;j<4;j++)panel(curtain(i,j),curtain(i+1,j),curtain(i+1,j+1),curtain(i,j+1),j===1?(bey?brass:band):(bey?scarlet:plaster));
   box(s*(width-.127),.855,front+.105,.291,.092,.154,bey?brass:band);
   for(let j=0;j<2;j++)sphere(s*r*.484,.254,-.359-j*.773,.415,.159,.485,j?scarlet:rug,9,4);
   if(bey){
    const x=s*width*1.21,z=front+.254;
    cyl(x,.474,z,.092,.951,brass,8,.059);
    cyl(x,.186,z,.197,.322,brass,8,.084);
    cyl(x,1.035,z,.168,.328,0xffb742,6);
    cyl(x,1.271,z,.228,.179,brass,6,.036);
    for(let i=0;i<6;i++)box(x+.169*sin(i*pi/3),1.035,z+.169*cos(i*pi/3),.022,.329,.022,brass);
   }
  }
  if(!bey){barrel(width+.579,0,front-.016,.91);pot(width+1.128,0,front-.396,.863)}
 }
 function bridge(){
  const curve=z=>.54+.63*cos(z*pi/9.96);
  for(let i=0;i<32;i++){
   const z=(i-15.5)*.31;
   box(0,curve(z),z,3.649+rnd()*.063,.161,.297,pick([boards,boards,oak]));
   for(const s of [-1,1])cyl(s*1.362,curve(z)+.087,z,.032,.017,iron,5);
  }
  for(const s of [-1,1]){
   for(const z of [-4.382,4.382]){
    if(s===1)box(0,.247,z,3.942,.494,1.118,baseStone);
    for(let i=0;i<3;i++)box(s*(1.805+.17*rnd()),.149,z+(i-1)*.388,.428,.287,.397,stone,rnd()*.24);
   }
   for(let j=0;j<=6;j++){
    const z=(j-3)*1.469,x=s*1.617,y=curve(z);
    box(x,y+.431,z,.197,1.709,.22,timber);
    for(let f of [.556,1.054]){
     wrap([x,y+f-.095,z],[x,y+f+.088,z],.162,3);
     if(j<6)beam([x,y+f,z],[x,curve(z+1.469)+f,z+1.469],.126,boards);
    }
    if(j<6)beam([x,y-.201,z-.095],[x,curve(z+1.469)-.201,z+1.562],.241,oak);
    if(j===1||j===5){
     const dz=j===1?1:-1;
     box(x,.417,z,.239,.834,.259,timber);
     beam([x,.102,z],[x,.916,z+dz*1.155],.172,oak);
     box(x,.087,z,.438,.174,.434,stone);
    }
   }
  }
 }
 function well(){
  const pt=(a,r,y)=>[r*sin(a),y,r*cos(a)];
  for(let j=0;j<3;j++)for(let i=0;i<14;i++){
   const rad=j===2?.998:.945,h=j===2?.181:.325,y=.325*j;
   const u=tau*(i+.5*(j%2)+.012)/14,v=u+.976*tau/14,m=j===2?lightStone:(i%2?stone:baseStone);
   const a=pt(u,rad,y),b=pt(v,rad,y),c=pt(v,rad,y+h),d=pt(u,rad,y+h);
   const e=pt(u,.731,y),f=pt(v,.731,y),g=pt(v,.731,y+h),t=pt(u,.731,y+h);
   panel(a,b,c,d,m);panel(f,e,t,g,m,.65);panel(d,c,g,t,m);panel(e,a,d,t,m);panel(b,f,g,c,m);
  }
  cyl(0,.198,0,.745,.154,0x316b6b,18);
  for(const s of [-1,1]){
   const x=s*1.044;
   box(x,1.29,0,.169,2.58,.205,timber);
   box(x,2.481,0,.177,.169,1.769,oak);
   for(const a of [-1,1])beam([x,1.963,0],[x,2.441,a*.614],.123,oak);
   rod([x-.126,1.821,0],[x+.126,1.821,0],.141,iron,10);
  }
  roof(0,2.495,0,2.669,1.859,.646);
  rod([-1.275,1.821,0],[1.373,1.821,0],.088,oak,10);
  wrap([-.292,1.821,0],[.292,1.821,0],.131,9);
  rod([1.321,1.821,0],[1.321,1.501,.195],.037,iron,7);
  rod([1.281,1.501,.195],[1.547,1.501,.195],.056,boards,7);
  rod([.02,1.759,.101],[0,1.489,.051],.027,flax,6);
  for(let s of [-1,1])rod([0,1.489,.051],[s*.195,1.268,.042],.022,iron,6);
  cyl(0,1.105,.042,.167,.328,boards,10,.217);
  for(const y of [.998,1.229])cyl(0,y,.042,.065+y*.128,.042,iron,10);
  cyl(0,1.268,.042,.188,.021,black,10);
  barrel(-1.119,0,.653,.704);pot(-.816,0,1.025,.7);crate(1.139,0,.642,.492);
 }
 function lancet(x,base,z,w=.649,h=1.252){
  const rise=w*.751,v=base+h-rise;
  box(x,(base+v)/2,z,w,v-base,.063,black);
  const cap=i=>[x-w/2*cos(i*pi/10),v+rise*sin(i*pi/10)*(1-.29*Math.abs(cos(i*pi/10))),z+.032];
  for(let j=0;j<10;j++)face([x,v-.053,z+.032],cap(j),cap(j+1),null,black);
  arch(x,v,z,w,rise,.089,.16,lightStone,false,true,10);
  for(const s of [-1,1])box(x+s*(w/2+.054),.5*(base+v),z,.103,v-base,.153,lightStone);
  box(x,base,z,w+.196,.096,.201,baseStone);
  for(let j=0;j<3;j++)for(let i=0;i<2;i++){
   const xx=x+(i-.5)*w*.478,yy=base+(v-base)*(j+.6)/3;
   for(const t of [-1,1])beam([xx-t*w*.119,yy-(v-base)/6,z+.044],[xx+t*w*.119,yy+(v-base)/6,z+.044],.032,cream);
  }
 }
 function mosque(){
  box(-.74,.205,0,7.574,.41,8.263,baseStone);
  box(-.74,2.553,-1.154,7.293,4.36,5.858,stone);
  for(const y of [.582,4.714])box(-.74,y,-1.154,7.466,.215,6.039,lightStone);
  box(-.74,4.883,-1.154,7.498,.142,6.084,slate);
  cyl(-.74,5.195,-1.154,2.956,.684,stone,16);
  dome(-.74,5.494,-1.154,3.021,2.089);
  for(let j=0;j<8;j++)at(-.74,4.984,-1.154,j*pi/4,()=>lancet(0,.012,2.928,.329,.527));
  for(const x of [-3.014,1.545]){
   lancet(x,1.295,1.78,.807,1.832);
   box(x,1.617,1.963,.887,2.414,.046,rug);
  }
  at(-.74,0,-1.154,pi,()=>{for(let x of [-2.34,0,2.34])lancet(x,1.186,2.925,.851,1.845)});
  for(const s of [-1,1])at(-.74,0,-1.154,s*pi/2,()=>{for(let x of [-1.292,1.292])lancet(x,1.189,3.64,.773,1.854)});
  door(-.74,.405,1.759,1.429,2.137,false,true);
  box(-.74,.43,2.924,1.729,.025,2.044,rug);
  box(-.74,.106,4.284,1.929,.212,.609,lightStone);
  arcade(-.74,.414,3.873,6.994,2.994,3);
  roof(-.74,3.517,2.927,7.937,2.98,.931,.336);
  const x=3.867,z=-2.725;
  box(x,1.118,z,1.849,2.236,1.838,stone);
  cyl(x,2.335,z,1.061,.371,lightStone,8,.738);
  cyl(x,4.952,z,.651,4.912,brick,18,.563);
  for(const y of [2.561,2.703,7.118,7.219])cyl(x,y,z,y<3?.724:.669,.077,lightStone,16);
  cyl(x,7.504,z,.637,.49,stone,14,.978);
  cyl(x,7.839,z,1.013,.166,lightStone,16);
  cyl(x,8.697,z,.478,1.611,brick,16,.451);
  for(let i=0;i<16;i++){
   const pt=(j,y)=>[x+.896*sin(tau*j/16),y,z+.896*cos(tau*j/16)];
   beam(pt(i,7.901),pt(i,8.488),.095,lightStone);
   beam(pt(i,8.477),pt(i+1,8.477),.111,lightStone);
   for(let s of [-1,1])beam(pt(i,8.186+s*.233),pt(i+1,8.186-s*.233),.048,cream);
  }
  cyl(x,9.514,z,.521,.109,lightStone,16);
  cyl(x,10.369,z,.568,1.649,slate,16,.062);
  cyl(x,11.315,z,.082,.267,brass,8,.035);
  sphere(x,11.479,z,.093,.128,.093,brass);
 }
 function bath(){
  box(0,1.959,-.342,8.173,3.918,5.941,stone);
  for(const y of [.982,2.288,3.535,3.782])box(0,y,-.342,8.219,.18,5.978,brick);
  box(0,3.984,-.342,8.427,.173,6.238,slate);
  const bubble=(x,y,z,r,h)=>{
   dome(x,y,z,r,h,false);
   for(const [a,n] of [[.597,8],[1.041,6],[pi/2,1]])for(let j=0;j<n;j++){
    const b=tau*(j+.5)/n,u=x+r*sin(b)*cos(a),v=y+.287+h*sin(a),w=z+r*cos(b)*cos(a);
    const tilt=.077,dir=[sin(b)*cos(a),sin(a),cos(b)*cos(a)];
    rod([u-dir[0]*tilt,v-dir[1]*tilt,w-dir[2]*tilt],[u+dir[0]*tilt,v+dir[1]*tilt,w+dir[2]*tilt],.127,brass,6);
    sphere(u+dir[0]*tilt,v+dir[1]*tilt,w+dir[2]*tilt,.087,.082,.087,0xb6d2cc,6,3);
   }
  };
  cyl(-.327,4.472,-1.04,2.156,.862,stone,16);
  bubble(-.327,4.828,-1.04,2.286,1.343);
  for(const s of [-1,1]){
   bubble(s*2.044,4.059,1.094,1.806,1.084);
   at(0,0,-.342,s*pi/2,()=>{for(let x of [-1.27,1.274])lancet(x,1.495,4.109,.619,1.476)});
  }
  chimney(3.164,4.009,-2.371,.734,2.214);
  const x=-1.346;
  box(x,1.955,2.81,3.252,3.91,.493,lightStone);
  door(x,.114,3.11,1.786,2.493,false,true);
  arch(x,1.964,3.265,2.133,1.342,.307,.521,lightStone,true,true);
  for(const s of [-1,1])box(x+s*1.223,.982,3.265,.325,1.964,.52,lightStone);
  box(x,.089,3.192,2.113,.178,.922,stone);
  barrel(-3.636,0,3.052,.857);
  table(2.146,0,3.122,3.187,.687,.544);
  for(let i=0;i<3;i++)box(1.443,.616+i*.147,3.139,1.032,.146,.569,i===1?linen:plaster);
  box(1.721,.727,3.455,.318,.512,.048,plaster);
  for(let i=0;i<2;i++)box(1.721,.541+i*.062,3.488,.313,.027,.014,band);
  cyl(2.877,.683,3.094,.236,.282,0xab592a,12,.435);
  cyl(2.877,.829,3.094,.382,.019,0x633719,12);
 }
 function fountain(){
  box(0,1.871,-.778,3.699,3.742,.799,stone);
  for(const s of [-1,1]){
   box(s*1.686,1.876,-.361,.367,3.748,.316,lightStone);
   box(s*1.686,.448,-.336,.52,.896,.408,baseStone);
   box(s*1.021,1.171,-.301,.292,1.177,.396,lightStone);
  }
  arch(0,1.743,-.301,1.768,1.012,.284,.396,lightStone,true,true);
  arch(0,1.743,-.332,2.355,1.293,.074,.372,lightStone,false,true);
  box(0,3.409,-.31,3.026,.41,.196,teal);
  for(let i=0;i<7;i++){
   const x=(i-3)*.417;
   const q=j=>[x+.186*sin(pi*j/4),3.409+.183*cos(pi*j/4),-.201];
   for(let j=0;j<8;j++)beam(q(j),q(j+2),.012,cream);
  }
  box(0,3.679,-.662,3.712,.145,1.162,oak);
  roof(0,3.761,-.699,3.998,1.574,.62);
  box(0,.106,.25,3.297,.212,1.867,baseStone);
  for(const s of [-1,1])box(s*1.525,.383,.335,.281,.762,1.803,lightStone);
  box(0,.381,1.103,3.348,.762,.295,lightStone);
  box(0,.568,.333,2.861,.145,1.303,0x548682);
  rod([0,1.52,-.461],[0,1.52,-.241],.184,brass,10);
  rod([0,1.52,-.296],[0,1.52,.106],.069,0xb7792d,8);
  rod([0,1.52,.101],[0,1.422,.188],.068,brass,8);
  cyl(0,1.372,.187,.059,.136,brass,8);
  cyl(0,.987,.187,.019,.695,0xadd8d1,7,.028);
  for(let i=0;i<3;i++)ring(0,.641,.188,.107+i*.107,.009,0x91bfba,14);
 }
 function pass(){
  for(const s of [-1,1]){
   const x=s*2.863;
   box(x,.962,0,2.22,1.924,2.932,baseStone);
   box(x,1.954,0,2.282,.205,3.025,stone);
   frame(x,2.048,0,2.116,2.866,1.721,boards);
   box(x,4.017,0,2.121,.626,2.859,boards);
   box(x,4.357,0,2.199,.106,2.94,oak);
   for(const a of [-1,1])for(const b of [-1,1])box(x+a*1.006,4.528,b*1.381,.187,1.574,.187,timber);
   for(const z of [-1.384,1.384])box(x,4.861,z,.096,.982,.106,oak);
   roof(x,5.271,0,2.836,3.624,1.082,.056);
   for(let i=0;i<4;i++){
    const u=s*(4.089+.242*i),h=2.813+rnd()*.33;
    cyl(u,h/2,0,.119,h,i%2?oak:boards,7);
    cyl(u,h+.184,0,.119,.368,boards,7,0);
    wrap([u,h-.482,0],[u,h-.353,0],.133,3);
   }
   for(const v of [-1,1]){
    box(s*1.549,1.989,v*.786,.275,3.978,.255,timber);
    beam([s*1.549,2.527,v*.786],[s*.56,3.558,v*.786],.221,oak);
   }
   for(let i=0;i<3;i++){
    const ax=x-.761+i*.223;
    rod([ax-.099,0,1.998],[ax,1.943,1.524],.037,oak,6);
    rod([ax,1.943,1.524],[ax+.018,2.206,1.483],.086,iron,4,0);
   }
  }
  for(const v of [-1,1]){
   box(0,3.634,v*.786,4.152,.32,.357,oak);
   for(let i=0;i<7;i++)rod([i*.527-1.581,3.631,v*.938],[i*.527-1.581,3.631,v*1.01],.046,iron,7);
  }
  for(let i=0;i<10;i++)box((i-4.5)*.332,3.827,0,.321,.127,2.133,boards);
  pennant(-1.122,3.874,0,2.266,1.166);
  pennant(.556,3.874,0,1.651,.879,0xca8735);
  rod([-2.424,.484,1.622],[-2.424,.484,1.749],.482,boards,16);
  ring(-2.424,.484,1.749,.464,.032,iron,16,5,'xy');
  sphere(-2.424,.484,1.789,.144,.144,.076,iron);
  table(3.372,0,1.854,.815,.518,.532);
 }
 function wedge(x,z,yaw,size){
  at(x,0,z,yaw,()=>{
   for(const s of [-1,1]){
    const low=(i,t)=>[s*(1.597*(1-t)-.092*sin(pi*t)),.111+2.267*t-.108*sin(pi*i/6)*t,1.559-i*3.118/6];
    for(let i=0;i<6;i++)for(let j=0;j<4;j++)panel(low(i,j/4),low(i+1,j/4),low(i+1,(j+1)/4),low(i,(j+1)/4),plaster,1-.031*(i%2));
    for(const v of [-1,1]){
     rod([s*1.581,0,v*1.529],[-s*.145,2.585,v*1.529],.052,oak,6);
     rod([0,2.371,v*1.576],[s*1.889,.077,v*1.736],.018,flax,5);
     rod([s*1.89,0,v*1.736],[s*1.93,.211,v*1.736],.041,oak,5);
    }
    face([0,2.371,1.56],[s*1.604,.104,1.56],[s*.955,.037,1.617],null,linen);
    beam([s*1.614,.117,-1.576],[s*1.614,.117,1.576],.056,linen);
    wrap([0,2.294,s*1.531],[0,2.439,s*1.531],.121,4);
   }
   face([-1.604,.111,-1.559],[1.604,.111,-1.559],[0,2.372,-1.559],null,linen);
   box(0,.047,0,2.957,.094,3.169,oak);
   box(0,.148,.117,1.469,.113,2.886,rug);
   sphere(0,.297,-1.092,.548,.119,.349,scarlet,8,3);
  },size);
 }
 function camp(){
  wedge(-.649,-1.542,.165,1.01);
  wedge(-2.915,1.503,.514,.604);
  wedge(2.941,.296,-.44,.639);
  pennant(1.595,0,-1.471,3.655,1.287);
  barrel(1.619,0,-.808,.979);barrel(-1.431,0,.715,.644);pot(2.273,0,-1.172,1.025);
  const x=.489,z=1.865;
  for(let i=0;i<13;i++){
   const a=tau*i/13,xx=x+.736*sin(a),zz=z+.736*cos(a);
   sphere(xx,.129,zz,.192,.152,.196,pick([0x95745c,0x90755e,0xb4a080]),6,3);
  }
  for(let i=0;i<3;i++){
   const a=i*tau/3+.318,u=sin(a),v=cos(a);
   rod([x+.963*u,0,z+.963*v],[x-.095*u,2.438,z-.095*v],.066,oak,7);
   rod([x+.634*u,.166,z+.634*v],[x-.634*u,.191,z-.634*v],.104,umber,7);
  }
  for(let i=0;i<13;i++){
   const a=rnd()*tau,r=.343*rnd(),h=.157+rnd()*.4;
   rod([x+r*sin(a),.221,z+r*cos(a)],[x+r*.678*sin(a),.221+h,z+r*.716*cos(a)],.123,pick([0xf55a0f,0xffae14,0xffde6d]),6,0);
  }
  wrap([x,2.093,z],[x,2.283,z],.124);
  for(let s of [-1,1])rod([x+s*.379,1.163,z],[x,1.625,z],.023,iron,6);
  rod([x,1.625,z],[x,2.219,z],.029,iron,6);
  sphere(x,.981,z,.393,.26,.393,0x392c25,12,4);
  cyl(x,1.155,z,.39,.049,iron,12);
  cyl(x,1.187,z,.348,.029,0x894122,12);
  for(let i=0;i<4;i++)rod([-2.183+i*.178,.083,2.613],[-2.132+i*.178,.088,3.367],.094,oak,8);
 }
 function bakery(){
  frame(0,0,-.993,4.868,2.641,2.658);
  door(-.235,.037,.347,1.063,2.073);
  at(0,0,-.993,pi/2,()=>window(0,1.375,2.451,.839,1.231));
  at(0,0,-.993,-pi/2,()=>window(0,1.375,2.451,.74,1.005));
  for(let s of [-1,1]){
   const x=s*2.356;
   box(x,.163,1.912,.365,.326,.367,baseStone);
   box(x,1.471,1.912,.194,2.489,.191,oak);
   beam([x,1.957,1.912],[x-s*.754,2.623,1.912],.154,oak);
   beam([x,1.957,1.912],[x,2.623,1.183],.154,oak);
  }
  box(0,2.596,1.923,4.845,.161,.179,timber);
  at(0,2.684,-.107,pi/2,()=>roof(0,0,0,5.041,5.463,1.156));
  const x=-1.373,z=1.183;
  for(let s of [-1,1])box(x+s*.75,.412,z,.316,.825,1.739,stone);
  box(x,.882,z,1.851,.266,1.801,baseStone);
  for(let i=0;i<7;i++)rod([x-.391+.197*(i%5),.134+.192*Math.floor(i/5),z-.537],[x-.391+.197*(i%5),.134+.192*Math.floor(i/5),z+.813-rnd()*.093],.105,oak,8);
  const profile=[[.833,1.01],[.837,1.394],[.762,1.74],[.619,2.067],[.387,2.296],[.274,2.371]];
  for(let i=0;i<profile.length-1;i++){
   const [r,y]=profile[i],[s,v]=profile[i+1];
   cyl(x,(y+v)/2,z,r,v-y,brick,14,s);
  }
  chimney(x,2.176,z,.511,2.329);
  box(x,1.281,z+.843,1.027,.561,.098,black);
  for(let i=0;i<10;i++){
   const q=j=>[x-.518*cos(j*pi/10),1.55+.397*sin(j*pi/10),z+.888];
   face([x,1.524,z+.889],q(i),q(i+1),null,black);
  }
  arch(x,1.549,z+.804,1.035,.39,.14,.269,brick);
  for(const s of [-1,1])box(x+s*.588,1.276,z+.804,.152,.557,.278,brick);
  for(let j=0;j<7;j++){
   const h=.12+rnd()*.26;
   cyl(x+(j-3)*.093,1.018+h/2,z+.916,.067,h,j%2?0xe76516:0xffb722,5,0);
  }
  const counter=1.259;
  for(const s of [-1,1])for(const v of [-1,1])box(counter+s*.806,.921,1.091+v*.303,.086,1.839,.098,oak);
  for(let i=0;i<3;i++){
   const y=.417+i*.511;
   box(counter,y,1.091,1.775,.085,.697,boards);
   for(let j=0;j<3;j++){
    const xx=counter+.498*(j-1);
    sphere(xx,y+.144,1.149,.245,.139,.218,j%2?0xda8426:0xe7a246,9,4);
    for(let t of [-1,1])beam([xx+t*.069-.023,y+.278,1.152],[xx+t*.069+.036,y+.241,1.278],.023,0xffce81);
   }
  }
  sack(1.305,0,1.897,.88);sack(.664,0,1.827,.683);
  beam([2.669,.121,1.034],[2.442,1.944,.313],.054,oak);
  sphere(2.453,1.884,.353,.073,.342,.214,boards,8);
 }
 function warehouse(){
  const w=5.757,d=4.216,z=-.877,front=z+d/2;
  box(0,1.388,z,w,2.776,d,stone);
  door(-.468,.058,front,2.546,2.435,true,true);
  window(1.941,1.532,front,.574,.669);
  box(0,2.843,z,w+.336,.224,d+.282,timber);
  for(const s of [-1,1]){
   at(0,0,z,s*pi/2,()=>{window(.319,1.634,w/2,.679,.672);window(-.649,4.208,w/2+.081,.578,.864);window(.819,4.208,w/2+.081,.578,.864)});
   box(s*w/2,4.023,z,.147,2.351,d,boards);
   box(s*2.286,4.04,front,1.287,2.328,.168,boards);
   for(const x of [s*1.646,s*(w/2-.025)])for(const v of [-1,1])box(x,4.048,z+v*d/2,.206,2.281,.255,timber);
   box(s*w/2,5.126,z,.193,.147,d+.091,oak);
  }
  box(0,4.04,z-d/2,w,2.328,.168,boards);
  for(let j=0;j<3;j++)for(let i=0;i<4;i++)sack((i-1.5)*.709,2.96,front-.289-j*.776,.91);
  for(let i=0;i<3;i++)sack((i-1)*.667,3.728,front-.696,.903);
  box(0,5.142,front,w+.217,.173,.235,timber);
  at(0,5.262,z,pi/2,()=>roof(0,0,0,d+.585,w+.947,1.369));
  box(.914,5.186,front+.507,.223,.175,2.87,oak);
  beam([1.643,3.748,front],[.914,5.186,front+1.457],.168,oak);
  const x=.914,q=front+1.455;
  wrap([x,5.182,q-.135],[x,5.182,q+.135],.153,5);
  rod([x,5.069,q],[x,4.752,q],.041,iron,6);
  rod([x-.103,4.735,q],[x+.103,4.735,q],.227,boards,12);
  rod([x-.129,4.735,q],[x+.129,4.735,q],.064,iron,8);
  for(const s of [-1,1]){
   rod([x,4.737,q+s*.192],[x,3.476,q+s*.041],.023,flax,6);
   for(const v of [-1,1]){
    rod([x,3.492,q],[x+s*.504,2.884,q+v*.421],.029,flax,6);
    rod([x+s*.504,2.884,q+v*.421],[x+s*.504,2.079,q+v*.421],.031,flax,6);
   }
  }
  ring(x,3.446,q,.086,.03,iron,10,4,'xy');
  crate(x,2.07,q,1.013);
  for(let j=0;j<3;j++)barrel(-3.436+j*.779,0,front+.729,.975-j*.117);
  crate(2.031,0,front+.686);crate(3.193,0,front+.827,1.163);crate(3.131,.969,front+.786,.835);
 }
 function net(){
  // İki köşe arasına asılan ağın gözleri çapraz, alt kenarı kendi ağırlığıyla sarkar.
  const q=(i,j)=>[2.819+.198*sin(i*pi/12)*sin(j*pi/12),3.49-.28*j/8-(.118+.966*j/8)*sin(i*pi/12),.358+2.436*(i/12-.5)];
  for(let i=0;i<=12;i++){
   if(i<12)for(let j=0;j<=8;j++)if((i+j)%2===0){
    if(j<8)rod(q(i,j),q(i+1,j+1),.012,flax,4);
    if(j>0)rod(q(i,j),q(i+1,j-1),.012,flax,4);
   }
   if(i<12)rod(q(i,8),q(i+1,8),.02,flax,5);
   if(i%2===0)sphere(...q(i,8),.067,.073,.067,0xb66530,6,3);
  }
 }
 function fisher(){
  box(-.43,1.26,-.479,4.122,2.519,3.317,stone);
  door(-.472,.039,1.194,1.092,1.973);
  at(1.616,0,-.479,pi/2,()=>window(.267,1.479,0,.56,.846));
  frame(-.579,2.523,-.407,4.494,3.831,2.47,plaster);
  window(-.613,3.737,1.524,1.189,1.488,teal);
  at(-2.838,0,-.384,-pi/2,()=>{for(let x of [-.897,.867])window(x,3.778,.01,.734,1.072,boards)});
  at(1.651,2.523,-.414,pi/2,()=>door(.369,.016,0,.912,1.967));
  for(let i=0;i<3;i++){
   const z=-1.885+i*1.584;
   beam([1.618,1.756,z],[2.689,2.519,z],.146,oak);
   box(2.143,2.523,z,1.368,.157,.137,timber);
   box(2.659,3.731,z,.145,2.491,.147,timber);
   beam([1.82,4.976,z],[2.659,4.422,z],.116,oak);
  }
  box(2.118,2.628,-.35,1.378,.11,3.639,boards);
  for(let i=0;i<16;i++)box(2.711,3.095,-1.954+i*.225,.069,.824,.059,oak);
  box(2.711,3.556,-.346,.129,.103,3.621,oak);
  for(let s of [-1,1]){
   const z=-.342+s*1.713;
   for(let i=0;i<6;i++)box(1.686+i*.199,3.095,z,.065,.824,.073,oak);
   box(2.163,3.556,z,1.203,.103,.119,oak);
  }
  at(0,0,-.685,0,net);
  at(-.066,5.004,-.396,pi/2,()=>roof(0,0,0,4.344,6.162,1.219));
  for(let i=0;i<2;i++){
   const x=.433+i*.277;
   rod([x,.072,1.753],[x+.276,2.012,1.224],.036,oak,7);
   beam([x,.021,1.756],[x+.088,.634,1.592],.208,boards,.063);
  }
  for(let i=0;i<4;i++)ring(-1.991,.511,1.309+i*.063,.471-i*.014,.047,flax,14,5,'xy');
  for(let i=0;i<3;i++)ring(-1.991,.51,1.493,.342-i*.076,.041,flax,14,5,'xy');
  for(let i=0;i<11;i++){
   const r=.344*cos(i*pi/26);
   ring(2.002,.063+i*.076,-1.733,r,.023,flax,11);
  }
  for(let i=0;i<10;i++){
   const a=tau*i/10,xz=r=>[2.002+sin(a)*r,-1.733+cos(a)*r];
   const [x,z]=xz(.343),[xx,zz]=xz(.276);
   rod([x,.014,z],[xx,.522,zz],.018,0xb17d49,5);
   rod([xx,.522,zz],[2.002,.924,-1.733],.018,0xb17d49,5);
  }
 }
 return {tent:()=>pavilion(false),bridge,well,mosque,bath,fountain,town:()=>pavilion(true),pass,camp,bakery,warehouse,'house-izmit':fisher};
}
