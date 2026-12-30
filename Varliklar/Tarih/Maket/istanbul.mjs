// Birkaç ayrı coğrafi noktaya oturan üç yapı. Ayrıntıların dayanağı aynı
// D01, Y04, M serisi ve mimari doku paftası. X doğu, Z güney. Yerel Y metre.
import * as T from 'three';
import data from './istanbul.json';
import {toolkit,stone,baseStone,lightStone,slate,brick,black,timber,oak,brass} from '../../Mekan/geometri.mjs';
import {pieces} from '../../Mekan/parcalar.mjs';
import {historicParts} from '../../Mekan/Donem/parcalar.mjs';
import {sheet01} from '../../Mekan/Donem/d01.mjs';
import {serpent} from './sutun.mjs';
const {abs,min,max,cos,sin,hypot,atan2,ceil,PI}=Math;
const tau=2*PI;
const tdv='https://islamansiklopedisi.org.tr/rumelihisari';
const ref=(way,title)=>({title,url:'https://www.openstreetmap.org/'+way});
const names=new Set(['hippodrome','rumeli-fort','valens']);
export const anchored=id=>names.has(id);
function meydan(ctx){
 const {ground,local,texture,slot,rule}=ctx;
 const coords=data.hippodrome.map(d=>local(d.point));
 const [a,,b]=coords;
 const yaw=atan2(a[0]-b[0],a[1]-b[1]);
 const length=hypot(a[0]-b[0],a[1]-b[1]);
 rule.span=length;
 rule.extra=[];
 rule.note='Bugünkü merkezler yaklaşık '+length.toLocaleString('tr-TR',{maximumFractionDigits:1})+' m boyunca sıralanır. Üç başlı Yılanlı Sütun döneme göre yorumlandı.';
 slot.userData.parts=[];
 for(const [i,info] of data.hippodrome.entries()){
  const [x,z]=coords[i],k=toolkit(T,texture,4913),p=pieces(k);
  if(info.id!=='delphi')sheet01(k,p).hippodrome(info.id);
  const mesh=info.id==='delphi'?serpent(k):k.finish(info.id,1,[20,20]);
  const box=new T.Box3().setFromObject(mesh,true);
  const scale=info.height/(box.max.y-box.min.y);
  mesh.name=info.name;mesh.userData={...info};
  mesh.rotation.y=yaw;
  mesh.position.set(x,ground(x,z),z);mesh.scale.setScalar(scale);
  slot.add(mesh);
  slot.userData.parts.push(info);
  rule.extra.push({title:info.name+' · '+info.height.toLocaleString('tr-TR')+' m',url:info.source})
 }
 rule.extra.push({title:'Burmalı Sütun · korunmuş gövdede 29 kıvrım ve 54–41 cm çap',url:'https://dergipark.org.tr/tr/download/article-file/2715991'});
 // Basamakların altındaki ince taş kaide eğimi karşılar.
 for(const [i,[x,z]] of coords.entries()){
  const w=[6.5,2,9][i],h=ground(x,z);
  ctx.k.box(x,h-.53,z,w,1.1,w,baseStone,yaw)
 }
}
function hisar(ctx){
 const {ground,local,k,slot,rule}=ctx;
 const {at,box,cyl,beam,rod,ring}=k,{roof,arch}=pieces(k);
 const {coneRoof}=historicParts(k,pieces(k));
 const {curtain,spurs,towers,mosque,refs}=data.hisar;
 slot.userData.parts=[];
 rule.extra=[ref(refs[1],'Duvar ve burçlar · güncel dış iz'),ref(refs[3],'İç caminin bugünkü yeri')];
 rule.note='Sur gövdesi yamaç boyunca kademelenir. Kıyı kulesi sığlığa uzanan taş kaide üzerindedir. 1509 hasarının ayrıntısı modellenmedi.';
 // Ana bedenler farklı kotlarda. Ahşap örtü ve küçük burçlar tarihî yorum.
 function tower(x,z,r,h,n,label,index){
  const big=index>=0;
  // Sığlık dokusu kıyı çizgisinin iki yanında da deniz kotunun az altına
  // iner. Taş temel dibe uzanır, kulenin gövdesi su üstünde başlar.
  const alt=max(.45,ground(x,z));
  const foot=Array.from({length:16},(_,i)=>ground(x+r*cos(i*PI/8),z+r*sin(i*PI/8)));
  const depth=alt-min(...foot,alt)+.52;
  const extra=big?max(1.1,max(...foot)-alt):.55;
  const top=h+.7;
  at(x,alt,z,0,()=>{
   cyl(0,(extra-depth)/2,0,r*1.04,extra+depth,baseStone,n,r*1.01);
   cyl(0,h/2,0,r,h,stone,n,r*.973);
   for(let j=1;j<(big?4:2);j++){
    const frac=j/(big?4:2);
    cyl(0,h*frac,0,r*(1.008-frac*.027),.19,lightStone,n)
   }
   cyl(0,h-.57,0,r*.987,1.002,baseStone,n,r*1.059);
   cyl(0,h+.08,0,r*1.065,.31,lightStone,n);
   const count=big?28:14;
   for(let j=0;j<count;j++)at(0,0,0,tau*j/count,()=>{
    box(0,top,r,1.25,1.24,.9,stone);
    box(0,top+.68,r,1.31,.145,1,brick);
    box(0,h-.93,r*.989,.4,.91,.54,lightStone)
   });
   for(let level=0;level<(big?3:1);level++){
    const phase=level%2?.5:0,y=h*(big?.25+level*.235:.56);
    for(let j=0;j<n;j+=2)at(0,0,0,tau*(j+.5+phase)/n,()=>{
     const a=r*(1-.027*y/h)*cos(PI/n);
     box(0,y,a,.29,1.22,.21,black);
     box(0,y+.68,a,.62,.14,.24,lightStone)
    })
   }
   if(big){
    cyl(0,h+.61,0,r*.89,1.1,timber,n);
    at(0,h+.88,0,0,()=>coneRoof(0,0,0,2.35,2.6,n),r*.415)
   }
  });
  if(big)slot.userData.parts.push({name:label,origin:[x,alt,z],diameter:r*2,height:h,source:tdv})
 }
 // Küçük aralıklar halinde basamaklanan sur, tüm hisarı düz bir
 // platformla kapatmadan alt zemini izler. İki geçişin kemerleri açıktır.
 function wall(a,b,wide,high,gate=false){
  const [x,z]=a,dx=b[0]-x,dz=b[1]-z,len=hypot(dx,dz),yaw=-atan2(dz,dx);
  const count=ceil(len/2.1),w=len/count;
  const yAt=t=>ground(x+dx*t,z+dz*t);
  const portal=yAt(.5),open=gate?3.7:0;
  for(let i=0;i<count;i++){
   const t=(i+.5)/count,ax=x+t*dx,az=z+t*dz;
   const bottom=min(yAt(i/count),yAt((i+1)/count),ground(ax-wide*sin(yaw),az-wide*cos(yaw)),ground(ax+wide*sin(yaw),az+wide*cos(yaw)))-.61;
   const within=gate&&abs((t-.5)*len)<open/2+w*.2;
   const peak=max(yAt(t)+high,gate?portal+6:0);
   const y=within?portal+4.92:bottom;
   at(ax,0,az,yaw,()=>{
    box(0,(peak+y)/2,0,w+.09,peak-y,wide,stone);
    box(0,peak,0,w+.11,.36,wide+.29,baseStone);
    box(0,peak+.77,.5*wide-.44,w*.55,1.48,.84,lightStone);
    box(0,peak+1.56,.5*wide-.44,w*.59,.14,.94,brick);
    box(0,peak+.46,.5*wide-.44,w+.055,.73,.81,stone);
    if(!within&&i%3===0)box(0,peak-2.26,0,.21,1.25,wide+.115,black)
   })
  }
  if(gate)at(x+dx*.5,portal-.05,z+dz*.5,yaw,()=>{
   arch(0,3.02,0,3.58,1.78,.39,wide+.22,lightStone,false,false,16);
   for(const sign of [-1,1])box(sign*2.174,1.32,0,.83,3.58,wide+.2,baseStone)
  })
 }
 for(let i=1;i<curtain.length;i++){
  const shore=i>=6&&i<=10;
  wall(curtain[i-1],curtain[i],shore?3.14:4.71,shore?5.8:8.4,i===8||i===14)
 }
 for(const [i,[x,z]] of spurs.entries())tower(x,z,i===4?5.9:5.37,10.6+i%3*.63,12,'Burç',-1);
 for(const [i,[title,x,z,diameter,h]] of towers.entries())tower(x,z,diameter/2,h,i===1?12:28,title,i);
 // Hisarpeçe önündeki alçak istihkâm ile denize bakan toplar.
 for(const [a,b] of [[[54,18],[63,26]],[[63,26],[61,100]],[[61,100],[53,105]]])wall(a,b,1.46,3.3);
 for(let i=0;i<6;i++){
  const x=59,z=32+i*12,y=ground(x,z)+2.31;
  box(x,y-1.43,z,4.3,2.39,2.14,baseStone);
  beam([x-1,y-.41,z],[x+3,y-.23,z],1.49,timber,1.8);
  rod([x-1.5,y+.25,z],[x+5,y+1.4,z],.54,brass,10,.34);
  ring(x+4.93,y+1.39,z,.344,.085,brass,10,4,'yz')
 }
 const [x,z]=local(mosque),y=ground(x,z)+1.1;
 at(x,y,z,.49,()=>{
  cyl(0,-1.56,0,7.825,3.22,baseStone,24);
  box(0,3.16,0,10.62,6.32,10.67,stone);
  roof(0,6.32,0,11.86,11.93,3.82,.68,slate);
  for(let j=0;j<4;j++)at(0,0,0,j*PI/2,()=>{
   for(let i=-1;i<=1;i++)box(3.18*i,i===0&&j===0?1.33:2.85,5.335,.99,i===0&&j===0?2.66:1.62,.16,i===0&&j===0?oak:black)
  });
  box(-5.9,1.37,4.7,2.33,3.17,2.32,baseStone);
  cyl(-5.9,8.12,4.7,.83,10.67,brick,14,.717);
  cyl(-5.9,13.19,4.7,.91,1.02,stone,14,1.51);
  cyl(-5.9,13.86,4.7,1.52,.35,stone,14);
  cyl(-5.9,15.55,4.7,.69,3.24,stone,14);
  cyl(-5.9,18.96,4.7,.91,4.13,slate,14,.034)
 });
 slot.userData.parts.push({name:'İç cami',point:mosque,plan:[10.62,10.67],source:tdv})
}

// Kemer açıklıkları zemindeki kot farkını karşılar. Su yolu yatay,
// eksenin batı ve doğu bölümleri farklı yerlere oturur.
function aqueduct(ctx){
 const {local,ground,k,slot,rule}=ctx;
 const {at,box}=k,{arch,spandrel}=pieces(k);
 const top=61;
 rule.extra=[];
 rule.note='Kanal üstü yaklaşık 61 m kotunda. Kayıp orta kesimde yapı gösterilmedi.';
 slot.userData.parts=[];
 let serial=0;
 for(const [index,segment] of data.aqueduct.entries()){
  const pts=segment.axis.map(local),dist=[0];
  for(let i=1;i<pts.length;i++)dist.push(dist[i-1]+hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  const length=dist.at(-1);
  if(index===0)rule.span=length;
  const curve=f=>{
   const t=f*length;
   const i=max(1,dist.findIndex(v=>v>=t-1e-6)),delta=(t-dist[i-1])/(dist[i]-dist[i-1]);
   return pts[i].map((a,j)=>pts[i-1][j]+(a-pts[i-1][j])*delta)
  };
  // Birbirini izleyen kesitlerin sayısı temsili. Eşikler TDV'deki göz sırasına göre.
  const n=index?20:64;
  for(let i=0;i<n;i++){
   serial++;
   const [x,z]=curve(i/n),[u,v]=curve((i+1)/n),w=hypot(x-u,z-v);
   const doubled=serial>=18&&serial<=73;
   const wide=doubled?5.65:index?4.3:3.4;
   const level=min(ground(x,z),ground(u,v),ground((x+u)/2,(z+v)/2))-1.32;
   const foot=min(top-4.5,level);
   const axis=-atan2(v-z,u-x);
   at((x+u)/2,0,(z+v)/2,axis,()=>{
    const span=(y,h,deep,lower)=>{
     const width=w*(lower?.606:.646),gap=(w-width)/2+.138;
     const rise=width*.468;
     const head=h-rise-.95;
     // Yamaçta kalan bölümlerde gövde kesiti arazi içine iner.
     const start=min(head-1.42,y);
     for(const a of [-1,1]){
      const px=a*(width*.5+gap*.5);
      box(px,(start+h)/2,0,gap,h-start,deep,stone);
      box(px,head-.158,0,gap+.08,.23,deep+.27,lightStone);
      if(lower)box(px,start+.98,0,gap+.22,2.02,deep+.37,baseStone)
     }
     spandrel(0,head,0,width,rise,deep-.05,stone);
     arch(0,head,0,width-.12,rise-.05,.39,deep+.15,lightStone,false,false,12);
     box(0,h-.42,0,w+.18,.91,deep,stone);
     box(0,h-.24,0,w+.24,.24,deep+.2,baseStone);
     box(0,h-.66,0,w+.17,.15,deep+.08,brick)
    };
    if(doubled){
     span(foot,top-10,wide,true);
     span(top-10,top-1,wide-.45,false)
    }else span(foot,top-1,wide,false);
    box(0,top-.84,0,w+.24,.4,wide+.12,lightStone);
    for(const a of [-1,1])box(0,top-.48,a*(wide*.5-.46),w+.2,.96,.58,stone)
   })
  }
  slot.userData.parts.push({way:segment.way,arcLength:length,top,axis:segment.axis});
  rule.extra.push(ref(segment.way,index?'Doğu parçasının ekseni':'Fatih tarafındaki eksen'))
 }
 const lengths=slot.userData.parts.map(p=>p.arcLength.toLocaleString('tr-TR',{maximumFractionDigits:1}));
 rule.note='Güncel eksenlerden çizilen batı kolu '+lengths[0]+' m, doğu kolu '+lengths[1]+' m. '+rule.note
}
export function placeSpecial(map,p,slot,texture){
 const {scale:s,altitude}=map;
 const ground=(x,z)=>altitude(p.x+s*x,p.z+s*z);
 const local=ll=>{
  const [x,z]=map.xy(ll);
  return [(x-p.x)/s,(z-p.z)/s]
 };
 const k=toolkit(T,texture,1453);
 const rule=p.plot.rule={...p.plot.rule};
 const ctx={k,texture,ground,local,slot,rule};
 if(p.model==='hippodrome')meydan(ctx);
 else if(p.model==='rumeli-fort')hisar(ctx);
 else if(p.model==='valens')aqueduct(ctx);
 const body=k.finish(p.model,1,null,true);
 slot.add(body);
 slot.userData.credit=data.credit;
 slot.userData.note=rule.note;slot.userData.extra=rule.extra;
 slot.userData.meters=rule.span;
 slot.userData.orientation=0;
 slot.userData.method='source';
 slot.position.set(p.x,p.base-p.altitude*s,p.z);
 slot.scale.setScalar(s);
 // Saklanan parçalar depo modelleri ile geometri, malzeme paylaşmaz.
 slot.traverse(o=>{if(o.isMesh)o.userData.localGeometry=true});
 const bounds=new T.Box3().setFromObject(slot,true),center=bounds.getCenter(new T.Vector3());
 const size=bounds.getSize(new T.Vector3());
 p.y=bounds.min.y;p.top=bounds.max.y;
 p.plot.span=rule.span;p.symbolSize=p.plot.extent=rule.span*s;
 p.plot.x=center.x;p.plot.z=center.z;
 p.plot.width=size.x;p.plot.depth=size.z;p.plot.anchored=true;
 p.plot.linear=p.model==='valens';
 // Dönüşte etiketi en yüksek kulenin ya da gerçek yapı ekseninin üstüne taşı.
 // Yalnızca yer işaretini kullandığımızda etiket arkadaki kuleyi kapatıyor.
 const edge=p.plot.edge=[],parts=p.plot.parts=[],context=p.plot.context=[];
 const mark=(name,[x,z],span,height,az,alt=.546,basis='')=>{
  const altitude=Math.max(0,ground(x,z)),y=altitude*s+slot.position.y;
  parts.push({name,x:p.x+s*x,z:p.z+s*z,y,top:y+height*s,size:span*s,az,alt,altitude,basis})
 };
 const path=(width,...vertices)=>context.push({kind:'path',width,vertices});
 const square=(vertices,color,kind='court')=>context.push({kind,color,vertices});
 const point=(x,z,h,r=0)=>{
  for(const a of r?[-r,r]:[0])for(const b of r?[-r,r]:[0])
   for(const y of [ground(x,z),h])edge.push([p.x+(x+a)*s,slot.position.y+y*s,p.z+(z+b)*s])
 };
 if(p.model==='rumeli-fort'){
  for(const [i,[name,x,z,d,h]] of data.hisar.towers.entries()){
   point(x,z,ground(x,z)+h+1.2+d*.54,d*.51);
   mark(name+' Kulesi',[x,z],d,h+d*.55,[1.01,1.94,1.96][i],.546,
    'Gövde yüksekliği '+h+' m, çapı '+d.toLocaleString('tr-TR')+' m.')
  }
  for(const [x,z] of data.hisar.spurs)point(x,z,ground(x,z)+12,4);
  const m=local(data.hisar.mosque);
  mark('Hisar içi camisi',m,17,22,.41,.546,'Harim planı 10,62 × 10,67 m.');
  // İç patikalar güncel rölöveye ait yollar olarak gösterilmez.
  path(2.8,[-41,108],[-26,98],[6,82],[14,64],[9,38],[-6,20],m);
  path(2.25,m,[-11,-24],[-7,-56],[-18,-85],[-26,-106]);
  path(2.6,[9,38],[27,28],[47,34],[56,38]);
  path(2.35,[27,28],[21,5],[29,-1],[47,6]);
  square([[-12,-8],[9,-8],[12,10],[-9,16]],0xb9a077);
  rule.note+=' İç patikalar temsilîdir.';
  p.plot.look=[1.18,.604]
 }else if(p.plot.linear){
  p.plot.axes=data.aqueduct.map(seg=>seg.axis.map(map.xy));
  for(const seg of data.aqueduct)for(const pos of seg.axis)point(...local(pos),61,3);
  const start=local(data.aqueduct[0].axis[0]),end=local(data.aqueduct.at(-1).axis.at(-1));
  const az=-atan2(end[1]-start[1],end[0]-start[0]);
  const mid=(a,b)=>[.5*(a[0]+b[0]),.5*(a[1]+b[1])];
  const [main,east]=data.aqueduct.map(d=>d.axis.map(local));
  for(const [name,pt] of [['Fatih tarafı',mid(main[2],main[3])],['Çift katlı gözler',mid(main[6],main[7])],['Doğu kolu',mid(east[0],east[2])]])
   mark(name,pt,87,max(6,61-ground(...pt)),az,.52,'Maketin bu noktasında kanal üstü yerden yaklaşık '+max(0,Math.round(61-ground(...pt)))+' m yukarıda.');
  p.plot.look=[az,.52];
  // Clavijo 1403'te sulanan bağ ve bahçeleri anlatır. Bu parsellerin
  // tek tek konumu bilinmediği için geç Bizans görünümüne özgüdür.
  if(map.year<1453.5){
   rule.note+=' Çevredeki bağlar 1403 anlatımından yorumlandı. Parsel sınırları temsilîdir.';
   const a=cos(az),b=sin(az);
   for(let j=0;j<9;j++){
    const u=-205+j*49,z=-49-7*(j%3);
    const point=(x,z)=>[a*x+b*z,-b*x+a*z];
    const green=[0x869d5b,0xa5ad57,0x78955b];
    square([point(u,z),point(u+43,z),point(u+46,z-64),point(u+1,z-72)],green[j%3],'field')
   }
  }
 }else{
  for(const obj of data.hippodrome){
   const [x,z]=local(obj.point);
   point(x,z,ground(x,z)+obj.height,3);
   mark(obj.name,[x,z],obj.id==='delphi'?5:11,obj.height,.73,.537,'Maket yüksekliği '+obj.height.toLocaleString('tr-TR')+' m.')
  }
  const [x,z]=local(data.hippodrome[0].point),[u,v]=local(data.hippodrome[2].point);
  const dx=(x-u)/rule.span,dz=(z-v)/rule.span;
  const pos=(a,b)=>[.5*(x+u)+dx*a-dz*b,.5*(z+v)+dz*a+dx*b];
  square([pos(-115,-38),pos(132,-36),pos(130,36),pos(-114,32)],0xc6a778,'track');
  for(const sign of [-1,1])path(2.25,pos(-115,sign*15),pos(-16,sign*14),pos(52,sign*15),pos(135,sign*13));
  for(const obj of data.hippodrome){
   const [g,h]=local(obj.point),r=obj.id==='delphi'?2.96:5.33;
   square([[g-r,h-r],[g+r,h-r],[g+r,h+r],[g-r,h+r]],0xb6a07c)
  }
  rule.note+=' Sütunun tüm boyu gösterildi. Zaman içinde toprakta kalan kısım, meydan yüzeyi ve geçişler temsilîdir.';
  p.plot.look=[.56,.54]
 }
 slot.userData.note=rule.note;
 p.plot.aligned=false;p.plot.method=slot.userData.method;
 slot.userData.bounds=[bounds.min.toArray(),bounds.max.toArray()].map(v=>v.map(n=>n/s))
}
