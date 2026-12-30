// Ölçüler metre, kuzey -Z, ön +Z. Aynı malzemeli bütün yüzler birleştirilir.
// Atlas sırası Referanslar/Doku.png. Renkler atlas öncesi hedef sRGB değerleridir.
export const PI=Math.PI,TAU=2*PI, {sin,cos,abs,sqrt,max,min,pow,hypot}=Math;
export const signs=[-1,1], X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
export const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
export const mul=(a,s)=>[s*a[0],s*a[1],s*a[2]];
export const sub=(a,b)=>plus(a,mul(b,-1)),lerp=(a,b,t)=>plus(a,mul(sub(b,a),t));
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const unit=a=>mul(a,1/(hypot(...a)||1));
export const each=(n,f)=>{for(let i=0;i<n;i++)f(i,i/n)};
export const row=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/(n-1)));
export const around=(n,f)=>each(n,(i,t)=>f(i,t*TAU));
export const mat=(tile,c)=>({tile,c}), wood=c=>mat(0,c),linen=c=>mat(1,c),metal=c=>mat(2,c),leather=c=>mat(3,c),stone=c=>mat(5,c),leaf=c=>mat(6,c),straw=c=>mat(7,c);
export const oak=wood(0x965529),dark=wood(0x603820),grain=wood(0xb5763d),edge=wood(0xd39954),
 ivory=linen(0xf8e4b8), tan=linen(0xd9ab70), red=linen(0xaa2b24), petrol=linen(0x16545b),blue=linen(0x263c53),gold=metal(0xe2a951),bronze=metal(0x986030),iron=metal(0x4f4740),steel=metal(0x928c80),coal=0x241912,hide=leather(0x763c25),rope=straw(0xd4a154),rug=mat(4,0xffffff);
const base=[[0,0],[1,0],[1,1],[0,1]];
const fresh=()=>({p:[],uv:[],color:[],i:[]});
const sources=[0xbc834e,0xd8bd97,0x999894,0x9b5734,0xffffff,0xd0c2a8,0x53642a,0xc39040];
export function bench(T,id,atlas,leaves,parchment){
 const batches=[fresh(),fresh(),fresh(),fresh(),fresh()], white=new T.Color(), cache=new Map();
 const frond=leaves?[0,1,2,3].map(i=>mat(8+i,0xffffff)):null, chart=parchment?mat(12,0xffffff):null;
 let seed=943;
 for(const ch of id)seed=Math.imul(seed,131)+ch.charCodeAt(0)|0;
 const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const pick=a=>a[Math.floor(rnd()*a.length)],noise=(s=1)=>(rnd()-.5)*2*s;
 const axes=new T.Matrix4(),v=new T.Vector3();
 const world=p=>v.fromArray(p).applyMatrix4(axes).toArray();
 function at(p,rot,fn,scale=1){
  const copy=axes.clone(),e=typeof rot==='number'?[0,rot,0]:rot;
  const r=new T.Matrix4().makeRotationFromEuler(new T.Euler(...e,'YXZ'));
  r.setPosition(...p);r.scale(new T.Vector3(...(Array.isArray(scale)?scale:[scale,scale,scale])));
  axes.multiply(r);fn();axes.copy(copy);
 }
 function setup(m){
  if(cache.has(m))return cache.get(m);
  const raw=m.tile??-1,color=new T.Color(m.c??m);
  const tile=raw===2&&color.r>.51?5:raw, use=atlas&&tile>=0;
  if(use&&tile<8) {
   const avg=white.setHex(sources[tile]);
   for(const k of ['r','g','b'])color[k]=min(1.92,color[k]/avg[k]);
  }
  const state={b:batches[tile===12?4:tile>=8?3:raw===2?2:use?1:0],color,tile:use||tile>=8?tile:-1};cache.set(m,state);return state;
 }
 function put({b,color,tile},p,uv,shade){
  const [x,y,z]=world(p);
  shade*=.82+.18*min(1,max(0,y*3));
  const ix=b.p.length/3;
  b.p.push(x,y,z);
  b.color.push(min(1,color.r*shade),min(1,color.g*shade),min(1,color.b*shade));
  if(tile===12)b.uv.push(uv[0],uv[1]);
  else if(tile>=8)b.uv.push((tile%2+.006+.988*uv[0])/2,((tile>=10?0:1)+.008+.984*uv[1])/2);
  else if(tile>=0)b.uv.push((tile%4+.034+.932*uv[0])/4,((tile>=4?0:1)+.045+.91*uv[1])/2);
  return ix;
 }
 function face(m,a,b,c,d=null,uv=base,shade=1){
  const s=setup(m), start=put(s,a,uv[0],shade);
  put(s,b,uv[1],shade);put(s,c,uv[2],shade);s.b.i.push(start,start+1,start+2);
  if(d){put(s,d,uv[3],shade);s.b.i.push(start,start+2,start+3)}
 }
 // Formül (u,v) ile çizilen düzgün yüz. Tersi istendiğinde köşe sırası değişir.
 function grid(m,w,h,f,flip=false,shade=1,map=(u,v)=>[u,v]){
  const s=setup(m),base=s.b.p.length/3;
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   const u=i/w,v=j/h;
   put(s,f(u,v,i,j),map(u,v),typeof shade==='function'?shade(u,v):shade);
   if(i&&j){
    const d=base+j*(w+1)+i,a=d-w-2,b=a+1,c=d-1;
    if(flip)s.b.i.push(a,d,b,a,c,d);else s.b.i.push(a,b,d,a,d,c);
   }
  }
 }
 function box(m,x,y,z,w,h,d,bevel=0){
  const q=[x,y,z],r=[w/2,h/2,d/2],marg=min(bevel,...r.map(n=>n*.72));
  const pt=(k,i,j,s)=>{
   const a=[...q],a1=(k+1)%3,a2=(k+2)%3;
   a[k]+=r[k]*s;a[a1]+=i*(r[a1]-marg);a[a2]+=j*(r[a2]-marg);return a;
  };
  for(let k=0;k<3;k++)for(const s of signs){
   const uv=r[(k+1)%3]>=r[(k+2)%3]?base:[[0,1],[0,0],[1,0],[1,1]];
   face(m,pt(k,-1,-s,s),pt(k,1,-s,s),pt(k,1,s,s),pt(k,-1,s,s),uv,k===1&&s===-1?.78:1);
   if(marg>0)for(const t of signs){
    const l=(k+1)%3;
    face(m,pt(k,t,-s*t,s),pt(l,-s*t,s,t),pt(l,s*t,s,t),pt(k,t,s*t,s),base,1.06);
   }
  }
  if(marg>0)for(const i of signs)for(const j of signs)for(const k of signs){
   const a=pt(0,j,k,i),b=pt(1,k,i,j),c=pt(2,i,j,k);
   face(m,a,i*j*k>0?b:c,i*j*k>0?c:b)
  }
 }
 function basis(a,b){
  const tangent=unit(sub(b,a)),r=unit(cross(abs(tangent[1])>.99?Z:Y,tangent)),up=cross(r,tangent);
  return [r,up,tangent];
 }
 function beam(m,a,b,w,d=w,bev=0){
  const [u,v,t]=basis(a,b),copy=axes.clone(),r=new T.Matrix4().makeBasis(new T.Vector3(...t),new T.Vector3(...v),new T.Vector3(...u));
  axes.multiply(r.setPosition(...lerp(a,b,.5)));box(m,0,0,0,hypot(...sub(b,a)),d,w,bev);axes.copy(copy);
 }
 // [yükseklik, X yarıçapı, Z yarıçapı, X kayması, Z kayması]. Gövde ve iç duvar tek profil olabilir.
 function lathe(m,x,z,rings,n=16,flat=false,map=(u,v)=>[u,v]){
  const at=(j,u)=>{
   const [y,r,rz=r,dx=0,dz=0]=rings[j];
   return [x+dx+sin(TAU*u)*r,y,z+dz+cos(TAU*u)*rz]
  };
  if(flat){
   for(let j=1;j<rings.length;j++)each(n,(i,u)=>{
    const a=(i+1)/n,b=(j-1)/(rings.length-1),c=j/(rings.length-1);
    face(m,at(j-1,u),at(j-1,a),at(j,a),at(j,u),[map(u,b),map(a,b),map(a,c),map(u,c)],.93+rnd()*.13)
   })
  }else grid(m,n,rings.length-1,(u,v,i,j)=>at(j,u),false,1,map);
 }
 function ball(m,x,y,z,w,h=w,d=w,n=10,t=max(4,Math.round(n*.62)),jitter=0){
  grid(m,n,t,(u,v)=>{
   const a=TAU*u,b=PI*(v-.5),s=(1+jitter*(.55*sin(a*3+b*2)+.45*cos(a*5-b*3))*cos(b));
   return [x+sin(a)*cos(b)*w*s,y+sin(b)*h*s,z+cos(a)*cos(b)*d*s]
  })
 }
 function rod(m,a,b,r,R=r,n=9,open=false){
  const [u,v]=basis(a,b);
  const sample=(p,t,r)=>plus(p,plus(mul(u,sin(t)*r),mul(v,cos(t)*r)));
  grid(m,n,1,(f,g)=>sample(g?b:a,TAU*f,g?R:r),false,1,(u,v)=>[v,u]);
  if(!open)around(n,(_,t)=>{
   const f=t+TAU/n;
   if(r)face(m,a,sample(a,f,r),sample(a,t,r));
   if(R)face(m,b,sample(b,t,R),sample(b,f,R));
  });
 }
 function pipe(m,points,r,n=6,loop=false){
  const L=points.length,idx=i=>loop?(i+L)%L:min(L-1,max(0,i));
  let side=null;
  const frames=points.map((p,i)=>{
   const [u,v,d]=basis(points[idx(i-1)],points[idx(i+1)]);
   const a=side&&abs(d[0]*side[0]+d[1]*side[1]+d[2]*side[2])<.98?unit(cross(d,cross(side,d))):u;
   side=a;return [a,cross(a,d)];
  });
  grid(m,n,L-(loop?0:1),(u,v,i,j)=>{
   const k=idx(j),[a,b]=frames[k];
   return plus(points[k],mul(plus(mul(a,sin(u*TAU)),mul(b,cos(u*TAU))),typeof r==='function'?r(v):r));
  },false,1,(u,v)=>[v,u]);
 }
 function ring(m,p,r,wire,axis='y',n=20,r2=r,t=6){
  pipe(m,row(n+1,(_,u)=>{
   const x=r*sin(u*TAU),y=r2*cos(u*TAU);
   return plus(p,axis==='y'?[x,0,y]:axis==='z'?[x,y,0]:[0,x,y]);
  }).slice(0,-1),wire,t,true)
 }
 // Dönel yüzeyin kutbunda veya bükülen kumaşın birleşiminde iki nokta
 // aynı yere düşebilir. Sıfır alanlı üçgeni ve artık kullanılmayan köşeyi at.
 function weld(g){
  const p=g.attributes.position,index=g.index.array;
  const remap=new Int32Array(p.count).fill(-1),indices=[],used=[];
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  for(let i=0;i<index.length;i+=3){
   a.fromBufferAttribute(p,index[i]);
   b.fromBufferAttribute(p,index[i+1]).sub(a);
   c.fromBufferAttribute(p,index[i+2]).sub(a);
   if(b.cross(c).lengthSq()<1e-17)continue;
   for(let j=i;j<i+3;j++){
    const prev=index[j];
    if(remap[prev]<0){remap[prev]=used.length;used.push(prev)}
    indices.push(remap[prev]);
   }
  }
  if(indices.length!==index.length){
   for(const [name,attr] of Object.entries(g.attributes)){
    const n=attr.itemSize, arr=new Float32Array(used.length*n);
    for(let i=0;i<used.length;i++)for(let axis=0;axis<n;axis++)arr[i*n+axis]=attr.array[used[i]*n+axis];
    g.setAttribute(name,new T.BufferAttribute(arr,n))
   }
   g.setIndex(indices)
  }
  g.computeVertexNormals();
 }
 function finish(size,height,baseY=0,center=true){
  const group=new T.Group();group.name=id;
  for(const [i,b] of batches.entries())if(b.p.length){
   const geometry=new T.BufferGeometry();
   geometry.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
   geometry.setAttribute('color',new T.Float32BufferAttribute(b.color,3));
   if(b.uv.length)geometry.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
   geometry.setIndex(b.i);
   const mat=new T.MeshStandardMaterial({vertexColors:true, map:i===4?parchment:i===3?leaves:b.uv.length?atlas:null,side:T.DoubleSide,alphaTest:i===3?.46:0,metalness:i===2?.32:.015,roughness:i===2?.48:.84});
   mat.name=['Boya','Örgü','Maden','Yaprak','Harita'][i];
   const mesh=new T.Mesh(geometry,mat);mesh.name=id+'-'+i;mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
  }
  const bounds=new T.Box3().setFromObject(group,true);
  const dim=bounds.getSize(new T.Vector3()),c=bounds.getCenter(new T.Vector3());
  if(!center)c.set(0,0,0);
  const k=min(1,size[0]/dim.x,size[1]/dim.z);
  group.children.forEach(m=>{
   const g=m.geometry;g.translate(-c.x,-bounds.min.y,-c.z);g.scale(k,height?height/dim.y:k,k);g.translate(0,baseY,0);weld(g);g.computeBoundingBox();g.computeBoundingSphere()
  });
  return group;
 }
 return {at,box,beam,face,grid,lathe,ball,rod,pipe,ring,finish,rnd,pick,noise,frond,chart};
}
