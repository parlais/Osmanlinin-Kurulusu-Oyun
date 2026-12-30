async function exportBuiltIn(id){
 if(campModels.has(id))return campModels.get(id).bytes.slice(0);
 const item=galleryObject(id);
 const disposeSet=new Set();
 const shades=new Map(Object.entries(mats).map(([a,b])=>[b,a]));
 const remap=new Map();
 function convert(m){
  if(remap.has(m))return remap.get(m);
  const material=new T.MeshStandardMaterial({
   color:new T.Color().setRGB(lim(m.color.r,0,1),lim(m.color.g,0,1),lim(m.color.b,0,1)),
   vertexColors:!!m.vertexColors,map:m.map||null,side:m.side,metalness:m.metalness??0,roughness:m.roughness??.91,
   emissive:m.emissive||0,emissiveIntensity:m.emissiveIntensity??1});
  material.name=shades.get(m)||m.name||'Malzeme';remap.set(m,material);disposeSet.add(material);
  if(m.userData.study){disposeSet.add(m);if(m.map)disposeSet.add(m.map)}
  if(m.userData.parsel)disposeSet.add(m);
  return material
 }
 item.traverse(el=>{
  if(!el.isMesh)return;
  const orig=el.material;el.material=convert(orig);el.name=(el.parent?.name||id)+' | '+el.material.name;
  const n=el.geometry.getAttribute('normal'),colors=el.geometry.getAttribute('color');
  if(!el.material.map)el.geometry.deleteAttribute('uv');
  if(n)for(let j=0;j<n.count;j++){
   const normal=V().fromBufferAttribute(n,j);
   if(normal.lengthSq()<1e-8)normal.set(0,1,0);else normal.normalize();
   n.setXYZ(j,normal.x,normal.y,normal.z);
   if(colors)colors.setXYZ(j,lim(colors.getX(j)*Math.max(1,orig.color.r),0,1),lim(colors.getY(j)*Math.max(1,orig.color.g),0,1),lim(colors.getZ(j)*Math.max(1,orig.color.b),0,1))
  }
 });
 try{
  const packer=new GLTFExporter();item.updateMatrixWorld(true);
  return await packer.parseAsync(item,{binary:true,onlyVisible:true,trs:true,includeCustomExtensions:false})
 }finally{clear(item);for(let m of disposeSet)m.dispose()}
}
