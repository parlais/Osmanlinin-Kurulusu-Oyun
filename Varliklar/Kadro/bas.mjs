import {bell,clamp,mix,smooth,sampleRows,tau} from './dokum.mjs';

const gold=0xcc9a51;
const helms=['helmet','brass','ironwrap'];
const veils={veil:0xe3c6a3,redveil:0x882d23,whiteveil:0xe2c9ad,blueveil:0x3a465f,pearls:0xd6b990};
export function head(p,b){
 const {surface,egg,rod,ring}=b;
 const {eye,chin,brow,top,cheek:W,hat,brim,hair,cap,small}=p;
 const iron=helms.includes(hat),veil=veils[hat];
 const young=p.female||['student','konur','hadim-sinan','archer','hasan','yusuf','evrenos','gedik-ahmed'].includes(p.id);
 const skin=p.female?0xc79065:0xaf7753;
 const neck=eye+33;
 const start=Math.max(eye-46,top+6),end=chin+1,faceAxis=p.x;
 const earpiece=eye+10;
 const width=chin-eye;
 const hairStart=eye+(young?52:34);
 const profile=[
  [-46,.05,2,0],[-42,.53,19,0],[-33,.85,32,1],[-20,1,38,1],[-8,1.02,39,2],
  [0,1,39,3],[10,.99,38,5],[20,.95,36,7],[30,.88,32,10],[39,.75,27,14],
  [48,.39,17,21],[53,.06,2,26]
 ];
 rod([0,neck-20,1],[0,Math.max(176,neck+40),0],20,skin,1.32,small?8:12);
 // Göz çukuru, burun ve dudak kabartması sadece yüzün önünde oluşur.
 surface('face',skin,small?24:36,small?16:24,(a,v)=>{
  const y=mix(start,end,v),dy=y-eye;
  const sn=Math.sin(a),cs=Math.cos(a),front=smooth(.08,.7,cs);
  const h=dy<24?dy:mix(24,53,(dy-24)/(width+1-24));
  const [fw,d,z0]=sampleRows(profile,h);
  const fullness=young?0:bell(dy-45,23)*.13;
  const tip=hat==='pointed'||hat==='helmet'||hat==='brass';
  const skull=mix(tip?.21:.51,1,smooth(Math.min(start+5,brow-15),brow+3,y));
  const x=W*(fw+fullness)*sn*skull;
  const u=Math.abs(x);
  const nose=6*bell(x,5.3)*bell(dy-5,15)+8*bell(x,6)*bell(dy-15,6.2)+3*bell(u-6,3)*bell(dy-17,3);
  const browline=3.7*bell(u-13,10)*bell(dy+6,4.5)-3.5*bell(u-13,7)*bell(dy,5.6);
  const cheekbones=3.6*bell(u-17,9)*bell(dy-11,8);
  const lips=2.9*bell(x,13)*bell(dy-26,5)+1.45*bell(x,10)*bell(dy-30,2);
  const beard=young?0:bell(dy-41,24)*(4+2*Math.cos(a*13));
  const z=6+z0+d*cs*skull+front*(nose+browline+cheekbones+lips+beard)+smooth(eye+29,chin,y)*Math.max(0,chin-eye-50)*.35;
  const rear=y<hairStart&&cs>-.14&&dy>-27?skin:hair;
  const use=smooth(-.05,.45,cs);
  return [x,y,z,faceAxis+x*.94,y,use,rear,1-.08*smooth(eye+12,chin,y)]
 });
 // Çizim verilmeden girilen 3B incelemede de göz, bıyık ve kaş görünür.
 if(!b.source){
  for(const s of [-1,1]){
   egg(s*13,eye,42,6,2.6,2.3,0xd8bfa0,null,5);
   egg(s*13,eye,44,2.5,2.6,1.3,0x352113,null,5);
   rod([s*6,eye-6,47],[s*20,eye-7,42],1.8,hair,.66);
   if(!young||['archer','konur','yusuf','hasan','gedik-ahmed','evrenos'].includes(p.id))egg(s*8,eye+23,48,10,3.3,4,hair,[0,0,-s*.25],5)
  }
  egg(0,eye+27,47,9,1.7,2.2,0x794538,null,5)
 }
 for(const s of [-1,1]){
  egg(s*W,earpiece,6,5.7,11,6.3,skin,[0,0,s*.15],small?6:8);
  if(p.female&&['nilufer','hurrem','zehra','ester'].includes(p.id)){
   ring(s*(W+2),earpiece+17,17,3.4,5.3,.8,gold,[0,s*.52,0],9,true);
   egg(s*(W+2),earpiece+23,17,1.85,2.5,1.85,gold,null,6,true)
  }
 }
 const capBottom=brow+3,hatTone=veil||cap;
 // Tepe biçimini kat, kürk, keçe ve miğfer için ayrı eğriler belirler.
 let hatRows=[[0,.05],[.06,.42],[.22,.75],[.5,.95],[.8,1],[1,.99]];
 switch(hat){
  case 'helmet':case 'brass':
   hatRows=[[0,.04],[.15,.14],[.22,.29],[.44,.58],[.65,.81],[.85,.95],[1,.98]];break;
  case 'pointed':hatRows=[[0,.08],[.23,.31],[.66,.76],[.86,.89],[1,.99]];break;
  case 'sheepskin':hatRows=[[0,.11],[.45,.64],[.56,.9],[.73,.99],[1,.97]];break;
  case 'fur':hatRows=[[0,.09],[.35,.68],[.47,.92],[.84,1],[1,.98]];break;
  case 'tall':hatRows=[[0,.24],[.1,.47],[.58,.64],[.69,.88],[.9,1],[1,.98]];break;
  case 'veil':hatRows=[[0,.48],[.12,.79],[.43,.86],[1,.89]];break;
  case 'knit':hatRows=[[0,.08],[.23,.57],[.73,.91],[1,.98]];break;
 }
 const wrapped=/turban|wrap|large|ochre|tall/.test(hat);
 const detail=iron?0x9f9684:hat==='sheepskin'?p.id==='akca'?0xd0b193:0x4c392e:hatTone;
 const capRows=small?9:13;
 surface('hat',hatTone,small?18:28,capRows+1,(a,_,j)=>{
  const v=Math.min(1,j/capRows);
  const cs=Math.cos(a),sn=Math.sin(a);
  const [w]=sampleRows(hatRows,v),m=(1-Math.max(0,cs))**1.2;
  const side=wrapped?22:iron?14:veil?15:16;
  const y=mix(top,capBottom,v)+side*m*v*v;
  const rolls=wrapped?Math.max(0,Math.sin(Math.PI*(v*5+sn*.63)))*2*smooth(.3,.65,v):0;
  const k=hat==='fur'||hat==='curls'?1.9*Math.sin(a*14+v*26)*Math.sin(v*15+a*7):0;
  const radius=j>capRows?W*.77:j===0?0.4:brim*w+rolls+k;
  const x=radius*sn,z=(radius+5*w)*cs+6;
  const tone=wrapped?v>.39?({brownwrap:0x8b4d29,greenwrap:0x304533,ochre:0xc18733}[hat]||0xe7d7bb):cap:
    hat==='sheepskin'&&v<.47?cap:detail;
  return [x,y,z,faceAxis+x*.94,mix(top+2,capBottom-1,v)+m*v*side*.66,smooth(.05,.62,cs),tone,j>capRows?.58:1]
 });
 if(iron)egg(0,top+5,6,4.5,5,4.5,gold,null,8,true);
 if(hat==='helmet'||hat==='brass'){
  for(let j=0;j<(small?8:16);j++){
   const t=tau*j/(small?8:16);egg((brim-.3)*Math.sin(t),brow-1+13*(1-Math.max(0,Math.cos(t))),6+(brim+5)*Math.cos(t),1.45,1.54,1.44,gold,null,5,true)
  }
 }
 if(hat==='curls'||p.id==='marko'||p.id==='niko'||p.id==='sailor'){
  for(let i=0;i<(small?12:17);i++){
   const t=.97+i*(tau-1.94)/(small?11:16);
   egg((W+1)*Math.sin(t),eye+2+4*Math.sin(t*7),4+(W+6)*Math.cos(t),7,11+4*Math.cos(t*5),8,hair,[.15,t,.17],6)
  }
 }
 if(veil||p.armour||p.id==='guard'){
  const cloth=veil||0x5a5551,lower=p.armour?183:p.id==='hurrem'?316:p.id==='zehra'?528:205;
  // Önde açık; ense ve omuzlarda arkaya düşen örtü.
  const shoulder=p.shoulder;
  surface('veil',cloth,small?16:24,small?8:12,(_,v,j,u)=>{
   const startY=veil?mix(top+13,brow-2,.5):brow+1;
   const y=mix(startY,lower,v);
   const swing=smooth(brow,eye+52,y),drape=smooth(eye+47,187,y);
   const startA=mix(.62,1.06,smooth(startY,eye,y))+drape*.47;
   const a=mix(startA,tau-startA,u);
   const q=2*Math.sin(a*11+v*3);
   const rx=mix(brim*.91,W+14,swing)+drape*(shoulder-W+4)+q;
   const hemDrop=11*Math.sin(a*3+.6)+5*Math.sin(a*6);
   const x=rx*Math.sin(a);
   const z=5+Math.cos(a)*(mix(brim*.84,44,smooth(startY,eye+18,y))+drape*17+q)-drape*13;
   const sourceX=faceAxis+Math.sign(x)*mix(brim*.79,W+9,swing);
   return [x,y+Math.pow(v,4)*hemDrop,z,sourceX,Math.min(y,eye+47),smooth(-.32,.56,Math.cos(a))*.6,cloth,.91+.085*Math.sin(a*9+v*1.5)]
  },false);
 }
 if(p.armour||['gedik-ahmed','hadim-sinan'].includes(p.id)||hat==='whiteveil'||hat==='redveil'){
  const fabric=veil||0x63594c;
  surface('collar',fabric,small?18:26,small?5:7,(a,v)=>{
   const endY=p.id==='ayse'?229:187;
   const cs=Math.cos(a),t=Math.sin(a),u=1-Math.pow(1-v,1.6);
   const w=mix(34,p.shoulder+14,u),z=mix(34,59,u)*cs;
   const y=mix(eye+43,endY,v)+6*Math.sin(a*2+v*.82);
   return [w*t,y,z,p.axis+w*t*.94,y,smooth(.1,.7,cs),fabric,1]
  });
 }
 if(!b.source&&!young&&chin>eye+65){
  // Sakal ucu kaftanın önüne düşer.
  surface(null,hair,20,4,(a,v)=>{
   const x=W*(.75-.69*v)*Math.sin(a);
   return [x,mix(eye+38,chin,v),32+Math.cos(a)*(16-13*v)+5*v]
  })
 }
}
