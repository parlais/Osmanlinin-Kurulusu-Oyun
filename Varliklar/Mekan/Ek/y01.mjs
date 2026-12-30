// Bursa. İki girişin açıklıkları +Z'den -Z'ye kesintisizdir.
import {stone,baseStone,lightStone,oak,boards,timber,brick,slate,teal,scarlet,linen} from '../geometri.mjs';
import {architecture,grey,warm,sides,pi,row} from './ortak.mjs';

export function Y01(k,p){
 const {at,box,cyl,rod,panel}=k;
 const {archFace,block,polygon,around,sidesOf,diamond,opening,gallery,steps,crenels,wall,portal,turret,cap,drum,minaret}=architecture(k,p);
 function hisar(){
  portal(0,-.32,8.92,2.86,6.59,4.16,3.027,2.03,{th:.484,leaves:true,red:false});
  crenels(0,6.59,-1.56,8.93,.53,.38,stone,false);
  for(const s of sides){
   at(s*4.263,6.59,-.314,s*pi/2,()=>crenels(0,0,0,2.31,.53,.38,stone,false));
   at(0,0,s*1.43-.32,s<0?pi:0,()=>{
    box(0,6.011,.014,8.918,.843,.072,brick);
    box(0,6.478,.042,8.934,.134,.142,baseStone);
    row(5,7.79,(x,i)=>{if(i!==2)opening(x,5.701,.049,.169,.58,{rim:false})});
    for(const q of sides)box(q*2.297,2.978,.114,.76,.209,.317,lightStone);
   });
  }
  // Lento taşlarının hizasındaki devşirme kaplama blokları.
  for(let i=0;i<5;i++)for(const s of sides){
   const start=2.76+((i+s+1)%2)*.481;
   box(s*start,.396+i*.531,1.136,.889,.477,.106,i%2?warm:lightStone);
  }
  turret(4.412,.197,1.418,5.079,{bands:[2.333,3.481,4.467],windows:[1.124,3.606],red:false});
  wall([-5.816,.93],[-4.274,.93],2.811,.775,stone,{red:false});
  wall([-5.501,.93],[-5.501,-1.21],2.811,.662,stone,{red:false});
  steps(-4.88,-1.058,.663,0,2.769,10,2.297,baseStone);
 }
 function zindan(){
  // Öndeki kapı, iç avlu ve gerideki dar ikinci çıkış.
  portal(0,2.659,5.039,2.101,4.016,2.296,1.672,1.053,{mat:grey,arch:stone,red:false});
  portal(0,-2.985,5.256,1.183,3.971,2.642,1.883,1.072,{mat:grey,arch:brick,stripe:true,red:false});
  for(const sign of sides){
   const z=sign===1?3.784:-3.617;
   at(0,0,z,sign>0?0:pi,()=>{
    box(0,3.491,0,5.216,1.09,.376,grey);
    box(0,3.916,0,5.268,.126,.408,brick);
    row(5,4.98,x=>{
     box(x,2.879,-.03,.183,.281,.331,baseStone);
     if(Math.abs(x)>.4)opening(x,3.055,.175,.405,.646,{grill:true,frame:brick,th:.061});
    });
   });
  }
  wall([-6.708,2.975],[-2.437,2.975],2.871,.619,grey,{bands:[2.463],red:false});
  wall([-6.489,3.25],[-6.489,-3.58],3.198,.705,grey,{bands:[2.472],red:false});
  wall([-6.773,-3.283],[-2.554,-3.283],4.016,.723,grey,{bands:[3.664],red:false});
  wall([2.529,-3.282],[6.034,-3.282],4.021,.721,grey,{bands:[3.728],red:false});
  wall([2.359,3.366],[4.608,.961],2.66,.887,grey,{bands:[2.272],red:false});
  wall([2.531,-3.184],[3.438,-1.251],3.42,.573,grey,{bands:[2.569],red:false});
  // Üç kapalı koğuşun kapıları yalnızca avluya bakar.
  at(-5.195,0,-1.03,pi/2,()=>{
   block(0,0,3.582,1.841,2.67,grey,[[2.361,.146]]);
   row(3,3.43,x=>opening(x,.109,.931,.633,1.925,{ironwork:true,frame:brick}));
  });
  steps(-3.201,-.457,1.089,0,3.921,14,4.712,baseStone);
  box(-3.199,3.928,-2.995,1.123,.099,1.141,stone);
  at(4.558,0,-.341,-.142,()=>{
   polygon(0,0,0,2.506,.848,5,baseStone,2.307);
   polygon(0,.821,0,2.312,5.692,5,grey);
   for(const h of [1.61,3.272,4.29,6.045])polygon(0,h,0,2.34,.124,5,brick);
   around(0,0,0,2.312,5,(_,w)=>{
    opening(0,4.575,0,.652,1.021,{frame:brick,grill:true});
    opening(0,2.237,0,.169,.685,{rim:false});
    crenels(0,6.501,-.133,w,.521,.389,grey,false);
   });
  });
 }
 // İki katlı revaklar. Her cephede ayrı girişler ve ipek sergileri.
 function koza(){
  box(0,.064,0,16.47,.128,15.411,lightStone);
  function range(length,front){
   const half=(length-3.034)/2;
   const intervals=front?[[-(half+3.034)/2,half],[(half+3.034)/2,half]]:[[0,length]];
   for(const [cx,w] of intervals){
    block(cx,0,w,1.818,4.534,stone,[[.62,.147],[1.936,.173],[2.294,.117],[3.94,.143]]);
    for(const base of [0,2.19]){
     row(Math.round(w/2.58),w-.239,a=>{
      const x=cx+a;
      archFace(x,base+.699,.949,.567,1.051,brick);
      panel([x+.365,base+.274,-.94],[x-.365,base+.274,-.94],[x-.365,base+1.761,-.94],[x+.365,base+1.761,-.94],oak);
     });
    }
   }
   if(front){
    portal(0,0,3.035,2.101,4.528,1.964,1.728,1.066,{mat:warm,pointed:true,crown:false});
    for(const sign of sides){
     box(sign*1.437,2.273,1.147,.252,4.547,.337,lightStone);
     diamond(sign*1.094,3.535,1.063,.398,.398,teal);
    }
    box(0,4.388,1.174,3.29,.212,.436,lightStone);
    box(0,3.767,1.069,1.362,.516,.097,baseStone);
   }
   p.roof(0,4.555,-.496,length+.147,3.202,.773,.414);
  }
  at(0,0,6.797,0,()=>range(16.264,true));
  at(0,0,-6.797,pi,()=>range(16.264,false));
  for(const s of sides)at(7.198*s,0,0,s*pi/2,()=>range(11.786,false));
  sidesOf(0,0,0,10.316,9.6,(side,length)=>{
   const count=4;
   for(const base of [.119,2.286])gallery(0,base,0,length,2.122,count,'light');
   box(0,2.261,.746,length+1.248,.122,1.72,baseStone);
   box(0,4.442,.746,length+1.269,.107,1.722,timber);
   row(count,length,(x,i)=>{
    const w=length/count;
    box(x,3.026,-.131,w,.081,.098,oak);
    row(6,w-.213,t=>panel([x+t-.027,2.327,-.132],[x+t+.027,2.327,-.132],[x+t+.027,3.021,-.132],[x+t-.027,3.021,-.132],oak));
    if((i+side)%3!==0)return;
    const mat=[teal,scarlet,linen,0xca8c32][side];
    box(x,2.414,-.214,1.015,1.258,.037,mat);
    for(const dy of [-.508,.472])box(x,2.389+dy,-.234,1.029,.07,.023,0xefbc65);
   });
  });
  // Mescit, sekiz kemerli ayak üzerinde şadırvanın üstünde yükselir.
  at(0,.126,0,0,()=>{
  polygon(0,.0,0,1.785,.114,8,stone);
  polygon(0,.119,0,1.119,.476,8,lightStone);
  polygon(0,.598,0,1.011,.014,8,0x42898b);
  cyl(0,1.226,0,.113,1.254,baseStone,8);
  const span=3.107*Math.sin(pi/8);
  around(0,.092,0,1.553,8,(i,w)=>{
   cyl(-span/2,.622,0,.112,1.244,lightStone,7);
   p.arch(0,1.161,0,w-.139,.436,.146,.232,lightStone,false,false,6);
  });
  polygon(0,1.749,0,1.741,.133,8,baseStone);
  polygon(0,1.871,0,1.6,1.637,8,lightStone);
  around(0,1.894,0,1.6,8,i=>{
   if(i===6)box(0,.621,.032,.589,1.242,.067,oak);
   else if(i!==2)opening(0,.351,0,.431,.875,{pointed:true,th:.054,frame:baseStone});
  });
  cap(0,3.515,0,1.616,.992,slate,{n:20,m:5,gold:true});
  at(-2.87,0,0,-pi/2,()=>steps(0,0,.827,0,1.865,10,2.892));
  },1.148);
 }
 function mosque(striped){
  const width=striped?10.63:11.895,depth=striped?8.744:9.073;
  const x=width/2,facade=depth/2-.77;
  const mat=striped?warm:grey;
  const bands=striped?[[.597],[1.392],[2.277],[3.091],[3.852],[4.696],[5.36]]:[];
  const rear=striped?5.675:6.487;
  const front=striped?5.675:5.122;
  const z=facade-depth*.5;
  const span=striped?4.501:4.968;
  for(const [offset,length,h,r] of [[-depth/4,depth/2,rear,2.08],[depth/4,depth/2,front,2.057]]){
   const loc=z+offset;
   block(0,loc,span,length,h,mat,bands);
   drum(0,h,loc,r+.033,striped?.792:.922,mat,12,{every:2,band:striped,frame:striped?brick:baseStone});
   const level=h+(striped?.792:.922);
   cap(0,level,loc,r+.062,striped?1.459:1.481,slate,{gold:striped||offset>0,n:24,m:6});
   if(!striped&&offset<0){
    drum(0,level+1.314,loc,.611,.867,lightStone,8,{frame:grey});
    cap(0,level+2.166,loc,.646,.349,slate,{n:12,gold:true});
   }
  }
  for(const s of sides){
   const w=(width-span)/2,cx=s*(span+w)*.5;
   block(cx,z,w,depth-.021,4.169,mat,bands.slice(0,5));
   for(const dz of [-1.956,1.953]){
    cap(cx,4.261,z+dz,w*.472,1.091,slate,{gold:true});
   }
   at(s*x,0,z,s*pi/2,()=>row(4,depth-.637,(dx,i)=>{
    opening(dx,.786,0,.707,1.551,{pointed:true,grill:true,frame:striped?brick:baseStone});
    if(i===1||i===2)archFace(dx,2.644,.029,.436,.935,striped?brick:baseStone);
   }));
   if(!striped||s>0)minaret(s*(x-.314),facade-.638,4.107,striped?5.864:6.554,striped?'brick':'stone',.832);
  }
  for(const s of sides)at(0,0,z+s*depth/2,s>0?0:pi,()=>{
   row(5,width-.842,(x,i)=>{
    if(i===2&&s===1)opening(0,.352,0,1.409,2.177,{door:true,pointed:true,frame:lightStone,th:.159});
    else opening(x,.813,.003,.648,1.36,{grill:true,frame:striped?brick:baseStone,pointed:true});
   });
   row(3,3.672,x=>{
    opening(x,4.032,0,.613,.91,{pointed:true,grill:true,frame:striped?brick:baseStone});
    if(striped)diamond(x,5.212,.031,.4,.377,teal);
   });
  });
  const w=width-.595,porch=facade+1.827;
  box(0,.178,facade+.985,width,.356,2.023,lightStone);
  gallery(0,.353,porch,w,2.976,5,striped?'banded':'bursa');
  box(0,3.412,facade+.987,width+.059,.199,2.184,mat);
  box(0,3.538,facade+.987,width+.149,.088,2.212,slate);
  row(5,w,dx=>cap(dx,3.652,facade+.992,.917,.588,slate,{n:14,m:4,gold:true}));
  steps(0,porch+.603,2.613,0,.356,3,.729);
 }
 function bedesten(){
  block(0,0,16.287,4.826,4.151,stone,[[3.722,.082,lightStone]]);
  box(0,4.181,0,16.519,.134,5.08,slate);
  for(const s of sides)row(7,16.106,dx=>{
   box(dx,4.308,s*1.18,2.255,.136,2.305,baseStone);
   cap(dx,4.428,s*1.18,1.095,.718,slate,{n:16,m:4,gold:true});
  });
  sidesOf(0,0,0,16.287,4.826,(edge,w)=>{
   opening(0,.089,0,1.691,2.818,{ironwork:true,pointed:true,frame:lightStone,th:.222});
   p.arch(0,1.858,.098,2.201,1.225,.13,.192,baseStone,false,true,10);
   row(w>10?7:3,w-.436,(dx,i)=>{
    if(Math.abs(dx)>.211)opening(dx,2.741,0,.395,.855,{pointed:true,frame:baseStone,th:.062});
   });
   if(w<10)return;
   for(const s of sides)for(const j of [0,1]){
    const dx=s*(3.363+j*2.341),mat=[0xc18c37,scarlet][(j+(s>0?1:0)+edge)%2];
    at(dx,0,.653,0,()=>{
     p.awning(0,1.578,0,2.057,1.271,mat);
     box(0,.377,0,1.899,.752,.795,boards);
     for(const q of sides)box(q*.812,.819,-.412,.072,1.621,.074,timber);
     row(6,1.692,(x,n)=>rod([x,.812,.226],[x,1.457,-.335],.112,[teal,scarlet,linen,oak,0xc39759,0x613923][n],6));
    });
   }
  });
 }
 return {
  'bursa-hisar':hisar,'bursa-zindan':zindan,'bursa-kozahan':koza,
  'bursa-muradiye':()=>mosque(true),'bursa-yildirim':()=>mosque(false),'bursa-bedesten':bedesten
 };
}
