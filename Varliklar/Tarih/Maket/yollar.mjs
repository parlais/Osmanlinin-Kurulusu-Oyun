// Haritadaki yol bazen bir ziyaret sırasını anlatır ve durak olarak
// yapının merkezini kullanır. Makette taş döşemeyi avlu sınırında kes.
// Koordinatları ve asıl haritadaki geçiş sırasını değiştirme.
const {min,max,hypot,cos,sin,abs}=Math;
const open=/(?:gate|iznik-(?:istanbul|yenisehir)|bursa-hisar|plovdiv-hisar|zindan|karntnertor|schottentor|zuweila|wastani|bridge|kunc|akkopru|alcak|valens|arch|street|^town$|^pass$|^camp$|stall|^flag$|^bazaar$|^hippodrome$|rumeli-fort)/;
export function obstacles(map){
 return map.places.filter(p=>p.model&&p.plot?.width&&p.model!=='basilica-cistern'&&!open.test(p.model)).map(({plot:p,id})=>({
  x:p.x,z:p.z,c:cos(p.yaw),s:sin(p.yaw),w:p.width*.5,d:p.depth*.5,id
 }))
}
// Doğru parçasını yapının yerel eksenlerine çevirip iki şeritle kesiştir.
export function interval([x,z],[x1,z1],o,pad){
 const dx=x-o.x,dz=z-o.z,u=x1-x,v=z1-z;
 const {c,s,w,d}=o;
 let lo=0,hi=1;
 for(const [start,rate,edge] of [[dx*c-dz*s,u*c-v*s,w+pad],[dx*s+dz*c,u*s+v*c,d+pad]]){
  if(abs(rate)<1e-12){
   if(abs(start)>=edge)return null;
   continue
  }
  const a=(-edge-start)/rate,b=(edge-start)/rate;
  lo=max(lo,min(a,b));hi=min(hi,max(a,b));
  if(hi-lo<=1e-9)return null
 }
 return [lo,hi]
}
export function visibleRoads(map){
 const lots=obstacles(map),out=[],pad=map.scale*3.28;
 for(const road of map.roads){
  if(road.kind){out.push(road);continue}
  const path=road.coords;
  let pts=[];
  const emit=()=>{
   if(pts.length>1)out.push({...road,coords:pts});
   pts=[]
  };
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],u=b[0]-a[0],v=b[1]-a[1],len=hypot(u,v);
   const point=t=>[a[0]+t*u,a[1]+t*v];
   if(len<1e-8)continue;
   const cuts=lots.map(o=>interval(a,b,o,pad)).filter(Boolean).sort(([x],[y])=>x-y);
   let start=0;
   for(const [t,end] of cuts){
    if((t-start)*len>1e-7){
     if(!pts.length)pts.push(point(start));
     pts.push(point(t))
    }
    emit();
    start=max(start,end)
   }
   if((1-start)*len>1e-7){
    if(!pts.length)pts.push(point(start));
    pts.push(b)
   }
  }
  emit()
 }
 return out
}
