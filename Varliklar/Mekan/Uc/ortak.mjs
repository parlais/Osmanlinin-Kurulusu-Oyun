// U01–02. İki kesimde ortak taş örgüleri, kayalıklar, su ve minare.
import {stone,baseStone,lightStone,oak,brick,tile,slate,brass,black} from '../geometri.mjs';
const {PI:pi,sin,cos,ceil,hypot}=Math,tau=2*pi;
export function frontierParts(k,p,h,e,s){
 const {at,box,face,panel,beam,rod,cyl,sphere,rnd,pick}=k;
 const {arch}=p;
 const {archWindow,both}=h;
 const {honey,pale,edge}=s;
 const local={...stone,size:1.811,tint:0xd2c7b4,base:0xae9778};
 const fort={...stone,size:2.18,tint:0xf6ebd6,base:0xcdb499};
 const granit={...stone,size:1.686,tint:0xbab6ae,base:0x9e927e};
 const shell={...lightStone,size:2.146,tint:0xfff4d4};
 const clay={...brick,size:2.146,tint:0xe9af8f,base:0xa46549};
 const ochre={...tile,size:2.738,tint:0xe5c6ab,base:0xb05c38};
 const colors=[0x9d886d,0xb39c7f,0xac9374,0xb29f85,0xa6957e];
 function boulder(x,z,y,w,d,H,mat,angle=0,n=6){
  const seed=rnd()*tau;
  const points=[];
  for(let i=0;i<n;i++){
   const a=tau*i/n+seed+.113*rnd(),r=.387+rnd()*.169;
   const pos=(k,h,dx=0)=>[x+w*(r*k*sin(a)+dx),y+h*H,z+d*r*k*cos(a)];
   points.push([pos(1,0),pos(.8+.281*rnd(),.396+.214*rnd(),angle*.57),pos(.418+.228*rnd(),.84+.16*rnd(),angle)]);
  }
  for(let i=0;i<n;i++){
   const a=points[i],b=points[(i+1)%n];
   for(let j=0;j<2;j++)panel(a[j],b[j],b[j+1],a[j+1],mat||pick(colors));
   face(a[2],b[2],[x+angle*w,y+H,z],null,mat||pick(colors));
  }
 }
 // Üst kenar ve dış etek aynı radyal çizgileri paylaşır. Aradaki kırık
 // yüzeyler kale zemininin altını kapatır. Yer yer doğal çatlak bırakılır.
 function hill(points,H,skirt,detail=1,flat=local){
  const rim=[];
  for(let j=0;j<points.length;j++){
   const [x,z]=points[j],[u,v]=points[(j+1)%points.length],n=ceil(hypot(x-u,z-v)/.817);
   for(let i=0;i<n;i++)rim.push([x+(u-x)*i/n,z+(v-z)*i/n]);
  }
  const rows=rim.map(([x,z],j)=>{
   const l=hypot(x,z);
   const q=(offset,y,shift=0)=>[x+(x*offset+z*shift)/l,y,z+(z*offset-x*shift)/l];
   const amp=skirt*(.769+.226*rnd()),seam=.122*sin(j*.71);
   return [q(amp,0),q(amp*(.534+.29*rnd()),H*(.127+.181*rnd()),seam),
    q(amp*(.211+.321*rnd()),H*(.514+.222*rnd()),seam-.048),q(amp*.121,H*.94,.045),q(0,H)];
  });
  for(let i=0;i<rows.length;i++){
   const a=rows[i],b=rows[(i+1)%rows.length];
   const light=.861+rnd()*.149;
   for(let j=0;j<4;j++){
    const shade=[.83,.891,.969,1][j]*light,col=colors[(i+j)%colors.length];
    face(a[j],b[j],a[j+1],null,col,undefined,shade);
    face(b[j],b[j+1],a[j+1],null,col,undefined,shade*.963);
   }
   face(a[4],b[4],[0,H,0],null,flat,[[.24,.099],[.484,.099],[.542,.83]]);
   if(i%3===1&&detail){
    const [x,y,z]=a[0];
    boulder(x,z,0,.457+rnd()*.702,.567+rnd()*.497,H*(.193+.317*rnd()),null,-.166*x/hypot(x,z),5);
    if(i%2===0){
     sphere(a[1][0],Math.max(.204,a[1][1]),a[1][2],.342,.204,.386,0x696a39,6,3);
     sphere(a[1][0]+.237,Math.max(.173,a[1][1]+.066),a[1][2],.226,.173,.251,0x777543,5,3);
    }
   }
  }
 }
 // Dışa taşan burçların kenarları, tabana doğru genişleyen dörtgen
 // temelle kayalığa oturur. Basamak aralarındaki doğal kaya yerinde kalır.
 function footing(x,z,H,w,d){
  const band=H*.25;
  for(let j=0;j<4;j++){
   const pad=.156*j+.119;
   box(x,H-band*(j+.5),z,w+pad,band,d+pad,j===0?baseStone:granit);
  }
 }
 function walk(a,b,H){
  const dist=hypot(a[0]-b[0],a[1]-b[1]),n=ceil(H/.249);
  at((a[0]+b[0])/2,0,(a[1]+b[1])/2,-Math.atan2(b[1]-a[1],b[0]-a[0]),()=>{
   box(0,H*.495,.431,dist+.106,H*.99,.869,granit);
   h.steps(0,0,.857,dist,H,n,.208,local);
   for(let t of [-1,1])for(let i=0;i<n;i+=3){
    const y=H*(n-i)/n+.18;
    box(t*(dist/2+.036),y/2,1.158+i*.208,.186,y,.611,baseStone);
   }
  });
 }
 // Yüzeyin önünde tek tek okunan taşlar ve düzensiz derzler.
 function patches(x,y,z,w,H,n,colors=[fort,local,baseStone]){
  for(let j=0;j<n;j++){
   const l=.217+rnd()*.369,h=.111+rnd()*.151;
   const a=x+(rnd()-.5)*(w-l),b=y+rnd()*(H-h);
   const uv=[[.033,.081],[.153,.081],[.149,.177],[.034,.177]];
   face([a-l*.52,b,z],[a+l*.46,b+.01,z],[a+l*.527,b+h,z],[a-l*.422,b+h-.027,z],pick(colors),uv,.837+.162*rnd());
  }
 }
 function turret(x,z,w,d,H,n=3,mat=local,roofed=false){
  box(x,H*.5,z,w,H,d,mat);
  box(x,.201,z,w+.091,.402,d+.087,baseStone);
  both(x,z,w,d,(L,t,side)=>{
   archWindow(0,H*.679,.014,.267,.742,brick);
   box(0,H*.341,.019,.119,.372,.068,black);
   patches(0,.671,.009,L,.481*H,7);
   for(let j=0;j<n;j++){
    const u=L*((j+.5)/n-.5);
    box(u,H-.351,.046,.166,.446,.177,baseStone);
   }
  });
  box(x,H-.735,z,w+.067,.124,d+.069,brick);
  box(x,H-.067,z,w+.235,.236,d+.225,shell);
  if(roofed)p.roof(x,H+.062,z,w+.412,d+.394,1.161,.054,ochre);
  else h.crenels(x,z,H+.297,w+.183,d+.147,n,n,.498);
 }
 function wall(a,b,H,w=.633,band=true,mat=local){
  edge(a,b,L=>{
   box(0,H/2,0,L+.073,H,w,mat);
   box(0,H-.108,0,L+.087,.171,w+.114,baseStone);
   if(band){
    for(const h of [.531,.564])box(0,H*h,0,L+.067,.091,w+.061,brick);
   }
   const n=ceil(L/.938);
   for(let i=0;i<n;i++){
    const x=L*((i+.5)/n-.5);
    box(x,H+.218,w*.099,L*.539/n,.489,w*.659,mat);
    box(x,H+.488,w*.1,L*.578/n,.076,w*.729,pale);
   }
  });
 }
 // Tek şerefenin altında mukarnas, üstünde nişli kafes ve sivri külah.
 function minaret(x,z,H,r=.484,mat=fort){
  const base=.258*H,wall=.704*H,cap=.85*H;
  box(x,base*.5,z,r*2.678,base,r*2.678,mat);
  box(x,.199,z,r*2.893,.397,r*2.894,baseStone);
  box(x,base-.134,z,r*2.796,.266,r*2.796,pale);
  cyl(x,base+.28,z,r*1.757,.629,mat,8,r);
  const span=(wall-base-.48)/3;
  for(let j=0;j<3;j++)cyl(x,base+.48+span*(j+.5),z,r*(1-j*.045),span,mat,16,r*(.955-j*.045),false);
  for(let y of [base+.716,wall-.648])cyl(x,y,z,r*1.113,.119,pale,16);
  cyl(x,wall-.321,z,r*.88,.637,baseStone,16,r*1.741);
  for(let j=0;j<16;j++)at(x,wall,z,tau*j/16,()=>{
   beam([0,-.644,r*.927],[0,-.054,r*1.649],.12,pale,.146);
   box(0,-.172,r*1.456,.171,.193,.26,mat);
  });
  cyl(x,wall+.057,z,r*1.873,.168,pale,16);
  cyl(x,wall+.437,z,r*1.643,.639,mat,16,r*1.643,false);
  cyl(x,wall+.789,z,r*1.788,.119,pale,16);
  for(let j=0;j<16;j++)at(x,wall,z,tau*(j+.5)/16,()=>{
   archWindow(0,.238,r*1.627,.147,.347,baseStone);
   beam([-.31*r,.128,r*1.652],[-.31*r,.776,r*1.652],.051,lightStone);
  });
  cyl(x,(cap+wall)/2,z,r*.734,cap-wall,mat,16);
  cyl(x,cap,z,r*1.024,.127,baseStone,16);
  s.facetRoof(x,cap+.028,z,r*1.042,H-cap,12,slate);
  h.finial(x,H,z,.713);
 }
 function water(x,y,z,w,d,count,cistern=false){
  const dark=cistern?0x276964:0x326b70,body=cistern?0x38776d:0x367b81;
  box(x,y*.484,z,w,y*.968,d,dark);
  const m=ceil(w/.924),n=ceil(d/.899);
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){
   const q=(a,b)=>[x+w*((i+a)/m-.5),y,z+d*((j+b)/n-.5)];
   face(q(0,0),q(1,0),q(1,1),q(0,1),body,undefined,.928+.072*rnd());
  }
  for(let i=0;i<count;i++){
   const a=x+(rnd()-.5)*(w-1.218),b=z+(rnd()-.5)*(d-.234),l=.12+.438*rnd();
   const t=.012+.051*rnd(),v=y+.004+.004*rnd(),c=pick([0x89b1a4,0x528f88,0x477a76,0x6fa69e]);
   face([a-l,v,b],[a+.192*l,v,b+t],[a+l,v,b-.037],[a+.082*l,v,b-t],c);
  }
 }
 return {local,fort,granit,shell,clay,ochre,boulder,hill,footing,walk,patches,turret,wall,minaret,water};
}
