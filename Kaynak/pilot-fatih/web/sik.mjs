// node sik.mjs giriş.glb çıkış.glb doku-boyu tel-oranı bölüm-oranı
import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';import {weld,simplify,reorder,quantize,dedup,prune} from '@gltf-transform/functions';import {MeshoptEncoder,MeshoptDecoder,MeshoptSimplifier} from 'meshoptimizer';
const [,,a,b,tex='1024',tel='1',kum='0.5']=process.argv;await MeshoptEncoder.ready;await MeshoptDecoder.ready;await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});const d=await io.read(a);
const say=()=>{const o={};for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){const k=p.getMaterial()?.getName()||'?';o[k]=(o[k]||0)+p.getIndices().getCount()/3}return o};console.log('önce',JSON.stringify(say()));
await d.transform(dedup(),weld());
const {simplifyPrimitive}=await import('@gltf-transform/functions');
for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){const k=p.getMaterial()?.getName()||'';if(['tel','bukle','goz'].includes(k))continue;simplifyPrimitive(p,{simplifier:MeshoptSimplifier,ratio:+kum,error:.0004})}
console.log('sonra',JSON.stringify(say()));
const tmp=path.dirname(b);let i=0,top=0;for(const t of d.getRoot().listTextures()){const f=path.join(tmp,'t'+(i++));fs.writeFileSync(f+'.in',t.getImage());execFileSync(process.env.PY||'python3',['-I','-c',`import sys
from PIL import Image
a=Image.open(sys.argv[1]).convert('RGB');n=int(sys.argv[3]);s=min(1,n/max(a.size))
a=a.resize((max(1,round(a.width*s)),max(1,round(a.height*s))),Image.LANCZOS) if s<1 else a
a.save(sys.argv[2],'WEBP',quality=82,method=6)`,f+'.in',f+'.webp',tex]);const w=fs.readFileSync(f+'.webp');top+=w.length;t.setImage(new Uint8Array(w)).setMimeType('image/webp');fs.unlinkSync(f+'.in');fs.unlinkSync(f+'.webp')}
const {EXTTextureWebP}=await import('@gltf-transform/extensions');d.createExtension(EXTTextureWebP).setRequired(true);
await d.transform(prune(),reorder({encoder:MeshoptEncoder}),quantize({quantizePosition:14,quantizeNormal:8,quantizeTexcoord:12}));d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});
await io.write(b,d);console.log('doku',(top/1e6).toFixed(2),'MB · toplam',(fs.statSync(b).size/1e6).toFixed(2),'MB');
