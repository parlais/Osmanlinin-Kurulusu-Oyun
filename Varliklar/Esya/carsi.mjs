import {PI,TAU,sin,cos,abs,sqrt,pow,max,min,hypot,signs,X,Y,Z,plus,sub,mul,cross,unit,lerp,each,row,around,wood,linen,metal,leather,stone,leaf,straw,oak,dark,grain,edge,ivory,tan,red,petrol,blue,gold,bronze,iron,steel,coal,hide,rope,rug} from './tezgah.mjs';
// E01 · Pazar yükleri. E02 · Ustaların aletleri.
export function goods(b){
 const {at,box,beam,rod,ball,face,grid,lathe,ring,pipe,rnd,noise,pick}=b;
 function barrel(detail=true){
  const shape=t=>.281+.068*sin(PI*t),sides=detail?18:12;
  lathe(dark,0,0,[[0,.28],[.39,.339],[.55,.339],[.94,.28],[.94,.25],[.885,.25],[.885,.001]],sides,true);
  each(sides,(i,u)=>{
   const a=TAU*u, f=TAU*.972/sides, g=pick([grain,oak,wood(0xa56837),wood(0xb0743d)]);
   grid(g,1,6,(x,t)=>[sin(a+x*f)*shape(t),.94*t,cos(a+x*f)*shape(t)],false,1,(x,t)=>[t,x*.25]);
   const p=(r,t)=>[sin(a+f*t)*r,.941,cos(a+f*t)*r];
   face(g,p(.25,0),p(shape(1),0),p(shape(1),1),p(.25,1));
  });
  for(const t of [.072,.282,.718,.928]){
   const y=.94*t,r=shape(t)+.012;
   lathe(iron,0,0,[[y-.037,r-.015],[y-.034,r],[y+.034,r],[y+.037,r-.015]],sides,true);
   if(detail)around(9,(_,a)=>ball(steel,r*sin(a),y,r*cos(a),.011,.012,.011,5,3));
  }
  each(7,(i,t)=>{
   const z=(i-3)*.068;
   box(i%2?grain:oak,0,.897,z,2*sqrt(.258**2-z*z),.018,.065);
  });
  if(detail)rod(dark,[.1,.9,.09],[.1,.917,.09],.034,.034,10)
 }
 function sack(open, stripe=red,detail=true){
  const neck=open?.66:.77;
  const levels=open?[[0,.255],[.054,.312],[.17,.327],[.43,.276],[.48,.238],[.51,.252],[.54,.266],[.63,.26],[.66,.238],[.64,.19],[.54,.183]]:
   [[0,.262],[.032,.31],[.146,.298],[.43,.275],[.554,.26],[.649,.216],[.714,.119],[.747,.07],[.80,.105],[.901,.164],[.882,.06],[.81,.002]];
  const get=(a,j,more=0)=>{
   const [y,r]=levels[j],wave=sin(5*a+.23*j)*.019+sin(9*a-.17*j)*.012;
   const d=r*(1+.07*cos(a*4)/(1+j))+.012*sin(3*a)+wave*(j>=7?1:.42)+more;
   return [d*sin(a)-.016*y, y+(j>4?.56:.12)*wave,.83*d*cos(a)+.054*y*y];
  };
  grid(ivory,detail?28:14,levels.length-1,(u,v,i,j)=>get(TAU*u,j),false,(u,v)=>.96+.068*sin(u*TAU*9+v));
  for(const offset of [.82,3.96])for(const [w,d] of [[.08,0],[.034,.111],[.034,-.111]]){
   grid(stripe,1,open?6:8,(u,v,i,j)=>get(offset+d+u*w,j,.004))
  }
  if(open){
   ball(straw(0xdca24d),-.01,.592,.015,.211,.088,.168,12);
   if(detail)each(62,()=>{
    const a=rnd()*TAU,d=sqrt(rnd());
    ball(pick([0xfab957,0xc78932,0xecc05e]),sin(a)*d*.186-.01,.684-d*d*.05,.016+cos(a)*d*.146,.012,.012,.018,5,3)
   })
  }else{
   for(const y of [neck-.031,neck-.009])ring(rope,[-.012,y,.03],.093,.014,'y',12,.076,5);
   for(const s of signs)pipe(rope,[[.04,.75,.09],[.025+s*.047,.697,.154],[.07*s,.533,.235]],.008,5)
  }
 }
 function sacks(){
  at([.338,0,-.162],.68,()=>sack(false,red),.95);
  at([-.335,0,-.119],-.3,()=>sack(false,petrol),1.12);
  at([.018,0,.273],.16,()=>sack(true,red),.93)
 }
 function basket(kind=0,detail=true){
  const r=y=>.212+y*.228;
  lathe(wood(0x87552b),0,0,[[0,.003],[0,.193],[.04,.226],[.37,.293],[.378,.259],[.208,.233]],18);
  const n=detail?24:16;
  around(n,(_,a)=>{
   const p=y=>[sin(a)*r(y),y,cos(a)*r(y)];
   rod(grain,p(.016),p(.374),.013,.011,5,true)
  });
  for(let j=0;j<(detail?10:4);j++){
   const y=(j+.5)*(detail?.034:.082);
   grid(j%3?rope:edge,n*2,1,(u,v)=>{
    const a=u*TAU,d=r(y)+.004+.012*sin(a*n/2+j*PI);
    return [sin(a)*d,y+(v-.5)*(detail?.028:.075),cos(a)*d]
   });
  }
  for(const y of [.026,.354,.382])ring(rope,[0,y,0],r(y),.017,'y',20,r(y),5);
  if(detail)for(const x of [-.011,.011])pipe(x<0?grain:rope,row(23,(_,u)=>[(.29+x)*cos(u*PI),.35+.380*sin(u*PI),.009*sin(u*TAU*7)+x]),.019,6);
  const colors=[[0xae3421,0xc64224,0xe0a72f,0x989831],[0x527e35,0x7a973b,0x97ac52],[0xd96521,0xee893b,0xb85822],[0xc59936,0xc7ac5a]];
  const fruit=(x,y,z)=>{
   const c=pick(colors[kind]),p=.063+rnd()*.017;
   ball(c,x,y,z,p,p*(kind===2?1.4:1),p,detail?8:6,detail?5:4,.044);
   if(detail){
    rod(dark,[x,y+p*.76,z],[x+.012,y+p+.025,z],.005,.004,4);
    if(rnd()<.66)ball(0x58722b,x+.032,y+p+.01,z,.037,.009,.018,5,3)
   }
  };
  ball(colors[kind][0],0,.321,0,.231,.082,.235,9,4);
  around(9,(i,a)=>fruit(.202*cos(a),.359+noise(.018),.202*sin(a)));
  around(5,(i,a)=>fruit(.128*sin(a),.435+noise(.024),.121*cos(a)));
  fruit(.014,.486,0)
 }
 function crate(){
  box(dark,0,.338,0,.858,.586,.596);
  for(const s of signs){
   each(7,(i,u)=>box(i%3?grain:oak,(i-3)*.114,.345,.302*s,.111,.546,.045,.004));
   each(5,i=>box(i%3?grain:oak,.434*s,.352,(i-2)*.115,.036,.565,.11,.004));
   for(const y of [.065,.625]){
    box(oak,0,y,.318*s,.957,.108,.057,.007);
    box(grain,.458*s,y,0,.056,.108,.575,.006);
   }
   beam(grain,[-.365,.121,s*.333],[.365,.565,s*.333],.033,.09,.005);
   for(const t of signs){
    box(oak,.423*s,.342,.305*t,.107,.554,.072,.005);
    for(const y of [.077,.614]){
     box(iron,.409*s,y,.348*t,.163,.127,.023,.003);
     box(iron,.484*s,y,.276*t,.02,.127,.142,.003);
     for(const x of [.37,.446])ball(steel,x*s,y,.363*t,.012,.013,.009,5,4);
    }
   }
  }
  each(5,i=>box(i%2?oak:grain,0,.654,(i-2)*.114,.88,.042,.111,.004));
  for(const s of signs)box(iron,s*.417,.681,0,.116,.021,.665,.005)
 }
 function roll(color){
  rod(color,[-.476,0,0],[.476,0,0],.138,.138,18);
  for(const s of signs){
   for(const x of [.298,.323,.386])rod(color===ivory?blue:tan,[x*s,0,0],[(x+.016)*s,0,0],.14,.14,18,true);
   pipe(color===blue?linen(0x527383):tan,row(49,(_,u)=>[.478*s,.131*u*cos(TAU*3*u),.131*u*sin(TAU*3*u)]),.011,4)
  }
 }
 function fringe(x,y,z,l,axis='x'){
  each(21,(i,u)=>{
   const d=(u-.476)*l;
   const a=axis==='x'?[x+d,y,z]:[x,y,z+d],end=axis==='x'?[x+d+noise(.01),y-.076,z+.018]:[x+(x>0?.094:-.094),y,z+d+noise(.01)];
   rod(i%3?ivory:tan,a,end,.007,.012,4,true)
  })
 }
 function cloth(){
  at([0,.142,-.178],.04,()=>roll(blue));
  at([0,.142,.134],-.044,()=>roll(ivory));
  at([0,.387,-.038],.072,()=>roll(red));
  const pts=[[-.16,.483],[-.07,.544],[.05,.527],[.133,.451],[.183,.336],[.261,.288],[.331,.224],[.348,.132],[.371,.083]];
  grid(rug,16,8,(u,v,i,j)=>[(u-.5)*.815,pts[j][1]+.007*sin(13*u),pts[j][0]+.014*sin(u*8)],true);
  fringe(0,.086,.371,.78)
 }
 function amphora(){
  const clay=stone(0xb85f35),rim=stone(0xe38f57);
  lathe(clay,0,0,[[0,.001],[0,.062],[.025,.085],[.06,.094],[.138,.129],[.296,.213],[.422,.254],[.535,.264],[.629,.231],[.682,.162],[.74,.103],[.825,.098],[.84,.121],[.88,.124],[.891,.106],[.872,.081],[.701,.078],[.66,.005]],24);
  for(const s of signs){
   pipe(clay,[[.085*s,.811,0],[.137*s,.84,0],[.196*s,.853,0],[.24*s,.827,0],[.262*s,.76,0],[.254*s,.68,0],[.206*s,.589,0]],.031,9)
  }
  for(const [y,r] of [[.28,.205],[.303,.218],[.523,.262],[.541,.263],[.671,.179],[.68,.162],[.821,.102],[.867,.124]])ring(rim,[0,y,0],r,.006,'y',24,r,5);
  rod(coal,[0,.7,0],[0,.712,0],.08,.08,16)
 }
 return {barrel,sacks,sack,basket,crate,cloth,amphora,fringe};
}

export function craft(b){
 const {at,box,beam,rod,ball,face,grid,lathe,ring,pipe,rnd,noise,pick}=b;
 const {basket,fringe}=goods(b);
 function anvil(){
  lathe(oak,0,0,[[0,0],[0,.312],[.31,.288],[.41,.296],[.423,.275],[.423,.003]],15,true);
  around(14,(i,a)=>rod(i%4?dark:grain,[.304*cos(a),.01,.304*sin(a)],[.284*cos(a),.41,.284*sin(a)],.012,.016,5,true));
  for(const y of [.102,.332]){
   lathe(iron,0,0,[[y-.028,.283],[y-.027,.313],[y+.027,.313],[y+.028,.282]],18,true);
   around(9,(i,a)=>ball(steel,.313*cos(a),y,.313*sin(a),.013,.014,.013,5,3))
  }
  ball(grain,0,.423,0,.275,.007,.276,16,4);
  box(iron,.008,.457,-.05,.371,.077,.252,.02);
  const steps=[[.47,.171,.109],[.491,.161,.092],[.542,.095,.059],[.618,.083,.052],[.67,.141,.072],[.718,.242,.086],[.771,.258,.088]];
  function pt(i,s,t){const [y,w,d]=steps[i];return [.034+w*s,y,-.052+d*t]}
  for(const s of signs)each(steps.length-1,i=>{
   const j=i+1;
   face(iron,pt(i,-s,s),pt(i,s,s),pt(j,s,s),pt(j,-s,s));
   face(iron,pt(i,s,s),pt(i,s,-s),pt(j,s,-s),pt(j,s,s))
  });
  box(steel,.034,.773,-.052,.522,.023,.18,.009);
  rod(iron,[-.203,.722,-.052],[-.479,.725,-.052],.076,.017,12);
  box(coal,.21,.786,-.05,.045,.002,.045);
  at([.182,.47,.16],.29,()=>{
   rod(grain,[-.173,.022,0],[.327,.022,0],.024,.018,9);
   box(steel,-.118,.022,0,.079,.101,.215,.013);
   box(iron,-.118,.022,.113,.079,.098,.026,.006)
  })
 }
 function loom(){
  for(const s of signs){
   box(oak,s*.894,.111,0,.193,.191,1.31,.018);
   box(dark,s*.894,1.152,0,.155,2.16,.178,.014);
   for(const t of signs){
    beam(grain,[s*.894,.147,t*.562],[s*.894,.765,0],.105,.122,.012);
    ball(iron,s*.992,.154,.485*t,.022,.022,.022,6,4)
   }
   for(const y of [.295,2.026]){
    for(const delta of [-.04,0,.04])ring(rope,[s*.894,y+delta,0],.113,.017,'y',8,.121,4)
   }
  }
  for(const y of [.306,1.98]){
   rod(grain,[-1.07,y,0],[1.07,y,0],.081,.081,14);
   rod(tan,[-.692,y,0],[.692,y,0],.099,.099,16);
  }
  each(39,i=>rod(i%4?ivory:tan,[(i-19)*.035,.394,.08],[(i-19)*.035,1.952,.084],.008,.008,4,true));
  rod(oak,[-1.022,1.35,.09],[1.022,1.35,.09],.026,.024,10);
  box(rug,0,.766,.108,1.347,.871,.028);
  for(const s of signs)box(red,.68*s,.765,.107,.025,.881,.036);
  box(tan,0,1.217,.138,1.399,.038,.068,.006);
  at([.654,1.506,.12],0,()=>{
   lathe(oak,0,0,[[-.21,.001],[-.133,.046],[-.094,.069],[.081,.069],[.127,.042],[.205,.002]],8);
   ball(red,0,.005,.059,.042,.117,.029,8)
  });
  pipe(tan,[[.65,1.37,.158],[.57,1.25,.166],[.414,1.189,.15]],.006)
 }
 function books(){
  const cols=[leather(0x87421f),leather(0x213a46),leather(0x953328)];
  each(3,i=>at([0,i*.107,0],[.034,-.105,.011][i],()=>{
   box(ivory,0,.052,0,.514,.075,.357,.006);
   for(const y of [.011,.096])box(cols[i],0,y,0,.556,.022,.395,.006);
   box(cols[i],0,.053,.184,.551,.089,.038,.013);
   for(const x of [-.236,-.186,.19,.239])box(gold,x,.054,.19,.015,.086,.039,.005);
   for(const s of signs){
    for(const z of [-.155,.155])box(gold,s*.24,.106,z,.062,.01,.049);
    box(gold,.218*s,.108,0,.006,.006,.264);
    box(gold,0,.108,.135*s,.44,.006,.006)
   }
   for(const angle of [0,PI/4])at([0,.11,0],angle,()=>ring(gold,[0,0,0],.109,.004,'y',4,.109,4));
   ring(gold,[0,.11,0],.051,.005,'y',8,.051,4);
   ring(gold,[0,.054,.208],.028,.004,'z',8,.028,5);
   each(3,j=>box(tan,.257,.03+.018*j,0,.004,.003,.331));
  }))
 }
 function seat(){
  box(oak,0,.192,0,1.555,.085,.068,.007);
  for(const s of signs){
   for(const t of signs){
    beam(oak,[.69*s,.413,.134*t],[.728*s,.025,.223*t],.094,.129,.014);
    ball(iron,.697*s,.396,.18*t,.014,.014,.014,7)
   }
   box(dark,.69*s,.183,0,.079,.09,.386,.008);
   box(oak,.69*s,.382,0,.14,.087,.428,.008);
   box(grain,0,.457,.102*s,1.8,.078,.201,.011);
   for(const t of signs)rod(iron,[s*.69,.487,t*.11],[s*.69,.497,t*.11],.018,.018,8)
  }
 }
 function pedestal(){
  lathe(bronze,0,0,[[0,.003],[.002,.154],[.035,.154],[.057,.11],[.083,.098],[.143,.055],[.165,.056],[.194,.042],[.239,.041]],10,true);
  rod(oak,[0,.184,0],[0,1.39,0],.041,.036,10);
  for(const y of [.212,1.274,1.33])rod(bronze,[0,y,0],[0,y+.043,0],.05,.05,12);
  lathe(bronze,0,0,[[1.332,.04],[1.38,.064],[1.465,.157],[1.502,.168],[1.51,.145]],6,true);
 }
 function lantern(){
  pedestal();
  lathe(0xffbb48,0,0,[[1.49,.004],[1.49,.125],[1.79,.125],[1.79,.001]],6,true);
  for(const y of [1.498,1.786,1.818])ring(gold,[0,y,0],.156,.012,'y',6,.156,6);
  around(6,(_,a)=>{
   const pt=(u,y,r=.149)=>[sin(a+u*PI/3)*r,y,cos(a+u*PI/3)*r];
   rod(bronze,pt(0,1.474),pt(0,1.815),.016,.016,7);
   for(const y of [1.509,1.59,1.672,1.754]){
    for(const s of signs)for(const z of signs){
     rod(iron,pt(.5,y+.043*z),pt(.5+s*.43,y),.005,.005,4,true);
    }
   }
   ball(gold,...pt(.5,1.83,.146),.012,.012,.012,6,3)
  });
  lathe(bronze,0,0,[[1.77,.101],[1.8,.171],[1.83,.16],[1.925,.035],[1.952,.027],[1.963,.002]],6,true);
  ring(bronze,[0,2.013,0],.066,.011,'z',18,.077);
 }
 function stall(){
  for(const s of signs){
   for(const t of signs){
    const h=t===1?2.21:2.66;
    box(oak,1.404*s,h/2,.855*t,.096,h,.096,.008);
    beam(grain,[1.404*s,h-.563,.855*t],[1.052*s,h-.151,.855*t],.075,.066);
    for(const i of [0,1,2])ring(rope,[1.404*s,h-.115-i*.028,.855*t],.092,.014,'y',7,.092,4);
    box(oak,1.238*s,.406,.455*t,.096,.812,.099,.007)
   }
   rod(grain,[-1.615,s===1?2.092:2.54,.855*s],[1.615,s===1?2.092:2.54,.855*s],.049,.049,10);
   beam(dark,[1.404*s,2.076,.855],[1.404*s,2.512,-.855],.075,.093);
   box(oak,0,.682,.488*s,2.641,.146,.069);
   box(grain,1.24*s,.36,0,.072,.096,1.047)
  }
  each(6,i=>box(i%2?grain:oak,0,.795,(i-2.5)*.178,2.716,.085,.176,.01));
  each(13,i=>{
   const x=(i-6.5)*.224,mat=i%2?red:ivory;
   grid(mat,3,12,(u,v)=>[x+u*.224,2.608-.459*v-.136*sin(PI*v)+.018*sin(PI*u),1.8*(v-.5)],true);
   grid(mat,4,1,(u,v)=>[x+u*.224,2.152-v*(.119+.074*sin(PI*u)),.902+v*.018]);
  });
  each(4,i=>at([-.998+i*.658,.836,.089],0,()=>basket([1,0,3,2][i],false),.93));
  at([.86,0,.34],.12,()=>basket(3,false),1.06);
  at([-1.46,0,.936],.12,()=>basket(1,false),.87);
  grid(rug,5,3,(u,v)=>[u*.755-.36,.84-.403*v,.536+sin(v*PI)*.056+.02*v],true);
  fringe(.012,.446,.56,.74)
 }
 return {anvil,'loom-frame':loom,books,bench:seat,lantern,stall,pedestal}
}
