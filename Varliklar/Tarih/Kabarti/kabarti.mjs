// Maket arazisi. X doğu, Z güney, Y yukarı. chart() ile aynı metre ölçeği.
import {inWater} from '../takvim.mjs';
import {alleyways} from '../Semt/sokak.mjs';

const {abs,min,max,cos,sin,floor:down,ceil,hypot,imul}=Math;
const clamp=(n,a=0,b=1)=>min(b,max(a,n));
const mix=(a,b,t)=>a+(b-a)*t;
function smooth(a,b,x){
 const t=clamp((x-a)/(b-a));
 return t*t*(3-2*t)
}
function seed(i,j){
 let n=imul(i,0x8da6b343)^imul(j,0xd8163841);
 n=imul(n^(n>>>16),0x7feb352d);
 return ((n^(n>>>15))>>>0)/4294967296
}
function noise(x,z){
 const i=down(x),j=down(z),u=smooth(0,1,x-i),v=smooth(0,1,z-j);
 return mix(mix(seed(i,j),seed(i+1,j),u),mix(seed(i,j+1),seed(i+1,j+1),u),v)
}
function distinct(path,loop=false){
 const a=path.filter(([x,z],i)=>!i||hypot(x-path[i-1][0],z-path[i-1][1])>1e-6);
 if(loop&&a.length>1&&hypot(a.at(-1)[0]-a[0][0],a.at(-1)[1]-a[0][1])<1e-6)a.pop();
 return a
}
// Kısa akarsu kırıklarını, yatağın yarı enini aşmadan yumuşat.
// Uçlar ve başka kollara bağlanan konumlar aynı kalır.
function bends(path,width){
 const p=distinct(path);
 if(p.length<3)return p;
 const points=[p[0]];
 for(let j=1;j<p.length-1;j++){
  const [x,z]=p[j],a=p[j-1],b=p[j+1];
  const l=hypot(x-a[0],z-a[1]),r=hypot(x-b[0],z-b[1]);
  const length=min(.39*l,.39*r,.84*width);
  const u=(a[0]-x)/l,v=(a[1]-z)/l,w=(b[0]-x)/r,y=(b[1]-z)/r;
  if(length<.025||abs(u*y-v*w)<.075){points.push(p[j]);continue}
  for(let k=0;k<=4;k++){
   const s=length*(1-k/4)**2,t=length*(k/4)**2;
   points.push([x+u*s+w*t,z+v*s+y*t])
  }
 }
 points.push(p.at(-1));return points
}
// Birkaç su halkası paftanın içinde kesiliyor. Yalnızca açık uçları,
// alçak vadi ya da kıyının dış kesimdeki doğrultusuna göre devam ettir.
// Özgün halkalar, dönem işaretleri ve izdüşüm değişmez.
function coverage(map){
 const rings=map.seas.map(a=>distinct(a,true)).filter(a=>a.length>=3);
 const p=rings[0];
 if(!p)return rings;
 const id=map.city.id;
 if(id==='istanbul'&&p.length===142){
  p.splice(140,2,[37,46],[43,50],[50,58],[57,68],[61,78],[75,84],[84,93],[-93,93],[-93,43],[-79,46],[-69,45]);
  p.splice(106,0,[27,-38],[33,-44],[32,-50],[27,-56],[25,-63],[24,-68],[30,-74],[36,-80],[43,-93],
   [54,-93],[49,-83],[43,-77],[35,-72],[32,-66],[33,-57],[38,-53],[43,-47],[40,-42],[33,-37])
 }else if(id==='cimpe'&&p.length===434){
  p.push([51,-39],[60,-36],[66,-40],[77,-43],[93,-42],[93,4],[76,5],[65,-3],[56,-4],[52,10],[47,11]);
  p.splice(154,0,[-46,48],[-42,57],[-45,69],[-39,81],[-37,93],[-93,93],[-93,-35],[-84,-33],[-76,-28],[-66,-27])
 }else if(id==='bagdat'&&p.length===133){
  p.push([39,55],[46,68],[43,80],[48,93],[45,93],[40,80],[43,68],[36,55]);
  p.splice(54,0,[-12,-39],[-16,-48],[-12,-64],[-18,-76],[-21,-93],[-18,-93],[-15,-76],[-9,-64],[-13,-48],[-9,-39])
 }else if(id==='edirne'&&p.length===24){
  p.push([-78,30],[-93,38],[-93,42],[-77,33]);
  p.splice(12,0,[34,69],[46,82],[49,93],[53,93],[49,81],[37,67])
 }else if(id==='viyana'&&p.length===22){
  p.push([-13,-93],[-10,-93])
 }else if(id==='belgrad'&&p.length===49){
  p.push([-22,93],[6,93])
 }
 return rings
}

// Güncel yaklaşık su yüzeyi, denizden metre. Akarsu kollarında kıyı
// eğimini almamak için su poligonu içindeki düşük DEM örneklerini kullan.
// Vidin ana ve yakın planda aynı doğruya bağlanır.
const levels={
 iznik:83,beysehir:1122,otlukbeli:1890,belgrad:67,budin:96,estergon:101,
 bagdat:32,kahire:13,edirne:33,viyana:158,zigetvar:110,filibe:156,
 mohac:85,nigbolu:21,vidin:32,silistre:9,kili:1,adana:19
};
const lakeSources={
 beysehir:'https://dergipark.org.tr/en/download/article-file/302778',
 otlukbeli:'https://jmo.org.tr/resimler/ekler/1d7c01fc3fd4189_ek.pdf'
};
function sample(h,n,u,v){
 u=clamp(u,0,n-1);v=clamp(v,0,n-1);
 const i=min(n-2,down(u)),j=min(n-2,down(v)),k=j*n+i;
 u-=i;v-=j;
 const a=h[k],b=h[k+1],c=h[k+n],d=h[k+n+1];
 return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)
}
// Satır taramasıyla birleşik su maskesi. Komşu poligonların ortak iç
// sınırları kıyı olarak boyanmıyor.
function shoreline(rings,n,unit,E){
 const wet=new Uint8Array(n*n),borders=[];
 for(const ring of rings){
  const rows=Array.from({length:n},()=>[]);
  const edge=[];
  for(let k=0;k<ring.length;k++){
   const [x,z]=ring[k],[a,b]=ring[(k+1)%ring.length],dx=a-x,dz=b-z;
   const s=1e-4/hypot(dx,dz),u=(x+a)*.5,v=(z+b)*.5;
   const left=inWater(u-dz*s,v+dx*s,rings),right=inWater(u+dz*s,v-dx*s,rings);
   edge.push(left===right?0:left?1:-1);
   const from=max(0,ceil((min(z,b)+E)/unit)),to=min(n,ceil((max(z,b)+E)/unit));
   for(let j=from;j<to;j++)rows[j].push((E+x+dx*(j*unit-E-z)/dz)/unit)
  }
  borders.push(edge);
  for(let j=0;j<n;j++){
   const row=rows[j].sort((a,b)=>a-b);
   for(let i=1;i<row.length;i+=2)wet.fill(1,j*n+clamp(ceil(row[i-1]),0,n),j*n+clamp(ceil(row[i]),0,n))
  }
 }
 return {wet,borders}
}
// Yerel ızgarada yalnızca bir doğru parçasının çevresindeki kuşak taranır.
function segment(g,a,b,width,visit){
 const {E,unit,n}=g,x=a[0],z=a[1],dx=b[0]-x,dz=b[1]-z;
 const den=dx*dx+dz*dz||1;
 const z0=max(0,ceil((min(z,b[1])-width+E)/unit)),z1=min(n-1,down((max(z,b[1])+width+E)/unit));
 for(let j=z0;j<=z1;j++){
  const q=j*unit-E-z;
  const l=dz?clamp((q-width)/dz):0,r=dz?clamp((q+width)/dz):1;
  const x0=max(0,ceil((x+min(l*dx,r*dx)-width+E)/unit)),x1=min(n-1,down((x+max(l*dx,r*dx)+width+E)/unit));
  for(let i=x0;i<=x1;i++){
   const p=i*unit-E-x,t=clamp((p*dx+q*dz)/den),u=p-t*dx,v=q-t*dz;
   const d=Math.sqrt(u*u+v*v);
   if(d<=width)visit(j*n+i,d,t)
  }
 }
}
// İnce DEM parçalarında ana ağın dış düğümleri ve sıfır kotu değişmez.
// Kaplama şeritleri de ilgili hücrelerde aynı köşegenlerden kesilir.
// İç limandaki kızaklar suya inebilmelidir. Bugünkü dolgu alanının
// yükseltisini döneme ait varsaymak yerine yalnız tersane zeminini düzle.
function slipways(map){
 if(map.city.id!=='istanbul')return [];
 return map.places.filter(p=>p.plot?.width&&['kontoskalion','halic-arsenal'].includes(p.model)).map(({plot:p})=>({
  x:p.x,z:p.z,hw:p.width/2,hd:p.depth/2,c:cos(p.yaw),s:sin(p.yaw),r:hypot(p.width,p.depth)*.5
 }))
}
function detailGrid(g,{col,row,cells,steps,rows,name}){
 const unit=g.unit/steps,n=cells*steps+1,E=unit*(n-1)/2;
 const x0=col*g.unit-g.E,z0=row*g.unit-g.E;
 const local=([x,z])=>[x-x0-E,z-z0-E];
 const rings=g.rings.map(r=>r.map(local)),{wet,borders}=shoreline(rings,n,unit,E);
 const h=new Float32Array(n*n),shore=new Float32Array(n*n).fill(7),d={n,unit,E};
 for(const [k,r] of rings.entries())for(let j=0;j<r.length;j++){
  if(borders[k][j])segment(d,r[j],r[(j+1)%r.length],unit*6,(i,gap)=>{shore[i]=min(shore[i],gap/unit)})
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const k=j*n+i,delta=shore[k],posX=x0+i*unit,posZ=z0+j*unit;
  const level=g.level-.0013;
  const top=(rows[j][i]/10-g.datum)*g.scale;
  let land=mix(level,max(g.level+.25*g.scale,top),smooth(Math.SQRT2,3.95,delta));
  if(!wet[k])for(const p of g.slipways){
   const dx=posX-p.x,dz=posZ-p.z;
   if(max(abs(dx),abs(dz))>p.r+4*unit+21*g.scale)continue;
   const gap=max(abs(dx*p.c-dz*p.s)-p.hw,abs(dx*p.s+dz*p.c)-p.hd);
   const transition=smooth(1.43*unit,2.43*unit+21*g.scale,gap);
   land=mix(min(land,g.level+.45*g.scale),land,transition)
  }
  const sea=level-min(.26,g.scale*5)*smooth(0,5,delta);
  const inside=smooth(0,steps*1.2,min(i,j,n-1-i,n-1-j));
  h[k]=mix(g.sampleAt(g.y,posX,posZ),wet[k]?sea:land,inside)
 }
 const includes=(i,j)=>i>=col&&i<col+cells&&j>=row&&j<row+cells;
 const height=(x,z)=>sample(h,n,(x-x0)/unit,(z-z0)/unit);
 const drapeGrid={E:g.E,n:steps*(g.n-1)+1,unit};
 return {name,col,row,cells,steps,height,includes,unit,n,h,x0,z0,drapeGrid}
}
function survey(map,grid){
 const {grid:n,rows}=grid,E=89,unit=2*E/(n-1),scale=map.scale,id=map.city.id;
 const rings=coverage(map),sea=levels[id]??0;
 const g={E,n,unit,scale,id,rings,sea,slipways:slipways(map)};
 const {wet,borders}=shoreline(rings,n,unit,E);
 const h=new Float64Array(n*n),distance=()=>new Float32Array(n*n).fill(20);
 const shore=distance(),creek=distance(),town=distance(),path=distance();
 const sampleAt=(field,x,z)=>sample(field,n,(x+E)/unit,(z+E)/unit);
 for(let j=0;j<n;j++)h.set(rows[j],j*n);
 const raw=h.slice();
 const roads=(map.drawnRoads||map.roads).filter(f=>!['chain','portage'].includes(f.kind));
 const streams=map.streams.map(f=>{
  const width=(f.width||20)*scale;
  return {...f,width,coords:bends(f.coords,width)}
 });
 for(const p of map.places)segment(g,[p.x,p.z],[p.x,p.z],12,(k,d)=>{town[k]=min(town[k],d)});
 for(const f of [...roads,...map.walls]){
  for(let j=1;j<f.coords.length;j++)segment(g,f.coords[j-1],f.coords[j],5,(k,d)=>{path[k]=min(path[k],d)})
 }
 for(const [i,p] of rings.entries())for(let j=0;j<p.length;j++){
  if(!borders[i][j])continue;
  segment(g,p[j],p[(j+1)%p.length],9,(k,d)=>{shore[k]=min(shore[k],d)})
 }
 // Vadi tabanını önce ham veriden okuruz. Aynı yere gelen kollar
 // tek yatağı paylaşır, kesişimde ayrı eğimli su plakaları oluşmaz.
 const bed=new Float64Array(n*n).fill(Infinity);
 for(const f of streams)for(let j=1;j<f.coords.length;j++){
  const [x,z]=f.coords[j-1],[a,b]=f.coords[j],r=f.width/2;
  const count=max(1,ceil(hypot(a-x,b-z)/unit));
  let prev=[x,z],low;
  for(let i=0;i<=count;i++){
   const X=mix(x,a,i/count),Z=mix(z,b,i/count),now=[X,Z];
   const bottom=sampleAt(h,X,Z)-min(1.7,.087/scale);
   if(i)segment(g,prev,now,r+3,(k,d,t)=>{
    const delta=d-r;
    creek[k]=min(creek[k],delta);
    const strength=1-smooth(0,unit*1.76,delta);
    if(strength>0)bed[k]=min(bed[k],mix(h[k],mix(low,bottom,t),strength))
   });
   prev=now;low=bottom
  }
 }
 for(let k=0;k<h.length;k++){
  if(Number.isFinite(bed[k]))h[k]=bed[k];
  if(wet[k]){
   const rim=k<n||k>=n*(n-1)||k%n===0||k%n===n-1;
   const bank=Math.SQRT2*unit;
   h[k]=sea-(rim?0:.0013+min(.3,6*scale)*smooth(bank,bank+2.8,shore[k]))/scale;
   shore[k]=-shore[k]
  }else if(shore[k]<9){
   // Sınırı kesen iki üçgenin hiçbir ucu su seviyesini aşamaz.
   const edge=Math.SQRT2*unit,span=clamp(1.3+abs(h[k]-sea)*scale*1.6,1.5,7);
   h[k]=mix(sea-.0013/scale,h[k],smooth(edge,edge+span,shore[k]))
  }
 }
 // Dönem değişiminde aynı kentte sıfır kotu korunur.
 let datum=0;
 for(const p of map.city.places){
  const [x,z]=map.xy(p.point);
  datum+=sampleAt(raw,x,z)
 }
 datum/=max(1,map.city.places.length);
 const y=new Float32Array(n*n),level=(sea-datum)*scale;
 for(let i=0;i<y.length;i++)y[i]=(h[i]-datum)*scale;
 const near=(grid.near||[]).map(def=>detailGrid({...g,y,datum,level,sampleAt},def));
 const cell=(i,j)=>near.find(d=>d.includes(i,j));
 const surface=(x,z)=>{
  const def=near.length&&cell((x+E)/unit,(z+E)/unit);
  return def?def.height(x,z):sampleAt(y,x,z)
 };
 const floor=(x,z)=>{
  const value=surface(x,z);
  return value<=level+1e-6&&inWater(x,z,rings)?level:value
 };
 return {...g,borders,datum,y,level,path,town,shore,creek,roads,streams,sampleAt,surface,floor,near,cell,
  protectedZone:enclosure(map.walls)}
}

// Yüzeyler fiziksel ışık alır. WebGL olmayan gösterimde de aynı köşe
// renkleri ve pikseller kullanılır. Girdi dokusu asla değiştirilmez.
function copy(T,source){
 if(!source)return null;
 const tex=source.clone();
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
 tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;
 return tex
}
const details=new WeakMap();
function grains(T,source){
 const image=source?.image;
 if(!image?.width)return [];
 if(details.has(image))return details.get(image);
 const clone=source.clone(),img=clone.image;
 let raw=img.data,w=img.width,h=img.height;
 if(!raw&&typeof document!=='undefined'){
  const canvas=document.createElement('canvas');
  h=w=canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(img,0,0,w,h);
  raw=ctx.getImageData(0,0,w,h).data
 }
 clone.dispose();
 if(!raw)return [];
 const out=[];
 // Paftanın dört köşesinde ayrı malzemeler bulunur. İki yanda yansıtarak
 // tekrarları birleştir, yalnız ışıklılık ayrıntısını taşı.
 for(let i=0;i<4;i++){
  const tile=new Float32Array(256*256);
  const ox=(i&1)*w*.5,oy=(i>>1)*h*.5;
  let mean=0;
  for(let j=0;j<256;j++)for(let k=0;k<256;k++){
   const q=down(ox+(.01+.48*min(k,255-k)/127)*w),r=down(oy+(.01+.48*min(j,255-j)/127)*h);
   const ix=(r*w+q)*4;
   const light=(raw[ix]*3+raw[ix+1]*4+raw[ix+2])/8;
   tile[j*256+k]=light;mean+=light
  }
  mean/=tile.length;
  for(let j=0;j<tile.length;j++)tile[j]-=mean;
  out.push(tile)
 }
 details.set(image,out);return out
}
const pixels=new WeakMap(),blank={};
function pixelTile(T,source,kind){
 const key=source?.image||blank;
 if(!pixels.has(key))pixels.set(key,{});
 const cache=pixels.get(key);
 if(!cache[kind])cache[kind]=tileData(T,source,kind);
 const tex=new T.DataTexture(cache[kind],256,256,T.RGBAFormat);
 tex.name='Kabartı · '+kind;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 tex.wrapS=kind==='land'?T.RepeatWrapping:T.ClampToEdgeWrapping;tex.wrapT=T.RepeatWrapping;
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.needsUpdate=true;
 return tex
}
function tileData(T,source,kind){
 const tones=grains(T,source);
 const data=new Uint8ClampedArray(256*256*4);
 const salt=kind==='land'?9:17;
 for(let j=0,i=0;j<256;j++)for(let k=0;k<256;k++,i++){
  const u=(k+.5)/256,v=(j+.5)/256,grain=seed(k+salt,j+7)-.5;
  const a=tones[0]?.[i]||0,b=tones[1]?.[i]||0,c=tones[2]?.[i]||0,d=tones[3]?.[i]||0;
  let R,G,B,A=255;
  if(kind==='land'){
   R=G=B=221+a*.9+b*.26+d*.35+grain*13
  }else if(kind==='farm'){
   const row=cos(2*Math.PI*(u*13+.056*sin(13*v)));
   const edge=smooth(0,.087,min(u,1-u,v,1-v));
   R=G=B=(218+grain*22+row*13+b*.48+a*.61)*mix(.82,1,edge)
  }else if(kind==='lane'){
   const bank=smooth(.31,.5,abs(u-.5));
   const rut=1-smooth(.01,.085,abs(abs(u-.5)-.255+.009*cos(2*Math.PI*v)));
   const lt=grain*12+b*.76+c*.19-bank*60-rut*25;
   R=235+lt;G=197+lt;B=137+lt*.8
  }else if(kind==='bridge'){
   const groove=smooth(.15,.03,abs(v*8-Math.round(v*8)));
   const lt=grain*19+b*.46+sin(v*100)*9-54*groove;
   R=168+lt;G=117+lt;B=72+lt*.7
  }else if(kind==='river'){
   const edge=abs(u-.5)+d*.0018+.014*sin(v*6.2832);
   const bank=smooth(.245,.49,edge),ripple=sin(37.7*v+u*4+a*.06);
   const lt=grain*11+ripple*3+d*.32;
   R=47+lt+bank*87;G=131+lt+bank*38;B=151+lt-bank*22
  }else{
   // Kıyı şeridinde u=0 açık su, .5 kıyı çizgisi, 1 kara.
   const edge=u+.013*sin(v*6*Math.PI)+.0037*b;
   const foam=1-smooth(.003,.053,abs(edge-.458));
   const wet=smooth(.47,.56,edge),lt=grain*13+d*.53;
   R=mix(89,193,wet)+141*foam+lt;
   G=mix(183,164,wet)+60*foam+lt;
   B=mix(177,117,wet)+48*foam+lt;
   A=255*smooth(0,.35,u)*smooth(1,.59,u)*(.74+.16*foam)
  }
  data[i*4]=R;data[i*4+1]=G;data[i*4+2]=B;data[i*4+3]=A
 }
 return new Uint8Array(data.buffer)
}
function batch(){
 return {pos:[],uv:[],col:[],idx:[]}
}
function mesh(T,group,name,data,props,order=0){
 if(!data.idx.length){props.map?.dispose();return}
 const geo=new T.BufferGeometry();
 const attr=(key,a,k)=>geo.setAttribute(key,new T.BufferAttribute(a instanceof Float32Array?a:Float32Array.from(a),k));
 attr('position',data.pos,3);
 attr('uv',data.uv,2);
 if(data.col.length)attr('color',data.col,3);
 geo.setIndex(ArrayBuffer.isView(data.idx)?new T.BufferAttribute(data.idx,1):data.idx);
 if(data.normal)attr('normal',data.normal,3);else geo.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({vertexColors:!!data.col.length,roughness:.95,...props});
 const obj=new T.Mesh(geo,mat);
 obj.renderOrder=order;obj.receiveShadow=true;obj.name=name;group.add(obj);return obj
}
const palettes={
 // Nemli çayır, kuru çayır, kaya, yerleşim toprağı, nem ve tarla olasılığı.
 ova:[0x668247,0xbfb469,0xa7987d,0xc5a97b,.54,.66],
 dag:[0x436a42,0xadac67,0xa6a190,0xbca078,.66,.29],
 bozkir:[0x86904e,0xcfad62,0xa69b88,0xd4ab73,.34,.61],
 liman:[0x638553,0xc4b274,0xaca187,0xd3b891,.52,.42],
 sicak:[0x768a4e,0xd4b168,0xc3ac8b,0xd9b58b,.38,.28],
 col:[0x82944a,0xe5b96f,0xc6a57a,0xd4ac75,.16,.22],
 saz:[0x4d774a,0xa8ae65,0x9a967b,0xc2a576,.73,.55]
};
function climate(id){
 if(['bagdat','kahire','aris'].includes(id))return 'col';
 if(['sogut','dimbos','amasya','bilecik','trabzon','bursa','sakarya','inegol','domanic','yayca','camurlu','izladi','kostendil','deliorman'].includes(id))return 'dag';
 if(['ankara','konya','karacahisar','sivas','beysehir','caldiran','otlukbeli','turnadag','dabik','halep'].includes(id))return 'bozkir';
 if(['malta','rodos','selanik','gelibolu','cimpe','modon','koron','gordus','adana','ayasuluk','izmir','kizilkaya','sam','egriboz','preveze','otranto'].includes(id))return 'sicak';
 if(['zigetvar','edirne','cirmen','kili','silistre'].includes(id))return 'saz';
 if(['izmit','iznik','istanbul','pelekanon','bafeus','sinop','akkirman','vidin'].includes(id))return 'liman';
 return 'ova'
}
function refine(t,g){
 if(!g.near.length)return t;
 const {n,near}=g;
 const data={idx:[],normal:[],col:[],pos:[],uv:[]};
 const count=n*n+near.reduce((v,d)=>v+d.n*d.n,0);
 for(const [key,size] of Object.entries({normal:3,col:3,pos:3,uv:2})){
  data[key]=new Float32Array(count*size);
  data[key].set(t[key])
 }
 const quad=(a,step)=>data.idx.push(a,a+step,a+1,a+step,a+step+1,a+1);
 for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){
  if(!g.cell(i,j))quad(j*n+i,n)
 }
 let start=n*n;
 // Kenar noktasında iki ızgara tamamen aynı Y, renk ve doku koordinatını
 // kullanır. İçeride normal, yerel yüksekliğin iki yönlü farkına dayanır.
 for(const d of near){
  const {steps,h,unit}=d;
  for(let j=0;j<d.n;j++)for(let i=0;i<d.n;i++){
   const a=j*d.n+i,k=start+a,x=d.x0+i*unit,z=d.z0+j*unit;
   const u=d.col+i/steps,v=d.row+j/steps,b=down(v)*n+down(u);
   const f=u-down(u),r=v-down(v);
   const from=(field,num,s)=>{
    const read=m=>field[(b+m)*num+s];
    return mix(mix(read(0),read(1),f),mix(read(n),read(n+1),f),r)
   };
   const l=h[a-(i>0?1:0)],right=h[a+(i<d.n-1?1:0)];
   const up=h[a-(j>0?d.n:0)],bottom=h[a+(j<d.n-1?d.n:0)];
   const len=hypot(l-right,2*unit,up-bottom);
   const gradient=[(l-right)/len,2*unit/len,(up-bottom)/len];
   const weight=smooth(0,2,min(i,j,d.n-1-i,d.n-1-j));
   const variation=1+weight*(.124*(noise(4*x,4*z)-.5)-.19*(1-gradient[1]));
   data.pos.set([x,h[a],z],3*k);
   for(let s=0;s<3;s++){
    data.normal[3*k+s]=mix(from(t.normal,3,s),gradient[s],weight);
    data.col[3*k+s]=clamp(from(t.col,3,s)*variation);
    if(s<2)data.uv[2*k+s]=from(t.uv,2,s)
   }
   if(i<d.n-1&&j<d.n-1)quad(k,d.n)
  }
  start+=d.n*d.n
 }
 return data
}
function ground(T,group,g,source){
 const {n,E,unit,y,scale,id,town,path,shore,creek}=g;
 const kind=climate(id),palette=palettes[kind],[green,dry,stone,ochre]=palette.slice(0,4).map(hex=>new T.Color(hex));
 const shoreColor=new T.Color(kind==='saz'?0x969450:0xd4bf96);
 const f=a=>new Float32Array(n*n*a);
 const t={pos:f(3),uv:f(2),col:f(3),normal:f(3),idx:new Uint16Array(6*(n-1)**2)};
 const slope=g.slope=f(1),color=new T.Color();
 let index=0;
 // Maketin kapsadığı en geniş alan değişse de doku ayrıntısı aynı
 // metrede kalsın. İstanbul'da kıyı ile çekirdek kent aynı paftadadır.
 const light=palette[4],period=scale*46,size=clamp(scale*210,3.8,16);
 for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k++){
  const x=i*unit-E,z=j*unit-E,h=y[k],l=i?y[k-1]:h,r=i<n-1?y[k+1]:h,a=j?y[k-n]:h,b=j<n-1?y[k+n]:h;
  const s=slope[k]=hypot(l-r,a-b)*.5/unit;
  const west=x/size,south=z/size;
  const big=noise(west*.79,south*.79),mid=noise(west*2.7+13,south*2.7),fine=noise(x*.75,z*.75+38);
  const flecks=(big-.5)*.88+(mid-.5)*.52+(fine-.5)*.25;
  const near=1-smooth(.13,kind==='col'?8:3,min(shore[k],creek[k]));
  const plants=smooth(-.08,1.1,light+flecks+near*(kind==='col'?.77:.37));
  const rocks=smooth(.125,.48,s+flecks*.14);
  const court=.56*(1-smooth(.13,clamp(115*scale,.85,3.8),town[k]))+.49*(1-smooth(.08,clamp(52*scale,.6,1.4),path[k]));
  color.copy(dry).lerp(green,plants).lerp(stone,rocks).lerp(ochre,clamp(court)*(1-.48*rocks));
  color.lerp(shoreColor,1-smooth(.08,clamp(30*scale,.34,1.55),shore[k]));
  const concave=clamp((l+r+a+b-4*h)/unit,-.3,.66);
  const curvature=i>4&&j>4&&i<n-5&&j<n-5?(y[k-5]+y[k+5]+y[k-n*5]+y[k+n*5]-4*h)/(5*unit):0;
  const gain=(1.335+.16*(fine-.5)+.12*(big-.5))*(1-.45*concave-.35*clamp(curvature,-.34,.61));
  const q=k*3,inv=1/(2*unit*Math.sqrt(1+s*s));
  t.pos[q]=x;t.pos[q+1]=h;t.pos[q+2]=z;
  t.normal[q]=(l-r)*inv;t.normal[q+1]=2*unit*inv;t.normal[q+2]=(a-b)*inv;
  t.uv[k*2]=(x*.964-z*.266)/period+big*.7;t.uv[k*2+1]=(z*.964+x*.266)/period+mid*.65;
  t.col[q]=clamp(color.r*gain);t.col[q+1]=clamp(color.g*gain);t.col[q+2]=clamp(color.b*gain);
  if(i<n-1&&j<n-1){
   t.idx[index++]=k;t.idx[index++]=k+n;t.idx[index++]=k+1;
   t.idx[index++]=k+n;t.idx[index++]=k+n+1;t.idx[index++]=k+1
  }
 }
 const obj=mesh(T,group,'Çayır, toprak ve kaya · Mapzen',refine(t,g),{map:pixelTile(T,source,'land')});
 obj.userData={credit:group.userData.credit,tiles:group.userData.tiles};
}


// Sutherland–Hodgman ile bölünen bir köşe dört değer taşır. Yeni köşeler
// kenardaki UV değerlerini de aldığı için yol ve kıyı deseni kesilmez.
function cut(p,axis,bound,sign){
 const out=[];
 if(!p.length)return out;
 let a=p.at(-1);
 const distance=v=>((axis===2?v[0]+v[1]:v[axis])-bound)*sign;
 let A=distance(a);
 for(const b of p){
  const B=distance(b);
  if((A<0)!==(B<0)){
   const t=A/(A-B);
   out.push([mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t)])
  }
  if(B>=0)out.push(b);
  a=b;A=B
 }
 return out
}
function range(p,axis){
 let l=Infinity,h=-Infinity;
 for(const v of p){l=min(l,v[axis]);h=max(h,v[axis])}
 return [l,h]
}
function emit(t,p,elevation,offset,rgb){
 if(p.length<3)return;
 const base=t.pos.length/3,start=t.idx.length;
 const a=p[0];
 for(let i=1;i<p.length-1;i++){
  const b=p[i],c=p[i+1],area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  if(abs(area)<1e-10)continue;
  if(area>0)t.idx.push(base,base+i+1,base+i);else t.idx.push(base,base+i,base+i+1)
 }
 if(start===t.idx.length)return;
 for(const [x,z,u,v] of p){
  t.pos.push(x,elevation(x,z)+offset,z);t.uv.push(u,v);
  if(rgb)t.col.push(rgb.r,rgb.g,rgb.b)
 }
}
// Her şeridi sırayla Z satırı, X sütunu ve o hücrenin köşegeniyle
// kes. Şeridin eğimi iki birleşim arasında da tam tabandaki üçgenindir.
function drape(g,t,p,elevation,offset,rgb){
 const {n,E,unit}=g;
 const [z0,z1]=range(p,1);
 for(let j=max(0,down((z0+E)/unit));j<=min(n-2,down((z1+E)/unit));j++){
  const z=j*unit-E;
  const row=cut(cut(p,1,z,1),1,z+unit,-1);
  if(row.length<3)continue;
  const [x0,x1]=range(row,0);
  for(let i=max(0,down((x0+E)/unit));i<=min(n-2,down((x1+E)/unit));i++){
   const x=i*unit-E,d=x+z+unit;
   const cell=cut(cut(row,0,x,1),0,x+unit,-1);
   if(cell.length<3)continue;
   if(g.horizontal){emit(t,cell,elevation,offset,rgb);continue}
   const detail=g.near?.length&&g.cell(i,j);
   if(detail){drape(detail.drapeGrid,t,cell,elevation,offset,rgb);continue}
   emit(t,cut(cell,2,d,-1),elevation,offset,rgb);
   emit(t,cut(cell,2,d,1),elevation,offset,rgb)
  }
 }
}
function waterFace(T,group,g,source){
 if(!g.rings.length)return;
 const {E,level,id}=g,mod=142*g.scale,t=batch();
 const sampling={n:65,E,unit:2*E/64,horizontal:true};
 for(const p of g.rings){
  const poly=p.map(([x,z])=>new T.Vector2(x,z));
  for(const tri of T.ShapeUtils.triangulateShape(poly,[])){
   let vertices=tri.map(i=>[p[i][0],p[i][1],p[i][0]/mod,-p[i][1]/mod]);
   for(const axis of [0,1])vertices=cut(cut(vertices,axis,-E,1),axis,E,-1);
   drape(sampling,t,vertices,()=>level,0)
  }
 }
 const img=copy(T,source);
 const lake=Object.hasOwn(levels,id);
 const tone=id==='zigetvar'?0x7daca6:lake?0x7cbbd9:0x639bf0;
 const outer=new T.Color(img?tone:lake?0x326e72:0x286891);
 const shallow=new T.Color(img?(lake?0xdceac8:0xe6fffa):(lake?0x84b190:0x71c7c0));
 const tint=new T.Color();
 for(let i=0;i<t.pos.length;i+=3){
  const x=t.pos[i],z=t.pos[i+2],dist=-g.sampleAt(g.shore,x,z);
  const swell=noise(x*.22,z*.37),shoal=1-smooth(0,5.7,dist);
  tint.copy(outer).lerp(shallow,shoal*.86).multiplyScalar(.85+.24*swell);
  t.col.push(clamp(tint.r),clamp(tint.g),clamp(tint.b))
 }
 const water=mesh(T,group,lake?'İç sular':'Deniz',t,{
  map:img,roughness:.39,bumpMap:img,bumpScale:.07,
  polygonOffset:true,polygonOffsetFactor:-.4,polygonOffsetUnits:-1
 },2);
 if(water){
  water.userData.altitude=g.sea;
  water.userData.note=lake?'Temsili su düzlemi. Tarihî su seviyesi ve mevsim değişimleri bilinmiyor.':'Güncel ortalama deniz seviyesi.';
  if(lakeSources[id])water.userData.reference=lakeSources[id]
 }
}
function stroke(g,t,path,width,kind,borders){
 const loop=!!borders,pts=loop?path:distinct(path);
 if(pts.length<2)return;
 const count=pts.length,len=loop?count:count-1,side=[];
 const bridge=kind==='bridge';
 const elevation=loop?()=>g.level:bridge?g.floor:g.surface;
 const lift=loop?.001:bridge?.012:kind==='lane'?.0025:.0015;
 const period=loop?2.6:kind==='river'?max(.5,2.2*width):width;
 for(let i=0;i<len;i++){
  const [x,z]=pts[i],[a,b]=pts[(i+1)%count],d=hypot(a-x,b-z);
  side.push([(z-b)/d,(a-x)/d,d])
 }
 function section(i){
  const a=side[i-1]||(loop?side.at(-1):side[0]),b=side[i]||(loop?side[0]:side.at(-1));
  const [x,z]=pts[i%count];
  let dx=a[0]+b[0],dz=a[1]+b[1];
  const norm=hypot(dx,dz);
  if(norm<1e-6){dx=b[0];dz=b[1]}else{dx/=norm;dz/=norm}
  const r=min(.5*width/max(.59,dx*b[0]+dz*b[1]),max(.5*width,.56*min(a[2],b[2])+.28*width));
  return [[x+dx*r,z+dz*r],[x-dx*r,z-dz*r]]
 }
 let a=section(0),s=0;
 for(let j=0;j<len;j++){
  const b=section(j+1),end=s+side[j][2]/period;
  const direction=loop?borders[j]:1;
  if(direction){
   const u=direction>0?0:1;
   const p=[...a[0],u,s],q=[...a[1],1-u,s],r=[...b[1],1-u,end],v=[...b[0],u,end];
   drape(g,t,[p,q,r,v],elevation,lift)
  }
  a=b;s=end
 }
}
function lines(T,group,g,source){
 const layers={lane:batch(),bridge:batch(),river:batch(),coast:batch()};
 const edgeWidth=clamp(14*g.scale,.37,.78);
 for(const [i,p] of g.rings.entries())stroke(g,layers.coast,p,edgeWidth,'coast',g.borders[i]);
 for(const f of g.streams)stroke(g,layers.river,f.coords,f.width,'river');
 for(const f of g.roads){
  const k=f.kind==='bridge'?'bridge':'lane';
  stroke(g,layers[k],f.coords,6.4*g.scale,k)
 }
 for(const [kind,name,order] of [['river','Akarsu yatakları',3],['coast','Sığlık ve kıyı',4],['lane','Yol ve teker izleri',5],['bridge','Köprü geçişleri',6]]){
  const t=layers[kind];
  if(!t.idx.length)continue;
  const shore=kind==='coast';
  mesh(T,group,name,t,{map:pixelTile(T,source,kind),roughness:kind==='river'?.43:.89,
   transparent:shore,depthWrite:!shore,polygonOffset:true,polygonOffsetFactor:-.33,polygonOffsetUnits:-order
  },order)
 }
}


// Ayrı sur parçalarının uçlarını da kapsa. Surlu şehirlerin içindeki
// boşluklarda temsili tarla oluşturmamak için dışbükey bir sınır yeterli.
function enclosure(walls){
 const points=walls.flatMap(r=>r.coords).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 if(points.length<3)return [];
 function side(){
  const line=[];
  for(const p of points){
   while(line.length>=2){
    const a=line.at(-2),b=line.at(-1);
    if((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0]))break;
    line.pop()
   }
   line.push(p)
  }
  line.pop();return line
 }
 const lower=side();
 points.reverse();
 return [lower.concat(side())]
}
// Parseller dönem kaynağının parçası değildir. Hafif eğimli ve yapıların
// dışındaki alanlarda komşu şeritlerin yönünü, boyunu ve ürününü değiştir.
function patches(T,group,g,source){
 const {sampleAt,town,shore,path,creek,slope,scale,id,E}=g;
 const climateId=climate(id),chance=palettes[climateId][5],out=batch();
 const arid=climateId==='col';
 const size=clamp(146*scale,2.5,7.7),field=11;
 const heading=.25+seed(id.charCodeAt(0),id.length)*.71;
 const crop=[0xa2a55d,0xb5a266,0x829356,0xa5a65d,0xa98555,0xb6ae69,0x859551];
 const taken=[];
 for(let iz=-6;iz<=6;iz++)for(let ix=-6;ix<=6;ix++){
  const key=ix*117+id.length*113+iz*293;
  const rand=i=>seed(key,i);
  if(rand(0)>chance)continue;
  const x=field*(ix+rand(1)*.68-.34),z=field*(iz+rand(2)*.68-.34);
  const phi=heading+(noise(.1*x,.1*z)-.5)*1.32;
  const a=cos(phi),b=sin(phi);
  const len=size*(.9+.45*rand(4)),span=size*(.86+.36*rand(5));
  const count=2+down(rand(6)*4),radius=hypot(span,len)*.56;
  if(taken.some(([u,v,r])=>hypot(x-u,z-v)<radius+r))continue;
  const skew=(rand(7)-.5)*.37;
  function point(u,v,tx,ty){
   const s=u+v*skew;
   return [x+a*s-b*v,z+b*s+a*v,tx,ty]
  }
  function clear([u,v]){
   const coast=sampleAt(shore,u,v),d=sampleAt(creek,u,v);
   return abs(u)<E&&abs(v)<E&&!inWater(u,v,g.protectedZone)&&sampleAt(slope,u,v)<.168&&sampleAt(path,u,v)>1.2&&sampleAt(town,u,v)>3.5&&
    coast>.76&&d>.6&&(!arid||min(coast,d)<10)
  }
  let placed=false;
  for(let j=0;j<count;j++){
   const u=span*(j/count-.5),w=span/count*.925;
   const v=-len*(.51-.23*rand(26+j)),h=len*(.68+.29*rand(14+j));
   const quad=[point(u,v,0,0),point(u+w,v,1,0),point(u+w,v+h,1,1),point(u,v+h,0,1)];
   if(!quad.every(clear)||!clear(point(u+w/2,v+h/2)))continue;
   const pigment=new T.Color(crop[down(rand(37+j)*crop.length)]).multiplyScalar(1.29);
   drape(g,out,quad,g.surface,.00085,pigment);
   placed=true
  }
  if(placed)taken.push([x,z,radius])
 }
 if(out.idx.length)mesh(T,group,'Ekili alanlar · temsili',out,{
  map:pixelTile(T,source,'farm'),polygonOffset:true,polygonOffsetFactor:-.21,polygonOffsetUnits:-1
 },1)
}
// Üst kenarı her örnekle paylaşan dört dik kesit ve kapalı taban.
// Altın renkli ince bir bant katmanlı toprağı koyu ahşaptan ayırır.
function section(T,group,g,source){
 const {n,E,unit,y}=g,t=batch();
 let low=Infinity;
 for(const h of y)low=min(low,h);
 const base=low-2.2;
 group.userData.bottom=base;
 const colors=[0xa6905d,0x886a42,0x705135,0x6c4c33,0xb68743,0xb68743,0x4a3024,0x352116].map(x=>new T.Color(x));
 const ends=[
  i=>[i*unit-E,-E,i],
  i=>[E,i*unit-E,i*n+n-1],
  i=>[E-i*unit,E,n*n-1-i],
  i=>[-E,E-i*unit,(n-1-i)*n]
 ];
 for(const edge of ends)for(let i=0;i<n;i++){
  const [x,z,k]=edge(i),top=y[k],w=seed(k,7),rockTop=mix(base+.78,top-.36,.37+.14*noise(x*.13,z*.13));
  const rows=[top,top-.11-.11*w,rockTop,base+.56,base+.52,base+.443,base+.40,base];
  for(let j=0;j<rows.length;j++){
   const q=t.pos.length/3,c=colors[j],bright=1+.08*(w-.5);
   t.pos.push(x,rows[j],z);t.col.push(c.r*bright,c.g*bright,c.b*bright);t.uv.push((x+z)*.17,rows[j]*.4);
   if(i&&j){
    const a=q-rows.length;
    t.idx.push(a-1,q-1,q,a-1,q,a)
   }
  }
 }
 for(const [x,z] of [[-E,-E],[E,-E],[E,E],[-E,E]]){
  t.pos.push(x,base,z);t.col.push(.078,.04,.019);t.uv.push(x/8,z/8)
 }
 const i=t.pos.length/3-4;
 t.idx.push(i,i+1,i+2,i,i+2,i+3);
 mesh(T,group,'Toprak kesiti ve kaide',t,{map:copy(T,source)})
}

// Arazi üçgenlerinin üstünde avlu ve patikalar. Yakın planda tepeden
// bakan kamera için çoğaltılan evlerin konumunu zemine bağlar.
function squares(T,map,group,g,source,houses,trees){
 const t=batch(),walk=batch(),garden=batch(),s=map.scale;
 const tan=climate(g.id)==='col';
 const rise=min(.075*s,.0023),deck=rise*.67;
 const dye=(hex,k=1)=>new T.Color(hex).multiplyScalar(k);
 function patch(poly,tone,offset=rise,rows=false){
  const q=poly.map(([x,z],i)=>[x,z,...(rows?[[0,0],[1,0],[1,1],[0,1]][i]:[x/s/18,z/s/18])]);
  drape(g,rows?garden:t,q,g.surface,offset,tone)
 }
 function yard(x,z,yaw,w,d,color,level,rows=false){
  const a=cos(yaw)*w*.5,b=sin(yaw)*w*.5,c=cos(yaw)*d*.5,f=sin(yaw)*d*.5;
  patch([[x-a-f,z+b-c],[x+a-f,z-b-c],[x+a+f,z-b+c],[x-a+f,z+b+c]],color,level,rows)
 }
 function path(points,width){
  stroke(g,walk,points,s*width,'lane')
 }
 function foot(h){
  const {x,z,width,depth,yaw}=h,nx=sin(yaw),nz=cos(yaw);
  const k=seed(round(x/s),round(z/s));
  yard(x+.45*s*nx,z+.45*s*nz,yaw,width+1.31*s,depth+2.3*s,dye(k>.65?0xb69a6a:0xc5a778,1.02+.22*k),rise);
  if(h.anchor)return;
  if(h.front){
   const d=depth*.45;
   path([[x+nx*d,z+nz*d],h.front],h.model.startsWith('tezgah-')?2.2:1.6);
   return
  }
  // Ana evin önündeki birkaç metrelik yaya yolu. İlk sıranın cephesi
  // her zaman kendi yoluna bakar. Komşu evlerin arkasına hat çizme.
  const q=u=>[x+nx*u,z+nz*u];
  path([q(depth*.465),q(12.8*s)],1.37)
 }
 const round=Math.round;
 for(const h of houses)foot(h);
 for(const {coords,width} of alleyways(map,houses,trees))path(coords,width);
 for(const tree of trees){
  const {x,z,yaw,height}=tree;
  yard(x,z,yaw,height*.89,height*.74,dye(tan?0xb89d61:0x88924d,1.1),deck,true)
 }
 for(const p of map.places){
  if(!p.plot?.context)continue;
  const local=([x,z])=>[p.x+x*s,p.z+z*s];
  for(const {kind,width,vertices,color} of p.plot.context){
   const pts=vertices.map(local);
   if(kind==='path')path(pts,width);
   else patch(pts,dye(color,1.16),kind==='court'?rise:deck,kind==='field')
  }
 }
 const note='Temsilî zemin ayrıntıları. Belgelenmiş parsel ve yol sınırları değildir.';
 for(const [data,kind,title,order] of [[garden,'farm','Bahçeler ve bağlar',2],[t,'land','Avlular ve meydan',3],[walk,'lane','Yaya geçişleri',4]]){
  if(!data.idx.length)continue;
  const o=mesh(T,group,title,data,{map:pixelTile(T,source,kind),polygonOffset:true,polygonOffsetFactor:-.4,polygonOffsetUnits:-order},order);
  o.userData.note=note
 }
}
export function landform(T,map,grid,{paper,water,earth}={}){
 const group=new T.Group(),g=survey(map,grid);
 group.name=map.city.name+' · Maket arazisi';
 group.userData={credit:grid.credit,tiles:grid.tiles,extent:g.E,datum:g.datum,
  reference:'https://github.com/tilezen/joerd/blob/master/docs/attribution.md'};
 ground(T,group,g,earth);
 patches(T,group,g,earth);
 waterFace(T,group,g,water);
 lines(T,group,g,earth);
 section(T,group,g,paper);
 const {floor,scale,datum}=g;
 const altitude=(x,z)=>floor(x,z)/scale+datum;
 return {group,floor,altitude,waterLevel:g.level,detail:(houses,trees)=>squares(T,map,group,g,earth,houses,trees)}
}
