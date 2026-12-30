// Teğetler ve kenar sadeleştirme. Veri düzeni için yuzey.py'ye bakın.
import fs from 'node:fs';
import {MeshoptSimplifier as S,MeshoptTangents as T} from '../../../Kaynak/oyun3d/node_modules/meshoptimizer/index.js';
const bytes=fs.readFileSync(0);
let offset=12;
const n=bytes.readUInt32LE(0),m=bytes.readUInt32LE(4),goal=bytes.readUInt32LE(8);
function take(length,kind=Float32Array){
 const view=new kind(bytes.buffer,bytes.byteOffset+offset,length);offset+=view.byteLength;return view
}
const pos=take(n*3),normal=take(n*3),uv=take(n*2),indices=take(m*3,Uint32Array);
if(offset!==bytes.length)throw Error('Boyutlar uyuşmuyor');
const send=x=>{const b=Buffer.from(x.buffer,x.byteOffset,x.byteLength);let written=0;while(written<b.length)written+=fs.writeSync(1,b,written,b.length-written)};
if(goal===0){
 await T.ready;
 // Tanjantı her köşe için al. Karşıt işaretli UV adaları ayrı tutulur.
 const tangent=T.generateTangents(indices,pos,3,normal,3,uv,2,['Compatible']);
 send(tangent)
}else{
 await S.ready;
 const attr=new Float32Array(n*5), lock=new Uint8Array(n);
 let h=0;
 for(let i=0;i<n;i++)h=Math.max(h,pos[3*i+1]);
 const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
 // Önce özgün baş, el ve ayakkabı ayrıntılarını koru. UV dikişlerini
 // birleştirme, sadece özgün noktalardan seçim yap.
 for(let i=0;i<n;i++){
  const x=pos[3*i]/h,y=pos[3*i+1]/h,z=pos[3*i+2]/h;
  const face=smooth((y-.835)/.047)*smooth((.995-y)/.039)*smooth((.09-Math.abs(x))/.04)*smooth((z+.005)/.048);
  const hand=smooth((Math.abs(x)-.187)/.058)*smooth((.609-y)/.085);
  const shoe=smooth((.117-y)/.055),score=process.argv.includes('--nesne')?1:1+8.5*face+3.4*hand+1.1*shoe;
  for(let k=0;k<3;k++)attr[5*i+k]=score*normal[3*i+k];
  attr[5*i+3]=uv[2*i];attr[5*i+4]=uv[2*i+1];
  if(!process.argv.includes('--nesne')&&(y<=.00025||y>=.99995))lock[i]=1;
 }
 const option=process.argv.find(v=>v.startsWith('--sapma='));
 const limit=option?Number(option.slice(8)):1;
 if(!(limit>0&&limit<=1))throw Error('Sadeleştirme sınırı geçersiz');
 let [sel,error]=S.simplifyWithAttributes(indices,pos,3,attr,5,[.0022,.0022,.0022,.052,.052],lock,3*Math.min(m,goal),limit,['RegularizeLight']);
 console.error('Üçgenler',m,'→',sel.length/3,'ağırlıklı sadeleştirme hatası',error.toFixed(7));
 send(sel)
}
