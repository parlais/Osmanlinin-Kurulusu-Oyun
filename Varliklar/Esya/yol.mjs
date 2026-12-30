import {PI,TAU,sin,cos,abs,sqrt,pow,max,min,hypot,signs,X,Y,Z,plus,sub,mul,cross,unit,lerp,each,row,around,wood,linen,metal,leather,stone,leaf,straw,oak,dark,grain,edge,ivory,tan,red,petrol,blue,gold,bronze,iron,steel,coal,hide,rope,rug} from './tezgah.mjs';
import {goods} from './carsi.mjs';
// E03 · Kara ve su taşımacılığı. Tekerlek ve makara aynı dingil eksenine oturur.
export function wheels(b){
 const {at,box,beam,rod,ring}=b;
 function wheel(r,depth=.11,spokes=10){
  for(const dx of [-.25,.25])ring(dx>0?oak:grain,[dx*depth,0,0],r-depth*.51,depth*.45,'x',22,r-depth*.51,6);
  rod(iron,[-depth*.52,0,0],[depth*.52,0,0],r,r,24,true);
  for(const s of signs){
   ring(iron,[s*depth*.494,0,0],r-.009,.012,'x',24,r-.009,5);
   rod(steel,[s*depth*.864,0,0],[s*depth*1.117,0,0],r*.122,r*.116,10);
   ring(iron,[s*depth*.845,0,0],r*.192,r*.018,'x',14,r*.192,5);
  }
  rod(oak,[-depth*.89,0,0],[depth*.89,0,0],r*.188,r*.188,12);
  around(spokes,(i,a)=>beam(i%3?grain:oak,[0,.07*cos(a),.07*sin(a)],[0,(r-depth*.54)*cos(a),(r-depth*.54)*sin(a)],depth*.496,r*.123));
 }
 function drum(x,y,z,rad,w){
  rod(oak,[x-w/2,y,z],[x+w/2,y,z],rad,rad,12);
  for(const i of signs)rod(iron,[x+w*.38*i,y,z],[x+w*.46*i,y,z],rad*1.04,rad*1.04,16)
 }
 return {wheel,drum}
}
export function transport(b){
 const {at,box,beam,rod,ball,face,grid,lathe,ring,pipe,rnd,noise,pick}=b;
 const {barrel,sack}=goods(b),{wheel}=wheels(b);
 function vehicle(big){
  const size=big?1.76:1.25,l=big?3.28:1.702,rad=big?.594:.452,y=rad+.172,front=big?1.95:2.21,w=size*.48;
  for(const z of big?[-1.037,1.037]:[-.04]){
   rod(iron,[-w-.23,rad,z],[w+.23,rad,z],.065,.065,10);
   for(const s of signs)at([(w+.154)*s,rad,z],0,()=>wheel(rad,big?.119:.091,big?12:9));
   box(dark,0,rad+.094,z,size+.085,.15,.176,.015)
  }
  each(8,i=>box(i%3?grain:oak,(i-3.5)*size/8,y,0,size/8-.006,.097,l,.009));
  for(const s of signs){
   const x=w*s;
   box(oak,.693*x,y-.115,0,.105,.117,l+.135,.008);
   beam(grain,[.727*x,y-.115,l*.36],[x*.91,y+(big?-.161:.376),front],.078,.091,.011);
   for(const z of big?[-1.599,-.622,.626,1.603]:[-l*.469,l*.47]){
    box(dark,x,y+.333,z,.094,.821,.102,.009);
    box(iron,x,y+.092,z,.101,.083,.11);
    ball(steel,x+s*.055,y+.423,z,.024,.024,.024,7,4)
   }
   each(3,i=>{
    box(i%2?oak:grain,.924*x,y+.146+.168*i,0,.086,.164,l,.009);
    if(big||s===-1)box(i%2?oak:grain,0,y+.145+.162*i,s*(l*.5-.051),size*.87,.159,.074,.009)
   });
   box(dark,.952*x,y+.586,0,.117,.06,l+.078,.006);
  }
  if(!big){
   box(dark,0,y-.082,-l*.415,size,.092,.084);
   for(const s of signs)beam(oak,[w*.721*s,y-.106,-l*.407],[w*.781*s,.013,-l*.416],.065,.073);
   return;
  }
  for(const s of signs){
   for(const t of signs)at([w*.436*s,y+.05,t*.936],.6*s,()=>t>0?sack(false,red,false):barrel(false),1.107);
   at([s*.342,y+.05,0],.2,()=>sack(false,blue,false),1.153);
  }
  const awn=(u,v,offset=0)=>{
   const a=(u-.5)*PI*.918;
   return [.89*sin(a),y+.642+(.79+offset)*cos(a)-.037*sin(3*PI*v)**2+offset,(v-.5)*2.99]
  };
  grid(ivory,20,15,(u,v)=>awn(u,v),true);
  for(const end of [.051,.929])for(const i of [-.022,0,.022])grid(i===0?petrol:red,22,1,(u,v)=>awn(u,end+i+.011*v,.006),true);
  for(const v of [.129,.505,.877]){
   pipe(rope,row(22,(_,u)=>awn(u,v,.021)),.026,6);
   for(const s of signs)rod(rope,[s*.891,y+.784,(v-.5)*2.99],[s*.89,y+.153,(v-.5)*2.99],.022,.02,6);
  }
 }
 function coil(){
  const point=t=>{const a=t*TAU*6.2,r=.154+.128*sin(t*PI);return [r*sin(a),.014+t*.178+.044*cos(PI*t)**2,r*cos(a)]};
  pipe(rope,row(136,(_,u)=>point(u)),.036,8);
  for(const side of signs){
   pipe(side>0?edge:grain,row(255,(_,u)=>{
    const [x,y,z]=point(u),a=TAU*u*59;
    return [x*(1+.133*sin(a)),y+.029*cos(a),z*(1+.133*sin(a))]
   }),.008,4)
  }
  pipe(rope,[[0,.06,.154],[.078,.052,.249],[.144,.04,.278],[.278,.038,.226]],.034);
  for(const i of [-.01,.013,.034])ring(grain,[.211+i,.039,.247],.037,.008,'x',8,.034,4)
 }
 function anchor(){
  rod(iron,[0,.168,0],[0,1.48,0],.084,.045,9);
  ring(iron,[0,1.56,0],.108,.027,'z',16,.113,7);
  box(grain,0,1.285,0,1.105,.146,.162,.034);
  box(iron,0,1.285,0,.123,.188,.186,.016);
  for(const s of signs){
   box(iron,s*.41,1.285,0,.075,.168,.185,.011);
   ball(steel,s*.41,1.292,.097,.02,.021,.018,6);
   pipe(iron,[[0,.17,0],[.153*s,.192,0],[.264*s,.228,0],[.356*s,.31,0],[.446*s,.44,0],[.469*s,.531,0]],t=>.077-.036*t,8);
   const a=[s*.489,.72,0],c=[s*.311,.407,.001],d=[s*.556,.495,.001];
   for(const dir of signs){
    const p=[s*.448,.497,.068*dir];
    face(iron,a,p,c);face(steel,a,d,p);face(iron,c,p,d)
   }
  }
  rod(iron,[0,0,0],[0,.207,0],.007,.119,6)
 }
 return {wagon:()=>vehicle(true),cart:()=>vehicle(false),rope:coil,anchor}
}
