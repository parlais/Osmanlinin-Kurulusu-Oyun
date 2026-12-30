const el=id=>document.getElementById(id);
const catalog=JSON.parse(el('modelsData').textContent);
const batch={scenes:null,models:null},serial={scenes:0,models:0};
const choice=el('choice'),build=el('build'),bar=el('bar'),result=el('result');
const note=(s,bad=false)=>{el('state').textContent=s;el('state').classList.toggle('bad',bad)};
const mb=n=>(n/1e6).toLocaleString('tr-TR',{maximumFractionDigits:1})+' MB';
let scenes=[],active=false,downloadURL=null;
function revoke(){
 if(downloadURL)URL.revokeObjectURL(downloadURL);
 downloadURL=null;result.hidden=true;result.removeAttribute('href')
}
function showModels(items){
 const thumbs=el('thumbs');thumbs.replaceChildren();
 for(const key of items){
  const m=catalog[key],fig=document.createElement('figure'),img=document.createElement('img');
  img.alt='';img.src='data:image/webp;base64,'+m.image;
  const title=document.createElement('figcaption');title.textContent=m.name;
  fig.append(img,title);
  if(batch.scenes&&scenes[choice.selectedIndex]){
   const num=scenes[choice.selectedIndex].modeller[key];
   if(num>1){const count=document.createElement('span');count.textContent='× '+num;fig.append(count)}
  }
  thumbs.append(fig)
 }
}
function controls(){
 for(const key of ['models','scenes'])el(key).disabled=active;
 choice.disabled=active||!batch.scenes;
 build.disabled=active||!batch.scenes||!batch.models;
 bar.hidden=!active
}
function update(){
 revoke();controls();
 const row=scenes[choice.selectedIndex];
 if(!row||!batch.scenes){
  el('title').textContent='Model örnekleri';
  el('caption').textContent='Sahneyi seçtiğinde burada o sahnenin karakterleri ve nesneleri görünür.';
  showModels(['archer','horse','eleni','stall','barbaros','camel','lantern','hasan'].filter(x=>catalog[x]))
 }else{
  const group=Object.keys(row.modeller).sort((a,b)=>Number(catalog[b].person)-Number(catalog[a].person)||catalog[a].name.localeCompare(catalog[b].name,'tr'));
  const persons=group.filter(k=>catalog[k].person).length;
  el('title').textContent=row.title;
  el('caption').textContent=persons+' karakter · '+(group.length-persons)+' nesne · '+Object.values(row.modeller).reduce((n,m)=>n+m,0)+' Tripo yerleşimi';
  showModels(group)
 }
 if(!batch.scenes&&!batch.models)note('Dosyalar bu cihazda işlenir. İnternet bağlantısı ve Tripo kredisi gerekmez.');
 else if(!batch.scenes)note('Sahneler.zip dosyasını seç.');
 else if(!batch.models)note('Tripo-Modeller.zip dosyasını seç.');
 else note('İki arşiv hazır. Bu sahnede yalnızca kullanılan modellerin dokuları alınacak.')
}
async function select(kind){
 const file=el(kind).files[0],id=++serial[kind];
 const box=el(kind+'Box'),label=el(kind+'Note');
 el(kind+'File').textContent=file?.name||'Dosya seçilmedi';
 batch[kind]=null;box.classList.remove('done','error');
 if(kind==='scenes'){scenes=[];choice.replaceChildren(new Option('Önce sahne arşivini seç'))}
 update();
 if(!file){label.textContent='Dosya seçilmedi.';return}
 label.textContent='Arşiv okunuyor…';
 try{
  const folder=await zip(file);
  let caption,rows;
  if(kind==='scenes'){
   check(folder.entries.has('sahne-dizin.json'),'Sahneler.zip dosyasını seç.');
   const meta=JSON.parse(utf8.decode(await folder.get('sahne-dizin.json',2**21)));
   rows=meta.items;
   check(meta.duzenlenebilir && Array.isArray(rows)&&rows.length&&rows.length<=500,'Düzenlenebilir Sahneler.zip sürümünü seç.');
   for(const row of rows){
    check(/^sahne-[a-z0-9-]+\.glb$/.test(row.file)&&typeof row.title==='string'&&row.title.length<160);
    check(folder.entries.get(row.file)?.size===row.bytes&&row.bytes>0&&typeof row.sha256==='string');
    check(row.modeller&&Object.keys(row.modeller).length>0);
    for(const [key,n] of Object.entries(row.modeller))check(Object.hasOwn(catalog,key)&&Number.isSafeInteger(n)&&n>0)
   }
   caption=rows.length+' sahne'
  }else{
   check(folder.entries.has('Dizin.json'),'Tripo-Modeller.zip dosyasını seç.');
   for(const rec of Object.values(catalog))
    check(folder.entries.get(rec.file)?.size===rec.bytes,'Tripo-Modeller.zip arşivinin güncel sürümünü seç.');
   caption=Object.keys(catalog).length+' model'
  }
  if(serial[kind]!==id)return;
  batch[kind]=folder;
  if(rows){
   scenes=rows;choice.replaceChildren(...rows.map(row=>new Option(row.title,row.file)))
  }
  box.classList.add('done');label.textContent=caption+' · '+mb(file.size);update()
 }catch(e){
  if(serial[kind]!==id)return;
  box.classList.add('error');label.textContent=e.message||'Dosya okunamadı.';controls()
 }
}
async function assemble(){
 const row=scenes[choice.selectedIndex];
 if(!row||!batch.models||active)return;
 const keys=Object.keys(row.modeller);
 active=true;controls();revoke();sources.clear();bar.max=keys.length+2;bar.value=0;
 try{
  note('Sahne ve yerleşimler doğrulanıyor…');
  const input=await batch.scenes.get(row.file);
  check(await digest(input)===row.sha256,'Sahne özeti uyuşmuyor.');
  const scene=read(input),layout=scene.nodes.find(n=>n.extras?.placements)?.extras;
  check(layout?.editable&&layout.unitMeters===1&&scene.buffers.length===1&&!scene.buffers[0].uri);
  const counts=new Map();
  for(const p of layout.placements)if(p.variant==='tripo')counts.set(p.asset,(counts.get(p.asset)||0)+1);
  check(keys.length===counts.size&&keys.every(k=>row.modeller[k]===counts.get(k)),'Yerleşim listesi tutarsız.');
  const used=new Set(scene.materials.filter(m=>m.normalTexture).map(m=>m.name));
  bar.value=1;
  for(const [i,key] of keys.entries()){
   const rec=catalog[key];
   note((i+1)+' / '+keys.length+' · '+rec.name+' dokuları doğrulanıyor…');
   const file=await batch.models.get(rec.file,32*1024**2);
   check(await digest(file)===rec.sha,'Model özeti uyuşmuyor. '+rec.name);
   const source=read(file),mats=source.materials.filter(m=>m.normalTexture);
   check(mats.length===1&&used.delete(mats[0].name),'Doku ve sahne farklı sürümlere ait. '+rec.name);
   // Sadece bu modelin üç PBR kanalını al. Ahşap destek gibi ek
   // malzemeler başka bir yerleşimin dokusunun üzerine yazılmamalı.
   for(const [name,img] of tables({...source,materials:mats}))
    sources.set(name,{mime:img.mimeType,data:block(file,source.bufferViews[img.bufferView])});
   for(const k of ['renk','orm','normal'])check(sources.has(mats[0].name+'|'+k),'Eksik yüzey dokusu. '+rec.name);
   bar.value=i+2
  }
  check(used.size===0,'Sahnedeki bazı modeller bulunamadı.');
  note('Ayrıntılı dokular yerleşimlere ekleniyor…');
  await new Promise(resolve=>requestAnimationFrame(resolve));
  const output=preserveOriginalTextures(input);
  check(read(output).nodes.length===scene.nodes.length);
  const size=output.byteLength;
  downloadURL=URL.createObjectURL(new Blob([output],{type:'model/gltf-binary'}));
  result.download=row.file.slice(0,-4)+'-2K.glb';result.href=downloadURL;
  result.textContent='GLB indir · '+mb(size);result.hidden=false;
  note(row.title+' hazır. '+keys.length+' modele ait '+(keys.length*3)+' doku eklendi.')
 }catch(e){note(e.message||'Dosya hazırlanamadı.',true)}
 finally{sources.clear();active=false;controls()}
}
for(const kind of ['scenes','models'])el(kind).addEventListener('change',()=>select(kind));
choice.addEventListener('change',update);build.addEventListener('click',assemble);
window.addEventListener('pagehide',e=>{if(!e.persisted)revoke()});
update();
