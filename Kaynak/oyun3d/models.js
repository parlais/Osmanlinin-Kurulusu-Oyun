// Isolated reference models. Previewing them does not spend any resources.
function galleryObject(id){
 const [key,level]=id.split('@');let root=makeGroup();
 const initial=seed;seed=32477;
 try{
  const entry=stageInCode(id);
  if(entry)return mannequin(entry.k,entry.n);
  if(key in outfits)return tailor(key);
  if(key==='wagon')root=referenceWagon().root;
  else if(key==='town'||key==='pass'||key==='camp'||key==='fort'){
   root=({town:fixed.ota,pass:fixed.gate,camp:fixed.post,fort:fixed.castle})[key].clone(true);
   root.traverse(obj=>{if(obj.geometry)obj.geometry=obj.geometry.clone()});
   root.position.set(0,0,0);root.scale.setScalar(1);root.rotation.set(0,0,0)
  }else if(['market','barn','drill','forge','inn'].includes(key)){
   lot(root,key,lim(+level||1,1,3))
  }else throw Error('Bilinmeyen model');
  const decals=[];root.traverse(o=>{if(o.material===shadeMat)decals.push(o)});
  for(let d of decals){d.parent.remove(d);d.geometry.dispose()}
  root.name='Beylikten Cihana | '+key+(level?' '+level:'');return root
 }finally{seed=initial}
}
function propInStudio(id){
 const g=galleryObject(id),holder=makeGroup();holder.add(g);
 let bb=new T.Box3().setFromObject(g),center=bb.getCenter(V()),dims=bb.getSize(V());
 const measure=new T.Sphere();bb.getBoundingSphere(measure);
 g.position.sub(center);
 let k=3.11/Math.max(Math.sqrt(dims.x*dims.x+dims.z*dims.z),dims.y*1.083);
 holder.scale.setScalar(k);holder.position.y=1.5;
 return holder
}
