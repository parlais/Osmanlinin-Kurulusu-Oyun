// Amasya. Harşena'nın üst hattı ile nehre bakan kaya mezarları ayrı modellerdir.
import {stone,baseStone,lightStone,oak,timber,tile,black} from '../geometri.mjs';
import {architecture,sides,row,pi,tau,sin,cos,grey} from './ortak.mjs';

const stoneColours=[0x90765d,0xb59a7d,0xab947c,0x917d6b,0x9b856e,0x877263,0xc4a588];
const topColours=[0x9b926b,0xb7a276,0xb3a284,0xa18966,0xb1a182];
const grassColours=[0x636335,0x74733c,0x687047,0x89824b];
export function harsena(k,p){
 const {box,at,face,panel,beam,cyl,sphere,pick,rnd}=k;
 const {polygon,opening,archFace,wall,portal,steps,crenels,sidesOf}=architecture(k,p);
 // Her kırık yüzeyde az sayıda ortak tepe kullanarak üst üste binmeden katman oluştur.
 function crag(x,z,w,d,h,base=0,offX=0,offZ=0,n=8){
  const rings=[];
  for(let j=0;j<4;j++){
   const v=j?[0,.47,.798,.959][j]:0;
   const row=[];
   for(let i=0;i<n;i++){
    const a=tau*(i+rnd()*.164)/n,r=[1,.837,.614,.311][j]*(.807+rnd()*.27);
    row.push([x+offX*v+w*r*sin(a),base+h*(v+(j?(rnd()-.48)*.076:0)),z+offZ*v+d*r*cos(a)]);
   }
   rings.push(row);
  }
  for(let i=0;i<n;i++){
   const b=(i+1)%n;
   face([x,base,z],rings[0][b],rings[0][i],null,0x574735);
   for(let j=0;j<3;j++){
    const a=rings[j],c=rings[j+1];
    face(a[i],a[b],c[i],null,pick(stoneColours));
    face(a[b],c[b],c[i],null,pick(stoneColours));
   }
   face(rings[3][i],rings[3][b],[x+offX,base+h,z+offZ],null,pick(topColours));
  }
 }
 function tuft(x,y,z){
  for(let i=0;i<4;i++){
   const r=.083+rnd()*.117;
   sphere(x+(rnd()-.5)*.589,y+r*.433,z+(rnd()-.5)*.361,r,r*.841,r*.832,pick(grassColours),5,3);
  }
 }
 function ledge(x,z,w,d,h){
  const n=18,rings=[];
  for(let j=0;j<4;j++){
   const arr=[];
   for(let i=0;i<n;i++){
    const a=tau*i/n,v=sin(a),u=cos(a),t=Math.max(Math.abs(v),Math.abs(u));
    const r=[1.237,1.18,1.042,1][j]+(j===3?0:(rnd()-.41)*.089);
    arr.push([x+w*.5*v/t*r,h*[0,.473,.879,1][j],z+d*.5*u/t*r]);
   }
   rings.push(arr);
  }
  for(let i=0;i<n;i++){
   const b=(i+1)%n,c=rings[3][i],s=rings[3][b];
   for(let j=0;j<3;j++){
    const r=rings[j],u=rings[j+1];
    face(r[i],r[b],u[i],null,pick(stoneColours));
    face(r[b],u[b],u[i],null,pick(stoneColours));
   }
   face(c,s,[x,h,z],null,pick(topColours));
   const t=rnd(),px=c[0]*(1-t)+s[0]*t,pz=c[2]*(1-t)+s[2]*t;
   const dx=(px-x)/w,dz=(pz-z)/d;
   crag(px+dx*1.275,pz+dz*1.275,.606+rnd()*.439,.453+rnd()*.611,h*(.676+.321*rnd()),0,-dx*1.181,-dz*1.12,6);
   if(i%4===1)tuft(px-.731*dx,h-.063,pz-.731*dz);
  }
 }
 function tower(x,z,base,h,w){
  const top=base+h;
  box(x,top/2,z,w,top,w,stone);
  box(x,top-.103,z,w+.193,.214,w+.193,baseStone);
  sidesOf(x,0,z,w,w,(_,len)=>{
   crenels(0,top,-.104,len,.363,.274,stone,false);
   for(const s of sides)archFace(s*.346,base+h*.571,.04,.132,.474,baseStone);
  });
 }
 // Kaya merdivenlerde yerel +Z aşağı yöndür.
 function stairs(a,b,w,n,mat=stone){
  const [ax,ay,az]=a,[bx,by,bz]=b;
  const d=Math.hypot(bx-ax,bz-az);
  at((ax+bx)/2,0,(az+bz)/2,Math.atan2(bx-ax,bz-az),()=>{
   row(n,d,(z,i)=>{
    const v=ay+(by-ay)*(i+.48)/n;
    box(0,v*.5,z,w,v,d/n+.006,mat);
   });
  });
 }
 function battlements(a,b,h){
  const [ax,ay,az]=a,[bx,by,bz]=b,d=Math.hypot(bx-ax,bz-az);
  const n=Math.max(2,Math.round(d/.734));
  at((ax+bx)*.5,0,(az+bz)*.5,Math.atan2(az-bz,bx-ax),()=>{
   row(n,d,(x,j)=>{
    const y=h+ay+(by-ay)*(j+.5)/n;
    box(x,y*.5,0,d/n+.012,y,.489,stone);
    box(x,y+.172,0,d/n*.579,.371,.433,stone);
    box(x,y+.38,0,d/n*.613,.071,.496,lightStone);
   });
  });
 }
 function fort(){
  // Dört teras. En üstteki iç kale, orta kotta sarnıç ve altta giriş nöbetliği.
  ledge(-4.149,-2.063,5.414,4.804,7.338);
  ledge(-.927,-.916,6.417,5.833,5.337);
  ledge(3.019,.046,5.675,5.619,3.344);
  ledge(4.913,2.769,5.592,3.089,1.583);
  const path=[[-6.471,7.33,-3.894],[-6.581,7.33,-.217],[-2.619,7.33,-.071],
              [-2.279,5.337,1.731],[1.327,5.337,1.768],[2.936,3.344,2.611],
              [5.302,3.344,2.601],[7.148,1.583,2.803],[7.379,1.583,3.791]];
  const back=[[-6.471,7.33,-3.894],[-2.191,7.33,-3.857],[-.973,5.337,-3.604],
              [1.784,5.337,-3.461],[3.62,3.344,-2.384],[5.391,3.344,-2.364],
              [5.491,3.344,.636],[7.148,1.583,2.803]];
  for(const line of [path,back])for(let i=1;i<line.length;i++)battlements(line[i-1],line[i],1.326);
  for(const [x,y,z,h,w] of [[-6.391,7.338,-.251,2.891,1.27],[-2.716,7.338,-.084,1.996,1.046],
    [-6.329,7.338,-3.813,2.297,1.317],[1.286,5.337,1.704,2.659,1.337],[5.422,3.344,2.399,2.178,1.168],
    [5.23,3.344,-2.169,2.348,1.292],[-.16,5.337,-3.416,1.989,1.029]])tower(x,z,y,h,w);
  tower(-4.082,-2.464,7.338,2.488,2.548);
  stairs([-1.493,7.338,-1.037],[.499,5.337,-1.067],.907,11);
  stairs([2.093,5.337,.086],[4.119,3.344,.096],.889,11);
  stairs([4.604,3.344,2.716],[6.547,1.583,3.009],.899,10);
  polygon(-.789,5.321,.445,.727,.367,10,stone);
  polygon(-.789,5.639,.445,.771,.123,10,lightStone);
  polygon(-.789,5.762,.445,.629,.024,10,0x345754);
  const x=5.903,z=3.957;
  at(x,1.569,z,0,()=>{
   portal(0,0,3.171,.756,2.233,1.277,1.302,.707,{pointed:true,th:.122,red:false});
   box(-1.415,1.226,-.196,1.039,2.492,1.315,stone);
   p.frame(-1.421,2.393,-.193,1.748,1.792,1.327);
   p.roof(-1.421,3.738,-.193,2.137,2.112,.533,.08,tile);
   p.window(-1.427,3.08,.723,.564,.615);
   for(const s of sides){
    at(-1.422+.891*s,3.08,-.181,s*pi/2,()=>p.window(0,0,0,.561,.622));
    beam([-1.419+s*.433,1.984,.382],[-1.419+s*.597,2.461,.651],.103,oak);
   }
  });
  steps(x,5.488,1.285,0,1.598,9,2.249);
 }
 // Birbirine eklenen kayayı üç farklı oda cephesinin gerisinde bırak.
 function tomb(x,y,z,w,h,round,n,backHeight){
  at(x,y,z,0,()=>{
   const half=w/2,spring=h-(round?half:half*.486),s=round?12:2;
   const point=(i,t=0,depth=0)=>{
    const u=i/s;
    if(round)return [-(half+t)*cos(pi*u),spring+(half+t)*sin(pi*u),depth];
    return [(2*u-1)*(half+t),spring+t+(1-Math.abs(2*u-1))*(h-spring),depth];
   };
   const room=-.727,end=-3.313;
   // Kayadan oyulmuş kemer/alınlık gerçek bir açıklığın üstüne oturur.
   for(let i=0;i<s;i++){
    const a=point(i),b=point(i+1),c=point(i+1,0,room),d=point(i,0,room);
    face(a,b,c,d,0x716052);
    face(a,b,point(i+1,.203,.069),point(i,.203,.069),i%3?lightStone:stone);
    const u=[a[0],backHeight-.186*Math.abs(a[0]),-.36],v=[b[0],backHeight-.186*Math.abs(b[0]),-.36];
    face(a,b,u,null,pick(stoneColours));
    face(b,v,u,null,pick(stoneColours));
    face(u,v,[v[0],v[1]-.353,end],[u[0],u[1]-.353,end],pick(stoneColours));
    face([0,spring*.768,room],d,c,null,stone);
   }
   box(0,spring*.5,room-.075,w,spring,.15,stone);
   for(const side of sides){
    const dx=side*half;
    panel([dx,0,0],[dx,0,room],[dx,spring,room],[dx,spring,0],baseStone);
    box(dx+side*.109,spring*.5,.027,.238,spring,.161,lightStone);
    const span=w*.5+.473;
    crag(side*span,-.647,.913,.992,backHeight*.91,0,-side*.342,-.384,8);
    crag(side*(span+.16),-.298,.649,.917,backHeight*.793,0,-side*.161,-.443,7);
   }
   box(0,-y*.5,-1.507,w+1.011,y,3.331,baseStone);
   box(0,.014,-.276,w+.358,.191,1.089,stone);
   box(0,backHeight*.5-.374,end,w+.167,backHeight-.637,.223,0x8f785f);
   if(!round){
    box(0,spring-.086,-.197,w+.282,.223,.464,lightStone);
    box(0,spring-.279,-.277,w+.058,.181,.292,baseStone);
    // Kolonlar korunmuş varsayılmadı. Alınlığın yanında iz ve altta kaide kaldı.
    row(n,w-.276,(u,i)=>{
     box(u,.164,-.143,.391,.079,.397,baseStone);
     cyl(u,.224,-.144,.147,i%2?.096:.155,lightStone,8);
     if(!i||i===n-1)box(u,spring-.349,-.185,.348,.148,.269,stone);
    });
   }
   const gap=round?.752:.843,doorZ=room+.03;
   box(0,.836,doorZ,gap,1.359,.136,black);
   for(const sign of sides)box(sign*(gap*.5+.072),.876,doorZ+.064,.127,1.482,.197,lightStone);
   box(0,1.608,doorZ+.067,gap+.461,.162,.203,lightStone);
   box(0,1.742,doorZ+.066,gap+.559,.116,.233,baseStone);
   box(0,.148,doorZ+.114,gap+.321,.143,.327,lightStone);
  });
 }
 function rock(){
  // Doğu grubu. Soldan sağa yuvarlak C, orta B ve daha alçak A.
  const data=[[-5.033,4.668,.51,3.69,3.687,true,0,5.601],
              [-.329,3.082,.982,3.712,3.676,false,4,5.828],
              [4.606,1.142,1.376,4.089,3.868,false,6,5.612]];
  for(const [x,y,z,w,h,round,n,t] of data){
   // Arka yüzü, odanın ön düzleminden geride kalan iri kaya parçaları oluşturur.
   for(let j=0;j<7;j++){
    const px=x+(j-3)*.663;
    const ridge=(1-Math.abs(j-3)/4)*1.619+.937*rnd();
    crag(px,z-2.934,1.211,1.117,y+t+ridge-.795,0,-.436,-.081,8);
    if(j%2===1){
     crag(px,z-3.575,1.414,1.115,(y+t)*(.8+.071*rnd()),0,-.257,.496,8);
     crag(px,z-1.939,1.348,1.226,1.236+ridge*.562,y+t-1.352,-.547,.138,9);
    }
    crag(px,z+.219,.658,.701,y*(.68+rnd()*.281),0,.081,-.342,6);
    if(j===3)tuft(px,y+t-.198,z-1.076);
   }
   tomb(x,y,z,w,h,round,n,t);
  }
  for(const [x,y,z,t] of [[-7.117,4.668,.51,4.76],[-2.674,3.082,.87,6.027],[2.026,1.142,1.149,6.266],[6.813,1.142,1.376,4.992]]){
   crag(x,z-.092,.981,.967,y+t*.878,0,-.31,-.832,9);
   crag(x+.226,z-.627,1.311,1.191,y+t,0,-.242,-.664,9);
   tuft(x-.254,y+t*.914,z-.698);
  }
  for(const [x,z,h] of [[-3.04,1.207,3.752],[-1.884,1.257,2.735],[-.35,1.626,2.628],[.615,1.671,2.203],[1.682,1.84,1.538]]){
   crag(x,z,.967,.733,h,0,-.056,-.18,9);
  }
  stairs([-3.642,4.799,.881],[-1.74,3.181,1.401],.654,9,lightStone);
  stairs([-.841,3.194,1.361],[1.269,1.985,1.876],.711,8,stone);
  stairs([1.199,1.984,1.893],[3.119,1.227,1.792],.689,6,lightStone);
  stairs([5.435,1.185,1.768],[7.371,.101,2.779],.696,9,stone);
 }
 return {fort,rock};
}
