import {stone,lightStone,baseStone,plaster,tile,oak,boards,timber,brick,cream,iron,black,brass} from '../geometri.mjs';
const {sin,cos,PI,ceil,hypot}=Math;
export function europeanParts(k,p,h){
 const {at,box,face,beam,rod,cyl,ring,sphere,pick}=k;
 const {roof,arch,spandrel}=p,{archWindow,both}=h;
 const sand={...stone,tint:0xf3e9dc,base:0xc6ad8d};
 const coral={...brick,tint:0xded5b8};
 const ash=0x88765c,gold=0xeeae48;
 function crosses(x,y,z,s=1){
  rod([x,y,z],[x,y+.89*s,z],.046*s,brass,6);
  rod([x-.221*s,y+.578*s,z],[x+.221*s,y+.578*s,z],.043*s,brass,6);
  sphere(x,y+.159*s,z,.096*s,.097*s,.096*s,gold,7,4)
 }
 function band(x,z,w,d,y,a=baseStone,t=.111){
  box(x,y,z,w+.098,t,d+.098,a)
 }
 function fascia(x,z,w,d,y){
  box(x,y-.093,z,w+.135,.136,d+.135,sand);
  box(x,y+.041,z,w+.212,.125,d+.212,lightStone)
 }
 function lancet(x,y,z,w,h,ornate=false,rim=lightStone){
  // İki sivri pencere arasında oymalı orta kayıt.
  const rise=w*.61,base=h-rise,t=.081*w;
  const step=(q,s)=>[x-w*.5*q,y+base+rise*Math.sqrt(1-q*q)*(1-.31*Math.abs(q)),z+s];
  face([x-w/2,y,z+.016],[x+w/2,y,z+.016],[x+w/2,y+base,z+.016],[x-w/2,y+base,z+.016],0x392e2a);
  for(let i=0;i<8;i++){
   const a=cos(PI*i/8),b=cos(PI*(i+1)/8);
   face(step(a,.016),step(b,.016),[x,y+base-.016,z+.016],null,0x392e2a);
   face(step(a,.028),step(b,.028),[x-w*.59*b,step(b,.04)[1]+t,z+.028],[x-w*.59*a,step(a,.04)[1]+t,z+.028],rim)
  }
  for(const s of [-1,1])box(x+s*(w+t)/2,y+base/2,z+.028,t,base+t,.069,rim);
  box(x,y,z+.043,w+t*3,.09,.136,sand);
  if(!ornate)return;
  box(x,y+base*.516,z+.047,t*.62,base*1.032,.052,lightStone);
  box(x,y+base*.527,z+.026,w,.038,.032,ash);
  for(const s of [-1,1])beam([x+s*w*.245,y+base+.133*w,z+.065],[x+s*.028*w,y+base-.064*w,z+.065],.039,lightStone);
  ring(x,y+base+rise*.46,z+.045,.098*w,.024*w,stone,9,4,'xy')
 }
 function gate(x,z,width,depth,spring,rise,span,height,pointed=false,mat=stone){
  const cap=spring+rise+.161;
  spandrel(x,spring,z,width,rise,depth,mat,pointed);
  box(x,(height+cap)/2,z,span,height-cap,depth,mat);
  for(const s of [-1,1]){
   const a=(span-width)/2;
   box(x+s*(width+a)/2,cap/2,z,a,cap,depth,mat);
   box(x+s*(width+a+.109)/2,.26,z,a+.112,.525,depth+.17,baseStone);
   at(x,0,z+s*(depth*.5+.038),s>0?0:PI,()=>{
    for(const edge of [-1,1]){
     box(edge*(width/2+.107),spring/2,0,.214,spring,.153,lightStone);
     box(edge*(width/2+.107),spring,0,.312,.173,.237,sand);
    }
    arch(0,spring,0,width,rise,.201,.136,pointed?lightStone:brick,false,pointed,10);
    if(pointed)arch(0,spring,0,width+.431,rise+.19,.125,.097,baseStone,false,true,10)
   });
  }
 }
 function drawbridge(x,z,w,d,y,chains=true){
  const n=ceil(d/.283),s=d/n;
  for(let i=0;i<n;i++)box(x,y,z+(i+.5)*s,w,.122,s-.012,pick([boards,boards,oak]));
  for(const dir of [-1,1]){
   const v=x+dir*(w/2-.121);
   box(v,y-.123,z+d/2,.182,.226,d+.09,timber);
   box(v,y+.098,z+d/2,.146,.122,d+.04,oak);
   if(chains){
    rod([v,y+.09,z+d-.28],[v,y+3.56,z-.25],.056,iron,7);
    for(let i=0;i<16;i++){
     const f=(i+.5)/16;
     box(v,y+.09+3.47*f,z+d-.28-f*(d-.03),.13,.117,.116,0x2d2a25)
    }
    ring(v,y+3.4,z+.043,.148,.052,iron,9,4,'xy')
   }else{
    const m=ceil(d/.94);
    for(let i=0;i<=m;i++)box(v,y+.461,z+d*i/m,.124,.967,.142,timber);
    for(const a of [.486,.912])box(v,y+a,z+d/2,.119,.099,d+.177,boards);
   }
  }
 }
 function squareTower(x,z,w,d,height,rise=2,slits=true){
  box(x,height/2,z,w,height,d,stone);
  box(x,.178,z,w+.201,.36,d+.201,baseStone);
  fascia(x,z,w,d,height-.918);
  box(x,height-.458,z,w+.25,.91,d+.25,sand);
  band(x,z,w+.24,d+.24,height-.071,oak);
  both(x,z,w,d,(span,sgn,side)=>{
   const n=Math.max(2,Math.round(span/.735));
   for(let i=0;i<n;i++){
    const u=span*((i+.5)/n-.5);
    box(u,height-1.091,.045,.128,.365,.159,baseStone);
    box(u,height-.491,.141,.107,.374,.035,black)
   }
   if(slits&&height>4){
    archWindow(0,height*.42,0,.242,.784,sand);
    if(height>7.5)for(const i of [-1,1])archWindow(i*span*.182,height*.682,0,.275,.739,lightStone)
   }
  });
  roof(x,height+.026,z,w+.59,d+.59,rise,0)
 }
 function taper(x,z,w,d,y,depth=.37,front=0){
  at(x,0,z,front,()=>{
   box(0,y*.47,0,w,y*.94,d,stone);
   box(0,.154,.048,w+.103,.308,d+.155,baseStone);
   box(0,.277*y,.048,w+.063,.105,d+.116,sand);
   beam([0,depth,d/2+.165],[0,y-.054,d/2-.173],w*.958,baseStone,.251);
   box(0,y-.133,0,w+.068,.179,d+.095,lightStone)
  })
 }
 return {sand,coral,ash,gold,crosses,band,fascia,lancet,gate,drawbridge,squareTower,taper}
}
