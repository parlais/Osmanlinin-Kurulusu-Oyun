#!/usr/bin/env node
// node atlas.mjs <oyun-deposu> <teslim-kökü> > atlas.json
// Standart çıktı yalnız UTF-8 JSON. Tarayıcıya, ek paketlere ve ağa ihtiyaç yok.
import {closeSync,fstatSync,openSync,readFileSync,readSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {isDeepStrictEqual} from 'node:util';

const ok=(v,m)=>{if(!v)throw Error(m)};
const read=p=>readFileSync(p,'utf8');
const validPoint=v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)&&Math.abs(v[0])<=90&&Math.abs(v[1])<=180;
const idOK=s=>typeof s==='string'&&/^[A-Za-z0-9_-]+$/.test(s);
const text=s=>typeof s==='string'&&s.trim().length>0;
const accuracy=['konum','yaklaşık','temsili'];

function registry(root){
  const src=read(join(root,'sehirler.mjs'));
  const imports=new Map(Array.from(src.matchAll(/import\s+(\w+)\s+from\s+['"]\.\/Sehirler\/([\w-]+)\.json['"]/g),m=>[m[1],m[2]]));
  const order=src.match(/export\s+const\s+cities\s*=\s*\{([^}]+)\}/)?.[1].split(',').map(x=>x.trim()).filter(Boolean);
  const defaults=src.match(/export\s+const\s+preferred\s*=\s*\{([^}]+)\}/)?.[1];
  ok(order&&defaults&&new Set(order).size===order.length&&order.length===imports.size,'Şehir listesi çözülemedi');
  const preferred=Object.fromEntries(defaults.split(',').filter(Boolean).map(item=>{
    const [id,y]=item.trim().split(/\s*:\s*/);
    return [id,Number(y)];
  }));
  return order.map(id=>{
    ok(idOK(id)&&imports.get(id)===id,'Şehir dosyası belirsiz '+id);
    const raw=JSON.parse(read(join(root,'Sehirler',id+'.json')));
    ok(raw.id===id&&raw.epochs.some(e=>e.year===preferred[id]),'Varsayılan dönem yok '+id);
    return {raw,preferred:preferred[id]};
  });
}

// Paketin yalnızca sonundaki atlas verisini tara. Gömülü JavaScript'i çalıştırma.
// esbuild, UTF-8 metni JS kaçışlarıyla, kısa sayıları .5 ve booleanları !0/!1 biçiminde yazar.
function literal(src,start){
  const scan=/"(?:[^"\\]|\\.)*"|[\w$]*[a-zA-Z_$][\w$]*:|-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|(?:null|true|false)|![01]|[\[\]{},:]|\s+/iy;
  scan.lastIndex=start;
  let depth=0,parts=[];
  do {
    const pos=scan.lastIndex;
    const raw=scan.exec(src)?.[0];
    ok(raw!==undefined,'Şehir verisinde tanınmayan değer, konum '+pos);
    let out=raw;
    if(raw==='{')depth++;
    else if(raw==='}')depth--;
    else if(raw[0]==='"')out=raw.replace(/\\(?:x([a-fA-F0-9]{2})|.)/g,(m,x)=>x?'\\u00'+x:m);
    else if(raw==='!0'||raw==='!1')out=raw==='!0'?'true':'false';
    else if(raw.length>1&&raw.endsWith(':'))out=JSON.stringify(raw.slice(0,-1))+':';
    else if(/^-?\./.test(raw))out=raw.replace('.','0.');
    parts.push(out);
  }while(depth);
  return JSON.parse(parts.join(''));
}

function checkBundle(path,registry){
  const fd=openSync(path,'r');
  let src;
  try {
    const length=fstatSync(fd).size;
    const tail=Buffer.alloc(Math.min(2900000,length));
    let off=0;
    while(off<tail.length){
      const n=readSync(fd,tail,off,tail.length-off,length-tail.length+off);
      ok(n>0,'Eksik şehir sayfası '+path);
      off+=n;
    }
    src=tail.toString('utf8');
  }finally{closeSync(fd)}
  const list=/\{id:"([a-z0-9_-]+)",name:"(?:[^"\\]|\\.)*",center:\[/g;
  const positions=new Map(Array.from(src.matchAll(list),m=>[m[1],m.index]));
  for(const {raw} of registry){
    const pos=positions.get(raw.id);
    ok(pos!=null,'Paket şehir kaydı eksik '+raw.id);
    const packaged=literal(src,pos);
    ok(isDeepStrictEqual(packaged,raw),'Teslim ve kaynak şehir verisi uyuşmuyor '+raw.id);
  }
  for(const token of ['.inset==="1"','.maket==="1"','.gaze==="1"','.spot'])
    ok(src.includes(token),'Paket bağlantı alanı bulunamadı '+token);
}

function show(c,epoch,inset,chart,decimalYear){
  const map=chart(c,epoch.year,inset);
  const {year,label,focus,scene}=map.epoch;
  const x=c.id+' '+year+(inset?' yakın plan':'');
  ok(map.inset===inset&&validPoint(map.city.center)&&year===epoch.year&&text(label),'Görünüm tutarsız '+x);
  // Harita ile maketin seçim listeleri chart().places üzerinden oluşur.
  const expected=c.places.filter(p=>(p.from==null||p.from<=year)&&(p.to==null||year<p.to)
                         &&(!inset||c.inset.places.includes(p.id))).map(p=>p.id);
  const ids=map.places.map(p=>p.id);
  ok(isDeepStrictEqual(expected,ids)&&ids.includes(focus)&&ids.length===new Set(ids).size,
     'Dönem durakları veya odak hatalı '+x);
  const params=new URLSearchParams({h:c.id,y:String(year)});
  if(inset)params.set('inset','1');
  params.set('maket','1');
  const url='Sehirler.html#'+params;
  const links=Object.fromEntries(ids.map(id=>[id,url+'&spot='+encodeURIComponent(id)+'&gaze=1']));
  return {year,date:decimalYear(year),label,focus,scene,inset,center:map.city.center,
          ...(inset?{note:map.city.note}:{}),url,links};
}

function cityData({raw:c,preferred},calendar){
  ok(text(c.name)&&validPoint(c.center)&&text(c.note),'Şehir bilgisi eksik '+c.id);
  const sources=Object.fromEntries(c.sources.map(({id,title,note,url})=>{
    ok(text(id)&&text(title)&&text(note)&&/^https?:\/\//i.test(url),'Kaynak eksik '+c.id+'/'+id);
    return [id,{title,note,url}];
  }));
  ok(Object.keys(sources).length===c.sources.length,'Yinelenen kaynak '+c.id);
  const places=Object.fromEntries(c.places.map(({id,name,point,accuracy:grade,note,sources:refs,model,from,to})=>{
    const key=c.id+'/'+id;
    ok(idOK(id)&&text(name)&&validPoint(point)&&accuracy.includes(grade)&&text(note),'Durak eksik '+key);
    ok(refs.length&&refs.every(ref=>Object.hasOwn(sources,ref)),'Dayanak eksik '+key);
    return [id,{id,name,point,accuracy:grade,note,sources:refs,model:model??null,from:from??null,to:to??null}];
  }));
  ok(Object.keys(places).length===c.places.length,'Yinelenen durak '+c.id);
  const views=c.epochs.flatMap(e=>(c.inset?[false,true]:[false]).map(isInset=>
    show(c,e,isInset,calendar.chart,calendar.decimalYear)));
  const reachable=new Set(views.flatMap(v=>Object.keys(v.links)));
  ok(Object.keys(places).every(id=>reachable.has(id)),'Erişilemeyen durak '+c.id);
  return {id:c.id,name:c.name,center:c.center,preferred,note:c.note,sources,places,views};
}

export async function extract(repo,delivery){
  const path=join(resolve(repo),'Varliklar','Tarih');
  const calendar=await import(pathToFileURL(join(path,'takvim.mjs')).href);
  const entries=registry(path);
  checkBundle(join(resolve(delivery),'Sehirler.html'),entries);
  const cities=entries.map(row=>cityData(row,calendar));
  const views=cities.flatMap(c=>c.views);
  const places=cities.flatMap(c=>Object.values(c.places));
  const links=views.flatMap(v=>Object.values(v.links));
  const stats={cities:cities.length,epochs:views.filter(v=>!v.inset).length,views:views.length,
    places:places.length,links:links.length,insets:views.filter(v=>v.inset).length,
    sources:cities.reduce((n,c)=>n+Object.keys(c.sources).length,0),
    modeled:places.filter(p=>p.model).length,
    accuracy:Object.fromEntries(accuracy.map(a=>[a,places.filter(p=>p.accuracy===a).length]))};
  ok(new Set(links).size===stats.links&&new Set(views.map(v=>v.url)).size===stats.views,'Yinelenen atlas bağlantısı');
  ok(stats.cities===71&&stats.epochs===188&&stats.views===190&&stats.places===760,'Atlas kapsamı değişti, doğrulayın');
  const [title,url,license]=read(join(path,'ATIF.txt')).split(/\r?\n/).slice(2,5);
  return {stats,cities,credit:{title,url,license}};
}

if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  try{
    const [repo,delivery]=process.argv.slice(2);
    ok(repo&&delivery,'node atlas.mjs <oyun-deposu> <teslim-kökü>');
    const result=await extract(repo,delivery);
    process.stdout.write(JSON.stringify(result)+'\n');
  }catch(err){console.error(err.message);process.exitCode=1}
}
