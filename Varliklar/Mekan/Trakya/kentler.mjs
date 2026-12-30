// T04 · Edirne, Gelibolu, Filibe ve Trabzon.
import {stone,baseStone,lightStone,oak,timber,brick,boards,slate,teal,rug,linen,scarlet,plaster} from '../geometri.mjs';
const {PI:pi,sin,cos}=Math;
export function towns(k,p,h,s,c){
 const {at,box,beam,face,cyl,rod,ring,rnd,sphere,pick}=k;
 const {frame,roof,arch,lean}=p;
 const {belt,panes,archWindow,gallery,canopy,steps}=h;
 const {courses,skylights}=c;
 function bath(){
  courses(0,-1.597,11.748,9.083,3.607,s.honey,[.136,.574,.663,.919]);
  for(let a of [-1,1]){
   const x=2.985*a,z=a===1?5.036:5.568,b=z+2.721;
   box(x,.486,z,5.954,.972,5.442,stone);
   frame(x,.947,z,5.914,5.443,2.916);
   roof(x,3.856,z,6.273,5.897,1.712,.115);
   h.portal(x+1.146*a,.204,b+.101,1.331,2.324);
   steps(x+1.146*a,0,b+.531,2.059,.204,2);
   panes(x-1.201*a,1.646,b+.024,2,1.263,.593,1.332,brick,true,true);
   at(x+a*2.961,0,z,a*pi/2,()=>{
    panes(0,1.581,.021,3,1.261,.591,1.071,brick,true,true);
    for(const m of [-1,1])box(m*.702,2.324,.059,.104,2.614,.101,timber);
   });
   at(a*5.874,0,-1.611,a*pi/2,()=>panes(0,2.477,.021,4,2.163,.299,.598,brick,true));
   skylights(2.902*a,3.623,.089,2.563,1.493,10);
  }
  for(let j=-1;j<=1;j++)skylights(j*3.767,3.623,-4.19,1.686,1.188,7);
  courses(0,-6.816,10.317,1.953,2.503,s.gray,[.335,.763]);
  lean(0,2.508,-6.782,10.683,2.351,.513,slate);
  p.chimney(-3.867,2.302,-6.634,.846,3.633);
  at(0,0,-7.792,pi,()=>{
   for(let j of [-1,1]){
    archWindow(j*2.561,.04,.021,1.447,1.626,brick,true);
    arch(j*2.561,.924,.098,1.564,.784,.152,.234,brick);
   }
  });
 }
 function azeb(){
  const marble={...lightStone,base:0xeee4d0,tint:0xffffff,size:1.852};
  const trim={...stone,base:0xc8bfab,tint:0xe3dfda};
  box(0,.219,0,11.702,.438,11.748,trim);
  // Güneş alan mermer sofa. Her döşeme taşı ayrı, kapının kanadı yok.
  for(let i=0;i<10;i++)for(let j=0;j<12;j++)box((i-4.5)*1.145,.497,(j-5.5)*.962,1.133,.122,.952,marble);
  steps(0,0,5.854,3.277,.559,3,.323);
  for(const a of [-1,1]){
   box(a*5.572,.991,0,.351,.894,11.327,marble);
   box(a*5.572,1.463,0,.484,.166,11.468,trim);
   box(a*3.454,.991,5.611,4.511,.894,.361,marble);
   box(a*3.454,1.463,5.611,4.703,.166,.479,trim);
   box(a*1.037,1.949,5.61,.484,2.783,.55,marble);
   box(a*1.047,3.229,5.604,.601,.211,.647,trim);
   box(a*1.051,.701,5.609,.646,.315,.689,trim);
  }
  box(0,3.441,5.611,2.621,.291,.716,marble);
  for(let j of [-1,1])face([-1.285,3.565,5.611+j*.265],[1.285,3.565,5.611+j*.265],[0,4.388,5.611+j*.265],null,marble);
  for(let i=-4;i<=4;i++)sphere(.273*i,4.324-.178*Math.abs(i),5.615,.171,.2,.281,marble,7,4);
  box(0,3.778,5.918,.889,.267,.047,trim);
  // Kıble duvarının iki penceresi gerçekten açıktır.
  const z=-5.387;
  box(0,2.608,z,3.861,4.121,.743,marble);
  box(0,4.721,z,11.729,.192,.754,trim);
  for(const a of [-1,1]){
   box(a*4.337,2.579,z,2.818,4.093,.538,marble);
   box(a*2.431,.859,z,1.027,.618,.562,marble);
   box(a*2.431,4.109,z,1.017,1.086,.564,marble);
   arch(a*2.431,2.893,z,1.011,.619,.113,.726,trim,false,true);
   p.spandrel(a*2.431,2.893,z,1.031,.649,.568,marble,true);
   box(a*2.431,1.168,z,1.169,.151,.746,trim);
   // İki minberin merdivenleri aynı yüksekliğe çıkar.
   const x=a*4.417;
   box(x,1.723,-4.041,1.641,2.379,2.209,trim);
   steps(x,.548,-2.952,1.616,2.363,11,.325,marble);
   if(a>0)for(const t of [-1,1]){
    const xx=x+t*.797;
    for(let i=0;i<9;i++)box(xx,3.244-i*.283,-2.957+i*.43,.14,.779,.419,marble);
    beam([xx,3.631,-3.004],[xx,1.272,.656],.184,trim);
    box(xx,3.226,-3.965,.143,.637,1.993,marble);
    box(xx,3.58,-3.965,.189,.122,2.112,trim);
    box(xx,1.003,.577,.219,.982,.24,marble);
   }
   if(a>0){
    for(let t of [-1,1])for(let i of [-1,1])p.column(x+t*.699,2.896,-3.925+i*.743,1.913,.108);
    box(x,4.839,-3.925,1.756,.182,1.856,trim);
    canopy(x,4.987,-3.925,.899,.789,true,false,16);
    for(let t of [-1,1])box(x+.759*t,1.524,.601,.255,1.99,.373,marble);
    arch(x,2.391,.604,1.286,.679,.161,.368,marble,false,true);
   }
  }
  // İçbükey mihrap ve yukarı doğru küçülen mukarnas sıraları.
  for(let a of [-1,1]){
   box(a*1.281,2.664,-4.927,.363,4.231,.476,marble);
   box(a*1.279,4.808,-4.919,.584,.209,.662,trim);
   cyl(a*.953,1.919,-4.614,.116,2.657,trim,8);
  }
  box(0,4.97,-4.912,3.347,.259,.724,marble);
  arch(0,3.138,-4.801,2.052,1.311,.137,.212,trim,false,true);
  for(let i=0;i<5;i++){
   const q=(i,y)=>[-.961*cos(pi*i/5),y,-4.601-.394*sin(pi*i/5)];
   face(q(i,.566),q(i+1,.566),q(i+1,3.138),q(i,3.138),marble,undefined,.84-.18*sin(pi*i/5));
  }
  for(let i=0;i<5;i++)for(let j=0;j<9-i*2;j++){
   const x=(j+i-4)*.201;
   cyl(x,3.196+.222*i,-4.76,.06,.321,marble,6,.165);
  }
 }
 function ruin(){
  // Tepe üzerindeki savunma çekirdeğinin yalnız alçak, kopuk duvarları.
  const rock=[s.gray,stone,baseStone,0x967e63,0x97866f];
  for(let j=0;j<31;j++){
   const a=2*pi*j/31,x=6.615*cos(a),z=5.285*sin(a);
   const rx=.913+rnd()*.993,ry=.283+rnd()*.365;
   sphere(x,ry,z,rx,ry,1.023+rnd()*.686,pick(rock),7,4);
  }
  const ground={...baseStone,tint:0xc3bca8};
  const edge=i=>[6.689*cos(i*pi/12),.454,5.618*sin(i*pi/12)];
  for(let j=0;j<24;j++){
   const left=edge(j),right=edge(j+1);
   face(left,right,[0,.454,0],null,ground);
   face(left,right,[right[0],0,right[2]],[left[0],0,left[2]],s.gray);
  }
  function breakWall(x,z,w,H,yaw=0){
   at(x,0,z,yaw,()=>{
    const n=Math.ceil(w/.81);
    for(let i=0;i<n;i++){
     const u=w*((i+.5)/n-.5),a=H*(.721+.274*cos(i*pi/n)+rnd()*.271);
     box(u,a*.5,0,w/n,a,1.051,s.gray);
     if(a>.942)box(u,.787,0,w/n,.172,1.076,brick);
     if(a>2.194)box(u,1.964,0,w/n,.121,1.082,brick);
     box(u,a+.104,.126,w/n-.086,.177+rnd()*.249,.68,pick(rock),rnd()*.354);
     for(let j=0;j<2;j++){
      const p=(j===0?1:-1)*(.607+rnd()*.429);
      box(u,rnd()*.105+.231,p,.427+rnd()*.331,.206+rnd()*.228,.439,pick(rock),rnd()*.687);
     }
    }
   });
  }
  breakWall(-1.161,-4.376,9.469,2.916,-.097);
  breakWall(-6.415,-1.107,6.678,2.851,-1.331);
  breakWall(5.968,-1.792,5.012,2.547,-1.153);
  breakWall(-3.367,4.163,4.898,1.291,-.342);
  breakWall(4.759,3.569,4.57,1.844,.648);
  breakWall(-1.614,.541,4.012,1.222,1.375);
  at(3.875,-.018,-3.627,.369,()=>{
   breakWall(0,-1.602,3.881,3.989);
   breakWall(-1.648,0,2.528,3.766,-pi/2);
   breakWall(1.615,0,2.427,2.81,-pi/2);
   breakWall(.892,1.627,1.941,1.891);
  });
  for(let j=0;j<37;j++){
   const x=rnd()*10-5,z=rnd()*6-3;
   box(x,.506,z,.184+rnd()*.641,.121+rnd()*.409,.323,pick(rock),rnd()*pi);
   if(j%2===0)for(let i=0;i<4;i++)rod([x,.449,z],[x+rnd()*.477-.232,.766+rnd()*.4,z+.142],.054,pick([0x88782c,0xaf983c,0x8d8935]),4,0);
  }
 }
 function bridge(){
  // Aks -2,92 radyan. Yerel -Z ucundaki yığma dayanak güney yakasında.
  box(0,1.006,-8.187,5.521,2.012,2.289,s.gray);
  box(0,2.118,-8.187,5.808,.231,2.36,lightStone);
  for(const a of [-1,1]){
   box(a*2.774,.983,-8.481,.93,1.966,2.42,baseStone);
   box(a*2.755,2.231,-8.409,.963,.541,2.572,stone);
   box(a*2.138,1.972,1.091,.237,.274,16.369,timber);
   box(a*.792,1.99,1.091,.211,.238,16.371,oak);
  }
  for(let j=0;j<4;j++){
   const z=-5.772+4.735*j;
   for(let i=-1.5;i<=1.5;i++){
    const x=i*1.489;
    rod([x*1.116,.017,z],[x,1.934,z],.176,oak,8,.158);
    ring(x,1.714,z,.184,.033,0xab895d,8,3);
   }
   for(const a of [-1,1]){
    beam([a*2.412,.284,z+.137],[-a*2.281,1.815,z+.137],.158,boards);
    if(j<3)beam([a*2.437,.393,z],[a*2.229,1.785,z+4.736],.153,boards);
   }
   box(0,1.785,z,5.547,.231,.37,timber);
  }
  for(let j=0;j<47;j++)box(0,2.154,-6.911+j*.349,4.936,.167,.337,j%3?boards:oak);
  for(const a of [-1,1]){
   for(let j=0;j<10;j++)box(a*2.319,2.788,-7.021+j*1.814,.158,1.261,.161,oak);
   for(let y of [2.781,3.286])box(a*2.317,y,1.14,.152,.146,16.519,boards);
  }
 }
 function bazaar(){
  const ground={...baseStone,base:0xc69f70,tint:0xf5d9b2};
  box(0,.042,0,13.607,.084,14.897,ground);
  for(let a of [-1,1])for(let j=-1;j<=1;j++)at(-5.012*a,.084,j*4.653+a*.367,pi*a/2,()=>{
   const w=j===0?4.447:4.373,H=3.451+(j+1)*.143+a*.088;
   box(0,.242,0,w,.484,3.338,stone);
   frame(0,.466,0,w,3.317,H-.466,j?plaster:h.pale);
   roof(0,H,0,w+.226,3.845,1.322,.181);
   box(0,1.584,1.691,3.561,2.432,.127,0x3d2a20);
   for(let t of [-1,1])box(t*1.877,1.646,1.765,.162,2.881,.209,oak);
   for(let y of [.432,1.421,2.728])box(0,y,1.788,3.818,.144,.237,boards);
   box(0,H-.266,1.683,3.876,.132,.134,timber);
   const col=[teal,scarlet,0xb68c31][j*a+1];
   p.awning(0,2.377,2.584,3.854,1.938,col);
   p.table(-.304,0,2.858,2.801,1.019);
   if(j===a){
    box(-.972,.802,2.866,1.131,.032,1.049,rug);
    box(-.972,.481,3.399,1.131,.668,.039,rug);
    for(let i=0;i<5;i++){
     const x=-.152+i%3*.401,y=.972+Math.floor(i/3)*.321;
     rod([x,y,2.36],[x,y,3.432],.16,[teal,linen,rug,scarlet,linen][i],8);
     rod([x,y,3.42],[x,y,3.449],.073,0x633f1b,8);
    }
   }else if(!j){
    for(let i=0;i<3;i++){
     const x=(i-1)*.882-.277;
     cyl(x,.907,2.951,.275,.263,oak,10,.366);
     cyl(x,1.144,2.951,.359,.253,[0xb7501e,0xd2a037,0x849046][i],10,.06);
     ring(x,1.029,2.951,.371,.027,0xd8a861,10,3);
    }
    p.sack(1.4,0,3.772,.778);
   }else{
    for(let i=0;i<3;i++)p.pot(-1.131+i*.802,.785,2.768,.841+i*.078,i?0x92502f:0x447478);
    p.crate(1.416,0,3.948,.786);
   }
   p.barrel(1.49,0,2.311,.939);
  });
 }
 function atik(){
  // D06 Panagia'nın aynı 8,014 × 9,318 oyun birimlik ana gövdesi.
  // İlk kullanımda kapı kanatları açık. Sonraki minare burada yok.
  const w=8.014,d=9.318,a=w/2,b=d/2,t=-1.392,H=4.843,col=h.mortar;
  box(0,.148,0,w+.424,.299,d+.297,baseStone);
  box(0,1.653,0,w,3.306,d,col);
  box(0,H/2+.275,0,3.716,H-.549,d,col);
  belt(0,0,w,d,[.418,3.121],baseStone,.146);
  belt(0,0,3.716,d,[H-.193],baseStone,.134);
  s.gable(0,H,0,3.716,d,1.077,col);
  for(let u of [-1,1]){
   at(u*(a+1.776)/2,0,0,u*pi/2,()=>lean(0,3.198,-.009,d+.483,a-1.323,.672));
   at(u*a,0,0,u*pi/2,()=>{
    for(let j=-2;j<=2;j++){
     const x=j*d/5;
     archWindow(x,1.076,.015,.608,1.449,lightStone,true,true);
     arch(x,2.177,.042,1.137,.681,.117,.142,brick,true,false,8);
     box(x-.798,1.672,.069,.171,2.752,.152,lightStone);
    }
    panes(0,3.97,1.877-a,6,d/6,.413,H-4.022,baseStone);
   });
   box(u*(a-.016),2.083,t,1.627,4.163,1.834,col);
   roof(u*(a-.122),4.197,t,2.081,2.262,.836,.5);
   at(u*(a+.824),0,t,u*pi/2,()=>panes(0,2.683,.001,2,.661,.352,.872,lightStone,true,true));
  }
  for(let j=-1;j<=1;j++){
   const x=j*w*.317,r=j===0?1.161:w*.105,height=j===0?3.772:2.911;
   s.apse(x,-b+.063,r,height,.692,6,col,s.russet,false);
  }
  c.openDoor(0,.215,b+.024,1.149,1.87);
  const span=7.32;
  box(0,.107,b+.778,span+.53,.215,1.849,stone);
  gallery(0,.194,b+1.406,span,2.383,5,true,false);
  box(0,3.603,b+.822,span+.237,2.034,1.668,col);
  panes(0,3.119,b+1.674,7,.947,.526,1.117,lightStone,true,true);
  for(let u of [-1,1])at(u*(span/2+.127),0,b+.824,u*pi/2,()=>archWindow(0,3.114,.004,.617,1.12,lightStone,true,true));
  roof(0,4.609,b+.771,span+.651,2.452,.586,.305);
  s.gable(0,4.682,b+.947,3.872,1.935,1.026,lightStone);
  cyl(0,H+.242,t,1.989,.723,col,12);
  const y=H+.423,top=y+1.992,r=1.997;
  cyl(0,y+.996,t,r,1.992,col,12);
  for(let j=0;j<12;j++)at(0,y,t,pi*(j+.5)/6,()=>{
   const span=2*r*sin(pi/12),a=r*cos(pi/12);
   archWindow(0,.239,a+.013,span*.453,1.435,lightStone,false,true);
   cyl(-span/2,.971,a+.015,.072,1.492,lightStone,8);
   arch(0,1.423,a,span-.113,.347,.11,.166,brick,false,false,8);
  });
  for(let y of [top-.076,top-1.837])cyl(0,y,t,r+.082,.151,baseStone,12);
  const gold={...plaster,base:0xd59744,tint:0xeab35d,size:2.125};
  s.facetRoof(0,top,t,r+.151,.942,24,gold);
  for(let l=1;l<6;l++)ring(0,top+.942*l/6,t,(r+.151)*(1-l/6)+.024,.016,0x98632a,24,3);
 }
 return {'edirne-topkapi':bath,'gelibolu-azeb':azeb,'plovdiv-nebet-ruin':ruin,
  'plovdiv-bridge':bridge,'plovdiv-bazaar':bazaar,'trabzon-atik':atik};
}
