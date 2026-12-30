// Yol boyu ayrıntılı evler arasındaki boşluklarda, avlu gerisindeki hafif
// konut kümeleri. Doğrulanmış yapı, adres veya nüfus olarak değerlendirilmez.
import {terrain,randomStream} from './semt.mjs';
import {toolkit,baseStone,plaster,stone,timber,brick,oak,tile,linen,black,boards} from '../../Mekan/geometri.mjs';
const {sin,cos,hypot,abs,min,max,round,PI}=Math;
const west=new Set(['viyana','budin','estergon','belgrad','zigetvar','yayca','vidin','akkirman']);
const flats=new Set(['kahire','bagdat','sam','halep','aris']);
const islands=new Set(['malta','rodos','egriboz','otranto','kefe','modon','koron','ayasuluk','izmir']);
const small=new Set(['sogut','bilecik','zigetvar','ankara','gelibolu','estergon','yenisehir','nigbolu','varna','preveze',
 'aris','kostendil','kili','beysehir','silistre']);
const core=new Set(['istanbul','edirne','bursa','viyana','budin','selanik','kahire','bagdat','iznik','konya','halep','sam']);
export function variety(id,primary,r){
 if(flats.has(id))return r>.55?'dam':'avlu';
 if(islands.has(id))return r>.66?'dam':'tas';
 if(west.has(id))return r>.41?'dik':'cati';
 if(primary==='house-izmit')return 'tahta';
 if(small.has(id))return r>.41?'koy':'tas';
 return r>.75?'cumbe':r>.55?'tas':r>.27?'koy':'ahsap'
}
// Yarıçaplar çatının dört köşesini de kapsar. Tüm sınamalar gerçek metrede.
export function courtyards(map,houses){
 if(!houses.length||!map?.city||map.city.regional)return [];
 const {scale:s,city:{id}}=map,{available}=terrain(map);
 const dense=core.has(id)&&!(id==='istanbul'&&map.year<1460)&&!(id==='bursa'&&map.year<1340);
 const limit=small.has(id)?1:dense?5:3;
 const used=houses.map(h=>({x:h.x/s,z:h.z/s,r:hypot(h.width,h.depth)/s/2}));
 const rows=houses.map(h=>{
  const fx=h.x/s,fz=h.z/s;
  const rand=randomStream([id,'arka',round(fx*10),round(fz*10)].join('/'));
  return {h,fx,fz,rand,order:rand()}
 }).sort((a,b)=>a.order-b.order||a.fx-b.fx||a.fz-b.fz);
 const out=[];
 for(let row=0;row<limit;row++){
  for(const {h,fx,fz,rand} of rows){
   if(rand()<(small.has(id)?.34:dense?.097:.24))continue;
   const a=h.yaw,nx=-sin(a),nz=-cos(a);
   const type=variety(id,h.model,rand());
   const w=8.1+rand()*3.53,d=w*(type==='dik'?.99:.87),r=hypot(w,d)/2;
   const base=row*(dense?16.4:18.2)+20.4+rand()*3.1;
   const side=rand()<.5?-1:1;
   const turn=(rand()-.5)*.29+(rand()<.31?side*PI/2:0);
   for(const step of [0,1,-1,2,-2]){
    const k=(step*13.7+(rand()-.5)*7)*side,dist=base+rand()*3.1;
    const x=fx+dist*nx-k*nz,z=fz+dist*nz+k*nx;
    if(max(abs(x*s),abs(z*s))+r*s>=88)continue;
    if(!available({x,z,r,fx,fz,offset:0}))continue;
    if(used.some(p=>(p.x-x)**2+(p.z-z)**2<(p.r+r+1.25)**2))continue;
    const slope=map.floor&&abs(map.floor(x*s,z*s)-map.floor(fx*s,fz*s))/s;
    if(slope>.23*dist)continue;
    used.push({x,z,r});
    out.push({model:type,x:x*s,z:z*s,yaw:a+turn,width:w*s,depth:d*s,anchor:[fx*s,fz*s]});
    break
   }
   if(out.length===420)return out
  }
 }
 return out
}

// M04, M06, M08 paftalarındaki çatı, çıkma ve malzemelerin daha az
// üçgenli yorumu. Her cepheyi ayrı GLB olarak kaydetmeden örneklenir.
export function cottage(T,texture,id){
 const {at,box,face,finish}=toolkit(T,texture,732);
 const flat=id==='dam'||id==='avlu',gable=id==='cati'||id==='dik',wood=id==='ahsap'||id==='tahta';
 const upper=['cumbe','dik','avlu','ahsap','cati'].includes(id);
 const tall=id==='dik',short=id==='koy'||id==='tahta';
 const h=upper?(tall?8.8:6.45):short?3.47:4.13;
 const wall=wood?boards:flat?linen:id==='tas'?stone:plaster;
 const mat=m=>({...m,size:14});
 const main=mat(wall),beams=mat(timber),foot=mat(baseStone);
 const cap=mat(tile),top=mat(id==='ahsap'?brick:tile);
 const w=tall?7.85:8.65,d=tall?9.15:7.1;
 box(0,.43,0,w+.1,.86,d+.1,foot);
 box(0,(h+.81)/2,0,w,h-.81,d,main);
 const over=id==='cumbe'?.68:0;
 if(over)box(0,h-1.55,d/2+.28,w-.3,3.1,.8,main);
 const ridge=upper?h-3.23:.83;
 if(!flat)box(0,ridge,over/2,w+.22,.22,d+over+.18,beams);
 const patch=(x,y,z,width,height,m)=>{
  const l=x-width/2,r=x+width/2;
  face([l,y,z],[r,y,z],[r,y+height,z],[l,y+height,z],m)
 };
 for(let side=0;side<4;side++){
  const len=side%2?d:w,z=(side%2?w:d)/2;
  at(0,0,0,side*PI/2,()=>{
   if(!flat)for(const sign of [-1,1])patch(sign*(len/2-.123),.83,z+.031,.22,h-.83,beams);
   if(side===0){
    patch(0,.1,z+.045,1.55,2.41,mat(oak));patch(0,2.4,z+.067,1.86,.2,beams)
   }
   for(let j=0;j<(upper?2:1);j++){
    const y=j?h-2.38:1.39,q=z+(j&&side===0?over:0);
    const count=side%2?2:j?3:2;
    for(let i=0;i<count;i++){
     const x=(i/(count-1)-.5)*len*.52;
     patch(x,y,q+.049,1.23,1.35,beams);
     patch(x,y+.105,q+.072,.94,1.14,black);
     if(j)patch(x,y+.11,q+.092,.11,1.12,mat(oak));
     patch(x,y-.05,q+.081,1.36,.122,mat(oak))
    }
   }
  })
 }
 if(flat){
  box(0,h,0,w+.28,.19,d+.28,foot);
  for(const sign of [-1,1]){
   box(0,h+.36,sign*(d-.22)/2,w,.72,.22,main);
   box(sign*(w-.22)/2,h+.36,0,.22,.72,d,main)
  }
  if(upper)box(-1.95,h+.85,-1.62,3.82,1.7,3.26,main)
 }else{
  box(0,h,over/2,w+.78,.28,d+.78+over,beams);
  const b=w/2+.42,f=d/2+.42+over,e=-d/2-.42,y=h+.12;
  const span=gable?b:.3*w;
  const p=[-span,y+(tall?5.12:gable?3.51:2.34),over/2],q=[span,p[1],p[2]];
  face([-b,y,f],[b,y,f],q,p,top);
  face([b,y,e],[-b,y,e],p,q,top);
  face([-b,y,e],[-b,y,f],p,null,gable?main:cap,[[0,0],[1,0],[.5,1]]);
  face([b,y,f],[b,y,e],q,null,gable?main:cap,[[0,0],[1,0],[.5,1]]);
  box(0,p[1],over/2,span*2+.09,.16,.22,cap);
  if(!short){
   box(1.97,p[1]-.66,-1.2,.69,2.87,.74,mat(brick));
   box(1.97,p[1]+.8,-1.2,.84,.2,.89,foot)
  }
 }
 return finish('Arka sokak · '+id,1,[12,12])
}
