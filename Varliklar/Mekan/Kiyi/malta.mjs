import {baseStone,lightStone,boards,oak,timber,iron,black,cream,tile,brass,linen} from '../geometri.mjs';
import {limestone,ashlar} from './ortak.mjs';
const {PI:pi,sin,cos}=Math;
const bronze=0x977044,charcoal=0x473932;
export function malta(k,p,h,e,s,a){
 const {at,box,beam,cyl,rod,sphere,panel,rnd,pick}=k;
 const {mass}=a;
 // C02C. 1552 kalesinin temel köşelerini koru. Kuşatma sonrası
 // düzensiz eksiltiler hasarın büyüklüğünü anlatır.
 function elmo(){
  const H=2.376;
  function rubble(x,y,z,n,w,d,r){
   for(let i=0;i<n;i++){
    const f=(.42+.58*rnd())*r;
    box(x+w*(rnd()-.5),y+f*.21,z+d*(rnd()-.5),1.231*f,.598*f,.777*f,pick([limestone,ashlar,baseStone,0x927358]),rnd()*pi);
   }
  }
  function ruinedWall(x,z,w,d,n,height,breach){
   const step=w/n;
   for(let i=0;i<n;i++){
    const u=(i+.5)*step-w/2,v=breach(i);
    const top=height*v*(1-.083*rnd()),left=x+u;
    box(left,top/2,z,step+.002,top,d,limestone);
    if(v>.77)box(left,top+.109,z+d*.29,step+.006,.235+rnd()*.342,.421,pick([ashlar,limestone]));
    if(v<.9)rubble(left,top,z,4,.775*step,d*.818,.194);
   }
  }
  box(0,.237,-1.761,9.189,.474,7.856,ashlar);
  for(let j of [-1,1])for(let t of [-1,1]){
   const pts=[[3.036,.951],[3.155,3.611],[7.891,5.817],[6.188,1.416],[4.684,1.412],[4.517,.951]].map(([x,z])=>[j*x,-1.761+t*z]);
   if(j*t<0)pts.reverse();
   const top=t>0&&j>0?1.442:H-(t>0?.242:0);
   mass(pts,0,top,limestone,1.128,ashlar);
   const edges=[1,2,3];
   for(let i of edges)s.edge(pts[i],pts[(i+1)%pts.length],w=>{
    const count=Math.ceil(w/.681);
    for(let l=0;l<count;l++){
     const x=(l+.5-count/2)*w/count;
     if(rnd()>.313)box(x,top+.072,0,w/count+.01,.162+rnd()*.495,.354,limestone);
     if(rnd()>.51)box(x,top*.671,.075,.294,.153,.093,charcoal);
    }
   });
   rubble(j*4.786,top,-1.761+t*2.455,10,1.757,1.531,.446);
  }
  for(let t of [-1,1])at(t*4.113,0,-1.761,t*pi/2,()=>{
   ruinedWall(0,0,3.832,1.141,9,H,i=>t>0&&i>=2&&i<6?.492:.947);
   rubble(.327,.492,-.612,17,3.407,1.241,.377);
  });
  at(0,0,-5.301,pi,()=>ruinedWall(0,0,6.592,1.051,13,H,i=>i===7?.54:i===8?.724:1));
  ruinedWall(0,1.642,7.178,1.112,15,H,i=>[1,1,.813,.561,.952,1,.419,.209,.242,.27,.488,.789,.623,.509,.467][i]);
  rubble(.422,.478,1.591,31,3.043,1.568,.428);
  rubble(1.431,0,2.932,40,4.149,1.051,.523);
  // Dış üçgen eser ve kırık, alçak bağlantı.
  const ravelin=[[-2.824,6.917],[0,9.976],[2.824,6.917],[1.446,6.217],[-1.446,6.217]];
  mass(ravelin,0,.783,ashlar,1.097);
  for(let j of [0,1])s.edge(ravelin[j],ravelin[j+1],w=>{
   for(let t of [-1,1])box(t*w*.326,.829,0,w*.272,.314,.31,limestone);
  });
  rubble(0,.779,7.472,23,2.484,1.909,.376);
  box(0,.216,4.159,1.374,.432,4.563,ashlar);
  for(let i=0;i<12;i++)box(0,.467+.014*i,2.344+i*.337,1.313,.123+.016*i,.335,limestone,.037*rnd());
  for(let j of [-1,1]){
   const x=j*2.561;
   box(x,1.042,-2.762,1.658,1.141,2.729,limestone);
   for(let t of [-1,1])box(x+t*.756,1.676,-2.762,.143,.236,2.731,ashlar);
   box(x,.919,-1.374,.531,.889,.081,black);
   for(let i=0;i<3;i++)beam([x-.763,1.782,-3.861+i*.792],[x+.432,1.651,-3.661+i*.772],.124,charcoal);
  }
  for(let i=-2;i<=2;i++)beam([i*.743,.511,.856],[i*.766+.605,.827+rnd()*.314,-.863],.153,charcoal);
  rubble(0,.476,-2.847,26,2.876,2.017,.402);
 }
 function lawrenz(){
  const W=4.562,D=8.996,H=4.407,f=D/2;
  box(0,H/2,0,W,H,D,limestone);
  e.band(0,0,W,D,.239,ashlar,.462);
  e.band(0,0,W,D,H-.103,lightStone,.183);
  s.gable(0,H,0,W,D,1.273,limestone,tile);
  for(let j of [-1,1]){
   at(j*W/2,0,0,j*pi/2,()=>{
    for(let i=-2;i<=2;i++)s.pier(i*2.172,0,4.367,.368,.509,ashlar);
    for(let i=0;i<4;i++)h.archWindow((i-1.5)*2.172,1.66,.027,.576,1.778,lightStone,true,true);
   });
   s.pier(j*2.098,f,4.382,.392,.387,ashlar);
  }
  // 1532 yangını sonrasında yenilenen giriş. Yarım daire kemer ve yalın alınlık.
  h.archWindow(0,.229,f+.049,1.621,2.723,ashlar,true,true);
  p.door(0,.237,f+.088,1.312,1.768,true,true);
  p.arch(0,2.135,f+.156,1.579,.821,.145,.228,lightStone);
  for(let j of [-1,1]){
   box(j*1.012,1.284,f+.135,.209,2.122,.266,lightStone);
   box(j*1.012,2.263,f+.151,.331,.133,.349,ashlar);
   box(j*1.012,.329,f+.132,.353,.241,.372,ashlar);
   beam([j*1.331,3.164,f+.182],[0,3.574,f+.182],.121,lightStone);
  }
  box(0,3.129,f+.133,2.655,.169,.369,ashlar);
  s.rose(0,4.183,f+.052,.392,6);
  h.steps(0,0,f+.229,2.18,.268,2,.24);
  s.apse(0,-f,1.669,3.736,.933,5,limestone,tile,false);
  // Yalın çan duvarı. XVI. yüzyıl yorumunda kubbe veya çift kule yok.
  const z=f-.193;
  box(0,5.521,z,1.548,.359,.559,ashlar);
  at(0,5.676,z,0,()=>e.gate(0,0,.691,.411,.723,.356,1.323,1.291,false,limestone));
  s.gable(0,6.945,z,1.303,.413,.344,limestone,tile,.103);
  e.crosses(0,7.281,z,.617);
  box(0,6.414,z,.773,.115,.173,timber);
  cyl(0,6.184,z,.191,.347,bronze,10,.119);
  cyl(0,5.989,z,.266,.125,bronze,10,.182);
  sphere(0,5.875,z,.061,.103,.062,brass,6,4);
  at(3.289,0,-1.773,pi/2,()=>{
   box(0,1.428,0,3.349,2.857,2.435,limestone);
   e.band(0,0,3.349,2.435,.193,ashlar,.379);
   s.gable(0,2.854,0,3.349,2.435,.863,limestone);
   h.archWindow(0,.963,1.243,.807,1.431,lightStone,true,true);
  });
 }
 function postmill(){
  // Tek mil üzerinde dönen ahşap gövde ve dört çapraz yelken.
  for(let i of [-1,1])for(let j of [-1,1]){
   const x=i*1.506,z=j*1.337;
   box(x,.243,z,.891,.482,.874,ashlar);
   box(x,.484,z,.957,.103,.934,lightStone);
   beam([x,.531,z],[0,3.649,0],.305,timber);
  }
  for(let j of [-1,1]){
   beam([-1.914,.618,j*1.337],[1.914,.618,j*1.337],.332,oak);
   beam([j*1.506,.807,-1.756],[j*1.506,.807,1.756],.288,oak);
  }
  cyl(0,2.087,0,.431,3.726,oak,10);
  for(let y of [1.004,2.742,3.427])cyl(0,y,0,.456,.128,iron,10);
  box(0,5.28,0,3.062,3.214,3.653,boards);
  for(let y of [3.612,6.811])box(0,y,0,3.397,.195,3.997,timber);
  h.both(0,0,3.062,3.653,(w,j,side)=>{
   const n=Math.round(w/.246);
   for(let i=1;i<n;i++)box(w*(i/n-.5),5.224,.022,.022,3.102,.019,0x58321f);
   for(let t of [-1,1])box(t*(w/2-.066),5.203,.051,.179,3.107,.16,oak);
   if(side){
    p.window(.311,4.806,.018,.672,.861,true);
    beam([-1.644,3.729,.063],[-.351,6.794,.063],.155,timber);
   }
   if(!side&&j<0)p.door(-.779,3.709,.079,.869,1.931,true);
  });
  s.gable(0,6.887,0,3.126,3.881,1.572,boards,oak);
  for(let j of [-1,1]){
   beam([.812+j*.526,3.748,-1.979],[.812+j*.526,.151,-4.634],.167,timber);
   beam([j*1.019,4.143,-1.966],[-.561,.562,-5.004],.185,oak);
  }
  box(.812,3.592,-2.117,1.374,.15,.648,boards);
  for(let i=1;i<12;i++)box(.812,3.704-.308*i,-2.108-.215*i,1.123,.121,.263,boards);
  const q=(t,r,u=0,z=2.31)=>[r*sin(t)+u*cos(t),6.691+r*cos(t)-u*sin(t),z];
  rod(q(0,0,0,1.387),q(0,0,0,2.744),.288,oak,10);
  rod(q(0,0,0,2.456),q(0,0,0,2.573),.394,iron,10);
  for(let j=0;j<4;j++){
   const t=pi/4+j*pi/2-.093;
   beam(q(t,0),q(t,5.274),.154,timber);
   for(let u of [-.217,.476,.938])beam(q(t,.943,u),q(t,5.247,u),.061,boards);
   for(let i=0;i<12;i++){
    const r=.966+i*.389;
    beam(q(t,r,-.258,2.346),q(t,r,1.008,2.346),.052,oak);
    if(i>1&&i<11){
     panel(q(t,r,.061,2.361),q(t,r,.897,2.447),q(t,r+.389,.897,2.447),q(t,r+.389,.061,2.361),i%3?linen:cream);
    }
   }
   rod(q(t,2.036,-.215),q(t,0,0,2.747),.021,iron,4);
  }
 }
 function cannon(){
  // Açık ağız halkası ve hafif yükselen döküm namlu.
  const point=z=>[0,1.113+.094*z,z];
  for(let t of [-1,1]){
   box(.322*t,.684,-.492,.211,.579,1.917,oak);
   box(.322*t,.748,.269,.222,.427,.816,boards);
   for(let j of [-1,1]){
    const z=-.398+.752*j;
    rod([t*.357,.333,z],[t*.606,.333,z],.331,timber,10);
    rod([t*.405,.333,z],[t*.529,.333,z],.343,iron,10);
    rod([t*.599,.333,z],[t*.668,.333,z],.099,brass,8);
   }
  }
  box(0,.496,-.466,.726,.119,1.723,boards);
  rod([-.514,1.089,-.141],[.514,1.089,-.141],.151,iron,7);
  rod(point(-1.143),point(1.633),.324,bronze,12,.226);
  for(let t of [-1,1])rod(point(t<0?-1.127:1.542),point(t<0?-1.024:1.698),t<0?.351:.269,0xb89252,12);
  for(let y of [-.787,.221,1.224])rod(point(y),point(y+.076),.313-y*.036,0x6a5238,12);
  rod(point(1.696),point(1.712),.169,black,12);
  rod(point(-1.139),point(-1.345),.148,bronze,8,.113);
  sphere(0,.988,-1.366,.125,.124,.125,bronze,6,4);
 }
 function guiral(){
  const pts=[[-6.767,1.841],[-5.719,2.416],[5.664,2.416],[6.819,1.546],[6.819,-2.511],[6.028,-3.109],[-6.108,-3.109],[-6.767,-2.337]];
  mass(pts,0,1.078,ashlar,1.055,limestone);
  for(let j=-2;j<=2;j++){
   box(j*2.466,1.309,1.462,2.462,.471,1.049,ashlar);
   at(j*2.466,1.081,.633,j*.051,cannon);
  }
  for(let j=0;j<=5;j++){
   const x=(j-2.5)*2.466;
   box(x,1.763,1.476,1.386,1.371,1.083,limestone);
   box(x,2.462,1.481,1.429,.167,1.176,lightStone);
   for(let i=0;i<2;i++)box(x,1.571+.428*i,2.025,1.389,.054,.038,ashlar);
  }
  for(let t of [-1,1]){
   box(t*6.352,1.548,-.697,.812,.942,3.428,limestone);
   box(t*6.358,2.03,-.697,.871,.133,3.417,lightStone);
   p.barrel(t*5.208,1.077,-1.728,.953);
   p.barrel(t*4.519,1.077,-2.249,.756);
   for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)for(let l=0;l<3-j;l++){
    sphere(t*2.993+.308*(i+j*.5-1),1.233+.247*j,-2.214+.308*(l+j*.5-1),.155,.155,.155,iron,6,4);
   }
   for(let i=0;i<14;i++){
    const r=.348+.324*rnd();
    cyl(t*(6.744+.243*rnd()),.158,1.961-i*.332,r,.327+.301*rnd(),pick([ashlar,baseStone]),6,.491*r);
   }
  }
 }
 return {'malta-elmo-ruin':elmo,'malta-lawrenz':lawrenz,'malta-postmill':postmill,'malta-guiral':guiral};
}
