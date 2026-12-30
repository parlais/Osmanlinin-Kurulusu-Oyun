// Y07. Amasya 1555. Nehir kıyısındaki anıtlar için +Z ön cephedir.
import {stone,baseStone,lightStone,tile,brick,slate,brass,black} from '../geometri.mjs';
import {architecture,sides,row,warm,grey,pi,tau,sin,cos} from './ortak.mjs';
import {seljuk} from './selcuklu.mjs';
import {harsena} from './harsena.mjs';

export function Y07(k,p){
 const {at,box,cyl,face,beam}=k;
 const {block,polygon,around,opening,archFace,diamond,gallery,steps,cap}=architecture(k,p);
 const {gate,court,star,crown}=seljuk(k,p);
 const {fort,rock}=harsena(k,p);
 // Merkezde daha yüksek bir sahın. Yan tonozlar Gökmedrese ile Burmalı'da ayrışır.
 function vault(x,y,z,w,d,h,mat){
  const q=(i,s)=>[x-.5*w*cos(pi*i/12),y+h*sin(pi*i/12),z+s*d*.5];
  for(let i=0;i<12;i++){
   face(q(i,1),q(i+1,1),q(i+1,-1),q(i,-1),mat);
   for(const s of sides)face([x,y-.083,z+s*d*.5],q(i,s),q(i+1,s),null,stone);
  }
 }
 function tomb(x,z,tiled){
  const r=tiled?1.963:1.787,base=tiled?3.486:3.292,mat=tiled?0x1e6777:stone;
  if(tiled){
   block(x,z,3.866,3.912,base,stone);
   for(let i=0;i<3;i++)at(x+1.943*sin(i*pi/2),0,z+1.964*cos(i*pi/2),i*pi/2,()=>{
    opening(0,.867,0,.608,1.426,{pointed:true,grill:true,frame:stone});
   });
  }else{
   polygon(x,0,z,r+.092,.344,8,baseStone);
   polygon(x,.294,z,r,base-.257,8,stone);
   around(x,0,z,r,8,(i,w)=>{
    if(i>1&&i<5)return;
    opening(0,.836,0,.498,1.412,{pointed:true,grill:true,frame:stone});
    p.arch(0,1.991,.096,w-.301,.802,.089,.124,baseStone,false,true,8);
   });
  }
  polygon(x,base,z,r+.167,.151,8,lightStone);
  polygon(x,base+.133,z,r-.124,2.016,8,mat);
  around(x,base+.148,z,r-.124,8,(i,w)=>{
   if(tiled){
    for(const s of sides){
     box(s*w*.459,.966,.017,.069,1.853,.055,0xd08a47);
     box(s*w*.387,.944,.017,.062,1.74,.044,0x273c6c);
    }
    const a=w*.746;
    diamond(0,.961,.024,a,1.836,0xeea858);
    diamond(0,.961,.028,a*.848,1.58,0x283f76);
    diamond(0,.961,.032,a*.681,1.404,0x1696a3);
    star(0,1.157,.053,.359,0xe3bb66,0x233c6c);
    if(i%2===0)archFace(0,.104,.062,.342,.689,brick);
   }else opening(0,.365,.043,.44,1.117,{pointed:true,grill:true,th:.081,frame:baseStone});
  });
  const y=base+2.138;
  polygon(x,y,z,r,.133,8,baseStone);
  const h=tiled?2.732:1.882,n=tiled?16:8;
  const point=(i,t,offset=0)=>{
   const a=tau*(i+.5)/n,rad=(r+.038+(tiled&&i%2?.153:0)+offset)*(1-t);
   return [x+rad*sin(a),y+.112+t*h,z+rad*cos(a)];
  };
  for(let i=0;i<n;i++){
   const col=tiled?tile:lightStone;
   const a=point(i,0),b=point(i+1,0),high=point(i,1);
   face(a,b,high,null,col,[[0,0],[.46,0],[.242,1]],i%2?.836:1);
   beam(point(i,0,.027),high,.05,tiled?0xb16b3b:0x9f8870);
  }
  if(tiled)crown(x,y+.086+h,z);
 }
 function gok(){
  const x=-1.944,z=-.983,w=8.751,d=10.684,front=z+d/2,low=5.437;
  block(x,z,w,d,low,stone);
  block(x,z,4.154,d+.017,1.327,stone,[],low-.027);
  box(x,low+1.343,z,4.331,.131,d+.246,slate);
  row(5,d-.263,u=>cap(x,low+1.495,z+u,.986,.621,slate,{n:16,m:3,knob:brass}));
  for(const s of sides){
   const q=x+s*(w*.5-.137);
   cyl(q,2.728,front,.446,5.456,stone,12);
   for(const y of [.159,.753,1.925,3.589,5.164,5.419])cyl(q,y,front,.502,.141,baseStone,12);
   cap(q,5.561,front,.481,.413,lightStone,{n:12,m:3});
   const xx=x+s*3.146;
   opening(xx,1.461,front+.041,.736,2.221,{pointed:true,ironwork:true,th:.094});
   p.arch(xx,3.158,front+.158,1.335,1.2,.15,.196,stone,false,true,12);
   for(const v of sides)box(xx+v*.733,2.096,front+.154,.151,2.153,.189,stone);
   box(xx,1.043,front+.147,1.761,.161,.261,lightStone);
   row(5,d-.241,(dz,i)=>{
    if(s>0&&i>3)return;
    cap(xx,low+.103,z+dz,.977,.426,slate,{n:12,m:3});
   });
   at(q+s*.137,0,z,s*pi/2,()=>row(5,d-.472,(a,j)=>{
    if(s>0&&j<2)return;
    opening(a,1.421,.03,.686,1.682,{pointed:true,grill:true,frame:baseStone});
    archFace(a,3.791,.042,.361,.884,baseStone);
   }));
  }
  at(x,0,z-d/2,pi,()=>row(5,w-.406,(u,i)=>{
   archFace(u,1.594,.047,.547,1.663,baseStone);
   if(i>0&&i<4)archFace(u,5.667,.069,.348,.673,baseStone);
  }));
  gate(x,1.087,front,1.158);
  box(x,.568,front+.666,4.468,1.136,1.412,stone);
  steps(x,front+2.118,3.582,0,1.148,7,1.741);
  tomb(4.409,front-1.993,true);
 }
 function burmali(){
  const w=9.936,z=-.979,d=10.974,h=4.033,f=z+d/2;
  block(0,z,w,d,h,stone);
  block(0,z,3.978,d+.037,1.436,stone,[],h-.027);
  row(3,d-.313,a=>cap(0,h+1.545,z+a,1.698,1.277,tile,{n:20,m:5,trim:true,seam:0x994125,gold:true}));
  for(const s of sides){
   const x=s*3.509;
   row(5,d,dz=>vault(x,h+.037,z+dz,2.656,d/5,.416,grey));
   at(s*w/2,0,z,s*pi/2,()=>row(5,d-.428,(u,i)=>{
    opening(u,1.258,.04,.622,1.478,{pointed:true,grill:true,frame:brick});
   }));
   at(s*1.989,h,z,s*pi/2,()=>row(7,d,u=>archFace(u,.269,.056,.415,.832,baseStone)));
  }
  at(0,0,z-d/2,pi,()=>row(3,w-.427,(u,i)=>{
   opening(u,1.373,.046,.781,1.602,{pointed:true,grill:true,frame:baseStone});
   if(i===1)archFace(0,3.935,.065,.462,.879,brick);
  }));
  steps(0,f+1.416,3.392,0,.414,3,.751);
  box(0,.176,f+.54,3.893,.352,1.081,stone);
  gate(0,.322,f,.944,'carved');
  opening(3.478,1.272,f+.062,.744,1.743,{pointed:true,ironwork:true,frame:brick});
  tomb(-3.793,f+.049,false);
 }
 // Soldaki minare düşey, sağdaki zikzaklıdır. İkisinde de tek şerefe bulunur.
 function bayezidMinaret(x,z,zig){
  const n=16,r=.466;
  polygon(x,0,z,.876,3.031,8,stone);
  for(const y of [.189,2.884])polygon(x,y,z,.942,.163,8,lightStone);
  polygon(x,3.014,z,.831,.594,8,lightStone,.501);
  polygon(x,3.593,z,r,6.822,n,lightStone);
  const stripe=(i,j,t,e)=>{
   const a=tau*(i+.5)/n;
   return [x+(r+.014)*sin(a),3.624+(j+t+(i%2)*.516)*e,z+(r+.014)*cos(a)];
  };
  for(let i=0;i<n;i++){
   if(zig){
    for(let j=0;j<10;j++)face(stripe(i,j,0,.636),stripe(i+1,j,0,.636),
     stripe(i+1,j,.364,.636),stripe(i,j,.364,.636),0xac5030);
   }else if(i%2===0){
    const q=(i,y)=>[x+(r+.014)*sin(tau*(i+.5)/n),y,z+(r+.014)*cos(tau*(i+.5)/n)];
    face(q(i,3.634),q(i+1,3.634),q(i+1,10.339),q(i,10.339),0xae4f33);
   }
  }
  const y=8.249;
  polygon(x,y,z,.511,.356,n,baseStone,.722);
  polygon(x,y+.351,z,.748,.197,n,stone,.894);
  polygon(x,y+.542,z,.928,.111,n,warm);
  polygon(x,y+.647,z,.857,.42,n,lightStone);
  polygon(x,y+1.061,z,.928,.111,n,warm);
  around(x,y+.868,z,.857,n,(i,w)=>{
   diamond(0,0,.011,w*.664,.359,0xa18365);
   diamond(0,0,.017,w*.322,.191,0xe5c797);
  });
  cyl(x,10.414,z,.558,.133,baseStone,n);
  cyl(x,11.565,z,.517,2.181,slate,n,0);
  crown(x,12.606,z);
 }
 function bayezid(){
  const w=12.177,d=9.766,z=-2.536,f=z+d/2;
  const lightDome=(x,y,z,r,h)=>{
   cap(x,y,z,r,h,slate,{n:12,m:3});
   cyl(x,y+h+.041,z,.052,.211,brass,6,.004);
  };
  block(0,z,w,d,3.876,stone);
  for(const [index,length,r,h] of [[0,5.199,2.467,6.794],[1,4.565,2.123,5.615]]){
   const t=index?f-length*.5:f-d+length*.5;
   block(0,t,5.478,length,h-4.867,stone,[],3.867);
   polygon(0,h-1.038,t,r+.016,1.092,16,warm);
   around(0,h-1.038,t,r+.016,16,(i,width)=>archFace(0,.202,.033,width*.452,.676,baseStone));
   polygon(0,h,t,r+.125,.159,16,baseStone);
   cap(0,h+.189,t,r+.093,r*.723,slate,{n:24,m:5,gold:true});
  }
  for(const s of sides){
   row(3,d-.315,u=>lightDome(s*4.376,4.019,z+u,1.448,.973));
   at(s*w*.5,0,z,s*pi/2,()=>row(5,d-.27,x=>{
    archFace(x,.762,.046,.645,1.182,baseStone);
    archFace(x,2.397,.046,.379,.853,brick);
   }));
   bayezidMinaret(s*6.313,f-.427,s>0);
  }
  at(0,0,z-d/2,pi,()=>row(7,w-.363,x=>{
   archFace(x,.899,.053,.631,1.288,baseStone);
   archFace(x,2.398,.053,.454,.896,baseStone);
  }));
  row(5,w-.881,(x,i)=>{
   if(i===2)opening(0,.239,f+.072,1.476,2.417,{pointed:true,door:true});
   else opening(x,.738,f+.054,.73,1.367,{grill:true,frame:baseStone});
  });
  gallery(0,.21,f+1.272,w-.791,2.856,5,'banded');
  box(0,3.156,f+.787,w-.296,.217,1.673,slate);
  row(5,w-.429,x=>lightDome(x,3.313,f+.743,.773,.413));
  box(0,.118,4.713,18.964,.236,4.966,stone);
  for(const s of sides){
   const x=s*8.39;
   block(x,2.702,2.136,8.928,2.408,stone);
   box(x-s*.369,2.475,2.702,3.136,.152,9.088,tile);
   at(x-s*1.738,.223,2.702,-s*pi/2,()=>gallery(0,0,0,8.432,2.074,4,'light'));
   at(x+s*1.068,0,2.702,s*pi/2,()=>row(4,8.725,u=>archFace(u,.683,.043,.531,1.107,baseStone)));
   row(4,8.716,u=>lightDome(x-s*.413,2.611,2.702+u,1.004,.614));
   archFace(x,.728,7.213,.657,1.243,brick);
  }
  polygon(0,.239,5.613,1.139,.419,8,lightStone);
  polygon(0,.641,5.613,1.189,.131,8,warm);
  polygon(0,.772,5.613,1.031,.021,8,0x4f7c84);
  cyl(0,.914,5.613,.088,.292,lightStone,8);
  cyl(0,1.084,5.613,.243,.069,warm,8);
  steps(0,7.359,2.472,0,.237,2,.327);
 }
 return {'amasya-fort':fort,'amasya-rock':rock,'amasya-gok':gok,
         'amasya-bimar':()=>court(false),'amasya-bayezid':bayezid,'amasya-burmali':burmali};
}
