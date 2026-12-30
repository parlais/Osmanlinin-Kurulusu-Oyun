import {decimalYear,separation} from './takvim.mjs';
import {Vector3} from 'three';
import {journal} from './okuma.mjs';
const $=id=>document.getElementById(id);
const fmt=(v,n=0)=>v.toLocaleString('tr-TR',{maximumFractionDigits:n});
const overlap=([x,y,w,h],[i,j,t,r])=>x+w+3>i&&x<i+t+3&&y+h+3>j&&y<j+r+3;
const mark={'konum':'','yaklaşık':'approx','temsili':'iconic'};
const legend={'konum':'Bilinen konum','yaklaşık':'Yaklaşık konum','temsili':'Temsilî alan'};
const coord=(v,h)=>fmt(Math.abs(v),5)+'° '+h;
function distanceLabel(map,p){
 const meters=separation(map,map.from,p);
 const rough=[map.from,p].some(m=>m.accuracy!=='konum');
 const step=map.city.regional&&meters>=5000?1000:rough?(meters>800?100:meters>200?25:10):1;
 const rounded=Math.round(meters/step)*step;
 return (rough?'≈ ':'')+(rounded>=1000?fmt(rounded/1000,rough?1:2)+' km':fmt(rounded)+' m')
}
function drawDistance(map,p,project){
 const from=map.from,line=$('survey'),reading=$('reading');
 const visible=from&&p&&from!==p;
 line.hidden=reading.hidden=!visible;
 if(!visible)return;
 const [x,y]=project(from.x,from.base??.16,from.z),[a,b]=project(p.x,p.base??.16,p.z);
 const dx=a-x,dy=b-y;
 line.style.cssText='width:'+Math.hypot(dx,dy)+'px;transform:translate('+x+'px,'+(y-1.5)+'px) rotate('+Math.atan2(dy,dx)+'rad)';
 reading.style.left=(x+a)*.5+'px';reading.style.top=(y+b)*.5+'px';
 const text=distanceLabel(map,p);
 if(reading.textContent!==text)reading.textContent=text
}
export function pin(number,p){return '<span class="seal '+mark[p.accuracy]+'">'+number+'</span>'}
export function labelsFor(map){
 const wrap=$('pins');wrap.replaceChildren();
 const labels=[];
 for(const [i,p] of map.places.entries()){
  const target=document.createElement('button');
  target.className='label';target.dataset.place=p.id;
  target.setAttribute('aria-label',p.name+' · '+legend[p.accuracy]);
  target.title=p.name+' · '+legend[p.accuracy];
  target.innerHTML=pin(i+1,p);
  const name=document.createElement('span');name.textContent=p.name;
  const leader=document.createElement('span');leader.className='leader';leader.hidden=true;
  target.append(name);wrap.append(leader,target);
  labels.push({p,target,leader})
 }
 for(const p of map.names){
  const target=document.createElement('i');target.className='waterName';target.textContent=p.name;
  wrap.append(target);labels.push({p,target,water:true})
 }
 for(const entry of labels){
  entry.width=entry.target.offsetWidth;entry.height=entry.target.offsetHeight
 }
 map.labels=labels
}
export function drawLabels(stage,highlight){
 const map=stage.atlas,cam=stage.camera,wrap=$('pins');
 if(!map?.labels)return;
 const width=wrap.clientWidth,height=wrap.clientHeight;
 const position=new Vector3();
 const project=(x,y,z)=>{
  position.set(x,y,z).project(cam);
  return [(position.x+1)*width*.5,(1-position.y)*height*.5]
 };
 const [cx,cy]=project(0,0,0),[nx,ny]=project(0,0,-1);
 const angle=Math.atan2(nx-cx,cy-ny);
 $('needle').style.transform='rotate('+angle+'rad)';
 // Ölçek çubuğu, eğik görünümde dahi yatay kamera yönündeki uzaklıktır.
 const pxPerM=map.scale*width*cam.zoom/(cam.right-cam.left);
 const target=108/pxPerM,order=Math.pow(10,Math.floor(Math.log10(target)));
 const units=([1,2,2.5,5,10].filter(x=>x<=target/order).at(-1)||1)*order;
 $('scaleText').textContent=units>=1000?fmt(units/1000,2)+' km':fmt(units,1)+' m';
 $('scaleBar').style.width=units*pxPerM+'px';
 drawDistance(map,stage.world.labels.get(highlight),project);
 if(wrap.classList.contains('hiddenLabels'))return;
 const bounds=wrap.getBoundingClientRect();
 const avoid=['picker','environment','yearBox','layers','mapKey','tools','detail','full','hide','reading','outlineKey'].map(k=>$(k).getBoundingClientRect()).filter(b=>b.width&&b.height).map(r=>[r.x-bounds.x,r.y-bounds.y,r.width,r.height]);
 function fits(x,y,w,h){
  return Math.min(x,y)>3&&x+w<width-4&&y+h<height-4&&!avoid.some(b=>overlap([x,y,w,h],b))
 }
 const orderBy=p=>p.id===highlight?0:p===map.from||p.id===map.epoch?.focus?1:p.accuracy==='konum'?2:p.accuracy?3:4;
 const list=[...map.labels].sort((a,b)=>orderBy(a.p)-orderBy(b.p));
 const px=width*cam.zoom/(cam.right-cam.left);
 // Yapıların kapladığı alana önce yer ayır. Bir etiket için gerekirse
 // kenarda kısa bir kılavuz çizgisi kullan, yapının üstünü kapatma.
 for(const item of list){
  const p=item.p;
  if(p.plot?.edge&&item.detail!==p.detail){
   item.detail=p.detail;
   const name=p.detail?.name||p.name;
   item.target.lastElementChild.textContent=name;
   item.target.title=name+' · '+legend[p.accuracy];
   item.target.setAttribute('aria-label',item.target.title);
   item.target.classList.remove('dot');
   item.width=item.target.offsetWidth;item.height=item.target.offsetHeight
  }
  if(p.detail){
   const m=p.detail,[x,top]=project(m.x,m.top,m.z),[,bottom]=project(m.x,m.y,m.z);
   const r=m.size*.48*px,b=top-5-r*.37,y=bottom+r*.49;
   Object.assign(item,{x,b,y,r});
   avoid.push([x-r,b,2*r,y-b]);
   continue
  }
  if(p.plot?.edge){
   const outline=p.plot.edge.map(a=>project(...a));
   const xs=outline.map(a=>a[0]),ys=outline.map(a=>a[1]);
   const left=Math.min(...xs),right=Math.max(...xs);
   const b=Math.min(...ys)-3,y=Math.max(...ys)+3,r=(right-left)/2;
   Object.assign(item,{x:left+r,b,y,r});
   avoid.push([left,b,2*r,y-b]);
   continue
  }
  const [x,top]=project(p.x,p.plot?.underground?p.base:p.top??p.base??.06,p.z),[,bottom]=project(p.x,p.base??.1,p.z);
  const r=item.water?0:Math.min(width*.49,Math.max(4,(p.plain&&!p.dot?.22:p.symbolSize*.415)*px));
  const tracing=p.dot&&p.footprint;
  const y=bottom+r*(tracing?1.39:.74),b=top-r*(tracing?1.18:.3);
  Object.assign(item,{x,b,y,r});
  if(!item.water)avoid.push([x-r,b,2*r,y-b]);
 }
 for(const {p,target,leader,width:w,height:h,water,x:a,b,y:v,r} of list){
  const active=p.id===highlight;
  if(!water)target.setAttribute('aria-current',String(active));
  let x=a-w/2,y=b-h-4,visible=false,dot=false;
  if((!p.span||p.span*pxPerM>=w*.93)&&a>-10&&a<width+10&&Math.max(v,b)>0&&Math.min(v,b)<height){
   const mid=(v+b)/2;
   const slots=(W,H,d=6)=>[[a-W/2,b-H-d],[a-W/2,v+d],[a+r+d,mid-H/2],[a-r-W-d,mid-H/2],[a+r+d,b-H-d],[a-r-W-d,b-H-d],[a+r+d,v+d],[a-r-W-d,v+d]];
   const options=water?[[x,b-h/2]]:slots(w,h);
   if(!water&&(active||map.city.regional||p.id===map.epoch?.focus))options.push(...slots(w,h,23),...slots(w,h,43));
   for(const [i,j] of options)if(fits(i,j,w,h)){[x,y]=[i,j];visible=true;break}
   if(!visible&&!water){
    for(const [i,j] of slots(20,20))if(fits(i,j,20,20)){x=i;y=j;visible=dot=true;break}
   }
   if(visible){
    const W=dot?20:w,H=dot?20:h;
    avoid.push([x,y,W,H]);
    if(leader){
     const sx=Math.min(Math.max(a,x+5),x+W-5),sy=Math.min(Math.max(mid,y+4),y+H-4);
     const dx=a-sx,dy=mid-sy,angle=Math.atan2(dy,dx),length=Math.hypot(dx,dy);
     const run=length-Math.min(r*.78/Math.abs(Math.cos(angle)),(v-b)*.42/Math.abs(Math.sin(angle)));
     leader.style.cssText='width:'+Math.max(0,run)+'px;transform:translate('+sx+'px,'+sy+'px) rotate('+angle+'rad)';
    }
   }
  }
  if(leader)leader.hidden=!visible;
  target.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';
  if(water)target.hidden=!visible;
  else{
   target.classList.toggle('on',visible);target.classList.toggle('dot',dot);
   target.tabIndex=visible?0:-1
  }
 }
}
function modelFacts(p,attr){
 const a=p.plot;
 const elevation=p.detail?.altitude??p.altitude;
 const lines=[(p.detail?attr(p.detail.basis)+' ':'')+(Math.abs(elevation)<.5?'Maket zemini deniz seviyesinde.':'Maket zemini yaklaşık '+fmt(elevation)+' m rakımda.')];
 if(a.method!=='point'){
  if(a.method==='source')lines.push('<a class="source" target="_blank" rel="noopener" href="'+attr(a.rule.url)+'">'+attr(a.rule.basis)+' ›</a>');
  if(a.method==='trace')lines.push('Güncel yapı izinin uzun kenarı esas alındı.');
  if(a.method==='estimate')lines.push('Yapının boyutu temsilen seçildi.');
  if(a.aligned)lines.push('Yön, güncel yapı izine göre ayarlandı.');
  if(a.rule.note)lines.push(attr(a.rule.note));
  if(a.underground)lines.push('Sarnıç zeminin altındadır. Burada konum işareti görünür, derinlik temsilîdir.');
  if(a.ky<a.k)lines.push('Yükseklik temsilîdir.');
  for(const ref of a.rule.extra||[])lines.push('<a class="source" target="_blank" rel="noopener" href="'+attr(ref.url)+'">'+attr(ref.title)+' ›</a>');
 }else lines.push('Bu yer yalnızca konum işaretiyle gösterildi.');
 const span=a.method==='point'?'':'<strong>'+(p.detail?attr(p.detail.name):'Yatay uzunluk ≈ '+fmt(a.span,1)+' m')+'</strong>';
 return '<div class="reading">'+span+lines.join(' ')+'</div>'
}
function modelGuide(map,action){
 const {city,miniature,fitCounts:n}=map;
 if(city.regional)return '';
 const mode=action(miniature?'Şehir planına dön':'Arazi maketini aç','terrain','change',miniature?'plan':'relief');
 if(!miniature)return mode;
 const homes=map.hasLots?action(map.dwellings?'Temsilî evleri kaldır':'Temsilî evleri ekle','homes','change','city')+
  '<p class="citation">'+(map.dwellings?map.homeCount+' ev'+(map.stallCount?', '+map.stallCount+' tezgâh':'')+' ve '+map.treeCount+' ağaç gösteriliyor. ':'')+'Ev, tezgâh ve bahçelerin yerleri ve sayıları temsilîdir.</p>':'';
 const stats=[[n.source,'ölçü kaynağı'],[n.trace,'güncel iz'],[n.estimate,'temsilî boyut'],[n.point,'yalnız konum']].filter(([k])=>k).map(([k,what])=>k+' '+what).join(' · ');
 return mode+homes+'<div class="reading"><strong>Yapı ölçüleri</strong>'+stats+'</div>'+
  '<details><summary>Maket nasıl yerleştirildi?</summary><p>Bir GLB birimi bir metredir. Anıtların uzun kenarı, varsa eni ve yüksekliği yapıya göre ayrı ayarlandı. Eksik boyutlar, temel dolguları, sur yüksekliği ve burç aralıkları yorumdur.</p><p>Güncel yükselti verisi, su kenarlarında haritadaki kıyılara uyarlandı. Gösterilen rakım maket zeminine aittir. Tarihî zemin farklı olabilir.</p><a class="source" href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener">Mapzen, USGS ve NOAA ›</a></details>'
}
function tourMenu(map,attr){
 if(!map.tours?.length)return '';
 const tours=map.tours.map(t=>
  '<button class="tourStart" data-tour="'+attr(t.id)+'"><span>'+attr(t.title)+'</span><small>'+t.stops.length+' durak ›</small></button>');
 return '<section class="tourMenu"><b>3B gezi</b>'+tours[0]+(tours.length>1?
  '<details><summary>Diğer geziler ('+(tours.length-1)+')</summary>'+tours.slice(1).join('')+'</details>':'')+'</section>'
}
function currentTour(map,spot,attr){
 const t=map.tour;
 if(!t||!spot)return '';
 const buttons=t.stops.map((id,i)=>{
  const p=map.places.find(r=>r.id===id);
  return '<button class="step" data-waypoint="'+attr(id)+'" aria-current="'+(id===spot.id)+'"><span class="num">'+(i+1)+'</span><span>'+attr(p.name)+'</span>›</button>'
 });
 return '<details class="tourStops"><summary>'+attr(t.title)+' · '+t.stops.length+' durak</summary><p>'+attr(t.note)+'</p>'+buttons.join('')+'</details>'
}
export function mapPanel({map,spot,action,items,scene,attr,related}){
 const {city,year,epoch,places}=map;
 const sources=(selected,notes=true)=>city.sources.filter(s=>!selected||selected.includes(s.id)).map(s=>'<a class="source" href="'+attr(s.url)+'" target="_blank" rel="noopener noreferrer">'+attr(s.title)+' ›</a>'+(notes&&s.note?'<p class="citation">'+attr(s.note)+'</p>':'')).join('');
 const caption='<span class="cap">'+(city.regional?attr(city.label):attr(city.name)+' · '+decimalYear(year))+'</span>';
 const lookup=places.map((p,i)=>'<button class="step" data-place="'+p.id+'" aria-current="'+(p.id===spot?.id)+'">'+pin(i+1,p)+'<span>'+attr(p.name)+'</span>›</button>').join('');
 const all='<h3>'+(city.regional?'Sefer durakları':'Dönemin yerleri')+'</h3>'+lookup;
 const relief=map.contour?'<p class="citation">Güncel arazi · '+map.contour+' m aralıklı eş yükselti çizgileri. <a class="source" target="_blank" rel="noopener" href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Mapzen • USGS ve NOAA ›</a></p>':'';
 const switchView=city.inset?action(map.inset?city.inset.hide:city.inset.show,'inset',map.inset?'out':'in','plan'):'';
 const frame=map.firstView&&!map.inset?action(city.id==='istanbul'?'Tüm şehri ve Boğaz’ı göster':'Şehrin tamamını göster','mapback','all','plan'):'';
 const itinerary=related?'<button class="action" data-atlas="seferler" data-year="'+related.year+'" data-spot="'+related.spot+'">Sefer haritası · '+attr(related.label)+' ›</button>':'';
 const links=frame+(scene&&!city.regional?action('Oyun sahnesini gör','scene',scene,'city'):'')+itinerary+relief;
 const routes=map.roads.filter(r=>r.kind==='portage'||r.kind==='chain').map(r=>'<div class="keyRow"><i class="trace '+r.kind+'"></i>'+attr(r.name)+'</div>').join('');
 const key='<div class="keyRow"><i class="seal"></i>Bilinen konum</div><div class="keyRow"><i class="seal approx"></i>Yaklaşık konum</div><div class="keyRow"><i class="seal iconic"></i>Temsilî alan</div>';
 const method='<details><summary>Konumlar nasıl okundu?</summary>'+key+'<p>WGS84 koordinatları şehir merkezinin doğu ve kuzey eksenlerinde metreye dönüştürüldü. Ölçü çubuğu yatay uzaklığı gösterir. İki yer arasındaki kuş uçuşu ölçüm merkezden merkezedir. Şehir planındaki simgeler okunabilmeleri için büyütüldü. Maket görünümünde yatay uzunluklar esas alınır.</p><p>Küpü kapattığında bilinen konumların bir bölümünde bugünkü dış sınır mavi çizilir. Bu izler güncel OpenStreetMap verilerinden gelir. Genişletme ve onarımları içerebilir.</p><p>Renk işaretin konumuyla ilgilidir. Eski görünüşler, süslemeler, yollar, duvarlar ve kıyılar yorum içerir. Belgelenmiş kesitler ile tahminî uzantılar birlikte çizildi.</p></details>';
 const regionalNote='<details><summary>Bölge nasıl çizildi?</summary>'+key+'<p>Bölge merkezinden uzaklıkları koruyan küresel izdüşüm kullanılır. Ölçü çubuğu merkezdeki mesafeyi gösterir. Uzaklık iki WGS84 konumu arasındaki büyük çember yayıdır. İşaretler arasındaki yolculuğun uzunluğu farklı olabilir.</p><p>İşaretin kaynağı ile anıtın tarihini ayrıntılı şehir görünümünde inceleyebilirsin. Genel modeller yer türünü simgeler. Modern ülke sınırları eklenmedi.</p></details>';
 if(!spot&&city.regional)return caption+'<h2>'+city.chapter.length+' bölüm · '+places.length+' durak</h2><p>'+attr(city.description)+'</p><p>'+attr(city.note)+'</p>'+key+all+regionalNote+relief+'<details><summary>Kaynaklar ve harita verileri</summary>'+sources()+'</details>';
 const guide=modelGuide(map,action);
 if(!spot)return caption+'<h2>'+attr(epoch.label)+'</h2><p>'+attr(city.note)+'</p>'+action('Dönemin odağına git',map.miniature?'gaze':'place',epoch.focus,'target',true)+switchView+tourMenu(map,attr)+guide+routes+key+journal(map,attr,sources)+all+links+method+'<details><summary>Kaynaklar ve harita verileri</summary>'+sources()+'</details>';
 const p=spot;
 const coords=coord(p.point[0],'K')+' · '+coord(p.point[1],'D');
 const fixed=p.accuracy==='konum';
 const shown=fixed?coords:coord(+p.point[0].toFixed(3),'K')+' · '+coord(+p.point[1].toFixed(3),'D');
 let body='<button class="return" data-mapback="1">‹ '+attr(city.name)+' • Tüm yerler</button><div>'+caption+'</div>';
 body+='<h2 class="placeName">'+attr(p.name)+'</h2><div class="mapMeta">'+legend[p.accuracy]+'</div><span class="coords">'+(fixed?'':'≈ ')+shown+'</span>';
 if(map.from){
  const f=map.from;
  body+='<div class="reading">'+(p===f?'İkinci yeri haritadan veya listeden seç.':attr(f.name)+' ile kuş uçuşu uzaklık<strong>'+distanceLabel(map,p)+'</strong>'+([f,p].some(m=>m.accuracy!=='konum')?'En az bir yerin konumu kesin değil.':''))+
   '<select id="destination" aria-label="Mesafeyi ölçmek için ikinci yer"><option value="">İkinci yeri seç</option>'+places.filter(q=>q!==f).map(q=>'<option value="'+q.id+'"'+(q===p?' selected':'')+'>'+attr(q.name)+'</option>').join('')+'</select><button data-clear="1">Ölçümü bitir</button></div>'
 }
 body+='<p>'+attr(p.note)+'</p>';
 body+=currentTour(map,p,attr);
 if(map.miniature&&map.hasLots&&!map.from&&(!map.dwellings||p.neighborhood)){
  body+=action(p.wide?'Yapıya dön':map.dwellings?'Mahalleye bak':'Temsilî mahalleyi göster',p.wide?'gaze':'wide',p.id,p.wide?'target':'city')
 }
 if(p.plot?.parts){
  body+='<div class="mapParts" role="group" aria-label="Yapının ayrıntılarına yaklaş">'+
   '<button data-gaze="'+attr(p.id)+'" aria-pressed="'+!p.detail+'">Bütünü</button>'+
   p.plot.parts.map((obj,i)=>'<button data-part="'+(i+1)+'" aria-pressed="'+(p.detail===obj)+'">'+attr(obj.name)+'</button>').join('')+'</div>'
 }
 if(map.miniature)body+=modelFacts(p,attr);
 if(city.regional&&p.chapters.some(c=>c.spot&&c.spot!==p.spot))body+='<p>Bu işaret ilk bölümün konumunda. Diğer bölümlerin kendi konumlarını aşağıdaki ayrıntılı haritalarda görebilirsin.</p>';
 body+=switchView;
 if(city.regional)for(const c of p.chapters){
  body+=action(c.number+' · '+c.name,'scene',c.scene,'city',true);
  if(c.city)body+='<button class="action" data-atlas="'+c.city+'" data-spot="'+attr(c.spot)+'" data-year="'+c.year+'">Ayrıntılı harita · '+decimalYear(c.year)+' ›</button>'
 }
 if(p.model==='sphendone')body+='<p>'+['Otuz sütunlu erken evre.','On yedi sütunlu geç evre.','Sütunlar söküldükten sonraki teras.'][p.level-1]+'</p>';
 if(p.model&&items[p.model])body+=action(city.regional?'Simge modelini incele':p.model==='basilica-cistern'?'Sarnıcın kesitini aç':'3B yapıyı incele','model',p.model,'cube',!city.regional,p.level);
 if(!city.regional&&p.model&&items[p.model]?.scenes?.includes(scene))body+=action('Oyun sahnesindeki yerini gör','onstage',scene+'|'+p.model,'city');
 body+=action('Haritada yaklaş','gaze',p.id,'target')+guide;
 if(!map.from&&places.length>1)body+=action(p.detail?'Ana konumdan uzaklık ölç':'Buradan uzaklık ölç','measure',p.id,'ruler');
 if(p.footprint){
  body+=action(map.symbols?'Bugünkü yapı izini göster':'Simgelere dön','outline',p.id,map.symbols?'plan':'cube');
  if(!map.symbols)body+='<p class="citation">Mavi dış çizginin en uzak iki noktası arası yaklaşık '+fmt(p.footprint.span)+' m. Bu sınır yapının güncel hâline aittir.</p>'
 }
 body+='<h3>Kaynaklar</h3>'+sources(p.sources,false);
 if(p.osm&&/^(way|node|relation)\/[0-9]+$/.test(p.osm))body+='<a class="source" target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/'+p.osm+'">Güncel konum dayanağını aç ›</a>';
 if(p.near)body+='<a class="source" href="https://www.openstreetmap.org/'+attr(p.near)+'" target="_blank" rel="noopener">Yakın yerleşimi incele ›</a>';
 return body+(city.regional?regionalNote:method)+all+links
}
