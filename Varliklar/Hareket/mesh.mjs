// Studio'nun meshopt verisini çöz veya sahne kopyası için yeniden paketle.
// Özgün dosyanın doku ve GLB yapısını değiştirmeden Python'a ikili akış döndür.
import fs from 'node:fs';
import {MeshoptDecoder,MeshoptEncoder} from '../../Kaynak/oyun3d/node_modules/meshoptimizer/index.js';
const encode=process.argv.includes('--paket');
const bytes=fs.readFileSync(0);
if(bytes.toString('ascii',0,4)!=='glTF'||bytes.readUint32LE(8)!==bytes.length)throw Error('GLB gerekli.');
const size=bytes.readUint32LE(12),data=bytes.subarray(28+size);
const doc=JSON.parse(bytes.toString('utf8',20,20+size));
const buffers=[];let end=0,virtual=0;
function add(part){
 const p=end;buffers.push(part);end+=part.byteLength;
 const pad=-end&3;if(pad){buffers.push(Buffer.alloc(pad));end+=pad}
 return p
}
const ext='EXT_meshopt_compression';
const skip=new Set((doc.images||[]).map(x=>x.bufferView));
const index=new Set(doc.meshes.flatMap(m=>m.primitives).map(p=>doc.accessors[p.indices].bufferView));
if(encode)await MeshoptEncoder.ready;else await MeshoptDecoder.ready;
const types={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4},width={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
for(const [i,v] of doc.bufferViews.entries()){
 const meta=v.extensions?.[ext];
 if(!encode&&meta){
  const out=Buffer.alloc(meta.count*meta.byteStride);
  MeshoptDecoder.decodeGltfBuffer(out,meta.count,meta.byteStride,
   data.subarray(meta.byteOffset||0,(meta.byteOffset||0)+meta.byteLength),meta.mode,meta.filter||'NONE');
  if(out.byteLength!==v.byteLength)throw Error('Çözülmüş boyut hatalı');
  v.buffer=0;v.byteOffset=add(out);delete v.extensions[ext];
  if(!Object.keys(v.extensions).length)delete v.extensions;
  continue
 }
 if(v.buffer!==0)throw Error('Beklenmedik ara veri');
 const input=data.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);
 if(encode&&!skip.has(i)){
  const a=doc.accessors.find(a=>a.bufferView===i);
  const stride=v.byteStride||width[a.type]*types[a.componentType];
  const count=v.byteLength/stride;
  const mode=index.has(i)?'TRIANGLES':'ATTRIBUTES';
  if(!Number.isInteger(count)||mode==='ATTRIBUTES'&&(stride%4!==0||stride>256))throw Error('Sahne paketinde geçersiz hizalama');
  const packed=MeshoptEncoder.encodeGltfBuffer(input,count,stride,mode);
  v.buffer=1;v.byteOffset=virtual;virtual+=(v.byteLength+3)&~3;
  v.extensions={[ext]:{buffer:0,byteOffset:add(packed),byteLength:packed.byteLength,byteStride:stride,mode,count}}
 }else v.byteOffset=add(input)
}
doc.buffers=[{byteLength:end}];
if(encode)doc.buffers.push({byteLength:virtual,extensions:{[ext]:{fallback:true}}});
for(const key of ['extensionsUsed','extensionsRequired']){
 const keep=(doc[key]||[]).filter(s=>s!==ext);
 if(encode)keep.push(ext);
 if(keep.length)doc[key]=keep;else delete doc[key]
}
const json=Buffer.from(JSON.stringify(doc)),n=(json.length+3)&~3;
const header=Buffer.alloc(n+28,32);
for(const [i,v] of [0x46546c67,2,n+28+end,n,0x4e4f534a].entries())header.writeUint32LE(v,i*4);
json.copy(header,20);header.writeUint32LE(end,20+n);header.writeUint32LE(0x004e4942,24+n);
fs.writeFileSync(1,Buffer.concat([header,...buffers]));
