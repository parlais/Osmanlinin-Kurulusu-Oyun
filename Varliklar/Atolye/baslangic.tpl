<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#143e35">
<title>Beylikten Cihana</title>
<link rel="icon" href="data:,">
<style>
:root{--green:#124b3f;--ink:#16392f;--night:#0d302a;--stone:#f6f1e5;--muted:#54655d;--clay:#8d351e;--line:#d5cebb;--gold:#f1d095;--serif:Georgia,"Times New Roman",serif}
*{box-sizing:border-box}
[hidden]{display:none!important}
body{margin:0;color:var(--ink);background:var(--stone);font:15px/1.5 system-ui,sans-serif}
button,input,select{font:inherit;min-width:0;color:inherit}
button,a,select{cursor:pointer;touch-action:manipulation}
button{background:none;padding:0;border:0}
a{color:inherit;text-decoration:none}
a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #cd782b;outline-offset:3px}
h1,h2,h3,p{margin:0}
h1,h2,h3,.logo{font-family:var(--serif);font-weight:400;text-wrap:balance;line-height:1.08}
h1{font-size:clamp(54px,7.1vw,95px);line-height:.95;letter-spacing:-.045em}
h2{font-size:clamp(31px,3.4vw,48px);letter-spacing:-.024em}
h3{font-size:26px;letter-spacing:-.022em}
.frame{width:min(1220px,91%);margin:auto}
.flex,.logo,.btn,.tabs,.tools,.links{display:flex;align-items:center;gap:12px}
.row{justify-content:space-between;flex-wrap:wrap}
header{background:var(--night);color:#fff6e3;border-bottom:1px solid #9c7745}
header .frame{min-height:74px;gap:20px}
.logo{font-size:25px;letter-spacing:-.6px;white-space:nowrap}
.tabs{align-self:stretch;gap:26px;white-space:nowrap;font-weight:600}
.tabs a{display:flex;align-items:center;border-bottom:3px solid transparent;padding:3px 3px 0;color:#cfddd3}
.tabs a[aria-current=true],.tabs a:hover{border-color:var(--gold);color:var(--gold)}
.corner{color:#e1d3b6;font-size:13px}
.hero{display:flex;position:relative;isolation:isolate;align-items:center;color:#fffbef;background:#113931;min-height:380px;overflow:hidden}
.hero:before,.hero:after{content:"";position:absolute;inset:0;z-index:-1}
.hero:before{left:calc(50% - 245px);background:url("Varliklar/Manzara/Referanslar/S03.png") 0 0/204% 306% no-repeat;aspect-ratio:1.8;top:50%;bottom:auto;transform:translateY(-50%)}
.hero:after{background:linear-gradient(90deg,#10372f 0%,#113930 27%,#10372ff0 33%,#10372f8c 44%,#10372f05 65%)}
.hero .frame{padding:clamp(40px,4vw,69px) 0}
.kicker{font-size:11px;font-weight:720;letter-spacing:.17em;text-transform:uppercase;color:var(--clay)}
.hero .kicker{color:var(--gold);margin-bottom:18px}
.hero .kicker:before{content:"";display:inline-block;vertical-align:middle;width:38px;margin-right:13px;border-top:1px solid currentColor}
.hero p{font-size:17px;max-width:420px;color:#f9efdd;margin:20px 0 27px;text-shadow:0 1px 4px #07241e}
.links,.tools{flex-wrap:wrap}
.btn{font-size:14px;font-weight:650;min-height:45px;justify-content:center;border:1px solid #b8bead;padding:9px 16px;border-radius:7px;line-height:1.24}
.btn.solid{background:var(--green);border-color:var(--green);color:#fff8e9}
.hero .btn{border-color:#ead3a899;background:#0e302aae}
.hero .solid{color:#283024;background:var(--gold)}
.btn:hover,.sheet:hover{background:#e7d6b8;border-color:#a57d46;color:#243c31}
.hero .solid:hover{background:#ffe5aa;color:#14291e}
section.frame{padding:36px 0 40px}
.intro{margin-bottom:23px}
.intro p{color:var(--muted);max-width:72ch;margin-top:11px}
.intro .kicker{margin-bottom:8px}
.under{color:var(--green);font-weight:660;border-bottom:1px solid #9ea898;padding:4px 0;font-size:14px}
.under:hover{color:var(--clay)}
.trio,.tiles{display:grid;gap:21px;grid-template-columns:repeat(3,minmax(0,1fr))}
.card{display:block;min-width:0}
.card h3{margin:11px 0 5px}
.card p,.sheet small,footer{font-size:14px;color:var(--muted)}
.land{width:100%;aspect-ratio:1.84;background-color:#ded8c3;background-position:var(--pos);background-size:204% 306%;border-radius:8px;position:relative;box-shadow:inset 0 0 0 1px #24361326;overflow:hidden}
.tag{position:absolute;left:13px;bottom:12px;background:#0e332cf0;color:#fff4da;border:1px solid #f2dfc355;font-size:12px;padding:4px 10px;border-radius:5px}
.card:hover .land,.land:hover{box-shadow:inset 0 0 0 3px #d69b45}
.card:hover h3{color:var(--clay)}
.rule{border-top:1px solid var(--line)}
#features + .jump{margin-top:22px}
.jump{display:flex;flex-wrap:wrap;gap:8px 25px;font-size:14px;font-weight:600}
.tools{display:grid;grid-template-columns:minmax(220px,1fr) minmax(155px,.5fr) auto;margin:25px 0 14px}
input,select{width:100%;height:46px;border:1px solid #c0bcaa;padding:0 12px;border-radius:6px;background:#fffdf5}
.tools output{min-width:94px;text-align:right;font-variant-numeric:tabular-nums;color:var(--muted)}
.tiles{grid-template-columns:repeat(4,minmax(0,1fr));row-gap:24px}
.tiles .land{display:block}
.tiles .card h3{font-size:23px;margin:9px 0 6px}
.tiles select{display:block;border:1px solid var(--line);border-radius:6px;padding:6px 7px;background:#fffdf7;font-size:13px;width:100%;margin:8px 0}
.choice{font-size:13px;color:var(--clay);margin:5px 0;font-weight:600}
.tiles .links{gap:7px 12px}
.tiles .links a[data-link="walk"]{color:var(--clay)}
.tiles .links a{font-size:13px;color:var(--green);font-weight:650}
.tiles .links a:hover,.jump a:hover{text-decoration:underline;color:var(--clay)}
#period{margin-bottom:26px;display:grid;grid-template-columns:auto minmax(200px,1fr) auto;align-items:center;gap:16px;padding:18px 20px;background:#eae3d0;border-radius:8px}
#period span{font-weight:650}
#period select{height:42px}
#catalog{display:grid;gap:0 29px;grid-template-columns:repeat(2,minmax(0,1fr))}
.sheet{position:relative;display:flex;align-items:center;gap:17px;border-top:1px solid var(--line);padding:14px 7px;text-align:left;min-width:0}
.sheet:after{content:'›';font:24px var(--serif);color:var(--clay);margin-left:auto}
.sheet b{display:block;font-size:16px;font-weight:620}
.sheet small{display:block;font-size:12px}
.icon{background-repeat:no-repeat;background-color:#eee4ce;flex-shrink:0;display:block;position:relative;width:66px;aspect-ratio:1;border-radius:6px;box-shadow:inset 0 0 0 1px #55331821}
.pager{display:flex;gap:18px;align-items:center;justify-content:center;padding-top:24px;border-top:1px solid var(--line)}
.pager button:disabled{opacity:.44;cursor:default}
.pager button:disabled:hover{background:none}
dialog{position:relative;padding:0;border:0;border-radius:14px;max-height:min(91dvh,930px);color:var(--ink);background:#fffaf0;width:min(655px,94vw);box-shadow:0 12px 60px #05271a46}
dialog::backdrop{background:#06261fbe}
dialog section{padding:25px}
dialog .flex{align-items:center;gap:20px}
dialog .title{margin:7px 28px 5px 0;font-size:31px}
dialog .icon{width:115px}
dialog .links{margin-top:16px;gap:9px}
dialog p{font-size:14px;color:var(--muted)}
dialog article{margin-top:22px;padding-top:16px;border-top:1px solid var(--line)}
dialog article h3{font-size:20px;margin-bottom:7px}
dialog article .links{margin-top:6px}
#close{position:sticky;float:right;right:10px;top:10px;z-index:2;font-size:25px;width:36px;height:36px;line-height:1;background:#eee6d4;border-radius:50%;box-shadow:0 1px 3px #72583222}
#close:hover{background:#ebe1c6}
.linkline{display:flex;align-items:center;justify-content:space-between;padding:8px 0;gap:12px;font-size:14px}
.linkline small{color:var(--muted);display:block}
.linkline .btn{min-height:38px}
footer{padding:20px 0 30px}
footer .row{gap:10px}
@media(min-width:1800px){.hero:before{left:calc(50% - 350px);width:1250px}.hero:after{background:linear-gradient(90deg,#10372f 30%,#10372f09 65%,#10372f11 75%,#10372f 99%)}}
@media(max-width:1020px){
 .frame{width:92%}.corner{display:none}
 header .frame{gap:14px;min-height:69px}
 .hero:before{left:19%;background-size:202% 303%}
 .tiles{grid-template-columns:repeat(3,minmax(0,1fr))}
 .hero:after{background:linear-gradient(90deg,#10372f 20%,#10372fab 49%,#10372f0f)}
}
@media(max-width:770px){
 .trio{gap:14px}.card h3{font-size:22px}
 .logo{font-size:22px}.tabs{gap:15px;font-size:14px}
 #catalog{grid-template-columns:1fr}
 .tiles{grid-template-columns:repeat(2,minmax(0,1fr));gap:19px}
 .tools{grid-template-columns:minmax(0,1fr) minmax(150px,.7fr);gap:9px}
 .tools output{grid-column:1/-1;text-align:left;font-size:13px}
 #period{grid-template-columns:1fr auto;gap:9px;padding:12px}
 #period span{grid-column:span 2}
 .hero:before{left:10%;min-width:720px}
 .hero:after{background:linear-gradient(90deg,#10372f 11%,#10372fab 54%,#10372f45)}
 .hero p{font-size:16px;max-width:360px}
 .hero .frame{padding:39px 0}
 dialog .icon{width:86px}
}
@media(max-width:580px){
 .frame{width:91%}
 header .frame{display:block;padding-top:12px}
 .logo{justify-content:center}.logo svg{width:24px;height:30px}
 .tabs{justify-content:center;gap:27px;font-size:14px;height:48px;margin-top:2px}
 .hero{min-height:unset}
 .hero:before{top:0;transform:none;left:0;min-width:0;width:100%;background-size:202% 303%}
 .hero:after{background:linear-gradient(0deg,#10372f 0%,#10372f 53%,#10372f00 84%)}
 .hero .frame{padding:clamp(130px,37vw,221px) 0 27px}
 .hero h1{font-size:clamp(46px,13vw,64px);line-height:1}
 .hero .kicker{margin:0 0 12px;font-size:10px;text-shadow:0 1px 3px #0e3029}
 .hero p{margin:14px 0 21px}
 .hero .links{gap:9px}
 .btn{font-size:13px;padding:9px 12px}
 .hero .links .btn{flex:auto}
 .trio{grid-template-columns:1fr;gap:23px}
 .trio .card h3{font-size:27px}
 .tiles{gap:14px 10px}
 .tiles .card h3{font-size:20px}
 .tiles .links{column-gap:12px}
 .tiles .links a{font-size:12px}
 .tag{padding:3px 6px;font-size:10px;bottom:6px;left:6px}
 section.frame{padding:23px 0 29px}.intro{margin-bottom:18px}
 .tools{margin-top:16px}
 input,select{font-size:14px;padding:0 8px}
 #period{grid-template-columns:1fr}
 #period span{grid-column:1}
 .sheet{gap:12px;padding:11px 1px}
 .sheet b{font-size:15px}
 .icon{width:61px}
 dialog section{padding:20px 14px}
 dialog .title{font-size:23px;margin-right:6px}
 dialog .flex{gap:13px}
 dialog .icon{width:75px}
 dialog .btn{min-height:39px}
 .linkline{font-size:13px;flex-wrap:wrap}
}
@media(max-width:390px){.tools{grid-template-columns:1fr}.hero .links .btn{padding:8px}.tabs{gap:17px}dialog .icon{width:63px}}
</style>
</head>
<body>
<header>
 <div class="frame flex row">
  <a class="logo" href="#oyun">
   <svg viewBox="0 0 38 47" width="33" height="41" aria-hidden="true">
    <path fill="#943921" stroke="#edc584" stroke-width="1.7" d="M2 2h34v31L19 45 2 33z"/>
    <g fill="none" stroke="#f9d699" stroke-width="1.5"><path d="M19 6 33 20 19 34 5 20Z"/><path d="M9 10h20v20H9z"/></g>
    <path fill="#ffe5b1" d="M19 12c2 5 5 6 8 8-3 2-6 4-8 8-2-4-5-6-8-8 3-2 6-3 8-8Z"/>
   </svg>
   Beylikten Cihana
  </a>
  <nav class="tabs" aria-label="Ana sayfalar"><a href="#oyun">Oyun</a><a href="#sehirler">Şehirler</a><a href="#dosyalar">Dosyalar</a></nav>
  <a class="corner" href="Kaynak/plan/Beylikten-Cihana.html">120 bölümlük plan →</a>
 </div>
</header>
<main>
 <div id="home">
  <div class="hero">
   <div class="frame">
    <div class="kicker">Osman ve Orhan Gazi · 1280–1337</div>
    <h1>Söğüt’ten<br>İzmit’e</h1>
    <p>Obanı kur, Dimbos geçidini tut ve beyliği Orhan Gazi’ye devret. Bursa ve İznik üzerinden İzmit’e ulaş.</p>
    <div class="links"><a class="btn solid" href="Kaynak/oyun3d/Sogut-ve-Bursa.html">Ana seferi aç <span aria-hidden="true">→</span></a><a class="btn" href="Kaynak/oyun3d/Sogut-ve-Bursa.html#orhan">Bursa’dan başla</a></div>
   </div>
  </div>
  <section class="frame">
   <div class="flex row intro"><div><div class="kicker">{{oyuncu}} karakter · {{klip}} hareket</div><h2>Hareket atölyesi</h2>
    <p>Bir karakter seç, adımlarını yavaşlat veya iskeletini incele. Yüz düğmesi başı hareket boyunca takip eder.</p></div>
    <a class="btn solid" href="Varliklar/Hareketler.html">Karakterlere göz at →</a></div>
   <nav class="jump" aria-label="Hareket örnekleri">
    <a href="Varliklar/Hareketler.html#ayse/idle/yuz">Ayşe Hatun · Yakın plan →</a>
    <a href="Varliklar/Hareketler.html#porter/walk">Hamal · Yürüme →</a>
    <a href="Varliklar/Hareketler.html#archer/look_around">Okçu · Etrafa bakma →</a>
    <a href="Varliklar/Hareketler.html#ali/agree">Ali Usta · Onaylama →</a>
   </nav>
  </section>
  <section class="frame rule">
   <div class="flex row intro"><div><div class="kicker">1280–1566 · Tarihî atlas</div><h2>Şehirlerde gez</h2></div><a href="#sehirler" class="under">{{kent}} haritayı incele →</a></div>
   <div class="trio" id="features"></div>
   <nav class="jump" aria-label="Makette yakından bak">
    <a href="Varliklar/Sehirler.html#h=bursa&amp;y=1421&amp;maket=1&amp;semt=1&amp;spot=ulu&amp;gaze=1">1421 · Ulu Cami →</a>
    <a href="Varliklar/Sehirler.html#h=istanbul&amp;y=1452&amp;maket=1&amp;spot=rumeli&amp;gaze=1">1452 · Rumeli Hisarı →</a>
    <a href="Varliklar/Sehirler.html#h=istanbul&amp;y=1453&amp;maket=1&amp;spot=kemer&amp;gaze=1">1453 · Bozdoğan Kemeri →</a>
    <a href="Varliklar/Sehirler.html#h=istanbul&amp;y=1505&amp;maket=1&amp;spot=kadirga&amp;detay=2">1505 · Kadırga Limanı →</a>
    <a href="Varliklar/Sehirler.html#h=istanbul&amp;y=1557&amp;maket=1&amp;spot=atmeydani&amp;gaze=1">1557 · Atmeydanı →</a>
   </nav>
  </section>
  <section class="frame rule">
   <div class="flex row intro"><div><div class="kicker">Üretim defteri</div><h2>Çizimden sahneye</h2></div><a href="#dosyalar" class="under">Dosyaları bul ve indir →</a></div>
   <div class="jump">
    <a href="#tripo-esya">Tripo nesneleri →</a><a href="#tripo-kadro">Tripo karakterleri →</a><a href="Varliklar/Sehirler.html#a=horse">Kervan atı →</a><a href="Varliklar/Sehirler.html#a=market&amp;level=3">Gelişen yapılar →</a><a href="Varliklar/Sehirler.html#r=fatih%401453">Hükümdar çizimleri →</a><a href="Varliklar/Plan/Yerlesim.html">Yerleşim planı →</a>
   </div>
  </section>
 </div>
 <section class="frame" id="cities" hidden>
  <div class="flex row intro">
   <div><div class="kicker">{{kent}} harita · {{kesit}} tarih kesiti</div><h2>Şehirler ve kaleler</h2>
    <p>Bir yerin farklı yıllarını karşılaştır. Şehir planı ve arazi maketi tarihî konumları gösterir. Oyun sahnelerinde mesafeler oynanışa uyarlandı.</p></div>
   <a class="under" href="Varliklar/Plan/Yerlesim.html">120 sahnenin yerleşim planı →</a>
  </div>
  <div id="period"><span>Sefer haritaları</span><select id="era" aria-label="Sefer dönemi"></select><a id="openEra" class="btn solid">Durakları gör →</a></div>
  <div class="tools"><input type="search" id="lookup" aria-label="Yer, yapı veya yıl ara" placeholder="Yer, yapı veya yıl ara"><select id="order" aria-label="Sıralama"><option value="date">İlk tarihe göre</option><option value="abc">Alfabetik</option></select><output id="cityCount"></output></div>
  <div id="places" class="tiles"></div>
 </section>
 <section class="frame" id="files" hidden>
  <div class="flex row intro">
   <div><div class="kicker">{{pafta}} pafta · {{glb}} sabit GLB · {{oyuncu}} hareketli GLB</div><h2>Varlık kataloğu</h2>
    <p>{{model}} modelin çizimlerini, dosyalarını ve kullanıldığı yerleri bul. 32 hükümdar görünümünün çizimleri hazır. Dönemler ve gelişim kademeleri aynı kayıtta.</p></div>
   <div class="links"><a class="btn solid" href="Varliklar/Tripo/Secim.html">Tripo galerisi →</a><a class="btn" download href="Varliklar/Plan/katalog.csv">CSV ↓</a><a class="btn" download href="Varliklar/Plan/katalog.json">JSON ↓</a></div>
  </div>
  <div class="tools"><input type="search" id="find" aria-label="Varlık, şehir veya dosya ara" placeholder="Varlık, şehir veya dosya ara"><select id="kind" aria-label="Dosya türü"><option value="">Tüm kayıtlar</option><option value="donem">Tarihî yapılar</option><option value="mekan">Yapılar</option><option value="esya">Nesneler</option><option value="kadro">Kadro</option><option value="hanedan">Hükümdar çizimleri</option><option value="tripo">Tripo</option><option value="sheets">Çizim paftaları</option></select><output id="found"></output></div>
  <div id="catalog"></div>
  <div class="pager"><button id="prev" class="btn">‹ Önceki</button><span id="count"></span><button id="next" class="btn">Sonraki ›</button></div>
 </section>
</main>
<dialog id="record" aria-labelledby="recordName"><button id="close" aria-label="Kapat">×</button><section id="entry"></section></dialog>
<footer class="frame rule"><div class="flex row"><span>Oynanabilir sefer İzmit’te sona erer. Sonraki bölümleri atlas ve plan üzerinden inceleyebilirsin.</span><a class="under" href="Kaynak/plan/Beylikten-Cihana.html">Bölüm planı →</a></div></footer>
<script>
'use strict';
const {collection,periods,scenes,maps,sheets}=/* KATALOG */;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const key=v=>String(v).toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i');
const nice=n=>n.toLocaleString('tr-TR');
const link='Varliklar/Sehirler.html#',url=h=>link+esc(h);
const fmt=n=>(n/1048576).toLocaleString('tr-TR',{maximumFractionDigits:2})+' MB';
const sceneIndex=new Map(scenes.map(s=>[s.scene,s]));
const geoIndex=new Map(maps.map(m=>[m.id,m]));
const cell=(src,n,w,h,pad=1.027)=>{
 const at=(a,m)=>m===1?50:((a+.5)*pad-.5)/(m*pad-1)*100;
 const x=at(n%w,w),y=at(Math.floor(n/w),h);
 return 'background-image:url(&quot;'+esc(src)+'&quot;);background-size:'+w*100*pad+'% '+h*100*pad+'%;background-position:'+x+'% '+y+'%'
};
const landscape=s=>cell(s.ref,s.slot-1,2,3,1.023);
function thumb(a){
 if(a.raw)return '<span class="icon" style="background-size:contain;background-position:center;background-image:url(&quot;'+esc(a.path)+'&quot;)"></span>';
 const file=a.refs.at(-1),n=a.slot-1;
 const single=a.id==='tent'||(a.category==='esya'||a.category==='kadro')&&a.refs.length>1;
 if(single)return '<span class="icon" style="background-size:contain;background-position:center;background-image:url(&quot;'+esc(file)+'&quot;)"></span>';
 const w=a.category==='kadro'?6:a.portrait&&['fatih','kanuni'].includes(a.portrait.ruler)||file.endsWith('/E05.png')?4:3;
 const crop=cell(file,n,w,2);
 return '<span class="icon" style="'+crop+(a.category==='kadro'?';background-size:628% 230%;background-position-y:6%':'')+'"></span>'
}
const cards=[
 ['bursa','s=bursa','Bursa çarşısı','3B sahne','Tezgâhların arasına in. Güneşi batırıp dükkânların gece aydınlatmasını gör.'],
 ['istanbul-1453','h=istanbul&y=1453','İstanbul kuşatması','1453 · Şehir planı','Kara surlarını, Haliç zincirini ve gemilerin karadan taşındığı hattı izle.'],
 ['iznik','h=iznik&y=1392&maket=1&semt=1','İznik surları','1392 · Arazi maketi','Göl kıyısından dört ana kapıya, çarşı yollarına ve temsili mahallelere bak.']
];
$('features').innerHTML=cards.map(([s,hash,name,date,desc])=>'<a class="card" href="'+url(hash)+'"><div class="land" style="'+landscape(sceneIndex.get(s))+'"><span class="tag">'+date+'</span></div><h3>'+name+' →</h3><p>'+desc+'</p></a>').join('');
$('era').innerHTML=periods.map(p=>'<option value="'+p.year+'">'+esc(p.name)+'</option>').join('');
$('era').onchange=()=>$('openEra').href=link+'h=seferler&y='+$('era').value;
$('era').onchange();
const modelIndex=new Map(collection.map(a=>[a.id,a.name]));
const labelTime=v=>Number.isInteger(v)?String(v):Math.floor(v)+' · '+({1534:'kış',1541:'idare',1565:'yaz',1566:'kuşatma sonu'}[Math.floor(v)]||'fetih sonrası');
function matchCity(m,tokens){
 const terms=tokens.filter(t=>!key(m.name+' '+m.id).includes(t));
 const options=m.years.flatMap(([y,label,scene])=>{
  const needed=terms.filter(t=>!key(labelTime(y)).includes(t));
  if(!needed.length)return [{y,label,scene}];
  const spots=m.places.filter(p=>{
   if(!p.years.includes(y))return false;
   const name=key([p.name,p.id,p.model,modelIndex.get(p.model)].join(' '));
   return needed.every(t=>name.includes(t))
  });
  if(!spots.length&&needed.every(t=>key(label).includes(t)))return [{y,label,scene}];
  return spots.map(spot=>({y,label,scene,spot}))
 });
 if(!options.length)return [];
 // Tam ismi girilen anıtın ilk görünümünü öne al.
 const i=options.findIndex(q=>q.spot&&key(q.spot.name)===terms.filter(t=>!/^[0-9]+$/.test(t)).join(' '));
 return [{m,options,index:Math.max(i,0)}]
}
function setCity(card,row){
 const {m,options}=row,choice=card.querySelector('select');
 const {y,spot,scene}=options[choice.selectedIndex];
 const s=sceneIndex.get(scene||m.scene);
 const hash='h='+m.id+'&y='+y+(spot?'&spot='+spot.id+(spot.inset?'&inset=1':''):'');
 for(const node of card.querySelectorAll('[data-link="map"]'))node.href=link+hash;
 card.querySelector('[data-link="maket"]').href=link+hash+'&maket=1'+(spot?'&gaze=1':'');
 card.querySelector('[data-link="walk"]').href=link+hash+'&maket=1&tur=ilk';
 const stage=card.querySelector('[data-link="scene"]');
 stage.href=link+'s='+s.scene;
 stage.textContent=scene?'3B sahne':'İlgili sahne';
 stage.title=s.name;
 const note=card.querySelector('.choice');
 note.textContent=spot?spot.name:'';
 note.hidden=!spot;
 card.querySelector('.land').style.cssText=landscape(s).replaceAll('&quot;','"')
}
function cities(){
 const words=key($('lookup').value.trim()).split(/\s+/).filter(Boolean);
 const rows=maps.flatMap(m=>matchCity(m,words));
 const rank=m=>words.length&&words.every(t=>key(m.name+' '+m.id).includes(t))?0:1;
 rows.sort(({m:a},{m:b})=>rank(a)-rank(b)||($('order').value==='date'?a.years[0][0]-b.years[0][0]:0)||a.name.localeCompare(b.name,'tr'));
 $('cityCount').value=rows.length+' / '+maps.length;
 $('places').innerHTML=rows.map(({m,options,index})=>{
  const first=m.years[0][0],last=m.years.at(-1)[0];
  const choices=options.map(({y,label,spot},i)=>'<option'+(index===i?' selected':'')+'>'+esc(Math.floor(y)+' · '+label+(spot?' · '+spot.name:''))+'</option>').join('');
  return '<article class="card"><a data-link="map"><div class="land"><span class="tag">'+Math.floor(first)+(Math.floor(last)!==Math.floor(first)?'–'+Math.floor(last):'')+' · '+m.years.length+' kesit</span></div><h3>'+esc(m.name)+'</h3></a><div class="choice"></div><select aria-label="'+esc(m.name)+' · Dönem">'+choices+'</select><div class="links"><a data-link="walk">3B gezi</a><a data-link="map">Harita</a><a data-link="maket">Maket</a><a data-link="scene"></a></div></article>'
 }).join('')||'<p>Bu aramayla eşleşen yer bulunamadı.</p>';
 for(const [i,card] of [...$('places').querySelectorAll('article')].entries()){
  const update=()=>setCity(card,rows[i]);
  update();card.querySelector('select').onchange=update
 }
}
$('lookup').oninput=$('order').onchange=cities;

const pages={oyun:'home',sehirler:'cities',dosyalar:'files'};
const paper=s=>{
 const matches=collection.filter(r=>r.refs.includes(s.path));
 const frames=scenes.filter(r=>r.ref===s.path);
 const file=s.path.split('/').at(-1);
 return {...s,raw:true,name:file,group:s.path.split('/').slice(1,-2).join(' · '),matches,frames}
};
const art=sheets.map(paper);
const assetWords=a=>[a.name,a.id,a.group,...a.files.flatMap(f=>[f.label,f.path]),...a.refs,...a.scenes.flatMap(s=>[s,sceneIndex.get(s).area]),...a.maps.flatMap(m=>[m.name,m.city,geoIndex.get(m.city).name,...m.years]),a.portrait?.context].join(' ');
const words=new Map([...collection,...art].map(a=>[a,key(a.raw?[a.path,...a.matches.map(r=>r.name),...a.frames.map(r=>r.name)].join(' '):assetWords(a))]));
const perPage=16;
const fromStudio=a=>a.files.some(m=>m.label==='Tripo');
for(const [key,name] of [['esya','nesneleri'],['kadro','karakterleri']]){
 const total=collection.filter(a=>a.category===key&&fromStudio(a)).length;
 const label='Tripo '+name+' · '+total;
 $('kind').add(new Option(label,'tripo-'+key),$('kind').lastElementChild);
 document.querySelector('a[href="#tripo-'+key+'"]').textContent=label+' →'
}
let page=0,rows=[];
function assets(reset=true){
 if(reset)page=0;
 const cat=$('kind').value,term=key($('find').value.trim());
 const base=cat==='sheets'?art:collection;
 rows=base.filter(a=>(!cat||cat==='sheets'||cat===a.category||(cat==='tripo'||cat==='tripo-'+a.category)&&fromStudio(a))&&words.get(a).includes(term));
 const pages=Math.ceil(rows.length/perPage);
 $('found').value=rows.length+' / '+base.length;
 $('count').textContent=pages?page+1+' / '+pages:'–';
 $('prev').disabled=page===0;$('next').disabled=page>=pages-1;
 $('catalog').innerHTML=rows.slice(page*perPage,(page+1)*perPage).map((a,i)=>{
  const desc=a.raw?'PNG · '+fmt(a.bytes):a.portrait?'Çizim · '+a.portrait.context:a.motion?a.motion.clips.length+' hareket · '+a.motion.joints+' kemik':a.files.length+' GLB'+(a.maps.length?' · '+geoIndex.get(a.maps[0].city).name:'');
  return '<button class="sheet" data-row="'+(page*perPage+i)+'">'+thumb(a)+'<span><small>'+esc(a.group)+'</small><b>'+esc(a.name)+'</b><small>'+esc(desc)+'</small></span></button>'
 }).join('')||'<p>Bu aramaya uyan kayıt bulunamadı.</p>';
}
$('find').oninput=$('kind').onchange=()=>assets();
function turn(i){
 page+=i;assets(false);$('find').scrollIntoView({block:'center'})
}
$('prev').onclick=()=>turn(-1);$('next').onclick=()=>turn(1);
const btn=(name,path,download=false,primary=false)=>'<a class="btn'+(primary?' solid':'')+'" href="'+esc(path)+'"'+(download?' download':'')+'>'+esc(name)+(download?' ↓':' →')+'</a>';
const fileLink=path=>btn(path.split('/').at(-1),path,true);
function detail(a){
 const info=a.raw?a.width+' × '+a.height+' px · '+fmt(a.bytes):a.portrait?a.portrait.context+' · Önden ve profilden':a.id;
 let out='<div class="flex">'+thumb(a)+'<div><div class="kicker">'+esc(a.group)+'</div><h2 id="recordName" class="title">'+esc(a.name)+'</h2><p>'+esc(info)+'</p></div></div>';
 if(a.raw){
  out+='<div class="links">'+fileLink(a.path)+'</div>';
  out+='<article><a href="'+esc(a.path)+'"><img src="'+esc(a.path)+'" alt="'+esc(a.name)+'" style="width:100%;border-radius:6px"></a>';
  out+='<div class="links">'+a.matches.map(m=>btn(m.name,m.art)).join('')+a.frames.map(m=>btn(m.name,link+'s='+m.scene)).join('')+'</div></article>';
 }else{
  out+='<div class="links">'+(a.files.length?btn('3B incele',a.files[0].url,false,true):'')+btn('Çizimi gör',a.art,false,!a.files.length)+(fromStudio(a)?btn('10 açıdan gör','Varliklar/Tripo/Secim.html#'+a.id):'')+'</div>';
  if(a.motion){
   const m=a.motion;
   const note=m.fittedFrom?'<p>Studio aslında iskelet hatalı. Hareketli GLB, bu karakterin özgün yüzeyini ve '+esc(collection.find(q=>q.id===m.fittedFrom).name)+' için üretilen Tripo iskeletinin uyarlanmış hâlini kullanır.</p>':'';
   out+='<article><h3>Hareketler</h3><p>'+m.clips.map(c=>esc(c.name)).join(' · ')+'</p>'+note+'<div class="links">'+btn('Hareketleri aç',m.url+'/walk',false,true)+btn('Yüzü incele',m.url+'/idle/yuz')+btn('Hareketli GLB',m.path,true)+btn('Studio aslı',m.studio,true)+'</div></article>'
  }
  if(a.files.length){
   out+='<article><h3>Modeller</h3>'+a.files.map(m=>'<div class="linkline"><div><a class="under" href="'+esc(m.url)+'">'+esc(m.label)+' →</a><small>'+nice(m.triangles)+' üçgen · '+(m.textures?m.textures+' doku':'Köşe renkleri')+' · '+fmt(m.bytes)+'</small></div>'+fileLink(m.path)+'</div>').join('')+'</article>'
  }else out+='<article><p>Bu çizim dönem tasvirlerinden esinlenen sanatsal bir yorumdur. Yeni hükümdar modeli için onay bekleniyor.</p></article>';
  out+='<article><h3>Özgün çizim</h3><div class="links">'+a.refs.map(fileLink).join('')+'</div></article>';
  if(a.maps.length)out+='<article><h3>Tarihî konumlar</h3>'+a.maps.map(m=>{
   const city=geoIndex.get(m.city);
   return '<p>'+esc(city.name)+' · '+esc(m.name)+'</p><div class="links">'+m.years.map(y=>btn(labelTime(y),link+'h='+m.city+'&y='+y+'&spot='+m.spot)).join('')+'</div><div class="links">'+btn('Maket · '+labelTime(m.years[0]),link+'h='+m.city+'&y='+m.years[0]+'&maket=1&spot='+m.spot+'&gaze=1')+'</div>'
  }).join('')+'</article>';
  if(a.scenes.length)out+='<article><h3>Oyun sahneleri</h3><div class="links">'+a.scenes.map(s=>btn(sceneIndex.get(s).id+' · '+sceneIndex.get(s).name,link+'s='+s+'&target='+a.id+'&exact=1')).join('')+'</div></article>'
 }
 $('entry').innerHTML=out;
 $('record').showModal();$('record').scrollTop=0
}
$('catalog').onclick=e=>{const row=e.target.closest('[data-row]');if(row)detail(rows[+row.dataset.row])};
$('close').onclick=()=>$('record').close();
$('record').onclick=e=>{if(e.target===$('record'))$('record').close()};
$('record').onclose=()=>{$('entry').replaceChildren()};
function start(){
 const part=location.hash.slice(1),group=['tripo','tripo-esya','tripo-kadro'].includes(part);
 const view=group?'dosyalar':Object.hasOwn(pages,part)?part:'oyun';
 if(group){$('kind').value=part;$('find').value='';page=0}
 for(const [key,id] of Object.entries(pages))$(id).hidden=key!==view;
 for(const a of document.querySelectorAll('.tabs a'))a.setAttribute('aria-current',String(a.hash==='#'+view));
 if(view==='sehirler')cities();
 if(view==='dosyalar')assets(false);
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',start);
start();
</script>
</body>
</html>
