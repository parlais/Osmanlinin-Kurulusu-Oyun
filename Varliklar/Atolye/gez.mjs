import {Stage} from './sahne.mjs';
import {MotionLayer} from './canli.mjs';
import {kadro,indir} from '../Hareket/oynat.mjs';
import {hasStudioVariant} from '../Tripo/urunler.mjs';
import {suburbs} from './mahalle.mjs';
import {buildings,props,growing,sites,hasCadre} from './depo.mjs';
import {periods as phases,phaseCount} from '../Mekan/evreler.mjs';
import {monuments} from '../Mekan/tarih.mjs';
import {adapt} from '../Plan/anitsahneleri.mjs';
import {icon} from './simgeler.mjs';
import {cities as historicalCities,preferred} from '../Tarih/sehirler.mjs';
import {validAt,historyFor,decimalYear} from '../Tarih/takvim.mjs';
import {campaigns,returnStop,missionRoute} from '../Tarih/Seferler/menzil.mjs';
import {drawLabels,labelsFor,mapPanel} from '../Tarih/etiket.mjs';
import {tours} from '../Tarih/Gezi/turlar.mjs';
import inventory from '../Plan/plan.json';
import layout from '../Plan/yerlesim.json';

const $=id=>document.getElementById(id),today=document.body;
for(const el of document.querySelectorAll('[data-icon]'))el.outerHTML=icon(el.dataset.icon);
const num=(n,d=0)=>n.toLocaleString('tr-TR',{maximumFractionDigits:d});
const pad=n=>String(n).padStart(2,'0');
const attr=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const searchKey=s=>s.toLocaleLowerCase('tr-TR').replaceAll('ı','i').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const cat={mekan:'Mekânlar',donem:'Tarihî yapılar',esya:'Nesneler',kadro:'Kadro',hanedan:'Hükümdar çizimleri',land:'Şehir resimleri'};
const single={mekan:'Mekân',donem:'Tarihî yapı',esya:'Nesne',kadro:'Kadro',hanedan:'Hanedan',land:'Yerleşim'};
const timeNames={dawn:'Şafak',day:'Gündüz',sunset:'Akşam',night:'Gece'};
const filters={s:'Tüm dönemler',a:'Bütün modeller',r:'Bütün çizimler',h:'Tüm haritalar'};
const bios={winter:'Karlı dağlar',desert:'Çöl',forest:'Orman',marsh:'Sulak ova',coast:'Kıyı',mediterranean:'Akdeniz',steppe:'Bozkır'};
const original=p=>p?.replace(/^Varliklar\//,'');
const source=new Map(Array.from(document.querySelectorAll('script[data-bag]'),e=>[e.dataset.bag,e]));
const offline=typeof __TEK_DOSYA__!=='undefined'&&__TEK_DOSYA__;
const blobs=new Map();
// Dosya olarak açıldığında tarayıcı GLB fetch isteğini kısıtlayabilir.
// Yerel paket yalnızca derlemeye alınmış sabit kimlikleri taşır.
function studioUrl(id,path){
 return new Promise((resolve,reject)=>{
  const s=document.createElement('script');
  s.onload=()=>{
   s.remove();
   try{resolve(unpack(path,s.model64))}catch(e){reject(e)}
  };
  s.onerror=()=>{s.remove();reject(Error('Tripo/Paket/'+id+'.js eksik. Varliklar klasörünü birlikte taşı.'))};
  s.src='Tripo/Paket/'+id+'.js';document.head.append(s)
 })
}
function locationFor(path){
 if(blobs.has(path))return blobs.get(path);
 const el=source.get(path);
 if(!el&&path.endsWith('.glb')){
  const id=path.split('/').at(-1).slice(0,-4);
  if(hasStudioVariant(id))return studioUrl(id,path)
 }
 if(!el)return new URL(path,document.baseURI).href;
 return unpack(path,el.textContent.trim())
}
function unpack(path,data){
 const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),c=>c.charCodeAt(0));
 const url=URL.createObjectURL(new Blob([bytes],{type:path.endsWith('.glb')?'model/gltf-binary':'image/webp'}));
 blobs.set(path,url);return url
}
const plan=inventory.missions,records=[...inventory.assets,...monuments];
const periods=Object.fromEntries(inventory.periods.map(p=>[p.id,p]));
const items=Object.fromEntries(records.map(a=>[a.id,a]));
const sceneItems=plan.map((m,i)=>({
 ...m,portrait:null,number:m.id,id:m.scene,info:layout.scenes[m.scene],type:'city',category:'land',slot:i%6+1,
 art:'Manzara/Referanslar/S'+pad(Math.floor(i/6)+1)+'.png'
}));
const cities=Object.fromEntries(sceneItems.map(s=>[s.id,s]));
const hasModel=r=>r&&(buildings.has(r.id)||sites.has(r.id)||props.has(r.id)||r.category==='kadro'&&hasCadre);
const available=records.filter(hasModel);
const photos=[...records.filter(a=>a.references?.length),...sceneItems.filter(z=>source.has(z.art))];
const photoMap=new Map(photos.map(r=>[r.category==='land'?'yer-'+r.id:r.id,r]));
const dimensions=Object.fromEntries(records.filter(r=>r.dimensions).map(r=>[r.id,r.dimensions]));
// Oyunun özgün görev konumlarını koruyup yalnız bu görünümde dönem
// modellerini kullan. Model dizini de ekranda görünen yerleri izler.
for(const r of records)r.scenes=[];
for(const r of sceneItems){
 r.info=adapt(r.id,r.info,dimensions);
 for(const id of new Set([...r.info.placements.map(p=>p.asset),...(suburbs[r.id]||[])])){
  if(items[id])items[id].scenes.push(r.id)
 }
}
const defaults={sogut:'sogut',bursa:'bursa',izmit:'izmit',iznik:'iznik-teslim',istanbul:'istanbul-1453',edirne:'edirne-1451',pelekanon:'pelekanon',dimbos:'dimbos'};
const atlasItems=Object.values(historicalCities).map(c=>({...c,category:'atlas',link:defaults[c.id]||c.epochs[0].scene}));
const itinerary=campaigns(historicalCities,inventory);
atlasItems.unshift({...itinerary,category:'atlas',link:'sogut'});
const range={s:sceneItems,a:available,r:photos,h:atlasItems};
const index={s:cities,a:items,r:Object.fromEntries(photoMap),h:Object.fromEntries(atlasItems.map(c=>[c.id,c]))};
const mkId=(r,tab)=>tab==='r'&&r.category==='land'?'yer-'+r.id:r.id;
const quick=['sogut','dimbos','bursa','pelekanon','iznik','izmit','edirne','halic','istanbul-1453','kahire','suleymaniye'];
const singleStudio=id=>id==='horse'||hasStudioVariant(id);
const isolated=r=>r.category!=='land'&&(singleStudio(r.id)||r.id==='tent'||(['esya','kadro'].includes(r.category)&&r.references?.length>1));
const photo=r=>r.category==='land'?r.art:original(isolated(r)?r.references.at(-1):r.references[0]);
const visibleTitle=r=>r.category==='land'?r.area:r.name;
const describe=(r,tab)=>{
 if(r.category==='atlas')return r.regional?'120 bölüm · 11 dönem':'Tarihî harita · '+r.epochs.length+' dönem';
 if(r.category==='land')return r.number+' · '+periods[r.period].name;
 if(r.portrait)return 'Çizim · '+r.portrait.context;
 if(singleStudio(r.id))return 'Codex · Tripo';
 return single[r.category]+' · '+(r.character?.role||r.building?.type||r.group)
};
function thumb(row,wide=false){
 if(!row)return '';
 if(row.category==='atlas')return thumb(cities[row.link],wide);
 let src=photo(row),n=(row.slot||1)-1;
 if(isolated(row))return '<span aria-hidden="true" class="thumb" style="background-size:contain;background-position:center" data-thumb="'+attr(src)+'"></span>';
 if(row.category==='land'&&!source.has(src)){
  const p=row.info.placements.find(p=>p.id===row.focusId);
  return thumb(items[p?.asset]||items.market)
 }
 const [nx,ny]=row.category==='land'?[2,3]:row.category==='kadro'?[6,1]:row.portrait?[['fatih','kanuni'].includes(row.portrait.ruler)?4:3,2]:src?.endsWith('E05.png')?[4,2]:[3,2];
 const dx=row.category==='land'?wide?1.06:1.419:1.038;
 const dy=row.category==='kadro'?2.264:1.033;
 const w=nx*dx,h=ny*dy;
 const px=((n%nx+.5)*dx-.5)/(w-1)*100;
 const py=row.category==='kadro'?5:((Math.floor(n/nx)+.5)*dy-.5)/(h-1)*100;
 return '<span aria-hidden="true" class="thumb '+(row.category==='land'?'land':'')+'" style="background-size:'+w*100+'% '+h*100+'%;background-position:'+px+'% '+py+'%;" data-thumb="'+attr(src||'')+'"></span>'
}
const observe=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){
  const t=e.target,p=t.dataset.thumb;
  if(source.has(p))t.style.backgroundImage='url("'+locationFor(p)+'")';
  observe.unobserve(t)
 }
},{rootMargin:'90px'});
function observeThumbs(el){
 for(const node of el.querySelectorAll('[data-thumb]'))observe.observe(node)
}
function html(el,content){
 for(const node of el.querySelectorAll('[data-thumb]'))observe.unobserve(node);
 el.innerHTML=content;observeThumbs(el)
}
const byHash=(tab,id,extra={})=>new URLSearchParams({[tab]:id,...extra}).toString();
let tab='s',active='bursa',stage=null,tone=null,level=1,variant=false,serial=0,selected=null;
let visited={s:'bursa',a:'horse',r:'horse',h:'bursa'},state={},modeFilter={s:'',a:'',r:'',h:''},messageTimer;
let year,epoch,modelsOn=true,namesOn=true,maket=false,dwellings=false;
const remembered=new Map();
const current=()=>index[tab][active];
const local=window.parent!==window;
if(offline){
 // Tek HTML kopyası plan ve oyun dosyalarından bağımsız açılır.
 for(const link of document.querySelectorAll('a[href="Plan/Yerlesim.html"]'))link.remove();
 const find=document.createElement('button');
 find.id='searchList';find.type='button';find.className='link gold';
 find.setAttribute('aria-label','Dizinde ara');
 find.innerHTML=icon('grid')+'<span>Dizinde ara</span>';
 find.onclick=()=>{openList();$('find').focus()};
 $('game').replaceWith(find)
}else if(local){
 window.parent.postMessage('beylik-sehirler-hazir','*');
 $('game').setAttribute('href','#');
 $('game').innerHTML=icon('close')+'<span>Oyuna dön</span>';
 $('game').setAttribute('aria-label','Oyuna dön');
 $('game').addEventListener('click',e=>{e.preventDefault();window.parent.postMessage('beylik-sehirler-kapat','*')})
}
const status=text=>{$('activity').hidden=!text;$('message').textContent=text||''};
function toast(message){
 clearTimeout(messageTimer);$('note').textContent=message;$('note').hidden=false;
 messageTimer=setTimeout(()=>$('note').hidden=true,3200)
}
function success(st){
 if(tab==='r'||st.key!==active||$('error').hidden===false||!$('activity').hidden)return;
 if(tab==='h'&&st.atlas)drawLabels(st,selected?.id);
 if(st.selection&&!$('focusTag').hidden){
  const v=st.labelPoint(st.selection);
  $('focusTag').style.left=(v.x+1)*50+'%';$('focusTag').style.top=(1-v.y)*50+'%'
 }
 today.dataset.ready='yes'
}
function navigate(t,id,extra={}){
 if(!Object.hasOwn(index,t)||!Object.hasOwn(index[t],id))return;
 const next=byHash(t,id,extra);
 if(location.hash==='#'+next)open();
 else location.hash=next
}
function list(){
 const collection=range[tab],term=searchKey($('find').value.trim()),cat=$('filter').value;
 modeFilter[tab]=cat;
 const filtered=collection.filter(r=>{
  const period=r.type==='city'?periods[r.period]:null;
  if(cat&&(tab==='s'?r.period:r.category)!==cat)return false;
  if(!term)return true;
  if(r.category==='atlas')return searchKey([r.name,...r.epochs.map(k=>k.year+' '+k.label),...r.places.map(p=>p.name)].join(' ')).includes(term);
  const words=r.category==='land'?[r.area,r.name,r.number,r.id,period?.name,r.info.description,...r.tasks.map(t=>t.name)]:[r.name,r.character?.role,r.id,r.group,r.portrait?.context,r.id==='ali'||r.id==='horse'?'Tripo':'',r.building?.type,...(r.scenes||[]).map(s=>cities[s]?.area)];
  return searchKey(words.filter(Boolean).join(' ')).includes(term)
 });
 const findings=tab==='h'&&term?collection.flatMap(r=>r.places.filter(p=>searchKey(p.name).includes(term)).map(p=>[r,p])):[];
 $('count').textContent=filtered.length+' / '+collection.length;
 html($('entries'),filtered.map(r=>{
  const key=mkId(r,tab);
  return '<button class="block" data-go="'+key+'" aria-current="'+(key===active)+'">'+thumb(r)+'<span><small>'+attr(describe(r,tab))+'</small><b>'+attr(r.name)+'</b></span></button>'
 }).join('')+findings.map(([r,p])=>{
  const e=r.epochs.find(e=>validAt(p,e.year));
  if(!e)return '';
  return '<button class="block" data-atlas="'+r.id+'" data-spot="'+p.id+'" data-year="'+e.year+'">'+thumb(items[p.model]||r)+'<span><small>'+attr(r.regional?e.label:r.name+' · '+decimalYear(e.year))+'</small><b>'+attr(p.name)+'</b></span></button>'
 }).join('')||'<p>Bu aramaya uyan bir kayıt bulunamadı.</p>');
}
function opt(k,v,checked=false){return '<option value="'+attr(k)+'" '+(checked?'selected':'')+'>'+attr(v)+'</option>'}
function openList(){
 $('shelfName').textContent=tab==='s'?'Yerleşimler':tab==='a'?'Model koleksiyonu':tab==='h'?'Tarihî haritalar':'Çizim defteri';
 $('find').value='';$('find').placeholder=tab==='s'?'Şehir, dönem veya görev ara':tab==='h'?'Yer adı, yapı veya yıl ara':'Varlık veya şehir ara';
 $('filter').hidden=tab==='h';
 const choices=tab==='s'?inventory.periods.map(p=>[p.id,p.name]):Object.entries(cat).filter(([key])=>range[tab].some(r=>r.category===key));
 $('filter').innerHTML=opt('',filters[tab])+choices.map(([k,v])=>opt(k,v,modeFilter[tab]===k)).join('');
 list();$('drawer').showModal();
 if(innerWidth<660)$('closeList').focus();else $('find').focus();
 $('entries').querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest'})
}
function rail(){
 const r=current(),keys=range[tab],at=keys.indexOf(r);
 let subset;
 if(tab==='s'){
  const group=keys.filter(k=>k.period===r.period);
  subset=quick.includes(active)?quick.map(k=>cities[k]).filter(Boolean):group;
 }else{
  const group=keys.filter(k=>r.category===k.category);
  subset=group;
 }
 $('total').textContent=keys.length+' '+({s:'durak',a:'model',r:'çizim',h:'harita'}[tab]);
 const before=$('quick').scrollLeft;
 html($('quick'),subset.map(z=>{
  const k=mkId(z,tab);
  const desc=z.category==='atlas'?z.epochs.length+' dönem':z.category==='land'?z.number:single[z.category];
  return '<button class="stop" data-go="'+k+'" aria-current="'+(k===active)+'">'+thumb(z)+'<span><small>'+attr(desc)+'</small><b>'+attr(visibleTitle(z))+'</b></span></button>'
 }).join(''));
 $('quick').scrollLeft=before;
 $('quick').querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
 for(const [id,i] of [['previous',-1],['next',1]]){
  const q=keys[(at+keys.length+i)%keys.length];$(id).title=q.name;
  $(id).onclick=()=>navigate(tab,mkId(q,tab))
 }
}
function closeDialog(el){if(el.open)el.close()}
function setDetail(visible){
 $('walkPlace').setAttribute('aria-expanded',String(visible));
 today.classList.toggle('details',visible);
 $('detail').hidden=!visible;$('openInfo').setAttribute('aria-expanded',String(visible));
 $('screen').toggleAttribute('data-panel',visible);
 if(stage){stage.fit();stage.queue()}
}
const action=(label,key,id,ico='arrow',primary=false,tier=1)=>'<button class="action'+(primary?' prime':'')+'" data-'+key+'="'+attr(id)+'"'+(tier>1?' data-tier="'+attr(tier)+'"':'')+'>'+icon(ico)+attr(label)+'</button>';
const data=values=>'<div class="data">'+values.map(([k,v])=>'<span><b>'+attr(k)+'</b>'+attr(v)+'</span>').join('')+'</div>';
const steps=items=>items.map(([key,id,label,number])=>'<button class="step" data-'+key+'="'+attr(id)+'"><span class="num">'+attr(number)+'</span><span>'+attr(label)+'</span>'+icon('right')+'</button>').join('');
function intro(r){
 const title=visibleTitle(r),img=thumb(r,true);
 const id=mkId(r,'r');
 return (index.r[id]?'<button class="artlink" aria-label="Çizimi aç" data-ref="'+id+'">'+img+icon('expand')+'</button>':'')+'<span class="cap">'+attr(describe(r,tab))+'</span><h2>'+attr(title)+'</h2>'
}
function levelSwitch(r){
 const stages=phases[r.id];
 if(stages)return '<h3>'+attr(stages.title)+'</h3><div class="seg">'+stages.names.map((name,i)=>'<button data-level="'+(i+1)+'" aria-pressed="'+(level===i+1)+'">'+attr(name)+'</button>').join('')+'</div><p>'+attr(stages.note)+'</p>';
 if(r.id==='ali'||hasStudioVariant(r.id))return '<div class="seg"><button data-variant="local" aria-pressed="'+!variant+'">'+(r.id==='ali'?'Kadro':'Hafif')+'</button><button data-variant="tripo" aria-pressed="'+variant+'">Tripo</button></div>';
 if(!growing.includes(r.id))return '';
 return '<h3>Yapı gelişimi</h3><div class="seg">'+[1,2,3].map(i=>'<button data-level="'+i+'" aria-pressed="'+(level===i)+'">'+i+'. aşama</button>').join('')+'</div>'
}
function modelInfo(r){
 const m=stage?.metrics;
 const info=r.building?.effect||r.character?.effect||'';
 let out=intro(r)+(info?'<p>'+attr(info)+'</p>':'')+levelSwitch(r);
 if(m)out+=data([[num(m.triangles),'üçgen'],[num(m.height,2)+' m','yükseklik'],[num(m.width,2)+' m','genişlik']]);
 const originalModel=variant&&hasStudioVariant(r.id)&&!offline;
 out+=action(originalModel?'2K modeli indir':'Modeli indir','file',r.id,'download',true);
 if(variant&&kadro[r.id]?.clips.length){
  const profile=kadro[r.id],size=profile.colorSize;
  out+=action('Hareketli GLB indir','motionfile',r.id,'download');
  out+='<p>'+profile.joints+' eklemli iskelet ve '+profile.clips.length+' hareket tek dosyada. Hareketleri alt çubuktan inceleyebilirsin.</p>';
  if(size)out+='<p>Hareketli modelde renk dokusu '+size+' × '+size+' piksel. Yüz simgesiyle göz hizasına yaklaşabilirsin.</p>'
 }
 const matches=[];
 for(const c of atlasItems)if(!c.regional)for(const p of c.places)if(p.model===r.id){
  const e=c.epochs.find(e=>e.year===remembered.get(c.id)&&validAt(p,e.year))||c.epochs.find(e=>validAt(p,e.year));
  if(e)matches.push('<button class="action" data-atlas="'+c.id+'" data-year="'+e.year+'" data-spot="'+p.id+'">'+icon('plan')+attr(p.name)+' · '+decimalYear(e.year)+'</button>')
 }
 if(matches.length)out+='<h3>Tarihî haritada gör</h3>'+matches.join('');
 if(r.id==='horse'||variant&&hasStudioVariant(r.id))out+='<p>Özgün çizimden Tripo Studio ile üretildi. Sahne için metreye ölçeklendi.</p>';
 if(variant&&hasStudioVariant(r.id))out+='<p>'+(kadro[r.id]?'Sabit önizleme 512 piksel doku kullanır.':offline?'Tek dosyalı sürümde model ve sahne 512 piksel doku kullanır.':'Önizleme ve sahnede 512 piksel, tekil GLB indirmesinde özgün 2K doku kullanılır.')+'</p>';
 if(r.id==='ali'&&variant)out+='<p>Studio arşivindeki önceki model. Sahne için metreye ölçeklendi.</p>';
 if(r.scenes?.length){
  out+='<h3>Yer aldığı sahneler</h3><select aria-label="Modelin yer aldığı sahne" id="where">'+r.scenes.map(k=>opt(k,cities[k].number+' · '+cities[k].area,k===visited.s)).join('')+'</select>'+action('Sahnede bul','locate',r.id,'target')
 }
 return out
}
function sceneInfo(r){
 const s=r.info,n=stage?.world?.placements?.length||0;
 const visibleIds=stage?.world?.labels;
 let body=intro(r)+'<p>'+attr(s.description)+'</p>';
 const h=historyFor(historicalCities,r.id);
 if(h)body+='<button class="action" data-atlas="'+h.city.id+'" data-year="'+h.epoch.year+'">'+icon('plan')+attr(h.city.name)+' haritası · '+decimalYear(h.epoch.year)+'</button>';
 if(r.id==='irakeyn')body+='<button class="action" data-atlas="konya" data-year="1534">'+icon('plan')+'Konya menzili · 1534</button>';
 const stops=itinerary.links[r.id]||[];
 for(const s of stops)body+='<button class="action" data-atlas="seferler" data-year="'+s.year+'" data-spot="'+s.spot+'">'+icon('plan')+'Sefer haritası · '+attr(s.name)+'</button>';
 if(n)body+=data([[num(n),'konum'],[bios[s.biome],timeNames[tone]]]);
 body+=action('Odağa yaklaş','focus',r.focusId,'target',true)+'<h3>Görev noktaları</h3>';
 body+=steps(r.tasks.map((t,i)=>['focus',t.placementId,t.name,i+1]));
 if(visibleIds?.size){
  const landmarks=Array.from(visibleIds.values()).filter(p=>items[p.asset]?.landmark||sites.has(p.asset));
  if(landmarks.length)body+='<h3>Tarihî yapılar</h3>'+steps(landmarks.map(p=>['focus',p.id,items[p.asset].name,'✦']));
  const options=Array.from(visibleIds.values()).sort((a,b)=>items[a.asset].name.localeCompare(items[b.asset].name,'tr'));
  body+='<h3>Yerleşimde ara</h3><select id="which" aria-label="Nesneye git">'+opt('','Bir yapı veya nesne seç')+options.map(p=>opt(p.id,items[p.asset].name+' · '+p.group)).join('')+'</select>'
 }
 return body+'<p>Görevler tasarım planını izler. Tarihî yerler oyun ölçeğinde yorumlandı.</p>'
}
function referenceInfo(r){
 const ruler=r.portrait;
 const file=photo(r);
 let body='<span class="cap">'+attr(describe(r,'r'))+'</span><h2>'+attr(r.name)+'</h2>';
 if(ruler){
  body+='<p>'+attr(ruler.context)+' · '+(ruler.age?ruler.age+' yaş':'Temsilî dönem')+'</p><p>Bu çizim değerlendirme için hazırlandı. Yeni 3B model henüz onaylanmadı.</p>';
  body+=steps(records.filter(s=>s.portrait?.ruler===ruler.ruler&&s.references.length).map(a=>['ref',a.id,a.portrait.label+' · '+a.portrait.context,a.slot]));
 }else if(r.category==='land')body+='<p>'+attr(r.info.description)+'</p>'+action('3B yerleşime geç','scene',r.id,'city',true);
 else if(hasModel(r))body+=action('3B modeli aç','model',r.id,'cube',true);
 body+=action('Paftayı indir','artfile',file,'download');
 return body
}
function fillPanel(){
 const r=current();
 if(tab==='h'){
  const map=stage?.atlas;
  if(!map)return;
  $('detailLabel').textContent=selected?'Yer bilgisi':'Harita defteri';
  const scene=cities[epoch.scene]?epoch.scene:r.link;
  const related=returnStop(itinerary,map.city.id,map.year,scene,selected);
  html($('contents'),mapPanel({map,spot:selected,action,items,scene,attr,related}));
  $('contents').scrollTop=0;return
 }
 $('detailLabel').textContent=tab==='s'?'Sahne defteri':tab==='a'?'Model bilgisi':'Çizim bilgisi';
 html($('contents'),tab==='s'?sceneInfo(r):tab==='a'?modelInfo(r):referenceInfo(r));
 $('contents').scrollTop=0
}
const button=(command,name,kind='tool')=>'<button data-'+kind+'="'+command+'" aria-label="'+attr(name)+'" title="'+attr(name)+'">'+icon(command)+'</button>';
$('tools').innerHTML=button('plus','Yaklaş')+button('minus','Uzaklaş')+
 '<button id="motionFace" hidden aria-label="Yüze yaklaş" title="Yüze yaklaş"><svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4M6.5 11a5.5 5.5 0 0 1 11 0c0 4-2.4 7.5-5.5 7.5S6.5 15 6.5 11ZM10 11v.5m4-.5v.5m-3.5 3q1.5 1 3 0"/></svg></button>'+
 '<hr>'+button('rotate','Döndür')+button('top','Kuşbakışı')+button('home','İlk açı');
$('times').innerHTML=Object.entries(timeNames).map(([k,n])=>button(k,n,'time')).join('');
function setClock(){
 for(const btn of $('times').children)btn.setAttribute('aria-pressed',String(tone===btn.dataset.time))
}
function motionControls(info){
 const bar=$('motion'),toggle=$('motionToggle'),select=$('motionClip');
 const faceButton=$('motionFace');
 if(!info){
  faceButton.hidden=true;
  bar.hidden=true;delete bar.dataset.actor;delete bar.dataset.state;
  select.replaceChildren();return
 }
 const {id,clip,state,face,waiting}=info;
 const key=[id,clip,state,face,waiting].join('|');
 if(!bar.hidden&&bar.dataset.view===key)return;
 bar.dataset.view=key;
 faceButton.hidden=face===null||state==='error';
 faceButton.setAttribute('aria-pressed',String(!!face));
 faceButton.setAttribute('aria-busy',String(!!face&&waiting));
 faceButton.title=face?'Tam boya dön':'Yüze yaklaş';
 faceButton.setAttribute('aria-label',faceButton.title);
 if(bar.hidden||bar.dataset.actor!==(id||'')){
  const transfer=id?document.activeElement===$('motionNear'):document.activeElement===select;
  bar.dataset.actor=id||'';
  select.hidden=!id;$('motionNear').hidden=!!id;
  select.innerHTML=id?kadro[id].clips.map(c=>opt(c.id,c.name,c.id===clip)).join(''):'';
  if(transfer)(id?select:$('motionNear')).focus({preventScroll:true})
 }
 if(id){
  select.value=clip;
  const item=kadro[id].clips.find(c=>c.id===clip);
  select.title=item.name+' · '+num(item.duration,1)+' sn'
 }
 const label=state==='error'?'Hareketi yeniden yükle':state==='far'?'Yaklaş ve oynat':state==='paused'?'Hareketleri oynat':'Hareketleri duraklat';
 const status={error:'Hareket yüklenemedi',paused:'Hareketler duraklatıldı',far:'Hareketler yakından görünür',loading:'Hareket yükleniyor',playing:'Hareketler oynatılıyor'};
 toggle.title=state==='loading'||state==='far'?status[state]+' · '+label:label;
 toggle.setAttribute('aria-label',label);
 bar.dataset.state=state;bar.hidden=false;
 bar.setAttribute('aria-busy',String(waiting||state==='loading'));
 $('motionStatus').textContent=waiting&&face?'Yüz görünümü yükleniyor':status[state]
}
$('motionFace').onclick=()=>stage?.motion.inspectFace();
$('motionToggle').onclick=()=>stage?.motion.toggle();
$('motionNear').onclick=()=>stage?.motion.focusNear();
$('motionClip').onchange=e=>stage?.motion.choose(e.target.value);
async function saveMotion(button,id){
 if(tab!=='a'||id!==active||!variant||!kadro[id])return;
 if(!offline){
  const a=document.createElement('a');
  a.download=id+'-hareket.glb';a.href='Hareket/GLB/'+id+'.glb';
  document.body.append(a);a.click();a.remove();return
 }
 const req=serial;
 button.disabled=true;
 try{await indir(id)}
 catch{if(req===serial)toast('Hareketli model indirilemedi.')}
 finally{button.disabled=false}
}
function hideSelection(){
 if(selected?.detail)delete selected.detail;
 if(selected?.wide)delete selected.wide;
 $('focusTag').hidden=$('peek').hidden=true;selected=null;
 if(stage?.selection)stage.focus(null)
}
function pick(entry,zoom=false){
 hideSelection();
 if(tab==='h'){
  if(!entry){fillPanel();updateSpot(null);return}
  if(!stage?.atlas||stage.key!==active)return;
  selectSpot(entry,zoom);return
 }
 if(!entry||tab!=='s'||stage?.key!==active)return;
 const record=items[entry.asset];
 if(!record)return;
 selected=entry;
 if(zoom||innerWidth<=830)setDetail(false);
 $('peek').hidden=$('focusTag').hidden=false;
 $('focusTag').textContent=record.name;
 $('peek').innerHTML='<strong>'+attr(record.name)+'</strong><button class="gold" data-focus="'+attr(entry.id)+'">'+icon('target')+'Yaklaş</button><button data-model="'+attr(record.id)+'" data-tier="'+(entry.level||1)+'">'+icon('cube')+'Modeli aç</button><button data-dismiss="1" class="close" title="Kapat" aria-label="Seçimi kapat">'+icon('close')+'</button>';
 stage.focus(entry,zoom)
}
function focus(id){
 const entry=stage?.world?.labels.get(id);
 if(entry)pick(entry,true);
 else toast('Bu görev noktası için yerleşim planına bakabilirsin.')
}
function setClean(yes){
 today.classList.toggle('clean',yes);$('show').hidden=!yes;
 $('screen').toggleAttribute('data-clean',yes);
 if(stage?.marker)stage.marker.visible=!yes&&!!stage.selection&&!stage.selection.plot?.anchored;
 if(stage){stage.fit();stage.queue()}
}
function artDownload(){
 const path=photo(current());
 const a=document.createElement('a');
 const plate=$('plate');
 if(today.dataset.ready!=='yes'||!plate.complete||!plate.naturalWidth)return;
 const png=path.split('/').at(-1);
 a.download=plate.src.startsWith('blob:')?png.replace(/\.png$/,'.webp'):png;
 a.href=plate.src;
 document.body.appendChild(a);a.click();a.remove()
}
let saving=false;
async function save(){
 if(tab==='r')return artDownload();
 if(!stage?.root||saving||today.dataset.ready!=='yes')return;
 if(!offline&&tab==='a'&&variant&&hasStudioVariant(active)){
  const a=document.createElement('a');
  a.download=active+'-tripo.glb';
  a.href='GLB/Cesit/'+a.download;
  document.body.appendChild(a);a.click();a.remove();
  return
 }
 const req=serial;
 saving=true;$('save').disabled=true;stage.motion.hold(true);
 try{
  const n=await stage.save();
  if(req===serial)toast('GLB hazır · '+num(n/1048576,2)+' MB')
 }catch(error){
  console.error(error);toast('Dışa aktarma tamamlanamadı. '+error.message)
 }finally{
  saving=false;$('save').disabled=false;
  if(req===serial){status('');stage.motion.hold(false)}
 }
}
function failure(err){
 today.dataset.ready='error';status('');$('error').hidden=false;
 const r=current(),k=mkId(r,'r');
 $('error').innerHTML='<h2>Görünüm yüklenemedi</h2><p>'+attr(err.message||'Dosya okunamadı.')+'</p>'+
  (tab!=='r'&&Object.hasOwn(index.r,k)?action('Çizimi gör','ref',k,'art',true):'')+
  (offline?'':'<a class="action" href="Plan/Yerlesim.html" target="_blank" rel="noopener">'+icon('plan')+'2B yerleşim planını aç</a>')+action('Yeniden dene','go',active,'rotate')
}
function plateInfo(r){
 if(r.portrait)return r.portrait.label+' · '+r.slot+'. sütun · Önden ve profilden';
 if(singleStudio(r.id))return r.name+' · Tripo için tekil referans';
 if(isolated(r))return r.name+' · Tekil referans';
 return visibleTitle(r)+' · '+r.slot+'. bölüm · '+(r.category==='land'?'Soldan sağa, yukarıdan aşağıya':'Paftayı büyütmek için dokun')
}
// Aynı kaynaktan yalnızca seçilen iki gözü göster. Paftaya dönünce özgün
// sütunlar bir arada kalır. İndirme daima bütün paftayı verir.
function showPortrait(r,all=false){
 const panel=$('eras'),pair=$('pair'),plate=$('plate');
 panel.hidden=!r.portrait;pair.hidden=!r.portrait||all;plate.hidden=!pair.hidden;
 if(!r.portrait){panel.replaceChildren();return}
 const studies=records.filter(a=>a.portrait?.ruler===r.portrait.ruler);
 const n=studies.length;
 for(const [i,d] of [...pair.children].entries()){
  d.style.backgroundImage='url("'+plate.src+'")';
  d.style.backgroundSize=(n*100)+'% 200%';
  d.style.backgroundPosition=((r.slot-1)*100/(n-1))+'% '+(100*i)+'%';
  d.setAttribute('aria-label',r.name+(i?' · sol profil':' · önden'))
 }
 panel.innerHTML=studies.map(p=>'<button data-ref="'+attr(p.id)+'" aria-pressed="'+(!all&&p.id===r.id)+'">'+attr(p.portrait.label)+'</button>').join('')+
  '<button id="compare" aria-pressed="'+all+'">'+(all?'Döneme dön':'Tüm yaşlar')+'</button>';
 $('compare').onclick=()=>{
  $('print').classList.remove('enlarged');showPortrait(r,!all);$('compare').focus({preventScroll:true})
 };
 $('paperInfo').textContent=all?'Soldan sağa · '+studies.map(p=>p.portrait.label).join(' · '):r.portrait.context+' · Önden ve profilden'
}
function cleanRoute(){
 let q=new URLSearchParams(location.hash.slice(1));
 if(q.has('bolum')||q.has('sefer')){
  const fromGame=q.has('sefer');
  const number=fromGame?plan.find(m=>m.scene===q.get('sefer'))?.id:q.get('bolum');
  const route=missionRoute(itinerary,plan,number,fromGame?'sefer':q.get('bak'));
  if(route)q=new URLSearchParams(route)
 }
 const mode=Object.keys(range).find(k=>q.has(k))||'s';
 const val=q.get(mode);
 const chosen=Object.hasOwn(index[mode],val)&&
  (mode!=='a'||hasModel(index.a[val]))?val:visited[mode];
 return {mode,chosen,q};
}
async function open(){
 const req=++serial;
 showWalk(null);
 const {mode,chosen,q}=cleanRoute();
 const prev=tab;
 tab=mode;active=chosen;visited[tab]=active;
 const r=current(),art=tab==='r',city=tab==='s',geo=tab==='h';
 closeDialog($('drawer'));closeDialog($('guide'));hideSelection();
 if(stage){stage.seq++;stage.motion.clear()}
 state=Object.fromEntries(q);
 tone=Object.hasOwn(timeNames,state.time)?state.time:r.info?.lighting.time||'day';
 level=['2','3'].includes(state.level)&&(growing.includes(active)||+state.level<=phaseCount(active))?+state.level:1;
 variant=tab==='a'&&hasStudioVariant(active)?state.variant!=='local':state.variant==='tripo'&&(active==='ali'||city);
 today.dataset.ready='loading';today.dataset.mode=tab;
 $('historicalMap').hidden=!geo;
 if(geo)loadMap(r);
 $('note').hidden=$('error').hidden=true;$('error').replaceChildren();$('times').hidden=!city;
 $('screen').hidden=art;$('artView').hidden=!art;$('tools').hidden=art;
 $('eyebrow').textContent=geo&&maket?'3B arazi maketi · '+decimalYear(year):describe(r,tab);
 $('title').textContent=city?r.name:visibleTitle(r);
 document.title=$('title').textContent+' · Beylikten Cihana';
 const saveName=art?'Paftayı indir':city?'Sahne GLB':geo?(maket?'Maket GLB':'Harita GLB'):'Model GLB';
 $('saveText').textContent=saveName;$('save').title=saveName;$('save').setAttribute('aria-label',saveName);
 for(const btn of document.querySelectorAll('[data-tab]'))btn.setAttribute('aria-current',String(tab===btn.dataset.tab));
 setClock();rail();
 setDetail(innerWidth>830&&(!city||prev===tab&&!$('detail').hidden));
 $('contents').innerHTML='';
 try{
  if(art){
   status('Çizim hazırlanıyor');
   const file=photo(r);
   const el=$('plate');
   $('print').classList.remove('enlarged');
   el.alt=r.name+' · Codex referans paftası';
   $('paperInfo').textContent=plateInfo(r);
   // Normal pakette PNG'yi doğrudan aç. Tek dosyada tam boy WebP var.
   el.src=offline?locationFor(file):new URL(file,document.baseURI).href;
   try{await el.decode()}catch(error){
    if(req!==serial)return;
    if(offline||!source.has(file))throw error;
    el.src=locationFor(file);
    await el.decode();
    if(req!==serial)return;
    $('saveText').textContent='Önizlemeyi indir';
    toast('Özgün PNG bulunamadı. Paftanın küçük önizlemesi açık.')
   }
   if(req!==serial)return;
   showPortrait(r);
   $('print').scrollTo(0,0);today.dataset.ready='yes'
  }else{
   if(!stage){
    stage=new Stage({canvas:$('screen'),resolve:locationFor,onPick:pick,dimensions,status,onDraw:success});
    stage.motion=new MotionLayer(stage,motionControls,toast)
   }
   const levels={};
   for(const k of growing)if(['1','2','3'].includes(state[k]))levels[k]=+state[k];
   if(geo)await stage.historical(r,year,{symbols:modelsOn,ornament:modelsOn,inset:state.inset==='1',maket,dwellings});
   else if(city)await stage.settlement(active,r.info,{time:tone,level:1,requested:levels,studio:variant,districts:state.districts!=='0'});
   else await stage.object(active,level,variant);
   if(req!==serial)return;
   if(!geo)stage.motion.attach()
  }
  status('');
  if(geo){
   labelsFor(stage.atlas);
   const map=stage.atlas;
   map.tours=tours(map);
   map.tour=maket&&!state.from?(state.tur==='ilk'?
    map.tours.find(t=>t.stops.includes(state.spot))||map.tours[0]:map.tours.find(t=>t.id===state.tur)):null;
   $('outlineKey').hidden=modelsOn||!stage.atlas.places.some(p=>p.footprint);
   stage.atlas.from=stage.world.labels.get(state.from);
   const spot=stage.world.labels.get(map.tour&&!map.tour.stops.includes(state.spot)?map.tour.stops[0]:state.spot);
   if(spot)selectSpot(spot,!!map.tour||state.gaze==='1'||!!state.detay||!!state.cevre,state.detay,state.cevre==='1');
   else stage.atlas.from=null;
   stage.queue()
  }
  fillPanel();
  if(city&&state.focus)focus(state.focus);
  if(city&&state.target){
   const entry=stage.world.placements.find(p=>p.asset===state.target||(state.exact!=='1'&&p.original===state.target));
   if(entry)pick(entry,true);else toast('Bu sahnede bu varlık görünmüyor.')
  }
 }catch(err){if(req===serial)failure(err)}
}
$('plate').addEventListener('click',e=>{
 const img=e.currentTarget,box=img.getBoundingClientRect(),view=$('print');
 const x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
 if(view.classList.toggle('enlarged'))view.scrollTo(img.clientWidth*x-view.clientWidth/2,img.clientHeight*y-view.clientHeight/2);
 else view.scrollTo(0,0)
});
$('save').onclick=save;
$('help').onclick=()=>$('guide').showModal();
$('closeGuide').onclick=()=>closeDialog($('guide'));
$('all').onclick=$('choose').onclick=openList;
$('closeList').onclick=()=>closeDialog($('drawer'));
$('filter').onchange=$('find').oninput=list;
$('openInfo').onclick=()=>{if(selected&&tab!=='h')hideSelection();setDetail($('detail').hidden)};
$('closeInfo').onclick=()=>setDetail(false);
matchMedia('(max-width:830px)').addEventListener('change',e=>{if(e.matches)setDetail(false)});
$('contents').onchange=e=>{
 const t=e.target;
 if(t.id==='which'&&t.value)focus(t.value);
 if(t.id==='destination'&&t.value)selectSpot(stage.world.labels.get(t.value),false)
};
$('hide').onclick=()=>setClean(true);$('show').onclick=()=>setClean(false);
$('full').onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else if(document.fullscreenEnabled)await document.documentElement.requestFullscreen();
  else setClean(true)
 }catch{setClean(true)}
};
$('quick').addEventListener('wheel',e=>{
 if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){
  $('quick').scrollLeft+=e.deltaY;e.preventDefault()
 }
},{passive:false});
const operations={
 plus:()=>stage.zoom(1.33),minus:()=>stage.zoom(1/1.33),rotate:()=>stage.orbit(-.52),top:()=>stage.flat(),home:()=>{hideSelection();if(tab==='h'){updateSpot(null);fillPanel()}stage.setupView()}
};
document.addEventListener('click',e=>{
 const target=e.target.closest('button');
 if(!target)return;
 const d=target.dataset;
 if(d.tab==='h'&&tab==='s'){
  const h=historyFor(historicalCities,active);
  const stop=itinerary.links[active]?.[0];
  if(h)navigate('h',h.city.id,{y:h.epoch.year});
  else if(stop)navigate('h','seferler',{y:stop.year,spot:stop.spot});
  else navigate('h',visited.h)
 }
 else if(d.tab)navigate(d.tab,visited[d.tab]);
 else if(d.atlas)navigate('h',d.atlas,{y:d.year,...(d.spot?{spot:d.spot}:{})});
 else if(d.tour)startWalk(d.tour);
 else if(d.waypoint)moveWalk(0,d.waypoint);
 else if(d.inset)navigate('h',active,{y:year,...(d.inset==='in'?{inset:'1'}:{}),...mapFlags()});
 else if(d.terrain)toggleTerrain();
 else if(d.wide&&selected?.id===d.wide){
  if(dwellings)selectSpot(selected,true,null,true);
  else{dwellings=true;reloadMap(true,true)}
 }
 else if(d.homes){dwellings=!dwellings;reloadMap(!!selected)}
 else if(d.measure&&selected){
  stage.atlas.from=selected;
  updateSpot(selected);fillPanel();stage.setupView()
 }
 else if(d.clear){
  stage.atlas.from=null;
  updateSpot(selected);fillPanel();stage.queue()
 }
 else if(d.outline)toggleMap(true);
 else if(d.part&&selected?.plot?.parts)selectSpot(selected,true,d.part);
 else if(d.place||d.gaze){
  const p=stage?.world?.labels.get(d.place||d.gaze);
  if(p)selectSpot(p,!!d.gaze)
 }
 else if(d.mapback){hideSelection();stage.setupView();updateSpot(null);fillPanel()}
 else if(d.go)navigate(tab,d.go);
 else if(d.ref)navigate('r',d.ref);
 else if(d.scene)navigate('s',d.scene);
 else if(d.onstage){
  const [name,target]=d.onstage.split('|');
  navigate('s',name,{target,exact:'1'})
 }
 else if(d.model)navigate('a',d.model,+d.tier>1?{level:d.tier}:(variant||tab==='s')&&d.model==='ali'?{variant:'tripo'}:{});
 else if(d.level)navigate('a',active,{level:d.level});
 else if(d.variant)navigate('a',active,{variant:d.variant});
 else if(d.locate)navigate('s',$('where').value,{target:d.locate,exact:'1',...(level>1?{[d.locate]:level}:{}),...(variant?{variant:'tripo'}:{})});
 else if(d.file||d.artfile)save();
 else if(d.motionfile)saveMotion(target,d.motionfile);
 else if(d.dismiss)hideSelection();
 else if(d.focus)focus(d.focus);
 else if(d.tool&&stage?.root)operations[d.tool]();
 else if(d.time&&tab==='s'&&stage?.world&&stage.key===active){
  tone=d.time;setClock();
  stage.changeLight(tone);fillPanel();
  history.replaceState(null,'','#'+byHash('s',active,{...state,time:tone}))
 }
});
for(const el of [$('drawer'),$('guide')])el.addEventListener('click',e=>{
 if(e.target!==el)return;
 const b=el.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)el.close()
});
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||$('drawer').open||$('guide').open)return;
 if(today.classList.contains('clean'))setClean(false);
 else if(!$('detail').hidden)setDetail(false);
 else if(tab==='h'){hideSelection();updateSpot(null);fillPanel()}
 else hideSelection()
});
function loadMap(city){
 const wanted=+state.y||remembered.get(active)||preferred[active];
 epoch=city.epochs.find(e=>e.year===wanted)||city.epochs[0];
 year=epoch.year;remembered.set(active,year);
 $('year').innerHTML=city.epochs.map(e=>opt(e.year,city.regional?e.label:Math.floor(e.year)+' · '+e.label,e===epoch)).join('');
 const at=city.epochs.indexOf(epoch);
 $('older').disabled=at===0;$('newer').disabled=at===city.epochs.length-1;
 $('older').onclick=()=>changeEpoch(city.epochs[at-1].year);
 $('newer').onclick=()=>changeEpoch(city.epochs[at+1].year);
 $('year').onchange=()=>changeEpoch(+$('year').value);
 if(state.symbols==='0'||state.symbols==='1')modelsOn=state.symbols==='1';
 maket=(state.maket==='1'||!!state.tur)&&!city.regional;
 dwellings=maket&&state.semt==='1';
 if(maket)modelsOn=true;
 $('mapTerrain').hidden=!!city.regional;
 $('mapTerrain').setAttribute('aria-pressed',String(maket));
 $('mapModels').setAttribute('aria-pressed',String(modelsOn));
 $('mapLabels').setAttribute('aria-pressed',String(namesOn));
 $('survey').hidden=$('reading').hidden=$('outlineKey').hidden=true;
 $('pins').classList.toggle('hiddenLabels',!namesOn);$('pins').replaceChildren()
}
function mapFlags(){
 return maket?{maket:1,...(dwellings?{semt:1}:{})}:!modelsOn?{symbols:0}:{}
}
// Gezi boyunca aynı arazi ve geometri korunur. Yalnızca durak ve kamera
// değişir. Yer ve dönemler adresle paylaşılabilir.
function showWalk(tour,entry){
 $('walk').hidden=!tour;
 $('rail').hidden=!!tour;
 if(!tour)return;
 const n=tour.stops.indexOf(entry.id),total=tour.stops.length;
 $('walkTitle').textContent=tour.title;
 $('walkNote').textContent=tour.note;
 $('walkIndex').textContent='Durak '+(n+1)+' / '+total;
 $('walkName').textContent=entry.name;
 $('walkPlace').setAttribute('aria-label',entry.name+' · '+(n+1)+' / '+total+' · Durak bilgisi');
 $('walkPlace').style.setProperty('--progress',((n+1)/total*100)+'%');
 $('walkBack').disabled=n===0;
 $('walkNext').disabled=n===total-1
}
function startWalk(id){
 const map=stage?.atlas,tour=map?.tours?.find(t=>t.id===id);
 if(!tour||tab!=='h')return;
 if(!maket){
  navigate('h',active,{y:year,...(map.inset?{inset:1}:{}),maket:1,tur:id});return
 }
 map.from=null;map.tour=tour;
 moveWalk(0,tour.stops[0])
}
function moveWalk(offset,id){
 const tour=stage?.atlas?.tour;
 if(tab!=='h'||!tour)return;
 const target=id||tour.stops[tour.stops.indexOf(selected?.id)+offset];
 if(!tour.stops.includes(target))return;
 selectSpot(stage.world.labels.get(target),true)
}
$('walkBack').onclick=()=>moveWalk(-1);
$('walkNext').onclick=()=>moveWalk(1);
$('walkPlace').onclick=()=>setDetail($('detail').hidden);
$('walkClose').onclick=()=>{
 hideSelection();updateSpot(null);stage.setupView();fillPanel();setDetail(innerWidth>830)
};
function updateSpot(entry){
 if(!entry&&stage?.atlas)stage.atlas.from=null;
 const map=stage?.atlas;
 if(map&&(!entry||map.from||!map.tour?.stops.includes(entry.id)))map.tour=null;
 showWalk(map?.tour,entry);
 const hash=byHash('h',active,{y:year,...(stage?.atlas?.inset?{inset:'1'}:{}),...(entry?{spot:entry.id}:{}),...(stage?.atlas?.from?{from:stage.atlas.from.id}:{}),...mapFlags()});
 const part=entry?.detail?entry.plot.parts.indexOf(entry.detail)+1:0;
 history.replaceState(null,'','#'+hash+(map?.tour?'&tur='+encodeURIComponent(map.tour.id):'')+(part?'&detay='+part:entry?.wide?'&cevre=1':''))
}
function selectSpot(entry,zoom,part,wide=false){
 if(!stage.atlas||tab!=='h'||!entry)return;
 if(selected?.detail)delete selected.detail;
 if(selected?.wide)delete selected.wide;
 const detail=entry.plot?.parts?.[Number(part)-1];
 if(detail)entry.detail=detail;
 else if(wide&&entry.neighborhood&&stage.atlas.dwellings&&!stage.atlas.from)entry.wide=true;
 selected=entry;
 updateSpot(entry);
 const f=stage.atlas.from,measuring=f&&f!==entry&&!zoom;
 setDetail((!zoom&&!measuring)||innerWidth>830);
 fillPanel();
 if(zoom)stage.focus(entry,true);
 else if(measuring){
  const cam=stage.camera,gap=innerWidth>830?316/innerWidth:0;
  const mid=cam.position.clone().set((f.x+entry.x)/2,maket?(f.base+entry.base)/2:0,(f.z+entry.z)/2);
  const space=Math.hypot(f.x-entry.x,f.z-entry.z)+Math.max(f.symbolSize,entry.symbolSize,maket?.065:1.16)*1.21;
  stage.cameraTo(mid,.71*Math.min((cam.right-cam.left)*(1-gap),cam.top-cam.bottom)/space);
  stage.focus(entry,false)
 }
 else{
  const v=stage.camera.position.clone().set(entry.x,entry.top,entry.z).project(stage.camera);
  const far=v.x<-.82||v.x>(!$('detail').hidden&&innerWidth>830?.85-605/innerWidth:.88)||Math.abs(v.y)>.81;
  if(far||innerWidth<=830)stage.cameraTo(stage.camera.position.clone().set(entry.x,maket?(entry.top+entry.base)/2:entry.top*.45,entry.z),Math.max(stage.camera.zoom,1.18));
  stage.focus(entry,false)
 }
}
function changeEpoch(y){
 const selecting=selected&&validAt(selected,y);
 navigate('h',active,{y,...(selecting?{spot:selected.id}:{}),...mapFlags()})
}
function toggleMap(zoom){
 modelsOn=!modelsOn;
 maket=dwellings=false;
 reloadMap(zoom)
}
function toggleTerrain(){
 if(tab!=='h'||current().regional)return;
 maket=!maket;dwellings=false;modelsOn=true;
 reloadMap(!!selected&&!stage?.atlas?.from)
}
function reloadMap(zoom,wide=false){
 const from=stage?.atlas?.from;
 const tour=maket&&stage?.atlas?.tour;
 navigate('h',active,{y:year,...(stage?.atlas?.inset?{inset:'1'}:{}),...(selected?{spot:selected.id}:{}),...(maket?mapFlags():{symbols:modelsOn?'1':'0'}),...(tour?{tur:tour.id}:{}),...(zoom?{gaze:1}:{}),...(wide?{cevre:1}:{}),...(from?{from:from.id}:{})})
}
$('mapTerrain').onclick=toggleTerrain;
$('mapModels').onclick=()=>toggleMap(!!selected&&!stage?.atlas?.from);
$('mapLabels').onclick=()=>{
 namesOn=!namesOn;
 $('mapLabels').setAttribute('aria-pressed',String(namesOn));
 $('pins').classList.toggle('hiddenLabels',!namesOn);stage?.queue()
};
$('north').onclick=()=>stage?.north();
addEventListener('hashchange',open);
open();
