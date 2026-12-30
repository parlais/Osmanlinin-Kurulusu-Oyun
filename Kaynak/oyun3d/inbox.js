// Standalone local asset inspection for artists. No upload or external file references.
const ownModels=new Map();
async function localModel(file,targetName,host){
 if(!file||file.size>33554432||file.size<48)throw Error('32 MB veya daha küçük tek bir GLB dosyası seç.');
 const bytes=await file.arrayBuffer(),view=new DataView(bytes);
 if(view.getUint32(0,true)!==0x46546c67||view.getUint32(4,true)!==2||view.getUint32(8,true)!==bytes.byteLength||view.getUint32(16,true)!==0x4E4F534A)throw Error('GLB 2.0 biçimi gerekiyor.');
 let json=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,view.getUint32(12,true))));
 for(let r of [...(json.images||[]),...(json.buffers||[])])if(r.uri)throw Error('Dokusu ve verisi içine gömülü tek GLB seç.');
 const mgr=new T.LoadingManager();mgr.setURLModifier(url=>{if(!url.startsWith('blob:'))throw Error('Dış bağlantı açılmaz.');return url});
 const loader=new GLTFLoader(mgr);loader.setMeshoptDecoder(MeshoptDecoder);
 const result=await loader.parseAsync(bytes,'');const a=result.scene;
 if(!a)throw Error('Bu modelde sahne bulunamadı.');
 let bb=new T.Box3().setFromObject(a),size=bb.getSize(V()),center=bb.getCenter(V());
 let k=3.21/Math.max(size.y,size.x,size.z);
 if(!Number.isFinite(k)||k<=0)throw Error('Model boyutu okunamadı.');
 const holder=makeGroup();holder.add(a);
 a.position.sub(V(center.x,bb.min.y,center.z));holder.scale.setScalar(k);
 if(ownModels.has(targetName))clear(ownModels.get(targetName));
 ownModels.set(targetName,holder);rebuildName(targetName);
 if(host?.isConnected)showRole(targetName,host)
}
function rebuildName(target){
 if(modelName===target){endRoleMotion();if(model)studio.room.remove(model);model=null;modelName=''}
 if(personName===target){personName='';lastSnapshot='';if(latestState)frame(latestState,latestTime,true)}
}
function removeModel(key,host){
 if(ownModels.has(key)){let old=ownModels.get(key);ownModels.delete(key);rebuildName(key);
 old.traverse(o=>{if(o.material?.dispose){o.material.map?.dispose();o.material.dispose()}});clear(old)}
 showRole(key,host)
}
