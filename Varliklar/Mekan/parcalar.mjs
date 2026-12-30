// M01–M06 paftalarından ortaklaşan yapı öğeleri. Kemer ve revakların
// içi gerçekten açıktır. Öndeki kapıların arkasına düz duvar eklenmez.
import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,scarlet,teal,rug,brick,slate,brass,iron,umber,black,cream} from './geometri.mjs';
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
export function pieces(k){
 const {at,box,face,panel,beam,rod,cyl,sphere,ring,pick,rnd}=k;
 // Eğim düzlemine döşenen kiremitlerin sıraları, kırma çatının dar
 // mahyasına doğru sıkışmasın. UV adalarını eğik kenarlarda kırp.
 function roofSurface(a,b,c,d,mat){
  const width=Math.hypot(...a.map((v,j)=>v-b[j]));
  const ridge=d?Math.hypot(...d.map((v,j)=>v-c[j])):0;
  const inset=(width-ridge)/2;
  const axis=a.map((v,j)=>(b[j]-v)/width);
  const slope=a.map((v,j)=>(d??c)[j]-v-inset*axis[j]);
  const height=Math.hypot(...slope);
  const point=([u,v])=>a.map((p,j)=>p+u*axis[j]+slope[j]*v/height);
  const tileSize=mat?.size||3.3;
  const outline=[[0,0],[width,0],[width-inset,height]];
  if(d)outline.push([inset,height]);
  function clipped(poly,axis,limit,sign){
   const result=[];
   for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length];
    const sa=(a[axis]-limit)*sign,sb=(b[axis]-limit)*sign;
    if(sa>=-1e-8)result.push(a);
    if((sa< -1e-8&&sb>1e-8)||(sa>1e-8&&sb< -1e-8))
     result.push(a.map((v,j)=>v+(b[j]-v)*sa/(sa-sb)));
   }
   return result;
  }
  for(let i=0;i<width-1e-7;i+=tileSize)for(let j=0;j<height-1e-7;j+=tileSize){
   let poly=clipped(clipped(outline,0,i,1),0,i+tileSize,-1);
   poly=clipped(clipped(poly,1,j,1),1,j+tileSize,-1);
   for(let k=1;k+1<poly.length;k++){
    const tri=[poly[0],poly[k],poly[k+1]];
    const uv=tri.map(([u,v])=>[(u-i)/tileSize,(v-j)/tileSize]);
    face(...tri.map(point),null,mat,uv);
   }
  }
 }
 function roof(x,y,z,w,d,h,hip=.5,col=tile){
  const a=x-w/2,b=x+w/2,f=z+d/2,r=z-d/2,run=w*hip;
  const left=[x-run,y+h,z],right=[x+run,y+h,z];
  const q=[[a,y,f],[b,y,f],[b,y,r],[a,y,r]];
  for(let i=0;i<4;i++)beam(q[i],q[(i+1)%4],.13,timber);
  for(let i of [0,2]){
   const l=q[i],v=q[i+1],u=i===0?right:left,t=i===0?left:right;
   roofSurface(l,v,u,run>0?t:null,col);
  }
  for(const side of [-1,1]){
   const point=side<0?left:right,l=q[side<0?3:1],v=q[side<0?0:2];
   if(hip<.5)roofSurface(l,v,point,null,col);
   else {
    const shift=([a,b,c])=>[a-side*.29,b-.03,c];
    face(shift(l),shift(v),shift(point),null,plaster,[[0,0],[1,0],[.5,1]]);
    beam([point[0]-side*.277,y,z],shift(point),.118,oak);
   }
   rod(l,point,.078,0xad5030,6);rod(v,point,.078,0xad5030,6);
  }
  if(run>0){
   const n=Math.ceil((2*run+.16)/.438),len=(2*run+.16)/n;
   for(let j=0;j<n;j++){
    const a=left[0]-.08+len*j;
    rod([a,y+h+.025,z],[a+len+.005,y+h+.025,z],.119,j%3?0xb65932:0xb8552e,8,.096);
   }
  }
 }
 function lean(x,y,z,w,d,h,mat=tile){
  const l=x-w/2,r=x+w/2,f=z+d/2,b=z-d/2;
  panel([l,y,f],[r,y,f],[r,y+h,b],[l,y+h,b],mat);
  box(x,y-.065,f,w,.12,.12,timber);
  for(const xx of [l,r])beam([xx,y,f],[xx,y+h,b],.105,oak);
 }
 function frame(x,y,z,w,d,h,mat=plaster){
  box(x,y+h/2,z,w,h,d,mat);
  for(const yy of [y+.08,y+h-.085])box(x,yy,z,w+.124,.17,d+.126,oak);
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const xx=x+sx*(w/2-.047),zz=z+sz*(d/2-.047);
   box(xx,y+h/2,zz,.194,h,.194,timber);
   if(h>1.7)for(const a of [true,false]){
    const ax=a?0:sx*.91,az=a?sz*.91:0;
    beam([xx-ax,y+h-.12,zz-az],[xx,y+h-1.03,zz],.16,oak);
   }
  }
 }
 function window(x,y,z,w=.75,h=1.08,shutter=false,light=false){
  box(x,y,z,w+.13,h+.14,.085,timber);
  box(x,y,z+.052,w,h,.055,light?0xefa550:black);
  for(let i=1;i<4;i++)box(x+w*(i/4-.5),y,z+.088,.038,h,.034,0xaf7a44);
  for(let i=1;i<4;i++)box(x,y+h*(i/4-.5),z+.09,w,.042,.036,0x966038);
  for(let s of [-1,1]){
   box(x,y+s*(h/2+.071),z+.078,w+.26,.107,.214,oak);
   if(shutter){
    const xx=x+s*w*.839;
    box(xx,y,z+.055,w*.5,h+.077,.087,shutter);
    for(const k of [-1,1])box(xx,y+k*h*.277,z+.106,w*.489,.05,.026,iron);
   }
  }
 }
 function door(x,y,z,w=1.24,h=2.07,braced=false,dbl=false){
  box(x,y+h/2,z,w+.175,h+.09,.18,umber);
  const n=Math.ceil(w/.195);
  for(let i=0;i<n;i++)box(x+w*((i+.5)/n-.5),y+h/2,z+.092,w/n-.009,h,.074,i%2?boards:oak);
  for(const sign of [-1,1]){
   box(x+sign*(w/2+.067),y+h/2,z+.134,.13,h+.095,.241,timber);
   box(x,y+h*(.5+sign*.305),z+.15,w,.093,.07,braced?timber:iron);
   if(braced)beam([x,y+.194*h,z+.167],[x+sign*(w/2-.054),y+.805*h,z+.167],.087,oak);
  }
  box(x,y+h+.082,z+.126,w+.44,.173,.296,oak);
  if(dbl)box(x,y+h/2,z+.167,.048,h,.04,umber);
  for(const off of dbl?[-w*.106,w*.106]:[w*.303]){
   rod([x+off,y+h*.48,z+.143],[x+off,y+h*.48,z+.24],.079,iron,8);
   ring(x+off,y+h*.48-.077,z+.247,.079,.015,brass,10,4,'xy');
  }
 }
 function arch(x,y,z,w,rise,thick,depth,mat=lightStone,stripe=false,pointed=false,count=12){
  // Parçalı kemer. Aynı kesitin dış ve iç eğrileri farklı yarıçaplı.
  const q=(i,d,dz)=>{
   const a=pi*i/count;
   return [x-(w/2+d)*cos(a),y+(rise+d)*sin(a)*(pointed?1-.29*Math.abs(cos(a)):1),z+dz];
  };
  for(let i=0;i<count;i++){
   const f=depth/2,b=-f,c=stripe&&i%2?brick:mat;
   const a=q(i,0,f),v=q(i+1,0,f),u=q(i+1,thick,f),l=q(i,thick,f);
   const e=q(i,0,b),p=q(i+1,0,b),s=q(i+1,thick,b),t=q(i,thick,b);
   const uv=[[.08,.11],[.22,.11],[.22,.26],[.08,.26]];
   face(a,v,u,l,c,uv,i%2?.94:1);face(p,e,t,s,c,uv);
   panel(e,p,v,a,c,.83);panel(l,u,s,t,c);
   if(!i)panel(e,a,l,t,c);if(i===count-1)panel(v,p,s,u,c);
  }
 }
 function spandrel(x,y,z,w,rise,depth,mat=stone,pointed=false){
  for(let i=0;i<12;i++){
   const q=(j,d,top)=>{
    const a=pi*j/12;
    return [x-w/2*cos(a),y+(top?rise+.162:rise*sin(a)*(pointed?1-.29*Math.abs(cos(a)):1)),z+d];
   };
   const f=depth/2;
   for(const s of [-f,f]){
    const a=q(i,s,false),b=q(i+1,s,false);
    const uv=j=>[(j+0.5)/13,.1],upper=(j,t)=>[(j+.5)/13,.1+(t[1]-y)/3];
    face(a,b,q(i+1,s,true),q(i,s,true),mat,[upper(i,a),upper(i+1,b),[uv(i+1)[0],.1+rise/3+.054],[uv(i)[0],.1+rise/3+.054]]);
   }
   panel(q(i,-f,false),q(i+1,-f,false),q(i+1,f,false),q(i,f,false),mat,.77);
  }
 }
 function column(x,y,z,h,r=.175){
  box(x,y+.126,z,r*2.96,.252,r*2.96,baseStone);
  cyl(x,y+h/2,z,r,h-.23,lightStone,9,r*.88);
  for(const yy of [y+.275,y+h-.247])cyl(x,yy,z,r*1.242,.123,lightStone,10);
  box(x,y+h-.08,z,r*2.73,.16,r*2.73,lightStone);
 }
 function arcade(x,y,z,w,h,count,pointed=true){
  const span=w/count,r=Math.min(.87,span*.38),s=h-r-.174,th=.15,depth=.28;
  for(let i=0;i<=count;i++)column(x-w/2+i*span,y,z,s,.145);
  for(let i=0;i<count;i++){
   const u=x-w/2+span*(i+.5);
   spandrel(u,y+s,z,span,r,depth,stone,pointed);
   arch(u,y+s,z,span-.18,r-.061,th,depth+.09,lightStone,false,pointed,10);
  }
  box(x,y+h,z,w+.27,.14,.45,baseStone);
 }
 function dome(x,y,z,r,h,gold=true){
  const n=24,m=6;
  cyl(x,y+.11,z,r*.98,.224,baseStone,16);
  cyl(x,y+.248,z,r*1.03,.064,slate,24);
  const q=(i,j,ext=0)=>{
   const a=tau*i/n,t=pi*j/(2*m);
   return [x+(r+ext)*sin(a)*cos(t),y+.28+(h+ext)*sin(t),z+(r+ext)*cos(a)*cos(t)];
  };
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const l=q(i,j),v=q(i+1,j),u=q(i+1,j+1),t=q(i,j+1);
   const uv=[[i/n,j/m],[(i+1)/n,j/m],[(i+1)/n,(j+1)/m],[i/n,(j+1)/m]];
   face(l,v,u,j===m-1?null:t,slate,uv);
   if(i%2===0)face(q(i-.036,j,.018),q(i+.036,j,.018),q(i+.036,j+1,.018),j===m-1?null:q(i-.036,j+1,.018),0xa0a4a4);
  }
  if(gold){
   cyl(x,y+h+.389,z,.16,.219,brass,10,.045);
   sphere(x,y+h+.537,z,.11,.11,.11,brass);
   cyl(x,y+h+.722,z,.066,.23,brass,7,0);
  }
 }
 function pennant(x,y,z,height,size=1,color=scarlet){
  cyl(x,y+height/2,z,.046,height,oak,7);sphere(x,y+height,z,.085,.119,.085,brass);
  const edge=(i,t)=>[x+size*i/8,y+height-.124-size*(.547*t+i*.025+.05*sin(.87*i)-.09*t*i/8),z+size*.129*sin(.97*i)];
  for(let i=0;i<8;i++)face(edge(i,1),edge(i+1,1),edge(i+1,0),edge(i,0),color,[[i/8,0],[(i+1)/8,0],[(i+1)/8,1],[i/8,1]]);
 }
 function barrel(x,y,z,s=1){
  at(x,y,z,0,()=>{
   cyl(0,.254,0,.328,.508,boards,10,.397);cyl(0,.737,0,.397,.462,boards,10,.328);
   for(const p of [.097,.513,.887])cyl(0,p,0,p===.513?.414:.357,.064,iron,10);
  },s);
 }
 function sack(x,y,z,s=1){
  at(x,y,z,0,()=>{
   cyl(0,.34,0,.327,.68,linen,8,.385);cyl(0,.798,0,.385,.25,linen,8,.129);
   cyl(0,.961,0,.121,.173,linen,8,.187);ring(0,.922,0,.143,.024,0x8c6034,8);
  },s);
 }
 function pot(x,y,z,s=1,mat=0x994826){
  at(x,y,z,0,()=>{
   const profile=[[.18,0],[.285,.106],[.339,.354],[.293,.506],[.129,.635],[.152,.745]];
   for(let j=1;j<profile.length;j++){
    const [a,b]=profile[j-1],[c,d]=profile[j];
    cyl(0,(d+b)/2,0,a,d-b,mat,10,c);
   }
   cyl(0,.76,0,.179,.06,mat,10);cyl(0,.793,0,.124,.009,black,10);
  },s);
 }
 function crate(x,y,z,s=1){
  at(x,y,z,0,()=>{
   box(0,.41,0,1,.82,.814,boards);
   for(let i of [-1,1]){
    box(0,.41+i*.358,0,1.05,.09,.9,oak);
    box(i*.46,.41,0,.083,.81,.919,oak);
    beam([-.412,.093,i*.432],[.412,.74,i*.432],.079,oak);
   }
  },s);
 }
 function table(x,y,z,w,d,h=.78){
  box(x,y+h-.062,z,w,.124,d,boards);
  for(let i of [-1,1])for(let j of [-1,1])box(x+i*(w/2-.105),y+h/2-.047,z+j*(d/2-.087),.1,h-.094,.1,oak);
 }
 function awning(x,y,z,w,d,col){
  const n=5,q=(u,t)=>[x+(u-.5)*w,y+.621*(1-t)-.196*sin(t*pi),z+(t-.5)*d];
  for(let i=0;i<9;i++){
   const left=i/9,right=(i+1)/9,mat=i%2===1?col:linen;
   for(let j=0;j<n;j++)panel(q(left,(j+1)/n),q(right,(j+1)/n),q(right,j/n),q(left,j/n),mat);
   const [a,b,c]=q(left,1),[r]=q(right,1);
   box((a+r)/2,b-.091,c,w/9,.182,.023,mat);
   for(let f=0;f<3;f++)cyl(a+(f+.5)*w/27,b-.225,c,.011,.093,mat,4);
  }
  for(const sx of [-1,1])box(x+sx*(w/2-.06),y/2,z+d/2-.064,.091,y+.13,.091,oak);
  box(x,y-.04,z+d/2-.066,w+.16,.091,.104,oak);
 }
 function stall(x,z,w,col,textile=false){
  at(x,0,z,0,()=>{
   for(const s of [-1,1])box(s*(w/2-.065),1.465,-.774,.111,2.93,.111,oak);
   box(0,2.858,-.773,w+.11,.108,.143,timber);
   awning(0,2.25,0,w,1.63,col);
   table(0,0,0,w-.135,1.08);
   if(textile){
    box(-.18,.799,0,w*.41,.027,1.148,rug);box(-.18,.546,.561,w*.41,.534,.028,rug);
    for(let j=0;j<5;j++){
     const xx=.32+(j%3)*.277,yy=.951+Math.floor(j/3)*.239;
     rod([xx,yy,-.476],[xx,yy,.522],.131,[scarlet,teal,linen,0xb8802d,rug][j],8);
     rod([xx,yy,.516],[xx,yy,.539],.072,cream,8);
    }
   }else{
    for(let i=0;i<3;i++){
     const xx=(i-1)*w*.293;
     cyl(xx,.88,0,w*.104,.223,0xa76c2a,10,w*.128);
     ring(xx,.981,0,w*.125,.02,0xd8a861,10);
     for(let j=0;j<12;j++){
      const a=tau*j/7,r=j<7?w*.079:j<11?w*.04:0;
      sphere(xx+r*cos(a),.989+(j<7?0:j<11?.095:.197),r*sin(a),.107,.107,.107,[0x8b952e,0xb73c21,0xe6a933][i],5,3);
     }
    }
   }
  });
 }
 function chimney(x,y,z,w,h){
  box(x,y+h/2,z,w,h,w,stone);
  box(x,y+h-.2,z,w+.115,.128,w+.115,brick);
  box(x,y+h-.038,z,w+.169,.103,w+.169,baseStone);
  box(x,y+h+.016,z,w*.722,.019,w*.722,black);
 }
 function oven(x,y,z,w,h,arched=true){
  box(x,y+h*.48,z,w,h*.96,1.188,brick);
  box(x,y+.296,z+.628,w+.136,.585,.46,baseStone);
  box(x,y+.518,z+.701,w*1.08,.124,.681,stone);
  box(x,y+.86,z+.614,w*.691,.648,.046,black);
  if(arched){
   const sw=w*.69;
   for(let i=0;i<10;i++){
    const pt=j=>[x+sw/2*cos(pi*j/10),y+1.15+sw*.39*sin(pi*j/10),z+.634];
    face([x,y+1.118,z+.633],pt(i),pt(i+1),null,black);
   }
   arch(x,y+1.15,z+.682,sw,sw*.39,.133,.179,baseStone,false,false,10);
  }
  for(let j=0;j<9;j++){
   const a=rnd()*.42+.123,xx=x+(j-4)*.064;
   cyl(xx,y+.592+a/2,z+.703+rnd()*.093,.091,a,pick([0xf79819,0xe95613,0xffbf35]),5,0);
  }
 }
 function fence(x0,z0,x1,z1,n,height=1.13){
  for(let i=0;i<=n;i++)box(x0+(x1-x0)*i/n,height/2,z0+(z1-z0)*i/n,.133,height,.133,oak);
  for(const y of [height*.31,height*.84])beam([x0,y,z0],[x1,y,z1],.104,boards);
 }
 function scroll(x,y,z,s=1){
  at(x,y,z,0,()=>{
   box(0,.44,0,.441,.19,.355,timber);
   for(const a of [-1,1]){
    beam([0,0,a*.219],[0,.611,-a*.296],.095,boards,.379);
    panel([-.24,.641,a*.312],[.24,.641,a*.312],[.24,.51,0],[-.24,.51,0],plaster);
   }
  },s);
 }
 return {roof,lean,frame,window,door,arch,spandrel,column,arcade,dome,pennant,barrel,sack,pot,crate,table,awning,stall,chimney,oven,fence,scroll};
}
