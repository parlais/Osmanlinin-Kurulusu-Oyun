import {kadro,yukle,birak,indir} from '../oynat.mjs';
import {Stage} from './sahne.mjs';
import {hydrate,icon} from './simge.mjs';

const $ = id => document.getElementById(id);
const query = css => document.querySelector(css);
const press = (el,on) => el.setAttribute('aria-pressed',String(on));
const put = (id,text) => $(id).textContent = text;
const name = (el,text) => el.setAttribute('aria-label',text);
const format = t => t.toFixed(2).replace('.',',');
const normalize = str => str.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ı','i');
const mobile = matchMedia('(max-width:890px)');
const narrow = matchMedia('(max-height:480px)');
const order = actor => /^K\d+$/.test(actor.code) ? Number(actor.code.slice(1)) : Number.MAX_SAFE_INTEGER;
const people = Object.values(kadro).sort((a,b) => order(a)-order(b));
const faces = JSON.parse($('faces').textContent);
$('faces').remove();
const actors = new Map(), motions = new Map();
const total = people.reduce((n,a)=>n+a.clips.length,0);
const Studio = $('studio');
const active = {id:'', model:null, clip:null, time:0, speed:1, loop:true,
 playing:!matchMedia('(prefers-reduced-motion:reduce)').matches, bones:false, focus:false};
let stage, request=0, serial=0, last=0, noticeTimer=0, failed=false;
let choice={};

function alertUser(text) {
 clearTimeout(noticeTimer);
 put('notice',text);
 $('notice').hidden = false;
 noticeTimer = setTimeout(() => $('notice').hidden=true,3400);
}
function setBusy(busy) {
 $('loading').hidden = !busy;
 Studio.setAttribute('aria-busy',String(busy));
}
function enable(on) {
 for (const id of ['play','rewind','repeat','time','rate','bones','face','selector','near','far','reset','front','side','back']) $(id).disabled=!on;
 for (const button of motions.values()) button.disabled=!on;
 $('download').hidden=!on;
}
function errorState(err) {
 console.error(err);
 failed=true;
 setBusy(false);
 enable(false);
 query('#error p').textContent='Bu karakter açılamadı. Başka bir karakter seçebilir veya yeniden deneyebilirsin.';
 $('error').hidden=false;
}
function labels(a) {
 return (order(a)===Number.MAX_SAFE_INTEGER ? 'Arşiv' : a.code)+' · '+faces[a.id].role;
}
function menu() {
 for (const a of people) {
  const row = document.createElement('button');
  row.className='character';
  row.dataset.id=a.id;
  press(row,false);
  const photo = document.createElement('span'), item = document.createElement('span');
  const img = document.createElement('img');
  img.src='data:image/webp;base64,'+faces[a.id].image;
  img.alt=''; img.decoding='async'; img.draggable=false;
  photo.className='portrait';photo.append(img);
  item.className='identity';
  const title = document.createElement('b'), subtitle = document.createElement('small');
  title.textContent=a.name;subtitle.textContent=labels(a);
  item.append(title,subtitle);
  row.append(photo,item,icon('right'));
  row.addEventListener('click',() => {
   drawer(false);
   choose(a.id,choice.clip,choice.focus);
  });
  $('list').append(row);
  const key=normalize(a.name+' '+labels(a));
  actors.set(a.id,{row,key,words:key.split(/[^a-z0-9]+/).filter(Boolean)});
 }
 filter();
}
function filter() {
 const terms=normalize($('q').value.trim()).split(/\s+/);
 // "Ayşe" yazarken "Kayserî" eşleşmesini öne alma. Kelime başından
 // eşleşme yoksa yazılan parçayı adın ve görev bilgisinin içinde de ara.
 const all=Array.from(actors.values());
 const hits=all.filter(({words})=>terms.every(t=>words.some(w=>w.startsWith(t))));
 const shown=new Set(hits.length ? hits : all.filter(({key})=>terms.every(t=>key.includes(t))));
 const n=shown.size;
 for (const item of all) item.row.hidden=!shown.has(item);
 put('matches',n===people.length ? String(n) : n+' / '+people.length);
 $('empty').hidden=n>0;
 $('list').scrollTop=0;
}
function reveal() {
 const row = actors.get(active.id)?.row;
 if (row && !row.hidden) row.scrollIntoView({block:'nearest'});
}
function drawer(open,search=false) {
 const was=document.body.classList.contains('open');
 open = open && mobile.matches;
 document.body.classList.toggle('open',open);
 $('browse').setAttribute('aria-expanded',String(open));
 $('shade').hidden=!open;
 query('main').inert=query('header').inert=open;
 if (open) {
  reveal();
  $(search?'q':'closeShelf').focus({preventScroll:true});
 } else if (was && mobile.matches) $('browse').focus();
}
function fillClips(actor) {
 $('clips').replaceChildren();$('selector').replaceChildren();motions.clear();
 for (const clip of actor.clips) {
  const button=document.createElement('button');
  button.append(icon(clip.id),clip.name);
  button.dataset.clip=clip.id;
  button.onclick=() => switchClip(clip.id);
  $('clips').append(button);
  $('selector').append(new Option(clip.name,clip.id));
  motions.set(clip.id,button);
 }
 clipLayout();
}
function clipLayout() {
 const parent=query('.clipRow');
 if (!parent.clientWidth) return;
 // Tüm hareketler tek satıra sığmıyorsa görünmeyen seçeneği bırakma.
 $('clips').hidden=false;
 $('selector').hidden=true;
 const compact=narrow.matches || $('clips').scrollWidth > $('clips').clientWidth+1;
 $('clips').hidden=compact;
 $('selector').hidden=!compact;
}
function hash() {
 const [id,clip,frame]=location.hash.slice(1).split('/').map(s=>{try{return decodeURIComponent(s)}catch{return ''}});
 if (actors.has(id)) choose(id,clip,frame==='yuz');
 else if (actors.has('porter')) choose('porter','walk',false);
 else choose(people[0].id,null,false);
}
function reflectHash() {
 choice={id:active.id,clip:active.clip.name,focus:active.focus};
 const hash='#'+active.id+'/'+encodeURIComponent(active.clip.name)+(active.focus?'/yuz':'');
 if (location.hash===hash) return;
 try {history.replaceState(null,'',hash)}
 catch {location.hash=hash}
}
function beforeDownload(actor) {
 const link=$('download');
 const original=__ARCHIVE__ || __LOCAL__;
 const folder=__LOCAL__ ? 'Hareket/GLB/' : './GLB/';
 link.href=original ? folder+actor.id+'.glb' : '#';
 link.title=actor.name+' · '+(original ? 'Yüksek çözünürlüklü' : 'Hafif')+' hareketli GLB indir';
 name(link,link.title);
 if (original) link.download=actor.id+'.glb';
 else link.onclick=async e => {
  e.preventDefault();
  try {await indir(actor.id)}
  catch {alertUser('GLB indirilemedi. Tekrar dene.')}
 };
}
function getStage() {
 if (!stage) {
  stage=new Stage({view:$('view'),joints:$('joints'),floor:$('floor')},redraw);
  put('renderInfo',stage.cpu ? 'Canvas 2B çizimi · Kemik dönüşümleri ve doku örneklemesi işlemcide hesaplanır.'
   : 'WebGL 2 · Dokular, yüzey ayrıntıları ve gölgeler ekran kartında çizilir.');
  stage.resize();
 }
 return stage;
}
function release() {
 stage?.detach();
 if (active.model) birak(active.model.root);
 active.model=active.clip=null;
 active.time=last=0;
}
async function choose(id,clip,focus=active.focus) {
 if (id===active.id && active.model && !failed) {
  if (clip && clip!==active.clip?.name) switchClip(clip);
  portrait(focus);
  return;
 }
 const turn=++serial, actor=kadro[id];
 // Hızlı karakter geçişinde veya yükleme hatasında son istenen kadraj ve
 // hareket korunmalı. Adres ancak model başarıyla açıldığında güncellenir.
 choice={id,clip,focus};
 release();
 active.id=id;
 failed=false;
 $('notice').hidden=$('error').hidden=true;
 enable(false);setBusy(true);
 put('role',labels(actor));put('name',actor.name);
 $('fitNote').hidden=!actor.fittedFrom;
 put('fitNote',actor.fittedFrom ? actor.name+' kendi 3B modelini ve dokularını kullanır. İlk iskelet hatalı çıktığı için '+kadro[actor.fittedFrom].name+' için üretilen Tripo iskeleti ve dört hareket bu modele uyarlandı.' : '');
 name($('view'),actor.name+'. Yön tuşlarıyla döndür, artı veya eksiyle yakınlaştır.');
 document.title=actor.name+' · Hareket atölyesi';
 for (const [key,{row}] of actors) press(row,key===id);
 if (!mobile.matches) reveal();
 $('clips').replaceChildren();$('selector').replaceChildren();
 motions.clear();
 put('jointCount','');put('legibility','');put('atlas','');
 schedule(0,0);
 try {
  const model=await yukle(id);
  if (turn!==serial) {birak(model.root);return}
  active.model=model;
  const stats=getStage().mount(model.root,actor.height);
  put('jointCount',stats.bones+' kemik');
  put('legibility',stats.triangles.toLocaleString('tr')+' üçgen');
  const size=Number(actor.colorSize) || stats.colorSize;
  put('atlas',size>0 && size%1024===0 ? 'Tüm modelde '+(size/1024)+'K doku' : '');
  fillClips(actor);
  switchClip(clip);
  beforeDownload(actor);
  enable(true);
  $('bones').disabled=!stats.bones;
  $('face').disabled=!stage.rig.portrait;
  portrait(focus);
  inspect(active.bones && stats.bones>0);
 } catch (err) {
  if (turn===serial) {release();errorState(err)}
 }
}

function switchClip(id) {
 const clip=active.model?.clips.find(clip => clip.name===id) ??
            active.model?.clips.find(clip => clip.name===kadro[active.id].clips[0].id);
 if (!clip) throw Error('Hareket verisi eksik.');
 active.clip=clip;
 active.time=last=0;
 stage.clip(clip);
 $('selector').value=clip.name;
 for (const [k,row] of motions) press(row,k===clip.name);
 reflectHash();
 schedule(0,clip.duration);
 redraw();
}
function inspect(on) {
 active.bones=on;
 press($('bones'),on);
 $('joints').hidden=!on;
 Studio.classList.toggle('inspect',on);
 redraw();
}
function portrait(on) {
 const rig=stage.rig, button=$('face');
 on=!!on && !!rig.portrait;
 if (!!rig.focus!==on) {
  rig.focus=on;
  rig.pose('reset');
 }
 active.focus=on;
 press(button,on);
 const text=on?'Tam boy':'Yüz';
 button.replaceChildren(icon(on?'idle':'face'),text);
 button.title=(on?'Tam boy göster':'Yüzü yakından incele')+' (Y)';
 name(button,on?'Tam boy göster':'Yüzü yakından incele');
 Studio.classList.toggle('faceMode',on);
 reflectHash();
 redraw();
}
function play(on) {
 if (on && active.clip && active.time>=active.clip.duration) active.time=0;
 active.playing=on;
 const text=on?'Duraklat':'Oynat';
 const button=$('play');
 name(button,text);button.title=text+' (Boşluk)';
 button.replaceChildren(icon(on?'pause':'play'));
 last=0;
 redraw();
}
function schedule(t,duration) {
 const bar=$('time');
 const value=duration>0 ? (t/duration*100).toFixed(4) : '0';
 if (+bar.max!==(duration||1)) bar.max=String(duration||1);
 if (+bar.value!==t) bar.value=String(t);
 bar.style.setProperty('--progress',value+'%');
 const now=format(t), end=format(duration);
 bar.setAttribute('aria-valuetext',now+' saniye');
 put('now',now);
 if ($('duration').textContent!==end+' sn') put('duration',end+' sn');
}
function seek(t,pause=true) {
 if (!active.clip) return;
 if (pause) play(false);
 active.time=Math.max(0,Math.min(t,active.clip.duration));
 last=0;
 schedule(active.time,active.clip.duration);
 redraw();
}
function step(delta) {
 if (!active.clip) return;
 // Poz örneklerini sağlayan ilk sık zaman dizisindeki gerçek komşu kare.
 const tracks=active.clip.tracks;
 if (!tracks.length) return;
 const samples=tracks.reduce((a,b) => a.times.length>=b.times.length ? a : b).times;
 const t=active.time;
 if (delta>0) {
  for (const next of samples) if (next>t+.00001) return seek(next);
  seek(active.clip.duration);
 } else {
  for (let k=samples.length-1;k>=0;k--) if (samples[k]<t-.00001) return seek(samples[k]);
  seek(0);
 }
}
function redraw() {
 if (!request && !document.hidden && !failed && active.clip) request=requestAnimationFrame(frame);
}
function frame(stamp) {
 request=0;
 if (!active.clip || failed || document.hidden) return;
 if (active.playing && last) {
  const dt=Math.max(0,stamp-last);
  if (stage.cpu && dt<1000/32) {redraw();return}
  active.time+=dt*.001*active.speed;
  if (active.time>=active.clip.duration) {
   if (active.loop) active.time%=active.clip.duration;
   else {active.time=active.clip.duration;play(false)}
  }
 }
 try {
  stage.draw(active.time,active.bones);
  if (!$('loading').hidden) setBusy(false);
  for (const id of ['front','side','back']) {
   const state=String(stage.rig.angle===id);
   if ($(id).getAttribute('aria-pressed')!==state) $(id).setAttribute('aria-pressed',state);
  }
  schedule(active.time,active.clip.duration);
 } catch (err) {
  release();errorState(err);return;
 }
 if (active.playing) {last=stamp;redraw()}
}
function big(on) {
 document.body.classList.toggle('big',on);
 const button=$('expand');
 press(button,on);
 button.replaceChildren(icon(on?'shrink':'expand'));
 button.title=on?'Normal görünüme dön (Esc)':'Büyük görünüm (B)';
 name(button,button.title);
 clipLayout();
}
function resize() {
 stage?.resize();
 clipLayout();
 redraw();
}

function keyboard(e) {
 if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || $('info').open) return;
 const key=e.key, focused=e.target;
 if (key==='Escape') {
  if (document.body.classList.contains('open')) drawer(false);
  else if (document.body.classList.contains('big')) big(false);
  else return;
 } else if (focused===$('q')) {
  if (key!=='Enter') return;
  const match=query('.character:not([hidden])');
  if (match) {match.click();$('view').focus()}
 } else if (key==='/') {
  big(false);drawer(true,true);$('q').select();
 } else if (document.body.classList.contains('open') || focused.matches('select,textarea')) return;
 else if (key===' ' && !focused.matches('button,a')) play(!active.playing);
 else if (key==='ArrowLeft' || key==='ArrowRight') step(key==='ArrowRight'?1:-1);
 else if (key.toLowerCase()==='r') $('reset').click();
 else if (key.toLowerCase()==='y') $('face').click();
 else if (/^[iIİı]$/.test(key)) $('bones').click();
 else if (key.toLowerCase()==='b') $('expand').click();
 else if (key==='+' || key==='=') $('near').click();
 else if (key==='-') $('far').click();
 else return;
 e.preventDefault();
}
function init() {
 hydrate();
 put('total',people.length+' karakter · '+total+' hareket');
 put('summary',people.length+' karakterin '+total+' hareketini inceleyebilirsin. Aynı hareket başka bir karakterde varsa seçim korunur. Yürüyüş ve koşu yerinde oynar.');
 put('downloadNote',__LOCAL__
  ? 'Seçtiğin model Hareket klasöründen açılır. GLB indir, karakterin iskeletini ve tüm hareketlerini yüksek çözünürlüklü dokularla verir.'
  : __ARCHIVE__
  ? 'GLB indir, seçili karakterin iskeletini ve tüm hareketlerini yüksek çözünürlüklü dokularla verir. Arşivi açarken GLB klasörünü bu sayfanın yanında tut.'
  : 'GLB indir, seçili karakterin bu sayfada kullanılan hafif modelini, iskeletini ve tüm hareketlerini verir. Modeli açacak uygulama Meshopt sıkıştırmasını desteklemeli.');
 name($('bones'),'İskelet');
 $('bones').title='İskelet (İ)';
 $('expand').title='Büyük görünüm (B)';
 name($('download'),'GLB indir');
 menu();play(active.playing);
 $('q').oninput=filter;
 $('clear').onclick=() => {$('q').value='';filter();$('q').focus()};
 $('browse').onclick=() => drawer(true);
 $('closeShelf').onclick=$('shade').onclick=() => drawer(false);
 mobile.addEventListener('change',() => {drawer(false);reveal()});
 $('help').onclick=() => $('info').showModal();
 $('close').onclick=() => $('info').close();
 $('info').onclick=e => {
  if (e.target!==$('info')) return;
  const b=$('info').getBoundingClientRect();
  if (e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) $('info').close();
 };
 $('retry').onclick=()=>choose(choice.id,choice.clip,choice.focus);
 $('bones').onclick=()=>inspect(!active.bones);
 $('face').onclick=()=>portrait(!active.focus);
 $('expand').onclick=()=>big(!document.body.classList.contains('big'));
 for (const id of ['reset','front','side','back']) $(id).onclick=() => {stage?.rig.pose(id);redraw()};
 $('near').onclick=()=>stage?.rig.magnify(1.2);
 $('far').onclick=()=>stage?.rig.magnify(1/1.2);
 $('selector').onchange=e=>switchClip(e.target.value);
 $('play').onclick=()=>play(!active.playing);
 $('rewind').onclick=()=>seek(0,false);
 $('repeat').onclick=()=>press($('repeat'),active.loop=!active.loop);
 $('rate').onchange=e=>{active.speed=Number(e.target.value);last=0};
 $('time').oninput=e=>seek(e.target.valueAsNumber);
 $('time').onpointerdown=()=>play(false);
 window.addEventListener('keydown',keyboard);
 window.addEventListener('hashchange',hash);
 window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',() => {
  cancelAnimationFrame(request);request=last=0;redraw();
 });
 $('view').addEventListener('webglcontextlost',e => {
  e.preventDefault();
  cancelAnimationFrame(request);request=last=0;
  alertUser('Görüntü bağlantısı kesildi. Ekran yenileniyor…');
 });
 $('view').addEventListener('webglcontextrestored',() => location.reload());
 new ResizeObserver(resize).observe(Studio);
 hash();
}
init();
