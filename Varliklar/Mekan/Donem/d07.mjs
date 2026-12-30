// Tarihî siluetler ve ortak malzemeler. Bütün ölçüler küçültülmüş oyun ölçeğinde.
import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,scarlet,teal,rug,brick,slate,brass,iron,umber,black,cream} from '../geometri.mjs';
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
import {historicParts} from './parcalar.mjs';
export function sheet07(k,p){
 const {at,box,face,panel,beam,rod,cyl,sphere,ring,pick,rnd}=k;
 const {roof,lean,frame,window,door,arch,spandrel,column,arcade,dome,barrel,sack,pot,crate,table,chimney,fence}=p;
 const {pale,mortar,lead,trim,archWindow,drum,coneRoof,crenels,towerBox,wall,passage,canopy,buttress,
  minaret,finial,cypress,plants,steps,belt,panes,both,basin,gallery,portal,canopyRow}=historicParts(k,p);
 const sand={...stone,base:0xd8af7d,tint:0xf6ddbd,size:2.623};
 const ivory={...plaster,base:0xecdaba,tint:0xfff9ec,size:2.783};
 const warmBrick={...brick,base:0xb27049,tint:0xffe9bc};
 const copper=0x99754d,malachite=0x28645f;
 // Soğan gövdesinin profilini ve dilimli yüzeyini her ölçekte aynı tut.
 function bulb(x,y,z,r,h,mat,wood=false,n=16){
  const profile=wood?[[.82,0],[.969,.148],[1,.364],[.864,.587],[.463,.786],[.112,.953],[.034,1]]:[[.721,0],[.994,.212],[.904,.48],[.543,.74],[.18,.926],[.042,1]];
  const q=(i,j,d=0)=>[x+(profile[j][0]*r+d)*sin(i*tau/n),y+profile[j][1]*h,z+(profile[j][0]*r+d)*cos(i*tau/n)];
  for(let i=0;i<n;i++)for(let j=1;j<profile.length;j++){
   face(q(i,j-1),q(i+1,j-1),q(i+1,j),q(i,j),mat,[[.1,.15],[.266,.15],[.266,.418],[.1,.418]],i%2?.88:1);
   if(n>=16)face(q(i-.04,j-1,.015),q(i+.04,j-1,.015),q(i+.04,j,.015),q(i-.04,j,.015),wood?0x67482f:0xc99c61);
  }
  finial(x,y+h-.044,z,r>.715?1.216:.609);
 }
 function crown(x,y,z,w,count){
  box(x,y+.046,z,w,.129,.217,baseStone);
  const step=w/count;
  for(let i=0;i<count;i++){
   const a=x+(i+.5-count/2)*step,t=step*.316;
   const q=(u,v)=>[a+u*t,y+v,z+.03];
   face(q(-1,.071),q(1,.071),q(.541,.246),q(-.541,.246),sand);
   face(q(-.684,.233),q(.684,.233),q(0,.451),null,sand);
  }
 }
 function balcony(x,y,z,r){
  cyl(x,y-.167,z,r*.602,.339,sand,12,r,false);
  cyl(x,y+.034,z,r+.058,.098,lightStone,12);
  cyl(x,y+.186,z,r*.91,.237,0x826345,12,r*.91,false);
  cyl(x,y+.323,z,r,.066,lightStone,12);
  for(let j=0;j<12;j++)at(x,y,z,tau*j/12,()=>{
   face([-.041,.08,r*.928],[.041,.08,r*.928],[.041,.341,r*.928],[-.041,.341,r*.928],cream);
   face([-.077,.011,r],[.077,.011,r],[0,-.314,r*.823],null,0x967650);
  });
 }
 function mamluk(x,y,z,h,style='stone'){
  const twin=style==='twin',r=twin?.687:.481;
  at(x,y,z,0,()=>{
   box(0,h*.108,0,2.44*r,h*.216,2.44*r,sand);
   for(let j=0;j<2;j++){
    const b=j?h*.493:h*.194,e=j?h*.714:h*.484,rad=j?r*.868:r;
    cyl(0,(b+e)/2,0,rad,e-b,lightStone,8);
    for(let v of [b+.164,e-.485])cyl(0,v,0,rad+.026,.109,warmBrick,8,rad+.026,false);
    for(let i=0;i<8;i++)at(0,0,0,tau*(i+.5)/8,()=>{
     archWindow(0,b+.31,rad*.959,.346*rad,Math.max(.427,(e-b)*.472),baseStone);
    });
    balcony(0,e,0,rad*(twin&&j?1.795:1.517));
   }
   for(const s of twin?[-1,1]:[0]){
    const a=s*.426,t=h*.732,b=h*.867,w=twin?.226:.283;
    cyl(a,(b+t)/2,0,w,b-t,sand,8);
    for(let i=0;i<4;i++)at(a,0,0,pi*i/2,()=>{
     archWindow(0,t+.16,w,.174,(b-t)*.684,baseStone);
    });
    cyl(a,b,0,w+.068,.153,lightStone,8);
    bulb(a,b+.033,0,w+.103,h*.121,style==='green'?malachite:copper,false,10);
   }
  });
 }
 function iwan(x,y,z,w,h,open=false){
  // Taçkapı çerçevesinde mukarnas sıraları ve almaşık kemer taşları.
  const b=y+h*.471;
  if(!open){
   box(x,y+h*.501,z,w,h,.581,sand);
   archWindow(x,y,z+.314,w*.632,h*.782,baseStone);
   door(x,y+.08,z+.332,w*.431,h*.414,false,true);
  }
  arch(x,b,z+.463,w*.644,h*.389,.178,.209,lightStone,true,true,12);
  for(let s of [-1,1]){
   box(x+s*w*.448,y+h/2,z+.438,.17,h,.177,lightStone);
   box(x+s*w*.351,y+h*.249,z+.485,.174,h*.498,.193,baseStone);
   for(let j=0;j<3;j++)box(x+s*w*.35,y+(.166+j*.104)*h,z+.506,.197,.115,.205,lightStone);
  }
  for(let r=0;r<4;r++)for(let i=0;i<5-r;i++){
   const a=x+(i-(4-r)/2)*w*.102,v=y+(.584+r*.052)*h;
   cyl(a,v,z+.467,w*.013,h*.068,lightStone,5,w*.062,false);
  }
  box(x,y+h,z+.236,w+.19,.149,.831,baseStone);
  crown(x,y+h+.083,z+.535,w,6);
 }
 function court(x,z,w,d,h,count,mat=sand,outer=true){
  box(x,.126,z,w,.251,d,lightStone);
  both(x,z,w,d,(len,s,side)=>{
   if(outer){
    box(0,h*.5,-.211,len,h,.418,mat);
    const n=side?count-1:count;
    for(let i=0;i<n;i++){
     const a=(i-(n-1)/2)*(len-1.351)/n;
     archWindow(a,.519,.031,.57,h*.632,baseStone,false,true);
    }
    crown(0,h+.074,-.116,len,Math.round(len*1.717));
   }
   const n=side?count-1:count;
   gallery(0,.198,-1.81,len-3.468,h-.25,n,mat!==warmBrick);
   box(0,h,-.896,len,.165,2.126,mat);
  });
 }
 function citadel(){
  const pts=[[-2.446,6.478],[-7.697,5.004],[-8.243,-1.902],[-6.019,-6.284],[6.734,-6.622],[8.064,3.887],[2.446,6.478]];
  for(let i=0;i<pts.length-1;i++){
   const [a,b]=pts[i],[c,d]=pts[i+1],L=Math.hypot(c-a,d-b);
   at((a+c)/2,0,(b+d)/2,-Math.atan2(d-b,c-a),()=>{
    const h=i===3?3.938:3.076;
    for(let s of [-1,1])panel([-L/2,0,s*.826],[L/2,0,s*.826],[L/2,h,s*.341],[-L/2,h,s*.341],sand);
    box(0,h,0,L,.169,.742,baseStone);
    const n=Math.ceil(L/.818);
    for(let j=0;j<n;j++)box((j-(n-1)/2)*L/n,h+.27,0,.431,.467,.539,sand);
    for(let j=1;j<L/2;j++)for(let s of [-1,1])box(-L/2+j*1.874,h-.726,s*.449,.092,.361,.122,black);
   });
  }
  for(const i of [0,1,2,3,4,5,6]){
   const [x,z]=pts[i],h=i===0||i===6?4.911:4.189;
   cyl(x,h/2,z,1.396,h,sand,16,1.158);
   cyl(x,h-.179,z,1.234,.178,baseStone,16);
   for(let j=0;j<10;j++)at(x,0,z,tau*j/10,()=>{
    box(0,h+.143,1.012,.377,.493,.262,sand);
    box(0,h-.932,1.226,.097,.418,.082,black);
   });
  }
  box(0,2.067,6.383,3.943,4.135,.899,sand);
  iwan(0,.063,6.773,3.539,3.923);
  court(.62,-1.324,11.784,8.056,2.658,4,ivory,false);
  box(.631,2.066,-4.876,11.103,4.132,1.382,sand);
  panes(.631,.731,-4.177,6,1.448,.519,1.132,baseStone,false,true);
  panes(.631,3.011,-4.177,8,1.206,.432,.773,baseStone,false,true);
  box(.633,3.043,-3.683,11.154,.621,1.186,sand);
  box(.633,3.708,-3.683,11.154,.855,1.186,sand);
  panes(.631,3.219,-3.081,7,1.324,.422,.673,baseStone,false,true);
  drum(.592,4.013,-3.921,1.546,.823,8,stone,baseStone);
  bulb(.592,4.854,-3.921,1.712,1.515,0x55644e,false,20);
  for(let s of [-1,1]){
   mamluk(.542+s*4.313,s<0?3.342:3.541,-4.443,s<0?6.819:6.141,'green');
   box(s*6.197,1.996,.153,1.571,3.991,5.54,sand);
   at(s*6.197,0,.111,-s*pi/2,()=>panes(0,2.721,.791,3,1.271,.412,.774,baseStone));
  }
  box(-3.127,1.517,3.44,4.919,3.036,1.732,sand);
  steps(4.489,.153,2.693,1.034,2.331,9,.239,sand);
  for(let i=0;i<pts.length;i++){
   const a=pts[i],b=pts[(i+1)%pts.length];
   face([0,.086,0],[a[0],.086,a[1]],[b[0],.086,b[1]],null,0xb89663);
  }
 }
 function azhar(){
  court(0,0,15.619,13.947,3.423,7,ivory);
  box(0,2.042,-6.142,14.567,4.084,1.082,sand);
  panes(0,.777,-5.589,7,1.74,.677,1.445,baseStone,false,true);
  box(0,3.813,-5.354,14.567,.572,1.956,sand);
  crown(0,4.224,-4.198,14.641,23);
  box(0,4.132,-5.458,14.824,.185,2.711,lightStone);
  for(let i=-2;i<=2;i++){
   const x=i*2.779;
   box(x,4.621,-5.742,2.536,1.075,1.403,ivory);
   box(x,5.184,-5.742,2.623,.141,1.53,baseStone);
   panes(x,4.396,-5.021,2,.742,.396,.561,baseStone);
   at(x,0,-6.463,pi,()=>panes(0,4.396,0,2,.731,.381,.534,baseStone));
  }
  mamluk(-5.972,3.969,-4.994,8.331);
  mamluk(4.328,3.953,-4.794,8.791,'twin');
  for(let s of [-1,1])for(let j=-2;j<=2;j++){
   const x=j*2.724,z=s*5.123;
   rod([x,2.704,z],[x,1.986,z],.017,0x714a2b,5);
   cyl(x,1.966,z,.122,.213,brass,6,.07);
  }
  box(0,1.742,6.968,2.399,3.503,.321,lightStone);
  archWindow(0,.124,7.176,1.243,2.577,baseStone,true,true);
  arch(0,1.968,7.202,1.469,.833,.142,.192,lightStone,true,true,10);
 }
 function zuweila(){
  // Fatımî kapının yarım yuvarlak burçlarına sonradan yerleştirilen iki minare.
  for(let s of [-1,1]){
   const x=s*2.708;
   box(s*3.292,2.502,-.759,4.239,5.011,2.214,sand);
   box(s*3.319,5.061,-.756,4.29,.21,2.243,baseStone);
   crown(s*3.339,5.119,.267,4.272,8);
   at(s*3.289,0,-1.884,pi,()=>{
    for(let y of [1.107,3.212])panes(0,y,0,3,.977,.351,.894,brick,true,true);
    for(let y of [.557,2.664,4.568])box(0,y,.018,4.206,.127,.111,baseStone);
   });
   for(let j=0;j<2;j++){
    const h=1.489+j*1.99;
    archWindow(s*4.874,h,.369,.373,.841,baseStone,true);
    at(s*5.438,0,-.733,s*pi/2,()=>panes(0,h,0,2,.832,.381,.79,brick,true));
   }
   cyl(x,2.861,.633,1.532,5.732,sand,20,1.41);
   cyl(x,5.796,.633,1.559,.244,baseStone,20);
   for(let j=0;j<12;j++)at(x,0,.633,tau*j/12,()=>{
    box(0,6.064,1.327,.414,.493,.321,sand);
    beam([0,5.183,1.317],[0,5.702,1.533],.142,baseStone);
    if(j%2===0){
     archWindow(0,1.282,1.517,.134,.601,baseStone);
     archWindow(0,3.61,1.473,.144,.638,baseStone);
    }
   });
   mamluk(x,5.87,.643,7.612);
  }
  passage(0,-.731,2.432,2.177,2.117,1.176,baseStone,true,sand);
  box(0,4.133,-.742,2.738,1.679,2.192,sand);
  box(0,4.981,-.742,2.843,.16,2.347,baseStone);
  iwan(0,0,.28,3.208,4.915,true);
  at(0,0,-1.882,pi,()=>panes(0,3.798,0,3,.579,.294,.701,baseStone,true,true));
 }
 function hasan(){
  court(-1.582,-.54,10.303,10.862,5.982,5,sand,false);
  const w=10.303,d=10.862;
  both(-1.582,-.54,w,d,(len,s,side)=>{
   box(0,3.104,-.071,len,6.207,.428,sand);
   box(0,6.237,.018,len+.129,.196,.678,baseStone);
   crown(0,6.297,.189,len,18);
   const n=5;
   for(let j=0;j<n;j++){
    const x=(j-2)*len/n;
    if(!side&&s>0&&j===1)continue;
    box(x,2.993,.157,1.263,5.013,.052,baseStone);
    archWindow(x,.492,.196,.689,4.819,lightStone,true,true);
    arch(x,4.604,.232,1.102,.731,.094,.134,lightStone,false,true,8);
    for(let y of [1.598,2.804,3.968])box(x,y,.238,.996,.151,.183,sand);
   }
   for(let j=0;j<19;j++)box((j-9)*len/19,5.968,.238,.148,.384,.216,baseStone);
  });
  at(-3.553,0,5.483,.118,()=>iwan(0,.055,0,3.457,6.981));
  mamluk(-6.14,5.741,4.339,8.362);
  mamluk(3.051,5.882,-5.286,6.134);
  box(5.01,2.899,1.972,4.256,5.768,4.629,sand);
  belt(5.01,1.972,4.256,4.629,[.446,4.464,5.522],brick,.172);
  both(5.01,1.972,4.256,4.629,()=>{
   panes(0,1.072,.019,3,1.087,.636,2.632,lightStone,true,true);
   crown(0,5.831,.041,4.24,8);
  });
  drum(5.01,5.674,1.972,1.948,1.601,10,sand,baseStone,true);
  bulb(5.01,7.302,1.972,2.081,4.023,0x955b30,true,24);
 }
 function tulun(){
  court(-1.337,0,13.67,13.768,3.034,7,warmBrick);
  both(-1.337,0,13.67,13.768,(len,s,side)=>{
   const n=side?6:7;
   for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*(len-1.351)/n;
    arch(x,1.843,.065,.877,.716,.087,.108,warmBrick,false,true,8);
    if(j<n-1)box(x+(len-1.351)/(2*n),2.311,.028,.074,.452,.064,umber);
   }
  });
  at(-1.344,.173,.011,0,()=>{
   cyl(0,.139,0,1.657,.281,sand,8);
   for(let j=0;j<8;j++)at(0,0,0,tau*j/8,()=>{
    cyl(0,1.113,1.312,.122,1.813,lightStone,8);
    at(0,0,0,pi/8,()=>arch(0,1.484,1.201,.884,.571,.131,.237,sand,false,true,6));
   });
   cyl(0,2.138,0,1.548,.196,baseStone,8);
   bulb(0,2.254,0,1.404,1.356,0xd5ba8f,false,16);
   finial(0,3.616,0);
   basin(0,.209,0,.765,false);
  });
  at(7.004,0,-1.913,0,()=>{
   box(0,1.971,0,3.921,3.94,4.01,warmBrick);
   belt(0,0,3.921,4.01,[.396,3.779],baseStone,.173);
   both(0,0,3.921,4.01,()=>archWindow(0,1.557,.054,.608,1.321,baseStone,true));
   cyl(0,6.01,0,.81,4.278,warmBrick,20,.698);
   const n=76;
   function q(i,outer,dy){
    const t=i/n,a=t*tau*2.386,r=outer?1.855-.539*t:.712;
    return [r*sin(a),3.929+t*4.106+dy,r*cos(a)];
   }
   for(let i=0;i<n;i++){
    panel(q(i,false,0),q(i,true,0),q(i+1,true,0),q(i+1,false,0),stone);
    panel(q(i,true,-.203),q(i+1,true,-.203),q(i+1,true,.399),q(i,true,.399),brick);
    panel(q(i,false,-.19),q(i+1,false,-.19),q(i+1,true,-.19),q(i,true,-.19),baseStone);
    beam(q(i,true,.406),q(i+1,true,.406),.076,lightStone);
   }
   cyl(0,8.172,0,1.28,.364,baseStone,16);
   cyl(0,8.878,0,.74,1.121,sand,10);
   for(let j=0;j<8;j++)at(0,0,0,tau*j/8,()=>archWindow(0,8.409,.736,.249,.694,brick));
   bulb(0,9.425,0,.819,.941,0x9a6748,false,12);
  });
 }
 function qalawun(){
  box(0,.13,0,14.648,.268,9.541,baseStone);
  box(0,2.618,2.751,14.111,5.223,3.649,sand);
  box(0,2.073,-3.838,14.068,4.146,1.594,stone);
  for(let s of [-1,1]){
   box(s*6.184,2.017,-1.012,1.788,4.035,4.227,sand);
   at(s*7.082,0,.033,s*pi/2,()=>{
    panes(0,.823,0,5,1.684,.554,1.221,baseStone,true,true);
    panes(0,2.591,0,5,1.684,.423,.827,brick,false,true);
    crown(2.727,5.256,.037,3.621,7);
    crown(-1.873,4.073,.046,5.417,10);
   });
  }
  belt(0,2.751,14.111,3.649,[.477,1.912,2.159,3.994,4.782],brick,.155);
  crown(0,5.284,4.499,14.163,25);
  for(let j=-3;j<=3;j++){
   const x=j*1.987;
   if(!j)continue;
   archWindow(x,.657,4.61,.634,1.201,lightStone,true,true);
   panes(x,2.594,4.611,2,.579,.415,1.11,lightStone,true,true);
   arch(x,3.301,4.648,1.347,1.041,.137,.157,lightStone,false,true,10);
   box(x,2.329,4.646,1.499,.109,.164,baseStone);
   for(let h of [-1,1])box(x+h*.766,2.456,4.628,.102,4.523,.165,lightStone);
  }
  iwan(0,.193,4.705,2.778,5.651);
  mamluk(-4.061,4.843,2.216,7.27);
  box(3.746,2.808,-1.869,5.767,5.625,5.156,lightStone);
  belt(3.746,-1.869,5.767,5.156,[4.63,5.024],brick);
  both(3.746,-1.869,5.767,5.156,()=>panes(0,4.257,.047,4,1.202,.447,.821,baseStone,false,true));
  drum(3.746,5.601,-1.869,2.319,1.219,12,sand,brick,true);
  bulb(3.746,6.826,-1.869,2.368,2.271,0xd7ae76,false,24);
  at(0,0,-4.652,pi,()=>{
   panes(0,.919,0,8,1.628,.646,1.556,brick,true,true);
   crown(0,4.17,.026,14.136,24);
  });
  gallery(-2.104,.194,-2.206,5.937,3.068,3);
  at(-1.878,0,.918,pi,()=>panes(0,.874,0,4,1.297,.702,1.64,baseStone,true,true));
  for(let s of [-1,1]){
   box(1.734+s*2.409,5.799,2.345,.887,1.191,.911,sand);
   box(1.734+s*2.409,6.423,2.345,.972,.127,.969,baseStone);
  }
 }
 return {'cairo-citadel':citadel,'cairo-azhar':azhar,'cairo-zuweila':zuweila,'cairo-hasan':hasan,'cairo-tulun':tulun,'cairo-qalawun':qalawun};
}
