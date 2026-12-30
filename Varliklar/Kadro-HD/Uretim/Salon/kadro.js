'use strict';
(()=>{
 const $=k=>document.getElementById(k);
 const elements=q=>[...document.querySelectorAll(q)];
 const tag=(n,props={})=>Object.assign(document.createElement(n),props);
 const text=(k,v)=>$(k).textContent=v;
 const persons=JSON.parse($('index').textContent);
 const norm=v=>v.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ı','i');
 const words=v=>norm(v).split(/[\s'’‐‑–—-]+/).filter(Boolean);
 const keys=new Map(persons.map(p=>[p,words([p.code,p.code.slice(1),p.name,p.group].join(' '))]));
 const fmt=v=>v.toLocaleString('tr-TR');
 const mb=v=>(v/1000000).toLocaleString('tr-TR',{maximumFractionDigits:1})+' MB';
 const pressed=(b,yes)=>b.setAttribute('aria-pressed',String(yes));
 const image=(k,n)=>'data:image/webp;base64,'+$(k+'-resim-'+n).textContent;
 const roles=['Tümü',...new Set(persons.map(p=>p.group))];
 const detail=$('detail'),cards=$('cards'),screen=$('screen'),load=$('load');
 let lineup=false;
 const portraitTypes=[['kaynak','Codex çizimi'],['eski','Eski model'],['studio','İlk Tripo'],['yeni','Son model']];
 const originalIntro=$('introHelp').textContent;
 function showLineup(enabled){
   lineup=enabled;
   pressed($('compareAll'),enabled);
   text('compareCaption',enabled?'Tekli görünüme dön':'Yüzleri yan yana gör');
   text('introHelp',enabled?'Yüzleri büyütmek için bir karakter seç. Eski model, ilk Tripo dokusu ve son model aynı ışıkta gösteriliyor.':originalIntro);
   cards.classList.toggle('lineup',enabled);
   for(const p of persons){
     const button=$('card-'+p.code);
     const pic=button.querySelector('.photo');
     pic.hidden=enabled;
     if(!enabled){button.querySelector('.lineupStrip')?.remove();continue}
     if(button.querySelector('.lineupStrip'))continue;
     const strip=tag('span',{className:'lineupStrip'});
     for(const [key,title] of portraitTypes){
       const cell=tag('span');
       cell.append(tag('img',{alt:'',loading:persons.indexOf(p)<4?'eager':'lazy',decoding:'async',src:image(p.code,key)}),
                   tag('span',{textContent:title}));
       strip.appendChild(cell);
     }
     pic.after(strip);
   }
 }
 $('compareAll').onclick=()=>{
   showLineup(!lineup);
   history.replaceState(null,'',location.href.split('#')[0]+(lineup?'#yuzler':''));
 };
 const tick=()=>new Promise(r=>requestAnimationFrame(r));
 let filter=roles[0],shown=[],where=null,mode='move',sequence=0,external=null,active='',template='';
 let site='',spot='',sceneAssets=null;
 let hdRequest=null;
 const directOK=!!(window.crypto?.subtle&&window.fetch&&window.AbortController&&/^https?:$/.test(location.protocol));
 const sceneButton=document.querySelector('[data-view=place]');
 function bytes(s){
   if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);
   const raw=atob(s),out=new Uint8Array(raw.length);
   for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);
   return out;
 }
 // file:// üzerinde de çalışması için iki yerel önizleme kısa birer betikle okunur.
 // İndirme, sahne ve kart aynı modeli isterse yalnızca bir kez yüklenir.
 const running=new Map(), parcels=new WeakMap();
 function receive(type,name,data){
   const entry=parcels.get(document.currentScript);
   if(entry&&entry.type===type&&entry.name===name&&typeof data==='string')entry.data=data;
 }
 window.bcHareket=(name,data)=>receive('eski',name,data);
 window.bcOnizleme=(name,data)=>receive('yeni',name,data);
 function part(ref,p,type,meta){
   const [file,sri]=ref.slice(1).split('|');
   const old=type==='eski';
   const expect=old?'Onizleme/Once/'+p.id+'.js':'Onizleme/'+p.code+'-'+meta.sha+'.js';
   if(file!==expect||!/^sha256-[a-zA-Z0-9+/]{43}=$/.test(sri)||!/^K\d\d$/.test(p.code)||!/^[a-z0-9-]+$/.test(p.id))
     throw Error('Önizlemenin dosya konumu geçersiz.');
   return new Promise((resolve,reject)=>{
     const s=tag('script',{src:file,async:true});
     if(location.protocol!=='file:')s.integrity=sri;
     const entry={type,name:old?p.id:p.code,data:null};
     parcels.set(s,entry);
     function done(ok){
       clearTimeout(timer);s.onload=s.onerror=null;parcels.delete(s);s.remove();
       if(ok&&entry.data)resolve(entry.data);
       else reject(new Error(p.name+' için '+type+' model açılamadı. Onizleme klasörünü Kadro.html ile birlikte tut.'));
     }
     const timer=setTimeout(()=>done(false),90000);
     s.onload=()=>done(true);s.onerror=()=>done(false);
     document.head.appendChild(s);
   });
 }
 async function loadModel(id){
   const [code,type]=id.split('-'),p=persons.find(x=>x.code===code),meta=type==='eski'?p.old:p.new;
   const ref=$(id).textContent,separate=ref.startsWith('@');
   const data=separate?await part(ref,p,type,meta):ref;
   let a=bytes(data);
   if(!separate||type!=='eski'){
     if(!('DecompressionStream' in window))throw new Error('Hareketler için güncel bir tarayıcı gerekiyor.');
     const stream=new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'));
     a=new Uint8Array(await new Response(stream).arrayBuffer());
   }
   const view=new DataView(a.buffer,a.byteOffset,a.byteLength);
   if(a.length!==meta.size||a.length<20||view.getUint32(0,true)!==0x46546c67||view.getUint32(8,true)!==meta.size)
     throw Error(p.name+' önizlemesi eksik.');
   if(crypto?.subtle){
     const hash=await crypto.subtle.digest('SHA-256',a);
     if(Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')!==meta.sha)
       throw Error(p.name+' önizlemesi doğrulanamadı.');
   }
   return a;
 }
 function inflate(id){
   if(!running.has(id))running.set(id,loadModel(id).finally(()=>running.delete(id)));
   return running.get(id);
 }
 for(const role of roles){
   const n=persons.filter(p=>role===roles[0]||p.group===role).length;
   const b=tag('button',{textContent:role});b.dataset.group=role;
   b.appendChild(tag('span',{textContent:n}));
   b.onclick=()=>{filter=role;drawList();b.scrollIntoView({behavior:'instant',block:'nearest',inline:'nearest'})};
   $('groups').appendChild(b);
 }
 for(const p of persons){
   const b=tag('button',{className:'card',title:p.name+' için modelleri karşılaştır'});
   b.id='card-'+p.code;b.dataset.actor=p.code;
   b.setAttribute('aria-label',p.name+' · '+p.code+' · '+p.group+' · Karşılaştır');
   b.innerHTML='<span class="photo"><img alt="" loading="lazy" decoding="async"><span class="id"></span></span><span class="foot"><span><strong></strong><small></small></span><i><svg><use href="#open"/></svg></i></span>';
   b.querySelector('.id').textContent=p.code;
   b.querySelector('strong').textContent=p.name;
   b.querySelector('small').textContent=p.group;
   b.querySelector('img').src=image(p.code,'kart');
   b.onclick=()=>open(p,lineup?'face':'move');
   cards.appendChild(b);
 }
 function drawList(){
   const q=words($('q').value);
   shown=persons.filter(p=>(filter===roles[0]||filter===p.group)&&q.every(t=>keys.get(p).some(w=>w.startsWith(t))));
   persons.forEach(p=>$('card-'+p.code).hidden=!shown.includes(p));
   $('empty').hidden=!!shown.length;
   text('total',shown.length===persons.length?(persons.length===42?'42 karakter':persons.length+' / 42 hazır'):shown.length+' / '+persons.length+' eşleşme');
   elements('#groups button').forEach(b=>pressed(b,b.dataset.group===filter));
 }
 function clear(){filter=roles[0];$('q').value='';drawList()}
 $('clear').onclick=clear;$('q').oninput=drawList;
 $('q').onkeydown=e=>{
   if(e.key!=='Enter'||e.isComposing||!shown.length)return;
   e.preventDefault();
   open(shown[0],lineup?'face':'move');
 };
 function tabs(){
   elements('[data-view]').forEach(b=>pressed(b,b.dataset.view===mode));
   screen.hidden=mode==='face';$('faces').hidden=mode!=='face';
   const link='#'+[where.code,mode,...(mode==='place'&&site?[site,spot].filter(Boolean):[])].join('/');
   if(location.hash!==link)history.replaceState(null,'',link);
 }
 function detach(){
   sequence++;
   const doc=screen.querySelector('iframe');
   if(doc){
     doc.bcPair?.clear();
     try{doc.bcScene?.dispose?.()}catch{}
     try{const g=doc.contentDocument.getElementById('gpu')?.getContext('webgl2');
       if(g && !g.isContextLost())g.getExtension('WEBGL_lose_context')?.loseContext()}catch{}
   }
   screen.replaceChildren();active='';
 }
 function displaySurface(original){
   const pic=$('photos').lastElementChild.querySelector('img');
   pic.src=image(where.code,original?'studio':'yeni');
   pic.alt=where.name+' · '+(original?'İlk Tripo dokusu':'Portre uygulanmış yüz');
   pressed($('raw'),original);pressed($('enhanced'),!original);
 }
 $('raw').onclick=()=>displaySurface(true);
 $('enhanced').onclick=()=>displaySurface(false);
 function measurements(){
   const [a,b]=where.measures;
   const asNumber=(x,d)=>x===null?'—':x.toLocaleString('tr-TR',{minimumFractionDigits:d,maximumFractionDigits:d});
   const row=(parent,name,first,last,digits=0)=>{
     const tr=tag('tr');
     tr.append(tag('th',{scope:'row',textContent:name}),tag('td',{textContent:asNumber(first,digits)}),tag('td',{textContent:asNumber(last,digits)}));
     $(parent).appendChild(tr);
   };
   $('geo').replaceChildren();$('slide').replaceChildren();
   row('geo','Yüz üçgeni',a.yuzUcgen,b.yuzUcgen);
   row('geo','Göz hizası · piksel',a.gozHattiPiksel,b.gozHattiPiksel);
   row('geo','Renk dokusu · piksel',where.oldColor,where.color);
   row('geo','Tüm model · üçgen',where.oldTri,where.tri);
   const names=['Bekleme','Yürüme','Koşma',where.gesture];
   let count=0;
   where.clips.forEach((id,i)=>{
      count+=b.hareket[id].anahtar;
      row('slide',names[i],a.hareket[id].kayma,b.hareket[id].kayma,2);
   });
   text('summary',fmt(count)+' anahtar poz incelendi. En ayrıntılı hareketli sürümde '+fmt(where.detail)+' üçgen var.');
 }
 function portrait(){
   load.hidden=true;detach();
   text('tag',where.code+' · '+where.group);text('name',where.name);
   $('showPlace').href='Yerlesim.html#'+[where.code,site,spot].filter(Boolean).join('/');
   $('showDrawing').href='Cizimler.html#'+where.code;
   const columns=[
     ['kaynak','Codex çizimi','Yüz referansı'],
     ['eski','Eski model',fmt(where.oldTri)+' üçgen'],
     ['yeni','Yeni model',fmt(where.tri)+' üçgen']
   ];
   $('photos').replaceChildren();
   for(const [n,title,value] of columns){
     const fig=tag('figure'),cap=tag('figcaption',{textContent:title});
     cap.appendChild(tag('span',{textContent:value}));
     fig.append(cap,tag('img',{alt:where.name+' · '+title,src:image(where.code,n),decoding:'async'}));
     $('photos').appendChild(fig);
   }
   displaySurface(false);measurements();artwork();$('faces').scrollTop=0;
   hdControls();
   text('facts','Yeni model · '+(where.color/1024)+'K renk · '+fmt(where.joints)+' eklem · 4 hareket · '+fmt(Math.round(where.height*100))+' cm');
 }
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 function err(message){
   mode='face';tabs();portrait();
   $('issue').hidden=false;
   text('issue',message);$('issue').scrollIntoView({block:'nearest'});
 }
 async function motion(){
   const p=where;
   const key=p.code+(external?'-full':'-small');
   if(active===key)return;
   detach();const token=++sequence;
   active=key;load.hidden=false;
   text('progress','İki model hazırlanıyor…');
   try{
     await tick();
     if(!template)template=new TextDecoder().decode(bytes($('ikili').textContent));
     const [old,newer]=await Promise.all([inflate(p.code+'-eski'),external||inflate(p.code+'-yeni')]);
     if(token!==sequence)return;
     const hd=external!==null;
     const meta={eski:{...p.old},yeni:{...(hd?p.full:p.new)}};
     meta.yeni.note=hd?'Yeni model HD dosyasından, eski model hafif sürümden oynatılıyor.':
      'Hafif sürümler karşılaştırılıyor. Yüzler sekmesinde ayrıntılı modelden alınan görüntüleri görebilir ve HD dosyasını açabilirsin.';
     if(['K04','K24'].includes(p.code))meta.yeni.note+=' El sallama hareketi ayakta beklemeyle birleştirildi.';
     if(p.code==='K31')meta.yeni.note+=' Yeni modelde kese ile kumaş gövdeden ayrı.';
     const html=template.replaceAll('@@KISI@@',escape(p.name))
       .replaceAll('@@OZEL@@',escape(p.gesture)).replaceAll('@@STATUS@@',escape(p.code+' · '+(hd?'HD':'Önizleme')))
       .replace('@@META@@',()=>JSON.stringify(meta).replaceAll('<','\\u003c'))
       .replace('@@DATA@@','');
     const f=tag('iframe',{title:p.name+' hareket karşılaştırması',allowFullscreen:true});
     // HD GLB'yi Base64 etiketi ve yeniden ayrıştırılmış HTML olarak çoğaltma.
     f.bcPair=new Map([['eski',old],['yeni',newer]]);
     f.setAttribute('allow','fullscreen');
     f.addEventListener('load',()=>{
       if(token!==sequence)return;
       load.hidden=true;
       const doc=f.contentDocument;
       if(doc)doc.addEventListener('keydown',e=>{
         if(e.key==='Escape'&&!doc.getElementById('sheet')?.open&&!doc.fullscreenElement&&!doc.body.classList.contains('expanded')){
          e.preventDefault();close();
         }
       },true);
     });
     f.srcdoc=html;screen.appendChild(f);
   }catch(e){if(token===sequence)err(e.message)}
 }
 function assets(){
   if(sceneAssets)return sceneAssets;
   sceneAssets=new Promise((resolve,reject)=>{
     if(window.bcPlace?.markup&&window.bcPlace.resources){resolve(window.bcPlace);return}
     const script=tag('script',{src:'Sahne.js',async:true});
     const missing=()=>{
       script.remove();sceneAssets=null;
       reject(new Error('Sahneyi açmak için Sahne.js ile Kadro.html dosyalarını aynı klasöre koy.'));
     };
     script.onload=()=>{
       if(!window.bcPlace?.markup||!window.bcPlace.resources){missing();return}
       script.remove();resolve(window.bcPlace);
     };
     script.onerror=missing;
     document.head.appendChild(script);
   });
   return sceneAssets;
 }
 async function place(){
   const p=where,hd=external;
   const key=p.code+(hd?'-city-hd':'-city');
   const before=screen.querySelector('iframe')?.bcScene;
   if(active===key&&before?.place===site&&before?.spot===spot)return;
   detach();const token=++sequence;
   active=key;load.hidden=false;text('progress','Oyun sahnesi hazırlanıyor…');
   try{
     const {markup,resources}=await assets();
     if(sequence!==token)return;
     const f=tag('iframe',{title:p.name+' · Oyundaki yerleşim',allowFullscreen:true});
     f.setAttribute('allow','fullscreen');
     f.bcScene={
       codes:persons.map(q=>q.id),actor:p.id,key:p.code,name:p.name,place:site,spot,hd:!!hd,resources,
       model:async (id,isSubject=true)=>{
         const q=persons.find(q=>q.id===id);
         if(!q)throw Error('Sahnedeki karakter bulunamadı.');
         if(q===p&&hd&&isSubject)return hd;
         return inflate(q.code+'-yeni');
       },
       select:(sceneId,spotId)=>{
         if(sequence!==token)return;
         site=f.bcScene.place=sceneId;spot=f.bcScene.spot=spotId;tabs();
       },
       pick:(id,sceneId,spotId)=>{
         if(sequence!==token)return;
         const q=persons.find(q=>q.id===id);
         if(!q)return;
         if(!shown.includes(q))clear();
         open(q,'place',sceneId,spotId);
       },
       close:()=>{if(sequence===token)close()}
     };
     f.onload=()=>{if(sequence===token)load.hidden=true};
     f.srcdoc=markup;screen.appendChild(f);
   }catch(e){if(sequence===token)err(e.message)}
 }
 function toggle(value){
   stopHD();
   mode=value;tabs();$('issue').hidden=true;
   if(mode==='move')motion();else if(mode==='place')place();else portrait();
 }
 function open(p,view,sceneId='',spotId=''){
   if(!detail.open)detail.showModal();
   if(p!==where){external=null;$('local').value=''}
   site=sceneId;spot=spotId;
   where=p;
   text('who',p.name);text('bytes',mb(p.size));
   $('high').href='Modeller/'+p.code+'.glb';$('high').download=p.code+'.glb';
   $('high').title='Animasyonlu HD GLB · '+p.name+' · '+mb(p.size);
   $('high').setAttribute('aria-label',$('high').title);
   $('earlier').hidden=$('later').hidden=shown.length<2;
   toggle(view);
 }
 function close(){
   if(!where)return;
   stopHD();
   const before=where;
   detach();where=null;external=null;
   if(detail.open)detail.close();
   if(location.hash)history.replaceState(null,'',location.href.split('#')[0]+(lineup?'#yuzler':''));
   $('card-'+before.code).focus({preventScroll:true});
   $('card-'+before.code).scrollIntoView({block:'nearest'});
 }
 function step(n){if(where)open(shown[(shown.indexOf(where)+shown.length+n)%shown.length],mode)}
 $('earlier').onclick=()=>step(-1);$('later').onclick=()=>step(1);
 $('back').onclick=close;detail.oncancel=e=>{e.preventDefault();close()};
 for(const b of elements('[data-view]'))b.onclick=()=>toggle(b.dataset.view);
 $('mode').onclick=()=>toggle('move');
 function hdControls(){
   const button=$('directHD');
   button.hidden=!(directOK||external);
   button.disabled=!!hdRequest;
   button.textContent=hdRequest?'Açılıyor…':external?'Hafif sürüme dön':'HD oynat';
   text('hdInfo',hdRequest?where.name+' için HD dosyası doğrulanıyor…':external?
     'HD model seçildi. Hareket ve Sahne sekmelerinde aynı modeli kullanabilirsin.':
     directOK?'HD oynat, seçili karakterin '+mb(where.size)+' boyutundaki dosyasını açar. HD GLB ile bir kopya indirebilirsin.':
     'HD için GLB seç düğmesiyle Modeller klasöründen '+where.code+'.glb dosyasını aç.');
 }
 function stopHD(){
   hdRequest?.abort();
   hdRequest=null;
 }
 async function playHD(f){
   const p=where;
   if(!p||(!f&&!directOK))return;
   stopHD();
   const controller=hdRequest=new AbortController();
   hdControls();$('issue').hidden=true;
   try{
     if(!Number.isSafeInteger(p.size)||p.size<20||p.size>80000000||!/^K\d\d$/.test(p.code))
       throw Error('HD model kaydı geçersiz.');
     let input=f;
     if(!input){
       const response=await fetch('Modeller/'+p.code+'.glb',{signal:controller.signal,mode:'same-origin',redirect:'error'});
       if(!response.ok)throw Error('HD dosyası açılamadı.');
       input=await response.blob();
     }
     if(input.size!==p.size)throw Error('Dosya boyutu uyuşmuyor.');
     const b=await input.arrayBuffer();
     const header=new DataView(b);
     if(header.getUint32(0,true)!==0x46546c67||header.getUint32(4,true)!==2||header.getUint32(8,true)!==b.byteLength)
       throw Error('GLB 2.0 biçimi gerekli.');
     if(!window.crypto?.subtle)throw Error('Sayısal doğrulama için güvenli bağlam gerekli.');
     const h=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
     if(h!==p.full.sha)throw Error('Dosya özeti uyuşmuyor.');
     if(hdRequest!==controller||where!==p||!detail.open)return;
     hdRequest=null;
     external=new Uint8Array(b);toggle('move');
   }catch(e){
     if(hdRequest!==controller||p!==where)return;
     hdRequest=null;
     err((e instanceof TypeError?'HD dosyası okunamadı.':e.message)+' Modeller klasöründen '+p.code+'.glb dosyasını seç.');
   }
 }
 $('directHD').onclick=()=>{
   if(external){external=null;toggle('move');return}
   playHD();
 };
 $('local').onchange=()=>{
   const f=$('local').files[0];
   $('local').value='';
   if(f)playHD(f);
 };
 function follow(){
   const [id,tab,sceneId,spotId]=location.hash.slice(1).split('/');
   const match=persons.find(p=>p.code===id);
   if(match){
     if(!shown.includes(match))clear();
     const view=tab==='place'&&!sceneButton.hidden?'place':tab==='face'?'face':'move';
     const valid=s=>s&&/^[\w-]{1,120}$/.test(s)?s:'';
     open(match,view,valid(sceneId),valid(spotId));
   }
   else{
     if(lineup!==(id==='yuzler'))showLineup(id==='yuzler');
     if(where)close();
   }
 }
 window.addEventListener('hashchange',follow);
 // @@ARSIV@@
 drawList();$('busy').hidden=true;follow();
})();
