// Temsilî bahçeler yalnızca Maket'te gerçekten yerleştirilen evleri izler.
import {terrain,randomStream} from './semt.mjs';

const {sin,cos,hypot,abs,min,max,PI}=Math;
// Boy aralığı metre cinsinden. Son sayı mevcut modelin tam yatay
// köşegeninin yarısını kapsayan güvenli yarıçap / boy oranıdır.
const size={
 oak:[5.3,8.5,.75],pine:[6.7,10.5,.43],olive:[3.8,5.9,.71],
 cypress:[7.5,11.6,.19],palm:[7.2,10.8,.42]
};
function habitat(id){
 switch(id){
  case 'kahire':case 'bagdat':return [.26,['palm','palm','palm','palm','cypress']];
  case 'aris':return [.15,['palm']];
  case 'sam':case 'halep':return [.25,['olive','olive','cypress','cypress','pine']];
  case 'adana':case 'izmir':case 'ayasuluk':case 'modon':case 'koron':
  case 'malta':case 'rodos':case 'egriboz':case 'preveze':case 'otranto':
   return [.22,['olive','olive','olive','cypress','pine']];
  case 'gelibolu':case 'selanik':return [.3,['olive','olive','cypress','pine']];
  case 'izmit':case 'iznik':case 'bursa':case 'manisa':return [.37,['olive','olive','oak','cypress','pine']];
  case 'istanbul':case 'edirne':case 'filibe':return [.31,['oak','oak','cypress','pine']];
  case 'ankara':case 'konya':case 'sivas':case 'beysehir':return [.22,['oak','pine','pine']];
  case 'sinop':case 'inegol':case 'yayca':
  case 'amasya':case 'bilecik':case 'sogut':case 'trabzon':return [.36,['oak','pine','pine','oak']];
  default:return [.29,['oak','oak','pine']];
 }
}
function gentle(floor,x,z,r,home,d){
 const y=floor(x,z);
 if(!Number.isFinite(y)||!(abs(floor(home.x,home.z)-y)<=d*.24))return false;
 // Hem kök çevresinde hem taç sınırında dik kıyı ve dolgu kırıklarını ele.
 for(const span of [r*.4,r])for(let i=0;i<8;i++){
  const angle=i*PI/4;
  if(!(abs(floor(x+span*cos(angle),z+span*sin(angle))-y)<=span*.24))return false;
 }
 return true
}

export function gardens(map,homes,shops=[]){
 if(!map?.city||map.city.regional||!homes?.length||!(map.scale>0))return [];
 const {id}=map.city,{scale}=map,{available}=terrain(map);
 const floor=map.floor||(()=>0);
 const [density,kinds]=habitat(id),limit=min(42,Math.ceil(homes.length*density));
 const plots=homes.map(({x,z,width,depth,yaw})=>{
  const rand=randomStream([id,'bahçe',Math.round(x/scale*10),Math.round(z/scale*10)].join('/'));
  return {x,z,yaw,r:hypot(width,depth)/2,rand,rank:rand()}
 }).sort((a,b)=>a.rank-b.rank||a.x-b.x||a.z-b.z);
 const reserved=shops.map(({x,z,width,depth})=>({x,z,r:hypot(width,depth)/2})),trees=[];
 const paths=[...shops,...homes].filter(h=>h.front).map(h=>h.front);
 for(const home of plots){
  const {rand}=home;
  const model=kinds[Math.floor(rand()*kinds.length)];
  const [low,high,ratio]=size[model],height=(low+(high-low)*rand())*scale;
  const r=height*ratio+.15*scale;
  // +Z cephesi sokağa bakar. Arka bahçe ve iki arka köşe denenir.
  const sign=rand()<.5?-1:1;
  for(const side of [0,sign,-sign]){
   const yaw=home.yaw+PI+side*.79+(rand()-.5)*.47;
   const d=home.r+r+(1.4+rand()*2.9)*scale;
   const x=home.x+sin(yaw)*d,z=home.z+cos(yaw)*d;
   if(max(abs(x),abs(z))+r>=89)continue;
   if(plots.some(p=>hypot(x-p.x,z-p.z)<p.r+r+scale))continue;
   if(paths.some(([a,b])=>hypot(x-a,z-b)<r+1.4*scale))continue;
   if(reserved.some(p=>hypot(x-p.x,z-p.z)<max(9*scale,p.r+r+2*scale)))continue;
   if(!available({x:x/scale,z:z/scale,r:r/scale,fx:home.x/scale,fz:home.z/scale,offset:0}))continue;
   if(!gentle(floor,x,z,r,home,d))continue;
   trees.push({model,x,z,yaw:PI*(2*rand()-1),height});
   reserved.push({x,z,r});
   break
  }
  if(trees.length>=limit)break
 }
 return trees
}
