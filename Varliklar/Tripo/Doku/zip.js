// Bu projedeki küçük dizinli, tek parçalı arşivleri oku.
// Dosyalar diske açılmaz. Her işlem sadece seçili sahnenin kayıtlarını kullanır.
const utf8=new TextDecoder('utf-8',{fatal:true});
function check(ok,reason='Arşiv okunamadı. Doğru ZIP dosyasını seçin.'){
 if(!ok)throw Error(reason)
}
function take(bytes){
 const v=new DataView(bytes);
 return {u16:i=>v.getUint16(i,true),u32:i=>v.getUint32(i,true),u64:i=>Number(v.getBigUint64(i,true))}
}
async function zip(file){
 const end=await file.slice(-22).arrayBuffer();
 check(end.byteLength===22);
 const head=take(end);
 check(head.u32(0)===0x06054b50&&head.u16(20)===0&&head.u32(4)===0);
 const at=head.u32(16),length=head.u32(12),count=head.u16(10);
 check(length<4*1024**2 && count<10000 && count===head.u16(8));
 // Python 2 GiB üzerinde, 32 bitlik ofsetler hâlâ geçerliyken de
 // fazladan ZIP64 son kaydı ve konumu yazar. İki dizini doğrula.
 if(at+length!==file.size-22){
  check(at+length===file.size-98);
  const trailer=take(await file.slice(-98,-22).arrayBuffer());
  check(trailer.u32(0)===0x06064b50&&trailer.u64(4)===44&&trailer.u32(16)===0&&trailer.u32(20)===0);
  check(trailer.u64(24)===count&&trailer.u64(32)===count&&trailer.u64(40)===length&&trailer.u64(48)===at);
  check(trailer.u32(56)===0x07064b50&&trailer.u32(60)===0&&trailer.u64(64)===at+length&&trailer.u32(72)===1)
 }
 const dir=await file.slice(at,at+length).arrayBuffer(),idx=take(dir),entries=new Map();
 let p=0;
 for(let i=0;i<count;i++){
  check(p+46<=length && idx.u32(p)===0x02014b50);
  const n=idx.u16(p+28),method=idx.u16(p+10),extra=p+46+n,limit=extra+idx.u16(p+30);
  let size=idx.u32(p+24),compressed=idx.u32(p+20),off=idx.u32(p+42);
  check(n>0&&n<=512&&limit<=length && (idx.u16(p+8)&1)===0);
  if([size,compressed,off].includes(0xffffffff)){
   // ZIP64 ek alanı yalnızca dizinde 0xffffffff olan değerleri içerir.
   let pos=extra;
   while(pos+4<=limit&&idx.u16(pos)!==1)pos+=4+idx.u16(pos+2);
   check(pos+4<=limit);
   const end=pos+4+idx.u16(pos+2);
   check(end<=limit);pos+=4;
   function wide(n){
    if(n!==0xffffffff)return n;
    check(pos+8<=end);const v=idx.u64(pos);pos+=8;return v
   }
   size=wide(size);compressed=wide(compressed);off=wide(off)
  }
  check(off+30+compressed<=at);
  const name=utf8.decode(new Uint8Array(dir,p+46,n));
  check(!entries.has(name)&&!name.includes('..')&&!name.startsWith('/')&&!name.includes('\\'));
  entries.set(name,{size,compressed,method,off});
  p+=46+n+idx.u16(p+30)+idx.u16(p+32)
 }
 check(p===length);
 async function get(key,cap=96*1024**2){
  const row=entries.get(key);
  check(row,'Arşivde eksik dosya var. '+key);
  const {off,method,compressed,size}=row;
  check((method===0||method===8)&&size>0&&size<=cap&&compressed<=cap);
  const h=take(await file.slice(off,off+30).arrayBuffer());
  check(h.u32(0)===0x04034b50&&h.u16(8)===method);
  const start=off+30+h.u16(26)+h.u16(28);
  check(start+compressed<=at);
  const chunk=file.slice(start,start+compressed);
  if(method===0){
   check(compressed===size);
   return chunk.arrayBuffer()
  }
  let codec;
  try{codec=new DecompressionStream('deflate-raw')}
  catch{throw Error('Sıkıştırılmış dosyaları açmak için güncel Chrome, Edge, Firefox veya Safari kullanın.')}
  const reader=chunk.stream().pipeThrough(codec).getReader(),out=new Uint8Array(size);
  let done=0;
  try{
   while(true){
    const r=await reader.read();
    if(r.done)break;
    check(done+r.value.length<=size);
    out.set(r.value,done);done+=r.value.length
   }
   check(done===size);
   return out.buffer
  }finally{await reader.cancel().catch(()=>{})}
 }
 return {entries,get}
}
async function digest(buffer){
 check(globalThis.crypto?.subtle,'Yerel dosyaları doğrulamak için bu HTML’yi bilgisayarınızda veya güvenli bağlantıda açın.');
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',buffer));
 return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')
}
