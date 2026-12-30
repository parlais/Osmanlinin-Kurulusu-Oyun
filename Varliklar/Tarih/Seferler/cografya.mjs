// Geniş alanlar için küresel azimutal eş uzaklık. İki işaret arasındaki
// ölçüm doğrudan enlem ve boylamdan yapılır. R, IUGG ortalama yarıçapıdır.
const {acos,asin,atan2,cos,sin,hypot,PI,max,min,abs,floor}=Math;
const rad=PI/180,R=6371008.8;
const clip=n=>max(-1,min(1,n));
export function greatCircle([p,l],[a,b]){
 const d=sin(rad*(p-a)*.5)**2+cos(rad*p)*cos(rad*a)*sin(rad*(l-b)*.5)**2;
 return 2*R*asin(Math.sqrt(min(1,max(0,d))))
}
export function regionProjection([phi,lon]){
 const c=cos(rad*phi),s=sin(rad*phi);
 const forward=([p,l])=>{
  const d=(l-lon)*rad,f=cos(rad*p),g=sin(rad*p);
  const a=acos(clip(s*g+c*f*cos(d)));
  const k=a<1e-9?R:R*a/sin(a);
  return [k*f*sin(d),-k*(c*g-s*f*cos(d))]
 };
 forward.inverse=(x,z)=>{
  const r=hypot(x,z);
  if(r<1e-7)return [phi,lon];
  const a=r/R,f=sin(a)/r,g=cos(a);
  return [asin(clip(g*s-z*f*c))/rad,lon+atan2(x*f,g*c+z*f*s)/rad]
 };
 return forward
}
let heights;
export function regionalGrid(map,e){
 if(!heights)heights=Uint8Array.from(atob(e.data),s=>s.charCodeAt(0));
 const grid=241,radius=86/map.scale,rows=[];
 const project=regionProjection(map.city.center);
 function sample(p,l){
  const x=(l-e.west)*e.step,y=(e.north-p)*e.step;
  if(x<0||x>=e.w-1||y<0||y>=e.h-1)return 0;
  const i=floor(x),j=floor(y),a=x-i,b=y-j;
  const k=i+e.w*j,v=k+e.w;
  return ((heights[k]*(1-a)+heights[k+1]*a)*(1-b)+(heights[v]*(1-a)+heights[v+1]*a)*b)*e.quantum
 }
 for(let j=0;j<grid;j++){
  const row=[];
  for(let i=0;i<grid;i++){
   const [p,l]=project.inverse((2*i/(grid-1)-1)*radius,(2*j/(grid-1)-1)*radius);
   row.push(sample(p,l))
  }
  rows.push(row)
 }
 return {grid,radius,rows,tiles:e.tiles,credit:'Mapzen • USGS GMTED2010, SRTM. NOAA ETOPO1.'}
}
// Aynı kenarı paylaşan iki pafta metreye çevrildikten sonra dahi aynı
// noktalarla birleşir. Uzun meridyen ve paraleller ara örnekler alır.
function projectLine(path,xy){
 const a=[];
 for(let i=0;i<path.length;i++){
  const p=path[i],q=path[(i+1)%path.length];
  const count=max(1,Math.ceil(max(abs(p[0]-q[0]),abs(p[1]-q[1]))*3));
  for(let j=0;j<count;j++){
   const t=j/count;a.push(xy([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]))
  }
 }
 return a
}
export function regionalWater(map,sheets){
 const parts=[];
 for(const [a,b,groups] of sheets){
  const [x,z]=map.xy([a+2.5,b+2.5]);
  if(max(abs(x),abs(z))>120+450000*map.scale)continue;
  for(const [exterior,...holes] of groups){
   const ring=projectLine(exterior,map.xy);
   if([0,1].some(i=>ring.every(p=>p[i]<-120)||ring.every(p=>p[i]>120)))continue;
   parts.push({ring,holes:holes.map(line=>projectLine(line,map.xy))})
  }
 }
 return parts
}


// Adlar için yaklaşık yazı merkezi ve metre cinsinden sığabilecek yazı genişliği.
// Akarsu genişlikleri baskıda okunabilsin diye sembolik tutulur.
const waters=[
 ['Karadeniz',43.25,33.5,890000],['Akdeniz',34.15,24.5,1030000],
 ['Marmara Denizi',40.735,28.06,112000],['İzmit Körfezi',40.737,29.605,39200],
 ['Ege Denizi',38.7,24.8,155000],['Adriyatik',42.5,16.2,175000],
 ['İznik Gölü',40.435,29.505,24700],['Sapanca',40.716,30.235,13900],
 ['Tuz Gölü',38.78,33.393,42000],['Van Gölü',38.646,42.797,81000],
 ['Balaton',46.827,17.784,47600],['Urmiye Gölü',37.69,45.31,51500],
 ['Beyşehir',37.79,31.52,20100],['Manyas',40.19,27.956,13400]
];
export function regionalInland(map,data){
 const parts=[],streams=[],names=[];
 const outside=pts=>[0,1].some(i=>pts.every(p=>p[i]<-120)||pts.every(p=>p[i]>120));
 for(const [name,source,[exterior,...holes]] of data.lakes){
  const ring=exterior.map(map.xy);
  if(outside(ring))continue;
  parts.push({name,source,ring,holes:holes.map(h=>h.map(map.xy))})
 }
 for(const [name,source,paths] of data.rivers){
  const large=['Tuna','Dicle','Fırat','Nil','Dinyeper','Don','Şattülarap'].includes(name);
  for(const path of paths){
   const coords=path.map(map.xy);
   if(outside(coords))continue;
   let line=[];
   const append=()=>{
    if(line.length>1)streams.push({name,source,large,coords:line});
    line=[]
   };
   for(let i=1;i<coords.length;i++){
    const a=coords[i-1],b=coords[i];
    if(outside([a,b])){append();continue}
    if(!line.length)line.push(a);
    line.push(b)
   }
   append()
  }
 }
 for(const [name,lat,lon,span] of waters){
  const [x,z]=map.xy([lat,lon]);
  if(max(abs(x),abs(z))<120)names.push({x,z,span,name})
 }
 return {parts,streams,names}
}
