(()=>{
'use strict';
const $=id=>document.getElementById(id);
const el=(name,props={})=>Object.assign(document.createElement(name),props);
const norm=s=>s.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i');
const words=s=>norm(s).split(/[\s'’‐‑–—-]+/).filter(Boolean);
const {records,hd}=JSON.parse($('data').textContent);
const names=['Yuz','Yuz-Capraz','Yuz-Profil','On','Sol','Arka','Sag'];
const titles=['Önden','Çapraz','Profil','Ön','Sol','Arka','Sağ'];
const file=(k,n)=>'Cizimler/'+k+'/'+names[n]+'.png';
const all=new Map(records.map(r=>[r.code,r]));
const cards=records.map(r=>{
 const item=el('button',{id:'entry-'+r.code});
 const pic=el('span',{className:'icon'});
 pic.append(el('img',{alt:'',src:'data:image/webp;base64,'+r.badge}));
 const text=el('span');
 text.append(el('strong',{textContent:r.name}),el('small',{textContent:r.code+' · '+(r.job||r.tag)}));
 item.append(pic,text);
 item.onclick=()=>select(r);
 $('list').append(item);
 return {item,r,key:words([r.code,r.code.slice(1),r.name].join(' ')),role:norm([r.job,r.tag].join(' '))};
});
let active,filtered=records,mode='all',number=0;
function revise(){
 const q=words($('query').value);
 filtered=cards.filter(({item,key,role})=>{
    item.hidden=!q.every(t=>key.some(w=>w.startsWith(t))||role.includes(t));
    return !item.hidden;
 }).map(c=>c.r);
 $('total').textContent=filtered.length===records.length?records.length+' kişi · '+records.length*7+' çizim':filtered.length+' eşleşme';
 $('empty').hidden=filtered.length>0;
 count();
}
function count(){
 const n=filtered.indexOf(active);
 $('switch').hidden=n<0||filtered.length<2;
 $('pos').textContent=(n+1)+' / '+filtered.length;
}
function reset(){
 $('query').value='';revise();
}
$('clear').onclick=reset;
$('query').oninput=revise;
$('query').onkeydown=e=>{
 if(e.key==='Enter'&&filtered.length){select(filtered[0]);$('query').blur()}
 if(e.key==='Escape')reset();
};
function choose(group){
 mode=group;
 for(const b of document.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(b.dataset.tab===mode));
 $('face').hidden=group==='body';$('body').hidden=group==='face';
}
function showActive(){
 if(!active||!filtered.includes(active))return;
 const list=$('list'),item=$('entry-'+active.code);
 const a=list.getBoundingClientRect(),b=item.getBoundingClientRect();
 if(b.bottom>a.bottom||b.top<a.top)list.scrollTop+=b.top-a.top-(a.height-b.height)/2;
 if(b.right>a.right||b.left<a.left)list.scrollLeft+=b.left-a.left-(a.width-b.width)/2;
}
for(const event of ['load','resize','pageshow'])window.addEventListener(event,()=>requestAnimationFrame(showActive));
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>choose(b.dataset.tab);
function select(row){
 const k=row.code;
 if(!filtered.includes(row))reset();
 active=row;
 $('warn').hidden=true;
 $('code').textContent=k+' · '+row.tag;
 $('name').textContent=row.name;
 $('note').textContent=[row.job,row.height+' cm',row.note].filter(Boolean).join(' · ');
 $('site').href='Yerlesim.html#'+k;
 $('hd').href='Kadro.html#'+k+'/face';
 $('hd').hidden=!hd.includes(k);
 for(const c of cards)c.item.setAttribute('aria-pressed',String(c.r===row));
 showActive();
 requestAnimationFrame(showActive);
 $('face').replaceChildren();$('body').replaceChildren();
 for(let n=0;n<names.length;n++){
    const btn=el('button',{title:row.name+' · '+titles[n]+' görünüşünü aç'});
    const img=el('img',{alt:row.name+' · '+(n<3?'Portre':'Tam boy')+' · '+titles[n],decoding:'async'});
    const cap=el('span'),dims=el('small');
    cap.append(el('b',{textContent:titles[n]}),dims);
    img.onload=()=>dims.textContent=img.naturalWidth+' × '+img.naturalHeight;
    img.onerror=()=>{if(active===row)$('warn').hidden=false};
    img.src=file(k,n);
    btn.onclick=()=>open(n);btn.append(img,cap);
    $(n<3?'face':'body').append(btn);
 }
 count();
 if(location.hash!=='#'+k)history.replaceState(null,'','#'+k);
}
function step(change){
 if(filtered.length<2||!filtered.includes(active))return;
 select(filtered[(filtered.indexOf(active)+filtered.length+change)%filtered.length]);
}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
function zoom(on,at){
 const panel=$('print'),image=$('image');
 panel.classList.toggle('big',on);
 $('zoom').setAttribute('aria-pressed',String(on));
 $('zoom').textContent=on?'Sığdır':'1:1';
 if(on){
   const [x,y]=at||[.5,.48];
   panel.scrollLeft=x*image.naturalWidth-panel.clientWidth/2;
   panel.scrollTop=y*image.naturalHeight-panel.clientHeight/2;
 }
}
function open(n){
 number=n;
 const k=active.code;
 zoom(false);
 $('heading').textContent=active.name+' · '+titles[n];
 $('image').alt=$('heading').textContent;
 $('image').src=file(k,n);$('save').href=file(k,n);
 $('save').download=k+'-'+names[n]+'.png';
 if(!$('full').open)$('full').showModal();
}
function move(n){
 const ids=mode==='face'?[0,1,2]:mode==='body'?[3,4,5,6]:[0,1,2,3,4,5,6];
 open(ids[(ids.indexOf(number)+n+ids.length)%ids.length]);
}
$('go-left').onclick=()=>move(-1);$('go-right').onclick=()=>move(1);
$('back').onclick=()=>$('full').close();
$('zoom').onclick=()=>zoom(!$('print').classList.contains('big'));
$('image').onclick=e=>{
 const a=e.currentTarget,r=a.getBoundingClientRect();
 const s=Math.min(r.width/a.naturalWidth,r.height/a.naturalHeight);
 zoom(!$('print').classList.contains('big'),[.5+(e.clientX-r.left-r.width/2)/(s*a.naturalWidth),.5+(e.clientY-r.top-r.height/2)/(s*a.naturalHeight)]);
};
window.addEventListener('keydown',e=>{
 if(e.target===$('query')||e.altKey||e.ctrlKey||e.metaKey)return;
 const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
 if(!d)return;
 if($('full').open){if($('print').classList.contains('big'))return;move(d)}
 else step(d);
 e.preventDefault();
});
function start(){select(all.get(location.hash.slice(1))||all.get('K31')||records[0])}
window.addEventListener('hashchange',start);revise();start();
})();
