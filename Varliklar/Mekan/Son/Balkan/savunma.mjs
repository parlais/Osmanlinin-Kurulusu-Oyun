import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,brick,slate,brass,iron,umber,black,cream} from '../../geometri.mjs';
import {pi,tau,sin,cos,sides,polar,rock,moss,sand,snow,coal,bark} from './ayrinti.mjs';

// İç kalelerdeki dar avlular ve burç konumları okunabilsin diye düşey
// oranlar büyütüldü. Kapı ayrıntıları ayrıca bağımsız yakın modellerdir.
export function savunma(k,p,h,d){
 const {at,box,beam,cyl,face,panel,rod,sphere,ring,pick,rnd}=k;
 const {wall,parapet,slit,blind,opening,edges,cliff,cutRock,prism,dwelling,shed,conic}=d;
 function quad(x,z,W,H,roof=true,rot=0,wide=false){
  const D=W*(wide?.817:.966);
  at(x,0,z,rot,()=>{
   box(0,H/2,0,W,H,D,stone);
   box(0,.132,0,W+.114,.27,D+.121,baseStone);
   h.belt(0,0,W,D,[H*.397,H-.511],brick,.117);
   h.both(0,0,W,D,L=>{
    if(wide)blind(H-.487,L,3,.227);
    for(let j=0;j<(wide?2:1);j++)slit(wide?(j-.5)*L*.386:0,H-(wide?1.19:.951),0,.11,.431)
   });
   if(roof)p.roof(0,H,0,W+.33,D+.281,W*.31,.092);
   else h.crenels(0,0,H,W,D,3,3,Math.min(W*.267,.421),wide)
  })
 }
 function round(x,z,r,H,n=12,roof=true,rot=0,cap=false){
  at(x,0,z,rot,()=>{
   prism(n,0,0,r*1.12,.47,r,baseStone);
   prism(n,.468,0,r,H,r,stone,true);
   for(let y of [H*.41,H-.577])prism(n,y,0,r+.027,y+.119,r+.027,brick);
   prism(n,H-.192,0,r+.015,H-.009,r+.084,lightStone);
   for(let i=0;i<n;i++)at(0,0,0,tau*i/n,()=>{
    if(i%2===0||n<6)slit(0,H-1.017,r*cos(pi/n),.099,.451);
    if(cap||!roof)box(0,H+.172,r*.9,Math.min(.32,r*2.88/n),.371,.239,stone)
   });
   if(roof)at(0,0,0,-pi/n-pi/2,()=>conic(H+.02,r*(cap?.87:1.12),r*.636,n,false,.045))
  })
 }
 function curtain(W,H,w=1.68,spring=1.59,dpth=.73,roof=false){
  const rise=w*.44,j=w+.909;
  for(const s of sides)at(s*(W+j)/4,0,0,0,()=>wall((W-j)/2,H,dpth));
  opening(0,0,w,dpth+.525,H+.86,spring,rise,j);
  if(roof)p.roof(0,H+.852,0,j+.33,dpth+1.43,.75,.175);
  else parapet(j+.033,H+.86,dpth+.53,.492,.361)
 }
 function komotini(){
  const u=7.201,H=3.68;
  box(0,-.121,0,15.083,.242,15.083,baseStone);
  box(0,.001,0,13.991,.048,13.991,0xcdb58c);
  for(let i=0;i<4;i++)at(0,0,0,pi*i/2,()=>{
   at(0,0,u,0,()=>{
    if(!i||i===1)curtain(2*u,H,1.433,1.59,.624);
    else wall(2*u,H,.624,true,.71,.39);
    for(let x of i<2?[-3.861,-1.498,3.514]:[-3.661,0,3.661])quad(x,.055,1.434,4.622,false);
    for(let side of sides)for(let x of [2.47,5.434])at(x*side,0,.321,0,()=>blind(3.018,1.387,3,.218))
   });
   round(u,u,1.152,5.048,12,true,0,true);
  });
  dwelling(-2.357,-3.36,3.206,2.691,1.86,0,true);
  dwelling(-4.346,.747,2.72,2.028,1.616,pi/2);
  shed(3.91,-2.926,3.559,2.01,1.934,-pi/2);
  shed(4.239,2.727,2.597,2.098,1.818,-pi/2);
  p.barrel(3.817,.034,2.818,.73);p.crate(3.766,.047,-3.138,.68);
  for(let i=0;i<17;i++)box(.114+sin(.41*i)*.419,.032,5.988-.513*i,1+.173*rnd(),.038,.436,pick(sand),sin(i)*.067)
 }
 function eastGate(){
  // Sağ kanatta duvar üstüne çıkan iki kollu merdiven.
  const H=5.862;
  opening(-.151,0,3.481,2.521,H,2.441,1.738,5.013,false,.296);
  for(const s of sides)at(-.151,0,s*1.266,s<0?pi:0,()=>{
   p.arch(0,2.441,.061,3.743,1.941,.123,.123,brick,false,false,16);
   blind(H-.86,4.691,8,.302);
   box(0,H-.416,.044,4.971,.161,.171,lightStone)
  });
  box(-4.091,3.908,.009,3.422,7.816,3.681,stone);
  h.belt(-4.091,.009,3.422,3.681,[.366,2.261,4.637,6.704],brick,.182);
  h.both(-4.091,.009,3.422,3.681,L=>{
   blind(6.928,L-.052,3,.493);
   for(let y of [1.57,3.87,5.733])slit(0,y,0,.196,.795)
  });
  h.crenels(-4.091,.009,7.816,3.422,3.681,4,4,.572);
  box(3.859,2.993,-.624,3.021,5.986,1.32,stone);
  at(3.859,0,-.624,0,()=>parapet(3.032,5.986,1.254,.688,.472));
  at(-.041,0,-1.094,0,()=>parapet(4.861,6.022,.428,.787,.511));
  box(-.041,H+.083,-1.094,4.894,.206,.421,lightStone);
  at(3.857,0,-1.29,pi,()=>{blind(5.321,2.968,4,.301);slit(0,2.966,0,.19,.726)});
  // Üst kol sur boyunca yükselir.
  for(let j=0;j<9;j++){
   const ht=H-.294*j;
   box(2.512+j*.302,ht/2,.75,.308,ht,1.417,stone);
   box(2.535+j*.302,ht+.013,.744,.326,.086,1.495,lightStone)
  }
  box(4.848,1.767,1.603,1.204,3.534,1.182,stone);
  h.steps(4.848,0,2.186,1.174,3.245,10,.302);
  box(3.298,1.016,1.482,1.126,2.032,.037,umber);
  h.archWindow(3.298,.113,1.51,.881,2.419,brick,true);
  p.door(3.298,.059,1.511,.742,1.743)
 }
 function cirmen(){
  const loop=[[-4.804,6.557],[4.804,6.557],[5.705,1.257],[5.469,-5.94],[1.919,-7.149],[-4.911,-6.677],[-5.581,-1.12]];
  cliff(loop,1.53,1.196,rock,sand,(x,z)=>z>5&&Math.abs(x)<1.97);
  edges(loop,(L,i)=>{
   if(i===0)curtain(L,3.028,1.872,1.429,.68);
   else wall(L,i===3?3.149:3.021,.627,false,.873,.444)
  });
  for(const s of sides)quad(s*2.223,6.598,2.277,4.788,true,0,true);
  quad(1.913,-6.588,2.435,5.549,false,-.141,true);
  quad(-4.712,-6.373,1.827,4.134,false,.257);
  shed(-2.693,-1.925,5.328,2.151,1.972,pi/2);
  dwelling(2.594,-2.541,2.702,2.2,1.818,-pi/2);
  p.barrel(-2.621,.008,-.819,.778);p.crate(-2.658,.008,-1.931,.81);
  for(let i=0;i<7;i++){
   const H=(7-i)*.204;
   box(0,-1.53+H/2,7.127+.269*i,2.236,H,.274,pick([0xb9986f,0xb7a276,0xb0976a]))
  }
  for(let i=0;i<8;i++){
   let x=1.708+.243*rnd();cutRock((i%2?1:-1)*x,-1.497,7.61+i*.14,.54,.679,.43,rock)
  }
 }
 function hisarlik(){
  const loop=[[-1.781,8.313],[2.287,7.935],[4.774,4.362],[5.007,.375],[4.617,-3.714],[3.236,-6.509],[.897,-8.484],[-1.723,-8.233],[-4.014,-5.813],[-4.931,-2.269],[-4.923,1.736],[-4.603,4.943]];
  cliff(loop,2.224,1.172,rock,moss,(x,z)=>x>4&&Math.abs(z-2.34)<1.61);
  edges(loop,(L,i)=>{
   if(i===2)curtain(L,2.598,1.482,1.263,.463);
   else wall(L,2.598,.516,false,.696,.36)
  });
  loop.forEach(([x,z],i)=>{
   const a=Math.atan2(x,z);
   if([1,4,7,10].includes(i))round(x,z,1.03,3.358,3,false,a-pi/3);
   else if([0,5,8,11].includes(i))round(x,z,.889,3.868,10,true,a);
   else quad(x,z,1.415,3.685,true,a)
  });
  // Ana girişte iki ek dörtgen burç, çevre boyunca toplam on dört.
  for(let s of sides)quad(5.109-s*.069,2.369+s*1.123,1.052,3.669,false,pi/2-.06);
  for(let i=0;i<32;i++){
   const z=(rnd()-.5)*12.73;
   cutRock((rnd()-.5)*(4.7-Math.abs(z)*.43)-.57,-.01,z,.392+rnd()*.601,.22+rnd()*.762,.86,rock,5)
  }
  for(let i=0;i<8;i++){
   const x=5.72+i*.174,H=2.202-i*.267;
   box(x,H*.5-2.224,2.344, .186,H,1.444,baseStone)
  }
 }
 function cherven(){
  const yard=[[-4.635,1.398],[1.992,2.918],[4.532,1.927],[4.321,-.995],[-2.87,-2.231],[-4.634,-.229]];
  cliff(yard,.967,1.085,rock,sand);
  for(const s of sides)at(s*3.11,0,-.705,s*.165,()=>wall(3.173,3.033,.746,true,.749));
  box(-.135,3.505,-.235,3.686,7.01,3.418,stone);
  box(-.135,.269,-.235,3.851,.543,3.552,baseStone);
  h.belt(-.135,-.235,3.686,3.418,[.653,2.828,5.317,6.901],brick,.125);
  h.both(-.135,-.235,3.686,3.418,(W,s,side)=>{
   for(let i=0;i<5;i++){
    const x=(i-2)*W*.174;
    box(x,6.827,.079,.143,.331,.183,oak);
    beam([x,6.927,.33],[x,6.538,.081],.111,timber)
   }
   for(let x of [-.853,0,.853])slit(x,6.031,0,.167,.686);
   if(!side&&s>0){
    h.archWindow(-.411,.08,0,1.112,2.313,lightStone);
    p.door(-.411,.071,.057,.844,1.761);
    p.arch(-.411,1.803,.078,1.105,.61,.156,.216,brick);
    for(let x of [-.78,.66])slit(x,4.182,0,.161,.682)
   }else if(side&&s>0){
    h.archWindow(-.689,3.215,0,.884,1.73,brick);
    p.door(-.689,3.246,.061,.673,1.217);
    slit(.741,4.032,0,.163,.615)
   }else for(let y of [1.794,4.183])slit(0,y,0,.173,.672)
  });
  d.pentRoof(-.135,7.023,-.235,4.396,4.138,1.51,.048);
  const x=2.439,z=.437;
  box(x,3.107,z,1.769,.178,1.354,boards);
  for(let s of sides){
   box(x+.616,1.82,z+s*.547,.16,3.639,.147,oak);
   beam([x+.619,3.702,z+s*.547],[x-.729,3.702,z+s*.547],.091,oak);
   beam([x+.621,2.236,z+s*.543],[x-.214,3.072,z+s*.543],.125,timber)
  }
  at(x,0,z+.675,0,()=>{
   for(let i=0;i<12;i++)box(0,3.108-i*.259,.208*i,1.16,.11,.212,boards);
   for(let s of sides){
    const x=s*.543;
    beam([x,3.027,-.098],[x,.011,2.32],.122,timber);
    beam([x,3.861,-.1],[x,.944,2.303],.092,oak);
    for(let i=0;i<=11;i+=2)box(x,3.372-i*.259,.208*i,.088,.984,.088,oak)
   }
  });
  h.steps(-.537,-.935,2.488,1.499,.981,5,.18,baseStone)
 }
 function babaVida(){
  const outer=[[-6.941,6.537],[7.102,6.537],[6.151,-6.638],[-5.931,-6.512]];
  const inner=[[-4.363,3.663],[4.394,3.663],[4.251,-3.939],[-4.266,-3.939]];
  box(0,-.213,0,18.713,.184,17.435,0x416e6e);
  for(let i=0;i<39;i++){
   const s=rnd()>.5?-1:1;
   let x=s*(7.836+rnd()*1.104),z=(rnd()-.5)*16;
   if(i%2)[x,z]=[z,x*.927];
   box(x,-.117,z,.16+rnd()*.357,.016,.037,i%3?0x589291:0x7baba3)
  }
  for(let i=0;i<4;i++){
   let a=outer[i],b=outer[(i+1)%4];
   face([a[0],0,a[1]],[b[0],0,b[1]],[0,0,0],null,0xb49970);
   panel([a[0],0,a[1]],[b[0],0,b[1]],[b[0],-.131,b[1]],[a[0],-.131,a[1]],baseStone)
  }
  edges(outer,(L,i)=>{
   if(i===0)curtain(L,2.693,1.551,1.572,.813,true);
   else wall(L,2.693,.813,true,.761);
   if(i>0)for(let s of sides)h.buttress(s*L*.202,.409,.594,2.465,.842)
  });
  for(let i=0;i<4;i++){
   const [x,z]=outer[i];
   if(i<2)quad(x,z,1.842,3.65,true,i?.093:-.114);
   else quad(x,z,1.545,3.274,false)
  }
  edges(inner,(L,i)=>{
   if(!i)curtain(L,4.386,1.415,1.321,.797);
   else wall(L,4.386,.791,true,.843)
  });
  for(const [x,z] of inner)quad(x,z,1.834,5.45,true,0,true);
  for(let [x,z] of [[-4.321,.297],[4.319,-.731],[-1.821,3.66],[1.919,3.66]])
   quad(x,z,1.173,4.881,true);
  at(-.313,0,-3.222,0,()=>{
   box(0,3.49,0,4.364,6.98,3.388,stone);
   h.belt(0,0,4.364,3.388,[2.356,4.498,6.727]);
   h.both(0,0,4.364,3.388,L=>{
    blind(5.914,L,5,.488);for(let x of [-1,0,1])slit(x,5.012,0,.126,.627)
   });
   p.roof(0,6.979,0,4.892,3.907,1.316,.092)
  });
  const x=.081;
  for(let j=0;j<13;j++)box(x,.12-.017*j,6.776+.237*j,1.688,.128,.227,boards);
  for(let s of sides){
   let u=x+.842*s;
   beam([u,-.015,6.579],[u,-.134,9.737],.094,timber);
   beam([u,.891,6.688],[u,.696,9.635],.094,oak);
   for(let j=0;j<=4;j++){
    box(u,.513-j*.046,6.724+j*.716,.108,.915,.125,oak);
    if(j!==4)beam([u,.834-.046*j,6.73+.716*j],[u,.263-.046*j,7.426+.716*j],.063,oak)
   }
   rod([x+s*.777,2.791,7.187],[u,.145,9.441],.033,iron,6)
  }
 }
 function sratsimir(){
  for(let s of sides)at(3.496*s,0,-.655,0,()=>wall(2.629,3.187,.839,true,.694,.511));
  box(0,4.702,0,4.703,9.404,4.405,stone);
  box(0,.312,0,4.929,.629,4.663,baseStone);
  h.belt(0,0,4.703,4.405,[.796,2.797,3.019,4.947,5.117,7.101,7.318,9.125],brick,.116);
  h.both(0,0,4.703,4.405,(L,s,side)=>{
   for(let row=0;row<3;row++){
    const y=4.127+row*2.084,n=row===2?5:4;
    blind(y,L-.01,n,.456);
    for(let i=0;i<n;i++){
     const x=L*((i+.5)/n-.5);
     if(i%2===(row+(side?1:0))%2||row===2)slit(x,y-.263,0,.156,.718);
     else {
      const D=.214;
      face([x-D,y-.224,.018],[x,y+.08,.018],[x+D,y-.224,.018],[x,y-.524,.018],brick)
     }
     box(x-.437*L/n,y-.368,.052,.103,.722,.109,lightStone)
    }
   }
   if(!side&&s>0){
    h.archWindow(0,.065,0,1.512,2.431,baseStone,true);
    p.arch(0,1.771,.092,1.673,.887,.151,.228,brick);
    p.door(0,.081,.102,1.18,1.695,true,true)
   }else for(let j of sides)slit(j*.977,1.787,0,.197,.714)
  });
  d.cornice(0,9.383,0,4.766,4.467,12);
  d.pentRoof(0,9.466,0,5.234,4.984,1.619,.04)
 }

 function silistra(){
  const loop=[[-3.595,6.523],[3.595,6.523],[7.262,3.671],[7.735,-1.374],[5.472,-5.622],[-6.391,-5.627],[-8.114,-1.761],[-7.932,3.856]];
  for(let i=0;i<loop.length;i++){
   const [x,z]=loop[i],[u,v]=loop[(i+1)%loop.length];
   face([0,.007,0],[x,.007,z],[u,.007,v],null,0xc4a87d)
  }
  edges(loop,(L,i)=>{
   if(!i)curtain(L,3.238,1.716,1.571,.803);
   else wall(L,3.238,.803,true,.746,.422)
  });
  loop.forEach(([x,z],i)=>{
   if([4,5].includes(i))quad(x,z,1.778,4.383,true,0,true);
   else{
    const n=i%3?5:3,angle=Math.atan2(x,z)+pi/n;
    round(x,z,1.218,4.136,n,true,angle);
    at(x,0,z,angle,()=>prism(n,0,0,1.688,2.454,1.21,baseStone))
   }
  });
  for(let x of [-2.47,3.32])h.buttress(x,-5.964,.598,2.976,-.949);
  dwelling(-3.942,-2.777,3.343,2.435,1.924,.198,true);
  dwelling(2.612,-3.419,3.996,2.393,1.684,-.023);
  dwelling(4.615,.384,2.935,2.152,1.789,-pi/2);
  shed(-3.843,1.537,3.586,1.959,2.157,.342);
  for(let j=0;j<16;j++)at(.182,0,-.133,tau*j/16,()=>{
   box(0,.382,.61,.238,.726,.152,h.mortar);
   box(0,.765,.61,.239,.117,.218,lightStone)
  });
  cyl(.182,.267,-.133,.547,.081,0x306469,16);
  for(let s of sides)p.chimney(2.627+s*1.189,1.999,-3.657,.326,1.194);
  p.barrel(-3.882,.037,1.691,.757);p.sack(-2.936,.042,1.549,.681)
 }
 function southGate(){
  const H=6.335;
  opening(0,0,3.009,2.561,H,2.718,1.584,6.638,false,.281);
  for(let s of sides){
   at(0,0,s*1.28,s<0?pi:0,()=>{
    p.arch(0,2.719,.081,3.292,1.739,.136,.105,brick,false,false,16);
    blind(5.157,3.448,5,.407);
    box(0,5.781,.055,4.032,.161,.135,brick);
    box(0,5.953,.05,4.032,.11,.149,lightStone)
   });
   at(s*3.264,0,.224,s*pi/10,()=>{
    prism(5,0,0,2.124,1.904,1.785,baseStone);
    prism(5,1.901,0,1.789,7.961,1.746,stone,true);
    for(let y of [2.007,2.214,4.447,4.687,7.524])prism(5,y,0,1.826,y+.119,1.826,brick);
    for(let j=0;j<5;j++)at(0,0,0,tau*j/5,()=>{
     const z=1.748*cos(pi/5);
     at(0,0,z,0,()=>{
      blind(6.895,1.994,2,.403);
      for(let x of [-.474,.482])slit(x,6.412,.001,.154,.786);
      slit(0,3.403,.019,.154,.657)
     })
    });
    prism(5,7.76,0,1.784,7.926,1.934,lightStone);
    at(0,0,0,-pi/5-pi/2,()=>conic(7.947,2.117,1.517,10,false,.064))
   })
  }
  parapet(4.341,H,2.282,.627,.541)
 }
 function jajce(){
  const loop=[[-4.037,8.301],[1.21,8.027],[5.243,5.331],[5.771,-1.333],[4.432,-6.012],[.083,-8.174],[-2.987,-8.332],[-5.147,-3.789],[-5.298,1.823]];
  cliff(loop,3.252,1.174,rock,moss,(x,z)=>x>1.72&&z>5.23);
  edges(loop,(L,i)=>{
   if(i===1)curtain(L,3.481,1.465,1.244,.561);
   else wall(L,i===4||i===5?4.337:3.461,.724,false,.887,.495);
   if(i===2||i===7||i===8)h.buttress(.044,.359,.696,3.368,.831)
  });
  for(let [j,H] of [[0,4.812],[3,4.077],[5,5.025],[6,4.681]]){
   const [x,z]=loop[j];
   at(x,0,z,Math.atan2(x,z),()=>{
    box(0,H/2,0,1.924,H,1.687,h.mortar);
    h.crenels(0,0,H,1.924,1.687,3,3,.53);
    slit(0,H-1.157,.844,.156,.676)
   })
  }
  dwelling(2.479,-2.111,4.909,2.145,2.337,-pi/2+.116);
  dwelling(-2.439,4.676,2.587,1.866,1.895,.13);
  for(let i=0;i<54;i++){
   let x=(rnd()-.5)*5.881,z=(rnd()-.5)*12;
   if(Math.abs(x)<1.42)continue;
   cutRock(x,0,z,.12,.057,.099,moss,4)
  }
  at(3.227,0,6.669,.588,()=>{
   h.steps(0,-1.7,.17,1.716,1.72,8,.201);
   h.steps(.005,-3.207,1.764,1.761,1.547,7,.207)
  })
 }
 function bearTower(){
  const n=28,R=3.296,r=1.439;
  for(let s of sides)at(s*3.816,0,-1.032,s*.177,()=>wall(2.532,3.024,.762,false,.626,.377));
  // Duvar örgüsü ile iç boşluk ayrı ışın testlerine girer.
  const levels=[[0,R+.171,r],[.756,R+.037,r],[2.347,R,1.458],[2.881,R-.015,1.466],[3.261,R-.035,2.039],[4.151,R-.066,2.075],[5.354,R-.116,2.117],[5.973,R-.141,2.12]];
  for(let j=0;j<levels.length-1;j++){
   let [y,u,w]=levels[j],[Y,U,W]=levels[j+1];
   for(let i=0;i<n;i++){
    const a=i*tau/n,b=(i+1)*tau/n;
    const hit=(j===2&&i%7===0)||(j===5&&i%7===3);
    if(!hit){
     panel(polar(0,y,0,u,a),polar(0,y,0,u,b),polar(0,Y,0,U,b),polar(0,Y,0,U,a),j?stone:baseStone);
     panel(polar(0,y,0,w,b),polar(0,y,0,w,a),polar(0,Y,0,W,a),polar(0,Y,0,W,b),baseStone,.854)
    }else{
     for(let t of [a,b])panel(polar(0,y,0,w,t),polar(0,y,0,u,t),polar(0,Y,0,U,t),polar(0,Y,0,W,t),baseStone);
     for(let [t,A,B] of [[y,u,w],[Y,U,W]])panel(polar(0,t,0,A,a),polar(0,t,0,A,b),polar(0,t,0,B,b),polar(0,t,0,B,a),lightStone);
     for(let t of [a,b])at(0,0,0,t,()=>{
      const side=t===a?1:-1;
      box(side*.126,(Y+y)/2,U-.063,.281,Y-y,.28,stone)
     })
    }
   }
  }
  for(let j=0;j<n;j++){
   let a=tau*j/n,b=tau*(j+1)/n,T=6.183+(rnd()-.5)*.082;
   for(const radius of [3.195,2.073])panel(polar(0,5.968,0,radius,a),polar(0,5.968,0,radius,b),polar(0,T,0,radius,b),polar(0,T,0,radius,a),lightStone);
   for(const s of [a,b])panel(polar(0,5.944,0,2.074,s),polar(0,T,0,2.074,s),polar(0,T,0,3.194,s),polar(0,5.944,0,3.194,s),baseStone);
   panel(polar(0,T,0,3.196,a),polar(0,T,0,3.196,b),polar(0,T,0,2.073,b),polar(0,T,0,2.073,a),j%3?lightStone:stone)
  }
  for(const [y,R] of [[1.614,3.356],[3.609,3.278],[5.566,3.214]])prism(n,y,0,R,y+.104,R,brick,false,0);
  cyl(0,.109,0,r+.036,.158,coal,n);
  for(let i=0;i<23;i++){
   const t=i*.174,H=.136+i*.13;
   at(0,0,0,t,()=>box(0,H,1.051,.237,.134,.819,oak))
  }
 }
 return {'komotini-fort':komotini,'komotini-east':eastGate,'cirmen-castle':cirmen,'kyustendil-hisarlaka':hisarlik,
  'cherven-tower':cherven,'vidin-baba-vida':babaVida,'vidin-sratsimir':sratsimir,'silistra-citadel':silistra,
  'silistra-south':southGate,'jajce-fort':jajce,'jajce-bear':bearTower};
}
