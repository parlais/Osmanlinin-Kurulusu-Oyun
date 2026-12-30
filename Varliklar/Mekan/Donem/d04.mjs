// Tarihî siluetler ve ortak malzemeler. Bütün ölçüler küçültülmüş oyun ölçeğinde.
import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,scarlet,teal,rug,brick,slate,brass,iron,umber,black,cream} from '../geometri.mjs';
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
import {historicParts} from './parcalar.mjs';
export function sheet04(k,p){
 const {at,box,face,panel,beam,rod,cyl,sphere,ring,pick,rnd}=k;
 const {roof,lean,frame,window,door,arch,spandrel,column,arcade,dome,barrel,sack,pot,crate,table,chimney,fence}=p;
 const {pale,mortar,lead,trim,archWindow,drum,coneRoof,crenels,towerBox,wall,passage,canopy,buttress,
  minaret,finial,cypress,plants,steps,belt,panes,both,basin,gallery,portal,canopyRow}=historicParts(k,p);
 function beySarayi(){
  box(0,.147,0,14.757,.293,10.712,baseStone);
  for(let s of [-1,1]){
   wall(7.144*s,-5.281,7.144*s,5.177,2.439,.487,13,2.439,false);
   wall(7.144*s,5.177,1.298*s,5.177,2.439,.487,7,2.439,false);
   for(let j=0;j<3;j++)box(s*(2.679+j*1.603),1.468,5.434,.081,.358,.022,black);
   const x=s*5.051;
   box(x,1.415,-1.884,3.474,2.83,5.656,stone);
   frame(x,2.843,-2.322,3.68,4.844,2.721);
   roof(x,5.613,-2.374,4.36,5.747,1.313,.087);
   panes(x,3.41,.116,3,.936,.51,1.382,timber,true,true);
   at(x,0,-2.314,s*pi/2,()=>panes(0,3.461,1.861,3,1.309,.62,1.362,timber,true,true));
   at(x,0,-4.768,pi,()=>panes(0,3.537,0,2,1.41,.658,1.299,timber,true,true));
   frame(x,.288,1.559,3.166,2.301,2.142);
   door(x-.408*s,.307,2.721,.822,1.698,false);
   window(x+.767*s,1.494,2.732,.547,.758);
   lean(x,2.488,1.495,3.998,3.081,.822);
   plants(s*3.011,.262,3.039,1.782,4);
   pot(s*2.791,.284,2.408,.702);
   box(s*2.353,2.936,.092,.178,5.667,.198,timber);
   for(let v of [-1,1])beam([s*2.338,2.164,.086],[s*2.338+v*.623,2.914,.086],.129,timber);
  }
  portal(0,.218,5.099,1.818,2.716);
  for(let j=-2;j<=2;j++)box(.574*j,3.329,5.144,.314,.433,.392,stone);
  box(0,1.49,-2.91,7.922,2.991,4.259,lightStone);
  frame(0,2.983,-2.902,7.561,4.196,2.961);
  box(0,2.914,-.121,5.083,.231,1.751,oak);
  door(0,.871,-.767,1.328,1.717,false,true);
  steps(0,.276,-.577,2.103,.609,3,.327);
  panes(0,3.758,-.78,5,1.122,.654,1.47,timber,true,true);
  at(0,0,-5.013,pi,()=>panes(0,3.709,0,5,1.189,.643,1.484,timber,true,true));
  box(0,3.958,.697,5.026,.156,.149,oak);
  for(let j=-8;j<=8;j++)box(j*.288,3.459,.697,.068,.944,.069,boards);
  for(let s of [-1,1])box(s*.572,3.539,.778,.92,.974,.058,s===1?teal:linen);
  roof(0,5.993,-2.299,8.221,5.986,1.754,.243);
  roof(0,5.517,-.01,5.541,2.513,1.113,.268);
  cypress(-5.073,.238,3.826,1.481);
  plants(4.855,.256,4.126,3.079,7);
 }
 function hudavendigar(){
  box(0,.193,0,11.732,.387,10.193,baseStone);
  box(0,3.241,-1.031,10.722,6.488,7.992,stone);
  box(0,4.843,3.928,10.747,3.298,1.946,stone);
  belt(0,-1.031,10.722,7.992,[.678,2.631,3.149,3.619,5.856,6.258],brick,.153);
  gallery(0,.308,4.759,10.164,2.881,5,true,true);
  for(let i=-2;i<=2;i++){
   const x=i*2.033;
   box(x,.393,3.802,.823,.023,1.192,rug);
   panes(x,3.979,4.91,2,.621,.451,1.128,lightStone,true,true);
   cyl(x,4.424,5.031,.093,1.056,lightStone,8);
   arch(x,4.748,4.96,1.613,1.018,.195,.289,brick,false,true,12);
   box(x,3.84,4.978,1.498,.141,.229,baseStone);
  }
  for(let y of [3.321,3.674,5.979,6.332])box(0,y,3.967,10.825,.157,2.002,brick);
  for(let s of [-1,1]){
   at(s*5.379,0,-1.025,s*pi/2,()=>{
    for(let y of [.957,3.971])panes(0,y,0,4,1.874,.647,1.417,brick,true,true);
    panes(-s*4.959,4.053,0,2,.67,.435,1.109,brick,true,true);
   });
   panes(s*2.766,.931,2.988,2,1.495,.772,1.361,brick,true,true);
  }
  door(0,.389,2.991,1.431,2.161,false,true);
  at(0,0,-5.04,pi,()=>{for(let y of [.889,3.974])panes(0,y,0,5,1.921,.668,1.29,brick,true,true)});
  roof(0,6.547,-.074,11.364,10.629,1.511,.067);
  drum(0,7.168,-.164,3.091,1.247,12,stone,brick,true);
  dome(0,8.244,-.164,3.254,2.107);
  minaret(4.939,-2.067,10.985,1,stone,.287,'ring',.496);
 }
 function tomb(){
  const glaze={...teal,tint:0x19818b,base:0x0f7276,size:2.387},r=3.357,a=r*cos(pi/8);
  cyl(0,.393,0,r+.169,.789,stone,8);
  cyl(0,.844,0,r+.086,.143,lightStone,8);
  cyl(0,3.671,0,r,5.653,glaze,8);
  for(let j=0;j<8;j++)at(0,0,0,(j+.5)*pi/4,()=>{
   const w=2*r*sin(pi/8);
   // Gerçek sekizgenin her yüzünde çini derzleri, bordür ve ikili pencereler.
   for(let l=1;l<9;l++)box(-w/2+w*l/9,3.715,a+.01,.012,5.478,.013,0x6ea3a0);
   for(let l=1;l<19;l++)box(0,.938+l*.285,a+.012,w,.014,.014,0x75a6a4);
   for(let s of [-1,1]){
    box(s*(w/2-.083),3.713,a+.022,.081,5.593,.034,0x94c1ac);
    for(let i=0;i<13;i++){
     const x=s*(w/2-.088),y=1.198+i*.416;
     face([x-.054,y,a+.041],[x,y+.137,a+.041],[x+.054,y,a+.041],[x,y-.137,a+.041],0x215655);
    }
   }
   if(j!==0)for(let y of [1.579,4.573]){
    panes(0,y,a+.027,2,.481,.367,1.027,lightStone,true,true);
    arch(0,y+.828,a+.076,.998,.555,.128,.169,lightStone,false,true,10);
    box(0,y-.024,a+.089,1.176,.107,.151,lightStone);
   }
  });
  at(0,0,0,pi/8,()=>{
   portal(0,.891,a+.167,1.458,3.887);
   for(let i=0;i<4;i++)for(let j=0;j<5-i;j++){
    const x=(j-(4-i)/2)*.263;
    cyl(x,3.702+.228*i,a+.448,.111,.209,lightStone,6,.183);
   }
   steps(0,0,a+.397,2.216,.923,5,.253);
   for(let s of [-1,1])beam([s*1.142,1.15,a+.398],[s*1.142,.283,a+1.71],.17,lightStone);
  });
  cyl(0,6.439,0,r+.076,.182,lightStone,8);
  cyl(0,6.598,0,r+.122,.167,slate,8);
  dome(0,6.508,0,3.234,2.371);
 }
 function nicaea(mosque){
  const main=mosque?pale:stone;
  box(0,.147,-.743,7.656,.296,8.127,baseStone);
  box(0,1.713,-.742,7.174,3.431,7.876,main);
  box(0,3.836,-.742,4.218,3.237,7.889,main);
  belt(0,-.742,7.174,7.876,mosque?[.441,.731]:[.432,.798,2.257,2.658,3.251],brick,.121);
  belt(0,-.742,4.218,7.889,mosque?[5.298]:[3.86,4.15,5.228,5.397],brick,.11);
  at(0,0,-.742,pi/2,()=>roof(0,5.486,0,8.618,4.781,1.296,.5));
  for(let s of [-1,1]){
   at(s*2.951,0,-.742,s*pi/2,()=>{
    lean(0,3.287,.033,8.271,2.015,.828);
    panes(0,4.289,-.818,7,1.033,.413,.781,brick,true,true);
    panes(0,.954,.649,4,1.847,.511,1.142,brick,true,true);
   });
   at(0,0,-.742+s*3.965,s<0?pi:0,()=>{
    face([-2.093,5.34,.091],[2.093,5.34,.091],[0,6.69,.091],null,main);
    for(let q of [-1,1]){
     beam([q*2.116,5.491,.117],[0,6.683,.117],.122,brick);
     archWindow(q*.817,3.739,0,.541,1.032,brick,true,true);
    }
    archWindow(0,3.738,0,.584,1.429,brick,true,true);
   });
  }
  for(let j=-1;j<=1;j++){
   const x=j*2.321,r=j?.908:1.319,h=j?2.764:3.118;
   cyl(x,h/2,-4.65,r,h,main,12);
   for(let y of [.179,.572,h-.153])cyl(x,y,-4.65,r+.053,.146,y<.42?baseStone:brick,12);
   for(let m=-1;m<=1;m++)at(x,0,-4.654,pi+m*pi/4,()=>archWindow(0,.962,r,.342,.971,brick,true,true));
   cyl(x,h+.236,-4.649,r+.119,.548,tile,12,.159);
  }
  box(0,.116,4.317,6.489,.235,2.19,stone);
  gallery(0,.183,5.205,5.986,2.311,5,true,false);
  lean(0,2.571,4.226,6.691,2.613,.727);
  door(0,.201,3.219,1.282,1.83,false,true);
  for(let s of [-1,1]){
   archWindow(s*1.881,.773,3.218,.556,1.162,brick,true,true);
   at(s*3.009,0,4.19,s*pi/2,()=>gallery(0,.187,0,1.947,2.313,1,true,false));
  }
  if(mosque){
   // Erken çağrı çıkması ahşap ve küçük tutuldu. Taş Sinan minaresi yok.
   at(-1.669,5.659,2.209,0,()=>{
    box(0,.463,0,.922,.926,.908,boards);
    for(let y of [.954,1.443,2.137])box(0,y,0,1.177,.102,1.158,oak);
    for(let i=0;i<4;i++)at(0,0,0,i*pi/2,()=>{
     box(.493,1.563,.494,.096,1.227,.102,timber);
     for(let j=-1;j<=1;j++)box(j*.253,1.197,.518,.054,.551,.054,oak);
    });
    cyl(0,2.543,0,.966,.858,slate,4,.045);
    finial(0,2.939,0,.618);
   });
  }else{
   box(0,6.999,3.153,.068,.689,.075,iron);
   box(0,7.067,3.153,.419,.067,.069,iron);
  }
 }
 function imaret(){
  box(0,.127,0,10.545,.257,9.774,baseStone);
  box(0,1.987,-1.281,4.681,3.97,7.088,stone);
  box(0,1.697,-.676,9.945,3.393,5.209,stone);
  belt(0,-.676,9.945,5.209,[.677,1.339,2.429,2.876,3.176],brick);
  belt(0,-1.281,4.681,7.088,[.581,1.297,2.416,3.357,3.765],brick);
  for(let s of [-1,1]){
   roof(s*3.661,3.417,-.663,2.926,5.566,.923,.137);
   at(s*4.997,0,-.668,s*pi/2,()=>panes(0,.953,0,3,1.411,.554,1.334,brick,true,true));
   at(s*3.536,0,-3.309,pi,()=>panes(0,.815,0,2,1.147,.603,1.464,brick,true,true));
   archWindow(s*3.588,1.141,1.946,.588,1.178,brick,true,true);
   at(s*4.884,0,3.089,s*pi/2,()=>gallery(0,.168,0,2.229,2.468,1,true,true));
  }
  at(0,0,-4.864,pi,()=>panes(0,.871,0,3,1.223,.67,1.773,brick,true,true));
  drum(0,3.828,-.461,2.247,.959,10,stone,brick,true);
  dome(0,4.593,-.461,2.324,1.642);
  door(0,.241,2.276,1.198,1.993,false,true);
  for(let j=-2;j<=2;j++){
   const x=1.942*j,h=3.124-.216*Math.abs(j);
   gallery(x,.196,4.136,1.947,h,1,true,true);
   box(x,h+.215,3.187,1.947,.151,2.529,slate);
   const q=[x,h+.827,3.191];
   for(let n=0;n<4;n++){
    const a=i=>[x+[1,1,-1,-1][i%4]*.993,h+.291,3.191+[1,-1,-1,1][i%4]*1.295];
    face(a(n),a(n+1),q,null,slate);
    beam(a(n),q,.037,trim);
   }
   if(j!==2){
    const b=h+.014;
    face([x+.742,b,4.343],[x+.972,b+.214,4.343],[x+1.2,b,4.343],[x+.972,b-.214,4.343],0xac5938);
   }
  }
  table(-2.78,.271,3.157,2.691,.797,.68);
  for(let j=0;j<3;j++){pot(-3.43+j*.597,.942,3.161,.417);pot(1.617+.785*j,.244,3.088,.844,j===0?iron:0x8e4631)}
 }
 return {'bursa-palace':beySarayi,'bursa-hudavendigar':hudavendigar,'bursa-green-tomb':()=>at(0,0,0,-pi/8,tomb),
  'iznik-sophia':()=>nicaea(false),'iznik-mosque':()=>nicaea(true),'iznik-imaret':imaret};
}
