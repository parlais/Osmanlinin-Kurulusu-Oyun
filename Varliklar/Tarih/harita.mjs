import * as T from 'three';
import {chart,inWater,traces} from './takvim.mjs';
import outlines from './izler.json';
import {stats} from '../Atolye/depo.mjs';
import {relief} from './egim.mjs';
import region from './Seferler/bolge.json';
import inland from './Seferler/sular.json';
import {regionalWater,regionalInland} from './Seferler/cografya.mjs';
import {miniature} from './Maket/kur.mjs';

const {sin,hypot}=Math;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const paint=(color,map=null)=>new T.MeshStandardMaterial({color,map,roughness:1});
function makeSurface(target,name,geometry,material,shadow=false){
 const mesh=new T.Mesh(geometry,material);
 mesh.receiveShadow=true;mesh.castShadow=shadow;
 mesh.name=name;target.add(mesh);return mesh
}
function textile(source){
 const texture=source.clone();
 texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.needsUpdate=true;return texture
}
function flat(positions,uv,idx){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(idx);g.computeVertexNormals();return g
}
function face(coords,y,unit,holes=[]){
 // XZ düzlemi. Üçgenler yukarı bakar. Haritanın içindeki her su yüzeyi
 // aynı UV uzayına oturur, komşu kıyı parçalarında doku kesilmez.
 const v=coords.map(([x,z])=>new T.Vector2(x,z));
 if(v[0].equals(v.at(-1)))v.pop();
 const inner=holes.map(line=>line.map(([x,z])=>new T.Vector2(x,z)));
 const tri=T.ShapeUtils.triangulateShape(v,inner);
 for(const line of inner)for(const p of line)v.push(p);
 return flat(v.flatMap(p=>[p.x,y,p.y]),v.flatMap(p=>[p.x/unit,-p.y/unit]),tri.flatMap(([a,b,c])=>[c,b,a]))
}
function ribbon(path,width,y,period=22){
 // Eklemlerde iki komşu parça ortalanır. Çok keskin dönüşlerde
 // çıkıntının uzamasını sınırlıyoruz.
 const pos=[],uv=[],idx=[];
 const pts=path.filter(([x,z],i)=>!i||hypot(x-path[i-1][0],z-path[i-1][1])>.00001);
 if(pts.length<2)return;
 const normal=i=>{
  const a=pts[i],b=pts[i+1],x=b[0]-a[0],z=b[1]-a[1],n=hypot(x,z);
  return [-z/n,x/n]
 };
 for(const [i,[x,z]] of pts.entries()){
  const a=normal(Math.max(0,i-1)),b=normal(Math.min(i,pts.length-2));
  let nx=a[0]+b[0],nz=a[1]+b[1];
  const size=hypot(nx,nz);
  if(size<.001){nx=a[0];nz=a[1]}else{nx/=size;nz/=size}
  const d=width*.5/Math.max(.5,nx*a[0]+nz*a[1]);
  for(const sign of [1,-1]){
   const u=x+sign*nx*d,v=z+sign*nz*d;
   pos.push(u,y,v);uv.push(u/period,-v/period)
  }
  if(i>0){const j=(i-1)*2;idx.push(j,j+2,j+1,j+1,j+2,j+3)}
 }
 return flat(pos,uv,idx);
}
function baseMap(map,g,parchment,sea){
 const material=paint(0xf1efea,parchment);material.vertexColors=true;
 const sheet=new T.PlaneGeometry(276,276,184,184);
 sheet.rotateX(-Math.PI/2);
 const point=sheet.attributes.position,colors=[];
 for(let i=0;i<point.count;i++){
  const x=point.getX(i),z=point.getZ(i);
  const w=.5+.16*sin(.73*x+.46*z)+.16*sin(.29*x-.13*z)+.16*sin(1.89+.34*z);
  const distance=Math.min(...map.places.map(p=>hypot(x-p.x,z-p.z)));
  const outer=(1-Math.exp(-distance*.085));
  const field=outer*w,edge=1-clamp((hypot(x,z)-52)/126,0,.3);
  colors.push((1-.29*field)*edge,(.986-.095*field)*edge,(.949-.23*field)*edge);
  sheet.attributes.uv.setXY(i,x/35,-z/35)
 }
 sheet.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 makeSurface(g,'Kâğıt · kara',sheet,material);
 relief(map,g,material,map.city.regional?region.elevation:null);
 const water=paint(0xb2d9dc,sea);
 const coast=paint(0x776c4e),surf=paint(0xe0efca),bank=paint(0x5f8672);
 function line(name,coords,width,y,ink){
  const strip=ribbon(coords,width,y);
  if(strip)makeSurface(g,name,strip,ink)
 }
 if(map.city.regional){
  const positions=[],uv=[],indices=[];
  const local=regionalInland(map,inland);
  map.names.push(...local.names);
  for(const {ring,holes} of [...regionalWater(map,region.sheets),...local.parts]){
   const part=face(ring,.033,22,holes);
   const start=positions.length/3;
   for(const x of part.attributes.position.array)positions.push(x);
   for(const x of part.attributes.uv.array)uv.push(x);
   for(const i of part.index.array)indices.push(i+start);
   part.dispose()
  }
  if(indices.length)makeSurface(g,'Kıyı ve göller · Natural Earth, OpenStreetMap',flat(positions,uv,indices),water);
  for(const f of local.streams){
   const w=f.large?.179:.106;
   line(f.name,f.coords,w,.027,water)
  }
 }
 for(const coords of map.seas){
  if(coords.length<3)continue;
  const edge=[...coords,coords[0]];
  line('Kıyı izi',edge,.54,.018,coast);
  line('Kıyı',edge,.418,.025,surf);
  makeSurface(g,'Su',face(coords,.033,22),water)
 }
 for(const f of map.streams){
  const w=clamp((f.width||20)*map.scale,.25,1.46);
  line(f.name+' · kıyı',f.coords,w+.26,.014,bank);
  line(f.name,f.coords,w,.027,water)
 }
 const roadEdge=paint(0xa26d46),roadCore=paint(0xf7dc9f);
 for(const f of map.roads){
  if(f.kind==='chain'||f.kind==='portage'){
   const chain=f.kind==='chain';
   const w=chain?.113:.124;
   const backing=paint(chain?0x98c4bd:0xffeca6);
   line(f.name+' · iz',f.coords,w+.082,.066,backing);
   const dots=[],bars=[];
   let next=0;
   for(let i=1;i<f.coords.length;i++){
    const [x,z]=f.coords[i-1],dx=f.coords[i][0]-x,dz=f.coords[i][1]-z;
    const distance=hypot(dx,dz),yaw=-Math.atan2(dz,dx);
    if(distance<1e-5)continue;
    if(chain)bars.push([x+dx/2,.093,z+dz/2,distance,.075,w,yaw]);
    for(;next<distance;next+=chain?.222:.396){
     const t=next/distance;
     dots.push([x+dx*t,.119,z+dz*t,chain?.141:.241,chain?.12:.046,chain?.135:w,yaw]);
    }
    next-=distance
   }
   if(chain)copies(g,f.name,new T.BoxGeometry(),paint(0x263534),bars,false);
   copies(g,f.name+(chain?' · baklalar':' · hat'),chain?new T.SphereGeometry(.65,8,6):new T.BoxGeometry(),paint(chain?0x4f5756:0xa82d1b),dots,false);
   continue
  }
  const width=map.symbols?.316:clamp(6*map.scale,.038,.24);
  line(f.name+' · kenar',f.coords,width,.049,roadEdge);
  line(f.name,f.coords,width*.63,.058,roadCore)
 }
 if(!map.symbols){
  const outline=paint(0x124458),back=paint(0xfaf1be);
  const width=clamp(map.scale*1.02,.012,.073);
  const body=new T.MeshBasicMaterial({color:0x358390,transparent:true,opacity:.33,depthWrite:false});
  for(const p of map.places){
   if(!p.footprint)continue;
   for(const coords of p.footprint.lines){
    const name=p.name+' · güncel izdüşüm · OSM';
    if(coords.length>3&&coords[0].every((d,i)=>d===coords.at(-1)[i])){
     makeSurface(g,name,face(coords,.084,1),body)
    }
    line(name+' · kenar',coords,width*1.92,.092,back);
    line(name,coords,width,.097,outline)
   }
  }
 }
}
// Aynı surdaki dişler ve kuleler bellekte birbirinin kopyasını tutmaz.
function copies(target,name,geo,mat,list,shadow=true){
 if(!list.length){geo.dispose();return}
 const mesh=new T.InstancedMesh(geo,mat,list.length);
 const o=new T.Object3D();
 for(const [i,[x,y,z,w,h,d,yaw=0]] of list.entries()){
  o.position.set(x,y,z);o.rotation.y=yaw;o.scale.set(w,h,d);o.updateMatrix();
  mesh.setMatrixAt(i,o.matrix)
 }
 mesh.name=name;mesh.castShadow=shadow;mesh.receiveShadow=true;target.add(mesh);
}
function ramparts(g,map){
 const body=[],cap=[],towers=[],parapet=[];
 for(const [n,wall] of map.walls.entries()){
  let carry=0;
  const h=n===0?.39:.247,w=n===0?.208:.141;
  for(let i=1;i<wall.coords.length;i++){
   const [x0,z0]=wall.coords[i-1],[x1,z1]=wall.coords[i];
   const x=x1-x0,z=z1-z0,d=hypot(x,z);if(d<.00001)continue;
   const a=-Math.atan2(z,x);
   const midX=(x0+x1)/2,midZ=(z0+z1)/2;
   body.push([midX,h*.5,midZ,d+.04,h,w,a]);
   cap.push([midX,h,midZ,d+.04,.071,w*1.25,a]);
   for(let t=.052;t<d;t+=.238)parapet.push([x0+x*t/d,h+.079,z0+z*t/d,.128,.145,w*.8,a]);
   if(n===0){
    for(;carry<d;carry+=2.39)towers.push([x0+x*carry/d,h*.86,z0+z*carry/d,.535,h*1.72,.535]);
    carry-=d
   }
  }
 }
 if(!body.length)return;
 const stone=paint(0x997650),coping=paint(0xe7c391);
 copies(g,'Ana sur',new T.BoxGeometry(),stone,body);
 copies(g,'Korkuluk',new T.BoxGeometry(),coping,cap);
 copies(g,'Mazgallar',new T.BoxGeometry(),stone,parapet);
 copies(g,'Savunma izi · burçlar',new T.CylinderGeometry(.44,.5,1,8),stone,towers);
 copies(g,'Burç silmeleri',new T.CylinderGeometry(.5,.5,1,8),coping,towers.map(([x,y,z])=>[x,y*2,z,.51,.079,.51]))
}
function grove(g,map){
 // Süsleme amaçlı küçük selviler. Bir ağaç veya yapı konumunu belgelemez.
 let seed=61;
 for(const c of map.city.id)seed=Math.imul(seed,43)+c.charCodeAt(0);
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const dark=[],pale=[],bark=[];
 const lines=[...map.roads,...map.walls,...map.streams];
 function clear(x,z){
  if(inWater(x,z,map.seas))return false;
  if(map.places.some(p=>hypot(x-p.x,z-p.z)<p.symbolSize*.82+1))return false;
  for(const {coords} of lines)for(let i=1;i<coords.length;i++){
   const [u,v]=coords[i-1],dx=coords[i][0]-u,dz=coords[i][1]-v;
   const t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||.001),0,1);
   if(hypot(x-u-t*dx,z-v-t*dz)<.65)return false
  }
  return true
 }
 for(let j=0;j<85;j++){
  const a=(rand()-.5)*98,b=(rand()-.5)*84,n=2+Math.floor(rand()*5);
  for(let i=0;i<n;i++){
   const x=a+(rand()-.5)*2.15,z=b+(rand()-.5)*1.8;
   if(!clear(x,z))continue;
   const h=.42+rand()*.75,w=.22+rand()*.196;
   bark.push([x,.108,z,.067,.22,.067]);
   (rand()<.48?dark:pale).push([x,.126+h/2,z,w,h,w])
  }
 }
 copies(g,'Selvi gövdesi',new T.BoxGeometry(),paint(0x84603d),bark);
 copies(g,'Serviler',new T.SphereGeometry(.5,6,6),paint(0x506044),dark);
 copies(g,'Koru',new T.ConeGeometry(.5,1,7),paint(0x819052),pale);
}
function indicators(g,places,symbols){
 const shadow=[],origins=[],uncertain=[],illustrative=[];
 for(const p of places){
  const scale=p.symbolSize,disc=!symbols?p.dot:!p.model?Math.min(.93,scale):Math.max(.5,scale*1.05);
  shadow.push([p.x,.068,p.z,disc,.09,disc]);
  (p.accuracy==='konum'?origins:p.accuracy==='yaklaşık'?uncertain:illustrative).push([p.x,.121,p.z,disc,.052,disc]);
 }
 const ring=()=>new T.RingGeometry(.45,.525,48).rotateX(-Math.PI/2);
 copies(g,'Yapı yerleri',new T.CylinderGeometry(.52,.54,1,48),paint(0xf0d5a1),shadow,false);
 copies(g,'Konum',ring(),paint(0x286b59),origins,false);
 copies(g,'Yaklaşık konum',ring(),paint(0xca8234),uncertain,false);
 copies(g,'Temsilî işaret',ring(),paint(0x934129),illustrative,false);
}
export async function assemble(depot,city,year,{symbols=true,ornament=true,inset=false,maket=false,dwellings=false}={}){
 maket=maket&&!city.regional;
 if(maket)symbols=true;
 const map=traces(chart(city,year,inset),outlines.footprints,symbols);
 city=map.city;
 const [paper,water]=await Promise.all(['Kagit','Deniz'].map(file=>depot.texture('Tarih/Referanslar/'+file+'.png')));
 const assets=map.places.filter(p=>p.model).map(p=>p.model);
 if(symbols)await depot.prepare([...new Set(assets)]);
 if(maket)return miniature(map,depot,{paper,water,dwellings});
 const group=new T.Group(),terrain=new T.Group(),lot=new T.Group();
 group.name=city.regional?city.label:city.name+' · '+year;terrain.name='Tarihî coğrafya';lot.name='Mevkiler';
 group.userData={projection:city.regional?'Spherical azimuthal equidistant, R=6371008.8 m':'WGS84 local tangent plane',origin:city.center,unitMeters:1/map.scale,year,
  credit:'© OpenStreetMap contributors, ODbL 1.0 · https://www.openstreetmap.org/copyright',
  note:city.regional?city.label+' · '+city.note:(symbols?'Simgesel yapılar':'Günümüzdeki OSM yapı sınırları')+', yaklaşık kıyılar ve yol izleri. '+city.note,
  sources:city.sources};
 baseMap(map,terrain,textile(paper),textile(water));
 if(symbols)ramparts(terrain,map);
 else{
  const stone=paint(0x82603c);
  for(const wall of map.walls){
   const strip=ribbon(wall.coords,.132,.073);
   if(strip)makeSurface(terrain,wall.name+' · sur hattı',strip,stone)
  }
 }
 if(ornament&&!city.regional)grove(terrain,map);
 indicators(terrain,map.places,symbols);
 const picking=new Map(),labels=new Map();
 for(const p of map.places){
  p.scale=1;p.y=.12;p.top=.17;p.asset=p.model;
  labels.set(p.id,p);
  const slot=new T.Group();slot.name=p.name;
  slot.userData={id:p.id,point:p.point,accuracy:p.accuracy,description:p.note,sources:p.sources};
  slot.position.set(p.x,.126,p.z);slot.rotation.y=p.yaw||0;
  lot.add(slot);
  if(symbols&&p.model){
   const source=depot.get(p.model,p.level),m=stats(source);
   const size=p.symbolSize/Math.max(m.width,m.depth,m.height*.85);
   const object=source.clone(true);
   object.scale.multiplyScalar(size);slot.add(object);p.scale=size;p.top+=m.height*size;
   object.traverse(mesh=>{if(mesh.isMesh)picking.set(mesh,p)})
  }else{
   const r=p.dot?p.dot*.31:.155;
   const dot=makeSurface(terrain,p.name,new T.CylinderGeometry(r*.79,r,1.4*r,12),paint(0x782d1d));
   dot.position.copy(slot.position);dot.position.y+=.7*r;p.top=dot.position.y+.7*r;p.plain=true
  }
 }
 group.add(terrain,lot);
 return {group,terrain,lot,picking,labels,placements:map.places,map};
}
export function disposeAtlas(world){
 const rm=new Set();
 world.lot.traverse(o=>{
  if(o.isInstancedMesh)rm.add(o);
  if(o.isMesh&&o.userData.localGeometry){
   rm.add(o.geometry);rm.add(o.material);
   if(o.material.map)rm.add(o.material.map)
  }
 });
 world.terrain.traverse(o=>{
  if(o.isInstancedMesh)rm.add(o);
  if(!o.isMesh)return;
  rm.add(o.geometry);rm.add(o.material);
  if(o.material.map)rm.add(o.material.map)
 });
 for(const obj of rm)obj.dispose();
 world.group.removeFromParent()
}
