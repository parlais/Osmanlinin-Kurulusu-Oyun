// Model koordinatları Y yukarı, +X doğu, -Z kuzey. Yerdeki dönüş Three.js
// rotation.y işaretindedir. Harita işaretinin koordinatı hiçbir zaman taşınmaz.
const {abs,min,max,hypot,atan2,sin,cos,PI}=Math;
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
export function hull(points){
 const v=points.slice().sort(([x,z],[u,w])=>x-u||z-w);
 const half=path=>{
  const h=[];
  for(const p of path){
   while(h.length>1&&cross(h.at(-2),h.at(-1),p)<=1e-12)h.pop();
   h.push(p)
  }
  return h.slice(0,-1)
 };
 return half(v).concat(half(v.reverse()))
}
export function rectangle(lines){
 // OSM kaydındaki iki uzak köşe arasındaki uzunluk çoğunlukla köşegendir.
 // Dikdörtgeni dışbükey zarfın kenarlarında döndürüp en az alanı seç.
 const path=hull(lines.flat());
 if(path.length<3)return null;
 let best=null;
 for(let i=0;i<path.length;i++){
  const [x,z]=path[i],[x1,z1]=path[(i+1)%path.length];
  const angle=atan2(z-z1,x1-x),c=cos(angle),s=sin(angle);
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const [u,v] of path){
   const a=u*c-v*s,b=u*s+v*c;
   left=min(left,a);right=max(right,a);top=min(top,b);bottom=max(bottom,b)
  }
  const w=right-left,d=bottom-top,area=w*d;
  if(best&&area>=best.area)continue;
  const a=(left+right)/2,b=(top+bottom)/2;
  best={area,axis:w>=d?angle:angle+PI/2,long:max(w,d),short:min(w,d),x:a*c+b*s,z:b*c-a*s}
 }
 return best&&best.short>1e-6?best:null
}
export function resolve(p,scale,metric,rule){
 if(!metric)return {x:p.x,z:p.z,yaw:p.yaw||0,extent:0,span:0,method:'point'};
 if(!(rule?.span>0))throw Error('Maket boyutu eksik · '+p.model);
 const longitudinal=metric.width>=metric.depth;
 const long=max(metric.width,metric.depth),short=min(metric.width,metric.depth);
 const rect=p.footprint&&rule.trace!==false?rectangle(p.footprint.lines):null;
 const fixed=!!(rule.basis&&rule.url);
 let x=p.x,z=p.z,yaw=p.yaw||0;
 let method=fixed?'source':'estimate',span=rule.span,aligned=false;
 if(rect){
  const ratio=rect.long/scale/rule.span;
  const form=(rect.short/rect.long)/(short/long);
  // Açık avlu, ayrı müştemilat ve toplu külliye kayıtlarında çizgi,
  // eldeki tek yapının sınırıyla uyuşmayabilir.
  if(ratio>=.48&&ratio<=2.05&&form>=.43&&form<=2.25&&hypot(rect.x-p.x,rect.z-p.z)<=rect.long*.46){
   if(!fixed){span=rect.long/scale;method='trace'}
   if(!fixed||abs(ratio-1)<.38){
    const axis=rect.axis+(longitudinal?0:PI/2);
    const square=short/long>.83||rect.short/rect.long>.83;
    const unit=square?PI/2:PI;
    const bearing=axis+unit*Math.round((yaw-axis)/unit);
    // Belirgin ön cephe yanlış yöne çevrilmesin.
    if(abs(yaw-bearing)<PI*.24){yaw=bearing;aligned=true}
    x=rect.x;z=rect.z
   }
  }
 }
 const extent=span*scale,k=extent/long;
 const transverse=rule.breadth||rule.narrow;
 const ks=transverse?min(span,transverse)*scale/short:
  method==='trace'&&aligned&&rect.short/rect.long<.83?rect.short/short:k;
 const ky=rule.cap?min(k,rule.cap*scale/metric.height):k;
 const kx=longitudinal?k:ks,kz=longitudinal?ks:k;
 return {x,z,yaw,extent,span,method,aligned,rule,k,kx,ky,kz,width:kx*metric.width,depth:kz*metric.depth}
}
export const localGround=(plot,a,b)=>[plot.x+a*cos(plot.yaw)+b*sin(plot.yaw),plot.z-a*sin(plot.yaw)+b*cos(plot.yaw)];
// Nokta, kıyıdaki alanı işaretler. Kızağın ucu suya, iskelenin taş
// eşiği karaya otursun. İmler ve kaynak koordinatlar yerinde kalır.
export function fitShore(map,p){
 const lot=p.plot,s=map.scale;
 if(!lot?.width)return;
 let ahead=0,across=0;
 if(p.model==='kontoskalion'){
  // Yaklaşık 1500 yılı için önerilen tersane boyunca beş ikili göz.
  lot.width=178*s;lot.depth=72*s;
  lot.extent=lot.width;lot.span=178;
  return
 }
 else if(p.model==='military-quay')ahead=20*s;
 // Galata Burnu’nun güncel kıyısından açığa uzanan L biçimli rıhtım.
 // Çapa kara tarafındaki kalıntıda. Modelin +X ucu kıyıya dönük.
 else if(p.model==='varna-galata')across=-31*s;
 // Yerel +Z açık suya bakar. Ölçülen güncel kıyı kesişimine var,
 // ahşap iskelenin %56’sı, taş rıhtımın %25’i suya uzansın.
 else if(p.model==='euripus-quay')ahead=6.1*s+.06*lot.depth;
 else if(p.model==='preveza-quay')ahead=26.5*s+.06*lot.depth;
 else if(p.model==='otranto-quay')ahead=10.1*s-.25*lot.depth;
 // Kıyıdaki nokta sabit kalır. Öteleme yalnız iskele ve kayığa uygulanır.
 else if(p.model==='ayasuluk-harbor')ahead=5.7*s;
 else if(p.model==='smyrna-yard')ahead=13*s;
 else if(p.model==='koroni-borgo')ahead=5*s;
 else if(p.model==='chilia-landing')ahead=4*s;
 else if(p.model==='silistra-port'){
  // Kuzey duvarının önündeki girintinin ağzından, ilk düz kıyıya.
  // Teknenin iki ucu da Tuna tarafında kalır. Kaynak imi yerinde kalır.
  ahead=19.1*s;across=-15*s
 }
 else if(p.model==='chain-tower'){
  const route=map.roads.find(r=>r.kind==='chain');
  if(!route||route.coords.length<2)return;
  const [[x,z],[u,v]]=route.coords;
  lot.yaw=atan2(u-x,v-z);
  // I02'de sargı tezgâhı sağda. Demir halkaların ekseni, model
  // merkezinin solunda ve iki salın ortasında.
  across=lot.width*(1.72822/7.75883);
  lot.chainReach=lot.depth*.489
 }else return;
 [lot.x,lot.z]=localGround(lot,across,ahead);
 lot.waterfront=[across/s,ahead/s]
}
// Su hattına kadar görünen gövde oranı pafta çiziminden yorumlandı.
// Sayılar tarihî bir geminin ölçülmüş su çekimi değildir.
export const drafts={
 'preveza-bastarda':1.6,'preveza-fusta':.85,'preveza-galleon':3.4,
 'euripus-crossing':1.1,'euripus-pontoon':.55
};
export function foundation(plot,model,floor,scale){
 const {width:w,depth:d}=plot;
 const afloat=Object.hasOwn(drafts,model);
 const bridge=/(?:bridge|akkopru|alcak|kunc|valens|galerius-arch|^adana-kopru$)/.test(model);
 const quay=afloat||model!=='mihrimah-port'&&/(?:port$|wharf|yard$|^dock$|quay$|^maiden-fort$|^varna-galata$|^ayasuluk-harbor$|^koroni-borgo$|^chilia-landing$|^jajce-falls$)/.test(model);
 const points=[];
 const cut=/tomb$|tower$|^nebojsa$|^galata|^cemberlitas$|^thess-rotunda$|^sogut-well$/.test(model)?.276:.048;
 let outline=[[.5,.5-cut],[.5-cut,.5],[cut-.5,.5],[-.5,.5-cut],[-.5,cut-.5],[cut-.5,-.5],[.5-cut,-.5],[.5,cut-.5]];
 if(model==='sphendone'){
  // I03'teki yarım daire, kuzeydeki düz şeritle birleşir.
  outline=Array.from({length:25},(_,j)=>[.495*cos(PI*j/24),-.296+.784*sin(PI*j/24)]);
  outline.push([-.493,-.492],[.493,-.492])
 }else if(model==='jaksic'||model==='buda-rondella'||model==='buda-northwest'){
  const n=model==='jaksic'?8:24;
  outline=Array.from({length:n},(_,i)=>[.498*cos(PI*(2*i+1)/n),.498*sin(PI*(2*i+1)/n)])
 }
 for(const [i,j] of outline){
  const [x,z]=localGround(plot,i*w*.985,j*d*.985);
  points.push([x,z,floor(x,z)])
 }
 const heights=points.map(q=>q[2]);
 const center=floor(plot.x,plot.z);
 const hi=max(...heights,center),lo=min(...heights,center);
 // İnce temel kuşağı yüzeydeki küçük eğimleri alır. Köprü açıklıklarının
 // altına dolgu konmaz, rıhtımlar düz su kotuna oturur.
 const pad=afloat?-drafts[model]*scale:min(.18*scale,plot.extent*.018);
 const y=(bridge?min(hi,center+(hi-lo)*.4):quay?center:hi)+pad;
 return {y,points,pad,solid:!bridge&&!quay&&model!=='flag',drop:max(0,y-lo)}
}
