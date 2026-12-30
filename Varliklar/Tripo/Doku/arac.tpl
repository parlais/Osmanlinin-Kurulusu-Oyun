<!doctype html>
<html lang="tr">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Sahne dokuları · Beylikten Cihana</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#163c37;background:#f4eee1;font:16px/1.5 system-ui,sans-serif}h1,h2,p{margin:0}
header{background:#0e3a35;border-bottom:3px solid #c4a15d;color:#fff3ce}
nav,main{max-width:1100px;margin:auto;padding:0 4%}nav{min-height:68px;display:flex;align-items:center;gap:12px}
nav b{font:21px Georgia,serif}nav span{margin-left:auto;font-size:14px}svg{width:32px;height:40px}
main{padding-block:38px}.intro{max-width:780px}h1{font:clamp(32px,5vw,48px)/1.14 Georgia,serif;letter-spacing:-1px;margin-bottom:12px}
h2{font:26px/1.2 Georgia,serif}p{color:#475d54}.files{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:26px 0}
.file{display:grid;grid-template-columns:32px 1fr;align-items:center;gap:6px 12px;padding:18px 20px;background:#fffdf5;border:1px solid #d4c5a9;border-radius:12px}
.file.done{border-color:#518b73;background:#f9fff9}.file.error{border-color:#a54835}.error small{color:#a43d26}
.number{background:#e7dfc2;display:grid;place-items:center;border-radius:50%;width:32px;height:32px;font-weight:bold}
.done .number{background:#21624d;color:white}.file b{font-weight:620;overflow-wrap:anywhere}.file small{grid-column:2;line-height:1.4;color:#68593e;min-height:20px}
.file{position:relative;cursor:pointer;grid-template-columns:32px minmax(0,1fr)}
.file input{position:absolute;width:1px;height:1px;opacity:0;overflow:hidden}
.file:focus-within{outline:3px solid #b46b22;outline-offset:3px}
.pick{display:flex;grid-column:2;align-items:center;min-width:0;gap:10px;margin:4px 0;font-size:14px}
.pick strong{border-radius:6px;color:#173f36;padding:10px 13px;background:#ecdfbf;font-weight:620;white-space:nowrap}
.pick span{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.file:hover strong{background:#e0cea2}
section{padding:23px;border-radius:12px;background:#fffdf5;border:1px solid #d4c5a9}
.row{display:flex;gap:20px;align-items:flex-end;flex-wrap:wrap}.row label{flex:1;min-width:min(250px,100%);font-weight:620}
select,button,a{font:inherit;color:inherit;display:block;padding:11px 14px;min-height:48px;border:1px solid #b4b79e;border-radius:8px}
select{background:white;width:100%;margin-top:6px;text-overflow:ellipsis}button,a{cursor:pointer;border:0;background:#135445;color:#fff8e3;font-weight:620}
button:disabled{cursor:default;background:#d8dfd6;color:#52645d}button:enabled:hover,a:hover{background:#246854}a{text-align:center;text-decoration:none}
:focus-visible{outline:3px solid #b46b22;outline-offset:3px}#state{font-size:15px;margin-top:12px}#state.bad{color:#932b19}
#result{margin-top:14px}progress{accent-color:#256046;width:100%;margin-top:14px}
.info{border-top:1px solid #ded6c1;margin-top:22px;padding-top:19px}.info p{margin:5px 0 15px;font-size:15px}
#thumbs{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:12px}
figure{background:#f4ecd8;border-radius:9px;overflow:hidden;margin:0;text-align:center;position:relative}
figure img{display:block;width:100%;height:113px;object-fit:contain}figure span{position:absolute;inset:5px 5px auto auto;background:#fffcf1dc;border-radius:6px;padding:2px 6px;font:bold 12px system-ui,sans-serif}
figcaption{font-size:13px;line-height:1.3;padding:8px 4px;overflow-wrap:anywhere}footer{color:#536259;font-size:14px;margin:17px 2px}
[hidden]{display:none!important}
@media(max-width:740px){.files{grid-template-columns:1fr;gap:10px;margin-block:18px}.file{padding:14px}.row{gap:10px}main{padding-block:22px}nav b{font-size:18px}nav span{font-size:12px}section{padding:16px}.row button{width:100%}#thumbs{grid-template-columns:repeat(auto-fit,minmax(80px,1fr));gap:7px}figure img{height:92px}.intro p{font-size:15px}}
@media(max-width:370px){nav span{display:none}.file b{font-size:15px}.file small,.file .pick{grid-column:1/-1}}
</style>
<header><nav><svg viewBox="0 0 38 44" fill="none" stroke="#e6c580" stroke-width="1.7" aria-hidden="true"><path fill="#914727" d="M2 4L19 1 36 4V27L19 42 2 27Z"/><path d="M19 32V10m-8 5 8 8 8-8m-16 8 8 8 8-8M15 14l4-5 4 5"/></svg>
<b>Beylikten Cihana</b><span>Çevrimdışı atölye</span></nav></header>
<main>
<div class="intro"><h1>Sahneye 2K doku ekle</h1>
<p>İki ZIP dosyasını açmadan seç. İstediğin sahnedeki Tripo modellerine ayrıntılı renk, yüzey ve normal dokularını ekleyip yeni bir GLB kaydet.</p></div>
<div class="files">
<label id="scenesBox" class="file"><span class="number">1</span><b>Sahneler.zip</b>
<input type="file" id="scenes" accept=".zip" aria-label="Sahneler.zip"><span class="pick"><strong>Arşiv seç</strong><span id="scenesFile">Dosya seçilmedi</span></span><small id="scenesNote" aria-live="polite">Düzenlenebilir görev sahneleri</small></label>
<label id="modelsBox" class="file"><span class="number">2</span><b>Tripo-Modeller.zip</b>
<input type="file" id="models" accept=".zip" aria-label="Tripo-Modeller.zip"><span class="pick"><strong>Arşiv seç</strong><span id="modelsFile">Dosya seçilmedi</span></span><small id="modelsNote" aria-live="polite">68 nesne ve 42 karakter</small></label>
</div>
<section>
<div class="row">
<label>Sahne<select id="choice" disabled><option>Önce sahne arşivini seç</option></select></label>
<button id="build" disabled>2K GLB hazırla</button>
</div>
<progress id="bar" hidden></progress>
<p id="state" role="status" aria-live="polite">Dosyalar bu cihazda işlenir. İnternet bağlantısı ve Tripo kredisi gerekmez.</p>
<a id="result" hidden>GLB indir</a>
<div class="info"><h2 id="title">Model örnekleri</h2><p id="caption">Sahneyi seçtiğinde burada o sahnenin karakterleri ve nesneleri görünür.</p>
<div id="thumbs"></div></div>
</section>
<footer>Yeni dosya sahnenin ölçülerini, konumlarını ve hareket ettirebileceğin parçaları korur. Oluşan GLB büyük olabilir. Bilgisayar tarayıcısı önerilir.</footer>
</main>
<script type="application/json" id="modelsData"><!--CATALOG--></script>
<script>
'use strict';
<!--STUDIO-->
<!--ZIP-->
<!--SCRIPT-->
</script>
</html>
