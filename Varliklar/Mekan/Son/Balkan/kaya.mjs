import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,brick,slate,brass,iron,umber,black,cream} from '../../geometri.mjs';
import {pi,tau,sin,cos,sides,polar,rock,moss,sand,snow,coal,bark} from './ayrinti.mjs';

// Kaya cephesinde geri çekilen kapılar ve kesit boyunca açık odalar.
export function kaya(k,p,h,d){
 const {at,box,beam,cyl,face,panel,rod,sphere,ring,pick,rnd}=k;
 const limestone=[0xc3a375,0xe2bd8e,0xc8ab86,0xb59169,0xd0b392,0xac845f];
 const tufa={...h.mortar,base:0xc4a276,tint:0xeccfa5,size:2.16};
 const cavern={...baseStone,base:0x88705c,tint:0xb09a84,size:1.53};
 function crown(width,y,z,depth,reach,top=true){
  const N=22;
  const q=(i,j)=>{
   const t=i/N,x=width*(t-.5),mid=sin(pi*t);
   return [x,y+(j?(.689+.854*mid+.391*rnd()):-.083*rnd()),z+depth*.5-j*.526+(rnd()-.5)*.282]
  };
  let prev;
  for(let i=0;i<=N;i++){
   const a=q(i,0),b=q(i,1),u=[b[0],b[1]-.275,z-depth*.5],v=[a[0],y-reach,z-depth*.5];
   if(prev){
    const [A,B,U,V]=prev;
    face(A,a,B,null,pick(limestone));face(a,b,B,null,pick(limestone));
    face(B,b,u,null,pick(top?moss:limestone));face(U,B,u,null,pick(top?moss:limestone));
    face(U,u,v,V,pick(rock))
   }
   if(i===0||i===N)face(a,b,u,v,pick(limestone));
   prev=[a,b,u,v];
   d.cutRock(a[0],y-.214,a[2]-.419,.627,.879+rnd()*.43,.686,limestone,5);
   if(top&&i%2===1)d.cutRock(b[0],b[1]-.094,b[2],.336,.243,.327,moss,5)
  }
 }
 function rockEnds(w,y,z,len){
  for(let s of sides)for(let j=0;j<6;j++){
   const x=s*(w*.5-.263+(rnd()-.5)*.334),Z=z+len*(j/5-.5);
   d.cutRock(x,0,Z,.759,y*.612,.893,limestone,6,-s*.457);
   d.cutRock(x-.206*s,y*.363,Z,.806,y*.568,.906,limestone,6,-s*.328)
  }
 }
 function cell(x,y,z,w,H){
  at(x,y,z,0,()=>{
   // Oyukların ağızları tek tek derinleştirildi.
   d.opening(0,0,.931,1.906,H,1.181,.521,w,false,.124,tufa,tufa);
   box(.005,H*.472,.097,w-.039,H*.94,.113,0x38261a);
   box(.003,.034,.043,w-.092,.082,1.975,cavern);
   for(let i=0;i<3;i++){
    const x=(rnd()-.5)*.371+(i%2?-1.027:1.027);
    d.cutRock(x,H*.457*rnd(),.738,.321,.766,.339,limestone,5)
   }
  })
 }
 function albotin(){
  // Kademeli kayalık teraslarda dört alt ve dört üst hücre.
  box(.285,.336,-.534,11.777,.666,5.031,tufa);
  box(.36,3.154,-1.936,11.571,5.261,2.116,cavern);
  for(let j=0;j<4;j++){
   const x=(j-1.491)*2.842+.284;
   cell(x,.638,-.051,2.849+j*.003,2.221);
   cell(x-.049,3.277,-.497,2.858+j*.004,2.387)
  }
  box(.287,3.023,-.316,11.764,.429,3.245,tufa);
  box(.302,5.727,-.538,11.473,.232,3.042,tufa);
  box(.295,.642,1.587,11.772,.189,1.491,tufa);
  crown(11.936,5.801,-.754,4.019,5.711,false);
  rockEnds(12.021,6.234,-.779,3.43);
  for(let i=0;i<19;i++){
   const x=(rnd()-.5)*11.973;
   d.cutRock(x,.024,2.194,.611,.463+rnd()*.372,.482,limestone,5)
  }
  for(let i=0;i<33;i++){
   box(-4.086+i*.296,3.269,1.218,.289,.137,1.719,pick([boards,oak,boards]))
  }
  for(let Z of [.524,1.866])box(.622,3.163,Z,9.769,.167,.138,timber);
  for(let i=0;i<=8;i++){
   const x=-4.052+1.173*i;
   box(x,3.781,1.97,.102,1.124,.105,oak);
   if(i<8){
    beam([x,3.382,1.961],[x+1.173,4.139,1.961],.071,boards);
    beam([x,4.131,1.927],[x+1.173,3.394,1.927],.074,timber)
   }
   if(i%2===0){
    beam([x,3.086,.473],[x,3.086,2.006],.144,timber);
    beam([x,1.737,.862],[x,3.081,1.934],.153,oak)
   }
  }
  box(.634,4.287,1.964,9.619,.138,.158,boards);
  at(-4.14,.734,1.984,-pi/2,()=>h.steps(0,0,-.146,1.008,2.587,9,.224,tufa));
  box(-5.779,.364,2.219,1.141,.747,.814,tufa);
  h.steps(-5.778,0,2.587,1.16,.739,5,.213,tufa);
  for(let j=0;j<7;j++){
   const u=(j-3)*1.284;
   d.cutRock(u,5.247,.916,.893,.878,.592,limestone,5,u*.027)
  }
 }
 const gold=0xffcf72,glow=0xffedb8;
 function roundLight(x,y,z,r,sun=true){
  at(x,y,z,0,()=>{
   const n=20;
   for(let i=0;i<n;i++){
    const v=(i,delta)=>[(r+delta)*sin(tau*i/n),(r+delta)*cos(tau*i/n),.075];
    face(v(i,0),v(i+1,0),[0,0,.061],null,glow);
    if(sun&&i%2===0)face(v(i,0),v(i+1,0),v(i+.5,.187),null,gold)
   }
   if(!sun)rod([.121,.046,.089],[.121,.046,.104],r*.914,cavern,20)
  })
 }
 function altar(){
  // Çift kollu haç için arka odadan ışık alan gerçek bir açıklık.
  box(0,.252,0,4.214,.504,.752,cavern);
  box(0,2.752,0,4.213,.488,.741,cavern);
  for(let s of sides){
   box(s*1.346,1.516,0,1.524,2.072,.734,cavern);
   for(let [Y,H,w] of [[.735,.482,.115],[1.101,.253,.497],[1.532,.612,.114],[1.95,.229,.37],[2.296,.472,.111]]){
    box(s*(.587+w)*.5,Y,.287,.598-w,H,.157,baseStone)
   }
   roundLight(s*1.379,1.53,.381,.399,s<0)
  }
  box(0,1.508,.19,1.253,2.079,.035,glow);
  box(0,.315,.315,4.651,.181,.978,baseStone);
  box(0,2.811,.241,4.449,.217,.836,lightStone)
 }
 function vault(x,y,z,w,d,H,R){
  const q=(i,z,t=0)=>[x-(w*.5+t)*cos(pi*i/12),y+H+(R+t)*sin(pi*i/12)*(1-.29*Math.abs(cos(pi*i/12))),z];
  for(let i=0;i<12;i++)panel(q(i,z-d/2),q(i,z+d/2),q(i+1,z+d/2),q(i+1,z-d/2),cavern);
  for(let s of sides){
   box(x+s*w*.5,y+H/2,z,.219,H,d,baseStone);
   if(s>0)for(let t of sides)p.arch(x,y+H,z+t*d*.464,w-.153,R-.058,.193,.249,t<0?cavern:lightStone,false,true)
  }
 }
 function catacombs(){
  const H=3.739;
  box(0,.141,0,9.743,.278,5.22,cavern);
  box(0,H+.111,0,9.673,.277,5.247,tufa);
  box(0,H,-2.356,9.656,7.476,.433,cavern);
  for(let s of sides){
   box(4.603*s,3.797,-.179,.626,7.095,4.822,tufa);
   for(let j of [0,1])box(4.111*s,.296+j*H,.017,.953,.309,4.481,baseStone)
  }
  at(1.149,.303,-1.188,0,altar);
  for(let j of [0,1]){
   const y=.288+j*H;
   const X=1.11,w=5.628;
   vault(X,y,-.042,w,4.469,1.606,1.684);
   for(let i=0;i<3;i++){
    const x=X+(i-1)*w*.5;
    if(j===0&&i===1)continue;
    box(x,y+.217,2.063,.557,.457,.543,baseStone);
    cyl(x,y+.869,2.048,.178,1.234,lightStone,9);
    box(x,y+1.54,2.056,.519,.229,.546,lightStone);
    if(i!==1)box(x,y+.912,-.095,.331,1.832,4.292,cavern)
   }
   if(j===1){
    for(let s of sides)p.arch(X+s*w*.25,y+1.591,2.079,w*.5-.222,1.426,.19,.277,lightStone,false,true,12);
    for(let s of sides)box(X+s*1.021,y+.339,-1.361,.264,.662,.567,stone);
    box(X,y+.746,-1.36,2.619,.221,.817,lightStone);
    box(X,y+.056,-1.133,3.793,.136,1.476,baseStone);
    p.arch(X,y+1.529,-1.976,3.421,1.181,.161,.226,tufa,false,true);
    box(X,y+1.786,-1.96,.107,1.238,.118,0xc09c5f);
    box(X,y+1.988,-1.96,.73,.094,.124,0xc09c5f)
   }
   at(0,y-.04,0,0,()=>d.opening(-3.11,-.015,1.628,4.332,3.532,1.783,1.081,2.707,true,.142,tufa,cavern));
   for(let i=0;i<6;i++){
    const x=X+(i-2.5)*.831;
    box(x,y+3.549,2.263,.827,.221+rnd()*.19,.445,pick([baseStone,tufa,cavern]))
   }
  }
  // Batıdaki merdiven kesitteki döşeme açıklığına dayanır.
  for(let j=0;j<13;j++){
   const ht=3.604-j*.268;
   box(-3.097,.242+ht*.5,-1.524+j*.32,1.457,ht,.324,baseStone);
   box(-3.097,.266+ht,-1.501+j*.32,1.515,.079,.354,tufa)
  }
  for(let i=0;i<6;i++)box(-3.115,4.044+i*.109,2.386-i*.282,1.464,.388,.286,tufa);
  box(-.019,7.472,-.092,9.692,.238,5.087,cavern);
  crown(9.712,7.571,-.021,5.276,.277,true);
  rockEnds(10.247,7.798,-.122,4.662);
  for(let i=0;i<16;i++)d.cutRock((rnd()-.5)*9.244,7.873,(rnd()-.5)*3.141,.714,.516+.483*rnd(),.618,moss,6)
 }
 return {'vidin-albotin':albotin,'jajce-catacombs':catacombs}
}
