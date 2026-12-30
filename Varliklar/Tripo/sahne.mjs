// Sahne kopyasında 2K dokuların küçük karşılıklarını kullan. Meshopt verisi,
// UV'ler, malzeme sırası ve normal haritasının renk kanalları aynen korunur.
// İndirme için GLB/Cesit altındaki tam boyutlu modeller her zaman ayrıdır.
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
const align=v=>(v+3)&~3;

function compressed(input){
 const count=input.readUInt32LE(12);
 const doc=JSON.parse(input.toString('utf8',20,count+20));
 const bytes=input.subarray(count+28);
 const images=new Map(doc.images.map(img=>[img.bufferView,img]));
 const parts=[];
 let end=0;
 const append=(v,img)=>{
  if(v.buffer!==0)return;
  const offset=v.byteOffset||0;
  let data=bytes.subarray(offset,offset+v.byteLength);
  if(data.length!==v.byteLength)throw Error('GLB veri aralığı hatalı');
  if(img){
   // Kromayı düşürme. Metal, pürüz ve kapatma kanalları birbirinden bağımsız.
   data=execFileSync('ffmpeg',['-v','error','-nostdin','-i','pipe:0','-vf','scale=512:512:flags=lanczos',
    '-frames:v','1','-c:v','mjpeg','-pix_fmt','yuvj444p','-q:v','3','-f','image2pipe','-'],
    {input:data,maxBuffer:4*1024*1024});
   if(data.readUInt16BE(0)!==0xffd8)throw Error('Doku küçültülemedi.');
   img.mimeType='image/jpeg'
  }
  v.byteLength=data.length;v.byteOffset=end;
  parts.push([end,data]);end+=align(data.length)
 };
 for(const [i,view] of doc.bufferViews.entries()){
  append(view,images.get(i));
  const encoded=view.extensions?.EXT_meshopt_compression;
  if(encoded)append(encoded)
 }
 doc.buffers[0].byteLength=end;
 const meta=Buffer.from(JSON.stringify(doc));
 const n=align(meta.length),out=Buffer.alloc(28+n+end);
 for(const [i,value] of [0x46546c67,2,out.length,n,0x4e4f534a].entries())out.writeUInt32LE(value,4*i);
 out.fill(32,20,20+n);meta.copy(out,20);
 out.writeUInt32LE(end,20+n);out.writeUInt32LE(0x004e4942,24+n);
 for(const [offset,data] of parts)data.copy(out,28+n+offset);
 return out
}
const sha=data=>createHash('sha256').update(data).digest('hex');
export async function sceneCopy(raw,id,cache,target){
 const digest=sha(raw),key=digest+'-512-jpeg444-q3',name=path.join(cache,key+'.glb');
 let small;
 try{small=await readFile(name)}catch(e){
  if(e.code!=='ENOENT')throw e;
  const old=await readFile(path.join(target,id+'.js'),'utf8').catch(()=>'');
  const tag='// '+key+' ';
  if(old.startsWith(tag)){
   const data=Buffer.from(old.split('"')[1]||'','base64');
   if(old.startsWith(tag+sha(data)+'\n'))small=data
  }
  if(!small)small=compressed(raw);
  await writeFile(name,small)
 }
 const body='// '+key+' '+sha(small)+'\ndocument.currentScript.model64="'+small.toString('base64')+'";\n';
 return {small,body}
}
