// Yalnız çevrimdışı model denetimi. UV dikişlerinin iki yanında
// farklı indisler olabilir. Önce eş konumları, ardından birbirine
// değen veya iç içe geçen parçaları birleştir.
export function detached(T,root){
 const positions=[],indices=[],parents=[],labels=new Map();
 const v=()=>new T.Vector3();
 function find(i){
  while(parents[i]!==i){parents[i]=parents[parents[i]];i=parents[i]}
  return i
 }
 root.updateMatrixWorld(true);
 root.traverse(m=>{
  if(!m.isMesh)return;
  const {attributes:{position:p},index}=m.geometry,ids=[];
  for(let i=0;i<p.count;i++){
   const a=v().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);
   const key=a.toArray().map(n=>Math.round(n*1e5)).join(',');
   if(!labels.has(key)){
    labels.set(key,positions.length);
    parents.push(positions.length);
    positions.push(a)
   }
   ids.push(labels.get(key))
  }
  const at=i=>ids[index?index.getX(i):i];
  for(let i=0;i<(index?.count??p.count);i+=3){
   const a=at(i),b=at(i+1),c=at(i+2);
   parents[find(b)]=find(a);parents[find(c)]=find(a);
   indices.push([a,b,c])
  }
 });
 if(!indices.length)throw Error('Üçgensiz model');
 if(parents.every((_,i)=>find(i)===find(0)))return [];
 const groups=new Map();
 for(const [i,j,k] of indices){
  const key=find(i);
  if(!groups.has(key))groups.set(key,{box:new T.Box3(),faces:[]});
  const g=groups.get(key);
  const t=new T.Triangle(positions[i],positions[j],positions[k]);
  g.faces.push(t);
  g.box.expandByPoint(t.a).expandByPoint(t.b).expandByPoint(t.c)
 }
 const ray=new T.Ray(),point=v(),box=new T.Box3();
 function edges(t,other){
  for(const [a,b] of [[t.a,t.b],[t.b,t.c],[t.c,t.a]]){
   const length=a.distanceTo(b);
   if(length<1e-8)continue;
   ray.origin.copy(a);
   ray.direction.subVectors(b,a).normalize();
   if(ray.intersectTriangle(other.a,other.b,other.c,false,point)&&
      point.distanceTo(a)<=length+1e-6)return true
  }
  return false
 }
 function inside(g,p){
  if(!g.box.containsPoint(p))return false;
  ray.origin.copy(p);ray.direction.set(.0321,.371,1).normalize();
  let hits=0;
  for(const t of g.faces)if(ray.intersectTriangle(t.a,t.b,t.c,false,point))hits++;
  return hits%2===1
 }
 function touches(a,b){
  if(!a.box.intersectsBox(b.box))return false;
  for(const t of b.faces){
   box.setFromPoints([t.a,t.b,t.c]);
   if(!box.intersectsBox(a.box))continue;
   for(const s of a.faces)if(box.intersectsTriangle(s)&&(edges(s,t)||edges(t,s)))return true
  }
  return inside(a,b.faces[0].a)||inside(b,a.faces[0].a)
 }
 // Bir arabanın iki büyük parçası daha küçük bir dingil yatağı
 // üzerinden birleşebilir. İlk bulduğumuz parçayla yetinme.
 const pending=[...groups.values()].sort((a,b)=>b.faces.length-a.faces.length);
 const connected=[pending.shift()];
 for(let i=0;i<connected.length&&pending.length;i++){
  for(let j=pending.length-1;j>=0;j--){
   if(touches(connected[i],pending[j]))connected.push(...pending.splice(j,1))
  }
 }
 return pending.map(g=>g.faces.length)
}
