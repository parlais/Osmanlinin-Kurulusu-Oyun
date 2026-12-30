// Y paftaları için özgün yapı ayrıntıları. Tüm açıklık ölçüleri içten içedir.
import {stone,baseStone,lightStone,boards,oak,timber,tile,brick,slate,brass,iron,black} from '../geometri.mjs';
export const grey={...stone,base:0xa69e90,tint:0xc7c9cf};
export const warm={...lightStone,base:0xf2deba,tint:0xfff4d7};
export const silver={...slate,base:0x92969b,tint:0xafb5ba};
export const blue={...slate,base:0x176877,tint:0x247882};
export const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
export const sides=[-1,1];
export function row(count,span,draw){
 for(let i=0;i<count;i++)draw(span*((i+.5)/count-.5),i);
}
export function architecture(k,p){
 const {at,box,panel,face,rod,cyl,beam,ring,sphere}=k;

 // Yatay taş, tuğla ve silme kuşakları.
 function block(x,z,w,d,h,mat=stone,bands=[],base=0){
  box(x,base+h/2,z,w,h,d,mat);
  box(x,base+.114,z,w+.13,.228,d+.13,baseStone);
  for(const [y,t=.14,c=brick] of bands)box(x,base+y,z,w+.038,t,d+.038,c);
  box(x,base+h-.112,z,w+.125,.155,d+.125,baseStone);
  box(x,base+h-.01,z,w+.2,.084,d+.2,lightStone);
 }
 function polygon(x,y,z,r,h,n,mat,top=r){
  at(x,y,z,-pi/2-pi/n,()=>cyl(0,h/2,0,r,h,mat,n,top));
 }
 function around(x,y,z,r,n,draw,phase=0){
  const wall=r*cos(pi/n);
  for(let i=0;i<n;i++){
   const a=tau*i/n+phase;
   at(x+wall*sin(a),y,z+wall*cos(a),a,()=>draw(i,2*r*sin(pi/n),a));
  }
 }
 function sidesOf(x,y,z,w,d,draw){
  at(x,y,z+d/2,0,()=>draw(0,w));
  at(x+w/2,y,z,pi/2,()=>draw(1,d));
  at(x,y,z-d/2,pi,()=>draw(2,w));
  at(x-w/2,y,z,-pi/2,()=>draw(3,d));
 }
 // Baklava desenli çini şeritler ve taş örgü içinde gizli pencere derinliği.
 function diamond(x,y,z,w,h,col){
  face([x-w/2,y,z],[x,y-h/2,z],[x+w/2,y,z],[x,y+h/2,z],col);
 }
 // Uzaktaki pencere sıralarında taş bordürün görünen kesiti yeterlidir.
 function archFace(x,y,z,w,h,mat=brick,fill=black){
  const head=h-w*.49,t=.072;
  const v=(i,d)=>[x-(w/2+d)*cos(pi*i/6),y+head+(w/2+d)*sin(pi*i/6),z];
  face([x-w/2,y,z],[x+w/2,y,z],v(6,0),v(0,0),fill);
  for(let i=0;i<6;i++){
   face([x,y+head*.86,z],v(i+1,0),v(i,0),null,fill);
   face(v(i,0),v(i+1,0),v(i+1,t),v(i,t),mat);
  }
  for(const s of sides){
   face([x+w/2*s,y,z],[x+(w/2+t)*s,y,z],v(s>0?6:0,t),v(s>0?6:0,0),mat);
  }
 }
 function opening(x,y,z,w,h,o={}){
  const {pointed=false,door=false,ironwork=false,grill=false,
         frame=lightStone,th=.083,paint=black,rise=w*(pointed?.62:.49),rim=true}=o;
  const bottom=h-rise,n=8;
  function arc(t){
   const a=t*pi;
   return rise*sin(a)*(pointed?1-.29*Math.abs(cos(a)):1);
  }
  function profile(dx){
   return bottom+arc(Math.acos(-dx*2/w)/pi);
  }
  at(x,y,z,0,()=>{
   // Duvardan biraz öndeki koyu girinti, küçük pencerelerde de seçilir.
   const pt=(i,f=.034)=>[-cos(pi*i/n)*w/2,bottom+arc(i/n),f];
   face([-w/2,0,.034],[w/2,0,.034],pt(n),pt(0),paint);
   for(let i=0;i<n;i++)face([0,bottom*.91,.034],pt(i+1),pt(i),null,paint);
   if(rim){
    p.arch(0,bottom,.051,w,rise,th,.121,frame,!!o.stripe,pointed,8);
    for(const s of sides)box(s*(w+th)/2,bottom/2,.054,th,bottom,.112,o.legs||frame);
    box(0,.016,.066,w+th*2.9,.092,.155,lightStone);
   }
   if(door){
    const count=Math.max(6,Math.ceil(w/.18));
    row(count,w,(a,i)=>{
     const l=a-w/(count*2)+.004,r=a+w/(count*2)-.004;
     panel([l,0,.049],[r,0,.049],[r,profile(r)-.006,.049],[l,profile(l)-.006,.049],i%2?boards:oak);
    });
    for(const s of sides){
     const a=w*s*.254;
     for(const v of [.17,.75]){
      box(a,v*bottom,.075,w*.475,.061,.042,iron);
      for(const q of sides)cylStud(a+q*w*.17,v*bottom,.099,.025,0x988266);
     }
     ring(s*w*.109,bottom*.49,.117,.062,.012,brass,8,4,'xy');
    }
    box(0,bottom/2,.069,.035,bottom,.032,timber);
   }
   if(grill||ironwork){
    const cols=ironwork?6:3;
    row(cols,w,(dx)=>{
     const top=profile(dx);
     box(dx,top/2,.066,.023,top,.042,iron);
    });
    row(ironwork?6:3,bottom,(dy)=>box(0,bottom/2+dy,.071,w,.023,.04,iron));
   }
  });
 }
 function cylStud(x,y,z,r,mat){
  rod([x,y,z-.021],[x,y,z+.02],r,mat,5);
 }
 // Basık Bursa kemerinin düz merkez parçası ve dışa açılan iki kavsi.
 function bursaArch(w,h,y,z,thick=.14){
  const point=(u,t)=>{
   const dx=Math.abs(u);
   const v=dx<.62?1:Math.sqrt(Math.max(0,1-((dx-.62)/.38)**2));
   return [u*(w*.5+t),y+v*(h+t),z];
  };
  const a=[-1,-.98,-.91,-.79,-.62,.62,.79,.91,.98,1];
  for(let j=1;j<a.length;j++){
   const l=point(a[j-1],0),r=point(a[j],0),b=point(a[j],thick),c=point(a[j-1],thick);
   const depth=v=>[v[0],v[1],z-.36];
   face(l,r,b,c,j%2?grey:lightStone);
   panel(l,depth(l),depth(r),r,baseStone);
   const top=v=>[v[0],y+h+thick+.14,z-.012];
   const left=[l[0],l[1],z-.012],right=[r[0],r[1],z-.012];
   panel(left,right,top(right),top(left),grey);
   panel(depth(right),depth(left),depth(top(left)),depth(top(right)),grey);
  }
 }
 // Revaklar. Küçük kemerlerde görünen söve ve alt yüzler tek ağda tutulur.
 function gallery(x,y,z,w,h,count,style='plain'){
  const span=w/count,low=style==='bursa',bold=style==='banded';
  const rise=Math.min(low?.58:.96,span*(low?.29:.45));
  const shaft=h-rise-(low?.28:.16),mat=low?grey:stone;
  at(x,y,z,0,()=>{
   for(let i=0;i<=count;i++){
    const t=w*(i/count-.5);
    if(low)box(t,shaft/2,0,.49,shaft,.5,grey);
    else cyl(t,shaft/2,0,.132,shaft,lightStone,8,.114);
    for(const a of [.091,shaft-.091])box(t,a,0,low?.555:.386,.182,low?.56:.386,lightStone);
    if(bold)cyl(t,shaft-.224,0,.163,.094,baseStone,8,.184);
   }
   row(count,w,(dx)=>{
    if(low)at(dx,0,0,0,()=>bursaArch(span-.39,rise,shaft,.219));
    else if(style==='light'){
     // Kemer boşluğunun çevresi, köşe dolgusu ve altı.
     const q=(i,v,t)=>[dx-(span/2-.089+t)*cos(pi*i/8),shaft+(rise+t)*sin(pi*i/8),v];
     for(let i=0;i<8;i++){
      const a=q(i,.132,0),b=q(i+1,.132,0),c=q(i,-.132,0),d=q(i+1,-.132,0);
      const top=p=>[p[0],h,p[2]];
      panel(a,b,top(b),top(a),mat);panel(d,c,top(c),top(d),mat);
      panel(c,d,b,a,baseStone);
      face(q(i,.145,0),q(i+1,.145,0),q(i+1,.145,.084),q(i,.145,.084),i%2?lightStone:baseStone);
     }
    }else{
     p.spandrel(dx,shaft,0,span,rise,.271,mat,bold);
     p.arch(dx,shaft,0,span-.166,rise-.041,.134,.361,lightStone,bold,bold,10);
    }
   });
   box(0,h,0,w+.31,.117,.425,lightStone);
  });
 }
 function steps(x,z,span,start,h,count,run,mat=lightStone){
  row(count,run,(d,i)=>{
   const level=h*(count-i)/count;
   box(x,start+level/2,z+d,span,level,run/count+.001,mat);
  });
 }
 function crenels(x,y,z,len,h=.53,width=.39,mat=stone,red=true){
  const n=Math.max(2,Math.round(len/.977));
  box(x,y+.144,z,len,.293,width,mat);
  row(n,len,(a,i)=>{
   const w=len/n*.59;
   box(x+a,y+.278+h*.5,z,w,h,width,mat);
   box(x+a,y+.292+h,z,w+.048,.079,width+.059,red?brick:lightStone);
  });
 }
 function wall(a,b,height,depth=.53,mat=stone,o={}){
  const [x,z]=a,dx=b[0]-x,dz=b[1]-z,w=Math.hypot(dx,dz);
  at(x+dx*.5,0,z+dz*.5,Math.atan2(-dz,dx),()=>{
   box(0,height/2,0,w+.03,height,depth,mat);
   box(0,.184,0,w,.368,depth+.144,baseStone);
   for(const y of o.bands||[])box(0,y,0,w+.012,.186,depth+.026,brick);
   box(0,height-.067,0,w,.132,depth+.087,baseStone);
   crenels(0,height,.012,w,o.h||.476,.364,mat,o.red!==false);
  });
 }
 // Gerçek, iki yönden açık geçit. Üzerindeki kemer, duvar ve mazgallar ayrıdır.
 function portal(x,z,w,d,h,gap,spring,rise,o={}){
  const mat=o.mat||stone,t=o.th||.182,top=spring+rise+.162;
  if(top>=h)throw new Error('Kapı duvarı kemerden alçak');
  at(x,0,z,0,()=>{
   for(const s of sides){
    const xx=s*(w+gap)/4;
    box(xx,top*.5,0,(w-gap)/2,top,d,mat);
    box(xx,.159,0,(w-gap)/2,.318,d+.099,baseStone);
   }
   p.spandrel(0,spring,0,gap,rise,d,mat,!!o.pointed);
   box(0,(h+top)/2,0,w,h-top,d,mat);
   for(const s of sides)at(0,0,s*d/2,s>0?0:pi,()=>{
    p.arch(0,spring,.054,gap,rise,t,.197,o.arch||lightStone,!!o.stripe,!!o.pointed,12);
    for(const a of sides){
     const xx=a*(gap+t)/2;
     box(xx,spring/2,.071,t,spring,.168,o.frame||lightStone);
     box(xx,spring-.027,.089,t+.174,.125,.249,baseStone);
    }
    if(o.roman){
     for(const a of sides)p.column(a*(gap/2+.447),0,.202,spring,.197);
     const y=spring+rise+t;
     box(0,y+.111,.071,gap+1.51,.227,.274,lightStone);
     for(const side of sides)box(side*(gap/2+.611),spring+rise/2,.083,.186,rise+.17,.235,lightStone);
    }
    if(o.leaves&&s===1)for(const a of sides){
     const yaw=a>0?-pi/2:pi/2;
     at(a*(gap/2-.082),0,-gap*.236,yaw,()=>{
      const h=spring+rise*.15,w=gap*.45;
      box(0,h/2,0,w,h,.104,timber);
      row(7,w,(x,i)=>box(x,h/2,.064,w/7-.013,h,.078,i%2?boards:oak));
      for(const q of [.11,.52,.89]){
       box(0,q*h,.122,w,.103,.049,iron);
       row(5,w,x=>cylStud(x,q*h,.158,.027,0x958875));
      }
     });
    }
   });
   if(o.crown!==false)crenels(0,h,d/2-.182,w,.53,.374,mat,o.red!==false);
  });
 }
 // Duvar örgüsü ve mazgalları cepheye göre hizalanan çokgen burç.
 function turret(x,z,r,h,o={}){
  const n=o.n||16,mat=o.mat||stone;
  polygon(x,0,z,r+.122,.433,n,baseStone,r+.031);
  polygon(x,.406,z,r,h-.406,n,mat);
  for(const y of o.bands||[])polygon(x,y-.087,z,r+.017,.174,n,brick);
  polygon(x,h-.213,z,r+.058,.19,n,baseStone);
  if(o.slits!==false)around(x,0,z,r,n,(i)=>{
   if(i%Math.max(1,Math.round(n/6)))return;
   for(const y of o.windows||[h*.61])opening(0,y,0,.214,.734,{rim:false});
  });
  const exterior=r*cos(pi/n);
  around(x,h-.031,z,r-.115,n,(i,w)=>{
   box(0,.142,0,w+.061,.284,.266,mat);
  });
  const count=o.merlons||Math.max(5,Math.round(tau*r/.911));
  for(let i=0;i<count;i++){
   const a=tau*i/count,t=exterior-.114,w=tau*t/count*.58;
   at(x+t*sin(a),h,z+t*cos(a),a,()=>{
    box(0,.524,0,w,.526,.315,mat);
    box(0,.777,0,w+.034,.085,.357,o.red===false?lightStone:brick);
   });
  }
 }
 // Kaburgalı kurşun kaplama. Renkli kiremit ve hamam ışıkları ayrı uygulanır.
 function cap(x,y,z,r,h,mat=slate,o={}){
  const n=o.n||16,m=o.m||4,trim=o.trim??true;
  const point=(i,j,e=0)=>{
   const a=tau*i/n,t=pi*j/(2*m),rho=(r+e)*cos(t);
   return [x+rho*sin(a),y+(h+e)*sin(t),z+rho*cos(a)];
  };
  cyl(x,y-.051,z,r*1.025,.118,o.rim||mat,n);
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const last=j===m-1;
   const segment=mat===tile?n/4:n,u=i%segment;
   const uv=[[u/segment,j/m],[(u+1)/segment,j/m],[(u+1)/segment,(j+1)/m],[u/segment,(j+1)/m]];
   face(point(i,j),point(i+1,j),point(i+1,j+1),last?null:point(i,j+1),mat,uv,.965+.035*(i%2));
   if(trim&&i%2===0){
    face(point(i-.037,j,.018),point(i+.037,j,.018),point(i+.037,j+1,.018),
         last?null:point(i-.037,j+1,.018),o.seam||0xa3a8a8);
   }
  }
  const apex=y+h;
  if(o.gold){
   cyl(x,apex+.097,z,.092,.195,brass,7,.045);
   sphere(x,apex+.202,z,.075,.075,.075,brass,6,4);
   cyl(x,apex+.278,z,.04,.128,brass,6,0);
  }else if(o.knob)cyl(x,apex+.054,z,.108,.128,o.knob,9,.094);
 }
 function drum(x,y,z,r,h,mat=lightStone,n=12,o={}){
  polygon(x,y,z,r,h,n,mat);
  polygon(x,y+.094,z,r+.033,.144,n,baseStone);
  if(o.band)polygon(x,y+h-.24,z,r+.024,.121,n,brick);
  if(o.windows!==false)around(x,y,z,r,n,(i,w)=>{
   if(o.every&&i%o.every)return;
   const width=Math.min(h*.322,w*.54,.46);
   opening(0,.208,0,width,h-.351,{frame:o.frame||baseStone,th:.058,pointed:o.pointed,rim:o.rim!==false});
  });
  polygon(x,y+h-.111,z,r+.087,.151,n,lightStone);
 }
 function minaret(x,z,base,height,style='brick',size=1){
  const h=height/size;
  at(x,base,z,0,()=>{
   const tilework=style==='tile',mat=style==='stone'?lightStone:brick;
   const n=16,shaft=h-4.416;
   polygon(0,0,0,.594,1.216,8,stone);
   for(const y of [.065,.503,1.067])polygon(0,y,0,.617,.104,8,style==='brick'?brick:baseStone);
   polygon(0,1.21,0,.588,.573,8,lightStone,.409);
   cyl(0,1.784,0,.442,.092,baseStone,n);
   for(let i=0;i<3;i++)cyl(0,1.825+shaft*((i+.5)/3),0,.38,shaft/3,tilework?blue:mat,n);
   if(tilework){
    const stripe=(i,j,t)=>{
     const a=tau*i/n;
     return [.387*sin(a),1.826+shaft*(j+(i%2)*.47+t)/8,.387*cos(a)];
    };
    for(let j=0;j<8;j++)for(let i=0;i<n;i++){
     face(stripe(i,j,0),stripe(i+1,j,0),stripe(i+1,j,.157),stripe(i,j,.157),j%2?0x44bcc2:0xe4c889);
    }
   }
   const y=1.825+shaft;
   cyl(0,y+.077,0,.406,.145,lightStone,n,.518);
   cyl(0,y+.223,0,.527,.151,baseStone,n,.668);
   cyl(0,y+.336,0,.682,.105,lightStone,n);
   around(0,y+.411,0,.61,n,(_,w)=>{
    box(0,.159,0,w+.019,.315,.093,lightStone);
    diamond(0,.169,.048,w*.74,.223,tilework?0x1d7982:0xaa8a62);
   });
   cyl(0,y+.762,0,.677,.081,lightStone,n);
   cyl(0,y+.664,0,.316,.87,tilework?blue:mat,n);
   opening(0,y+.754,.301,.166,.28,{rim:false});
   cyl(0,y+1.13,0,.413,.108,baseStone,n);
   cyl(0,y+1.823,0,.387,1.344,slate,n,0);
   cyl(0,y+2.473,0,.053,.181,brass,6,.021);
   sphere(0,y+2.513,0,.063,.081,.063,brass,6,4);
  },size);
 }
 return {archFace,block,polygon,around,sidesOf,diamond,opening,gallery,steps,crenels,wall,portal,turret,cap,drum,minaret};
}
