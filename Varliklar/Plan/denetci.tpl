<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Yerleşim atlası · Beylikten Cihana</title>
<style>
:root{--teal:#163d3c;--deep:#102e2f;--ink:#203f3d;--slate:#63716d;--rule:#d9dad0;--paper:#f8f7f0;--red:#a44331;--gold:#c8984d;--serif:Georgia,'Times New Roman',serif;--mono:ui-monospace,Consolas,monospace}
*{box-sizing:border-box}
html,body{margin:0;color:var(--ink);font:14px/1.45 system-ui,-apple-system,'Segoe UI',sans-serif;background:#eeeee4}
button,select,input,a{font:inherit;color:inherit}
button,a,select{cursor:pointer}
button{background:transparent;padding:0;border:0}
input,select,button,a{outline-offset:3px}
:focus-visible{outline:2px solid #b75d30}
button:hover:not(:disabled),a:hover{color:var(--red)}
button:disabled{opacity:.36;cursor:default}
[hidden]{display:none!important}
svg{display:block}
.ic{width:18px;height:18px;flex-shrink:0;stroke:currentColor;fill:none;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;vertical-align:middle}
header,header>div,.row,.tools,.head,.tabs,.tools button,.tasks button,.links,.legend,.bits,.badge,.pager{display:flex;align-items:center}
header{height:65px;background:var(--teal);color:#f8f4df;padding:0 24px 0 19px;justify-content:space-between;gap:12px;border-bottom:3px solid #b68b51}
header>div{gap:13px}
header .mark{color:#ebc580;width:34px;height:39px}
header .brand{font:21px var(--serif);white-space:nowrap}
header .scope{color:#b4c9bf;border-left:1px solid #55736b;padding-left:17px;line-height:1}
header .stats{font-size:13px;color:#c3d6c9;gap:17px}
#stats{display:flex;gap:16px}
header b{font-weight:620;color:#f4ce88}
header button{color:#fff7e4}
#tour{display:flex;align-items:center;gap:6px;padding:7px 11px;color:#f7edcd;background:#234d48;border:1px solid #678678;font-size:13px;text-decoration:none;border-radius:4px;white-space:nowrap}
#tour:hover{color:#fff5de;background:#305d54}
header button:hover:not(:disabled){color:#efd394}
main{display:grid;grid-template-columns:clamp(218px,18vw,305px) minmax(380px,1fr) clamp(264px,23vw,368px);min-height:calc(100vh - 65px);min-height:calc(100dvh - 65px)}
nav,aside{background:var(--paper)}
nav{height:calc(100vh - 65px);height:calc(100dvh - 65px);display:flex;flex-direction:column;border-right:1px solid var(--rule);position:sticky;top:0}
nav>.filters{padding:19px 16px 0}
.tabs{gap:16px;margin:0 0 16px;border-bottom:1px solid var(--rule)}
.tabs button{flex:1;text-align:center;color:var(--slate);font-weight:550;padding:4px 4px 11px;border-bottom:3px solid transparent;margin-bottom:-1px}
.tabs button[aria-pressed=true]{color:var(--teal);border-color:var(--red);font-weight:675}
select,input{display:block;border:1px solid #d6d8cc;border-radius:5px;background:#fffef9;width:100%;min-width:0;padding:9px 10px;font-size:13px}
.search{position:relative}
.search .ic{position:absolute;top:10px;left:9px;width:16px;color:#73817b}
input[type=search]{padding-left:31px;margin-bottom:8px}
#total,.kicker{font-size:10.7px;font-weight:700;letter-spacing:1.35px;text-transform:uppercase;color:#667c72}
#total{margin:17px 0 10px;justify-content:space-between}
#resetFilters{color:var(--red);font-size:12px;font-weight:550;letter-spacing:0;text-transform:none}
#items{overflow-y:auto;overscroll-behavior:contain;padding:0 0 18px;scrollbar-width:thin;scrollbar-color:#cdd4c9 transparent}
#items button{display:flex;gap:10px;align-items:center;padding:12px 12px;width:100%;text-align:left;line-height:1.28;font-size:13px;border-left:3px solid transparent}
#items button[aria-current]{background:#e2e9df;border-color:var(--teal)}
#items button:hover{background:#e9ebe0}
#items button .key{font:12px var(--mono);color:#687e75;flex:0 0 36px}
#items button[aria-current] .key{color:var(--teal);font-weight:700}
#items button .name{display:block;font-weight:605;color:var(--ink)}
#items button small{display:block;color:#6d7b72;font-size:11.5px;margin-top:2px}
#items .asset-dot{width:10px;height:10px;border-radius:50%;margin:0 8px 0 4px;flex-shrink:0}
#items .empty{padding:12px 19px;color:var(--slate);font-size:13px}
.work{min-width:0;padding:23px clamp(16px,2vw,36px) 17px}
.head{justify-content:space-between;gap:16px;align-items:flex-start}
.head .kicker{color:var(--red)}
h1,h2,h3,p{margin:0}
h1{font:clamp(27px,2.2vw,38px)/1.16 var(--serif);margin:4px 0 9px;letter-spacing:-.4px}
.subline,.bits{gap:8px;font-size:12px;color:#586d63;flex-wrap:wrap}
.subline{display:flex;align-items:center}
.subline .ic{width:15px;height:15px}
.subline i{width:3px;height:3px;border-radius:50%;background:#92a092}
.pager{gap:5px}
.pager button,.tools button,#closeMenu,#menuButton,#artClose{border:1px solid #ced6c9;border-radius:5px;background:#fafaf4;display:grid;place-items:center;width:33px;height:33px}
#menuButton,#closeMenu{display:none}
#menuButton{background:#224c49;border-color:#64817b}
#sceneNote{font-size:13px;color:#4a6159;margin:11px 0 15px;max-width:80ch}
.mapframe{border:1px solid #879c87;border-radius:5px;overflow:hidden;position:relative;background:#dde1cc;box-shadow:0 1px 3px #24473c12;width:100%;max-width:max(610px,calc((100vh - 305px) * 1.231));margin:0 auto}
#map{width:100%;aspect-ratio:64 / 52;touch-action:none;cursor:grab;user-select:none}
#map [data-id],#map [data-task]{cursor:pointer}
#map [data-id]:hover .hull{stroke:#944333;stroke-width:.2;stroke-dasharray:none;fill:#fce3a149}
#map.drag{cursor:grabbing}
#map .top{pointer-events:none}
#map .hull{fill:#fff0;stroke:transparent}
#map .border{fill:none;stroke:#7a533a;stroke-width:.08;stroke-dasharray:.25 .16;opacity:.76}
#map [data-id].picked .hull{stroke:#963c29;stroke-width:.2;fill:#fbeed561}
#north{position:absolute;right:12px;top:12px;width:30px;color:var(--deep);pointer-events:none;filter:drop-shadow(0 0 3px #f9fcdf)}
.tools{position:absolute;right:10px;bottom:10px;border:1px solid #a6b4a0;border-radius:5px;overflow:hidden;box-shadow:0 1px 4px #23423215}
.tools button{border:0;border-radius:0;background:#fffdf2f5}
.tools button+button{border-left:1px solid #becbb9}
#scaleBar{position:absolute;left:12px;bottom:14px;text-align:center;pointer-events:none;color:#243f39;font-size:11px;font-weight:700;text-shadow:0 0 2px #fff,0 0 5px #fff}
#scaleBar span{height:6px;border:2px solid var(--ink);border-top:0;display:block;box-shadow:0 1px #fffc}
#tip{position:absolute;pointer-events:none;color:#fffdf5;background:#163a35f2;max-width:calc(100% - 16px);font-size:12px;padding:5px 9px;line-height:1.5;border-radius:4px;box-shadow:0 1px 3px #25362935}
.legend{gap:5px 13px;flex-wrap:wrap;margin:12px auto 0;justify-content:center}
.legend button{font-size:12.2px;display:flex;align-items:center;padding:6px 0;gap:6px}
.legend button[aria-pressed=false]{text-decoration:line-through;opacity:.61}
.legend .swatch{width:10px;height:10px;border-radius:2px;display:inline-block}
.legend .number{font-size:11px;color:#64766a}
.note{font-size:11.4px;text-align:center;color:#59685f;margin:10px auto 0;max-width:75ch}
#eraHelp{max-width:77ch;margin:14px auto 0;padding:10px 13px;line-height:1.55;color:#405a50;background:#eef0e5;border-left:3px solid #849888;border-radius:2px;font-size:12px}
#eraHelp strong{color:var(--teal);font-weight:650}
aside{min-width:0;padding:22px 20px 18px;border-left:1px solid var(--rule)}
aside section+section{margin-top:21px;padding-top:20px;border-top:1px solid var(--rule)}
aside h2{font:23px/1.25 var(--serif);margin:5px 0 8px}
aside p{font-size:12.5px;color:#50675f}
.tasks{display:grid;gap:5px}
.tasks button{gap:10px;text-align:left;padding:8px;border-radius:6px;width:100%;font-size:13px;line-height:1.3;border:1px solid transparent}
.tasks button:hover{background:#eeeade}
.tasks button[aria-pressed=true]{background:#f1e9d9;border-color:#d6c7ab;color:#813c2c}
.tasks .index{display:grid;place-items:center;width:22px;height:22px;flex-shrink:0;border:1px solid #a66042;border-radius:50%;color:#975035;font-size:12px;font-weight:700;font-family:var(--mono)}
.tasks button[aria-pressed=true] .index{color:#fff6de;background:var(--red)}
#selection{min-width:0}
#selection h2{margin:5px 0 3px}
#selection .bits{font-size:12px;margin:0 0 13px;gap:6px;color:#6b746c}
.badge{color:#285847;background:#e1eadc;border:1px solid #cad9c3;border-radius:4px;padding:2px 6px;font-size:11.5px;font-weight:600}
.badge.planned{background:#f4e7cf;border-color:#e3d4b7;color:#79512c}
.id{font:11.8px/1.45 var(--mono);color:#63766b;overflow-wrap:anywhere;font-variant-numeric:tabular-nums;user-select:all}
#where{margin:12px 0 7px;max-width:100%}
#here{margin-top:8px}
.details{margin:8px 0 9px;border-top:1px solid #dedfd5}
.details div{display:flex;align-items:baseline;justify-content:space-between;gap:6px;padding:6px 0;border-bottom:1px solid #e2e3d9;font-size:12px}
dt{color:#64746d}
dd{margin:0;text-align:right;font-variant-numeric:tabular-nums}
.links{gap:6px 8px;flex-wrap:wrap;margin-top:13px}
.links a,.links button{display:inline-flex;align-items:center;gap:5px;background:#fffef6;border:1px solid #d4d8c9;padding:7px 9px;font-size:12px;font-weight:550;border-radius:5px;text-decoration:none}
.links .ic{width:15px;height:15px}
.links .primary{background:var(--teal);border-color:var(--teal);color:#fffdf5}
.links .primary:hover{background:#2a554e;color:#fff}
.muted{color:#687e74;font-size:11.6px;margin-top:12px;line-height:1.5}
#openPortrait{text-decoration:underline;text-underline-offset:3px;color:#5c7367;font-size:12.5px;text-align:left}
#mobileShade{display:none}
dialog{padding:14px 16px 18px;border:none;border-radius:8px;background:var(--paper);max-width:95vw;color:var(--ink);box-shadow:0 10px 55px #0004}
dialog::backdrop{background:#132d31ba}
dialog .row{justify-content:space-between;gap:24px;margin-bottom:10px}
dialog h2{font:21px var(--serif)}
dialog img{display:block;max-width:90vw;max-height:76vh;border-radius:4px}
dialog p{margin-top:8px;font-size:13px}
dialog a{color:var(--red)}
#painting{display:block;position:relative;border:0;border-radius:5px;overflow:hidden;width:100%;margin:12px 0 11px;aspect-ratio:1.8;background-color:#dae0cc}
#painting .expand{display:grid;place-items:center;position:absolute;right:7px;bottom:7px;padding:4px;color:#fffde9;background:#183c38dc;border-radius:4px}
#painting:hover .expand{background:#a44331}
#panorama{width:min(1050px,96vw);padding:16px}
#view{width:100%;aspect-ratio:1.8;background-color:#d8dece;border-radius:6px}
#panorama .links{margin-top:10px}
#panText{font-size:13px;color:var(--slate);line-height:1.42}
@media screen and (max-width:710px){
 #painting{max-width:310px;margin:10px auto 14px}
 #panorama{padding:12px}
}
@media(max-width:1080px){
 main{grid-template-columns:214px minmax(330px,1fr) 254px}
 aside{padding:20px 14px}
 .work{padding:20px 15px}
 .head{gap:8px}
 header .stats{gap:11px}
}
@media(max-width:960px){
 main{grid-template-columns:minmax(350px,1fr) 272px}
 nav{display:none;position:fixed;z-index:4;width:min(320px,89vw);top:0;left:0;height:100vh;height:100dvh}
 #menuButton,#closeMenu{display:grid;flex-shrink:0}
 #closeMenu{margin:-5px 0 3px}
 body.open nav{display:flex}
 body.open #mobileShade{display:block;position:fixed;inset:0;background:#0c2e2f70;z-index:3}
 header .scope{display:none}
}
@media(max-width:710px){
 header{padding:0 13px;height:58px;gap:7px}
 header>div{gap:8px}
 header .brand{font-size:18px}
 header .mark{width:25px}
 header .stats{font-size:11px}
 #stats{display:none}
 #tour{font-size:12px;padding:6px 9px}
 #tour .ic{width:15px;height:15px}
 main{display:block;min-height:calc(100vh - 58px)}
 .work{padding:16px 13px 14px}
 .head .kicker{font-size:10px}
 h1{font-size:26px}
 #sceneNote{margin:9px 0 12px;font-size:12.5px}
 .legend{gap:2px 11px;margin-top:9px}
 .legend button{font-size:12px}
 .legend .number{display:none}
 .note{font-size:11px}
 #north{right:7px;top:7px;width:21px}
 .tools{right:6px;bottom:6px}
 .tools button{width:30px;height:30px}
 #scaleBar{left:9px;bottom:9px}
 aside{border-top:1px solid var(--rule);border-left:0;padding:17px 17px 30px}
 aside h2{font-size:22px}
 .tasks{grid-template-columns:1fr 1fr}
 .tasks button{font-size:12.5px;padding:7px 4px;gap:7px}
 aside section+section{margin-top:16px;padding-top:16px}
 #selection .details div{font-size:13px}
 dialog h2{font-size:17px}
}
@media(max-width:362px){
 header .mark{display:none}
 #tour{font-size:11px;padding:5px 8px}
 .tasks{grid-template-columns:1fr}
}
@media print{
 header,nav,.pager,.tools,.links,.note,.filters{display:none}
 main{display:block}
 .mapframe{width:95%;max-width:160mm}
 aside{border:none;display:grid;grid-template-columns:1fr 1fr;gap:24px}
 aside section+section{border:none;padding:0;margin:0}
}
</style>
</head>
<body>
<svg width="0" height="0" aria-hidden="true" style="position:absolute">
<defs>
<symbol id="i-left" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></symbol>
<symbol id="i-right" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></symbol>
<symbol id="i-find" viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></symbol>
<symbol id="i-close" viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19"/></symbol>
<symbol id="i-list" viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3 6h.7M3 12h.7M3 18h.7"/></symbol>
<symbol id="i-zoom" viewBox="0 0 24 24"><path d="M4 12h16M12 4v16"/></symbol>
<symbol id="i-minus" viewBox="0 0 24 24"><path d="M4 12h16"/></symbol>
<symbol id="i-frame" viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></symbol>
<symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2.4 2.4M20 4l-2.4 2.4M4 20l2.4-2.4M20 20l-2.4-2.4"/></symbol>
<symbol id="i-moon" viewBox="0 0 24 24"><path d="M20 16A9 9 0 0 1 8 4a9 9 0 1 0 12 12Z"/></symbol>
<symbol id="i-pin" viewBox="0 0 24 24"><path d="M19 10c0 5-7 11.5-7 11.5S5 15 5 10a7 7 0 1 1 14 0"/><circle cx="12" cy="10" r="2.5"/></symbol>
<symbol id="i-image" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.7"/><path d="m3 17 5-4 3 3 5-6 5 6"/></symbol>
<symbol id="i-model" viewBox="0 0 24 24"><path d="m12 2 9 5v10l-9 5-9-5V7Zm0 20V12L3 7m9 5 9-5"/></symbol>
</defs>
</svg>
<header>
 <div>
  <button id="menuButton" aria-label="Sahne ve varlık listesini aç" aria-controls="library" aria-expanded="false"><svg class="ic"><use href="#i-list"/></svg></button>
  <svg viewBox="0 0 40 40" aria-hidden="true" class="mark">
   <g fill="none" stroke="currentColor" stroke-width="1.6"><path d="M7 7h26v26H7zM20 2l18 18-18 18L2 20z"/><path d="M11 27h18M14 27V17l6-5 6 5v10m-8 0v-6a2 2 0 0 1 4 0v6"/></g>
  </svg>
  <div class="brand">Beylikten Cihana</div><div class="scope">Yerleşim atlası</div>
 </div>
 <div class="stats"><span id="stats"></span><a id="tour" href="../Sehirler.html"><svg class="ic"><use href="#i-model"/></svg>3B gez</a></div>
</header>
<div id="mobileShade"></div>
<main>
<nav id="library" aria-label="Atlas dizini">
 <div class="filters">
  <div class="tabs"><button id="tabScene" aria-pressed="true">Sahneler</button><button id="tabAsset" aria-pressed="false">Varlıklar</button><button id="closeMenu" aria-label="Dizini kapat"><svg class="ic"><use href="#i-close"/></svg></button></div>
  <div class="search"><svg class="ic"><use href="#i-find"/></svg><input type="search" id="search" aria-label="Dizinde ara" placeholder="Yer, görev veya kişi ara"></div>
  <select aria-label="Dönem veya tür filtresi" id="filter"></select>
  <div class="row" id="total"><span id="count"></span><button id="resetFilters" hidden>Temizle</button></div>
 </div>
 <div id="items"></div>
</nav>
<div class="work">
 <div class="head">
  <div><div class="kicker" id="era"></div><h1 id="title"></h1><div class="subline" id="subline"></div></div>
  <div class="pager"><button id="prev" title="Önceki bölüm" aria-label="Önceki bölüm"><svg class="ic"><use href="#i-left"/></svg></button><button id="next" title="Sonraki bölüm" aria-label="Sonraki bölüm"><svg class="ic"><use href="#i-right"/></svg></button></div>
 </div>
 <p id="sceneNote"></p>
 <div class="mapframe">
  <svg id="map" viewBox="-32 -26 64 52" tabindex="0" aria-label="Kuşbakışı yerleşim. Yakınlaştırmak için artı, uzaklaştırmak için eksi, sıfırlamak için sıfır tuşunu kullanın.">
   <defs>
    <pattern id="grid" patternUnits="userSpaceOnUse" width="4" height="4"><path d="M0 4V0H4" stroke="#324d42" stroke-opacity=".25" stroke-width=".045" fill="none"/></pattern>
    <pattern id="water" patternUnits="userSpaceOnUse" width="3.8" height="1.9"><rect width="3.8" height="1.9" fill="#84b5b4"/><path d="M0 .5Q.42 .15 .95 .5T1.9 .5M1.9 1.46Q2.34 1.08 2.85 1.46T3.8 1.46" fill="none" stroke="#b9d7ce" stroke-width=".085"/></pattern>
    <pattern id="land" patternUnits="userSpaceOnUse" width="3.1" height="2.9"><path d="M.25 .62l.28-.18M.6 .65l.23-.28M1.8 2.1l.38-.15" stroke="#7f8b64" stroke-width=".07" stroke-opacity=".4" fill="none"/></pattern>
    <pattern id="grain" patternUnits="userSpaceOnUse" width=".52" height=".5"><rect width=".52" height=".5" fill="#d6af57"/><path d="M.26 0V.5" stroke="#f6dd98" stroke-width=".13"/></pattern>
    <pattern id="plank" patternUnits="userSpaceOnUse" width=".5" height=".56"><rect width=".5" height=".56" fill="#c59d6e"/><path d="M0 .1H.5" stroke="#886746" stroke-width=".065"/></pattern>
    <radialGradient id="halo"><stop offset="0" stop-color="#ffe996" stop-opacity=".82"/><stop offset="1" stop-color="#ffcc6e" stop-opacity="0"/></radialGradient>
   </defs>
   <g id="terrain"></g><g id="symbols"></g><g id="marks"></g>
  </svg>
  <svg id="north" viewBox="0 0 30 52" aria-label="Kuzey"><text x="15" y="11" font-size="12" font-family="Georgia,serif" font-weight="bold" text-anchor="middle" fill="currentColor">K</text><path d="m15 16-9 29 9-8 9 8z" fill="#fffaeb" stroke="currentColor"/><path d="m15 16-9 29 9-8z" fill="currentColor"/></svg>
  <div id="tip" hidden></div>
  <div id="scaleBar"><span></span></div>
  <div class="tools"><button id="less" title="Uzaklaştır" aria-label="Uzaklaştır"><svg class="ic"><use href="#i-minus"/></svg></button><button id="fit" title="Tümünü göster" aria-label="Tümünü göster"><svg class="ic"><use href="#i-frame"/></svg></button><button id="more" title="Yakınlaştır" aria-label="Yakınlaştır"><svg class="ic"><use href="#i-zoom"/></svg></button></div>
 </div>
 <div class="legend" id="legend" aria-label="Görünür katmanlar"></div>
 <p class="note">Ölçüler için bir konuma dokun. Planı yakınlaştırıp sürükleyebilir ve katmanları açıp kapatabilirsin.</p>
 <p id="eraHelp">Buradaki adlar ve ölçüler görev planına aittir. <strong>3B gez</strong> bölümünde bazı yapıların adı ve görünümü döneme göre değişir. <strong>Harita</strong> sekmesinde tarihî yerleri ve zaman içindeki değişimlerini inceleyebilirsin.</p>
</div>
<aside>
 <section><div class="kicker" id="missionCode"></div><h2 id="chapter"></h2><button id="painting" aria-label="Sahne çizimini büyüt" hidden><span class="expand"><svg class="ic"><use href="#i-frame"/></svg></span></button><div id="tasks" class="tasks"></div></section>
 <section>
  <div class="kicker">Seçili varlık</div>
  <div id="selection" aria-live="polite"></div>
 </section>
 <section id="portraitArea"><div class="kicker">Dönem portresi</div><button id="openPortrait"></button></section>
 <p class="muted">Atlas 120 bölümün taktik yerleşimini gösterir. Çizimlerin bakış açısı ve oyun ölçeği farklıdır. Her bölümün oynanış durumu ayrıca izlenir.</p>
</aside>
</main>
<dialog id="panorama"><div class="row"><h2 id="panTitle"></h2><button id="panClose" aria-label="Sahne çizimini kapat"><svg class="ic"><use href="#i-close"/></svg></button></div><div id="view" role="img"></div><p id="panText"></p><div class="links"><a id="panSheet" target="_blank" rel="noopener">Paftanın tamamını aç</a><a id="panTour" class="primary">3B gez</a></div></dialog>
<dialog id="art"><div class="row"><h2 id="artTitle"></h2><button id="artClose" aria-label="Paftayı kapat"><svg class="ic"><use href="#i-close"/></svg></button></div><img id="plate" alt=""><p id="caption"></p></dialog>
<script type="application/json" id="data"><!--VERI--></script>
<script>
'use strict';
const $=id=>document.getElementById(id);
const data=JSON.parse($('data').textContent), P=data.inventory, M=P.missions, S=data.layout.scenes;
const A=Object.fromEntries(P.assets.map(v=>[v.id,v]));
const E=Object.fromEntries(P.periods.map(e=>[e.id,e]));
const map=$('map'), groupNames={mekan:'Mekân',kadro:'Kadro',esya:'Eşya',hanedan:'Hanedan'};
const layers={mekan:['Yapı','#af7051'],cevre:['Çevre','#557e57'],esya:['Eşya','#b28135'],kadro:['Kadro','#346e73'],task:['Görev','#a44331'],grid:['Izgara','#828f80']};
const categoryColor={mekan:'#b16e52',kadro:'#346e73',esya:'#b28135',hanedan:'#78557c'};
const ground={forest:['#d2d9be','Orman'],steppe:['#e2d5ad','Bozkır'],marsh:['#c3d3be','Sulak alan'],winter:['#e1e9e6','Kar örtüsü'],desert:['#ead2a4','Çöl'],mediterranean:['#d7d5b3','Akdeniz'],coast:['#d4dabc','Kıyı']};
const hours={day:'Gündüz',dawn:'Şafak',sunset:'Gün batımı',night:'Gece'};
const status={model:'GLB hazır',cizim:'Referans var',plan:'Planda','onay-bekliyor':'3B onay bekliyor'};
const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=(x,d=2)=>Number(x).toLocaleString('tr-TR',{maximumFractionDigits:d});
const munit=x=>fmt(x,3)+' m';
const asKey=s=>String(s).toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const icon=id=>'<svg aria-hidden="true" class="ic"><use href="#i-'+id+'"/></svg>';
const option=(value,label,selected=false)=>'<option value="'+escape(value)+'"'+(selected?' selected':'')+'>'+escape(label)+'</option>';
const local=path=>'../../'+path.split('/').map(encodeURIComponent).join('/');
const cluster=(list,key)=>list.filter(p=>p.layer===key).length;
const sections=Object.fromEntries(Object.keys(A).map(k=>[k,M.filter(m=>m.portrait===k||A[k].scenes?.includes(m.scene))]));
const indexes=M.map(m=>asKey([m.id,m.scene,m.area,m.name,E[m.period].name,S[m.scene].description,...m.tasks.map(t=>t.name),...new Set(S[m.scene].placements.flatMap(p=>[p.asset,A[p.asset].name]))].join(' ')));
const assetIndexes=P.assets.map(a=>asKey([a.id,a.name,a.group,a.character?.role??'',a.references.map(p=>p.split('/').at(-1)).join(' ')].join(' ')));
let active=0, mission=M[0], scene=S[mission.scene], selected=null, asset=null, mode='scene';
let visible=new Set(['mekan','esya','kadro','cevre','task']);
let zoom=1,cx=0,cz=0,sceneMatches=[],startup=true;
const navState={asset:{query:'',filter:''},scene:{query:'',filter:''}};
$('stats').innerHTML='<span><b>'+M.length+'</b> sahne</span><span><b>'+fmt(Object.values(S).reduce((n,s)=>n+s.placements.length,0))+'</b> konum</span><span><b>'+P.assets.length+'</b> varlık</span>';
function menu(open){
 document.body.classList.toggle('open',open);$('menuButton').setAttribute('aria-expanded',String(open));
 if(open){reveal();$('search').focus({preventScroll:true})}
}
function startTab(key){
 mode=key;
 $('tabScene').setAttribute('aria-pressed',String(mode==='scene'));
 $('tabAsset').setAttribute('aria-pressed',String(mode==='asset'));
 $('search').placeholder=mode==='scene'?'Yer, görev veya kişi ara':'Varlık, pafta veya kod ara';
 $('filter').innerHTML=mode==='scene'?option('','Tüm dönemler')+P.periods.map(e=>option(e.id,e.name)).join(''):option('','Tüm türler')+Object.entries(groupNames).map(([k,v])=>option(k,v)).join('');
 $('search').value=navState[mode].query;
 $('filter').value=navState[mode].filter;
 indexList();reveal()
}
function indexList(){
 const query=$('search').value,filter=$('filter').value;
 navState[mode]={query,filter};
 const words=asKey(query.trim()).split(/\s+/).filter(Boolean);
 let total=0,html='';
 if(mode==='scene'){
  sceneMatches=[];
  M.forEach((m,i)=>{
   if((filter&&m.period!==filter)||!words.every(w=>indexes[i].includes(w)))return;
   sceneMatches.push(i);total++;
   html+='<button data-scene="'+i+'"><span class="key">'+m.id+'</span><span><span class="name">'+escape(m.area)+'</span><small>'+escape(m.name)+'</small></span></button>';
  })
 }else{
  P.assets.forEach((v,i)=>{
   if((filter&&v.category!==filter)||!words.every(w=>assetIndexes[i].includes(w)))return;
   total++;
   html+='<button data-asset="'+v.id+'"><span class="asset-dot" style="background:'+categoryColor[v.category]+'"></span><span><span class="name">'+escape(v.name)+'</span><small>'+escape(v.group||'Portre')+' · '+status[v.status]+'</small></span></button>';
  })
 }
 $('count').textContent=fmt(total)+' '+(mode==='scene'?'sahne':'varlık');
 $('resetFilters').hidden=!query&&!filter;
 $('items').innerHTML=html||'<p class="empty">Sonuç bulunamadı. Aramayı veya filtreyi değiştir.</p>';
 selectRow();pageState()
}
function selectRow(){
 const list=$('items');
 list.querySelector('[aria-current]')?.removeAttribute('aria-current');
 list.querySelector(mode==='scene'?'[data-scene="'+active+'"]':'[data-asset="'+asset?.id+'"]')?.setAttribute('aria-current','true');
}
function reveal(){
 const list=$('items'),node=list.querySelector('[aria-current]');
 if(!node)return;
 const rect=node.getBoundingClientRect(),view=list.getBoundingClientRect();
 if(rect.bottom>view.bottom||rect.top<view.top)list.scrollTop+=rect.top-view.top-view.height*.38
}
function nextIndex(dir){
 if(mode==='scene'&&(navState.scene.query||navState.scene.filter)){
  const pos=sceneMatches.indexOf(active);
  if(pos<0)return dir>0?sceneMatches[0]:sceneMatches.at(-1);
  return pos+dir<0?undefined:sceneMatches[pos+dir]
 }
 return M[active+dir]?active+dir:undefined
}
function pageState(){
 $('prev').disabled=nextIndex(-1)===undefined;
 $('next').disabled=nextIndex(1)===undefined
}
function changePage(dir){
 const n=nextIndex(dir);
 if(n!==undefined)openScene(n)
}
function openScene(i,request=null){
 active=i;mission=M[i];scene=S[mission.scene];
 const portrait=request&&A[request]?.category==='hanedan';
 selected=portrait?null:scene.placements.find(p=>p.id===request||p.asset===request)||scene.placements.find(p=>p.id===scene.focusId);
 asset=portrait?A[request]:A[selected.asset];
 if(selected&&request)visible.add(selected.layer);
 $('era').textContent=mission.id+'  /  '+E[mission.period].name;
 $('title').textContent=mission.area;
 $('subline').innerHTML=icon('pin')+ground[scene.biome][1]+'<i></i>'+icon(scene.lighting.time==='night'?'moon':'sun')+hours[scene.lighting.time]+'<i></i>'+scene.placements.length+' konum';
 $('sceneNote').textContent=scene.description;
 $('tour').href='../Sehirler.html#s='+encodeURIComponent(mission.scene);
 panorama();
 $('missionCode').textContent='Bölüm '+mission.id;
 $('chapter').textContent=mission.name;
 $('portraitArea').hidden=mission.portrait===null;
 $('openPortrait').textContent=A[mission.portrait]?.name??'';
 menu(false);pageState();selectRow();reveal();
 zoom=1;cx=cz=0;
 terrain();draw();details();fitBox();
 if(!startup&&window.innerWidth<=710)window.scrollTo({top:0});
 startup=false;linkState()
}
function selectItem(id,center=false){
 const p=scene.placements.find(q=>q.id===id);
 if(!p)return;
 selected=p;asset=A[p.asset];visible.add(p.layer);
 if(center&&zoom>1){cx=p.x;cz=p.z;fitBox()}
 draw();details();selectRow();reveal();linkState()
}
function selectAsset(k){
 const list=sections[k],m=list.includes(mission)?mission:list[0];
 if(m)openScene(M.indexOf(m),k)
}
function linkState(){
 const hash='#'+mission.scene+'/'+(selected?.id||asset.id);
 if(location.hash!==hash)try{history.replaceState(null,'',hash)}catch{}
}
function useHash(){
 const [key,id]=location.hash.slice(1).split('/');
 const i=M.findIndex(m=>m.scene===key||m.id===key);
 openScene(i<0?0:i,id)
}
function terrain(){
 const h=scene.lighting.time;
 let out='<rect x="-32" y="-26" width="64" height="52" fill="'+ground[scene.biome][0]+'"/><rect x="-32" y="-26" width="64" height="52" fill="url(#land)"/>';
 for(const poly of scene.water){
  out+='<polygon points="'+poly.map(a=>a.join(',')).join(' ')+'" stroke="#e8d9af" stroke-width=".8" fill="url(#water)" stroke-linejoin="round" paint-order="stroke"/>';
  out+='<polygon points="'+poly.map(a=>a.join(',')).join(' ')+'" stroke="#659694" stroke-width=".13" fill="none" stroke-linejoin="round"/>';
 }
 for(const layer of [0,1,2])scene.roads.forEach((r,i)=>{
  let w=scene.roadWidths[i];
  out+='<polyline points="'+r.map(a=>a.join(',')).join(' ')+'" stroke="'+['#ae9269','#e7cfa0','#b49b6e'][layer]+'" stroke-width="'+[w+.12,w,.065][layer]+'" fill="none" stroke-linejoin="round" stroke-linecap="round" '+(layer===2?'stroke-dasharray=".18 .36"':'')+'/>';
 });
 if(h!=='day')out+='<rect x="-32" y="-26" width="64" height="52" fill="'+({dawn:'#e8bac0',sunset:'#d5955a',night:'#3f526e'})[h]+'" opacity="'+(h==='night'?'.28':'.16')+'"/>';
 out+='<rect id="gridLayer" x="-32" y="-26" width="64" height="52" fill="url(#grid)"/>';
 if(h!=='day')out+='<g id="halos">'+scene.lights.map(l=>'<circle cx="'+l.x+'" cy="'+l.z+'" r="'+(l.range*.7)+'" fill="url(#halo)"/>').join('')+'</g>';
 $('terrain').innerHTML=out
}
function figure(p){
 const k=p.asset,a=A[k],[w,d]=a.dimensions,x=w/2,z=d/2;
 const rect=(fill,border,r=.12)=>'<rect x="'+(-x)+'" y="'+(-z)+'" width="'+w+'" height="'+d+'" rx="'+r+'" fill="'+fill+'" stroke="'+border+'" stroke-width=".105"/>';
 let body='';
 if(p.layer==='mekan'){
  const line='#76503f';
  if(['well','fountain','tower','watchtower','galata'].includes(k)){
   body=rect('#b7aca0','#655f59',.32)+'<circle r="'+(Math.min(w,d)*.34)+'" fill="'+(['well','fountain'].includes(k)?'#84b8bd':'#d2c2ab')+'" stroke="#635d54" stroke-width=".1"/>';
   if(k==='watchtower')body+='<path d="M-1.8-1.8 1.8 1.8m0-3.6-3.6 3.6" stroke="#675546" stroke-width=".13"/>'
  }else if(['wall','gate','pass','iznik-gate','theodosian-gate','aqueduct'].includes(k)){
   body=rect('#c1b4a1','#716858')+'<rect x="'+(-x+.3)+'" y="'+(-z+.32)+'" width="'+(w-.6)+'" height="'+(d-.64)+'" fill="none" stroke="#81786c" stroke-width=".1"/>';
   if(['gate','pass','iznik-gate','theodosian-gate'].includes(k))body+='<path d="M-1.4 '+(-z)+'v'+d+'h2.8v-'+d+'" fill="#e2bc89" stroke="#80624a" stroke-width=".12"/>';
  }else if(['bridge','edirne-bridge','dock'].includes(k)){
   body=rect('url(#plank)',line)+[-x+.27,x-.27].map(q=>'<path d="M'+q+' '+(-z)+'v'+d+'" stroke="#664b36" stroke-width=".19"/>').join('');
  }else if(['tent','camp','town'].includes(k)){
   const canvas=k==='town'?'#c0744a':k==='camp'?'#b68c59':'#d8bd89';
   body='<ellipse rx="'+x+'" ry="'+z+'" fill="'+canvas+'" stroke="'+line+'" stroke-width=".14"/>';
   for(let i=0;i<8;i++){
    const t=Math.PI*i/4;
    body+='<path d="M0 0L'+(x*Math.cos(t))+' '+(z*Math.sin(t))+'" stroke="'+(i%2?line:'#ffebbe')+'" stroke-opacity=".53" stroke-width=".095"/>';
   }
   body+='<circle r=".43" fill="#fceec4" stroke="'+line+'" stroke-width=".09"/>'
  }else if(['mosque','suleymaniye','hagia-sophia','bath','green-imaret'].includes(k)){
   body=rect('#c1b7a4','#685f50')+'<circle r="'+(Math.min(x,z)*.73)+'" fill="#829e96" stroke="#4f746c" stroke-width=".15"/><circle r=".19" fill="#e8dfb1"/>';
  }else if(k==='drill'){
   body=rect('#dec292','#8d6c43')+'<circle r="2.15" fill="none" stroke="#9b4d39" stroke-width=".2"/><circle r="1.35" fill="none" stroke="#9b4d39" stroke-width=".2"/><circle r=".5" fill="#9b4d39"/>';
  }else{
   const roof=['market','bakery','forge','loom'].includes(k)?'#c57756':['house','barn','stable'].includes(k)?'#bb8557':'#b46850';
   body=rect(roof,line)+'<path d="M'+(-x)+' '+(-z)+'H'+x+'L'+(x*.66)+' 0H'+(-x*.66)+'Z" fill="#fff0cd" opacity=".35"/>';
   body+='<path d="M'+(-x)+' '+(-z)+'l'+(x*.34)+' '+z+'L'+(-x)+' '+z+' M'+(-x*.66)+' 0H'+(x*.66)+'L'+x+' '+z+' M'+(x*.66)+' 0L'+x+' '+(-z)+'" fill="none" stroke="'+line+'" stroke-width=".095"/>';
   if(['inn','school','bazaar','imaret','fort','bursa-citadel','izmit-castle','rumeli-fort','cairo-house'].includes(k))body+='<rect x="'+(-x*.48)+'" y="'+(-z*.4)+'" width="'+(w*.48)+'" height="'+(d*.4)+'" fill="#e5cb9f" stroke="'+line+'" stroke-width=".11"/>';
  }
  if(!['wall','gate','pass','iznik-gate','theodosian-gate','bridge','edirne-bridge','dock','well','fountain','aqueduct'].includes(k))body+='<path d="M-.54 '+(z-.55)+'h1.08L0 '+(z-.02)+'Z" fill="#533627"/>';
 }else if(p.layer==='cevre'){
  if(['rock','boulder','dune','haystack'].includes(k)){
   const sand=k==='dune'||k==='haystack';
   body='<ellipse rx="'+x+'" ry="'+z+'" fill="'+(sand?'#c7a668':'#a4a197')+'" stroke="'+(sand?'#a38953':'#737a75')+'" stroke-width=".085"/><path d="M'+(-x*.6)+' 0Q0 '+(-z)+' '+(x*.55)+' '+(-z*.22)+'" stroke="#faf5df" stroke-width=".15" opacity=".48" fill="none"/>';
  }else if(k==='wheat')body=rect('url(#grain)','#af8848');
  else{
   const leaf=({oak:'#709c62',pine:'#4b7e65',cypress:'#477462',olive:'#839569','snow-pine':'#77a08e',palm:'#699253',bush:'#99af6d',reed:'#799967'})[k]||'#87a26e';
   const r=Math.min(x,z);
   body='<circle r="'+r+'" cx=".08" cy=".14" fill="#5b7055" opacity=".18"/>';
   let path='';
   for(let i=0;i<16;i++){const q=i*Math.PI/8,s=i%2?(k==='palm'?.36:.76):1;path+=(i?'L':'M')+(x*Math.cos(q)*s)+' '+(z*Math.sin(q)*s)}
   body+='<path d="'+path+'Z" stroke="#496e4d" stroke-width=".085" fill="'+leaf+'"/><circle cx="'+(-x*.13)+'" cy="'+(-z*.21)+'" r="'+r*.51+'" fill="'+(k==='snow-pine'?'#eff9f9':'#c2d99f')+'" opacity="'+(k==='snow-pine'?'.75':'.34')+'"/>'
  }
 }else if(p.layer==='kadro'){
  const accent=a.group==='görevli'?'#15545c':'#437d82';
  body='<circle r="'+x*.86+'" fill="'+accent+'" stroke="#f5f0d9" stroke-width=".1"/><circle r="'+x*.36+'" fill="#ffe6bd"/><path d="M-.24 .25H.24L0 '+(z+.06)+'Z" fill="#113b42"/>';
 }else if(['galley','boat','cog','raft'].includes(k)){
  if(k==='raft')body=rect('url(#plank)','#744f38');
  else body='<path d="M'+(-x*.7)+' '+(-z)+'H'+x*.7+'Q'+(x*1.38)+' 0 0 '+z+'Q'+(-x*1.38)+' 0 '+(-x*.7)+' '+(-z)+'Z" fill="#ad7750" stroke="#60412d" stroke-width=".13"/><path d="M0 '+(-z*.77)+'V'+z*.69+'M'+(-x*.65)+' 0H'+x*.65+'" stroke="#fbe5b2" stroke-width=".17"/>';
 }else if(['horse','ox','camel','sheep'].includes(k)){
  body='<ellipse rx="'+x*.8+'" ry="'+z*.83+'" fill="'+(k==='sheep'?'#fff9e8':'#815138')+'" stroke="#654533" stroke-width=".095"/><circle cy="'+z*.66+'" r="'+x*.62+'" fill="#6b432e"/>';
 }else if(k==='fire'||k==='lantern'){
  body='<circle r="'+Math.max(.22,x)+'" fill="#f9d88d" stroke="#a45528" stroke-width=".115"/>';
 }else if(k==='flag'){
  body='<path d="M-.6 .35v-1.05l1.2.35-1.2.26" fill="#a83d2f" stroke="#993829" stroke-width=".13"/>';
 }else{
  body=rect(p.support?'#fff8cd':'#cc9a50','#836338',.09);
  if(w>1.5||d>2.5)body+='<path d="M'+(-x*.78)+' '+(-z*.72)+'L'+x*.78+' '+z*.72+'M'+(-x*.78)+' '+z*.72+'L'+x*.78+' '+(-z*.72)+'" stroke="#855530" stroke-width=".08"/>'
 }
 const angle=-p.yaw*180/Math.PI;
 return '<g data-id="'+p.id+'" class="'+(p===selected?'picked':'')+'" transform="translate('+p.x+' '+p.z+') rotate('+angle+') scale('+p.scale+')">'+body+'<rect x="'+(-x)+'" y="'+(-z)+'" width="'+w+'" height="'+d+'" class="hull'+(visible.has('grid')?' border':'')+'"/></g>'
}
function draw(){
 $('symbols').innerHTML=scene.placements.filter(p=>visible.has(p.layer)).map(figure).join('');
 $('gridLayer').setAttribute('display',visible.has('grid')?'inline':'none');
 $('halos')?.setAttribute('display',visible.has('esya')?'inline':'none');
 $('legend').innerHTML=Object.entries(layers).map(([k,[label,color]])=>{
   const n=k==='task'?4:cluster(scene.placements,k);
   return '<button data-layer="'+k+'" aria-pressed="'+visible.has(k)+'"><span class="swatch" style="background:'+color+'"></span>'+label+(k==='grid'?'':'<span class="number">'+n+'</span>')+'</button>'
 }).join('');
 $('tasks').innerHTML=mission.tasks.map((t,i)=>'<button data-task="'+i+'" aria-pressed="'+(selected?.id===t.placementId)+'"><span class="index">'+(i+1)+'</span>'+escape(t.name)+'</button>').join('');
 drawMarks()
}
function drawMarks(){
 const tclamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const k=64/(Math.max(300,map.getBoundingClientRect().width)*zoom);
 const a=1/zoom,L=cx-32*a,R=cx+32*a,T=cz-26*a,B=cz+26*a;
 const busy=[];
 let out='';
 if(selected&&visible.has(selected.layer)){
  const size=Math.min(...asset.dimensions)*selected.scale/2;
  out+='<g class="top"><circle cx="'+selected.x+'" cy="'+selected.z+'" r="'+Math.max(size*.7,7*k)+'" fill="none" stroke="#fff6df" stroke-width="'+(.33*a)+'"/><circle cx="'+selected.x+'" cy="'+selected.z+'" r="'+Math.max(size*.7,7*k)+'" fill="none" stroke="#9c3e2a" stroke-width="'+(.17*a)+'"/></g>';
 }
 if(visible.has('task'))mission.tasks.forEach((task,i)=>{
  const p=scene.placements.find(q=>q.id===task.placementId);
  if(!visible.has(p.layer)||p.x<L||p.x>R||p.z<T||p.z>B)return;
  let x,z;
  const reach=18*k;
  for(let j=0;j<32;j++){
   const t=-Math.PI/2+Math.PI*j*.293,d=reach*(1+Math.floor(j/8)*.63);
   x=tclamp(p.x+Math.cos(t)*d,L+13*k,R-13*k);
   z=tclamp(p.z+Math.sin(t)*d,T+13*k,B-13*k);
   if(busy.every(([u,v])=>Math.hypot(x-u,z-v)>25*k)&&!(x>R-40*k&&z<T+65*k)&&!(x>R-113*k&&z>B-46*k)&&!(x<L+82*k&&z>B-40*k))break;
  }
  busy.push([x,z]);
  const stroke=p===selected?'#90412f':'#974431';
  out+='<g data-task="'+i+'"><line x1="'+p.x+'" y1="'+p.z+'" x2="'+x+'" y2="'+z+'" stroke="'+stroke+'" stroke-width="'+1.5*k+'"/><circle r="'+k*2.7+'" cx="'+p.x+'" cy="'+p.z+'" fill="'+stroke+'"/><circle r="'+k*11.5+'" cx="'+x+'" cy="'+z+'" fill="'+(p===selected?stroke:'#fff8e4')+'" stroke="'+(p===selected?'#fff8e4':stroke)+'" stroke-width="'+1.6*k+'"/><text x="'+x+'" y="'+(z+k*4)+'" text-anchor="middle" fill="'+(p===selected?'#fff8e4':stroke)+'" font-family="system-ui,sans-serif" font-size="'+(k*12)+'" font-weight="700">'+(i+1)+'</text></g>';
 });
 $('marks').innerHTML=out
}
function details(){
 const a=asset,p=selected;
 const entries=sections[a.id];
 const choices=p?scene.placements.filter(x=>x.asset===a.id):[];
 const row=(k,v)=>'<div><dt>'+escape(k)+'</dt><dd>'+escape(v)+'</dd></div>';
 const ref=a.references,base=ref[0]?.split('/').at(-1);
 let h='<h2>'+escape(a.name)+'</h2><div class="bits"><span class="badge '+(a.model?'':'planned')+'">'+status[a.status]+'</span>'+escape(a.group||'Hanedan')+' · '+a.priority+'</div>';
 if(p){
  h+='<p>'+escape(p.group)+'</p><div class="id">'+p.id+'</div>';
  const [w,d]=a.dimensions,r=p.yaw*180/Math.PI;
  h+='<dl class="details">'+row('Doğu X / Güney Z',munit(p.x)+'  /  '+munit(p.z))+row('Yükseklik Y',munit(p.y||0))+row('Dönüş / ölçek',fmt(r,1)+'°  /  '+fmt(p.scale,3)+' ×')+row('En × derinlik',fmt(w*p.scale)+' × '+fmt(d*p.scale)+' m');
  if(p.support){
   const base=scene.placements.find(v=>v.id===p.support);
   h+=row('Dayanak',A[base.asset].name)
  }
  h+='</dl>';
  if(a.building)h+='<p>'+escape(a.building.effect)+'</p>';
  if(a.character)h+='<p>'+escape(a.character.role)+' · '+escape(a.character.story)+'</p>';
  if(!visible.has(p.layer))h+='<p class="muted">Seçili katman gizli. Haritada görmek için '+layers[p.layer][0]+' katmanını aç.</p>';
 }else{
  h+='<div class="id">'+a.id+'</div><p>'+escape(a.portrait.context)+'</p>';
  h+='<p class="muted">'+(ref.length?'Yeni pafta hazır.':'Yeni pafta henüz eklenmedi.')+' Kullanıcı onayına kadar 3B üretim askıda.</p>'
 }
 if(choices.length>1)h+='<select id="here" aria-label="Aynı sahnedeki örnekler">'+choices.map((q,i)=>option(q.id,(i+1)+' / '+choices.length+' · '+q.group,q===p)).join('')+'</select>';
 if(entries.length>1)h+='<select id="where" aria-label="Göründüğü sahneler">'+entries.map(m=>option(M.indexOf(m),m.id+' · '+m.area,m===mission)).join('')+'</select>';
 if(a.measurement)h+='<p class="muted">'+fmt(a.measurement.meshTriangles)+' üçgen · '+fmt(a.measurement.bytes/1048576)+' MiB</p>';
 if(a.budget&&!a.model)h+='<p class="muted">Tahmini bütçe '+fmt(a.budget.meshTriangles)+' üçgen. Paket modeli bekleniyor.</p>';
 h+='<div class="links">';
 if(p&&a.model)h+='<a id="locate" href="../Sehirler.html#s='+encodeURIComponent(mission.scene)+'&amp;focus='+encodeURIComponent(p.id)+'" class="primary">'+icon('pin')+'Sahnede bul</a>';
 if(a.model||a.portrait&&a.references.length)h+='<a href="../Sehirler.html#'+(a.portrait?'r=':'a=')+encodeURIComponent(a.id)+'" id="inspect"'+(a.portrait?' class="primary"':'')+'>'+icon(a.portrait?'image':'model')+(a.portrait?'Portreyi aç':'Modeli incele')+'</a>';
 if(a.model)h+='<a href="'+local(a.model)+'" download>'+(a.upgrades?'GLB 1':'GLB')+'</a>';
 for(const u of a.upgrades||[])if(u.model)h+='<a href="'+local(u.model)+'" download title="'+fmt(u.measurement.meshTriangles)+' üçgen · '+fmt(u.measurement.bytes/1048576)+' MiB">GLB '+u.level+'</a>';
 if(a.alternative?.model)h+='<a href="'+local(a.alternative.model)+'" download>'+escape(a.name)+' · Tripo</a>';
 ref.forEach((path,i)=>{h+='<button data-art="'+i+'" class="'+(i===0&&!a.model?'primary':'')+'">'+icon('image')+(i===0?'Pafta · '+base.split('.')[0]:'Tekli çizim')+'</button>'});
 if(a.tripoSource)h+='<a href="'+local(a.tripoSource.path)+'" download>'+icon('model')+'Özgün Tripo · '+fmt(a.tripoSource.measurement.bytes/1048576)+' MiB</a>';
 h+='</div>';
 if(ref.length)h+='<p class="muted">'+base+' · '+a.slot+'. çalışma'+(a.portrait?' · Ön ve profil':'')+'</p>';
 $('selection').innerHTML=h;
 if($('here'))$('here').onchange=e=>selectItem(e.target.value,true);
 if($('where'))$('where').onchange=e=>openScene(+e.target.value,a.id)
}
function panorama(){
 const {sheet,slot}=mission.landscape;
 const src=local(sheet),i=slot-1;
 const col=i%2,row=Math.floor(i/2);
 const x=(1+2*col)*.52-.5,y=(1+2*row)*.52-.5;
 const button=$('painting');
 button.hidden=true;
 const image=new Image();
 image.onload=()=>{
   if(sheet!==mission.landscape.sheet||slot!==mission.landscape.slot)return;
   for(const id of ['painting','view']){
    const style=$(id).style;
    style.backgroundImage='url("'+src+'")';
    style.backgroundSize='208% 312%';
    style.backgroundPosition=(100*x/1.08)+'% '+(100*y/2.12)+'%';
   }
   button.hidden=false
 };
 image.src=src;
 $('panTitle').textContent=mission.id+' · '+mission.area;
 $('view').setAttribute('aria-label',scene.description);
 $('panText').textContent=scene.description;
 $('panSheet').href=src;
 $('panSheet').textContent=sheet.split('/').at(-1).split('.')[0]+' · Tüm paftayı aç';
 $('panTour').href=$('tour').href
}
function viewArt(i){
 const path=asset.references[i],url=local(path),name=path.split('/').at(-1);
 $('artTitle').textContent=asset.name+' · '+(i===0?asset.slot+'. çalışma':'Tekli çizim');
 $('plate').alt=asset.name+' referans paftası';
 $('plate').hidden=false;
 $('caption').innerHTML='<a href="'+url+'" target="_blank" rel="noopener">'+name+' dosyasını aç</a>';
 $('plate').onerror=()=>{
  $('plate').hidden=true;
  $('caption').textContent='Pafta bu konumda bulunamadı. Beklenen dosya '+path
 };
 $('plate').src=url;
 $('art').showModal()
}
function fitBox(){
 zoom=Math.min(8,Math.max(1,zoom));
 const u=32/zoom,v=26/zoom;
 cx=Math.max(-32+u,Math.min(32-u,cx));
 cz=Math.max(-26+v,Math.min(26-v,cz));
 map.setAttribute('viewBox',[cx-u,cz-v,2*u,2*v].join(' '));
 const size=zoom>4?1:zoom>2?2:5;
 $('scaleBar').innerHTML=size+' m<span></span>';
 $('scaleBar').style.width=(100*size*zoom/64)+'%';
 $('less').disabled=zoom<=1;
 $('more').disabled=zoom>=8;
 $('tip').hidden=true;drawMarks()
}
function project(x,z){
 const bounds=map.getBoundingClientRect();
 return {x:cx+((x-bounds.left)/bounds.width-.5)*64/zoom,z:cz+((z-bounds.top)/bounds.height-.5)*52/zoom}
}
function zoomAt(factor,pt){
 const next=Math.max(1,Math.min(8,zoom*factor)),pos=pt||selected||{x:cx,z:cz};
 cx=pos.x+(cx-pos.x)*zoom/next;
 cz=pos.z+(cz-pos.z)*zoom/next;
 zoom=next;fitBox()
}
function hover(e){
 const tip=$('tip'),bounds=map.getBoundingClientRect(),node=e.target.closest('[data-id],[data-task]');
 if(!node){tip.hidden=true;return}
 const p=scene.placements.find(q=>q.id===(node.dataset.id||mission.tasks[+node.dataset.task]?.placementId));
 if(!p)return;
 tip.textContent=A[p.asset].name+' · '+munit(p.x)+' / '+munit(p.z);
 tip.hidden=false;
 tip.style.left=Math.max(8,Math.min(bounds.width-tip.offsetWidth-8,e.clientX-bounds.left+10))+'px';
 tip.style.top=Math.max(8,e.clientY-bounds.top-tip.offsetHeight-10)+'px'
}
function chooseMap(e,node){
 let id=node?.dataset.id;
 if(node?.dataset.task!==undefined)id=mission.tasks[+node.dataset.task].placementId;
 if(!id){
  const pt=project(e.clientX,e.clientY),radius=11*64/(map.clientWidth*zoom);
  let near=radius;
  for(const p of scene.placements){
   if(!visible.has(p.layer))continue;
   const l=Math.hypot(p.x-pt.x,p.z-pt.z);
   if(l<near){near=l;id=p.id}
  }
 }
 if(id)selectItem(id)
}
let drag=null,pointers=new Map();
const pointerSpan=()=>{const [a,b]=pointers.values();return Math.max(10,Math.hypot(a.x-b.x,a.y-b.y))};
map.addEventListener('wheel',e=>{
 if(!e.ctrlKey&&zoom===1&&e.deltaY>0)return;
 e.preventDefault();
 zoomAt(Math.exp(-Math.max(-.5,Math.min(.5,e.deltaY*.0018))),project(e.clientX,e.clientY))
},{passive:false});
map.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 map.setPointerCapture(e.pointerId);
 drag={x:e.clientX,y:e.clientY,cx,cz,node:e.target.closest('[data-id],[data-task]'),moved:false};
 if(pointers.size>1)drag.moved=true;
 $('tip').hidden=true
});
map.addEventListener('pointermove',e=>{
 if(!drag||!pointers.has(e.pointerId)){if(e.pointerType==='mouse')hover(e);return}
 if(pointers.size>1){
  const old=pointerSpan();
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const [a,b]=pointers.values();
  zoomAt(pointerSpan()/old,project((a.x+b.x)/2,(a.y+b.y)/2));
  drag.moved=true;return
 }
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.hypot(dx,dy)>4||drag.moved){
  drag.moved=true;map.classList.add('drag');
  cx=drag.cx-dx*64/map.clientWidth/zoom;
  cz=drag.cz-dy*52/map.clientHeight/zoom;
  fitBox()
 }
});
function pointerEnd(e){
 if(drag&&!drag.moved&&e.type==='pointerup')chooseMap(e,drag.node);
 pointers.delete(e.pointerId);
 if(!pointers.size){drag=null;map.classList.remove('drag')}
 else{const p=pointers.values().next().value;drag={x:p.x,y:p.y,cx,cz,moved:true}}
}
map.addEventListener('pointerup',pointerEnd);
map.addEventListener('pointercancel',pointerEnd);
map.addEventListener('pointerleave',()=>{$('tip').hidden=true});
$('items').onclick=e=>{
 const b=e.target.closest('button');
 if(!b)return;
 if(b.dataset.asset)selectAsset(b.dataset.asset);
 else openScene(+b.dataset.scene)
};
$('legend').onclick=e=>{
 const k=e.target.closest('[data-layer]')?.dataset.layer;
 if(!k)return;
 if(visible.has(k))visible.delete(k);else visible.add(k);
 draw();details();$('legend').querySelector('[data-layer="'+k+'"]').focus({preventScroll:true})
};
$('tasks').onclick=e=>{
 const i=e.target.closest('[data-task]')?.dataset.task;
 if(i!==undefined){selectItem(mission.tasks[i].placementId,true);if(innerWidth<=710)$('title').scrollIntoView({block:'start'})}
};
$('selection').onclick=e=>{
 const i=e.target.closest('[data-art]')?.dataset.art;
 if(i!==undefined)viewArt(+i)
};
$('painting').onclick=()=>$('panorama').showModal();
$('panClose').onclick=()=>$('panorama').close();
$('panorama').onclick=e=>{if(e.target===$('panorama'))$('panorama').close()};
$('artClose').onclick=()=>$('art').close();
$('art').onclick=e=>{if(e.target===$('art'))$('art').close()};
$('prev').onclick=()=>changePage(-1);
$('next').onclick=()=>changePage(1);
$('menuButton').onclick=()=>menu(true);
$('closeMenu').onclick=()=>menu(false);
$('mobileShade').onclick=()=>menu(false);
$('search').oninput=indexList;
$('filter').onchange=indexList;
$('resetFilters').onclick=()=>{$('search').value='';$('filter').value='';indexList();reveal()};
$('tabScene').onclick=()=>startTab('scene');
$('tabAsset').onclick=()=>startTab('asset');
$('openPortrait').onclick=()=>selectAsset(mission.portrait);
$('less').onclick=()=>zoomAt(1/1.5,{x:cx,z:cz});
$('more').onclick=()=>zoomAt(1.5);
$('fit').onclick=()=>{zoom=1;fitBox()};
document.addEventListener('keydown',e=>{
 if($('art').open||$('panorama').open)return;
 if(e.key==='Escape'){menu(false);return}
 if(e.target.closest('input,select,textarea')||e.metaKey||e.altKey||e.ctrlKey)return;
 if(e.key==='ArrowLeft')changePage(-1);
 if(e.key==='ArrowRight')changePage(1);
 if(e.key==='+'||e.key==='=')zoomAt(1.5);
 if(e.key==='-')zoomAt(1/1.5,{x:cx,z:cz});
 if(e.key==='0'){zoom=1;fitBox()}
 if(e.key==='/'){e.preventDefault();if(window.innerWidth<=960)menu(true);$('search').focus()}
});
window.addEventListener('hashchange',useHash);
window.addEventListener('resize',()=>{if(window.innerWidth>960)menu(false);fitBox()});
startTab('scene');useHash();
</script>
</body>
</html>
