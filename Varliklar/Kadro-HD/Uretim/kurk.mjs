// Python ana betiği yerel Meshoptimizer dosyasının adresini geçirir.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
const {MeshoptSimplifier: S}=await import(pathToFileURL(process.argv[2]));
const code=process.argv[3]||'K14';
if(!['K14','K20','K28'].includes(code)) throw Error('Bilinmeyen kürk profili.');
await S.ready;
const bytes=fs.readFileSync(0);
const n=bytes.readUInt32LE(0),m=bytes.readUInt32LE(4),goal=bytes.readUInt32LE(8);
let offset=12;
function take(length,kind=Float32Array){
  const a=new kind(bytes.buffer,bytes.byteOffset+offset,length);
  offset+=a.byteLength;
  return a;
}
const pos=take(n*3),normal=take(n*3),uv=take(n*2),idx=take(m*3,Uint32Array);
if(offset!==bytes.length) throw Error(code+' girdi boyutları uyuşmuyor.');
const attr=new Float32Array(n*5),lock=new Uint8Array(n);
let h=0;
for(let i=0;i<n;i++) h=Math.max(h,pos[3*i+1]);
const ease=u=>(u=Math.max(0,Math.min(1,u)),u*u*(3-2*u));
for(let i=0;i<n;i++){
  const x=Math.abs(pos[3*i])/h,y=pos[3*i+1]/h,z=pos[3*i+2]/h;
  const face=ease((y-.802)/.046)*ease((.948-y)/.043)*ease((.091-x)/.03)*ease((z+.006)/.048);
  const hand=ease((x-.18)/.052)*ease((.57-y)/.077);
  const shoe=ease((.119-y)/.064);
  const hat=y>.884&&y<.984&&(x>.047||y>.911||z<.041);
  const clasp=y>.718&&y<.805&&x<.066&&z>.069;
  const mantle=y>.642&&y<.811&&(x>.030||z<.010)&&!clasp;
  let fur=hat||mantle;
  let factor=fur ? .87 : 1+9.4*face+3.55*hand+shoe+1.25*(clasp?1:0);
  if(code==='K20'){
    // Çandarlı'nın omuz ve etek kürküne ayrı bütçe ayır.
    const collar=y>.64&&y<.869&&x<.179&&(x>.036||z<.007);
    const hem=y>.061&&y<.717&&x>.038&&x<.147&&z>.043;
    const beard=y>.687&&y<.854&&x<.056&&z>.026;
    fur=collar||hem||beard;
    factor=fur?(beard?1.9:.47):1+8.2*face+6.7*hand+1.25*shoe;
    // Parmak uçlarını ve başparmağın kıvrımını doğrudan HD ağında tut.
    const tip=x>.205&&y<(x<.237 ? .432 : .398+1.52*Math.max(0,x-.282));
    const eyes=x<.037&&y>.852&&y<.905&&z>.034;
    if(tip||eyes) lock[i]=1;
  }else if(code==='K28'){
    // Barbaros'un kürkü yakada, kaftan kenarlarında ve iki kol ağzında.
    const collar=y>.632&&y<.822&&x<.183&&(x>.046||z<.016);
    const hem=y>.132&&y<.699&&x>.036&&x<.125&&z>.045;
    const trim=y>.123&&y<.192&&x<.243;
    const cuff=y>.555&&y<.651&&x>.14&&x<.25;
    fur=collar||hem||trim||cuff;
    factor=fur ? .47 : 1+8.2*face+7.2*hand+1.25*shoe;
    const tip=x>.210&&y<(x<.244 ? .437 : .403+1.2*Math.max(0,x-.284));
    const eyes=x<.037&&y>.852&&y<.905&&z>.034;
    if(tip||eyes) lock[i]=1;
  }
  for(let k=0;k<3;k++)attr[5*i+k]=factor*normal[3*i+k];
  attr[5*i+3]=uv[2*i];
  attr[5*i+4]=uv[2*i+1];
  if(y<.00025||y>.99995) lock[i]=1;
  else if(!fur&&!lock[i]) lock[i]=2;
}
const [out,error]=S.simplifyWithAttributes(idx,pos,3,attr,5,[.0023,.0023,.0023,.04,.04],
                                         lock,3*goal,.003,['RegularizeLight','Permissive']);
console.error(code,m,'→',out.length/3,'hata',error.toFixed(7));
const b=Buffer.from(out.buffer,out.byteOffset,out.byteLength);
let written=0;
while(written<b.length) written+=fs.writeSync(1,b,written,b.length-written);
