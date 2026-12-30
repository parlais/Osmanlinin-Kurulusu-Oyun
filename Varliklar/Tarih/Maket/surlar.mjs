import {interval as intersectLot} from './yollar.mjs';
// Duvar hatları yıllara göre süzülmüş coğrafi paftadan gelir. Kalınlık,
// düşey görünüm, malzeme, merlon ve burç aralıkları maketin yorumudur.
const {hypot,min,max,ceil,atan2,cos,sin,PI}=Math;
const white=0xfff7dc;
const clearGate=/(?:gate|rhodes-(naillac|angel|mills)|sofia-(triangle|round)|jaksic|buda-(rondella|northwest)|zindan|iznik-(istanbul|yenisehir)|bursa-hisar|plovdiv-hisar|karntnertor|schottentor|zuweila|akkale|castle|hisar|tower|nebojsa|tekfur|sziget-|despot-|fort|fortress|ka[lr]e|st-elmo|st-angelo|st-michael)/;
// Sur yolunu yapı dilimlerinde kes. Kapı söveleri ve bağımsız
// burçların köşeleri, kesilen parçaların uçlarını az miktarda örter.
export function wallSites(map){
 const opening=/^(?:kontoskalion|halic-arsenal|fish-customs|military-quay|danube-port|galata-vault|chain-tower|thess-mole-port)$/;
 const integrated=/^(?:belekoma|plovdiv-nebet(?:-ruin)?|konya-(?:aksaray|palace)|heptapyrgion|galata(?:-late)?|kastellion|yedikule|bagdat-(?:wastani|palace)|castile-post|esztergom-(?:water|buda))$|palace$/;
 const rows=[];
 for(const p of map.places){
  const id=p.model,lot=p.plot;
  if(!id||!lot?.width||lot.underground||lot.linear||lot.anchored)continue;
  const onShore=opening.test(id);
  if(!onShore&&!integrated.test(id)&&!clearGate.test(id))continue;
  const c=cos(lot.yaw),s=sin(lot.yaw);
  const margin=onShore?1.7*map.scale:0;
  const reach=onShore?.5:/gate|karntnertor|schottentor|zuweila|wastani|aksaray|zindan/.test(id)?.425:.439;
  rows.push({id:p.id,x:lot.x,z:lot.z,c,s,w:lot.width*reach+margin,d:lot.depth*reach+margin})
 }
 return rows
}
// [0,1] üzerinde çok sayıda örtüşen kapı boşluğunun birleşiminden
// sonra taş duvarın durabileceği aralıklar. Planın ana hattına dokunma.
export function visibleIntervals(a,b,sites){
 const cuts=sites.map(o=>intersectLot(a,b,o,0)).filter(Boolean).sort(([x],[y])=>x-y);
 const result=[];
 let start=0;
 for(const [lo,hi] of cuts){
  if(lo>start)result.push([start,lo]);
  start=max(start,hi)
 }
 if(start<1)result.push([start,1]);
 return result
}
function texcoords(geometry,tile){
 const uv=geometry.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,(tile%3+.029+.942*uv.getX(i))/3,(1-Math.floor(tile/3)+.024+.952*uv.getY(i))/2);
 return geometry
}
function blocks(T,group,texture,rows,title,color,tile=0,shape='box'){
 if(!rows.length)return;
 const geometry=shape==='box'?new T.BoxGeometry():new T.CylinderGeometry(.469,.5,1,shape==='pier'?8:12);
 if(texture)texcoords(geometry,tile);
 const mat=new T.MeshStandardMaterial({map:texture,color,roughness:.94});
 const o=new T.Object3D(),mesh=new T.InstancedMesh(geometry,mat,rows.length);
 mesh.name=title;mesh.castShadow=true;mesh.receiveShadow=true;
 for(const [i,[x,y,z,w,h,d,a=0]] of rows.entries()){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=a;o.updateMatrix();
  mesh.setMatrixAt(i,o.matrix)
 }
 mesh.computeBoundingSphere();group.add(mesh)
}
const metadata=group=>{
 group.userData={note:'Hatlar kaynaklara göre yaklaşık. Malzeme, burçlar, yükseklik ve aralıklar temsilî.'}
};
// I02 paftasındaki son halkadan Galata ucuna. Sahneye tek geometri
// yüklenir. Halkalar sırayla düşey ve yatay, sal araları hafif sarkık.
function blockade(T,group,coords,begin,floor,s,texture){
 const links=[],logs=[],straps=[];
 let position=0;
 for(let i=1;i<coords.length;i++){
  const [a,b]=coords[i-1],[c,d]=coords[i],distance=hypot(c-a,d-b);
  if(!distance)continue;
  const from=min(distance,max(0,begin-position));
  const yaw=-atan2(d-b,c-a),ux=(c-a)/distance,uz=(d-b)/distance;
  const count=Math.ceil((distance-from)/(.605*s));
  for(let j=0;j<count;j++){
   const local=from+(j+.5)*(distance-from)/count;
   const x=a+ux*local,z=b+uz*local;
   const ocean=floor(x,z);
   const y=ocean+s*(1.137+.231*cos((position+local-begin)*2*PI/(19*s)));
   links.push([x,y,z,yaw])
  }
  const step=19*s;
  for(let local=begin+step*(1+Math.floor((position+from-begin)/step))-position;local<distance;local+=step){
   const x=a+ux*local,z=b+uz*local,y=floor(x,z);
   for(let k=-2;k<=2;k++)logs.push([x+ux*k*.57*s,y+.456*s,z+uz*k*.57*s,.54*s,.88*s,4.25*s,yaw]);
   for(const off of [-1.52,1.52])straps.push([x-uz*off*s,y+.94*s,z+ux*off*s,3.02*s,.18*s,.264*s,yaw])
  }
  position+=distance
 }
 blocks(T,group,texture,logs,'Zincir salları · kütük',0xae8052,1);
 blocks(T,group,null,straps,'Sal kuşakları',0x594336);
 if(!links.length)return;
 const geometry=new T.TorusGeometry(.29*s,.072*s,5,10);
 const mesh=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({color:0x414949,metalness:.32,roughness:.72}),links.length);
 mesh.name='Haliç zinciri · halkalar';
 mesh.userData.note='Halka boyu, sayısı, sal düzeni ve sarkma temsilîdir.';
 const o=new T.Object3D();o.scale.x=1.42;
 for(const [i,[x,y,z,yaw]] of links.entries()){
  o.rotation.set(i%2?.5*PI:0,yaw,0,'YXZ');
  o.position.set(x,y,z);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
 }
 mesh.computeBoundingSphere();mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
}
export function ramparts(T,map,floor,texture){
 const group=new T.Group(),s=map.scale;
 group.name='Tahkimat · '+map.city.name;
 metadata(group);
 const curtain=[],cap=[],teeth=[],turrets=[],tops=[],ledges=[],slits=[],logs=[],low=[],trail=[];
 const exclusion=wallSites(map);
 const tooClose=(x,z,w)=>exclusion.some(o=>{
  const dx=x-o.x,dz=z-o.z;
  return Math.abs(dx*o.c-dz*o.s)<o.w+w&&Math.abs(dx*o.s+dz*o.c)<o.d+w
 });
 const wood=map.city.id==='zigetvar',ancient=map.city.id==='istanbul';
 const lowland=['malta','zigetvar','rodos'].includes(map.city.id);
 const total=map.walls.reduce((a,r)=>a+length(r.coords)/s,0);
 const stride=max(2.15,total/3350);
 function length(coords){return coords.slice(1).reduce((sum,p,i)=>sum+hypot(p[0]-coords[i][0],p[1]-coords[i][1]),0)}
 for(const wall of map.walls){
  const out=/dış savunma|ikinci|kıyı|Dış savunma|bölme|çevre izi|dış suru/.test(wall.name);
  const theod=wall.name.includes('Theodosios');
  const quay=wall.name.includes('mendireği');
  const ditch=wall.name.includes('hendeği');
  const ruins=wall.name.includes('kalıntı');
  const towerless=quay||ditch||ruins||/sırtı|Kadırga • iç liman/.test(wall.name);
  const heavy=theod||lowland;
  const height=(theod?11.7:quay?1.35:ditch?.67:ruins?2:wood?3.3:out?4.6:lowland?6.2:7.6)*s;
  const thick=(quay?4:ditch?5.7:wood?1.9:heavy?4.95:out?2.34:3.19)*s;
  const interval=(wood?48:theod?62:lowland?92:69)*s;
  const rim=(wood?.24:.46)*s,st=(wood?.91:stride)*s;
  let remain=0,post=0;
  for(let i=1;i<wall.coords.length;i++){
   const [ax,az]=wall.coords[i-1],[bx,bz]=wall.coords[i];
   const d=hypot(bx-ax,bz-az);if(d<s*.14)continue;
   const yaw=-atan2(bz-az,bx-ax),ux=cos(yaw),uz=-sin(yaw);
   for(const [from,to] of visibleIntervals([ax,az],[bx,bz],exclusion)){
    const dist=(to-from)*d;
    if(dist<s*.136)continue;
    const segments=ceil(dist/(s*max(6.3,total/2350)));
    const w=dist/segments;
    for(let k=0;k<segments;k++){
     const mid=from*d+(k+.5)*w,x=ax+ux*mid,z=az+uz*mid;
     const y=floor(x,z);
     const base=min(y,floor(x-ux*w/2,z-uz*w/2),floor(x+ux*w/2,z+uz*w/2),floor(x+uz*thick/2,z-ux*thick/2),floor(x-uz*thick/2,z+ux*thick/2))-s*.38;
     const h=height+y-base;
     const m=w+min(w*.16,s*.34);
     if(ditch){low.push([x,base+h*.5,z,m,h,thick,yaw]);continue}
     curtain.push([x,base+h/2,z,m,h,thick,yaw]);
     cap.push([x,y+height+rim*.48,z,m,rim,thick+s*.27,yaw]);
     if(!towerless&&!wood){
      ledges.push([x,y+height*.61,z,m,.32*s,thick+.09*s,yaw]);
      if(ancient)ledges.push([x,y+height*.29,z,m,.27*s,thick+.09*s,yaw])
     }
    }
   }
   if(!towerless){
    for(;post<d;post+=st){
     const x=ax+ux*post,z=az+uz*post;
     if(tooClose(x,z,.45*s))continue;
     const y=floor(x,z);
     if(wood)logs.push([x,y+height*.65,z,.85*s,height*1.68,.85*s,0]);
     else teeth.push([x,y+height+rim+.4*s,z,min(1.55*s,st*.57),1.03*s,.88*thick,yaw])
    }
    post-=d;
    for(;remain<d;remain+=interval){
     const x=ax+ux*remain,z=az+uz*remain;
     const r=s*(wood?2.69:out?3.12:lowland?5.67:4.38);
     if(tooClose(x,z,r)||turrets.some(p=>hypot(p[0]-x,p[2]-z)<2.23*r))continue;
     const y=floor(x,z),h=height*(wood?1.24:1.39);
     const base=min(...[0,.5,1,1.5].map(t=>floor(x+r*sin(PI*t),z+r*cos(PI*t))))-.65*s;
     const top=y+h;
     turrets.push([x,(base+top)/2,z,2*r,top-base,2*r,yaw]);
     tops.push([x,top,z,2.055*r,.56*s,2.055*r,yaw]);
     const count=wood?6:10;
     for(let j=0;j<count;j++){
      const a=2*PI*j/count+yaw;
      teeth.push([x+.854*r*sin(a),top+.676*s,z+.854*r*cos(a),1.25*s,1.064*s,.971*s,a]);
      if(j%2===0&&!wood)slits.push([x+.966*r*sin(a),y+.78*h,z+.966*r*cos(a),.382*s,1.131*s,.102*s,a])
     }
    }
    remain-=d
   }
  }
 }
 const crossing=map.roads.filter(r=>['chain','portage'].includes(r.kind));
 for(const road of crossing){
  if(road.kind==='chain'){
   const begin=map.places.find(p=>p.model==='chain-tower')?.plot?.chainReach||0;
   blockade(T,group,road.coords,begin,floor,s,texture);
   continue
  }
  const step=16*s;
  for(let i=1;i<road.coords.length;i++){
   const [a,b]=road.coords[i-1],[c,d]=road.coords[i];
   const distance=hypot(c-a,d-b),n=ceil(distance/step);
   for(let j=0;j<n;j++){
    const x=a+(c-a)*(j+.5)/n,z=b+(d-b)*(j+.5)/n;
    const y=floor(x,z),yaw=-atan2(d-b,c-a);
    trail.push([x,y+.25*s,z,1.84*s,1.34*s,6.8*s,yaw])
   }
  }
 }
 const rows=[
  [curtain,'Sur gövdesi',wood?0xc6af90:0xf9eed5,wood?1:0],
  [cap,'Sur üstü',white,wood?1:0],[ledges,'Tuğla kuşak',ancient?0xf8d0ac:0xb99f7c,ancient?5:0],
  [teeth,'Dendanlar',white,wood?1:0],[turrets,'Temsilî burçlar',0xefe5d0,wood?1:0,'tower'],
  [tops,'Kule silmeleri',white,wood?1:0,'tower'],[logs,'Palanka',0xdda87d,1,'pier'],[low,'Hendek izi',0x7b7b59,0],
  [trail,'Gemilerin nakli · temsilî kızaklar',0xcf8e66,1]
 ];
 for(const [data,name,color,tile,shape] of rows)blocks(T,group,texture,data,name,color,tile,shape);
 blocks(T,group,null,slits,'Ok yarıkları',0x412e24);
 return group
}
export function plinths(T,terrain,rows,texture){
 const vertices=[],uv=[],index=[];
 for(const {y,solid,points,pad} of rows){
  if(!solid)continue;
  const base=vertices.length/3,top=y-pad*.07,n=points.length;
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
  const x0=min(...xs),z0=min(...zs),dx=max(...xs)-x0,dz=max(...zs)-z0;
  // Düz üst yüzün UV'leri aynı çizgiye sıkışmasın. Düşey kaplamalar
  // ayrı köşelere sahiptir, böylece köşelerde eğik ışık izi oluşmaz.
  for(const [x,z] of points){
   vertices.push(x,top,z);uv.push((.057+.886*(x-x0)/dx)/3,.533+.435*(z-z0)/dz)
  }
  for(let j=1;j<n-1;j++)index.push(base,base+j+1,base+j);
  for(let i=0;i<n;i++){
   const [x,z,ground]=points[i],[u,v,other]=points[(i+1)%n];
   const a=vertices.length/3;
   const low=min(ground-2.3*pad,top-.3*pad),end=min(other-2.3*pad,top-.3*pad);
   vertices.push(x,top,z,u,top,v,u,end,v,x,low,z);
   const height=max(top-low,top-end),width=hypot(u-x,v-z);
   const d=max(width,height,10*pad);
   const w=.291*width/d;
   uv.push(.019,.968,.019+w,.968,.019+w,.968-.435*(top-end)/d,.019,.968-.435*(top-low)/d);
   index.push(a,a+1,a+2,a,a+2,a+3)
  }
 }
 if(!vertices.length)return;
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(index);g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({map:texture,roughness:1,side:T.DoubleSide,color:0xd6bc95}));
 mesh.name='Eğim uyumu · temsilî taş kaideler';mesh.castShadow=true;mesh.receiveShadow=true;
 terrain.add(mesh)
}
