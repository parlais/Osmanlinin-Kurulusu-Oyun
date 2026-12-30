// Irak sarı tuğlası. Örgü renkleri ortak mimari atlasın derzlerini kullanır.
import {stone,oak,brass} from '../geometri.mjs';
import {architecture,pi,tau,sides,row,sin,cos} from '../Ek/ortak.mjs';
export {pi,tau,sides,row,sin,cos};
export const honey={...stone,base:0xdf9f54,tint:0xffd589,size:1.82};
export const baked={...stone,base:0xb86e36,tint:0xd5985c,size:1.79};
export const pale={...stone,base:0xffca82,tint:0xffeca8,size:1.9};
export const russet={...stone,base:0x99532f,tint:0xad6845,size:1.9};
export const dark=0x7e3e21, light=0xffd184, shade=0x4d2e20;
export function details(k,p){
 const {at,box,cyl,sphere,face,panel}=k;
 const a=architecture(k,p);
 function sheet(x,y,z,w,h,mat){
  face([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],mat);
 }
 // Yüzeyde kesme tuğla örgü. Her şerit bir parça tuğla genişliğinde.
 function strip(a,b,z,width,mat){
  const [x,y]=a,[u,v]=b;
  const t=width*.5/Math.hypot(u-x,v-y),dx=(y-v)*t,dy=(u-x)*t;
  face([x-dx,y-dy,z],[u-dx,v-dy,z],[u+dx,v+dy,z],[x+dx,y+dy,z],mat);
 }
 function fret(x,y,z,w,h,n,mat=pale){
  sheet(x,y,z,w,h,russet);
  for(const dy of sides)sheet(x,y+dy*h*.46,z+.013,w,h*.075,light);
  row(n,w,x0=>{
   const u=x+x0,d=w/n*.48;
   for(const s of sides){
    strip([u-d,y],[u,y+h*.35*s],z+.018,h*.12,mat);
    strip([u,y+h*.35*s],[u+d,y],z+.018,h*.12,mat);
   }
   a.diamond(u,y,z+.02,d*.55,h*.31,light);
  });
 }
 function star(x,y,z,r,mat=light){
  const point=i=>{
   const radius=i%2?r*.611:r;
   return [x+sin(pi*i/8)*radius,y+cos(pi*i/8)*radius,z];
  };
  for(let i=0;i<16;i++){
   const l=point(i),b=point(i+1);
   face([x,y,z],b,l,null,dark);
   strip(l,b,z+.006,r*.128,mat);
  }
  a.diamond(x,y,z+.01,r*.8,r*.8,mat);
 }
 function cap(x,y,z,r,h){
  const profile=[[0,1],[.21,.97],[.46,.84],[.65,.62],[.84,.33],[1,.075]];
  for(let i=1;i<profile.length;i++){
   const [p,rr]=profile[i-1],[q,ss]=profile[i];
   cyl(x,y+h*(p+q)/2,z,r*rr,h*(q-p),i===1?baked:honey,16,r*ss,false);
  }
  cyl(x,y+h+.07,z,.048,.168,brass,6);
  sphere(x,y+h+.158,z,.075,.107,.075,brass,7,4);
 }
 // Kademeli niş. Ön yüz boyunca içbükey, arka sıraya doğru daralan bir göz.
 function cell(w,h,d,high=false){
  const q=(u,y,r=0)=>[u*w,y*h,r*d];
  const lip=[q(-.5,0),q(-.5,.43),q(-.36,.65),q(0,1),q(.36,.65),q(.5,.43),q(.5,0)];
  const inner=lip.map(([x,y])=>[x*.77,y*.78,-.162*d]);
  const back=q(0,.26,-.95),top=q(0,1,-1.014);
  for(let i=0;i<6;i++){
   face(lip[i],inner[i],inner[i+1],lip[i+1],i%3===0?honey:pale);
   face(inner[i],back,inner[i+1],null,i===0||i===5?baked:russet);
   if(i>0&&i<5)face(lip[i],lip[i+1],top,null,i%2?baked:honey);
  }
  face(inner[0],inner[6],back,null,shade);
  face(lip[0],lip[6],inner[6],inner[0],baked);
  for(const s of sides){
   face(q(.5*s,.43),q(0,1,-1.014),q(.5*s,.48,-1.02),null,baked);
   if(high)face(q(.5*s,0),q(.5*s,.43),q(.5*s,.48,-1.02),q(.5*s,0,-1.02),honey);
  }
 }
 function blind(x,y,z,w,h,window=false){
  at(x,y,z,0,()=>{
   const rise=w*.675,base=h-rise,mat=window?shade:baked,arcs=w<=.675?4:6;
   const v=(i,t=0)=>[(-w/2-t)*cos(pi*i/arcs),base+(rise+t)*sin(pi*i/arcs)*(1-.32*Math.abs(cos(pi*i/arcs))),.032];
   const b=[-w*.5,0,.032],e=[w*.5,0,.032];
   face(b,e,v(arcs),v(0),mat);
   for(let i=0;i<arcs;i++){
    face([0,base*.57,.032],v(i+1),v(i),null,mat);
    face(v(i),v(i+1),v(i+1,.071),v(i,.071),i%2?pale:honey);
   }
   for(const s of sides){
    sheet((w+.079)*s*.5,base*.5,.033,.074,base,pale);
    if(window)sheet(w*.153*s,base*.47,.04,.025,base*.938,oak);
   }
  });
 }
 // Sivri kemerin başında dolgu, arkasında söve derinliği olan boş geçit.
 function arch(w,h,rise,depth,n=8,frame=.083){
  const q=(i,f,r=0)=>{
   const a=pi*i/n;
   return [-(w/2+r)*cos(a),h-rise+(rise+r)*sin(a)*(1-.29*Math.abs(cos(a))),f];
  };
  for(let i=0;i<n;i++){
   const l=q(i,0),r=q(i+1,0),b=q(i,-depth),c=q(i+1,-depth);
   const top=v=>[v[0],h+frame+.053,v[2]];
   face(l,r,top(r),top(l),honey);
   face(c,b,top(b),top(c),baked);
   panel(b,c,r,l,baked);
   face(q(i,.018),q(i+1,.018),q(i+1,.018,frame),q(i,.018,frame),i%2?pale:honey);
  }
 }
 // Modelin görünen girişinde (+Z) veya iç avlu eyvanında kullanılır.
 // Kemerin altındaki gerçek hacim arkadaki kapıya kadar uzanır.
 function iwan(x,y,z,w,h,depth,opts={}){
  const {n=3,door=true,stars=true}=opts;
  at(x,y,z,0,()=>{
   const span=w*.606,th=w*.071,rise=span*.683,rim=h*.826;
   const color=opts.bright?pale:honey;
   for(const s of sides){
    const cx=(w+span)*s/4;
    box(cx,h/2,-depth/2,(w-span)/2,h,depth,color);
    sheet(cx,h*.486,.016,(w-span)*.286,h*.927,russet);
    row(Math.ceil(h/(th*1.28)),h*.893,o=>a.diamond(cx,h*.478+o,.035,th*1.14,th*1.056,pale));
    box((w/2-.038)*s,h*.5,.036,.075,h,.113,pale);
    box((span/2+.068)*s,(rim-rise)/2,.044,.12,rim-rise,.136,pale);
   }
   arch(span,rim,rise,depth,12,.116);
   const head=rim+.169;
   box(0,(h+head)*.5,-depth/2,span,h-head,depth,honey);
   box(0,h+.018,-depth*.5,w+.151,.126,depth+.17,pale);
   fret(0,h*.948,.038,w*.935,th*.772,8);
   if(stars)for(const s of sides)star(w*.201*s,rim-.038,.045,w*.068);
   if(opts.through)return;
   box(0,h*.46,-depth-.06,span,h*.922,.12,russet);
   if(door)a.opening(0,.035,-depth,span*.488,h*.368,{door:true,pointed:true,frame:honey});
   else for(const s of [-1,0,1])blind(s*span*.309,.157,-depth,span*.234,h*.345,true);
   if(n>0){
    const top=rim-.19,base=(rim-rise)*.83;
    for(let j=0;j<n;j++){
     const count=2*(n-j)+1;
     const width=span*(1-.54*j/Math.max(n-1,1))*.978;
     const localY=base+(top-base)*j/n;
     row(count,width,(u,i)=>{
      const step=depth*(.32+.28*j/n);
      at(u,localY,-depth+step,0,()=>cell(width/count,(top-base)*1.11/n,step,true));
     });
    }
   }
  });
 }
 return {...a,strip,sheet,star,fret,cap,cell,blind,arch,iwan};
}
