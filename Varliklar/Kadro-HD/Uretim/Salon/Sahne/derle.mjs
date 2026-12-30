// Atölye geometrisini ve gerçek dönem yerleşimlerini yalnızca okuyarak hazırla.
// Kaynak oyun ve kaydedilmiş sefer dosyalarını değiştirme.
import * as esbuild from '../../../../../Kaynak/oyun3d/node_modules/esbuild/lib/main.js';
import {readFile,writeFile,rename,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {dirname,resolve,join} from 'node:path';
import {strict as assert} from 'node:assert';
import {historyFor,decimalYear} from '../../../../Tarih/takvim.mjs';

const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../../../..');
const modules=resolve(root,'../Kaynak/oyun3d/node_modules');
const source=file=>readFile(join(here,file),'utf8');
const asset=file=>readFile(join(root,file),'utf8');
const target=resolve(process.argv[2]||'Sahne.js');
// Portredeki hükümdarın yaşı sahne yılını vermez. Atölye bağlantısının
// kullandığı kesiti al, büyük coğrafya dosyalarını ikinci kez paketleme.
const cities={};
for(const file of (await readdir(join(root,'Tarih/Sehirler'))).sort()){
 if(!file.endsWith('.json'))continue;
 const {id,epochs}=JSON.parse(await asset('Tarih/Sehirler/'+file));
 cities[id]={epochs}
}
const plan=JSON.parse(await asset('Plan/plan.json')),dates={};
for(const {scene,period} of plan.missions){
 const record=historyFor(cities,scene);
 assert(record,scene);
 // İki merkezli Fetret bölümünün haritası savaştan önceki Bursa'yı temel alır.
 dates[scene]=scene==='iki-merkez'?plan.periods.find(e=>e.id===period).dates:decimalYear(record.epoch.year)
}
const moves=JSON.parse(await asset('Hareket/dizin.json'));
for(const actor of JSON.parse(await asset('Kadro-HD/kadro.json'))){
 assert.deepEqual(moves[actor.id].clips.map(c=>c.id),actor.clips,actor.id)
}
// Oyunun ortak hareket modülüne yazmadan yalnız bu pakete bir seçim
// parametresi ekle. Kaynak imzası değişirse sessizce yanlış modeli yükleme.
function replaceOnce(code,before,after){
 assert.equal(code.split(before).length,2,'Hareket bağdaştırıcısını denetle · '+before);
 return code.replace(before,()=>after)
}
const inject={
 name:'yerel-hareket',
 setup(build){
   // Stage'in bu görünümde kullanılmayan atlas ve GLB dışa aktarım
   // işlevleri yüzünden 71 şehrin kabartma haritasını belleğe alma.
   build.onLoad({filter:/Tarih[\\/]harita\.mjs$|Atolye[\\/]aktar\.mjs$/},()=>({
     contents:`function disabled(){throw Error('Bu işlem yalnız Atölye içinde kullanılabilir.')}
       export {disabled as assemble,disabled as disposeAtlas,
         disabled as download,disabled as exportGlb,disabled as checkGlb}`,
     loader:'js'
   }));
   build.onLoad({filter:/Atolye[\\/]canli\.mjs$/},async({path})=>({
     contents:replaceOnce(await readFile(path,'utf8'),'yukle(entry.asset)','yukle(entry.asset,entry===this.subject)'),
     loader:'js',resolveDir:dirname(path)
   }));
   build.onLoad({filter:/Hareket[\\/]oynat\.mjs$/},async({path})=>{
     const raw=await readFile(path,'utf8');
     const a=raw.indexOf("export const kadro=liste;"),b=raw.indexOf("if(typeof window!=="),c=raw.indexOf("async function ac(id)");
     assert(a>0&&b>a&&c>b);
     const role='export const kadro=Object.fromEntries(Object.entries(liste).filter(([id])=>window.frameElement.bcScene.codes.includes(id)));';
     const loader=`async function veri(id,isSubject=true){
       kimlik(id);
       const data=await window.frameElement.bcScene.model(id,isSubject);
       const arr=new Uint8Array(data),head=new DataView(arr.buffer);
       if(arr.length<20||head.getUint32(0,true)!==0x46546c67||head.getUint32(4,true)!==2||head.getUint32(8,true)!==arr.length)
         throw Error('Hareketli GLB doğrulanamadı.');
       return arr.buffer
     }`;
     // Aynı kişiden dört örnek olsa da yalnız seçilen konum HD'yi kullanır.
     // Diğer kopyalar tek bir önizleme kaynağını ve ayrı iskeletleri paylaşır.
     let rest=replaceOnce(raw.slice(c),'async function ac(id){','async function ac(id,isSubject){');
     rest=replaceOnce(rest,'const bytes=await veri(id);','const bytes=await veri(id,isSubject);');
     rest=replaceOnce(rest,'async function yukle(id){\n kimlik(id);',
       'async function yukle(asset,isSubject=true){kimlik(asset);const id=isSubject?"secilen:"+asset:asset;');
     rest=replaceOnce(rest,'entry={job:ac(id),n:0};','entry={job:ac(asset,isSubject),n:0};');
     return {contents:raw.slice(0,b).replace("export const kadro=liste;",role)+loader+rest,loader:'js',resolveDir:dirname(path)}
   })
 }
};
const result=await esbuild.build({entryPoints:[join(here,'sahne.mjs')],nodePaths:[modules],bundle:true,
  write:false,minify:true,format:'iife',target:['es2022'],plugins:[inject],legalComments:'none',
  define:{__TEK_DOSYA__:'false',__TAKVIM__:JSON.stringify(dates)}});
const code=result.outputFiles[0].text;
assert(code.includes('bcScene.model(')&&!code.includes('Hareket/Paket/'));
const media={};
const file=await asset('Sehirler.html');
for(const name of ['Mekan/Referans/Doku.png','Esya/Referanslar/Doku.png','Esya/Referanslar/Marmara.png',
 'Esya/Referanslar/Yaprak.png','Arazi/Referans/Doku.png','Arazi/Referans/Su.png','Tripo/Model/horse.glb','Tripo/Model/ali.glb']){
 const start=file.indexOf('data-bag="'+name+'"');
 assert(start>0,name);
 const data=file.slice(file.indexOf('>',start)+1,file.indexOf('</script>',start));
 const bin=Buffer.from(data,'base64');
 assert(bin.length>2000&&bin.toString('ascii',0,4)===(name.endsWith('.glb')?'glTF':'RIFF'),name);
 media[name]=data
}
const folder=join(root,'Tripo/Paket');
for(const f of (await readdir(folder)).sort()){
 if(!/^[a-z0-9-]+\.js$/.test(f))continue;
 const raw=await readFile(join(folder,f),'utf8');
 const match=raw.match(/document.currentScript.model64="([A-Za-z0-9+/=]+)"/);
 assert(match,f);
 const digest=createHash('sha256').update(Buffer.from(match[1],'base64')).digest('hex');
 assert.equal(raw.split('\n')[0].trim().split(' ').at(-1),digest);
 const name='Tripo/Model/'+f.replace(/\.js$/,'.glb');
 assert(!media[name],name);
 media[name]=match[1]
}
assert(Object.keys(media).length>=116);
const license=(await Promise.all(['three/LICENSE','meshoptimizer/LICENSE.md'].map(n=>readFile(join(modules,n),'utf8')))).join('\n');
const css=await source('sahne.css');
const html=(await source('sahne.html')).replace('@@CSS@@',()=>css).replace('@@CODE@@',()=>code.replaceAll('</script','<\\/script')).replace('@@LICENSE@@',()=>license);
function asJS(v){return JSON.stringify(v).replaceAll('\u2028','\\u2028').replaceAll('\u2029','\\u2029')}
const script="'use strict';window.bcPlace={markup:"+asJS(html)+",resources:"+asJS(media)+"};\n";
assert(!script.includes('@@'));
// Yalnızca oyuncular değiştiyse aynı şehir paketini ikinci kez yazma.
const packaged=Buffer.from(script);
const previous=await readFile(target).catch(e=>{if(e.code==='ENOENT')return null;throw e});
if(previous?.equals(packaged)){
 console.log('Sahne paketi güncel',packaged.length,'bayt');
}else{
 const tmp=target+'.'+process.pid+'.tmp';
 await writeFile(tmp,packaged,{flag:'wx'});
 await rename(tmp,target);
 console.log(Object.keys(media).length,'sahne kaynağı',packaged.length,'bayt');
}
