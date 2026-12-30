// Söğüt’te birbirini izleyen iki mezar biçimi, çarşı camisi ve üç anıt.
import {stone,baseStone,lightStone,oak,boards,timber,brick,slate,plaster,iron} from '../geometri.mjs';
import {architecture,grey,warm,silver,sides,row,pi,tau,sin,cos} from './ortak.mjs';

export function Y03(k,p){
 const {at,box,cyl,sphere,beam,rod,ring,face,rnd,pick}=k;
 const {block,polygon,around,sidesOf,opening,archFace,steps,crenels,wall,portal,turret,cap,minaret}=architecture(k,p);
 function tomb(){
  polygon(0,0,0,2.895,.223,6,baseStone);
  polygon(0,.221,0,2.641,3.214,6,stone);
  for(const h of [.721,1.416,2.392,3.025]){
   polygon(0,h,0,2.665,.143,6,brick);
   polygon(0,h+.166,0,2.664,.062,6,brick);
  }
  polygon(0,3.322,0,2.691,.134,6,baseStone);
  polygon(0,3.444,0,2.77,.156,6,lightStone);
  around(0,0,0,2.641,6,i=>{
   if(!i){
    opening(0,.245,.014,1.237,2.124,{door:true,frame:lightStone,th:.163});
    p.arch(0,1.763,.024,1.591,.776,.133,.224,brick,false,false,10);
    steps(0,.352,1.569,0,.238,2,.526);
   }else{
    opening(0,.909,.026,.736,1.459,{frame:brick,grill:true,th:.103,legs:lightStone});
   }
  });
  cap(0,3.659,0,2.37,1.622,slate,{n:24,m:6,knob:baseStone});
 }
 // Hafifçe aşınmış köşe ve eğimli taş yüzleri, kesintisiz tek gövde.
 function marker(x,z,w,h,d,mat){
  const profile=[[-.48,0],[-.488,.62],[-.452,.765],[-.388,.872],[-.268,.946],[-.127,.984],
                 [.015,1],[.185,.967],[.34,.894],[.451,.798],[.48,.648],[.5,0]];
  const rim=(i,sign,s=1)=>{
   const [a,b]=profile[i];
   return [x+w*a*s,h*(.47+(b-.47)*s),z+sign*d*(s===1?.37:.5)];
  };
  for(const sign of sides)for(let j=0;j<profile.length;j++){
   const next=(j+1)%profile.length;
   const u=rim(j,sign,.929),v=rim(next,sign,.929),a=rim(j,sign),b=rim(next,sign);
   face([x,h*.46,z+sign*d*.5],u,v,null,mat,[[.51,.48],[profile[j][0]+.5,profile[j][1]],[profile[next][0]+.5,profile[next][1]]]);
   face(a,b,v,u,mat);
   if(sign>0)face(a,b,rim(next,-1),rim(j,-1),mat);
  }
 }
 function grave(){
  box(0,.059,0,1.926,.118,3.268,0x80603e);
  sphere(0,.224,.029,.768,.291,1.351,{...plaster,base:0x88623c,tint:0x926944},19,7);
  const stoneChip=tint=>({...plaster,base:tint,tint});
  const stones=[0xb19e87,0xb0a291,0xa59783,0x9c8e7f,0xb19679,0xbcad94].map(stoneChip);
  // Kesme taşların kenarları pahlanır. Her sırada derzler şaşırtılır.
  function border(x,y,z,w,d,height){
   const col=pick(stones);
   const poly=[[-.403,.5],[.403,.5],[.5,.372],[.5,-.372],[.381,-.5],[-.379,-.5],[-.5,-.363],[-.5,.367]];
   const q=(i,level,f)=>[x+poly[i][0]*w*f,y+level*height,z+poly[i][1]*d*f];
   for(let i=0;i<8;i++){
    const j=(i+1)%8;
    face(q(i,0,.943),q(j,0,.943),q(j,.796,1),q(i,.796,1),col);
    face(q(i,.796,1),q(j,.796,1),q(j,1,.846),q(i,1,.846),col);
    face([x,y+height+.006,z],q(i,1,.846),q(j,1,.846),null,col);
   }
  }
  for(const side of sides)for(let j=0;j<2;j++){
   const nx=5-j,nz=8+j,level=.165*j;
   row(nx,1.907,x=>border(x,level,side*1.518,1.885/nx,.271,.159+.025*rnd()));
   row(nz,2.768,z=>border(side*.818,level,z,.269,2.729/nz,.159+.028*rnd()));
  }
  marker(0,-1.209,.863,1.274,.226,stoneChip(0xb1a492));
  marker(.012,1.178,.497,.704,.192,stoneChip(0xb7a58f));
  for(let i=0;i<49;i++){
   const t=tau*rnd(),r=Math.sqrt(rnd());
   const x=.707*r*cos(t),z=1.247*r*sin(t),y=.221+.287*Math.sqrt(1-r*r*.851);
   sphere(x,y,z,.021+rnd()*.034,.023,.026+rnd()*.023,pick([0x6b4c34,0xa78963,0x85613c]),5,3);
  }
  // Yabani ot ve küçük beyaz çiçekler yalnız mezar sınırında.
  for(const s of sides)for(let j=0;j<5;j++){
   const x=(.511+rnd()*.094)*s,z=-1.095+j*.551+rnd()*.135,y=.333;
   for(let i=0;i<11;i++){
    const a=i*tau/11,ox=sin(a),oz=cos(a),h=.125+.204*rnd();
    const tip=[x+ox*.153,y+h,z+oz*.149],u=[x-.021*oz,y,z+.021*ox],v=[x+.021*oz,y,z-.021*ox];
    const b=[x+.071*ox,y+h*.781,z+.071*oz];
    const col=pick([0x788337,0xa3a052,0x606b27,0x868332]);
    face(u,v,b,null,col);face(u,b,tip,null,col);
   }
   if((j+(s>0?1:0))%2)continue;
   for(let f=0;f<3;f++){
    const a=x+(rnd()-.5)*.208,b=z+(rnd()-.5)*.187,h=y+.261+.166*rnd();
    rod([x,y,z],[a,h,b],.009,0x7e8134,4);
    for(let i=0;i<5;i++){
     const u=i*tau/5;
     sphere(a+.026*sin(u),h,b+.026*cos(u),.021,.011,.021,0xffefd1,5,3);
    }
    sphere(a,h+.004,b,.016,.015,.016,0xd3a943,5,3);
   }
  }
 }
 function sogutMosque(){
  block(-.406,-.377,7.205,4.839,3.74,plaster,[[.311,.193,baseStone],[3.569,.173,brick]]);
  box(-.406,3.784,-.377,7.508,.136,5.123,slate);
  for(const s of sides)row(3,7.011,x=>{
   const cx=x-.406,z=s*1.176-.377;
   box(cx,3.911,z,2.219,.129,2.207,baseStone);
   cap(cx,4.045,z,1.055,.737,slate,{n:16,m:4,knob:baseStone});
  });
  sidesOf(-.406,0,-.377,7.21,4.841,(side,w)=>{
   row(side%2?2:3,w-.342,(x,i)=>{
    if(!side&&i===1){
     opening(0,.153,0,1.093,2.061,{frame:brick,door:true,th:.116});
    }else opening(x,1.022,0,.716,1.247,{grill:true,frame:brick,legs:baseStone});
   });
  });
  steps(-.409,2.824,2.493,0,.174,2,1.546);
  p.lean(-.406,2.459,2.79,2.837,1.695,.705);
  for(const s of sides){
   const x=-.406+s*1.083;
   box(x,.219,3.421,.269,.275,.269,baseStone);
   box(x,1.423,3.422,.132,2.184,.132,timber);
   beam([x,1.942,3.419],[x,2.689,2.892],.105,oak);
   beam([x,2.025,3.414],[x-s*.487,2.429,3.418],.104,oak);
  }
  box(-.406,2.445,3.426,2.52,.118,.171,oak);
  minaret(3.617,.926,0,7.911,'brick',.992);
 }
 function darica(){
  // Kıyıya bakan kuzey Marmara kalesi. Burç ve eteği iri bloklarla oturur.
  const bands=[1.147,1.341,2.802,3.414,3.621];
  const lines=[
   [[-4.177,2.275],[-5.639,-2.841]],
   [[-5.639,-2.841],[-2.514,-4.619]],
   [[-2.514,-4.619],[4.363,-4.189]],
   [[4.363,-4.189],[5.943,-2.721]],
   [[5.943,-2.721],[5.108,3.078]],
   [[5.108,3.078],[2.109,3.078]]
  ];
  for(const [a,b] of lines){
   wall(a,b,3.828,.718,stone,{bands});
   const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,w=Math.hypot(a[0]-b[0],a[1]-b[1]);
   at(x,0,z,Math.atan2(a[1]-b[1],b[0]-a[0]),()=>{
    for(let i=0;i<3;i++)box(0,.156+i*.293,0,w+.229,.315,1.328-i*.221,baseStone);
   });
  }
  turret(-4.184,2.389,1.953,7.727,{n:18,bands:[1.521,1.724,3.447,3.652,4.204,6.495,6.693,7.091],slits:false});
  polygon(-4.184,0,2.389,2.546,1.591,18,baseStone,1.947);
  for(let j=0;j<3;j++)around(-4.184,0,2.389,2.546-j*.179,18,(i,w,a)=>{
   box(0,.216+j*.426,-.162+.065*rnd(),w*.976,.406,.336,pick([stone,baseStone,grey]));
  },j%2?pi/18:0);
  around(-4.184,0,2.389,1.953,18,i=>{
   if(i%3===0)for(const y of [2.234,5.037])opening(0,y,0,.428,.945,{frame:lightStone,th:.091});
  });
  portal(0,3.077,4.693,.911,3.821,2.283,1.629,1.044,{arch:brick,th:.262,crown:true});
  opening(0,.269,3.301,2.263,2.346,{rim:false,door:true,rise:1.041});
  steps(0,4.152,2.316,0,.279,3,1.502,stone);
  at(2.482,0,-2.873,-.057,()=>{
   p.frame(0,0,0,2.898,1.643,2.207);
   p.door(-.493,.061,.847,.854,1.732);
   p.window(.784,1.212,.856,.65,.728);
   p.roof(0,2.23,0,3.246,2.07,.791,.5);
  });
  at(-4.118,0,-.731,-.241,()=>steps(0,0,1.126,0,3.886,18,3.682,baseStone));
 }
 function gumus(){
  const r=2.941,z=-.819,n=12;
  polygon(0,0,z,r+.188,.233,n,baseStone);
  polygon(0,.201,z,r,4.139,n,stone);
  for(const h of [.747,1.408,2.197,2.369,3.312,4.073])polygon(0,h,z,r+.018,.133,n,brick);
  polygon(0,4.221,z,r+.079,.147,n,lightStone);
  polygon(0,4.363,z,r+.154,.134,n,baseStone);
  around(0,0,z,r,n,(i,w)=>{
   if(!i)return;
   if(i%2===0){
    for(const s of sides)opening(s*.261,1.924,.023,.359,.932,{frame:warm,th:.043,grill:true});
    p.column(0,1.923,.113,.792,.049);
    p.arch(0,2.599,.095,1.106,.591,.104,.188,brick,false,false,10);
    box(0,1.902,.093,1.104,.085,.15,lightStone);
   }else{
    opening(0,2.176,.027,.446,.856,{frame:brick,grill:true,th:.062});
   }
  });
  cap(0,4.546,z,3.009,1.946,silver,{n:32,m:7,seam:0xd3d6db,knob:grey});
  // Nartheks, kare taş ve kiremit yan duvarlarıyla kapının önünde açık bir geçiştir.
  portal(0,3.677,3.171,.462,2.433,1.292,1.372,.656,{arch:brick,th:.189,crown:false});
  for(const s of sides){
   block(s*1.396,2.718,.384,2.361,2.424,stone,[[.814],[1.619],[2.131]]);
   at(s*1.588,0,2.672,s*pi/2,()=>opening(0,.989,.036,.438,.718,{grill:true,frame:brick}));
  }
  opening(0,.074,2.024,1.107,1.839,{door:true,frame:baseStone});
  p.roof(0,2.467,2.793,3.663,2.912,.79,.5);
  steps(0,4.096,1.749,0,.107,2,.429);
 }
 function anadolu(){
  const points=[[-4.864,-3.706],[-1.804,-4.522],[4.678,-4.174],[5.122,2.954],[2.343,4.201],[-2.343,4.201],[-4.912,2.857]];
  for(let i=0;i<points.length;i++){
   if(i===4)continue;
   wall(points[i],points[(i+1)%points.length],2.82,.752,stone,{bands:[]});
  }
  portal(0,4.201,4.69,.767,2.82,1.726,1.542,.759,{mat:stone,arch:baseStone,crown:false});
  opening(0,0,4.436,1.719,2.255,{door:true,rim:false});
  for(const i of [0,2,3,6]){
   const [x,z]=points[i];
   block(x,z,1.208,1.232,4.213,stone);
   sidesOf(x,0,z,1.232,1.232,(side,w)=>{
    crenels(0,4.187,-.182,w,.374,.316,stone);
    opening(0,2.871,0,.146,.557,{rim:false});
   });
  }
  const w=5.222,z=-.833,h=9.837;
  block(0,z,w,w,h,stone,[[.663,.253,baseStone],[9.481,.153,baseStone]]);
  sidesOf(0,0,z,w,w,(side,width)=>{
   crenels(0,h,-.232,width,.726,.491,stone);
   for(const y of [5.321,7.552]){
    row(y<6?2:1,3.291,x=>opening(x,y,0,.394,.864,{frame:baseStone,th:.069}));
   }
   if(!side)opening(0,3.016,0,1.326,1.858,{door:true,frame:brick,th:.132});
  });
  const front=z+w/2;
  // Kaldırma köprüsü dış duvara oturur. İki zincir kuleden köprü başına iner.
  box(0,2.891,3.132,1.938,.123,2.721,oak);
  row(15,2.687,dz=>box(0,2.992,3.128+dz,1.901,.083,.166,boards));
  for(const s of sides){
   const x=.856*s;
   box(x,2.853,3.137,.143,.171,2.963,timber);
   box(x,3.049,3.132,.096,.039,2.721,iron);
   ring(x,5.369,front+.116,.082,.02,iron,8,4,'yz');
   rod([x,5.372,front+.114],[x,3.069,4.411],.027,iron,6);
   for(let j=1;j<25;j++){
    const t=j/25;
    ring(x,5.372-2.303*t,front+.114+t*(4.411-front-.114),.059,.012,iron,6,3,j%2?'yz':'xy');
   }
  }
  for(const s of sides)crenels(s*1.693,2.82,4.342,1.278,.458,.36,stone);
 }
 return {
  'sogut-tomb':tomb,'sogut-grave':grave,'sogut-cami':sogutMosque,
  'darica-castle':darica,'bursa-gumus':gumus,'anadolu-hisar':anadolu
 };
}
