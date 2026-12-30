// T01 · Mese çevresindeki kiliseler ve Yukarı Kent hamamı.
import {stone,baseStone,lightStone,oak,timber,tile,brick} from '../geometri.mjs';
const pi=Math.PI;
export function basilicas(k,p,h,s,c){
 const {box,beam,at,cyl}=k;
 const {arch,door,roof,lean}=p;
 const {panes,belt,archWindow,steps,gallery}=h;
 const {gable,apse,russet}=s;
 const {cross,openDoor,courses,redDome,vault,paleBrick}=c;
 const sides=fn=>{for(const a of [-1,1])fn(a)};
 // Tek nef aksı, aynı apsis ve galeri. Erken dönüşümde sadece giriş ve
 // taşınabilir simge değişir. Evre geçişinde kütle ve konum korunur.
 function acheiro(mosque){
  courses(0,0,10.2,14.1,3.428,s.honey,[.189,.803]);
  box(0,4.711,0,5.014,3.395,14.101,s.honey);
  belt(0,0,5.014,14.101,[5.083,6.303],brick);
  gable(0,6.392,0,5.063,14.163,.898,s.honey);
  apse(0,-7.001,2.337,4.293,.828,9,s.honey,russet,false);
  sides(a=>{
   at(a*5.103,0,0,a*pi/2,()=>{
    panes(0,1.013,.015,9,1.441,.643,1.404,brick,true,true);
    panes(0,5.258,-2.578,11,1.243,.641,.931,brick,false,false);
    box(0,3.388,-.977,14.164,.187,2.106,baseStone);
    for(let i=-5;i<=5;i++){
     const x=1.375*i;
     box(x,4.018,-.078,.119,1.134,.126,timber);
     for(let t of [-1,1])beam([x,4.082,-.082],[x+t*.406,4.488,-.082],.071,oak);
     beam([x,4.448,.185],[x,5.046,-2.691],.105,oak);
    }
    lean(0,4.556,-1.223,14.627,3.013,.572,russet);
   });
   at(0,0,7.058*a,a===1?0:pi,()=>{
    panes(0,5.219,.012,3,1.224,.694,1.046,brick,true,true);
    sides(t=>{
     panes(t*3.746,1.064,.014,2,1.036,.621,1.394,brick,true,true);
     panes(t*3.772,3.592,.019,2,1.055,.651,.801,brick);
     box(t*3.802,3.978,-.102,2.591,1.219,.226,s.honey);
     beam([t*5.091,4.49,.013],[t*2.487,4.995,.013],.112,brick);
     k.face([t*5.091,4.51,.01],[t*2.442,5.019,.01],[t*2.442,4.447,.01],null,s.honey);
    });
   });
  });
  box(0,.128,7.557,5.36,.256,1.267,baseStone);
  steps(0,0,8.204,5.129,.261,2,.227);
  for(let j=-1;j<=1;j++){
   const x=j*1.572;
   archWindow(x,.247,7.082,1.232,2.645,lightStone,true);
   arch(x,2.252,7.203,1.251,.659,.152,.173,lightStone,true);
   if(!j&&mosque)openDoor(x,.256,7.143,1.161,1.852);
   else door(x,.256,7.137,1.104,1.842,true,true);
  }
  belt(0,7.139,5.122,.221,[3.156],lightStone,.162);
  panes(0,3.54,7.072,5,.883,.511,1.081,brick);
  if(!mosque)cross(0,7.325,7.058,.605);
 }
 // Haç planının üst kolları birbirini keser. Narteksin iki yanında
 // yükselen küçük kasnaklar yalnız Panagia Chalkeon'da görülür.
 function katholikon(chalkeon){
  const col=chalkeon?brick:s.honey,trim=chalkeon?paleBrick:brick;
  courses(0,-.159,8.064,8.955,3.157,col,[.172,.784,.86]);
  box(0,3.033,-.895,3.949,4.245,7.483,col);
  gable(0,5.132,-.895,3.952,7.55,1.18,col);
  at(0,0,-.936,pi/2,()=>{
   box(0,3.776,0,3.784,2.694,8.222,col);
   gable(0,5.112,0,3.792,8.329,1.11,col);
  });
  sides(a=>{
   for(const z of [-3.733,1.907])roof(a*3.047,3.17,z,2.373,2.524,.776,.134,russet);
   at(4.032*a,0,-.936,a*pi/2,()=>{
    for(const i of [-1,1]){
     const x=i*2.757+(a<0?-.103:.103);
     archWindow(x,.964,.013,.613,1.356,lightStone,true,true);
     arch(x,1.835,.048,1.042,.791,.125,.193,trim);
    }
    box(0,2.55,.027,3.732,5.1,.166,col);
    panes(0,.877,.119,3,.843,.392,1.605,lightStone,true,true);
    panes(0,3.214,.119,3,.769,.452,1.269,trim,true,true);
    for(let i of [-1,1]){
     box(i*1.458,2.636,.122,.264,4.984,.273,trim);
     box(i*1.458,2.545,.123,.404,.154,.282,lightStone);
    }
    arch(0,3.939,.151,2.677,1.282,.163,.205,trim,true);
    box(0,2.891,.122,3.628,.093,.178,lightStone);
   });
   if(!chalkeon){
    courses(3.331*a,-3.971,2.984,3.404,2.742,col);
    gable(a*3.331,2.735,-3.971,2.996,3.462,.633,col);
    apse(a*3.331,-5.643,1.094,2.492,.476,5,col,russet,false);
    at(a*4.823,0,-3.986,a*pi/2,()=>panes(0,.91,.013,2,1.316,.551,1.138,brick,true));
   }else apse(a*2.989,-4.61,.873,2.946,.484,5,col,russet,false);
  });
  apse(0,-4.586,1.898,4.077,.724,7,col,russet,false);
  box(0,5.676,-.936,3.752,.984,3.687,col);
  redDome(0,6.066,-.936,chalkeon?1.938:1.56,chalkeon?2.25:2.966,8,brick,!chalkeon,chalkeon?[]:[3,4]);
  const width=chalkeon?8.163:8.652;
  box(0,.149,4.18,width+.341,.295,2.727,baseStone);
  box(0,1.555,3.741,width,2.936,1.711,col);
  gallery(0,.211,5.355,width-.36,2.474,chalkeon?3:5,true,false);
  steps(0,0,5.564,4.831,.295,2);
  for(const j of [-1,0,1])door(j*2.619,.293,4.612,j?.888:1.052,1.73,false,true);
  if(chalkeon){
   box(0,3.719,4.354,width,2.048,2.311,col);
   belt(0,4.354,width,2.311,[2.978,4.497,4.712],lightStone,.083);
   panes(0,3.218,5.522,7,1.054,.488,1.091,paleBrick,true,true);
   roof(0,4.782,4.372,8.655,2.818,.55,.28,russet);
   for(const j of [-1,1]){
    redDome(j*2.778,5.074,4.357,1.091,1.713,8,col,false);
    at(j*width/2,0,4.354,j*pi/2,()=>panes(0,3.181,.018,2,.922,.421,1.119,lightStone));
   }
  }else lean(0,2.78,4.322,width+.399,2.901,.849,russet);
 }
 function orphanos(){
  courses(0,-.486,5.094,10.539,4.232,s.gray,[.174,.599,.906]);
  gable(0,4.215,-.484,5.141,10.677,1.178,s.gray);
  apse(0,-5.741,1.97,3.411,.628,7,s.gray,russet,false);
  sides(a=>{
   at(a*2.548,0,-.481,a*pi/2,()=>{
    panes(0,3.239,.014,5,1.896,.393,.854,lightStone,true);
    panes(0,.953,.02,4,2.178,.688,1.154,brick,true,true);
    lean(0,2.349,1.095,10.985,2.458,.768,russet);
    box(0,.125,.995,10.729,.25,2.139,baseStone);
    box(0,2.165,2.017,10.71,.181,.167,timber);
    for(let j=-3;j<=3;j++){
     const x=j*1.739;
     box(x,.394,2.006,.338,.39,.399,stone);
     box(x,1.356,2.016,.165,1.859,.169,oak);
     for(const t of [-1,1])beam([x,1.704,2.006],[x+t*.442,2.13,2.006],.121,timber);
    }
   });
   box(3.596*a,1.137,-5.644,2.126,2.277,.226,s.gray);
  });
  box(0,.123,5.719,9.314,.246,2.08,baseStone);
  archWindow(0,.245,4.807,1.355,2.202,lightStone,true);
  door(0,.248,4.868,1.143,1.554,true,true);
  panes(0,3.353,4.817,3,.891,.412,.816,brick,true);
  lean(0,2.351,5.894,9.802,2.449,.803);
  box(0,2.207,6.674,9.397,.176,.19,timber);
  for(const x of [-4.551,-2.678,-.957,.957,2.678,4.551]){
   box(x,1.287,6.648,.149,2.047,.149,oak);
   box(x,.351,6.652,.277,.254,.277,lightStone);
   beam([x,1.75,6.651],[x,2.504,5.885],.128,timber);
  }
  steps(0,0,6.763,2.776,.244,2);cross(0,5.41,4.822,.733);
 }
 function bath(){
  courses(0,0,9.003,11.387,2.358,s.gray,[.233,.693,.799]);
  for(let j=-1;j<=1;j++)at(0,0,j*3.747,pi/2,()=>vault(0,2.369,0,3.692,9.145,1.071,russet,s.gray));
  // Yerel +X güney, -Z doğu. Sıcaklığın güney hücresi kubbelidir.
  cyl(2.112,3.177,-3.744,2.064,1.186,s.gray,8);
  redDome(2.112,3.451,-3.744,1.774,.824,8,s.honey,false);
  h.both(0,0,9.003,11.387,(_,a,side)=>{
   if(side)panes(0,1.372,.016,5,1.937,.268,.527,brick,true);
   else if(a>0){
    archWindow(-1.153,.021,.014,1.393,2.018,brick,true);
    door(-1.153,.044,.088,1.09,1.413,true);
    panes(2.204,1.411,.013,2,1.279,.274,.524,brick);
   }
  });
  courses(0,-6.135,7.379,1.557,1.56,s.gray);
  at(0,0,-6.925,pi,()=>{
   for(const j of [-1,1]){
    archWindow(j*1.705,.026,.014,1.175,1.172,brick,true);
    arch(j*1.705,.613,.095,1.16,.591,.159,.187,brick,true);
   }
  });
  p.chimney(2.727,1.55,-6.307,.53,2.362);
  for(let j=-1;j<=1;j++)for(let i=0;i<3;i++)cyl((j===-1?-1:1)*(.768+i*1.188),3.414,j*3.747,.175,.27,lightStone,7,.124);
 }
 return {'thess-acheiro':()=>acheiro(false),'thess-chalkeon':()=>katholikon(true),
  'thess-orphanos':orphanos,'thess-vlatadon':()=>katholikon(false),
  'thess-bath':bath,'thess-eskicuma':()=>acheiro(true)};
}
