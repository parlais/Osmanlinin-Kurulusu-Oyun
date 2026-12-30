// Tarihî siluetler ve ortak malzemeler. Bütün ölçüler küçültülmüş oyun ölçeğinde.
import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,scarlet,teal,rug,brick,slate,brass,iron,umber,black,cream} from '../geometri.mjs';
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
import {historicParts} from './parcalar.mjs';
export function sheet03(k,p){
 const {at,box,face,panel,beam,rod,cyl,sphere,ring,pick,rnd}=k;
 const {roof,lean,frame,window,door,arch,spandrel,column,arcade,dome,barrel,sack,pot,crate,table,chimney,fence}=p;
 const {pale,mortar,lead,trim,archWindow,drum,coneRoof,crenels,towerBox,wall,passage,canopy,buttress,
  minaret,finial,cypress,plants,steps,belt,panes,both,basin,gallery,portal,canopyRow}=historicParts(k,p);
 function cihannuma(){
  box(0,.089,0,15.514,.181,12.718,baseStone);
  box(0,.592,-3.322,14.676,1.193,5.794,stone);
  box(0,2.796,-4.134,12.553,3.427,3.978,lightStone);
  gallery(0,1.123,-.819,10.421,3.166,5);
  box(0,4.455,-3.411,11.307,.196,5.696,slate);
  door(0,1.201,-2.12,1.344,2.216,false,true);
  steps(0,.182,-.42,2.472,1.033,5,.327);
  for(let s of [-1,1]){
   const x=s*5.997;
   box(x,1.207,-3.407,2.718,2.414,5.498,stone);
   frame(x,2.394,-3.186,2.854,5.767,2.061);
   roof(x,4.428,-3.207,3.449,6.22,1.42,.093);
   panes(x,.663,-.636,2,1.056,.589,1.217,brick,true,true);
   for(let i=-1;i<=1;i++)window(x+i*.774,3.428,-.293,.492,1.059);
   at(x,0,-3.226,s*pi/2,()=>{
    panes(0,.628,1.398,3,1.543,.573,1.061,brick,true,true);
    panes(0,2.934,1.464,4,1.266,.605,1.111,timber,false,true);
   });
   chimney(x,5.203,-4.849,.404,1.189);
   for(let i=0;i<2;i++){
    const xx=s*(2.109+i*1.542);
    archWindow(xx,1.74,-2.142,.687,1.527,baseStone,true,true);
    box(xx,2.482,-.776,.488,1.829,.046,i?teal:scarlet);
   }
   beam([s*1.31,1.392,-.452],[s*1.31,.401,1.246],.189,lightStone);
   box(s*7.464,.425,2.89,.231,.613,6.512,stone);
   box(s*4.146,.425,6.103,6.767,.613,.231,stone);
   for(let j=0;j<4;j++)box(s*7.464,.57,j*2.071,.361,.851,.363,lightStone);
   for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const a=s*(3.029+2.706*i),z=1.564+2.888*j;
    box(a,.215,z,2.284,.091,2.296,0x6a763b);
    for(let n=0;n<2;n++)plants(a,.238,z-.468+n*.93,2.058,4);
   }
   cypress(s*6.807,.177,4.992,.955);
  }
  box(0,.247,3.463,3.182,.197,2.412,lightStone);
  box(0,.36,3.463,2.873,.048,2.113,0x377075);
  cyl(0,.528,3.463,.138,.322,lightStone,8,.06);
  at(0,0,-6.122,pi,()=>panes(0,1.985,0,8,1.463,.514,1.101,baseStone,false,true));
  box(0,6.045,-3.717,4.188,3.775,3.909,lightStone);
  belt(0,-3.717,4.188,3.909,[4.677,6.144,7.756],baseStone);
  both(0,-3.717,4.188,3.909,()=>{
   for(let y of [4.934,6.426])panes(0,y,0,2,1.187,.581,.956,brick,true,true);
   for(let i=-2;i<=2;i++)beam([i*.817,7.244,.013],[i*.817,7.982,.489],.121,timber);
  });
  frame(0,7.939,-3.717,5.059,4.803,1.875,boards);
  both(0,-3.717,5.059,4.803,(w)=>{
   for(let i=-2;i<=2;i++){
    const x=i*w/5;
    box(x,8.882,.04,.703,1.198,.116,0x44515a);
    for(let j=-1;j<=1;j++)box(x+j*.353,8.882,.117,.061,1.235,.069,oak);
    for(let y of [8.249,9.034,9.515])box(x,y,.12,.765,.072,.082,timber);
   }
  });
  // Üst köşkün kırık eğimli, dört yüzlü kurşun külahı.
  const q=(i,j)=>[[-1,1,1,-1][i%4]*[3.096,1.689,.033][j],[9.812,10.536,12.808][j],-3.717+[1,1,-1,-1][i%4]*[2.951,1.663,.031][j]];
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
   panel(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),slate);
   for(let m=0;m<4;m++){
    const edge=l=>q(i,l).map((v,k)=>v+(q(i+1,l)[k]-v)*m/4);
    beam(edge(j),edge(j+1),.04,trim);
   }
  }
  finial(0,12.804,-3.717,1.11);
 }
 function zawiya(orhan){
  const w=4.277,d=7.279,z=-1.151;
  box(0,.107,0,10.423,.217,9.666,baseStone);
  box(0,2.129,z,w,4.251,d,stone);
  box(0,1.532,-.539,9.711,3.068,5.266,stone);
  belt(0,z,w,d,[1.097,2.616,3.221,3.843,4.063],brick);
  belt(0,-.539,9.711,5.266,[.691,2.046,2.704,2.968],brick);
  for(let s of [-1,1]){
   const x=s*3.476;
   roof(x,3.107,-.56,3.151,5.651,.738,.109);
   panes(x,.843,2.11,2,.671,.467,1.046,brick,true,true);
   at(x,0,-3.189,pi,()=>panes(0,.831,0,2,.873,.482,1.07,brick,true,true));
   at(s*4.871,0,-.541,s*pi/2,()=>{
    panes(0,.865,0,3,1.46,.531,1.082,brick,true,true);
    for(let j=-1;j<=1;j++)arch(j*1.466,1.738,.017,.975,.636,.126,.143,brick,false,true,8);
   });
   if(orhan)for(let row=0;row<2;row++){
    const b=2.7+row*.542;
    face([x-1.349,b,2.164],[x+1.349,b,2.164],[x,b+.894,2.164],null,lightStone);
    for(let h of [-1,1])beam([x+h*1.36,b,2.176],[x,b+.898,2.176],.119,brick);
    if(row===1)rose(x,b+.281,2.218,.261);
   }
  }
  for(let j=0;j<2;j++){
   const a=j?-2.891:.677,r=j?1.692:1.916;
   drum(0,4.17,a,r,.666,10,stone,brick);
   dome(0,4.591,a,r+.092,j?1.384:1.452);
  }
  at(0,0,-4.823,pi,()=>{
   panes(0,.793,0,3,1.051,.571,1.28,brick,true,true);
   panes(0,2.778,0,3,.857,.43,.686,brick,false,true);
  });
  const wid=orhan?8.661:7.52;
  minaret(orhan?4.279:3.164,orhan?1.677:-2.816,orhan?8.296:8.554,1,lightStone,.282,orhan?'':'blue',orhan?.35:.416);
  door(0,.204,2.502,1.187,1.87,false,true);
  gallery(0,.182,4.235,wid,2.498,5,true,true);
  box(0,.228,3.372,wid+.568,.188,2.112,lightStone);
  if(orhan){
   lean(0,2.724,3.366,wid+.597,2.356,.506,slate);
   face([-2.149,3.491,2.541],[2.149,3.491,2.541],[0,4.769,2.541],null,stone);
   for(let s of [-1,1])beam([s*2.16,3.459,2.58],[0,4.755,2.58],.141,brick);
   rose(0,3.86,2.58,.394);
  }else{
   box(0,2.793,3.387,wid+.561,.188,2.226,slate);
   canopyRow(0,2.865,3.386,5,wid/5,.705);
   panes(0,3.398,2.526,3,1.182,.488,.644,brick,false,true);
  }
  for(let j of [-2,-1,1,2]){
   const x=j*wid/5;
   box(x,1.373,3.826,.747,1.457,.031,Math.abs(j)===1?linen:teal);
   for(let s of [-1,1])box(x+s*.298,1.376,3.847,.077,1.457,.023,scarlet);
  }
 }
 function rose(x,y,z,r){
  rod([x,y,z],[x,y,z+.051],r,brick,12);
  for(let j=0;j<10;j++){
   const q=(a,d)=>[x+cos(a)*r*d,y+sin(a)*r*d,z+.055];
   face(q(j*tau/10,.081),q(j*tau/10+.066,.823),q(j*tau/10+.401,.823),null,umber);
  }
  ring(x,y,z+.041,r*.965,.033,lightStone,12,4,'xy');
 }
 function hadrian(){
  cyl(0,1.231,.23,2.984,2.463,stone,32,2.614);
  cyl(0,4.403,.23,2.614,3.901,stone,32);
  for(let [y,r] of [[1.062,2.884],[2.293,2.674],[3.546,2.655],[3.762,2.655],[5.701,2.655],[6.104,2.655]])cyl(0,y,.23,r,.188,brick,32,r-.019);
  for(let j=0;j<16;j++)at(0,0,.23,(j+.5)*pi/8,()=>{
   box(0,6.683,2.376,.613,.762,.417,brick);
   box(0,7.077,2.376,.652,.127,.492,lightStone);
   face([-.126,3.969,2.632],[.126,3.969,2.632],[0,4.406,2.637],null,black);
   arch(0,4.436,2.555,.801,.602,.143,.189,brick,false,false,8);
  });
  wall(-2.066,.423,-5.036,.423,3.41,.757,5);
  wall(.579,-1.882,.579,-4.936,3.579,.752,5);
  for(let s of [-1,1]){
   box(s*.849,1.301,2.942,.337,2.549,.515,lightStone);
   box(s*.804,.336,2.992,.42,.669,.621,baseStone);
  }
  archWindow(0,.543,3.033,1.489,2.316,lightStone);
  arch(0,2.146,3.024,1.429,.826,.25,.374,brick);
  steps(0,0,3.011,1.509,.584,4,.169);
  for(let i=0;i<4;i++)box(0,.715+i*.143,3.144-i*.024,1.384-i*.173,.122,.101,baseStone);
  for(let i=0;i<10;i++)box(-4.657+i*.251,.156+i*.171,-.476,.274,.322+i*.348,.984,baseStone);
 }
 function ulu(){
  const w=14.356,d=11.558;
  box(0,.137,-.328,15.006,.276,12.004,baseStone);
  box(0,2.017,-.403,w,4.035,d,lightStone);
  belt(0,-.403,w,d,[.509,3.682,3.947],baseStone,.139);
  box(0,4.086,-.403,w+.337,.173,d+.284,slate);
  for(let row=0;row<4;row++)for(let j=-2;j<=2;j++){
   const x=j*w/5,z=(row-1.5)*d/4-.403;
   cyl(x,4.339,z,1.314,.36,stone,12);
   cyl(x,4.519,z,1.389,.079,baseStone,12,1.389,false);
   canopy(x,4.638,z,1.389,1.093,false,false,16);
   finial(x,5.683,z,.617);
  }
  both(0,-.403,w,d,(len,s,side)=>{
   const n=side?4:5;
   for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*len/n;
    if(!side&&s>0&&j===2)continue;
    for(let t of [-1,1]){
     const a=x+t*.589;
     archWindow(a,.77,0,.604,1.208,baseStone,true,true);
     archWindow(a,2.418,0,.56,.887,brick,false,true);
    }
    arch(x,2.517,.027,2.211,.973,.124,.144,baseStone,false,true,10);
    box(x-len/(2*n),2.032,.091,.143,3.611,.226,lightStone);
   }
  });
  portal(0,.253,5.613,1.994,3.919);
  for(let j=0;j<5;j++){
   const y=2.824+j*.199,r=1.012-.157*j;
   for(let m=0;m<5-j;m++){
    const x=(m-(4-j)/2)*r*.405;
    cyl(x,y,5.918,.127,.288,lightStone,6,.203);
   }
  }
  box(0,4.533,5.604,3.279,.183,1.323,slate);
  steps(0,0,5.912,2.511,.29,2,.213);
  minaret(-7.104,5.172,9.741,1,brick,.382,'',.378);
  box(6.882,1.917,5.131,1.219,3.833,1.326,stone);
  cyl(6.882,4.102,5.131,.769,.644,lightStone,8,.499);
  cyl(6.882,4.627,5.131,.437,.502,brick,12);
  cyl(6.882,4.961,5.131,.498,.204,slate,12,.153);
 }
 function emirhan(){
  box(0,.107,0,13.816,.214,12.756,baseStone);
  for(let s of [-1,1]){
   box(s*5.983,2.144,0,1.24,4.277,12.022,stone);
   box(0,2.144,s*5.378,10.794,4.277,1.238,stone);
  }
  both(0,0,13.206,12.019,(len,s,side)=>{
   const n=side?4:5;
   for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*(len-1.247)/n;
    if(!side&&s===1&&i===2)continue;
    archWindow(x,.701,.016,.543,1.137,brick,true,true);
    archWindow(x,2.776,.016,.543,1.088,brick,false,true);
    arch(x,2.937,.026,1.891,.918,.11,.162,brick,false,false,8);
   }
   box(0,2.231,.009,len,.088,.134,brick);
   box(0,4.147,.014,len,.132,.149,brick);
  });
  const rw=13.992,rd=12.863;
  for(let j=0;j<4;j++){
   const a=j%2?rd:rw,b=j%2?rw:rd,depth=3.134;
   at(0,0,0,j*pi/2,()=>{
    const q=(s,t)=>[s*(a/2-t*depth),4.338+(1-Math.abs(t*2-1))*.873,b/2-t*depth];
    for(let p of [0,.5])panel(q(-1,p),q(1,p),q(1,p+.5),q(-1,p+.5),tile);
    beam(q(-1,0),q(-1,.5),.123,0xa3462d);
    beam(q(-1,.5),q(-1,1),.123,0xa3462d);
    beam(q(-1,.5),q(1,.5),.134,0xb15337);
    for(let t of [0,1])beam(q(-1,t),q(1,t),.129,timber);
    at(0,0,b/2-depth-.074,pi,()=>{
     const w=a-depth*2+.211;
     const count=4;
     for(let level=0;level<2;level++){
      const y=.191+level*2.058;
      gallery(0,y,0,w,2.012,count,true,false);
      box(0,y+2.011,-.916,w+1.89,.171,2.015,level?oak:baseStone);
      for(let j=0;j<count;j++){
       const x=(j-1.5)*w/count;
       archWindow(x,y+.153,-1.581,.615,1.24,timber);
       if(level){
        for(let i=0;i<3;i++)box(x+(i-1)*.389,y+.407,.023,.061,.612,.066,oak);
       }else if(j%2===1){
        box(x,y+1.04,-.422,.584,1.163,.052,j===1?teal:scarlet);
        box(x,y+.581,-.393,.574,.062,.013,cream);
       }
      }
      if(level)box(0,y+.701,.022,w,.086,.093,oak);
     }
    });
   });
  }
  portal(0,.178,6.157,2.105,3.814);
  basin(0,.209,0,.962,false);
 }
 return {'edirne-new':cihannuma,'muradiye-edirne':()=>zawiya(false),'edirne-tower':hadrian,
  'bursa-ulucami':ulu,'bursa-emirhan':emirhan,'bursa-orhan':()=>zawiya(true)};
}
