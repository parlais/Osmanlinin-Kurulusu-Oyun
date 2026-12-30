// S15. Ordu düzeni ve konaklama yerleri temsili. Arîş Kalesi ancak
// 1560 kesitinde görünür, mescit ve kuyu 1517 kesitinde de ayrı durur.
import {stone,baseStone,lightStone,boards,oak,timber,plaster,linen,scarlet,rug,brass,iron,black,cream} from '../../geometri.mjs';
import {bone,sand,basalt} from './ortak.mjs';
const {sin,cos,PI}=Math;
const ochre={...plaster,base:0xc09566,tint:0xebc092},indigo={...linen,base:0x253145,tint:0x333f54};
const hemp=0xab814d,bronze=0x977348,verdigris=0x645c40;
export function provisions(k,p,h,m,f){
 const {box,at,beam,cyl,sphere,ring,face,panel,rod,rnd}=k;
 function jug(x,y,z,s,mat=0xa76441){
  at(x,y,z,0,()=>{
   const rim=[[.18,0],[.282,.126],[.334,.34],[.278,.507],[.137,.631],[.16,.754]];
   for(let i=1;i<rim.length;i++){
    const [a,b]=rim[i-1],[c,d]=rim[i];
    cyl(0,(b+d)/2,0,a,d-b,mat,10,c,false)
   }
   ring(0,.762,0,.157,.027,mat,10,4);
   cyl(0,.745,0,.133,.024,black,10);
   for(const t of [-1,1])ring(t*.236,.494,0,.132,.027,mat,9,4,'xy')
  },s)
 }
 function tell(){
  const N=23;
  const edges=Array.from({length:N},()=>.945+rnd()*.102);
  const pt=(i,y,r)=>[6.735*edges[Math.floor(i)%N]*r*sin(2*i*PI/N),y,5.737*edges[Math.floor(i)%N]*r*cos(2*i*PI/N)];
  for(let i=0;i<N;i++){
   const t=i+1,c=rnd()>.47?ochre:sand;
   panel(pt(i,0,1),pt(t,0,1),pt(t,.771,.91),pt(i,.771,.91),c);
   panel(pt(i,.771,.91),pt(t,.771,.91),pt(t,1.387,.831),pt(i,1.387,.831),ochre);
   face(pt(i,1.387,.831),pt(t,1.387,.831),[0,1.387,0],null,ochre);
   for(let j=0;j<4;j++){
    const [x,y,z]=pt(i+j*.21,.152+rnd()*.207,.936+rnd()*.026);
    const r=.237+rnd()*.286;
    sphere(x,y,z,r,r*.99,r*.793,k.pick([baseStone,sand,ochre]),6,3)
   }
  }
  function house(x,z,w,d,H,a,shed){
   at(x,1.368,z,a,()=>{
    box(0,H*.5,0,w,H,d,ochre);
    box(0,.281,0,w+.068,.562,d+.077,sand);
    box(0,H,0,w+.231,.171,d+.237,stone);
    box(0,H+.119,0,w+.12,.122,d+.139,sand);
    const n=Math.round(w/.477);
    for(let j=0;j<n;j++)rod([(j+.5)*w/n-w/2,H-.078,-d/2-.239],[(j+.5)*w/n-w/2,H-.078,d/2+.213],.065,timber,7);
    p.door(w*-.17,0,d/2+.031,.723,1.395);
    h.both(0,0,w,d,(L,t,side)=>{
     const count=side||t<0?2:1;
     for(let j=0;j<count;j++)f.slit((j-.5)*L*.45+(count===1?L*.474:0),H*.693,0,.296,.551,sand)
    });
    if(!shed)return;
    for(const t of [-1,1])cyl(t*w*.439,.932,d/2+1.132,.069,1.864,oak,7);
    beam([-w*.495,1.805,d/2+1.132],[w*.495,1.805,d/2+1.132],.139,timber);
    for(let j=0;j<=8;j++){
     const u=w*.899*(j/8-.5);
     beam([u,1.979,d/2-.046],[u,1.906,d/2+1.462],.083,oak)
    }
    p.lean(0,1.907,d/2+.642,w*.981,1.559,.117,linen)
   })
  }
  house(.431,-2.551,4.171,2.307,3.183,.062,true);
  house(-2.652,-1.589,2.511,2.266,2.538,.467,false);
  house(-3.137,1.293,2.373,2.293,2.162,1.243,true);
  house(3.451,-.127,2.071,2.929,2.631,-1.379,true);
  house(2.814,2.196,2.183,1.824,1.978,-.449,false);
  for(let j=-4;j<=4;j++){
   if(j===0)continue;
   box(.791*j,1.961,3.49-.044*j*j,.862,1.177,.33,stone,.105*j)
  }
  p.door(0,1.364,3.52,.951,1.424);
  box(0,2.818,3.503,1.334,.173,.481,timber);
  for(let i=0;i<5;i++)box(0,(i+1)*.132,5.378-i*.346,1.473,(i+1)*.264,.38,sand);
  jug(.467,1.387,.36,.946);
  p.sack(.959,1.387,.781,.655)
 }
 // Dal örgü kalkan, örme çit ve hasırlar.
 function hurdles(x,z,w,H,angle){
  at(x,0,z,angle,()=>{
   const n=Math.ceil(w/.55);
   for(let j=0;j<=n;j++)cyl(w*(j/n-.5),H*.53,0,.046,H*1.06,oak,6);
   for(let j=0;j<11;j++)for(let t=0;t<n;t++){
    const q=i=>[w*(i/n-.5),H*(j+.5)/11,(j+i)%2?.042:-.042];
    beam(q(t),q(t+1),.065,j%3===2?boards:hemp,H*.082)
   }
  })
 }
 function guns(){
  const wheel=x=>{
   const r=.624;
   ring(x,r,0,r-.042,.049,iron,18,4,'yz');
   ring(x,r,0,r-.115,.085,oak,18,4,'yz');
   for(let i=0;i<12;i++){
    const y=r+.502*cos(i*PI/6),z=.502*sin(i*PI/6);
    beam([x,r,0],[x,y,z],.066,boards)
   }
   rod([x-.146,r,0],[x+.146,r,0],.149,oak,12);
   for(const t of [-1,1])rod([x+t*.127,r,0],[x+t*.168,r,0],.114,iron,10)
  };
  for(const t of [-1,1])at(t*1.46,0,.815,0,()=>{
   rod([-.784,.624,0],[.784,.624,0],.093,iron,8);
   for(const s of [-1,1]){
    wheel(s*.617);
    beam([s*.297,.846,.482],[s*.197,.133,-1.486],.154,oak,.203);
    box(s*.286,.799,.075,.177,.341,.978,boards);
    for(const z of [-.332,.401])box(s*.285,.807,z,.198,.417,.076,iron);
    rod([0,1.035,.115],[s*.432,1.035,.115],.084,verdigris,10)
   }
   box(0,.095,-1.416,.628,.19,.222,timber);
   box(0,.058,-1.415,.655,.111,.246,iron);
   const axis=z=>[0,1.086+z*.058,z];
   const sections=[[-.871,.109],[-.705,.284],[-.343,.316],[.418,.227],[1.099,.202],[1.317,.235]];
   for(let i=1;i<sections.length;i++){
    const [a,r]=sections[i-1],[b,q]=sections[i];
    rod(axis(a),axis(b),r,verdigris,14,q,false)
   }
   for(const [a,r] of [[-.695,.307],[-.416,.33],[-.046,.301],[.483,.252],[1.101,.229],[1.301,.254]])
    rod(axis(a-.024),axis(a+.024),r,bronze,14,r,false);
   sphere(...axis(-.826),.167,.167,.151,bronze,9,4);
   const muzzle=(i,r)=>[r*sin(i*PI/7),1.163+r*cos(i*PI/7),1.325-r*.058*cos(i*PI/7)];
   for(let j=0;j<14;j++)face(muzzle(j,.254),muzzle(j+1,.254),muzzle(j+1,.147),muzzle(j,.147),bronze);
   rod(axis(.815),axis(1.326),.109,black,14,.148,false);
   rod(axis(.778),axis(.821),.129,black,14);
   p.crate(.599*t,0,-1.364,.607)
  });
  // İki arabanın iç akslarını birleştiren sarkık zincir.
  for(let i=0;i<14;i++){
   const t=i/13;
   ring(1.355*(t-.5),.605-.341*sin(t*PI),.812,.062,.014,iron,8,4,i%2?'xy':'xz')
  }
  for(const s of [-1,1])hurdles(2.754*s,-.262,2.366,1.354,-s*1.368);
  for(const s of [-1,1])for(const t of [-1,1])cyl(s*1.214,1.102,t*.46-1.614,.045,2.204,oak,7);
  const fly=(i,j)=>[(i/5-.5)*2.761,2.176-.281*sin(i*PI/5)-.151*sin(j*PI/4),j*.332-2.271];
  for(let i=0;i<5;i++)for(let j=0;j<4;j++)face(fly(i,j),fly(i+1,j),fly(i+1,j+1),fly(i,j+1),linen);
  p.barrel(.27,0,-1.379,.709);
  p.crate(-.691,0,-1.469,.78)
 }
 function tent(){
  const gold=0xdeaf61;
  function round(x,z,size,a,main=false){
   at(x,0,z,a,()=>{
    const n=main?24:16;
    const pt=(i,y,r)=>[r*sin(i*2*PI/n),y,r*cos(i*2*PI/n)];
    cyl(0,3.507,0,.093,7.014,timber,8);
    cyl(0,6.996,0,.161,.422,brass,10,.023);
    sphere(0,6.766,0,.172,.184,.172,brass);
    for(let i=0;i<n;i++){
     const cloth=!main?linen:i%2?indigo:linen;
     const run=(y,r,w,q,col)=>face(pt(i,y,r),pt(i+1,y,r),pt(i+1,w,q),pt(i,w,q),col);
     if(i>0&&i<n-1){
      run(.163,3.019,.488,2.995,main?rug:scarlet);
      run(.488,2.995,2.934,2.362,cloth);
      run(2.934,2.362,3.241,2.263,rug);
      run(.147,3.023,.189,3.023,gold);
      run(.458,3.008,.501,3.007,gold)
     }
     run(2.988,2.571,3.381,2.607,main?rug:scarlet);
     run(2.98,2.582,3.047,2.582,gold);
     run(3.379,2.607,4.014,1.884,cloth);
     run(4.014,1.884,5.267,.809,cloth);
     run(5.267,.809,6.725,.081,cloth);
     if(main){
      run(3.409,2.591,3.477,2.517,gold);
      const a=pt(i+.5,3.197,2.621);
      face(pt(i,3.016,2.641),pt(i+.5,3.326,2.632),pt(i+1,3.016,2.641),a,cream);
      if(i%2===1&&i>0&&i<n-1){
       const p=pt(i+.5,1.62,2.725);
       face(p,pt(i+.177,1.229,2.827),pt(i+.5,.8,2.934),pt(i+.821,1.229,2.827),gold)
      }
     }
     if(i%4===2){
      rod(pt(i,3.372,2.609),pt(i,.109,3.657),.024,hemp,5);
      cyl(...pt(i,.183,3.637),.053,.366,oak,6)
     }
    }
    for(const s of [-1,1]){
     cyl(s*.782,1.698,2.833,.078,3.396,oak,7);
     box(s*.761,1.664,2.81,.088,3.326,.161,gold);
     face([s*.788,0,2.874],[s*.416,.262,2.802],[s*.581,1.537,2.803],[0,3.066,2.855],scarlet);
     face([0,3.066,2.855],[s*.778,3.066,2.885],[s*.778,.064,2.89],null,rug)
    }
    box(0,3.091,2.816,1.837,.356,.232,rug);
    box(0,3.216,2.866,1.93,.085,.252,gold);
    box(0,.036,1.153,1.337,.072,4.194,rug);
    if(main){
     box(0,.061,4.155,1.923,.088,2.355,rug);
     for(const s of [-1,1])box(s*1.696,.053,3.364,1.433,.079,1.723,rug,s*.088)
    }
   },size)
  }
  round(-4.027,-2.49,.636,.369);
  round(4.044,-2.584,.678,-.393);
  round(0,.33,1,0,true);
  for(const s of [-1,1]){
   hurdles(3.893*s,3.613,2.256,1.387,s*.366);
   hurdles(5.059*s,2.523,1.468,1.381,s*1.272)
  }
 }
 function castle(){
  // Dört sekizgen burç, iki küçük kapı kulesi. Ön avlu açık kalır.
  box(0,.11,0,14.722,.221,9.62,ochre);
  function burc(x,z,H,r){
   at(x,0,z,PI/8,()=>{
    cyl(0,H*.479,0,r,H*.958,bone,8,r*.954);
    for(const y of [.226,.512,.715])cyl(0,H*y,0,r*(1.03-y*.043),.227,sand,8);
    cyl(0,H-.421,0,r*1.009,.152,baseStone,8);
    for(let j=0;j<8;j++)at(0,0,0,(j+.5)*PI/4,()=>{
     box(0,H-.189,.854*r,.741*r,.438,.152,stone);
     box(0,H-.12,.866*r,.754*r,.145,.216,bone);
     if(r>=1)f.slit(0,H*.834,r*.891,.089,.389,sand);
     else box(0,H*.819,r*.891,.096,.41,.065,black)
    })
   })
  }
  for(const x of [-7.327,7.327])for(const z of [-4.776,4.776])burc(x,z,5.193,1.439);
  for(const x of [-1.727,1.727])burc(x,4.93,4.486,.967);
  for(const s of [-1,1]){
   at(7.328*s,0,0,s*PI/2,()=>wall(0,0,9.609));
   wall(s*4.516,4.755,5.691)
  }
  wall(0,-4.753,14.6);
  function wall(x,z,L){
   box(x,1.799,z,L,3.598,.647,stone);
   f.bands(x,z,L,.647,.261,2.992,3,.205,sand);
   box(x,3.493,z,L,.193,.848,bone);
   box(x,3.047,z-.434,L,.138,.689,baseStone)
  }
  h.passage(0,4.868,1.748,.91,1.917,.839,bone,false);
  box(0,3.382,4.867,1.94,.982,.922,sand);
  box(0,3.872,4.867,2.016,.163,1.118,bone);
  f.arc(0,1.928,5.357,1.574,.732,.221,.166,sand,11,.065);
  box(0,3.33,5.36,1.345,.386,.123,bone);
  // Oda dizisi, avlu içindeki mescit ve su kuyusu.
  box(.596,1.245,-3.411,10.689,2.097,1.973,stone);
  box(.596,2.284,-3.411,10.935,.176,2.173,bone);
  for(let j=0;j<5;j++)p.door(.062+j*1.238,.222,-2.404,.707,1.301);
  at(2.414,.213,-1.743,0,()=>f.walk(6.631,5,1.951,.902,false));
  box(-4.073,1.489,-.314,3.284,2.559,3.852,bone);
  box(-4.073,2.823,-.314,3.471,.148,3.981,stone);
  m.dome(-4.073,2.891,-.314,1.358,1.129,.283);
  f.gate(-4.073,.219,1.626,1.032,2.287,{style:sand});
  at(-2.407,0,-.314,PI/2,()=>{
   for(let j=-1;j<=1;j++)h.archWindow(j*1.166,.672,0,.463,1.199,baseStone,true)
  });
  const x=1.911,z=.704;
  cyl(x,.263,z,.923,.159,baseStone,12);
  cyl(x,.537,z,.696,.518,sand,12);
  cyl(x,.863,z,.742,.169,bone,12);
  cyl(x,.962,z,.549,.039,black,12);
  beam([5.078,3.176,-2.055],[6.473,.291,.966],.167,baseStone,.996);
  for(let j=0;j<11;j++)box(6.486-.126*j,.331+.271*j,.942-.272*j,.984,.218,.37,stone,-.433)
 }
 function mosque(){
  const W=7.092;
  box(0,.113,0,W+.123,.226,9.441,bone);
  box(0,2.209,-2.53,W,4.199,4.288,plaster);
  box(0,.444,-2.53,W+.094,.584,4.39,stone);
  for(let j=-1;j<=1;j++)at(j*2.203,.348,-4.665,PI,()=>h.archWindow(0,.829,.048,.708,1.66,stone,true,true));
  for(const s of [-1,1]){
   box(s*3.325,.954,3.335,.387,1.633,2.676,stone);
   box(s*3.325,1.786,3.335,.487,.166,2.794,bone);
   box(s*3.325,2.25,.857,.397,4.388,2.595,plaster);
   box(s*1.996,.956,4.528,2.846,1.598,.364,stone);
   box(s*1.996,1.754,4.528,2.883,.139,.448,lightStone);
   at(s*3.561,0,-2.522,s*PI/2,()=>h.archWindow(0,1.63,0,.889,1.569,stone,true,true))
  }
  p.door(0,.231,4.572,1.211,1.686);
  box(0,1.971,4.574,1.803,.223,.563,timber);
  p.door(0,.277,-.332,1.369,2.435,true,true);
  for(const s of [-1,1])f.slit(s*1.868,1.914,-.382,.683,1.109,sand);
  for(let i=-1;i<=1;i++){
   const x=i*2.144;
   p.spandrel(x,2.214,1.947,1.948,1.083,.42,plaster);
   f.arc(x,2.214,1.954,1.821,1.051,.179,.512,sand,11,.02)
  }
  for(let j=0;j<4;j++){
   const x=(j-1.5)*2.144;
   p.column(x,.226,1.944,2.019,.169);
   box(x,2.179,1.956,.434,.209,.511,bone)
  }
  box(0,3.797,1.961,6.811,.728,.437,plaster);
  for(let i=-7;i<=7;i++)rod([i*.47,4.088,-4.951],[i*.47,4.088,2.522],.084,oak,7);
  box(0,4.244,-1.269,7.348,.219,7.13,ochre);
  h.both(0,-1.269,7.23,6.927,(L,s,side)=>{
   box(0,4.474,0,L,.365,.203,stone);
   box(0,4.646,0,L+.155,.087,.34,bone)
  });
  for(const x of [-1.956,0,1.956])box(x,.244,.986,1.83,.044,2.526,rug)
 }
 function well(){
  // Yığma bilezik, açık kuyu ağzı, ahşap makaradan sarkan ip.
  const x=-1.369,z=.868;
  for(let j=0;j<4;j++)for(let i=0;i<14;i++){
   const A=(i+j*.5)*PI/7;
   at(x,.166+j*.322,z,A,()=>{
    const a=PI/14-.008,u=sin(a),v=cos(a),r=j===3?1.074:1.035;
    const q=(s,h,w)=>[s*u*w,h,v*w];
    const b=.816,c=.151,col=k.pick([stone,sand,bone]);
    for(const s of [-1,1]){
     panel(q(-1,s*c,b),q(1,s*c,b),q(1,s*c,r),q(-1,s*c,r),col);
     panel(q(s,-c,b),q(s,c,b),q(s,c,r),q(s,-c,r),col)
    }
    for(const w of [b,r])panel(q(-1,-c,w),q(1,-c,w),q(1,c,w),q(-1,c,w),col)
   })
  }
  cyl(x,.115,z,.811,.072,0x283739,16);
  for(const s of [-1,1]){
   cyl(x+s*.78,2.159,z,.106,2.109,oak,8);
   for(const y of [2.94,3.008,3.074])ring(x+s*.78,y,z,.129,.044,hemp,9,4);
   rod([x+s*.78,2.543,z],[x+s*.488,3.046,z],.065,oak,7)
  }
  rod([x-1.034,3.033,z],[x+1.034,3.033,z],.092,timber,10);
  for(const d of [-1,1])rod([x+d*.117,3.032,z],[x+d*.108,2.663,z],.031,iron,6);
  rod([x-.128,2.666,z],[x+.128,2.666,z],.171,oak,12);
  ring(x,2.669,z,.172,.032,hemp,12,4,'yz');
  for(const s of [-1,1])cyl(x,1.928,z+.171*s,.019,1.507,hemp,6);
  cyl(x,1.342,z+.171,.185,.346,timber,10,.234);
  ring(x,1.519,z+.17,.238,.03,iron,10);
  ring(x,1.348,z+.17,.214,.028,iron,10);
  // Tulum askısı, bez gölgelik ve kırmalarla çevrili suluk.
  at(1.298,0,-1.189,-.069,()=>{
   for(const s of [-1,1])for(const t of [-1,1]){
    rod([s*1.319,.013,t*.704],[s*1.053,2.74,t*.491],.056,oak,8);
    ring(s*1.069,2.664,t*.488,.074,.028,hemp,8);
    rod([s*1.044,2.691,t*.516],[s*1.311,.393,-t*.637],.045,timber,7)
   }
   for(const s of [-1,1])rod([-1.321,2.644,s*.49],[1.319,2.644,s*.49],.077,oak,7);
   for(let j=0;j<12;j++){
    const c=j%2?scarlet:linen;
    const q=(i,t)=>[(i/12-.5)*2.544,2.744-.137*sin(i*PI/12)-(t===2?.176:t===0?.093:0),[.681,0,-.723][t]];
    for(let s=0;s<2;s++)face(q(j,s),q(j+1,s),q(j+1,s+1),q(j,s+1),c)
   }
   rod([-1.247,2.045,0],[1.247,2.045,0],.069,timber,9);
   for(let i=-1;i<=1;i++){
    const u=i*.635;
    ring(u,2.043,0,.117,.028,hemp,9,4,'yz');
    const color=[0x84502f,0x995732,0x713c21][i+1];
    cyl(u,1.628,0,.291,.664,color,10,.092);
    sphere(u,1.29,0,.288,.349,.243,color,10,5);
    ring(u,1.863,0,.125,.031,hemp,9);
    for(const s of [-1,1])rod([u+s*.184,1.147,.043],[u+s*.256,.932,.146],.059,color,7,.036)
   }
   jug(.646,0,.398,.974,sand);
   jug(-.092,0,.464,.885)
  });
  box(.862,.125,1.394,2.454,.25,.794,stone);
  box(.862,.261,1.394,2.216,.014,.65,0x506963);
  for(const s of [-1,1]){
   box(.862,.274,1.394+s*.394,2.467,.544,.126,bone);
   box(.862+s*1.149,.264,1.394,.17,.528,.743,sand)
  }
 }
 return [tell,guns,tent,castle,mosque,well]
}
