// Frontal registration fixes feature spacing. The measured profile fixes
// brow, nasal bridge, lip and chin depth independently for every period.
function effigy(S,data,im){
 const {f,s,t,round=0,young=0,cap=.21,gaunt=0}=data;
 const [cx,ey,pup,nose,lip,chin,half,tilt]=f;
 const [ear,sy,brow,tip,ty,lab,ly,jaw,jy,earline]=s;
 const D=pup/90,P=(sy-jy)/(ey-chin)*D,W=half/D;
 const zS=(brow-ear)/142,Z=(x)=>(x-ear)/zS;
 const base=(nose-ey)/D,lips=(lip-ey)/D,low=(chin-ey)/D;
 const sideY=y=>y<=0?sy+y*P:y<base?sy+(ty+8*P-sy)*y/base:y<lips?tween(ty+8*P,ly,(y-base)/(lips-base)):ly+(jy-ly)*(y-lips)/(low-lips);
 const frontY=y=>ey+D*y;
 const frontX=(x,y)=>cx+D*x+tilt*sm(-12,low,y);
 const [top,radius,fore,rim,back,peak,stop,sfore,nape]=t;
 const forward=Z(tip),atLips=Z(lab),atJaw=Z(jaw);
 // Taper the jaw towards the chin. Rounder sitters keep more of it.
 const J=.05*round-.035*young;
 // radius, posterior, front plane, central projection, breadth of projection
 const sections=[
  [-148,.5,0,2,0,15],[-122,W*.85,-103,96,0,17],
  [-74,W*1.01,-122,139,0,19],[-46,W*1.036,-120,141,1,20],
  [-26,W*1.04,-121,141,2,21],[-14,W*1.021,-122,138,4,16],
  [-3,W*1.007,-122,133,8,14],[12,W*1.013,-121,133,14,13],
  [.44*base,W*1.01,-117,135,(forward-135)*.59,13.4],
  [.66*base,W,-109,135,(forward-135)*.88,16.7],
  [.79*base,W*.993,-102,135,forward-135,18.1],
  [.87*base,W*.989,-100,135,forward-135,18.3],
  [.93*base,W*.983,-97,135,forward-138,17.9],
  [.974*base,W*.978,-95,136,(forward-136)*.76,16.2],
  [base,W*.974,-93,136,(forward-136)*.51,15.7],
  [base+6,W*.972,-89,137,4,15.8],
  [lips-11,W*(.943+J*.4),-77,atLips-8,8,33],
  [lips-4,W*(.922+J*.5),-70,atLips-7,7,32],
  [lips,W*(.909+J*.6),-65,atLips-8,6,31],
  [lips+5,W*(.891+J*.7),-58,atLips-8,7,28],
  [lips+12,W*(.866+J*.8),-47,atLips-10,4,27],
  [lips+Math.max(17,(low-lips)*.35),W*(.822+J),-30,atJaw-5,2.5,25],
  [lips+(low-lips)*.54,W*(.735+J),4,atJaw-.5,1.4,29],
  [lips+(low-lips)*.76,W*(.585+J),46,atJaw,1,23],
  [lips+(low-lips)*.9,W*(.405+J*.6),78,atJaw-5,.5,17],
  [low-1.7,W*.18,104,atJaw-14,0,11],[low,.25,121,122,0,10]
 ];
 const last=low-1;
 const root=(fore-ey)/D;
 const coords=(x,y,z,ang)=>{
  let aft=ear+z*zS,level=sideY(y);
  // The ears have their own relief. Keep exposed temples clear of them.
  const e=sm(1.01,1.28,ang)*sm(2.46,1.93,ang)*sm(-2,12,y)*sm(106,68,y);
  aft+=e*sm(12,3,z)*-27;
  if(ang>1.16){
   const k=sm(1.16,1.74,ang);
   const lo=sm(20,-60,z);
   const lowY=tween(earline+61*P,earline+57*P,lo);
   level=tween(level,lim(level,sy+P*1,lowY),k*lo);
   aft=tween(aft,Math.max(aft,ear-80*zS),k)
  }
  const mix=sm(.67,1.18,ang);
  return [frontX(x,y),frontY(y),aft,level,mix,.997-.17*sm(1.8,2.65,ang)]
 };
 S('Yüz · alın, göz, burun ve çene',192,124,(a,v)=>{
  const u=Math.abs(a),cos=Math.cos(a),sn=Math.sin(a);
  const y=tween(-115,low,v);
  let [rx,rz,plane,projection,r]=loftRow(sections,y);
  if(low>219){
   const length=sm(110,low,y);
   rx*=1-.24*length;
   rz=Math.min(plane-1,rz+67*sm(92,201,y)*sm(low,low-69,y));
   plane+=length*6
  }
  let x=rx*sn,dx=Math.abs(x);
  let center=Math.max(0,rz+(plane-rz)*.405)*sm(lips-4,low,y);
  const mask=sm(1.47,.68,u);
  let z=center+(cos>0?(plane-center)*Math.pow(cos,.71+sm(lips,low,y)*.27):-(rz-center)*cos);
  if(mask>0){
   const eye=gauss(dx-45,23),eyelid=gauss(dx-45,16);
   const fold=y+.10*(dx-43);
   // Canthus, orbital hollow, lids, cheekbone, brow, temple, philtrum.
   let extra=projection*gauss(x,r);
   extra+=gauss(dx-17,7.8)*gauss(y-base+7,7)*9.5;
   extra-=gauss(dx-12,5)*gauss(y-base+2,3)*2;
   extra-=eye*gauss(fold,14)*9.6;
   extra+=eyelid*gauss(fold-1,7)*6.6;
   extra-=eyelid*gauss(fold+6,1.8)*1.2;
   extra+=gauss(dx-43,29)*gauss(y+17+4*gauss(dx-56,22),9)*(6.1-young*2.5);
   extra-=gauss(dx-86,15)*gauss(y+5,21)*3;
   extra+=gauss(dx-61,25)*gauss(y-31,21)*6.4;
   extra+=gauss(dx-53,30)*gauss(y-61,33)*(round*4+young*8-1.5);
   extra-=gaunt*(gauss(dx-62,21)*gauss(y-62,27)*6.5+gauss(dx-49,20)*gauss(y-23,8)*2.2);
   extra-=gauss(dx-5,4)*gauss(y-base-9,9)*.65;
   extra-=gauss(x,31)*gauss(y-lips,1.8)*1.72;
   extra+=gauss(dx-22,38)*gauss(y-lips-31,23)*(1-young)*1.7;
   z+=mask*extra
  }
  return [x,y,z,...coords(x,Math.min(y,last),z,u)]
 },960,420);
 // Shell-shaped pinnae with a helical rim, concha and rounded lobe.
 for(let sign of [-1,1]){
  const cy=(earline-sy)/P;
  S(sign===1?'Sol kulak':'Sağ kulak',40,33,(a,v)=>{
   const u=pi*(v-.5),h=Math.cos(u),dy=35*Math.sin(u);
   const yy=cy+dy-1;
   const z=4+Math.sin(a)*24*h-dy*.21;
   const r=Math.hypot((z-3+dy*.19)/25,dy/35);
   const x=sign*(W*.947+h*Math.cos(a)*(15+gauss(r-.80,.13)*8)-dy*.052-.21*z);
   const sx=ear+z*zS,py=earline+dy*P;
   return [x,yy,z,sx,py,sx,py,0,.65+.37*sm(-.4,.5,Math.cos(a))]
  },176,120,{invert:sign===1})
 }
 // Textured nape. Front edge is recessed under the lower jaw.
 S('Ense ve boyun',80,38,(a,v)=>{
  const y=tween(48,Math.min(176,low)+86,v),c=Math.cos(a),sn=Math.sin(a);
  // The nape meets a standing collar. Preserve volume under the lower
  // jaw but taper into the coat before the embroidered rim.
  const neck=sm(96,153,y);
  const x=tween(W*(.74-.073*young)+14*v,young?66:79,neck)*sn;
  const z=5+(c>0?tween(88,young?58:76,neck):tween(89,young?60:70,neck))*c+10*v;
  const sx=ear+lim(z*.47,-7,21)*zS,py=earline+P*(39+sm(73,196,y)*33);
  const ao=.96-.23*gauss(y-low+4,29)*Math.max(0,c)-.17*sm(113,164,y);
  const fy=chin+Math.min(36,im.h/2-chin-4)*(.07+.89*sm(low-8,low+41,y)-.19*Math.abs(sn));
  return [x,y,z,frontX(x*.715,y),fy,sx,py,sm(.6,1.35,Math.abs(a)),ao-.13*sm(1.7,2.8,Math.abs(a))]
 },400,176);
 S('Saç · kulak arkası',100,45,(a,v,u)=>{
  const q=1.63+u*(tau-3.26),c=Math.cos(q),sn=Math.sin(q);
  const y=tween(-19,Math.min(183,low)*.67+1.6*Math.sin(5*q+.8)+.9*Math.sin(17*q)+12*sm(.2,.7,-c),v);
  const r=.98+.092*Math.sin(v*pi)-.32*Math.pow(v,8)+.009*Math.cos(33*q+2*Math.sin(12*v));
  const x=sn*W*r,z=2+c*116*r-7;
  const sx=ear-34*zS+z*.241*zS+Math.sin(6*q)*6,py=earline+P*(15+(y-44)*.435+Math.cos(7*q)*4);
  return [x,y,z,sx,py,sx,py,0,.9-.16*sm(.12,.9,-c)]
 },456,196,{open:true});
 const edge=(ey-top)/D;
 // The white muslin follows the changing slope from forehead to nape.
 // Depth is the combination of a cloth dome, asymmetric drape, broad folds
 // and shallow, plate-derived relief. No separate cords or stacked rings.
 const frontRadius=radius/D;
 // A thin cloth silhouette in profile can lie inside the curved occiput.
 // Keep the cloth outside the hair at every height, including the back seam.
 const behind=Math.min(-148,Z(back)),ahead=Z(peak),backY=(nape-sy)/P;
 const th=loftRow;
 const crownW=frontRadius*(data.capWidth||.54);
 const frontCloth=(x,y,v)=>{
  const q=Math.abs(x-cx)/radius;
  const yl=top+Math.max(4,(ey-top)*(.087+cap*.681+.46*Math.pow(q,2.83)));
  const yh=fore-6+(rim-fore-26)*Math.pow(Math.max(0,(q-.04)/.96),2.18);
  return [x,tween(lim(y,yl,yh),tween(yl,yh,v),.5)]
 };
 const profileCloth=(x,y,v)=>{
  const q=lim((x-back)/(peak-back),0,1);
  const yl=stop+(sy-stop)*(.071+.72*cap+1.18*(q-.70)**2+.18*sm(.80,.98,q));
  const yh=sfore-13+(nape-sfore-7)*sm(.94,.025,q);
  return [x,tween(lim(y,yl,yh),tween(yl,yh,v),.61)]
 };
 const turban=[
  [0,.003,.003],[.03,.27,.26],[.09,.50,.49],[.18,.71,.70],[.30,.875,.87],
  [.44,.968,.97],[.57,1,1],[.70,.99,.98],[.80,.955,.945],[.88,.90,.895],
  [.945,.825,.835],[.98,.765,.78],[1,.69,.715]
 ];
 const coif=(a,v)=>{
  const u=Math.abs(a),c=Math.cos(a),x=Math.sin(a);
  const seam=sm(.07,1.62,u);
  const lowY=tween(tween(root,(rim-ey)/D,seam),backY,sm(1.58,3.06,u));
  const turn=sm(.935,1,v);v=Math.min(1,v/.966);
  let baseY=-edge+cap*edge*.30+Math.sin(a+.27)*7*sm(.01,.39,v);
  const height=tween(baseY,lowY,v)-6*Math.sin(a*2+.5)*v-5*turn;
  const [rx,rz]=th(turban,v);
  let h=tween(.5*(ahead+behind),6,sm(.44,1,v));
  let width=frontRadius*rx,depth=(c>0?ahead-h:h-behind)*rz;
  let X=width*x,Z0=h+c*depth;
  const noise=Math.sin(v*25+x*6)+.71*Math.sin(43*v-x*9+c*2);
  let [ax,ay]=frontCloth(frontX(X*.95,height),ey+height*D,v);
  const [bx,by]=profileCloth(ear+Z0*zS*(Z0<0?.78:.933),sy+height*P,v);
  if(u>1.48){
   ax=cx-X*D*.764;
   ay=tween(top+(ey-top)*(.11+.72*cap+.31*Math.pow(Math.abs(X)/frontRadius,3)),fore-10,v)+snug(a,v)
  }
  const weight=sm(.63,1.22,u)*(1-sm(1.99,2.63,u));
  // Relief follows whole folds, so average out the thread of the cloth.
  let l=0;for(const [p,q] of [[0,0],[-6,0],[6,0],[0,-5],[0,5]])l+=tween(im.light(ax+p,ay+q),im.light(bx+p,by+q),weight)/5;
  const bump=sm(.01,.14,v)*((l-.71)*24+noise*1.1);
  const pad=1-turn*.61;
  return [(X+bump*x)*pad,height,(Z0+bump*c)*pad,ax,ay,bx,by,weight,.97+.03*Math.cos(a+.41)-.18*sm(.9,1,v)-.32*turn]
 };
 function snug(a,v){return Math.sin(2*a)*5*(1-v)}
 S('sarik · katlanmış beyaz tülbent',240,104,coif,1152,420);
 // Soft felt core peeks through the linen, slightly tilted away from centre.
 if(cap>0){
 // Keep the felt UVs inside the dark apex of the actual cap. Its centre
 // can sit noticeably off the facial midline on the three-quarter plates.
 const ySample=top+(ey-top)*cap*.36;
 let moment=0,total=0,minTone=1;
 for(let dx=-radius*.4;dx<=radius*.4;dx+=1)minTone=Math.min(minTone,im.light(cx+dx,ySample));
 for(let dx=-radius*.47;dx<=radius*.47;dx+=1){
  const dark=sm(minTone+.17,minTone+.06,im.light(cx+dx,ySample));
  total+=dark;moment+=dx*dark
 }
 const middle=cx+(total?moment/total:0);
 S('Börk · keçe iç başlık',76,25,(a,v)=>{
  const c=Math.cos(a),r=Math.pow(v,data.roundCap||.54)*(1.23-.39*sm(.54,1,v))+.006;
  const x=Math.sin(a)*r*crownW-6*(1-v);
  const z=-2+c*r*crownW;
  const y=-edge-edge*.035+v*edge*(cap+.26);
  const fx=middle+x*D*lim(total/(crownW*D)*.32,.078,.223),fy=top+Math.max(5,(ey-top)*cap*(.29+.25*v));
  return [x,y,z,fx,fy,fx,fy,0,.96-.12*v+.036*Math.sin(15*a+v*3)*v]
 },400,104);
 }
 return {top:-edge,low,rad:frontRadius}
}
