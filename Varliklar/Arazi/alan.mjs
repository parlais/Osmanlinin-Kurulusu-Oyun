// Sağ el sistemi, metre. Merkez (0,0). x doğuya, z güneye bakar.
export const {abs,min,max,sqrt,cos,sin,PI,floor}=Math;
export const tau=2*PI;
export const clamp=x=>min(1,max(0,x));
// Kayalık gölgesi, ufuk sisi ve su parlaması renk çarpanını birin üzerine
// çıkarabilir. glTF COLOR_0 için her bileşeni [0,1] aralığında sakla.
export function vertexColor(T,values,size=3){
 const attr=new T.Float32BufferAttribute(values,size);
 const data=attr.array;
 for(let i=0;i<data.length;i++)data[i]=clamp(data[i]);
 return attr;
}
export const mix=(a,b,t)=>a+(b-a)*t;
export function step(lo,hi,x){
 const t=clamp((x-lo)/(hi-lo));
 return t*t*(3-2*t);
}

// Aynı görevin tarayıcıda ve dışa aktarımda aynı yeri göstermesi için
// rastgele dizi yalnızca görev kimliğine bağlı.
function seedOf(key){
 let n=12377;
 for(const c of key)n=Math.imul(n^c.charCodeAt(0),16777619);
 return n;
}
export function sequence(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function field(seed){
 const data=new Float32Array(65536),rnd=sequence(seed);
 for(let i=0;i<data.length;i++)data[i]=rnd();
 return (x,z)=>{
  const a=floor(x),b=floor(z),u=x-a,v=z-b,f=u*u*(3-2*u),g=v*v*(3-2*v);
  const i=a&255,j=(a+1)&255,k=(b&255)<<8,l=((b+1)&255)<<8;
  return mix(mix(data[i+k],data[j+k],f),mix(data[i+l],data[j+l],f),g);
 };
}

// Haritadaki tek su çokgeni ya deniz, ya iki kıyısı da görünen bir nehir.
// İznik'in gölü batıdadır. Burada da kıyı boyunca u artar, v suya bakar.
function shoreline(polygon,noise){
 if(!polygon?.length)return null;
 const west=polygon[0][1]===-26&&polygon.at(-1)[1]===26;
 const path=west?polygon.slice(1,-1).map(([x,z])=>[z,-x]):polygon;
 const end=west?26:32;
 const cut=path.findIndex(([u])=>u===end)+1;
 const other=path.slice(cut).reverse();
 const river=other.length>1&&other.some(([u,v])=>v<26);
 const interpolate=(line,u)=>{
  if(u<=line[0][0])return line[0][1];
  for(let i=1;i<line.length;i++){
   const b=line[i];
   if(u<=b[0]){
    const a=line[i-1];
    return mix(a[1],b[1],(u-a[0])/(b[0]-a[0]));
   }
  }
  return line.at(-1)[1];
 };
 const line=path.slice(0,cut);
 const wiggle=u=>(noise(u*.68,8)-.5)*.26+(noise(u*.13,3)-.5)*.24
    +(noise(u*.043,20)-.5)*16*step(end-1,end+28,abs(u));
 const left=u=>interpolate(line,u)+wiggle(u);
 const right=river?u=>interpolate(other,u)+wiggle(u):()=>260;
 const depth=(x,z)=>{
  const u=west?z:x,v=west?-x:z;
  return min(v-left(u),right(u)-v);
 };
 const point=(u,v)=>west?[-v,u]:[u,v];
 return {west,left,right,river,depth,point,end};
}

// M01 değirmeninin taş oluğu suya çok yakınsa kısa çıkışı sahile bağla.
// Uzak değirmenlerde yolu kesip keyfî bir su kolu açmıyoruz.
function millRaces(scene,shore){
 const list=[];
 if(!shore)return list;
 for(const p of scene.placements){
  if(p.asset!=='mill')continue;
  const c=cos(p.yaw||0),s=sin(p.yaw||0),scale=p.scale??1;
  for(const sign of [-1,1]){
   const dx=sign*s,dz=sign*c;
   const outlet=p.level===1?2.30:p.level>1?2.54:2.42;
   const edge=sign<0?-3.43:2.89;
   const x=p.x+(outlet*c+edge*s)*scale,z=p.z+(-outlet*s+edge*c)*scale;
   let d=0;
   while(d<3.4&&shore.depth(x+d*dx,z+d*dz)<.36)d+=.06;
   if(d>=3.4)continue;
   const point=(a,b)=>[x+a*dx+b*dz,z+a*dz-b*dx];
   const w=.965*scale;
   const contains=(u,v)=>{
    const a=(u-x)*dx+(v-z)*dz,b=(u-x)*dz-(v-z)*dx;
    return a>-.15&&a<d+.14&&abs(b)<w+.22;
   };
   list.push({x,z,d,w,point,contains,top:.174*scale});
   break;
  }
 }
 return list;
}

function tracks(scene,noise){
 const paths=[];
 function extend(p,q,list,seed){
  const x=p[0],z=p[1],inX=abs(x)>=32,inZ=abs(z)>=26;
  if(!(inX||inZ))return;
  const sign=Math.sign(inX?x:z),vx=x-q[0],vz=z-q[1];
  // Oyun sınırını aşan yol doğal bir kıvrımla yamaca uzanır.
  const drift=max(-.7,min(.7,(inX?vz:vx)/(sqrt(vx*vx+vz*vz)||1)));
  for(const d of [3,7,13,22,35,60]){
   const bend=(noise(d*.05,seed)-.5)*d*.9+drift*min(12,d);
   list.push(inX?[x+d*sign,z+bend]:[x+bend,z+d*sign]);
  }
 }
 for(const [index,route] of scene.roads.entries()){
  const left=[],right=[];
  extend(route[0],route[1],left,index+18);
  extend(route.at(-1),route.at(-2),right,index+52);
  const pts=left.reverse().concat(route,right),r=(scene.roadWidths[index]||2.6)/2;
  for(let i=1;i<pts.length;i++){
   const [a,b]=pts[i-1],[c,d]=pts[i],dx=c-a,dz=d-b;
   const inv=1/(dx*dx+dz*dz||1);
   paths.push({a,b,dx,dz,inv,r,loX:min(a,c)-r-4,hiX:max(a,c)+r+4,
     loZ:min(b,d)-r-4,hiZ:max(b,d)+r+4});
  }
 }
 // Uzun yolun uzaktaki parçalarını her zemin noktasında yeniden gezme.
 const stride=20,half=stride/2,cell=5;
 const roads=Array.from({length:stride*stride},()=>[]);
 for(const p of paths){
  const loX=max(0,floor(p.loX/cell+half)),hiX=min(stride-1,floor(p.hiX/cell+half));
  const loZ=max(0,floor(p.loZ/cell+half)),hiZ=min(stride-1,floor(p.hiZ/cell+half));
  for(let i=loX;i<=hiX;i++)for(let j=loZ;j<=hiZ;j++)roads[j*stride+i].push(p);
 }
 // İşaretli uzaklık. Yol ortasında eksi yarı genişlik, kenarında sıfır.
 return (x,z)=>{
  let result=6;
  const ix=floor(x/cell+half),iz=floor(z/cell+half);
  const list=ix<0||ix>=stride||iz<0||iz>=stride?paths:roads[iz*stride+ix];
  for(let i=0;i<list.length;i++){
   const p=list[i];
   if(x<p.loX||x>p.hiX||z<p.loZ||z>p.hiZ)continue;
   const a=x-p.a,b=z-p.b,t=clamp((a*p.dx+b*p.dz)*p.inv);
   const dx=a-p.dx*t,dz=b-p.dz*t;
   result=min(result,sqrt(dx*dx+dz*dz)-p.r);
  }
  return result;
 };
}

const trees=new Set(['oak','pine','snow-pine','cypress','olive','palm']);
function footprints(scene,dimensions){
 const scale=4,w=20,h=18,grid=Array.from({length:w*h},()=>[]);
 for(const p of scene.placements){
  if(p.support||p.y>0)continue;
  const isTree=trees.has(p.asset),isCrop=p.asset==='wheat';
  const [width,depth]=dimensions[p.asset]||[1,1];
  const x=p.x,z=p.z,k=(p.scale??1)*.5;
  const a=width*k,b=depth*k;
  const extent=sqrt(a*a+b*b)+3;
  const cosY=cos(p.yaw||0),sinY=sin(p.yaw||0);
  const person=p.layer==='kadro',building=p.layer==='mekan',natural=p.layer==='cevre';
  const water=['boat','cog','galley','raft','chain','bridge','edirne-bridge','dock','shipyard','izmit-wharf','danube-port'].includes(p.original??p.asset);
  const paved=['fountain','well','bath','school','bazaar','mosque','library','hagia-sophia','suleymaniye','green-imaret','galata','iznik-gate','theodosian-gate'].includes(p.original??p.asset);
  const heavy=['rock','boulder','bush','haystack','dune'].includes(p.asset);
  const shape={
   x,z,a,b,cosY,sinY,isCrop,isTree,person,building,water,paved,
   dust:building?1:natural?isCrop?1:.12:.28,shade:person?.46:heavy?.47:building?.49:isTree?.22:isCrop?.10:.43,
   round:person||isTree||natural&&!isCrop,
   fringe:building?1.55:person?.31:isTree?.72:max(.21,min(a,b)*.66),
   // Toprakta kapladıkları alan çevre çapından küçük olanlar.
   tight:person?.31:isTree?.26:heavy?.74:water?.84:building?.85:.72,
  };
  for(let j=max(0,floor((z-extent)/scale+h/2));j<=min(h-1,floor((z+extent)/scale+h/2));j++)
   for(let i=max(0,floor((x-extent)/scale+w/2));i<=min(w-1,floor((x+extent)/scale+w/2));i++)
    grid[j*w+i].push(shape);
 }
 const hit={ao:1,dust:0,free:8,paving:0,water:1,shade:0,furrow:0};
 // Sık sorgulanan bu işlem tek bir kayıt döndürür. Sonucu başka çağrının
 // ötesine saklamak isteyen sayısal değerleri kopyalar.
 return (x,z)=>{
  let ao=1,dust=0,free=8,paving=0,water=1,shade=0,furrow=0;
  const i=floor(x/scale+w/2),j=floor(z/scale+h/2);
  if(i>=0&&i<w&&j>=0&&j<h){
   const list=grid[i+j*w];
   for(let n=0;n<list.length;n++){
    const p=list[n],dx=x-p.x,dz=z-p.z;
    const u=abs(dx*p.cosY-dz*p.sinY),v=abs(dx*p.sinY+dz*p.cosY);
    const da=u-p.a,db=v-p.b;
    const dist=max(da,db),ax=max(0,da),az=max(0,db);
    const edge=dist<0?dist:sqrt(ax*ax+az*az);
    if(edge>2.7)continue;
    free=min(free,p.isTree?edge+min(p.a,p.b)*.55:edge);
    if(p.paved)paving=max(paving,1-step(.6,2.7,edge));
    if(p.isCrop){
     dust=max(dust,1-step(.04,.46,edge));
     const row=.71+.24*cos(u*10.4+.2*sin(v*2.8));
     furrow=max(furrow,(1-step(-.08,.49,edge))*row)
    }
    else dust=max(dust,p.dust*(1-step(-.2,1.9,edge)));
    const r=p.round?(sqrt((u/p.a)**2+(v/p.b)**2)-p.tight)*min(p.a,p.b)
                  :max(u-p.a*p.tight,v-p.b*p.tight);
    const shadow=1-p.shade*(1-step(-p.fringe*.4,p.fringe,r));
    if(p.water)water*=shadow;
    ao*=shadow;
    if(p.isTree||p.building)shade=max(shade,1-step(-.4,1.7,edge));
   }
  }
  hit.ao=max(.28,ao);hit.free=free;hit.dust=dust;hit.furrow=furrow;
  hit.water=max(.48,water);hit.paving=paving;hit.shade=shade;
  return hit;
 };
}

export function survey(scene,options){
 const seed=seedOf(scene.missions?.[0]||scene.name||'şehir'),noise=field(seed);
 const biome=scene.biome||'forest',shore=shoreline(scene.water?.[0],noise);
 const depth=shore?.depth||(()=>-200),road=tracks(scene,noise);
 const occupied=footprints(scene,options.dimensions||{}),channels=millRaces(scene,shore);
 const space=channels.length?(x,z)=>{
  const hit=occupied(x,z);
  for(const channel of channels)if(channel.contains(x,z)){
   hit.free=-1;hit.dust=1;hit.ao*=.72;
  }
  return hit;
 }:occupied;
 const boats=scene.placements.filter(p=>['boat','cog','galley','raft'].includes(p.original??p.asset)).map(
  p=>({...p,size:options.dimensions?.[p.asset]||[2.4,5]}));
 const crag=scene.placements.some(p=>p.asset==='pass')||scene.name==='Dimbos';
 const urban=scene.placements.some(p=>['school','library','bath','bazaar','mosque','fountain','hagia-sophia','suleymaniye','green-imaret','galata','iznik-gate','theodosian-gate','cairo-house','vienna-house','bursa-citadel','izmit-castle'].includes(p.asset));
 const snow=biome==='winter',sand=biome==='desert',marsh=biome==='marsh';
 const relief=({steppe:.52,coast:.85,marsh:.43,winter:1.16,desert:.64})[biome]||1;
 const time=options.time||scene.lighting?.time||'day';
 const height=(x,z)=>{
  const d=depth(x,z);
  if(d>-.35)return -.05*step(-.35,0,d)-.64*step(0,2.8,d);
  // Yerleşim çevresinde 0.5 metre örnek aralığı vardır. Bina tabanına ve
  // yola yaklaşınca kabartma bastırılır, planın kotu aynen korunur.
  const offset=max(abs(x)-32,abs(z)-26),free=space(x,z).free;
  if(free<.72)return 0;
  const path=road(x,z);
  const loose=step(.72,2.3,free)*step(-.4,1.1,path)*step(-.35,-2,d);
  const local=loose*(.12*noise(x*.38,z*.38)+.08*noise(x*.8,z*.8));
  if(offset<=0)return local;
  const n=noise(x*.036,z*.036),v=noise(x*.084,z*.084),h=noise(x*.013,z*.013);
  const slope=step(0,crag?10:19,offset);
  const far=step(49,148,offset),main=step(16,70,offset);
  const bank=step(-.35,-4-main*11,d),ridge=(1-abs(n*2-1))**2;
  const side=crag?step(26,43,abs(x)):0;
  const near=crag?(1.8+2.9*side):1.4;
  const hills=slope*(.27+n+v*.55)*near+main*(1.3+n*4+v*2)+far*(6+14*h+18*ridge+3*v);
  const dunes=sin(x*.44+sin(z*.48)*.6+z*.27);
  const wind=sand?slope*(dunes+.3*cos(x*1.42-z*.19))*.78:0;
  // Yakın yerleşim şeridinde düşük eğimli düzlüklerle koruluk sırtları
  // birbirini izler. Daha uzakta dağ rölyefi yeniden tam yüksekliğe çıkar.
  const gradient=noise(x*.024+28,z*.024);
  const flanks=(1+sin(Math.atan2(z,x)*4+seed%32+gradient*1.78))*.5;
  const rise=urban?step(.76,.953,.2*gradient+.8*flanks):step(.625,.818,gradient);
  const belt=step(58,78,max(abs(x),abs(z)));
  const terraces=crag?1:mix(.062,1,max(rise,belt));
  return (local*(1-slope)+bank*relief*(hills+wind)*mix(.38,1,max(loose,far)))*terraces;
 };
 return {seed,noise,biome,shore,depth,road,space,crag,urban,snow,sand,marsh,time,height,boats,channels};
}

// Yerleşim dışına sıkıştırılmış örnekler koyarak sahneyi dört yönde de
// kesintisiz sıradağlara uzat. Sabit alanın kenarı çıplak kalmaz.
export function axis(limit,compact=false){
 const span=limit*(compact?3:4);
 const out=Array.from({length:span+1},(_,i)=>i*limit*2/span-limit);
 let x=limit;
 for(let i=0;i<23;i++){
  x+=.61*1.205**i;
  out.push(x);out.unshift(-x);
 }
 return out;
}
