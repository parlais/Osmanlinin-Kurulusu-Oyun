import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {monuments} from '../Mekan/tarih.mjs';
import {variants} from '../Tripo/urunler.mjs';
import {sceneCopy} from '../Tripo/sahne.mjs';
import {gom} from '../Hareket/gomme.mjs';
import {execFileSync} from 'node:child_process';
import * as esbuild from '../../Kaynak/oyun3d/node_modules/esbuild/lib/main.js';

const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'..'),modules=path.resolve(root,'../Kaynak/oyun3d/node_modules');
const cache=path.join(here,'.cache'),dest=path.join(root,'Sehirler.html');
const references=new Set(monuments.flatMap(item=>item.references.map(name=>path.posix.dirname(name))));
const referents=['Esya/Referanslar','Mekan/Referans',...references,'Arazi/Referans','Kadro/Referanslar','Kadro/Tekil','Hanedan/Referanslar','Manzara/Referanslar','Tarih/Referanslar'];
const extra=['Tripo/Model/horse.glb','Tripo/Model/ali.glb'];
const optional=name=>fs.readdir(path.join(root,name)).catch(e=>{if(e.code==='ENOENT')return [];throw e});
const read=async name=>fs.readFile(path.join(here,name),'utf8');
let previous;
// Doku örnekleyen WebGL yüzeyleri ve karakterler tam boy kalır. Sadece
// pafta listesindeki küçük kutuların önizlemeleri 544 piksele indirilir.
const textureSheet=name=>/^(Kadro\/Referanslar\/|Tarih\/Referanslar\/)|\/(Doku|Su|Yaprak|Marmara)\.png$/.test(name);
async function texture(file,raw,small=false){
 const q=small?82:file.includes('Kadro/')?94:file.includes('Doku')||file.includes('Marmara')?91:85;
 const key=createHash('sha256').update(raw).update(small?'-544px-82':'-'+q).digest('hex');
 const target=path.join(cache,key+'.webp');
 try{return [key,await fs.readFile(target)]}catch(e){if(e.code!=='ENOENT')throw e}
 // Değişmeyen kaynağı, çevrimdışı pakete gömülen WebP'den de okuyabilirsin.
 // Bu sayede mevcut paftalarla yeniden derleme için ek yazılım gerekmez.
 if(previous===undefined)previous=await fs.readFile(dest,'utf8').catch(()=>'');
 const begin='data-source="'+key+'">',ix=previous.indexOf(begin);
 let bytes;
 if(ix>=0){
  const start=ix+begin.length;
  bytes=Buffer.from(previous.slice(start,previous.indexOf('</script>',start)),'base64');
 }else{
  const filter=small?['-vf',"scale=w='min(iw,544)':h='min(ih,544)':force_original_aspect_ratio=decrease:flags=lanczos"]:[];
  try{
   bytes=execFileSync('ffmpeg',['-v','error','-nostdin','-i',path.join(root,file),...filter,'-frames:v','1','-c:v','libwebp','-q:v',String(q),'-f','webp','-'],{maxBuffer:32*1024*1024});
  }catch(error){throw Error('Yeni doku paketlenemedi. WebP destekli FFmpeg gerekli · '+file,{cause:error})}
 }
 if(bytes.toString('ascii',8,12)!=='WEBP')throw Error('WebP okunamadı · '+file);
 await fs.writeFile(target,bytes);
 return [key,bytes];
}
export async function images(paths,preview=false,copies=new Map()){
 await fs.mkdir(cache,{recursive:true});
 const records=[];
 for(const name of paths){
  const raw=copies.get(name)||await fs.readFile(path.join(root,name));
  const [key,binary]=name.endsWith('.glb')?['studio',raw]:await texture(name,raw,preview&&!textureSheet(name));
  records.push('<script type="application/octet-stream" data-bag="'+name+'" data-source="'+key+'">'+binary.toString('base64')+'</script>');
 }
 return records.join('\n')
}
export async function webp(name){
 await fs.mkdir(cache,{recursive:true});
 const raw=await fs.readFile(path.join(root,name));
 const [,data]=await texture(name,raw);
 return 'data:image/webp;base64,'+data.toString('base64')
}
export async function run(){
 const option=process.argv.indexOf('--tek');
 const full=option!==-1;
 const file=full&&process.argv[option+1];
 if(full&&(!file||!file.endsWith('.html')||path.resolve(file)===dest))throw Error('--tek için Sehirler.html dışında bir .html hedefi ver.');
 // Sık kullanılan iki model doğrudan sayfada. Büyük PBR modellerini ancak
 // sahne onlara ihtiyaç duyduğunda oku. Komşu betik file:// ile de çalışır.
 const target=path.join(root,'Tripo/Paket');
 await fs.mkdir(target,{recursive:true});
 await fs.mkdir(cache,{recursive:true});
 const copies=new Map();
 for(const id of Object.keys(variants)){
  const name='Tripo/Model/'+id+'.glb';
  const raw=await fs.readFile(path.join(root,name));
  const {small,body}=await sceneCopy(raw,id,cache,target);
  if(full)copies.set(name,small);
  if(!full)await fs.writeFile(path.join(target,id+'.js'),body)
 }
 const output=[];
 const refs=new Set(JSON.parse(await read('../Plan/plan.json')).assets.flatMap(r=>r.references));
 for(const dir of referents){
  for(const n of (await optional(dir)).sort())if(/^[a-zA-Z0-9-]+\.png$/.test(n)){
   if((dir==='Kadro/Tekil'||dir==='Esya/Referanslar'&&/^E\d+\.png$/.test(n))&&!refs.has('Varliklar/'+dir+'/'+n))continue;
   output.push(dir+'/'+n)
  }
 }
 const embedded=full?[...extra,...Object.keys(variants).map(id=>'Tripo/Model/'+id+'.glb')]:extra;
 const media=await images([...output,...embedded],!full,copies)+(full?'\n'+await gom():'');
 previous=null;
 if(process.argv.includes('--dokular')){console.log(output.length+' kaynak doku hazır.');return}
 const build=await esbuild.build({entryPoints:[path.join(here,'gez.mjs')],nodePaths:[modules],define:{__TEK_DOSYA__:String(full)},bundle:true,write:false,minify:true,format:'iife',legalComments:'none',target:'es2020'});
 const license=(await Promise.all(['three/LICENSE','meshoptimizer/LICENSE.md'].map(p=>
  fs.readFile(path.join(modules,p),'utf8')))).join('\n');
 const html=(await read('arayuz.html')).replace('/* STIL */',()=>css).replace('<!-- VERI -->',()=>media).replace('<!-- LISANSLAR -->',()=>'<!-- Three.js and meshoptimizer (MIT)\nCopyright (C) 2016-2022, by Arseny Kapoulkine.\n'+license+'-->').replace('/* BETIK */',()=>build.outputFiles[0].text.replaceAll('</script','<\\/script'));
 if(!full&&Buffer.byteLength(html)>97*1024**2)throw Error('Şehir paketi 97 MiB sınırını aştı.');
 await fs.writeFile(file||dest,html,'utf8');
 console.log(output.length+' görsel ve '+(extra.length+Object.keys(variants).length)+' Studio dosyası. '+path.basename(file||dest)+' '+(Buffer.byteLength(html)/1048576).toFixed(1)+' MiB.')
}
const css=(await read('atolye.css'))+'\n'+(await read('../Tarih/ekran.css'));
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await run();
