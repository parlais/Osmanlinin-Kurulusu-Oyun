// Tarihî siluetler ve ortak malzemeler. Bütün ölçüler küçültülmüş oyun ölçeğinde.
import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,scarlet,teal,rug,brick,slate,brass,iron,umber,black,cream} from '../geometri.mjs';
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
import {historicParts} from './parcalar.mjs';
export function sheet02(k,p){
 const {at,box,face,panel,beam,rod,cyl,sphere,ring,pick,rnd}=k;
 const {roof,lean,frame,window,door,arch,spandrel,column,arcade,dome,barrel,sack,pot,crate,table,chimney,fence}=p;
 const {pale,mortar,lead,trim,archWindow,drum,coneRoof,crenels,towerBox,wall,passage,canopy,buttress,
  minaret,finial,cypress,plants,steps,belt,panes,both,basin,gallery,portal,canopyRow}=historicParts(k,p);
 function eyup(){
  box(0,.09,0,11.662,.182,10.641,baseStone);
  for(const s of [-1,1]){
   box(s*5.659,.67,0,.339,1.34,10.429,stone);
   box(s*5.659,1.349,0,.415,.112,10.487,tile);
   box(s*3.375,.664,5.077,4.505,1.327,.362,stone);
   box(s*3.375,1.368,5.077,4.646,.142,.475,tile);
   for(let j=-2;j<=2;j++)box(s*5.639,.716,2.143*j,.534,1.428,.488,lightStone);
  }
  portal(0,.177,5.054,1.538,2.24);
  box(0,1.69,-2.631,7.822,3.388,5.139,stone);
  belt(0,-2.631,7.822,5.139,[.432,3.349],baseStone);
  both(0,-2.631,7.822,5.139,(w,s,side)=>{
   if(side||s<0)panes(0,.825,0,side?3:5,w/(side?3:5),.582,1.548,lightStone,true,true);
  });
  box(0,3.416,-2.628,8.063,.14,5.37,slate);
  drum(0,3.493,-2.666,2.476,.914,10,lightStone,baseStone,true);
  dome(0,4.149,-2.666,2.583,1.851);
  gallery(0,.346,1.492,7.511,2.627,3,false,true);
  box(0,.251,.796,8.043,.237,1.819,lightStone);
  lean(0,3.013,.708,8.214,2.123,.55,slate);
  steps(0,.162,1.697,1.931,.21,2,.19);
  for(let s of [-1,1]){
   archWindow(s*2.347,.875,-.031,.659,1.364,lightStone,true,true);
   for(let j=0;j<3;j++)box(s*(1.848+j*.408),1.719,1.402,.395,1.484,.039,[teal,linen,scarlet][j]);
   box(s*2.358,.833,1.4,1.962,.096,.112,oak);
  }
  door(0,.349,-.037,1.196,1.943,false,true);
  minaret(4.077,-.775,8.17,1,stone,.298);
  at(-3.376,.168,2.631,0,()=>{
   cyl(0,.142,0,1.993,.284,baseStone,8);
   cyl(0,1.766,0,1.844,3.163,lightStone,8);
   for(let j=0;j<8;j++)at(0,0,0,(j+.5)*pi/4,()=>{
    if(j===1)door(0,.233,1.708,.778,1.584);
    else archWindow(0,.891,1.708,.633,1.309,baseStone,true,true);
    arch(0,2.132,1.709,1.219,.634,.066,.139,baseStone,false,true,8);
   });
   cyl(0,3.312,0,1.927,.134,baseStone,8);
   dome(0,3.187,0,1.847,1.392);
  });
  for(let j=0;j<2;j++)cypress(-4.748,.166,-3.366+2.013*j,1.216-j*.196);
  for(let i=0;i<4;i++)plants(3.727,.158,1.972+i*.674,3.105,5,0xae403e);
 }
 function tekfur(){
  box(0,.116,0,10.87,.236,6.39,baseStone);
  box(0,1.521,-.934,10.447,3.042,4.189,mortar);
  gallery(0,.203,2.949,10.049,2.764,5,true,false);
  for(let j=-2;j<=2;j++)archWindow(j*2.009,.46,1.164,.868,1.799,brick,true);
  box(0,5.896,0,10.427,5.843,6.041,stone);
  for(let s of [-1,1])box(s*4.952,1.536,1.996,.549,3.053,2.052,stone);
  belt(0,0,10.427,6.041,[3.055,3.526,5.557,5.882,6.198,8.319,8.626],brick,.163);
  both(0,0,10.427,6.041,(w,s,side)=>{
   if(side||s<0)panes(0,.786,0,side?3:5,1.731,.454,1.162,brick,true);
   for(let row=0;row<2;row++){
    const y=3.714+2.638*row;
    if(!side){
     for(let j=-1;j<=1;j++){
      const x=j*3.283;
      panes(x,y,.014,3,.695,.536,1.267,brick,true,false);
      for(let h of [-1,1])cyl(x+h*.342,y+.542,.115,.073,1.086,lightStone,8);
      arch(x,y+.819,.012,2.239,.893,.141,.161,lightStone,true,false,12);
      box(x,y-.047,.067,2.399,.087,.179,lightStone);
     }
    }else for(let h of [-1,1]){
     panes(h*1.37,y,.028,2,.594,.441,1.184,brick,true);
     arch(h*1.37,y+.842,.031,1.527,.746,.099,.16,brick,false,false,10);
    }
    for(let i=0;i<(side?3:4);i++)for(let j=0;j<3;j++){
     const x=side?(i-1)*2.521:(i-1.5)*3.236,b=y+.249+j*.541;
     const corners=[[x-.214,b,.049],[x,b+.275,.049],[x+.214,b,.049],[x,b-.275,.049]];
     face(...corners,0xbd5d37);
     face(...corners.map(([a,c])=>[(a+x)/2,(c+b)/2,.052]),cream);
    }
   }
   for(let i=-Math.floor(w/1.36);i<=Math.floor(w/1.36);i++)box(i*.656,8.594,.119,.171,.357,.232,baseStone);
  });
  for(let s of [-1,1])at(s*5.395,0,0,s*pi/2,()=>{
   face([-3.034,8.744,.061],[3.034,8.744,.061],[0,10.498,.061],null,brick);
   panes(0,8.914,.074,3,.746,.362,.593,lightStone);
  });
  roof(0,8.883,0,11.359,6.818,1.996,.5);
 }
 function yedikule(){
  const corners=[[-6.922,5.838],[-7.786,-2.625],[0,-6.281],[7.786,-2.625],[6.922,5.838]];
  const poly=[[-7.646,6.754],[-8.606,-3.454],[0,-7.274],[8.606,-3.454],[7.646,6.754]];
  for(let i=1;i<poly.length-1;i++)face([poly[0][0],.094,poly[0][1]],[poly[i][0],.094,poly[i][1]],[poly[i+1][0],.094,poly[i+1][1]],null,0x987a4b);
  for(let i=0;i<4;i++)wall(...corners[i],...corners[i+1],3.809,.922,10,3.809);
  for(let i=1;i<4;i++){
   const [x,z]=corners[i],h=i===2?7.028:6.047,r=i===2?1.773:1.514;
   cyl(x,h/2,z,r,h,stone,16);
   for(let y of [.33,h*.69,h*.737,h-.441])cyl(x,y,z,r+.041,.152,y<1?baseStone:brick,16);
   for(let j=0;j<8;j++)at(x,0,z,j*pi/4,()=>{
    box(0,2.73,r,.103,.566,.053,black);
    archWindow(0,h-.956,r,.21,.357,baseStone);
    beam([0,h-.34,r-.064],[0,h-.043,r+.151],.133,oak);
   });
   coneRoof(x,h-.081,z,r+.263,i===2?1.604:1.247);
  }
  for(const s of [-1,1]){
   for(let j=0;j<2;j++){
    const x=s*(j?6.864:3.127),z=5.948,w=j?2.296:1.771,h=j?5.969:5.367;
    towerBox(x,z,w,2.431,h,4,4,true);
    both(x,z,w,2.431,()=>{
     panes(0,h-1.54,0,2,.466,.278,.618,brick,false,false);
     box(0,1.591,.017,.089,.549,.041,black);
    });
   }
   wall(s*3.987,5.913,s*5.819,5.913,3.961,.989,3,3.961);
   passage(s*1.757,5.917,.932,1.799,1.669,.696,lightStone,false);
   box(s*1.719,3.349,5.916,1.065,1.924,1.796,stone);
   box(s*1.113,1.246,5.902,.344,2.492,1.794,lightStone);
  }
  passage(0,5.917,1.978,1.799,2.124,.932,lightStone,false);
  box(0,3.722,5.917,2.192,1.219,1.805,lightStone);
  for(let j=-3;j<=3;j++)box(j*.622,4.457,6.538,.35,.498,.465,stone);
  box(0,3.729,5.917,4.623,.171,1.89,brick);
  for(let j=0;j<7;j++)plants((j%2?1:-1)*(4.099+rnd()),.073,-2.347+j*.698,1.274,3,0xa58d3c);
 }
 function edirneOld(){
  box(0,.134,0,10.791,.268,10.818,baseStone);
  box(0,2.006,-.867,9.37,4.007,8.959,stone);
  belt(0,-.867,9.37,8.959,[.658,3.804],brick,.177);
  both(0,-.867,9.37,8.959,(w,s,side)=>{
   if(!side&&s>0)return;
   for(let j=-1;j<=1;j++){
    const x=j*w/3;
    arch(x,2.117,.025,2.584,1.449,.148,.151,brick,false,true,10);
    archWindow(x,.891,.033,.751,1.236,baseStone,true,true);
    archWindow(x,2.504,.033,.548,.674,brick,false,true);
   }
  });
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const x=i*3.078,z=-.86+j*2.941;
   cyl(x,4.214,z,1.484,.544,brick,8);
   for(let m=0;m<8;m+=2)at(x,0,z,(m+.5)*pi/4,()=>archWindow(0,4.082,1.378,.231,.327,lightStone));
   cyl(x,4.476,z,1.513,.116,baseStone,12);
   canopy(x,4.571,z,1.509,1.302,false,false,20);
   finial(x,5.859,z,.706);
  }
  for(let s of [-1,1]){
   minaret(s*5.017,3.442,s<0?9.381:9.138,s<0?2:1,lightStone,.329,s<0?'':'ring');
   panes(s*2.809,.847,3.62,2,1.894,.629,1.284,brick,true,true);
   for(let j=0;j<4;j++)box(s*(1.478+j*.648),1.606,4.991,.64,1.494,.031,[linen,scarlet,linen,teal][j]);
  }
  portal(0,.247,3.612,1.424,2.399);
  gallery(0,.242,5.093,9.326,2.638,5,false,false);
  lean(0,3.022,4.355,10.241,2.247,.651,slate);
 }
 function three(){
  box(0,.14,0,15.626,.28,14.738,baseStone);
  box(0,1.952,-3.924,14.036,3.91,6.843,stone);
  belt(0,-3.924,14.036,6.843,[.618,3.701],baseStone);
  box(0,4.259,-3.876,7.929,1.41,6.613,lightStone);
  drum(0,4.893,-3.911,3.651,1.055,12,stone,baseStone,true);
  dome(0,5.712,-3.911,3.712,2.499);
  gallery(0,.238,.932,13.549,3.161,7);
  box(0,3.445,.263,14.318,.119,1.955,slate);
  canopyRow(0,3.493,.213,7,1.919,.846);
  portal(0,.238,-.413,1.64,2.694);
  for(let s of [-1,1]){
   for(let j=0;j<2;j++){
    const x=s*5.407,z=-2.237-j*3.347;
    cyl(x,4.098,z,1.467,.481,lightStone,8);
    canopy(x,4.397,z,1.574,1.104,true,false,16);
   }
   panes(s*3.769,.938,-.48,3,1.912,.655,1.491,baseStone,true,true);
   at(s*7.023,0,-3.902,s*pi/2,()=>panes(0,.872,0,4,1.576,.679,1.397,baseStone,true,true));
   at(s*6.514,0,3.851,-s*pi/2,()=>{
    box(0,1.43,-.824,6.357,2.868,.292,stone);
    gallery(0,.156,.736,5.847,2.564,4,false);
    lean(0,2.827,0,6.562,2.109,.341,slate);
    at(0,0,-.989,pi,()=>panes(0,1.044,0,4,1.526,.546,.88,baseStone,false,true));
   });
   box(s*4.137,1.193,7.102,6.027,2.398,.348,stone);
   box(s*4.137,2.418,7.102,6.035,.118,.448,slate);
   for(let j=0;j<5;j++)box(s*(1.482+j*1.243),1.272,7.291,.177,2.382,.167,lightStone);
  }
  at(0,0,-7.36,pi,()=>panes(0,.953,0,8,1.604,.665,1.384,brick,false,true));
  portal(0,.246,7.153,1.557,2.512);
  basin(0,.271,3.939,.979);
  minaret(-7.018,.132,13.448,3,lightStone,.482,'zig',.26);
  minaret(7.018,.132,11.871,2,lightStone,.361,'ring',.28);
  minaret(-7.036,6.846,9.731,1,lightStone,.353,'spiral',.25);
  minaret(7.036,6.846,9.616,1,lightStone,.373,'diamond',.25);
 }
 function oldPalace(){
  box(0,.102,0,14.581,.204,11.759,baseStone);
  for(let s of [-1,1]){
   box(s*7.066,.732,0,.289,1.468,11.596,stone);
   box(s*7.066,1.502,0,.351,.123,11.682,tile);
   box(s*4.121,.728,5.603,6.021,1.487,.367,stone);
   box(s*4.121,1.492,5.603,6.052,.108,.421,tile);
   at(s*5.373,.169,.915,-s*pi/2,()=>{
    const w=s<0?5.835:4.117;
    box(0,.81,-.266,w-.653,1.622,1.962,stone);
    frame(0,1.621,0,w-.448,2.606,1.754);
    for(let i=0;i<4;i++)archWindow((i-1.5)*(w-.486)/4,2.05,1.319,.463,.901,timber,true,true);
    for(let h of [-1,1]){
     box(h*(w*.5-.391),.843,1.192,.136,1.647,.136,timber);
     at(h*(w-.427)/2,0,0,h*pi/2,()=>panes(0,2.147,0,2,.704,.431,.794,timber,true,true));
    }
    roof(0,3.399,0,w+.384,3.063,1.082,.174);
    door(0,.087,.726,.774,1.213);
   });
   at(s*2.249,.19,s>0?1.136:3.273,0,()=>{
    cyl(0,.701,0,.143,1.453,timber,7,.099);
    for(let i=0;i<5;i++){
     const x=.476*cos(i*1.271),z=.449*sin(i*1.271),h=1.414+rnd()*.682;
     rod([0,.747,0],[x,h,z],.088,timber,6,.041);
     sphere(x,h,z,.582,.516,.573,i%2?0x506126:0x677432,7,4);
     for(let j=0;j<4;j++)sphere(x+sin(j*1.48)*.484,h+rnd()*.251,z+cos(j*1.48)*.57,.064,.079,.065,j%2?0xbb4324:0xcf761e,5,3);
    }
   });
   plants(s*3.267,.15,4.516,3.099,6);
   chimney(s*4.241,4.167,-4.168,.521,1.427);
  }
  box(0,1.073,-3.786,12.219,2.146,3.443,stone);
  frame(0,2.147,-3.766,12.511,3.604,2.024);
  for(let s of [-1,1]){
   panes(s*4.497,2.597,-1.951,3,1.007,.501,1.102,timber,true,true);
   panes(s*4.497,.638,-2.051,2,1.251,.496,.891,baseStone,true);
  }
  at(0,0,-5.571,pi,()=>panes(0,2.541,0,8,1.422,.548,1.164,timber,true,true));
  door(0,2.147,-1.93,1.067,1.544,false,true);
  box(0,2.089,-1.451,5.817,.188,1.261,oak);
  for(let j=-2;j<=2;j++)box(j*1.341,2.207,-.912,.155,4.068,.159,timber);
  box(0,4.197,-.901,5.627,.175,.171,oak);
  for(let s of [-1,1]){
   box(s*1.884,2.813,-.932,1.763,.102,.115,timber);
   for(let j=0;j<6;j++)box(s*(1.144+.266*j),2.446,-.932,.073,.71,.073,boards);
  }
  steps(0,.194,-.857,1.783,1.934,8,.268);
  roof(0,4.233,-3.117,13.248,5.338,1.389,.317);
  portal(0,.179,5.517,1.598,2.398);
  lean(0,2.824,5.408,2.978,1.121,.271);
 }
 return {'eyup-old':eyup,tekfur,yedikule,'edirne-old':edirneOld,'three-balconies':three,'edirne-palace':oldPalace};
}
