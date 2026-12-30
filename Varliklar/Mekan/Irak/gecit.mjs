import {oak,boards,timber} from '../geometri.mjs';
import {details,pi,sin,cos,sides,row,honey,baked,pale,russet} from './bezeme.mjs';

export function wastani(k,p){
 const {at,box,cyl,panel,face}=k;
 const {around,fret,iwan,arch,blind}=details(k,p);
 // Yerden yükseltilmiş eşik iki kemerli köprüyü bağlıyor.
 const y=1.39,r=3.22,n=24;
 cyl(0,.114,0,r+.242,.228,baked,n,r+.213);
 cyl(0,(y+.227)/2,0,r+.205,y-.227,honey,n,r);
 cyl(0,y-.103,0,r+.074,.207,pale,n);
 // Kule içindeki geçişi kapatmamak için çeyrek dönüşlü kesik kabuk.
 around(0,0,0,r,n,(i,w)=>{
  if(i>1&&i<5||i>7&&i<23){
   const q=(s,v,t)=>[s*w*.5*(t?1-.67/r:1),v,-.67*t];
   panel(q(-1,y,0),q(1,y,0),q(1,4.57,0),q(-1,4.57,0),honey);
   panel(q(1,y,1),q(-1,y,1),q(-1,4.57,1),q(1,4.57,1),russet);
   for(const s of sides)panel(q(s,y,1),q(s,y,0),q(s,4.57,0),q(s,4.57,1),baked);
   fret(0,2.06,.014,w+.006,.347,1);
   fret(0,3.843,.014,w+.006,.334,1);
  }
 });
 cyl(0,4.836,0,r,.545,honey,n);
 cyl(0,4.562,0,r+.058,.073,baked,n);
 cyl(0,5.101,0,r+.067,.108,pale,n);
 // Dairesel teras, döşeme sıralarının iki ucunda çembere kırpılır.
 for(let j=0;j<12;j++){
  const pt=(v,sign)=>[sign*2.976*sin(pi*v/12),5.16,2.976*cos(pi*v/12)];
  const a=pt(j,-1),b=pt(j,1),c=pt(j+1,1),d=pt(j+1,-1);
  if(!j)face(a,c,d,null,honey);
  else if(j===11)face(a,b,c,null,honey);
  else panel(a,b,c,d,honey);
 }
 around(0,5.147,0,r,n,(i,w)=>{
  box(0,.26,-.156,w+.011,.54,.361,honey);
  box(0,.753,-.143,w*.547,.453,.409,honey);
  box(0,.985,-.143,w*.612,.063,.433,pale);
  if(i%2===0)blind(0,.016,.037,.125,.408,true);
 });
 // Her iki köprü doğrultusunda yük taşıyan iki ayak ve aralarında açık kemer.
 function drawBridge(len){
  const span=len*.639,ww=1.942;
  at(0,0,r+.031+len/2,pi/2,()=>{
   for(const s of sides){
    box((len+span)*s/4,y*.447,0,(len-span)*.5,y*.894,ww,honey);
    box((len+span)*s/4,.082,0,(len-span)*.5+.09,.164,ww+.121,baked);
    at(0,0,(ww*.5+.003)*s,s>0?0:pi,()=>arch(span,.987,.938,.967,12,.129));
   }
   box(0,y-.12,0,len,.24,ww+.075,pale);
   for(const s of sides){
    const cx=s*(ww/2-.081);
    box(0,y+.09,cx,len,.18,.189,baked);
    row(Math.ceil(len/.43),len,(x)=>{
     box(x,y+.226,cx,.219,.17,.206,honey);
     box(x,y+.32,cx,.241,.042,.219,pale);
    });
   }
  });
 }
 for(const turn of [0,pi/2]){
  at(0,0,0,turn,()=>{
   iwan(0,y,r+.098,2.634,3.176,1.12,{through:true});
   drawBridge(turn?3.057:5.241);
  });
 }
}

// Kalasların altındaki sekiz kayıkta iki borda ve sivrilen, yukarı dönen burunlar.
// Gövdeler tabliyeye dik, başları akışa paralel. +Z boyunca düz yürüyüş şeridi.
export function pontoon(k,p){
 const {at,box,rod,beam,face,panel,cyl}=k;
 const rope=0xd9a553,rail=0x834827,redwood=0x9d5428;
 const stations=[-1,-.88,-.69,-.4,0,.4,.69,.88,1];
 function hull(){
  const q=(u,s,level,inner=0)=>{
   const f=Math.abs(u);
   const half=.033+.752*(1-f**2.48);
   return [u*2.489,.061+f**4*.394+level*(.591+.165*f**3),s*(half*(.482+.518*level)-inner)];
  };
  for(let j=1;j<stations.length;j++){
   const a=stations[j-1],b=stations[j];
   panel(q(a,-1,0),q(b,-1,0),q(b,1,0),q(a,1,0),timber);
   for(const s of sides){
    for(let i=0;i<3;i++){
     const lo=i/3,hi=(i+1)/3;
     panel(q(a,s,lo),q(b,s,lo),q(b,s,hi),q(a,s,hi),i===1?boards:oak);
    }
    beam(q(a,s,1),q(b,s,1),.083,timber,.097);
    beam(q(a,s,.814),q(b,s,.814),.042,redwood,.044);
   }
   beam(q(a,0,0),q(b,0,0),.113,timber,.123);
  }
  for(const s of sides){
   face(q(s,-1,0),q(s,1,0),q(s,1,1),q(s,-1,1),oak);
   beam(q(s,0,0),q(s,0,1),.096,timber);
   beam(q(s*.592,-1,.847),q(s*.592,1,.847),.162,boards,.069);
   beam(q(s*.861,-1,.824),q(s*.861,1,.824),.144,boards,.06);
  }
  for(const x of [-.77,-.51,0,.51,.77]){
   for(const s of sides)beam(q(x,s,.14),q(x,s,.931),.053,rail);
  }
  for(const s of sides){
   const a=[s*.957,1.065,-.022],b=q(.722*s,1,.923),c=q(.722*s,-1,.923);
   for(const e of [b,c])rod(a,e,.024,rope,5);
   box(s*.917,.741,0,.158,.207,1.793,timber);
  }
 }
 row(8,18.281,(z,i)=>{
  at(0,0,z,0,hull);
  for(const s of sides){
   const x=.954*s;
   box(x,1.39,z,.127,1.126,.127,boards);
   cyl(x,1.95,z,.097,.092,rail,7);
   for(const y of [1.119,1.185,1.863])cyl(x,y,z,.101,.048,rope,7);
   for(const side of sides)rod([x,1.054,z+side*.044],[s*1.781,.754,z+side*.249],.024,rope,5);
  }
 });
 for(const s of sides){
  for(const z of [-9.927,9.927]){
   box(s*.956,1.114,z,.146,1.684,.146,timber);
   cyl(s*.956,1.972,z,.117,.126,boards,8);
   for(const y of [1.062,1.837])cyl(s*.956,y,z,.123,.061,rope,8);
  }
  box(s*.745,.865,0,.197,.224,20,timber);
  box(s*.959,1.118,0,.083,.175,20,oak);
  box(s*.959,1.835,0,.119,.12,20,boards);
  box(s*.957,1.879,0,.113,.036,19.91,0xb47748);
 }
 box(0,.849,0,.192,.163,20,timber);
 row(83,20,(z,i)=>box(0,.986,z,1.82,.115,20/83-.005,i%5===0?oak:boards));
}
