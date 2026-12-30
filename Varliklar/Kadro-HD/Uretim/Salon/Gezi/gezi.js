'use strict';
(()=>{
const $=id=>document.getElementById(id);
const make=(tag,txt,cls='')=>{const el=document.createElement(tag);el.className=cls;if(txt!=null)el.textContent=txt;return el};
const put=(id,txt)=>$(id).textContent=txt;
const fmt=v=>v.toLocaleString('tr-TR',{maximumFractionDigits:1});
const data=JSON.parse($('info').textContent),cities=data.atlas.cities;
const sorted=cities.slice().sort((a,b)=>a.name.localeCompare(b.name,'tr'));
const byId=new Map(cities.map(c=>[c.id,c])),allScenes=Object.values(data.scenes),people=data.actors;
const fileSize=v=>fmt(v/1e6)+' MB';
const parts=m=>[m,m.ikinci].filter(Boolean);
const jobs=c=>allScenes.filter(m=>parts(m).some(q=>q.harita===c.id));
const byCity=(m,c)=>parts(m).find(r=>r.harita===c.id);
const key=v=>String(v.year)+(v.inset?'i':'');
const title=v=>v.date+' · '+v.label;
const option=(p,label,val)=>p.add(new Option(label,val));
const first=(c,year)=>c.views.find(v=>v.year===Number(year)&&!v.inset)||c.views.find(v=>v.year===Number(c.preferred))||c.views[0];
const file=(node,item)=>{node.href=item.file;node.download=item.file.split('/').pop();node.title='Animasyonsuz çevre modeli · '+item.title;
 (node.querySelector('span')||node).textContent='GLB · '+fileSize(item.size)};
const mark=(link,flag)=>{link.setAttribute('aria-pressed',String(flag))};
const coord=v=>v.map((x,i)=>x.toLocaleString('tr-TR',{minimumFractionDigits:4,maximumFractionDigits:4})+'° '+(i?'D':'K')).join('  ·  ');
const atlasUrl=q=>'Sehirler.html#'+q;
const svgArrow=()=>$('spotLink').querySelector('svg').cloneNode(true);
const jump=(label,href)=>{const a=make('a',label,'textLink');a.href=href;a.append(svgArrow());return a};
const change=(label,onClick,cls)=>{const b=make('button',label,cls);b.type='button';b.onclick=onClick;return b};
const here=(which='columns')=>document.querySelector('.'+which).scrollIntoView({block:'start'});
const level={'konum':'Konum','yaklaşık':'Yaklaşık','temsili':'Temsili'};
let city,view,point,chapter,map,near=[];
function sync(){
 const path=[city.id,key(view),point?.id||'-',chapter?.id||'-'].map(encodeURIComponent).join('/');
 const url='#'+path;
 if(location.hash!==url)history.replaceState(null,'',url);
 document.title=city.name+' · '+view.date+' · Beylikten Cihana';
}
function showStop(id){
 const group=$('stopText'),t=city.places[id];
 const shown=t&&Object.hasOwn(view.links,id);
 point=shown?t:null;group.hidden=!shown;
 if(shown){
   $('stop').value=id;
   put('stopNote',t.note);
   put('confidence',level[t.accuracy]);$('confidence').dataset.type=t.accuracy;
   put('modelKind',t.model?'3B yapı veya alan':'Harita işareti');
   $('spotLink').href=view.links[id];
   $('sources').open=false;
   const box=$('sourceList');
   const lines=make('p',coord(t.point),'geo');
   const acc={'konum':'İşaret bilinen konumu gösterir. Yapının dönem biçimi yorum içerir.','yaklaşık':'Belge veya tarifle daraltılmış çevre. Kesin parsel bilinmiyor.','temsili':'İşaret olayın veya yapının okunması için seçildi. Kesin konum bilinmiyor.'};
   box.replaceChildren(lines,make('p',acc[t.accuracy]));
   t.sources.forEach(k=>{
     const s=city.sources[k];if(!s)return;
     const a=make(s.url?'a':'strong',s.title);
     if(s.url){a.href=s.url;a.target='_blank';a.rel='noopener noreferrer'}
     box.append(a);if(s.note)box.append(make('p',s.note));
   });
 }
}
function showScene(id){
 const m=near.find(q=>q.id===id)||near[0];chapter=m;
 $('chapter').hidden=$('scene').hidden=!m;
 if(!m)return;
 const focus=byCity(m,city);
 $('scene').value=m.id;
 const role=m.oynanir?'Ana sefer bağlantısı':'Atölye sahnesi';
 const same=focus.kesit===view.year&&!view.inset;
 const date=first(city,focus.kesit)?.date||String(focus.kesit);
 const band=$('relation');
 band.replaceChildren(make('span',role,'flag'),make('span',focus.kent+' · '+date+' · '+focus.yer));
 if(!same)band.append(change('Görevin dönemini aç',()=>{selectMission(m,focus);here()},'actionLite'));
 if(m.ikinci){
   const alt=focus===m?m.ikinci:m;
   band.append(change('Diğer merkez · '+alt.kent,()=>{selectMission(m,alt);here()},'actionLite'));
 }
 const details=$('mission');
 const down=make('a',null,'file');file(down,m);
 details.replaceChildren(jump('Görev sahnesini aç',atlasUrl(m.query)),jump('Dönem odağı',atlasUrl(focus.maket+'&gaze=1')),down);
 const list=$('cast');list.replaceChildren();
 for(const [code,positions] of Object.entries(m.actors)){
   const actor=people[code];
   const a=make('a',null,'person');
   a.href='Kadro-HD/Kadro.html#'+[code,'place',m.id,positions[0]].join('/');
   const image=new Image();image.alt='';image.src='data:image/webp;base64,'+actor.img;
   const desc=make('span');desc.append(make('strong',actor.name),make('small',code+' · '+(positions.length>1?positions.length+' konum':'3B sahne')));
   a.append(image,desc,svgArrow());list.append(a);
 }
 if(!list.children.length)list.append(make('p','Bu görevde yerleştirilmiş bir kadro üyesi yok.'));
}
function showPeriod(id){
 const p=data.periods.find(row=>row.id===id);
 $('period').value=id;
 const choices=allScenes.filter(m=>m.period===id),box=$('chapters');
 put('periodCount',choices.length+' görev sahnesi');
 $('periodLink').href=atlasUrl(p.query);file($('periodFile'),p);
 box.replaceChildren();
 for(const m of choices){
   const b=change(null,()=>{selectMission(m);here()},'routeItem');
   const anchors=parts(m).map(part=>part.kent).join(' · ');
   const body=make('span');body.append(make('strong',m.gorev),make('small',anchors));
   const arrow=svgArrow();
   b.append(make('span',m.bolum),body,arrow);
   if(chapter===m)b.setAttribute('aria-current','true');
   box.append(b);
 }
}
function setView(v,desired='',mission=''){
 view=v;
 $('year').value=key(view);
 put('cityNote',view.note||city.note);
 const ids=Object.keys(view.links),select=$('stop');
 put('points','Tarihî duraklar · '+ids.length);
 select.replaceChildren();select.hidden=!ids.length;
 for(const id of ids)option(select,city.places[id].name,id);
 showStop(ids.includes(desired)?desired:ids.includes(view.focus)?view.focus:ids[0]);
 $('cityLink').href=view.url;file($('cityFile'),view);
 near=jobs(city);
 const target=near.find(m=>m.id===mission)||near.find(m=>m.id===v.scene&&byCity(m,city).kesit===v.year)||
   near.find(m=>byCity(m,city).kesit===v.year)||near.find(m=>m.id===v.scene)||near[0];
 $('scene').replaceChildren();
 for(const m of near)option($('scene'),m.bolum+' · '+m.gorev,m.id);
 showScene(target?.id);showPeriod(target?.period||data.periods[0].id);
 sync();
 for(const b of $('quick').children)mark(b,b.dataset.id===city.id&&b.dataset.year===key(v));
}
function selectCity(c,v=null,focus='',job=''){
 city=c;
 $('city').value=c.id;put('cityTitle',c.name);
 put('count',c.views.length+' görünüm');
 put('sceneTitle',c.name+' · Görevler ve kişiler');
 $('year').replaceChildren();
 for(const item of c.views)option($('year'),title(item),key(item));
 setView(v||first(c,c.preferred),focus,job);
 map.place(c.id);put('coord',coord(c.center));
}
function selectMission(m,link=m){
 const c=byId.get(link.harita);
 selectCity(c,first(c,link.kesit),link.odak,m.id);
}
function restore(){
 let bits=[];try{bits=location.hash.slice(1).split('/').map(decodeURIComponent)}catch{}
 const c=byId.get(bits[0])||byId.get('bursa');
 const v=c.views.find(t=>key(t)===bits[1])||first(c,bits[0]===c.id?c.preferred:1326);
 selectCity(c,v,bits[2],bits[3]);
}
$('city').onchange=e=>selectCity(byId.get(e.target.value));
$('year').onchange=e=>setView(city.views.find(v=>key(v)===e.target.value));
$('stop').onchange=e=>{showStop(e.target.value);sync()};
$('scene').onchange=e=>{showScene(e.target.value);showPeriod(chapter.period);sync()};
$('period').onchange=e=>showPeriod(e.target.value);
for(const c of sorted)option($('city'),c.name,c.id);
for(const p of data.periods)option($('period'),p.title,p.id);
for(const [id,year] of [['sogut',1280],['bursa',1326],['edirne',1402],['istanbul',1453],['kahire',1517],['viyana',1529]]){
 const c=byId.get(id);if(!c)continue;
 const v=first(c,year),b=change(c.name+' '+v.date,()=>selectCity(c,v),'quickLink');
 b.dataset.id=id;b.dataset.year=key(v);$('quick').append(b);
}
put('credit',data.credit);
map=harita(data.base,cities,id=>selectCity(byId.get(id)));
restore();
window.addEventListener('hashchange',restore);
const q=$('query'),results=$('results'),entries=[];
const norm=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ı','i').replace(/['’]/gu,'');
function entry(label,meta,action,extra=''){
 entries.push({label,meta,action,key:norm([label,meta,extra].join(' ')),short:norm(label)});
}
for(const c of sorted){
 entry(c.name,'Yer · '+c.views.length+' görünüm',()=>selectCity(c),c.id);
 for(const p of Object.values(c.places)){
   const list=c.views.filter(v=>Object.hasOwn(v.links,p.id));
   if(!list.length)continue;
   const match=list.find(v=>v.year===c.preferred)||list[0];
   entry(p.name,c.name+' · '+match.date+' · '+level[p.accuracy],()=>selectCity(c,match,p.id),p.id);
 }
}
for(const m of allScenes)entry(m.gorev,'Görev '+m.bolum+' · '+m.ad,()=>selectMission(m),m.bolum);
for(const [code,p] of Object.entries(people)){
 const matches=allScenes.filter(m=>m.actors[code]);
 entry(p.name,'Kadro · '+code+' · '+matches.length+' sahne',()=>{location.href='Kadro-HD/Yerlesim.html#'+code},code);
}
let index=-1;
function dismiss(){results.hidden=true;q.setAttribute('aria-expanded','false');q.removeAttribute('aria-activedescendant');index=-1}
function highlight(n){
 const opts=results.children;if(!opts.length)return;
 index=(n+opts.length)%opts.length;
 Array.from(opts).forEach((b,i)=>b.setAttribute('aria-selected',String(i===index)));
 q.setAttribute('aria-activedescendant',opts[index].id);
 opts[index].scrollIntoView({block:'nearest'});
}
function search(){
 const needle=norm(q.value.trim());
 if(!needle){dismiss();return}
 const terms=needle.split(/\s+/);
 const score=e=>e.short===needle?0:e.short.startsWith(needle)?1:e.short.includes(needle)?2:3;
 const found=entries.filter(e=>terms.every(t=>e.key.includes(t))).sort((a,b)=>score(a)-score(b));
 results.replaceChildren();index=-1;q.removeAttribute('aria-activedescendant');
 put('matches',found.length+' sonuç');
 for(const item of found.slice(0,60)){
    const b=make('div');b.id='result-'+results.children.length;b.setAttribute('role','option');
    b.append(make('span',item.label),make('small',item.meta));
    b.onmousedown=e=>e.preventDefault();
    b.onclick=()=>{q.value='';dismiss();item.action()};results.append(b);
 }
 if(!found.length)results.append(make('p','Eşleşme yok. Şehir, durak, kişi veya bölüm kodu deneyebilirsin.'));
 if(found.length>60)results.append(make('p','İlk 60 sonuç. Daha fazla harf yazarak daraltabilirsin.'));
 results.hidden=false;q.setAttribute('aria-expanded','true');
}
q.oninput=search;q.onfocus=search;
q.onkeydown=e=>{
 if(e.isComposing)return;
 if(e.key==='Escape'){dismiss();return}
 if(results.hidden||!results.querySelector('[role=option]'))return;
 const count=results.querySelectorAll('[role=option]').length;
 if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();highlight(e.key==='ArrowDown'?(index+1)%count:index<=0?count-1:index-1);
 }else if(e.key==='Enter'){e.preventDefault();results.children[Math.max(0,index)].click()}
};
document.addEventListener('pointerdown',e=>{if(!q.parentElement.parentElement.contains(e.target))dismiss()});
document.addEventListener('focusin',e=>{if(e.target!==q)dismiss()});
document.body.dataset.ready='yes';
})();
