// Bütün ölçüler metre. Sabit parçaları malzeme başına tek BufferGeometry içinde
// kuruyoruz. Doku paftası hazır değilse aynı yüzlere baz rengi uygulanır.
const pi=Math.PI, tau=pi*2, sin=Math.sin, cos=Math.cos;
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const norm=a=>mul(a,1/(Math.hypot(...a)||1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const channel=(tile,base,tint,size)=>({tile,base,tint,size});
export const stone=channel(0,0xe3cba4,0xfff8ef,3.1),
 baseStone=channel(0,0xac9372,0xd0c5b3,3.0),
 lightStone=channel(0,0xe4d5bb,0xfffcff,2.3),
 boards=channel(1,0x965a31,0xeee2c8,2.45),
 oak=channel(1,0x784224,0xc6ab93,2.9),
 timber=channel(1,0x603a24,0xa59480,2.1),
 tile=channel(2,0xc9663c,0xfff2ca,3.3),
 plaster=channel(3,0xf0dcb6,0xfff6e6,3.2),
 linen=channel(3,0xe6c794,0xf2dbae,2.6),
 scarlet=channel(3,0xad3325,0xb53027,2.5),
 teal=channel(3,0x136669,0x18757d,2.5),
 rug=channel(4,0x98332b,0xfff9dc,2.3),
 brick=channel(5,0xae5537,0xf6ead9,2.5),
 slate=channel(3,0x737679,0x7c8593,2.5),
 brass=0xd99e42,iron=0x48413c, umber=0x43281d,black=0x271b18, cream=0xf9e8c5;
const uvBase=[[0,0],[1,0],[1,1],[0,1]];
const makeBatch=()=>({pos:[],color:[],uv:[],idx:[]});
export function toolkit(T,atlas,seed){
 const flat=makeBatch(), textured=makeBatch(), colors=new Map();
 let cx=0,cy=0,cz=0,cs=1,sn=0,scale=1;
 const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const pick=a=>a[Math.floor(a.length*rnd())];
 const world=(x,y,z)=>[cx+scale*(cs*x+sn*z),cy+scale*y,cz+scale*(cs*z-sn*x)];
 function at(x,y,z,angle,fn,s=1){
  const save=[cx,cy,cz,cs,sn,scale],c=cos(angle),n=sin(angle);
  [cx,cy,cz]=world(x,y,z);
  [cs,sn,scale]=[cs*c-sn*n,sn*c+cs*n,s*scale];fn();
  [cx,cy,cz,cs,sn,scale]=save;
 }
 function face(a,b,c,d,mat,uv=uvBase,shade=1){
  const texturedMat=mat?.tile!==undefined;
  const data=texturedMat?textured:flat,first=data.pos.length/3;
  const code=texturedMat?(atlas?mat.tint:mat.base):mat;
  if(!colors.has(code))colors.set(code,new T.Color(code));
  const clr=colors.get(code),points=d?[a,b,c,d]:[a,b,c];
  // 10 px iç kenar, komşu malzemenin minyatürlerde karışmasını azaltır.
  const u0=texturedMat?mat.tile%3:0,v0=texturedMat?1-Math.floor(mat.tile/3):0;
  for(let i=0;i<points.length;i++){
   const q=world(...points[i]),ao=shade*(.77+.23*Math.min(1,Math.max(0,q[1])/.62));
   // glTF COLOR_0, doku ve köşe aydınlığı çarpıldıktan sonra da [0,1] ister.
   data.pos.push(...q);data.color.push(Math.min(1,Math.max(0,clr.r*ao)),Math.min(1,Math.max(0,clr.g*ao)),Math.min(1,Math.max(0,clr.b*ao)));
   if(texturedMat)data.uv.push((u0+.02+.96*uv[i][0])/3,(v0+.02+.96*uv[i][1])/2);
  }
  data.idx.push(first,first+1,first+2);
  if(d)data.idx.push(first,first+2,first+3);
 }
 // Plaka üzerindeki desen aralığı metreye bağlıdır. Duvar köşeleri bir UV
 // adasıdır. Uzun yüzler atlas sektörünü aşmadan alt panellere ayrılır.
 function panel(a,b,c,d,mat,brightness=1){
  if(!mat?.size||mat===rug)return face(a,b,c,d,mat,uvBase,brightness);
  const w=Math.max(len(a,b),len(c,d)),h=Math.max(len(b,c),len(a,d));
  const cols=Math.max(1,Math.round(w/mat.size)),rows=Math.max(1,Math.round(h/mat.size));
  const du=Math.min(1,w/cols/mat.size),dv=Math.min(1,h/rows/mat.size);
  const uv=[[0,0],[du,0],[du,dv],[0,dv]];
  if(cols===1&&rows===1)return face(a,b,c,d,mat,uv,brightness);
  const q=(i,j)=>mix(mix(a,b,i/cols),mix(d,c,i/cols),j/rows);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)face(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),mat,uv,brightness);
 }
 function box(x,y,z,w,h,d,mat,angle=0){
  if(angle)return at(x,y,z,angle,()=>box(0,0,0,w,h,d,mat));
  const u=x-w/2,v=x+w/2,p=y-h/2,q=y+h/2,f=z+d/2,b=z-d/2;
  panel([u,p,f],[v,p,f],[v,q,f],[u,q,f],mat);
  panel([v,p,b],[u,p,b],[u,q,b],[v,q,b],mat);
  panel([v,p,f],[v,p,b],[v,q,b],[v,q,f],mat);
  panel([u,p,b],[u,p,f],[u,q,f],[u,q,b],mat);
  panel([u,q,f],[v,q,f],[v,q,b],[u,q,b],mat);
  panel([u,p,b],[v,p,b],[v,p,f],[u,p,f],mat,.78);
 }
 function axis(a,b){
  const k=norm(sub(b,a)),u=norm(cross(k,Math.abs(k[1])<.95?[0,1,0]:[0,0,1]));
  return [u,cross(u,k)];
 }
 function beam(a,b,w,mat,depth=w){
  const [u,v]=axis(a,b),p=mul(u,w/2),q=mul(v,depth/2);
  const ends=x=>[add(add(x,p),q),add(sub(x,p),q),sub(sub(x,p),q),add(sub(x,q),p)];
  const lo=ends(a),hi=ends(b);
  for(let i=0;i<4;i++){
   const j=(i+1)%4;
   panel(lo[i],hi[i],hi[j],lo[j],mat);
  }
  face(...lo,mat); face(...hi.reverse(),mat);
 }
 function rod(a,b,r,mat,n=8,rt=r,caps=true){
  const [u,v]=axis(a,b),off=(s,t)=>add(mul(u,s*cos(t)),mul(v,-s*sin(t)));
  const point=(loc,rad,i)=>add(loc,off(rad,tau*i/n));
  const h=Math.min(1,len(a,b)/(mat?.size||1));
  const repeat=mat?.size?Math.max(1,Math.round(tau*Math.max(r,rt)/mat.size)):1;
  const cols=Math.max(1,Math.round(n/repeat));
  const uv=i=>[.5+.48*cos(i*tau/n),.5+.48*sin(i*tau/n)];
  for(let i=0;i<n;i++){
   const l=point(a,r,i),m=point(a,r,i+1),x=point(b,rt,i),y=point(b,rt,i+1);
   const u=i%cols/cols,v=u+1/cols;
   if(rt>0)face(l,m,y,x,mat,[[u,0],[v,0],[v,h],[u,h]]);
   else face(l,m,b,null,mat,[[u,0],[v,0],[(u+v)*.5,h]]);
   if(caps&&i>0&&i<n-1){
    face(point(a,r,0),m,l,null,mat,[uv(0),uv(i+1),uv(i)]);
    if(rt>0)face(point(b,rt,0),x,y,null,mat,[uv(0),uv(i),uv(i+1)]);
   }
  }
 }
 function cyl(x,y,z,r,h,mat,n=12,rt=r,caps=true){rod([x,y-h/2,z],[x,y+h/2,z],r,mat,n,rt,caps)}
 function sphere(x,y,z,rx,ry,rz,mat,n=8,rings=5){
  const q=(i,j)=>{const a=i*tau/n,s=(j/rings-.5)*pi;return [x+rx*sin(a)*cos(s),y+ry*sin(s),z+rz*cos(a)*cos(s)]};
  for(let i=0;i<n;i++)for(let j=0;j<rings;j++){
   const a=q(i,j),b=q(i+1,j),c=q(i+1,j+1),d=q(i,j+1);
   if(!j)face(a,c,d,null,mat);
   else if(j===rings-1)face(a,b,c,null,mat);
   else face(a,b,c,d,mat);
  }
 }
 function ring(x,y,z,rad,r,mat,n=12,m=4,plane='xz'){
  const q=(i,j)=>{
   const a=tau*i/n,b=tau*j/m,u=(rad+r*cos(b))*sin(a),v=(rad+r*cos(b))*cos(a),h=r*sin(b);
   return plane==='xy'?[x+u,y+v,z-h]:plane==='yz'?[x-h,y+v,z-u]:[x+u,y+h,z+v];
  };
  for(let j=0;j<m;j++)for(let i=0;i<n;i++)face(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),mat);
 }
 function finish(id,level,size,keepOrigin=false){
  const root=new T.Group();root.name=id;root.userData={asset:id,level};
  const bounds=new T.Box3();
  for(const data of [flat,textured]){
   if(!data.idx.length)continue;
   const geom=new T.BufferGeometry(),isAtlas=data===textured;
   geom.setAttribute('position',new T.Float32BufferAttribute(data.pos,3));
   geom.setAttribute('color',new T.Float32BufferAttribute(data.color,3));
   if(isAtlas)geom.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));
   geom.setIndex(data.idx);geom.computeVertexNormals();geom.computeBoundingBox();bounds.union(geom.boundingBox);
   const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:isAtlas?.91:.78,metalness:isAtlas?0:.075,map:isAtlas?atlas:null});
   material.name=isAtlas?'Anadolu · mimari':'Anadolu · ayrıntı';
   const mesh=new T.Mesh(geom,material);mesh.castShadow=true;mesh.receiveShadow=true;
   mesh.name=id+(isAtlas?'-yuzey':'-ayrinti');root.add(mesh);
  }
  // Birden çok coğrafi dayanakla kurulan parçalar yerel sıfırı paylaşır.
  if(keepOrigin)return root;
  const dim=bounds.getSize(new T.Vector3()),mid=bounds.getCenter(new T.Vector3());
  const s=Math.min(1,size[0]/dim.x,size[1]/dim.z);
  for(const child of root.children){
   child.geometry.translate(-mid.x,-bounds.min.y,-mid.z);
   child.geometry.scale(s,s,s);child.geometry.computeBoundingSphere();
  }
  return root;
 }
 return {at,box,face,panel,beam,rod,cyl,sphere,ring,rnd,pick,finish};
}
