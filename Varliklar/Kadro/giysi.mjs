import {clamp,mix,smooth,bell,sampleRows} from './dokum.mjs';

const leather=0x56331f,gold=0xb48648,sole=0x281b15;
const aprons={
 ali:[185,551,0x493021,.81],marko:[196,577,0x6a4229,.83],
 selma:[316,615,0x303b37,.67],eleni:[202,634,0x8a3328,.63],
 meryem:[208,621,0x353e3a,.72],farmer:[313,599,0x444755,.68]
};

// Arkaya paftanın aynı giysisinden, yüz ve elde taşınan araçlardan uzak bir
// kumaş örneği alınır. Ön desen kendi genişliğini ve yüksekliğini korur.
function cloth(p,color,x,y,a,v,shade=1){
 const cs=Math.cos(a),front=smooth(.08,.49,cs);
 const swatchX=p.fabricX+12*Math.sin(7*a+v*.4);
 const swatchY=p.fabricY+30*Math.sin(v*6.2+.27*Math.cos(a*6));
 const shadeBack=.95+.025*Math.sin(a*13+v*.7);
 const ratio=(p.apron||p.short)?.17:.58;
 return [p.axis+(cs>.26?x:swatchX),cs>.26?y:swatchY,
   front>.5?front:ratio*(1-front*1.9),color,shade*mix(shadeBack,1,front)]
}
function curve(a,v){
 return .5*Math.sin(12*a+v*.7)+.26*Math.sin(19*a-v*1.2)+.18*Math.cos(8*a+v*2)
}

export function body(p,b){
 const {surface,ring,egg,rod}=b;
 const {beltTop:A,beltBase:B,shoulderTop:S,waist:W,shoulder:O,id,coat,sash,small}=p;
 const high=S-10,low=B-4;
 const shapes=[[high,27,25,1],[S+8,O*.71,37,1],[S+20,O*.92,44,1],
  [S+50,O*.98,52,2],[S+83,O*.94,55,2],[A-16,W+5,49,0],
  [A,W,49,0],[B,W+3,51,0]];
 const shirt=(a,y)=>{
  const [w,d,z0]=sampleRows(shapes,y),sn=Math.sin(a),cs=Math.cos(a);
  const puff=bell(y-(S+79),39);
  const t=(y-high)/(low-high),f=(2+Math.sin(t*5))*curve(a,t);
  const chest=p.female?6*bell(Math.abs(sn)-.44,.31)*puff*smooth(0,.74,cs):0;
  return [(w+f)*sn,z0+(d+f)*cs+chest];
 };
 // Yakadan omuzlara ve göğüsten bele inen kaftan.
 surface('coat',coat,small?22:32,small?8:13,(a,v)=>{
  const y=mix(high,low,v),[x,z]=shirt(a,y),cs=Math.cos(a);
  const tx=x*(p.apron?.95:.88);
  const shade=1-.13*Math.pow(v,9)-.03*Math.sin(v*9+Math.sin(a*2));
  const out=cloth(p,coat,tx,y,a,v,shade);
  if(p.mail&&cs<.17&&!['konur','timurtas'].includes(id)){
   out[2]=.12;out[3]=id==='akca'?0x58331c:0x615549;
  }
  return [x,y,z,...out]
 });
 const skirtStart=B-14;
 const dress=['nilufer','hurrem'].includes(id);
 const hemY=Math.max(p.hem,B+13);
 const hemWidth=p.flare;
 const n=p.small?26:42;
 function skirt(a,v){
  const cs=Math.cos(a),sn=Math.sin(a);
  const ease=.34*smooth(0,.32,v)+.66*v;
  const width=mix(W+3,hemWidth,ease);
  const depth=mix(50,Math.min(116,hemWidth*.69),ease);
  const fold=(3+v*(dress?16:10))*curve(a,v);
  const split=smooth(.14,.95,v)*bell(a,.155)*(p.female?2:8);
  const x=sn*(width+fold);
  const z=cs*(depth+.8*fold)-split;
  const y=mix(skirtStart,hemY,v)+v*v*(3*curve(a,v)-3.6*(1-cs));
  return [x,y,z]
 }
 surface('skirt',coat,n,small?9:13,(a,v,j)=>{
  const bottom=v===1;
  const u=bottom?1:v*(small?9/8:13/12);
  let [x,y,z]=skirt(a,u);
  if(id==='ali'||id==='marko'){
   if(Math.cos(a)<.45){
    const rear=smooth(-.45,.06,-Math.cos(a));
    y=mix(y,skirtStart+u*53,rear);x*=1-.11*rear;z*=1-.20*rear;
   }
  }
  const shade=bottom?.38:.975+.039*curve(a,u)-.12*Math.exp(-u*20);
  const texY=clamp(y,skirtStart,hemY-4);
  const out=cloth(p,coat,x*.935,texY,a,u,shade);
  const scale=bottom?.8:1;
  return [x*scale,y-(bottom?4:0),z*scale,...out]
 });
 // Açık kaftanların altında görünen ikinci kumaş katı.
 const lining={ayse:0xdfc690,zehra:0xbc7b26,student:0xe6d5b3,ester:0x853137,davud:0xe0c396,'candarli-ali':0xe2be86,'ali-kuscu':0x193939}[id];
 if(lining)surface(null,lining,small?18:30,3,(a,v)=>{
  const sn=Math.sin(a),cs=Math.cos(a);
  const f=.79+.06*v+.033*Math.sin(a*9);
  return [sn*hemWidth*f,Math.min(p.floor-17,hemY+mix(-42,id==='zehra'?46:id==='ayse'?35:17,v)+4*Math.sin(a*9)),cs*hemWidth*.66*f,0,0,0,lining,.69+.17*Math.sin(a*13)+.1*v]
 });
 if(id==='zaganos'||id==='kemal-reis'){
  const warrior=id==='zaganos',dye=warrior?0x414124:0xb57629;
  surface('apron',dye,30,11,(_,v,j,u)=>{
   const t=mix(.67,Math.PI*2-.67,u),width=mix(W+18,152,v);
   const fold=8*curve(t,v);
   const x=(width+fold)*Math.sin(t),z=(mix(68,118,v)+fold)*Math.cos(t);
   const y=mix(B-9,warrior?631:603,v);
   const edge=Math.min(u,1-u);
   const tx=p.axis+Math.sign(x)*(warrior?95+Math.sin(t*6)*7:76+Math.sin(t*7)*8);
   return [x,y,z,tx,clamp(y,451,592),edge<.08?.4:.08,dye,(edge<.036||v===1)?1.19:.98+.07*Math.sin(t*14+v)]
  },false)
 }
 const widths=small?20:30;
 surface('sash',sash,widths,small?4:7,(a,v)=>{
  const sn=Math.sin(a),cs=Math.cos(a);
  const drum=Math.sin(Math.PI*v);
  const y=mix(A,B,v)+2.8*Math.sin(a*2-v);
  const r=mix(3,6,drum)+Math.sin((v+.08*sn)*Math.PI*6);
  const x=(W+2+r)*sn,z=(51+r)*cs;
  return [x,y,z,p.axis+x*.87,clamp(y,A+1,B-1),smooth(-.32,.59,cs),sash,.93+.07*drum]
 });
 // Arkadaki bel kıvrımını ayrı bir kabartı olarak çıkar.
 for(const v of [.13,.83])surface(null,sash,widths,1,(_,k,j,u)=>{
  const a=mix(1.33,4.96,u);
  return [(W+7)*Math.sin(a),mix(A,B,v)+2.8*Math.sin(a*2-v)+k*2.8,56*Math.cos(a),0,0,0,sash,k?.63:1.09]
 },false);
 if(p.apron){
  const [top,end,dye,w]=aprons[id];
  // Önlük yukarıda göğse, aşağıda eteğe oturur, kenarlarda ince bir dönüşü vardır.
  surface('apron',dye,small?10:18,small?8:13,(_,v,j,u)=>{
   const y=mix(top,end,v);
   const halfWidth=w*(.78+.28*smooth(top,Math.max(B,top+68),y))+(id==='marko'||id==='ali'?.26:0);
   const a=mix(-halfWidth,halfWidth,u);
   const t=clamp((y-skirtStart)/(hemY-skirtStart));
   const [x,z]=y<B?shirt(a,y):[skirt(a,t)[0],skirt(a,t)[2]];
   const bib=1-smooth(A-7,A+1,y)*smooth(B+4,B-2,y);
   const pad=bib*(4.3+1.8*Math.sin(a*9+v*1.6));
   return [x+Math.sin(a)*pad,y,z+Math.cos(a)*pad,p.axis+x*.95,y-1,1,dye,.98+.04*curve(a,v)]
  },false);
  if(id==='marko'||id==='ali'||id==='eleni'||id==='meryem'){
   for(const s of [-1,1]){
    const path=[[s*42,top+2,id==='meryem'?34:48],[s*43,S+16,34],[s*35,S+1,4],[s*40,S+14,-36],[s*44,top,-48],[s*54,A+2,-44]];
    surface(null,dye,2,5,(_,v,j,u)=>{
     const [x,y,z]=path[j];
     return [x+11*(.5-u),y,z,0,0,0,dye,u===.5?1.2:.93]
    },false)
    if(!small)egg(s*42,top+4,53,3.5,3.8,2,gold,null,6,true)
   }
  }
 }
 if(p.mail&&id!=='timurtas'&&id!=='konur'){
  // Kolsuz zırhın arkadaki yatay kuşakları.
  const light=id==='akca'||id==='lala-sahin';
  const metal=light?0x694126:0x8d8375;
  for(let row=0;row<(small?3:5);row++){
   const yy=mix(S+43,A-7,row/(small?2:4));
   surface(null,metal,small?12:18,1,(_,v,j,u)=>{
    const a=mix(1,Math.PI*2-1,u),y=yy+v*5+3*Math.sin(a*4);
    const [x,z]=shirt(a,y);
    return [x*1.035,y,z*1.057,0,0,0,metal,v?.52:1.12]
   },false)
  }
 }
 if(['nilufer','hurrem','candarli-halil'].includes(id)){
  const y=(A+B)*.5;
  egg(5,y,59,19,14,4,0x8a5327,null,10,true);
  ring(5,y,62,18,13,2.2,0xddaf5c,null,14,true);
  egg(5,y,64,6,6,4,gold,null,7,true);
 }
 if(['nilufer','hurrem','idris','ali-kuscu','candarli-ali','haci-ivaz','candarli-halil','barbaros','mimar-sinan'].includes(id)){
  // Dar altın sırma fiziksel olarak iki eteğin çevresini dolanır.
  surface(null,0xb48347,40,1,(a,v)=>{
   const [x,y,z]=skirt(a,.959+.009*v);
   return [x*1.014,y,z*1.014,0,0,0,0xb48347,.82+.15*v]
  })
 }
}

export function legs(p,b){
 const {surface}=b;
 const {small,stance,floor,gather,pants}=p;
 const longDress=p.hem>663;
 for(const s of [-1,1]){
  const boot=s<0?'bootL':'bootR',leg=s<0?'legL':'legR';
  const off=s*(p.column%3-1)*6;
  if(!longDress){
   const start=p.beltBase-4;
   const shape=[[0,.41,36,31],[.24,.62,52,48],[.59,.8,51,49],[.83,.96,48,46],[.94,1,41,39],[.98,1,29,29],[1,1,22,25]];
   const loose=p.short||p.id==='marko'||p.id==='ali';
   surface(leg,pants,small?10:14,small?9:13,(a,v)=>{
    const [l,r,d]=sampleRows(shape,v);
    const y=mix(start,gather+10,v)+4*curve(a,v);
    const cs=Math.cos(a),sn=Math.sin(a),taper=loose?1:.89;
    const k=4.4*curve(a,v)+3.4*Math.sin(v*34+sn)*smooth(.64,.94,v);
    const x=s*stance*l+(r+k)*sn*taper;
    const z=off*smooth(0,.34,v)+(d+k)*cs*taper+7*bell(v-.63,.16);
    return [x,y,z,p.axis+x*.9,Math.max(y,p.hem+4),smooth(-.1,.52,cs)*.88,pants,.94+.06*curve(a,v)]
   });
  }
  const shaft=longDress?Math.min(653,p.hem-18):gather-12;
  const mid=Math.min(floor-50,shaft+33);
  const width=p.female?.9:1;
  const sections=[
   [shaft,26,26,0],[shaft+8,27,28,0],[mid,23,24,0],
   [floor-47,20,23,0],[floor-39,22,24,0],[floor-35,19,22,1],
   [floor-28,21,29,6],[floor-23,22,40,15],[floor-18,24,49,23],
   [floor-10,24,51,24],[floor-7,25,53,25],[floor-1,25,53,25],[floor,24,52,25],[floor,1,1,25]
  ];
  const rows=small?sections.filter((r,i)=>![3,4,7].includes(i)):sections;
  surface(boot,leather,small?10:14,rows.length-1,(a,v,j)=>{
   const [yy,w,d,dz]=rows[j],sn=Math.sin(a),cs=Math.cos(a);
   const toe=cs*d+dz;
   const wrinkled=yy<floor-42?1.7*Math.sin(a*3+j*1.4):0;
   const x=s*stance+sn*(w*width+wrinkled)+s*toe*.14;
   const y=yy+(yy<floor-32?2.2*Math.sin(a*2+j):0);
   const last=yy>=floor-7;
   const tx=p.axis+s*(stance*.9+toe*.095)+sn*w*.59;
   return [x,y,off+toe,tx,Math.min(y,floor-5),last?0:smooth(-.21,.67,cs),last?sole:leather,yy===floor?.67:1]
  })
 }
}
