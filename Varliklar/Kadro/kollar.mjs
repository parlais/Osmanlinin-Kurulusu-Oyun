import {clamp,mix,smooth,sampleRows} from './dokum.mjs';

const brass=0xb9894d,leather=0x543122;
const emptyRight=['mihal','evrenos','lala-sahin','bayezid-pasa','candarli-halil','zaganos','kemal-reis','hadim-sinan','idris','barbaros','hurrem','ayse','ali','sinan','yusuf','marko','ester','niko','porter','farmer','sailor','nilufer','suleyman-pasa'];
const emptyLeft=['akca','konur','davud','suleyman-pasa','lala-sahin','timurtas','candarli-ali','bayezid-pasa','turahan','zaganos','gedik-ahmed','hadim-sinan','selma','sinan','yusuf','zehra','archer','porter','student'];
const diff=(a,b)=>a.map((x,i)=>x-b[i]);
const lerp=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
const unit=a=>{const h=Math.hypot(...a)||1;return a.map(x=>x/h)};
const add=(a,b,t)=>a.map((x,i)=>x+t*b[i]);
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];

// El bilekten avuca doğru uzun eksen boyunca kurulur. Parmaklar el boşsa
// aşağı sarkar, tutulacak bir araç varsa ikinci boğumda avuca kıvrılır.
function hand(p,b,s,wrist,grip,raised){
 const {egg,rod,surface}=b;
 const {skin,small}=p;
 const free=(s<0?emptyLeft:emptyRight).includes(p.id);
 const size=p.female?.88:1;
 const D=unit(diff(grip,wrist));
 const palmAxis=raised?[0,0,1]:[s*.73,.1,.69];
 const front=unit(diff(palmAxis,D.map(x=>x*(D[0]*palmAxis[0]+D[1]*palmAxis[1]+D[2]*palmAxis[2]))));
 const across=unit(cross(D,front));
 const at=(u,h,d)=>add(add(add(grip,across,size*u),D,size*h),front,size*d);
 const handRows=[[-31,10,10],[-20,12,11],[-12,16,12],[1,18,12],[7,17,10],[12,13,7]];
 surface(s<0?'leftHand':'rightHand',skin,small?8:12,handRows.length-1,(a,v,j)=>{
  const [h,r,d]=handRows[j],cs=Math.cos(a);
  const [x,y,z]=at(Math.sin(a)*r,h,d*cs+(free?1:3));
  return [x,y,z,p.axis+x,y,smooth(.1,.78,cs)*(free?.83:.4),skin,.96+.045*cs]
 });
 const tint=p.female?0xca936b:0xb87d56;
 for(let i=0;i<4;i++){
  const u=(i-1.5)*7.4,h=[17,21,20,15][i];
  const a=at(u,5,free?3:6),m=at(u*.98,free?h:15,free?4:4);
  const end=at(u*.89,free?h+8:12,free?-2:-6);
  rod(a,m,4.5*size,tint,.86,small?4:6);
  rod(m,end,3.95*size,tint,.71,small?4:6);
  if(!small)egg(...end,2.8,2.6,2.9,tint,null,5);
 }
 // Başparmak, kavramada diğer dört parmağın karşısına gelir.
 const side=raised?s:-s;
 const thumb1=at(side*13,-11,1),thumb2=at(side*19,-3,-2);
 rod(thumb1,thumb2,6.3*size,tint,.91,6);
 rod(thumb2,at(side*(free?17:9),9,free?-4:-9),5.7*size,tint,.73,6);
}

export function arms(p,b){
 const {surface,egg,rod}=b;
 const {small,shoulder:O,shoulderTop:S}=p;
 for(const s of [-1,1]){
  const grip=s<0?p.left:p.right;
  const [gx,gy,gz]=grip;
  const raised=gy<390||Math.abs(gx)<O*.94;
  const wrist=raised?[gx+s*20,gy-4,gz-14]:[gx+s*2,gy-23,gz-7];
  const elbow=[s*(O+20+(raised?2:0)),raised?Math.min(S+162,gy-10):S+144,raised?19:2];
  const arm0=[s*(O*.67),S+18,-1];
  const arm1=[s*(O*.89),S+39,0];
  const path=[
    arm0,arm1,lerp(arm1,elbow,.41),lerp(arm1,elbow,.78),
    lerp(arm1,elbow,.92),elbow,lerp(elbow,wrist,.11),
    lerp(elbow,wrist,.22),lerp(elbow,wrist,.44),lerp(elbow,wrist,.65),
    lerp(elbow,wrist,.86),lerp(elbow,wrist,.96),wrist
  ];
  // Sarılı gömlek yeninde dirsekten sonra çıplak ön kol, bol kaftanda
  // ise geniş dış kumaşın altında ince bir gömlek manşeti görünür.
  const widths=p.rolled?[6,26,32,31,37,38,29,24,24,20,16,14,13]:
    p.loose?[5,27,34,37,38,39,40,41,43,44,33,21,18]:
    p.mail?[5,28,33,35,36,32,28,26,24,21,19,20,17]:
    [6,28,31,29,32,34,32,28,26,24,22,23,18];
  const bracer=p.mail||['mihal','archer','turahan','evrenos'].includes(p.id);
  const scale=p.female?.9:1;
  const frames=path.map((q,j)=>{
   const D=unit(diff(path[Math.min(j+1,path.length-1)],path[Math.max(j-1,0)]));
   const X=unit([D[1],-D[0]*(j<2?.52:1),0]);
   const Z=unit(cross(X,D));
   return [X,Z]
  });
  function contour(a,j,extra=0){
   const [R,F]=frames[j];
   const f=1.45*Math.sin(a*5+j*.78)+1.5*Math.cos(a*3-j*.43);
   const w=(widths[j]+extra+f)*scale;
   return add(add(path[j],R,Math.sin(a)*w),F,Math.cos(a)*w*1.15)
  }
  const forearmTone=p.rolled?p.skin:bracer?leather:p.sleeve;
  surface(s<0?'armL':'armR',p.sleeve,small?10:16,path.length-1,(a,v,j)=>{
   const [x,y,z]=contour(a,j);
   const cs=Math.cos(a);
   const ink=bracer?7:p.rolled?6:12;
   const color=j>=ink?forearmTone:p.sleeve;
   const tx=p.axis+mix(path[j][0],x,.73);
   const ty=mix(path[j][1],y,.77);
   const w=raised&&j>6?.77:1;
   return [x,y,z,tx,ty,smooth(-.08,.6,cs)*w,color,1-.077*Math.sin(a*5+v)]
  });
  for(const j of (p.rolled?[4]:p.mail?[4,10]:p.loose?[8]:[10])){
   const color=p.rolled?p.sleeve:p.mail?0x84603d:small?p.sash:brass;
   const radius=p.rolled?3:1.55;
   surface(null,color,small?10:16,1,(a,v)=>{
    const [x,y,z]=lerp(contour(a,j,radius),contour(a,j+1,radius),v*(p.rolled?.79:.36));
    return [x,y,z,0,0,0,color,v?.81:1.05]
   })
  }
  hand(p,b,s,wrist,grip,raised)
 }
}
