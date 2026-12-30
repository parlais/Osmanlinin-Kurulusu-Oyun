'use strict';
(()=>{
const $=id=>document.getElementById(id),put=(id,v)=>$(id).textContent=v;
const {kadro,sahne,donem,varlik,toplam,ucBoyut}=JSON.parse($('positions').textContent);
const norm=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ı','i');
const words=s=>norm(s).split(/[\s'’‐‑–—-]+/).filter(Boolean);
const labels=Object.fromEntries(Object.entries(sahne).map(([m,s])=>[m,norm(s.ad+' '+s.baslik)]));
const format=n=>n.toLocaleString('tr-TR',{maximumFractionDigits:1});
const personFor=Object.fromEntries(Object.entries(kadro).map(([k,x])=>[x.oyun,k]));
const el=(tag,attrs={})=>Object.assign(document.createElement(tag),attrs);
const svg=(tag,attrs={},parent=$('map'))=>{
  const a=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))a.setAttribute(k,v);
  parent.append(a);return a;
};
const circle=(g,cx,cy,r,fill,opt={})=>svg('circle',{cx,cy,r,fill,...opt},g);
const rect=(g,w,h,fill,opt={})=>svg('rect',{x:-w/2,y:-h/2,width:w,height:h,fill,...opt},g);
const txt=(g,content,x,y,size,attrs={})=>{
  const t=svg('text',{x,y,'font-size':size,'text-anchor':'middle',...attrs},g);
  t.textContent=content;return t;
};
const setPhoto=(node,code)=>{
   const m=kadro[code];node.replaceChildren();
   if(m.kart)node.append(el('img',{alt:'',src:'data:image/webp;base64,'+m.kart,loading:'lazy'}));
   else node.textContent=code;
};
let selected='K31',site='',anchor='',visible=[];
const map=$('map'),search=$('findPerson'),list=$('list'),info=$('tip');
const people=Object.keys(kadro).sort((a,b)=>Number(!!kadro[b].kart)-Number(!!kadro[a].kart)||a.localeCompare(b));
for(const k of people){
 const p=kadro[k],label=el('span'),b=el('button',{id:'item-'+k});
 const title=el('strong',{textContent:p.ad}),portrait=el('span',{className:'icon'});
 setPhoto(portrait,k);
 label.append(title,el('small',{textContent:k+' · '+p.rol}));
 b.append(portrait,label);
 b.onclick=()=>show(k,b.dataset.scene);
 list.append(b);
}
function filter(){
 // İki basamaklı kişi kodu, örneğin 31, sahne tarihindeki 1331 ile eşleşmesin.
 const q=words(search.value).map(t=>/^(0[1-9]|[1-3]\d|4[0-2])$/.test(t)?'k'+t:t);
 visible=people.filter(k=>{
   const p=kadro[k],b=$('item-'+k),key=words(k+' '+p.ad),role=norm(p.rol);
   const place=q.filter(t=>!key.some(w=>w.startsWith(t))&&!role.includes(t));
   const scene=place.length?p.yer.find(m=>place.every(t=>labels[m].includes(t))):'';
   b.dataset.scene=scene||'';
   b.hidden=scene===undefined;
   return !b.hidden;
 });
 $('empty').hidden=!!visible.length;
 put('total',q.length?visible.length+' eşleşme':people.length+' kişi · '+Object.keys(sahne).length+' sahne · '+toplam+' konum');
}
search.oninput=filter;
search.onkeydown=e=>{if(e.key==='Enter'&&visible[0])$('item-'+visible[0]).click()};
$('clear').onclick=()=>{search.value='';filter();search.focus()};
function showTip(g,x,z,lab){
 g.onpointerenter=()=>{
  info.textContent=lab;info.style.left=Math.min(74,Math.max(26,50+100*x/64))+'%';
  info.style.top=Math.min(96,Math.max(15,47+100*z/52))+'%';info.hidden=false;
 };
 g.onpointerleave=()=>info.hidden=true;
}
function color(id){
 if(['fort','gate','tower','wall','rumeli-fort','izmit-castle','bursa-citadel','theodosian-gate','iznik-gate'].includes(id))return '#9a7d66';
 if(['mosque','green-imaret','suleymaniye','hagia-sophia','imaret','school','bath','library'].includes(id))return '#728d81';
 return '#c18759';
}
function draw(place){
 const s=sahne[site];map.replaceChildren();info.hidden=true;
 map.setAttribute('aria-label',s.ad+' · '+kadro[selected].ad+' konumları');
 const paper={winter:'#e2e6df',coast:'#f1e7d4',steppe:'#efe0bd',forest:'#ebe4cd',marsh:'#dee0c4',mediterranean:'#f2e3c6',desert:'#f4dbaa'}[s.iklim]||'#eee4d1';
 rect(map,64,52,paper);
 // Beş metrelik ince ızgara, kuzey yukarı. Oyun sahnesinde +Z güneye uzanır.
 for(let x=-30;x<=30;x+=5)svg('line',{x1:x,x2:x,y1:-26,y2:26,stroke:'#887e58','stroke-width':.045,opacity:.32});
 for(let z=-25;z<=25;z+=5)svg('line',{x1:-32,x2:32,y1:z,y2:z,stroke:'#887e58','stroke-width':.045,opacity:.32});
 for(const poly of s.su){
  const points=poly.map(k=>k.join(',')).join(' ');
  svg('polygon',{points,fill:'#8dbdc4',stroke:'#fdf7dc','stroke-width':.63});
  svg('polygon',{points,fill:'none',stroke:'#528f98','stroke-width':.12});
 }
 for(const [ink,extra] of [['#cfb994',.33],['#fffae7',0]]){
   s.yol.forEach((poly,i)=>{
    svg('polyline',{points:poly.map(k=>k.join(',')).join(' '),stroke:ink,fill:'none','stroke-width':s.en[i]+extra,'stroke-linecap':'round','stroke-linejoin':'round'});
   });
 }
 const labels=[];
 const rank={cevre:0,mekan:1,esya:2,kadro:3};
 const rows=[...s.konum].sort((a,b)=>(rank[a[5]]-rank[b[5]])||Number(a[7]===anchor)-Number(b[7]===anchor));
 for(const [id,x,z,yaw,size,layer,group,uid] of rows){
    const [name,width,depth]=varlik[id],w=width*size,d=depth*size,deg=-yaw*180/Math.PI;
    const g=svg('g',{transform:'translate('+x+' '+z+')'}),item=svg('g',{transform:'rotate('+deg+')'},g);
    if(layer==='cevre'){
      const tree=['oak','pine','cypress','olive','palm','snow-pine','bush'].includes(id);
      const c=tree?(id==='bush'?'#98a17a':'#7c9574'):id==='wheat'?'#d6b366':'#baa58a';
      circle(item,.13,.21,w*.45,'#675b4325');circle(item,0,0,w*.45,c);
      if(tree)circle(item,-.11,-.18,w*.31,'#fff9c937');
    }else if(layer==='mekan'){
      const c=color(id);
      rect(item,w,d,'#67412142',{rx:.33,transform:'translate(.16 .28)'});
      rect(item,w,d,c,{rx:.2,stroke:'#795c43','stroke-width':.11});
      rect(item,w*.84,d*.77,'none',{rx:.08,stroke:'#fff2c2','stroke-width':.09,opacity:.89});
      if(['tower','watchtower','fountain','well','mill','galata','mosque','suleymaniye','hagia-sophia'].includes(id)){
         const r=Math.min(w,d)*.29;
         circle(item,0,0,r,'#ffffff25',{stroke:'#ffefc4','stroke-width':.12});
         circle(item,0,0,r*.33,'#fff2c7');
      }else{
         svg('path',{d:'M'+(-w*.39)+',0H'+w*.39,stroke:'#755439','stroke-width':.13,opacity:.65},item);
      }
      if(w>=5&&d>=3&&id!=='wall')labels.push({x,z,name,score:w*d});
    }else if(layer==='esya'){
      rect(item,Math.max(.41,w*.83),Math.max(.41,d*.83),'#a48966',{rx:.12,opacity:.72,stroke:'#705938','stroke-width':.085});
    }else{
      const who=personFor[id],active=uid===anchor,same=selected===who;
      const ink=same?'#b04423':'#1b544a';
      const pt=svg('g',{'role':'button','aria-label':name+' · '+group,'tabindex':'0'},g);
      circle(pt,0,0,1.36,'transparent');
      if(active)circle(pt,0,0,1.68,'#fff5e4db',{stroke:ink,'stroke-width':.17});
      svg('path',{d:active?'M-.57,1.08 L0,2.36 L.57,1.08 Z':'M-.32,.63 L0,1.32 L.32,.63 Z',fill:ink,transform:'rotate('+deg+')'},pt);
      circle(pt,0,0,active?1.14:same?.9:.66,ink,{stroke:'#ffffeb','stroke-width':.18});
      if(active)circle(pt,0,0,.32,'#fff4c8');
      pt.onclick=()=>show(who,site,uid);
      pt.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pt.onclick()}};
    }
    if(layer!=='cevre')showTip(g,x,z,name);
 }

 const used=[[place[1]-2.6,place[2]-2.6,place[1]+2.6,place[2]+2.6]];
 const points=rows.filter(r=>r[5]==='kadro');
 const names=new Set();
 for(const {x,z,name} of labels.sort((a,b)=>b.score-a.score)){
   if(names.has(name)||names.size>=6||name.length>24)continue;
   const w=.344*name.length+.7;
   const left=x-w,right=x+w,top=z-.99,bottom=z+1.13;
   if(left< -31.5||right>31.5||top< -25||bottom>24.5)continue;
   if(used.some(([l,t,r,b])=>l<right+.6&&t<bottom+.8&&r>left-.6&&b>top-.8))continue;
   if(points.some(r=>r[1]+.8>left&&r[1]-.8<right&&r[2]+.9>top&&r[2]-.9<bottom))continue;
   const tag=svg('g',{transform:'translate('+x+' '+z+')','pointer-events':'none'});
   rect(tag,w*2,2.2,'#fff9ecf2',{rx:.48,stroke:'#9d765d','stroke-width':.06});
   txt(tag,name,0,.39,1.13,{fill:'#3e4334','font-weight':650,'textLength':(w*2-1.05).toFixed(2),'lengthAdjust':'spacingAndGlyphs'});
   used.push([left,top,right,bottom]);names.add(name);
 }
}
function show(k,scene,point){
   if(!kadro[k])k=people[0];
   const p=kadro[k],sites=p.yer;
   selected=k;site=sites.includes(scene)?scene:sites[0];
   const current=sahne[site],index=sites.indexOf(site);
   const places=current.konum.filter(x=>x[0]===p.oyun);
   const place=places.find(x=>x[7]===point)||places[0];
   anchor=place[7];
   if(!visible.includes(k)){search.value='';filter()}
   people.forEach(i=>$('item-'+i).setAttribute('aria-pressed',i===k?'true':'false'));
   const chosen=$('item-'+k);
   if(list.scrollWidth>list.clientWidth+4)list.scrollLeft=chosen.offsetLeft-list.offsetLeft-5;
   else if(chosen.offsetTop-list.offsetTop<list.scrollTop||chosen.offsetTop-list.offsetTop+chosen.clientHeight>list.scrollTop+list.clientHeight)
     list.scrollTop=chosen.offsetTop-list.offsetTop-8;
   put('tag',k+' · '+p.rol);put('who',p.ad);
   put('story',p.islev||'Bu birim '+sites.length+' sahnede yer alıyor.');
   setPhoto($('portrait'),k);
   $('face').parentElement.hidden=!p.kart;
   $('face').href='Kadro.html#'+k+'/face';$('move').href='Kadro.html#'+k+'/move';
   put('mission','Görev '+current.gorev);
   put('scene',current.ad);
   put('count',(index+1)+' / '+sites.length);
   $('count').parentElement.hidden=sites.length===1;
   const locations=$('locations');locations.replaceChildren();
   for(const id of sites){
     const sub=sahne[id];
     locations.append(el('option',{value:id,textContent:sub.gorev+' · '+sub.ad,selected:id===site}));
   }
   const [era,dates]=donem[current.donem];
   put('period',era);put('date',dates);put('missionName',current.hikaye);
   $('copies').hidden=places.length===1;
   const copy=$('copy');copy.replaceChildren();
   places.forEach((row,i)=>copy.append(el('option',{textContent:(i+1)+' · '+row[6],value:row[7],selected:row[7]===anchor})));
   const [,x,z,yaw,,,group]=place;
   put('area',group);
   const direction=['Güney','Güneydoğu','Doğu','Kuzeydoğu','Kuzey','Kuzeybatı','Batı','Güneybatı'][(Math.round(yaw*4/Math.PI)%8+8)%8];
   put('point','X '+format(x)+' m  ·  Z '+format(z)+' m  ·  '+direction);
   // Eşit uzaklıkta duran iki nesne için kaynaktaki sıralamayı koru.
   const landmarks=current.konum.filter(r=>['mekan','esya'].includes(r[5])).map(r=>[varlik[r[0]][0],Math.hypot(r[1]-x,r[2]-z)]).sort((a,b)=>Math.round(a[1]*1e6)-Math.round(b[1]*1e6));
   const nearest=$('near');nearest.replaceChildren();
   const seen=new Set();
   for(const [name,dist] of landmarks){
     if(seen.has(name))continue;
     const li=el('li');
     li.append(el('span',{textContent:name}),el('em',{textContent:format(dist)+' m'}));
     nearest.append(li);seen.add(name);
     if(seen.size===3)break;
   }
   const other=$('others');other.replaceChildren();
   for(const n of new Set(current.konum.filter(row=>row[5]==='kadro'&&row[0]!==p.oyun).map(row=>personFor[row[0]]))){
      const b=el('button',{textContent:kadro[n].ad});
      b.onclick=()=>show(n,site);
      other.append(b);
   }
   $('othersTitle').hidden=!other.childElementCount;
   draw(place);
   const target='#'+[k,site,anchor].join('/');
   $('city').hidden=!p.kart||!ucBoyut;
   $('city').href='Kadro.html#'+[k,'place',site,anchor].join('/');
   if(location.hash!==target)history.replaceState(null,'',target);
}
function step(di){
 const sites=kadro[selected].yer;
 show(selected,sites[(sites.indexOf(site)+di+sites.length)%sites.length]);
}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
$('locations').onchange=e=>show(selected,e.target.value);
$('copy').onchange=e=>show(selected,site,e.target.value);
function open(){
 const [id,key,spot]=location.hash.slice(1).split('/');
 show(Object.hasOwn(kadro,id)?id:'K31',key,spot);
}
filter();open();window.addEventListener('hashchange',open);
})();
