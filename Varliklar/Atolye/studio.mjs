// Exporter bir tuvale çizerek JPEG'i ikinci kez sıkıştırır. Tripo'nun glTF
// içindeki orijinal PBR kanallarını sakla. Yeni dosyada geometri ve metre
// dönüşümü korunur, yalnız aynı adlı malzemenin doku baytları geri alınır.
const sources=new Map();
const head=d=>new DataView(d).getUint32(12,true);
const read=d=>JSON.parse(new TextDecoder().decode(new Uint8Array(d,20,head(d))));
const block=(d,v)=>new Uint8Array(d,28+head(d)+(v.byteOffset||0),v.byteLength);
const align=n=>(n+3)&~3;
function tables(g){
 const out=[];
 for(const m of g.materials||[]){
  const p=m.pbrMetallicRoughness||{};
  for(const [k,t] of [['renk',p.baseColorTexture],['orm',p.metallicRoughnessTexture],['normal',m.normalTexture]]){
   if(!t)continue;
   const image=g.images[g.textures[t.index].source];
   if(image.bufferView!==undefined)out.push([m.name+'|'+k,image])
  }
 }
 return out;
}
export function rememberOriginal(bytes){
 const source=read(bytes);
 for(const [key,img] of tables(source)){
  sources.set(key,{mime:img.mimeType,data:block(bytes,source.bufferViews[img.bufferView])})
 }
}
export function preserveOriginalTextures(buffer){
 if(!sources.size)return buffer;
 const g=read(buffer),images=new Map();
 for(const [key,img] of tables(g)){
  const src=sources.get(key);
  if(!src)continue;
  images.set(img.bufferView,src.data);img.mimeType=src.mime
 }
 if(!images.size)return buffer;
 const segments=[];
 let size=0;
 for(const [i,view] of g.bufferViews.entries()){
  const data=images.get(i)||block(buffer,view);
  view.byteOffset=size;view.byteLength=data.byteLength;
  segments.push([size,data]);size+=align(data.byteLength)
 }
 g.buffers[0].byteLength=size;
 const json=new TextEncoder().encode(JSON.stringify(g));
 const n=align(json.byteLength),length=28+n+size;
 const result=new ArrayBuffer(length),header=new DataView(result);
 [0x46546c67,2,length,n,0x4e4f534a].forEach((v,i)=>header.setUint32(4*i,v,true));
 const text=new Uint8Array(result,20,n);
 text.fill(32);text.set(json);
 header.setUint32(n+20,size,true);header.setUint32(n+24,0x004e4942,true);
 for(const [p,data] of segments)new Uint8Array(result,n+28+p,data.byteLength).set(data);
 return result
}
