"""Yerel görseller ve doğrulanmış satırlarla çevrimdışı karşılaştırma sayfası."""
from pathlib import Path
import json
import os


def page(rows,olcum,cikti):
    data=[]
    for r in rows:
        code=r['kod']
        pic=olcum/(code+'.jpg')
        values=[r[k]['p95'] for k in ('yuz','bas','uc')]
        views=r['goruntu']
        data.append(dict(c=code,n=r['ad'],q=r['ucgen'],s=r['kaynak'],v=values,
                         t=[views[k]['ortalama'] for k in ('on','capraz','R','L')],
                         i=Path(os.path.relpath(pic,cikti)).as_posix() if pic.is_file() else ''))
    blob=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
    (cikti/'Kiyas.html').write_text(DOC.replace('__DATA__',blob),encoding='utf-8')


DOC=r'''<!doctype html><html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' data: file:; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>HD ve hafif kadro · Yüz ve el incelemesi</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f7f4eb;color:#162f2a;font:15px/1.43 system-ui,sans-serif}
header{background:#173e34;color:#f7f4eb;padding:22px max(19px,calc(50% - 600px))}
header small{font-size:12px;letter-spacing:.14em;color:#ecce8b;text-transform:uppercase}
h1,h2,h3,p{margin:0}
h1{font:normal clamp(1.8rem,4vw,2.45rem) Georgia,serif;letter-spacing:-.03em;margin-top:4px}
h2{font:normal clamp(1.45rem,3vw,1.9rem) Georgia,serif}
header p{color:#ede8db;padding-top:5px}
a{color:#20533e;text-decoration-color:#997b40;text-underline-offset:3px}
main,footer{max-width:1240px;margin:auto;padding:22px 20px}
footer{font-size:13px;color:#486155}
section{background:#fffdf8;border:1px solid #dbd7ca;border-radius:13px;padding:18px;min-width:0}
.grid{display:grid;gap:18px;grid-template-columns:minmax(240px,350px) minmax(0,1fr);align-items:start}
.controls,.meta{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
button,select,input{font:inherit;color:inherit}
button,select,input[type=search]{border:1px solid #c5ccbf;background:#fcf9f2;padding:8px;border-radius:8px;cursor:pointer}
input[type=search],select{width:100%;min-width:0}
button:hover{background:#e3ede5}
:focus-visible{outline:3px solid #b28636;outline-offset:2px}
#rows{display:grid;gap:4px;max-height:435px;overflow-y:auto;padding:4px}
#rows button{display:grid;grid-template-columns:33px 1fr 50px;align-items:center;text-align:left;gap:7px;width:100%;color:#234037;background:transparent;border:1px solid transparent;font-size:14px}
#rows button:hover{background:#efede3}
#rows button[aria-pressed=true]{background:#1e483e;color:white}
#rows button b{font-weight:600;font-size:12px}
#rows button span:last-child{text-align:right;font-variant-numeric:tabular-nums}
#rows button span:nth-child(2){line-height:1.24}
#count,.detail{font-size:13px;color:#516554}
#count{margin:11px 5px 4px}
select{margin-top:8px}
label{cursor:pointer;font-size:14px}
input{accent-color:#265b4a}
.meta{justify-content:space-between;min-height:48px}
#info{font-size:13px;color:#556453;padding:4px 0 12px}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}
.stats>div{background:#f1efe5;border-radius:9px;padding:11px}
.stats strong{display:block;font-size:21px;font-weight:600;color:#194739;font-variant-numeric:tabular-nums}
.stats small,.stats span{font-size:12px;color:#546356}
.view{margin:12px 0 0}
.stage,.still{position:relative;width:100%;aspect-ratio:4/1;overflow:hidden;border-radius:7px;isolation:isolate;background:#d8d5cc;--cut:50%}
.stage img,.still img{position:absolute;left:0;top:0;width:100%;height:auto;display:block;user-select:none;pointer-events:none}
.stage .lower,.still .lower{top:-100%}
.stage .lower{clip-path:inset(50% 0 0 var(--cut))}
.stage:after{content:"";position:absolute;left:var(--cut);height:100%;width:2px;background:#fff7dc;box-shadow:0 0 3px #362910}
.stage input{opacity:0;position:absolute;left:0;top:0;width:100%;height:100%;cursor:ew-resize;margin:0}
#scale{width:100%;margin:8px 0 0}
.caption{display:flex;justify-content:space-between;color:#294638;font-size:13px;font-weight:600}
[hidden]{display:none!important}
#legend{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;font-size:12px;text-align:center;margin-top:8px}
#legend strong{display:block;font-variant-numeric:tabular-nums}
.line{border-top:1px solid #e0dbcf;padding:12px 0 0;margin-top:18px}
#none{background:#f5f1e4;border-radius:7px;padding:12px}
.controls button{font-size:13px}
.controls button[aria-pressed=true]{background:#225143;color:#fff}
.badge{display:inline-block;background:#e4ece4;border-radius:20px;font-size:13px;padding:4px 8px}
@media(max-width:840px){.grid{grid-template-columns:1fr}.stats>div{padding:9px}#rows{max-height:132px}.stats strong{font-size:18px}main{padding:12px}.stats span{display:block}section{padding:12px}.grid{gap:12px}}
@media(max-width:540px){.stage,.still{aspect-ratio:2/1}.stage img,.still img{width:200%}.view.hands img{left:-100%}#legend{grid-template-columns:repeat(2,1fr)}.stats>div{padding:7px}.stats strong{font-size:16px}.stats small{display:block;min-height:2.7em}#hands{display:flex!important}header{padding:16px}}
.stage:after{pointer-events:none}
@media(max-width:540px){.stage .lower{clip-path:inset(50% 0 0 calc(var(--cut) / 2))}.view.hands .stage .lower{clip-path:inset(50% 0 0 calc(50% + var(--cut) / 2))}}
</style></head><body><header><small>Beylikten Cihana · Kadro</small>
<h1>Yüz ve el ayrıntıları</h1><p id="intro"></p></header>
<main class="grid">
<section>
<input id="search" type="search" placeholder="Kod veya ad ara" aria-label="Karakter ara">
<select id="sort" aria-label="Kadro sırası">
<option value="max">En büyük P95 başta</option><option value="0">Yüz farkı</option><option value="1">Başparmak farkı</option><option value="2">Diğer parmak farkı</option><option value="code">Kod sırası</option>
</select>
<p style="margin-top:10px"><label><input id="photo" type="checkbox"> Görseli olanları göster</label></p>
<p id="count"></p><div id="rows"></div>
</section>
<section><div class="meta"><h2 id="who"></h2><span class="badge" id="source"></span></div><div id="info"></div>
<p><strong>Yüzey farkı · P95</strong></p>
<div class="stats" id="stats"></div>
<p class="detail">Her bölgedeki HD noktalarının %95’i, gösterilen sınır içinde hafif yüzeye yakındır. Düşük değer daha iyi eşleşme demektir.</p>
<div class="line" id="demo">
<div class="meta"><div class="controls"><button id="stack" aria-pressed="true">Alt alta</button><button id="swipe" aria-pressed="false">Sürükle</button></div>
<div class="controls" id="hands" style="display:none"><button id="a" aria-pressed="true">Baş</button><button id="b" aria-pressed="false">Eller</button></div></div>
<div class="view" id="view">
<div id="pair">
<div class="caption">HD ağ</div><div class="still"><img alt="HD yüzey"></div>
<div class="caption" style="margin-top:6px">Hafif ağ</div><div class="still"><img alt="Hafif yüzey" class="lower"></div></div>
<div id="slide" hidden>
<div class="caption"><span>HD ağ</span><span>Hafif ağ</span></div>
<div class="stage" id="stage"><img alt="HD yüzey"><img class="lower" alt="Hafif yüzey">
<input id="drag" type="range" aria-hidden="true" tabindex="-1" value="50"></div>
<input type="range" value="50" id="scale" aria-label="HD ve hafif yüzey arasındaki sınır">
</div></div>
<p class="detail" style="margin-top:10px">Doku ve ışık iki sırada aynı. Her açı için aşağıda 0–255 ölçeğinde ortalama mutlak RGB farkı verildi.</p>
<p id="legend"></p></div>
<p id="none" hidden>Bu karakter için sayısal sonuçlar kaydedildi. Karşılaştırma görsellerini gezmek için “Görseli olanları göster” seçeneğini işaretleyin.</p>
<p class="line detail">Bu karşılaştırma sabit pozda yapılır. Başlık, saç, sakal ve zırh da görüntüye dahildir. Animasyon, anatomik doğruluk ve doku çözünürlüğü ayrıca incelenir.</p>
</section></main><footer><a href="Rapor.md">Yöntem ve tablo</a> · <a href="Olcumler.csv" download>Ölçümleri indir</a> · <a href="Beni-oku.md">Yeniden çalıştır</a></footer>
<script>
const data=__DATA__;
const $=id=>document.getElementById(id);
const show=(e,on)=>{e.hidden=!on},f=x=>x.toLocaleString('tr-TR',{minimumFractionDigits:3,maximumFractionDigits:3});
const meds=[0,1,2].map(i=>{const v=data.map(d=>d.v[i]).sort((a,b)=>a-b);return (v[Math.floor((v.length-1)/2)]+v[Math.floor(v.length/2)])/2});
const labels=['Yüz','Başparmak','Diğer uçlar'],heads=['Önden','Çapraz','Sağ el','Sol el'];
let selected=data.find(d=>d.c==='K28'&&d.i)||data.find(d=>d.i)||data[0];
function choose(d){
 selected=d;
 for(const node of $('rows').children)node.setAttribute('aria-pressed',String(node.dataset.code===d.c));
 $('who').textContent=d.c+' · '+d.n;
 $('source').textContent=d.s==='bellek'?'Bellekte hesaplandı':d.s==='galeri'?'Galeriden':'Önbellekten';
 $('info').textContent=d.q.toLocaleString('tr-TR')+' üçgenli hafif model';
 $('stats').innerHTML=d.v.map((v,i)=>'<div><small>'+labels[i]+'</small><strong>'+f(v)+' <span>mm</span></strong><span>Ortanca '+f(meds[i])+'</span></div>').join('');
 $('legend').innerHTML=d.t.map((v,i)=>'<span>'+heads[i]+'<strong>'+f(v)+'</strong></span>').join('');
 show($('demo'),Boolean(d.i));show($('none'),!d.i);
 if(d.i)for(const img of document.querySelectorAll('#view img'))img.src=d.i;
}
function refresh(){
 const filter=$('search').value.trim().toLocaleLowerCase('tr-TR'),kind=$('sort').value;
 const score=d=>kind==='max'||kind==='code'?Math.max(...d.v):d.v[Number(kind)];
 const rows=data.filter(d=>(!$('photo').checked||d.i)&&(d.c+' '+d.n).toLocaleLowerCase('tr-TR').includes(filter));
 rows.sort((a,b)=>kind==='code'?a.c.localeCompare(b.c):score(b)-score(a));
 $('count').textContent=rows.length+' karakter · '+(kind==='max'||kind==='code'?'en yüksek P95':labels[Number(kind)]+' P95')+' (mm)';
 $('rows').replaceChildren();
 for(const d of rows){
  const button=document.createElement('button');button.dataset.code=d.c;
  for(const [i,str] of [d.c,d.n,f(score(d))].entries()){
    const lab=document.createElement(i?'span':'b');lab.textContent=str;button.append(lab);
  }
  button.onclick=()=>choose(d);$('rows').append(button);
 }
 if(rows.length)choose(rows.includes(selected)?selected:rows[0]);
 else $('count').textContent='Eşleşme yok. Önceki seçim görünür durumda.';
}
for(const key of ['search','sort','photo'])$(key).oninput=refresh;
function mode(s){show($('pair'),!s);show($('slide'),s);$('swipe').setAttribute('aria-pressed',s);$('stack').setAttribute('aria-pressed',!s)}
function side(s){$('view').classList.toggle('hands',s);$('a').setAttribute('aria-pressed',!s);$('b').setAttribute('aria-pressed',s)}
$('swipe').onclick=()=>mode(true);$('stack').onclick=()=>mode(false);$('a').onclick=()=>side(false);$('b').onclick=()=>side(true);
for(const key of ['drag','scale'])$(key).oninput=e=>{
 const n=e.target.value;$('drag').value=n;$('scale').value=n;$('stage').style.setProperty('--cut',n+'%')
};
$('intro').textContent=data.length+' karakterin HD ve hafif modelleri · '+data.filter(d=>d.i).length+' görsel karşılaştırma';
refresh();
</script></body></html>'''
