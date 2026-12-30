// İlave konutların bağlantıları yalnız zemin dokusunda yer alır.
// Tarihî yollar, dönem kayıtları, kot ızgarası ve ölçüm noktaları değişmez.
import {interval} from '../Maket/yollar.mjs';
import {inWater} from '../takvim.mjs';
const {min,max,abs,hypot,sin,cos,floor,ceil}=Math;
const localReach=43,mainReach=84,roadRadius=3.2;
const order=([x,z],[u,v])=>x-u||z-v;

// Binalar, kıyılar ve surlar aynı düzlemde yönlü kutularla sınanır.
// Kısa sokaklar için şehrin tüm parsellerini her defasında tarama.
function barriers(map,houses,trees){
 const unit=map.scale,cell=unit*39,tiles=new Map(),long=[],interiors=[];
 let pass=0;
 function add(x,z,s,c,w,d,owner){
  const ux=abs(w*c)+abs(d*s),uz=abs(w*s)+abs(d*c);
  const o={x,z,s,c,w,d,owner,seen:0,left:x-ux,right:x+ux,low:z-uz,high:z+uz};
  const i=floor((x-ux)/cell),j=floor((x+ux)/cell),a=floor((z-uz)/cell),b=floor((z+uz)/cell);
  if((j-i+1)*(b-a+1)>75){long.push(o);return}
  for(let u=i;u<=j;u++)for(let v=a;v<=b;v++){
   const k=u*65536+v;
   let t=tiles.get(k);
   if(!t)tiles.set(k,t=[]);
   t.push(o)
  }
 }
 function line(points,w,loop=false){
  // Kırık bir surun ve akarsu yatağının düğümlerinde boşluk kalmasın.
  const margin=w*unit;
  for(let i=1;i<points.length+(loop ? 1 : 0);i++){
   const [x,z]=points[i-1],[a,b]=points[i%points.length],d=hypot(x-a,z-b);
   if(d>1e-9)add((x+a)/2,(z+b)/2,(a-x)/d,(b-z)/d,margin,d/2+margin);
  }
 }
 function interior(points){
  let left=Infinity,right=-Infinity,low=Infinity,high=-Infinity;
  for(const [x,z] of points){
   left=min(left,x);right=max(right,x);low=min(low,z);high=max(high,z);
  }
  interiors.push({left,right,low,high,rings:[points]});
 }
 const box=h=>add(h.x,h.z,sin(h.yaw||0),cos(h.yaw||0),h.width*.5,h.depth*.5,h);
 for(const h of houses)box(h);
 for(const t of trees)add(t.x,t.z,0,1,.42*unit,.42*unit);
 for(const w of map.walls)line(w.coords,3);
 for(const s of map.streams)line(s.coords,(s.width||20)/2+1);
 for(const p of map.seas){line(p,1,true);interior(p)}
 for(const p of map.places){
  if(p.plot?.axes){
   for(const a of p.plot.axes)line(a,6);
  }else if(p.plot?.width)box(p.plot);
  else add(p.x,p.z,0,1,p.symbolSize/2,p.symbolSize/2);
  for(const f of p.footprint?.lines||[]){
   line(f,.5);
   if(f.length>=4&&order(f[0],f.at(-1))===0)interior(f);
  }
 }
 function clear(a,b,pad,ignore=null){
  // Döndürülmüş bir kutunun yerel eksenlerine eklenen pay, dünya
  // eksenlerinde en çok köşegen kadar yer kaplar.
  const reach=pad*Math.SQRT2;
  const left=min(a[0],b[0])-reach,right=max(a[0],b[0])+reach;
  const low=min(a[1],b[1])-reach,high=max(a[1],b[1])+reach;
  const i=floor(left/cell),j=floor(right/cell),k=floor(low/cell),l=floor(high/cell);
  pass++;
  function hits(tile){
   for(const o of tile){
    if(o.seen===pass||o.owner===ignore)continue;
    o.seen=pass;
    if(o.right<left||o.left>right||o.high<low||o.low>high)continue;
    if(interval(a,b,o,pad))return true;
   }
   return false;
  }
  if(long.length&&hits(long))return false;
  for(let u=i;u<=j;u++)for(let v=k;v<=l;v++){
   const tile=tiles.get(u*65536+v);
   if(tile&&hits(tile))return false;
  }
  if(map.floor){
   // Orta nokta daima örneklenir. Aralık en çok dört gerçek metredir.
   const dx=b[0]-a[0],dz=b[1]-a[1],length=hypot(dx,dz);
   const n=2*max(1,ceil(length/(unit*8)));
   const limit=.31*length/n;
   let y=map.floor(...a);
   for(let h=1;h<=n;h++){
    const y1=map.floor(a[0]+dx*h/n,a[1]+dz*h/n);
    if(!Number.isFinite(y1-y)||abs(y-y1)>limit)return false;
    y=y1;
   }
  }
  return true;
 }
 // İki ucu da göl içinde kalan bir hat kıyıyı kesmeyebilir.
 // Tüm bağlantılar bir kapıya değdiğinden her kapıyı bir kez denetle.
 function allowed([x,z]){
  for(const area of interiors){
   if(x<area.left||x>area.right||z<area.low||z>area.high)continue;
   if(inWater(x,z,area.rings))return false;
  }
  return true;
 }
 return {clear,allowed};
}

// Kabartı katmanında ana yol 6,4 m enindedir. Harita bu çizgiyi bir
// yapının önünde kestiyse yalnızca görünen bölümlerine bağlan.
function streets(map){
 const result=[],w=roadRadius*map.scale;
 for(const {coords,kind} of map.drawnRoads||map.roads){
  if(kind)continue;
  for(let k=1;k<coords.length;k++){
   let a=coords[k-1],b=coords[k];
   if(order(a,b)>0)[a,b]=[b,a];
   const dx=b[0]-a[0],dz=b[1]-a[1],length=hypot(dx,dz);
   if(length<=1e-9)continue;
   result.push({a,dx,dz,den:dx*dx+dz*dz,
    x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,s:dx/length,c:dz/length,w,d:length/2,
    left:a[0],right:b[0],low:min(a[1],b[1]),high:max(a[1],b[1])});
  }
 }
 return result;
}
export function alleyways(map,houses,trees){
 if(!houses.length||!(map.scale>0))return [];
 const unit=map.scale,doors=[],paths=[];
 const {clear,allowed}=barriers(map,houses,trees||[]);
 for(const h of houses){
  if(h.front){
   if(allowed(h.front))doors.push({p:h.front,shop:h.model.startsWith('tezgah-'),near:h.near});
  }else if(h.anchor){
   const out=d=>[h.x+d*sin(h.yaw),h.z+d*cos(h.yaw)];
   const a=out(h.depth*.46),p=out(h.depth*.5+3.42*unit);
   // Eşik içeride başlar. Yalnız ait olduğu konutu yok say.
   if(allowed(p)&&clear(a,p,.81*unit,h))doors.push({p,a,rear:true});
  }
 }
 if(!doors.length)return paths;
 // X sırası eşit uzaklıklara kararlı bir seçim verir. Yarıçap dışındaki
 // kapılar için çift oluşturulmaz.
 doors.sort((a,b)=>order(a.p,b.p));
 const groups=doors.map((_,i)=>i);
 function root(i){
  while(groups[i]!==i)i=groups[i]=groups[groups[i]];
  return i;
 }
 const edges=[],roads=streets(map);
 for(let i=0;i<doors.length;i++){
  const {p:a,near}=doors[i];
  for(let j=i-1;j>=0;j--){
   const b=doors[j].p,dx=(a[0]-b[0])/unit;
   if(dx>localReach)break;
   const dz=(a[1]-b[1])/unit;
   if(abs(dz)>localReach)continue;
   const d=hypot(dx,dz);
   if(d<1||d>localReach)continue;
   const samePlace=near&&near===doors[j].near;
   const price=d*(samePlace ? 0.88 : 1);
   edges.push({i,j,price});
  }
 }
 edges.sort((a,b)=>a.price-b.price);
 const degree=new Uint8Array(doors.length),linked=new Uint8Array(doors.length);
 for(const {i,j} of edges){
  const r=root(i),v=root(j);
  if(r===v||degree[i]>=3||degree[j]>=3)continue;
  const a=doors[i],b=doors[j];
  const width=a.rear||b.rear ? 2.37 : (a.shop&&b.shop ? 3.15 : 3.27);
  if(!clear(a.p,b.p,unit*width*.5))continue;
  // Bir dizinin sokağı zaten caddeye değiyorsa ikinci kol gereksizdir.
  // Tamamı aynı cadde üstündeyse zemine fazladan taş döşeme çizme.
  const low=min(a.p[1],b.p[1]),high=max(a.p[1],b.p[1]);
  let covered=false;
  for(const road of roads){
   if(b.p[0]>road.right+road.w||a.p[0]<road.left-road.w||
      low>road.high+road.w||high<road.low-road.w)continue;
   const hit=interval(a.p,b.p,road,0);
   if(!hit)continue;
   linked[r]=1;
   if(hit[0]===0&&hit[1]===1){covered=true;break}
  }
  if(!covered)paths.push({coords:[a.p,b.p],width});
  degree[i]++;degree[j]++;groups[v]=r;
  if(linked[v])linked[r]=1;
 }
 // Birleşen her dizi için ana yoldaki en yakın erişilebilir noktayı bul.
 const candidates=[],reach=unit*mainReach;
 for(let i=0;i<doors.length;i++){
  const r=root(i);
  if(linked[r]||degree[i]>=3)continue;
  const {p:[x,z]}=doors[i];
  for(const road of roads){
   if(x<road.left-reach||x>road.right+reach||z<road.low-reach||z>road.high+reach)continue;
   const {a,dx,dz,den}=road;
   const u=((x-a[0])*dx+(z-a[1])*dz)/den;
   const t=max(0,min(1,u));
   const q=[a[0]+dx*t,a[1]+dz*t];
   const d=hypot(x-q[0],z-q[1])/unit;
   if(d<=1||(u===t&&d<=roadRadius)){
    linked[r]=1;
    degree[i]++;
    break;
   }
   if(d<=mainReach)candidates.push({i,q,d});
  }
 }
 candidates.sort((a,b)=>a.d-b.d||a.i-b.i||order(a.q,b.q));
 for(const {i,q} of candidates){
  const r=root(i);
  if(linked[r])continue;
  const {p,rear}=doors[i],width=rear ? 2.65 : 3.67;
  if(!clear(p,q,unit*width*.5))continue;
  linked[r]=1;degree[i]++;
  paths.push({coords:[p,q],width,main:true});
 }
 for(const [i,{a,p}] of doors.entries()){
  if(a&&degree[i])paths.push({coords:[a,p],width:1.55,door:true});
 }
 return paths;
}
