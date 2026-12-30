// Sol üstü (0,0) olan plan görüntüsünde, konumları bilinen dayanaklardan
// en küçük kareler ile altı parametreli afin dönüşüm. Ortalamaları çıkarmak
// sabit terimi iki boyutlu denklem takımından ayırır.
export function matchPlan({anchors,meters}){
 if(!Array.isArray(anchors)||anchors.length<3)throw Error('Üç dayanak gerekli.');
 const mean=f=>anchors.reduce((sum,a)=>sum+f(a),0)/anchors.length;
 const u=mean(a=>a.pixel[0]),v=mean(a=>a.pixel[1]);
 const x=a=>a.pixel[0]-u,y=a=>a.pixel[1]-v;
 const xx=mean(a=>x(a)**2),yy=mean(a=>y(a)**2),xy=mean(a=>x(a)*y(a));
 const det=xx*yy-xy**2;
 if(!(det>Number.EPSILON*xx*yy*64))throw Error('Dayanaklar aynı doğru üzerinde.');
 const coeff=[0,1].map(i=>{
  const c=mean(a=>a.point[i]);
  const xc=mean(a=>x(a)*(a.point[i]-c)),yc=mean(a=>y(a)*(a.point[i]-c));
  return [(xc*yy-yc*xy)/det,(yc*xx-xc*xy)/det,c]
 });
 const fit=([a,b])=>coeff.map(([m,n,c])=>c+m*(a-u)+n*(b-v));
 const residual=({point,pixel})=>{
  const p=fit(pixel);
  return Math.hypot((p[0]-point[0])*meters[0],(p[1]-point[1])*meters[1])
 };
 const rms=Math.sqrt(mean(a=>residual(a)**2));
 return {fit,rms,residuals:anchors.map(residual),residual}
}

// Her ölçüyü bir kez hesap dışında tut ve geriye kalanlarla yerini
// kestir. Özellikle kenarlardaki bir noktaya aşırı bağımlılığı gösterir.
// Model, geride yalnızca doğrusal dayanaklar kalırsa tanımsızdır.
export function checkPlan(reg){
 const estimate=matchPlan(reg);
 const skipped=reg.anchors.map((p,i)=>{
  if(reg.anchors.length<=3)return null;
  const other=reg.anchors.filter((_,k)=>k!==i);
  try{return matchPlan({...reg,anchors:other}).residual(p)}
  catch(e){
   if(!e.message.includes('aynı doğru'))throw e;
   return null
  }
 });
 const known=skipped.filter(Number.isFinite);
 const predictiveRms=known.length===skipped.length?Math.sqrt(known.reduce((s,x)=>s+x*x,0)/known.length):null;
 return {...estimate,skipped,predictiveRms}
}

export function plansFor(city){
 return city.registrations||[city.registration].filter(Boolean)
}
