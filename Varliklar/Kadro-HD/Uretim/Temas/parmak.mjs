#!/usr/bin/env node
// node parmak.mjs /path/to/repo > parmak.json
// HD GLB glTF yerel dönme kanallarını tüm anahtarlarda incele. Kaynak değişmez.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const repo=path.resolve(process.argv[2]||'.'), root=path.join(repo,'Varliklar');
const {MeshoptDecoder}=await import(pathToFileURL(path.join(repo,'Kaynak/oyun3d/node_modules/meshoptimizer/index.js')).href);
await MeshoptDecoder.ready;
const threshold=.5, round=x=>Math.round(x*1e5)/1e5;
const finger=/^[LR]_(Pinky|Ring|Mid|Index|Thumb)[123]$/;
function source(file){
 const data=fs.readFileSync(file), sha256=createHash('sha256').update(data).digest('hex');
 if(data.toString('ascii',0,4)!=='glTF'||data.readUInt32LE(8)!==data.length)throw Error(file+' geçersiz GLB');
 const n=data.readUInt32LE(12),doc=JSON.parse(data.toString('utf8',20,20+n)),bin=data.subarray(28+n),cache=new Map();
 function acc(i){
  const a=doc.accessors[i], v=doc.bufferViews[a.bufferView], c=v.extensions?.EXT_meshopt_compression;
  if(!cache.has(v)){
   const s=c||v,offset=s.byteOffset||0,src=bin.subarray(offset,offset+s.byteLength);
   if(s.buffer!==0)throw Error('Harici veri');
   let raw=src;
   if(c){
    raw=Buffer.alloc(v.byteLength);
    MeshoptDecoder.decodeGltfBuffer(raw,c.count,c.byteStride,src,c.mode,c.filter||'NONE');
   }
   cache.set(v,raw);
  }
  const raw=cache.get(v),T=({5121:Uint8Array,5123:Uint16Array,5126:Float32Array})[a.componentType];
  const w=({SCALAR:1,VEC3:3,VEC4:4})[a.type];
  if(!T||!w||a.sparse||a.normalized||(v.byteStride && v.byteStride!==w*T.BYTES_PER_ELEMENT))throw Error('Beklenmeyen erişimci '+i);
  return new T(raw.buffer,raw.byteOffset+(a.byteOffset||0),a.count*w);
 }
 return {doc,acc,sha256};
}
// q ve -q aynı dönüş. İlk poz yerine her anahtar çiftinin en büyük açısı.
function span(raw){
 const q=Float64Array.from(raw);
 for(let i=0;i<q.length;i+=4){
  const r=Math.hypot(q[i],q[i+1],q[i+2],q[i+3]);
  if(!(r>.99&&r<1.01))throw Error('Geçersiz dönüş');
  for(let k=0;k<4;k++)q[i+k]/=r;
 }
 let m=1;
 for(let i=4;i<q.length;i+=4){
  const x=q[i],y=q[i+1],z=q[i+2],w=q[i+3];
  for(let j=0;j<i;j+=4){
   const d=Math.abs(x*q[j]+y*q[j+1]+z*q[j+2]+w*q[j+3]);
   if(d<m)m=d;
  }
 }
 return round(360/Math.PI*Math.acos(m));
}
function audit(file){
 const {doc,acc,sha256}=source(file);
 if(doc.skins.length!==1)throw Error('Tek iskelet bekleniyor');
 const joints=doc.skins[0].joints, bones=joints.filter(i=>finger.test(doc.nodes[i].name)).sort((a,b)=>doc.nodes[a].name.localeCompare(doc.nodes[b].name,'en'));
 const names=bones.map(i=>doc.nodes[i].name), counts=new Int32Array(joints.length), strongest=new Float64Array(joints.length);
 for(const node of doc.nodes.filter(x=>x.skin===0))for(const {attributes:a} of doc.meshes[node.mesh].primitives){
  for(const key of Object.keys(a).filter(s=>s.startsWith('JOINTS_'))){
   const j=acc(a[key]),w=acc(a[key.replace('JOINTS_','WEIGHTS_')]);
   for(let i=0;i<j.length;i++)if(w[i]>.0001){
    counts[j[i]]++;
    if(w[i]>strongest[j[i]])strongest[j[i]]=w[i];
   }
  }
 }
 const weighted=bones.map(i=>counts[joints.indexOf(i)]),peak=bones.map(i=>round(strongest[joints.indexOf(i)]));
 const inherited=id=>counts[joints.indexOf(id)]>0||(doc.nodes[id].children||[]).some(inherited);
 const connected=bones.map(inherited);
 const klipler={},any=bones.map(()=>0);
 for(const clip of doc.animations){
  const by=new Map();
  for(const ch of clip.channels){
   if(!bones.includes(ch.target.node))continue;
   const s=clip.samplers[ch.sampler],a=acc(s.output);
   if(!['LINEAR','STEP'].includes(s.interpolation||'LINEAR'))throw Error('Doğrusal olmayan örnekleme');
   if(ch.target.path==='rotation')by.set(ch.target.node,{a,count:acc(s.input).length});
   else if(a.some((x,i)=>Math.abs(x-a[i%3])>1e-6))throw Error('Parmakta hareketli konum veya ölçek');
  }
  const deg=bones.map((id,i)=>{
   const samples=by.get(id);
   if(!samples)return null;
   if(samples.a.length!==4*samples.count)throw Error('Anahtar sayısı hatalı');
   const d=span(samples.a);any[i]=Math.max(any[i],d);return d;
  });
  const num=(min,side='')=>deg.filter((d,i)=>d>min&&names[i].startsWith(side)).length;
  klipler[clip.name]={kanal:by.size,anahtar:[...new Set([...by.values()].map(x=>x.count))],
   degisen_0001:num(.001),etkin:num(threshold),bir_derece_ustu:num(1),sol:num(threshold,'L_'),sag:num(threshold,'R_'),
   etkin_agirlikli:deg.filter((d,i)=>d>threshold&&weighted[i]>0).length,
   etkin_bagli:deg.filter((d,i)=>d>threshold&&connected[i]).length,
   etkin_en_az_yuzde5:deg.filter((d,i)=>d>threshold&&peak[i]>=.05).length,aralik_derece:deg};
 }
 return {dosya:path.relative(repo,file),sha256,kemikler:names,agirlikli_kose:weighted,en_buyuk_agirlik:peak,
  toplam:bones.length,agirlikli:weighted.filter(x=>x>0).length,bagli:connected.filter(Boolean).length,
  en_az_yuzde5:peak.filter(x=>x>=.05).length,herhangi_klipte_etkin:any.filter(x=>x>threshold).length,
  her_klipte_etkin:names.filter((_,i)=>Object.values(klipler).every(x=>x.aralik_derece[i]>threshold)).length,klipler};
}
const sonuc={yontem:'Her el ekleminin kendi üst kemiğine göre yerel dönüşü. Tüm anahtar çiftleri arasındaki en büyük açı. Bilek, ayak ve yardımcı kemikler hariç. En az bir köşeye 0,0001 üzerinde doğrudan etki ayrı sayıldı. Diziler kemikler sırasına göredir. Eşikler 0,001°, 0,5° ve 1°. Bu ölçüm birbirinden bağımsız kontrol kanıtlamaz.',esik_derece:threshold,eksik:[],ozet:{},klipler:{},kisiler:{}};
for(let i=1;i<=42;i++){
 const id='K'+String(i).padStart(2,'0'),file=i===31?path.join(root,'Ayse-Hatun/GLB/Ayse-Hatun.glb'):path.join(root,'Kadro-HD',id,id+'.glb');
 if(!fs.existsSync(file)){sonuc.eksik.push(id);continue;}
 const m=sonuc.kisiler[id]=audit(file);
 for(const [name,c] of Object.entries(m.klipler)){
  const o=sonuc.klipler[name]??={kisi:0,toplam:0,etkin:0,etkin_agirlikli:0,etkin_bagli:0,etkin_en_az_yuzde5:0,degisen_0001:0,bir_derece_ustu:0,sol:0,sag:0,dagilim:{}};
  o.kisi++;o.toplam+=m.toplam;
  for(const k of ['etkin','etkin_agirlikli','etkin_bagli','etkin_en_az_yuzde5','degisen_0001','bir_derece_ustu','sol','sag'])o[k]+=c[k];
  const key=c.sol+'L+'+c.sag+'R';(o.dagilim[key]??=[]).push(id);
 }
}
const all=Object.values(sonuc.kisiler);
sonuc.ozet.kisi=all.length;
for(const k of ['toplam','agirlikli','bagli','en_az_yuzde5','herhangi_klipte_etkin','her_klipte_etkin'])sonuc.ozet[k]=all.reduce((t,m)=>t+m[k],0);
sonuc.yontem+=' Bağlı sayısı doğrudan veya alt kemik yoluyla yüzeye etkisi olanları kapsar. %5 ayrı bir ağırlık eşik denetimidir. Görünürlük ölçüsü değildir.';
console.log(JSON.stringify(sonuc,null,2));
