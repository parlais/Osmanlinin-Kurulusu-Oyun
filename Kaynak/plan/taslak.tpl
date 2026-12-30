<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Beylikten Cihana • Hikâye ve denge planı</title>
<style>
:root{--night:#0b3332;--forest:#13544c;--ink:#192f2d;--red:#8b3629;--gold:#e3b974;--cream:#f7f3e9;--page:#fffef9;--light:#eae4d3;--line:#d9d5c5;--soft:#596862;--serif:Georgia,'Liberation Serif',serif;--sans:'Segoe UI',Arial,sans-serif}
*{box-sizing:border-box}
body{margin:0;background:var(--cream);color:var(--ink);font:16px/1.51 var(--sans);font-variant-numeric:tabular-nums}
button,input,select{font:inherit;color:inherit}button,select,summary{cursor:pointer}button{background:none;border:none;line-height:1.3}button:disabled{opacity:.5;cursor:default}
a{color:var(--forest);text-underline-offset:3px}a:hover{color:var(--red)}:focus-visible{outline:3px solid #bd701a;outline-offset:3px}
h1,h2,h3,p{margin:0}h1,h2,h3{font-family:var(--serif);line-height:1.1;font-weight:500;letter-spacing:-.025em}h1{color:#fff8e6;font-size:clamp(40px,4.6vw,66px)}h2{font-size:clamp(29px,3vw,42px)}h3{font-size:26px}
p+p{margin-top:9px}b,strong{font-weight:700}small,.hint{color:var(--soft);font-size:14px;line-height:1.48}.wrap{width:min(1160px,92%);margin:auto}
header{position:relative;overflow:hidden;background:var(--night);isolation:isolate}header .wrap{padding:26px 0 29px;position:relative}
header p{color:#d5e3d9;max-width:600px;font-size:16px;margin-top:10px}header svg.land{width:55%;height:100%;position:absolute;right:0;bottom:0;z-index:-2}
header:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#0b3332 0%,#0b3332 45%,#0b333200 73%);z-index:-1}
.cap{display:block;color:var(--red);font-size:12px;font-weight:700;letter-spacing:.14em;line-height:1.35;text-transform:uppercase}
header .cap{color:#efd19c;display:flex;align-items:center;gap:10px;margin:0 0 9px}
nav{background:#fffdf7;border-bottom:1px solid var(--line)}nav .wrap{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}nav button{position:relative;min-height:59px;color:#465c55;text-align:left;display:flex;gap:12px;align-items:center;font-weight:650;padding:9px 0}nav button i{font:italic 19px var(--serif);color:var(--red)}
nav button[aria-pressed=true]{color:var(--forest)}nav button[aria-pressed=true]::after{content:"";position:absolute;bottom:-1px;left:0;right:0;background:var(--red);height:3px}nav button:hover{color:var(--red)}
main.wrap{margin:28px auto 45px;min-height:450px} [hidden]{display:none!important}
button.solid,button.ghost{min-height:44px;padding:11px 19px;font-size:15px;font-weight:650;border:1px solid var(--forest);border-radius:6px}
button.solid{color:white;background:var(--forest)}button.solid:hover{background:var(--night)}button.ghost{color:var(--forest);background:transparent}button.ghost:hover{background:#e5ede7}
.box{background:var(--page);border:1px solid var(--line);border-radius:11px}
.over{display:grid;grid-template-columns:1fr auto;align-items:center;gap:26px;margin-bottom:22px}
.over .hint{margin-top:9px;font-size:15px}.intro{max-width:725px}.statline{display:flex;gap:0;align-items:center;justify-content:space-between;flex-wrap:wrap}
.statline>div{display:grid;gap:1px;justify-items:start;padding:2px 21px;border-left:1px solid var(--line)}.statline>div:first-child{border:0;padding-left:0}.statline>div:last-child{padding-right:0}
.statline strong{font:600 30px var(--serif);line-height:1.15;color:var(--forest)}.statline small{font-size:13px}
#saat{display:grid;grid-template-columns:1.1fr 1fr 1fr 1fr;gap:25px;background:#ece8db;border-radius:9px;padding:17px 22px;margin-bottom:25px;align-items:center}
#saat .result{border-right:1px solid #ccc6b2;display:grid;align-content:center}#saat .result b{font-size:24px;font-family:var(--serif);line-height:1.2;color:var(--red)}
label.slider{display:flex;justify-content:space-between;font-size:14px;gap:5px;flex-wrap:wrap}output{font-weight:700}input[type=range]{display:block;width:100%;margin:9px 0 0;accent-color:var(--forest);cursor:pointer}
.grid{display:grid;grid-template-columns:300px minmax(0,1fr);gap:24px;align-items:start}
#eraList{display:grid;gap:2px}#eraList button{display:flex;align-items:center;gap:12px;text-align:left;padding:11px 10px 11px 12px;min-height:49px;border-radius:6px;color:var(--ink)}
#eraList button span.num{font:600 17px var(--serif);min-width:28px;text-align:center;color:#875724}
#eraList button b{font-weight:600;font-size:15px}#eraList button small{margin-left:auto;min-width:25px;text-align:right}
#eraList button:hover{background:#e7e4d5}#eraList button[aria-pressed=true]{background:var(--night);color:#fffaf1}#eraList button[aria-pressed=true] span.num,#eraList button[aria-pressed=true] small{color:var(--gold)}
#eraList button.bridge b{font-style:italic;font-weight:400}#eraList button.bridge{margin-left:15px;border-left:2px solid #b59a67}
#eraMobile{display:none}.inner{padding:25px 28px}.inner h2,.inner h3{margin:8px 0 10px}.era .intro{max-width:660px}.era p{font-size:16px}.era p.person{font-size:14px;color:var(--forest);margin:13px 0 0}
.row{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}
.eraTools{padding:14px 0 9px;margin-top:15px;border-top:1px solid var(--line)}
.visit{display:flex;gap:9px;flex-wrap:wrap;margin:4px 0 16px 52px}
.visit a{display:inline-flex;align-items:center;min-height:38px;border:1px solid var(--forest);border-radius:6px;padding:7px 12px;background:var(--forest);color:#fffdf6;text-decoration:none;font-size:14px}
.visit a+a{color:var(--forest);background:transparent}
.visit a:hover,.visit a:focus-visible{background:var(--night);color:#fff}
@media(max-width:720px){.visit{margin-left:0}}
summary{list-style:none}summary::-webkit-details-marker{display:none}
details.mission{border-top:1px solid #e5dfd0}details.mission summary{display:grid;grid-template-columns:47px auto 19px;gap:6px;align-items:center;font-size:16px;padding:13px 0;font-weight:600}
details.mission summary:hover{color:var(--red)}details.mission summary span:first-child{font:italic 17px var(--serif);color:var(--red)}
details.mission summary:after{content:'+';font-size:23px;line-height:1;color:var(--forest);font-weight:400;text-align:center}details[open].mission summary:after{content:'−'}
.tasks{list-style:none;margin:0 0 15px 52px;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:8px 14px;font-size:15px}.tasks li{display:flex;align-items:baseline;gap:8px}
.tasks i{font:italic 15px var(--serif);color:var(--red);display:inline-flex;justify-content:center;flex-shrink:0;height:21px;width:21px;background:#f7eddb;border-radius:50%;align-self:baseline;align-items:center}
.link{color:var(--forest);text-decoration:underline;text-underline-offset:3px;font-size:14px;padding:5px 0;font-weight:600}
.src{border-top:1px solid var(--line);padding-top:14px;margin-top:15px;font-size:14px;color:var(--soft)}.src a{display:inline-block;margin-right:10px}
.asidecopy{padding:15px 7px 4px;border-top:1px solid var(--line);margin:12px 0}.asidecopy p{margin-top:8px}
input[type=search],select,input[type=number]{background:white;border:1px solid #bfbeb2;border-radius:5px;min-height:41px;padding:7px 10px;width:100%}
input[type=search]{margin-bottom:12px;padding:10px 12px}
#hits{margin:0 0 12px;max-height:430px;overflow-y:auto}#hits button{text-align:left;display:block;width:100%;padding:12px 7px;border-top:1px solid var(--line);font-size:15px}#hits button:hover{background:#eae6d8}
#hits button small{display:block;font-size:12px;color:var(--red)}#hits:empty{display:none}
.note{background:#f3ebd8;border-left:3px solid #b07c37;color:#59472c;padding:13px 16px;font-size:14px;border-radius:0 6px 6px 0;margin:14px 0}
.endrow{border-top:1px solid var(--line);padding-top:16px;margin-top:14px}.minihelp{font-size:14px;color:var(--soft);margin-top:12px}
footer{padding:20px 0 32px;color:#52675e;border-top:1px solid #d2cdbc;font-size:13px}
footer .wrap{display:flex;gap:8px 24px;justify-content:space-between;flex-wrap:wrap}
.decisiongrid{display:grid;grid-template-columns:minmax(0,1.62fr) minmax(290px,1fr);gap:23px;align-items:start}.choicegrid{display:grid;gap:13px;margin:22px 0 18px}
.choice{display:grid;grid-template-columns:35px 1fr;gap:12px;padding:17px;border-radius:9px;background:#f6f4eb;border:1px solid #dcd6c2;text-align:left}
.choice b{font-size:17px;color:var(--forest)}.choice span:last-child{display:grid;gap:4px}.choice i{font:600 22px var(--serif);align-self:start;color:var(--red);border:1px solid #c1a36f;border-radius:50%;display:grid;place-items:center;height:35px}.choice:hover{background:#edf2ea;border-color:var(--forest)}
.choice .numbers{font-size:13px;color:#775226;font-weight:600;line-height:1.55}
.progress{height:5px;display:grid;gap:5px;grid-template-columns:repeat(6,1fr);margin:0 0 20px}.progress i{background:#e6e2d6;border-radius:4px}.progress .done{background:var(--forest)}.progress .live{background:#ae6a2c}
#choices h2{margin-top:9px}#stats{padding:21px 23px}.metrics{display:grid;grid-template-columns:repeat(2,1fr);gap:15px;margin-top:18px}
.metrics div{border-top:1px solid var(--line);padding:10px 0 0;display:grid}.metrics b{font:600 29px var(--serif);color:var(--forest)}
.ledger{margin-top:19px;border-top:1px solid var(--line);padding-top:11px}.ledger summary:after{content:' +'}.ledger[open] summary:after{content:' −'}.ledger ol{font-size:14px;margin:8px 0 0;padding-left:19px}
.ledger li{padding:3px 0}.ledger li::marker{font-family:var(--serif);color:var(--red)}
.last{font-size:14px;border-left:3px solid #639078;background:#f0f4ec;padding:11px 13px;margin-top:14px}
.controls{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0}
#talim .over .intro{max-width:790px}.duelgrid{display:grid;grid-template-columns:1fr 1fr;gap:20px}.side{padding:19px 24px}
.blazon{height:34px;width:29px;display:inline-block;clip-path:polygon(0% 0%,100% 0%,100% 70%,50% 100%,0% 70%);background:var(--forest);position:relative;flex-shrink:0}.blazon:before{content:"";position:absolute;inset:7px auto auto 9px;width:11px;height:11px;background:#ffe2a8;transform:rotate(45deg)}.side h3{display:flex;gap:11px;align-items:center;margin-bottom:15px;font-size:26px}.side.second .blazon{background:var(--red)}
.fieldrow{display:grid;grid-template-columns:repeat(2,1fr);gap:10px 16px;font-size:14px}.fieldrow label{display:grid;gap:5px;color:#415651}.fieldrow label input,.fieldrow label select{font-size:16px;color:var(--ink);min-width:0}.fieldrow label.wide{grid-column:1/-1}
.duelinfo{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:24px;margin-top:20px;background:#113b37;color:#fefcf4;padding:22px 25px;border-radius:9px}
.duelinfo .cap{color:#f3cf8c}.duelinfo h3{margin:7px 0 8px;font-size:29px}.duelinfo p{color:#dfebe2;font-size:15px}
.duelinfo p+p{margin-top:5px}.scorebar{display:grid;grid-template-columns:1fr 38px;gap:3px 10px;align-items:center;font-size:15px}.scorebar+.scorebar{margin-top:13px}.scorebar b{font-family:var(--serif);font-size:25px;grid-column:2;grid-row:1/3;text-align:right}
.scorebar .bar{background:#54716b;border-radius:4px;height:7px;overflow:hidden}.scorebar .bar i{display:block;height:inherit;background:#e8c488;border-radius:4px}.scorebar small{color:#c1d4ce;font-size:13px;grid-column:1/-1}.duelinfo.warn{background:#703326}
.infobox{margin-top:16px;font-size:15px}.infobox summary{font-weight:650;padding:13px 0;cursor:pointer;color:var(--forest)}.infobox summary:after{content:' +'} .infobox[open] summary:after{content:' −'}.infobox p{max-width:930px}
@media(max-width:960px){.grid{grid-template-columns:248px 1fr;gap:16px}.statline>div{padding:2px 10px}.inner{padding:19px}.tasks{margin-left:0;grid-template-columns:1fr}.over{gap:18px}.side{padding:16px}#saat{gap:12px}.duelinfo{grid-template-columns:1fr}header svg.land{width:53%}header p{max-width:430px}#eraList button{gap:7px;padding-inline:6px}}
@media(max-width:760px){.over{display:flex;align-items:stretch;flex-direction:column}.grid,.decisiongrid,.duelgrid{grid-template-columns:1fr}.wrap{width:92%}header .wrap{padding:19px 0 20px}header svg.land{opacity:.54;width:74%}header:after{background:linear-gradient(90deg,#0b3332 0%,#0b3332ab 60%,#0b333218)}header .cap{font-size:10px}.statline strong{font-size:26px}header p{font-size:14px;max-width:84%}
nav .wrap{gap:9px}nav button{gap:5px;justify-content:center;text-align:center;font-size:14px;min-height:53px}nav button i{display:none}main.wrap{margin-top:20px}#saat{grid-template-columns:1fr 1fr;gap:17px 20px;padding:16px}#saat .result{border:0}#saat .result b{font-size:22px}
#eraList,.asidecopy{display:none}#eraMobile{display:block}.grid aside{display:flex;flex-direction:column}input[type=search]{margin-bottom:9px;font-size:16px}
#stats{order:-1;padding:15px 16px}#stats h3{font-size:21px}#stats .metrics{grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0}#stats .metrics div{padding-top:4px}#stats .metrics b{font-size:23px}#stats .metrics small{font-size:12px}.ledger{margin-top:8px}.ledger:not([open]) summary{font-size:14px}#stats .hint{font-size:13px}.choice{padding:13px;grid-template-columns:27px 1fr;gap:8px}.choice i{height:27px;font-size:18px}
.over .hint{font-size:14px}#choices .cap{font-size:11px}#choices .hint{font-size:14px}.duelinfo{padding:19px}.scorebar{font-size:14px}.fieldrow{gap:10px}.era .cap{letter-spacing:.08em}.inner{padding:17px}.endrow{gap:7px}.endrow button{padding:9px 13px;font-size:14px}}
@media(max-width:410px){.wrap{width:93%}h1{font-size:36px}#saat{gap:14px;padding:13px}label.slider,small,.hint{font-size:13px}.statline>div{padding-inline:8px}.statline>div:first-child{padding-left:0}.statline>div:last-child{padding-right:0}.tasks{font-size:14px}.inner{padding:14px}.side{padding:14px}.duelinfo p,.era p{font-size:14px}h3{font-size:23px}nav button{font-size:13px}.side h3{font-size:22px}.statline small{font-size:12px}details.mission summary{font-size:15px}.controls{gap:6px}.controls button{padding:8px 12px;font-size:14px}}
</style></head>
<body><header>
<svg class="land" viewBox="0 0 800 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs><linearGradient id="sky" x1="0" x2=".9" y1=".7" y2=".2"><stop stop-color="#0b3332"/><stop offset=".75" stop-color="#4a7771"/><stop offset="1" stop-color="#476b65"/></linearGradient>
<g id="tree"><path d="M0 0q-10 -10 -1 -47Q11 -9 0 0" fill="#0c3630"/><path d="M0 -3v7" stroke="#0c3630" stroke-width="2"/></g>
<g id="home"><path d="M0 0v-13l13 -7 14 8v12" fill="#c9b58b"/><path d="M13 -20l14 8V0H13Z" fill="#927e64"/><path d="M-3 -12l15 -10 19 10Z" fill="#854438"/><path d="M5 0v-7h4v7M17 -5v-4h3v4M23 -5v-4h2v4" fill="#344c48"/></g>
<g id="tower"><path d="M0 0v-36h-2v-7h4v4h5v-4h5v4h5v-4h5v7h-2V0Z" fill="#edd5a1"/><path d="M12 0v-34l10 -2h-2V0Z" fill="#a08e70"/><path d="M5 -19v-9h3v9M16 -19v-8h2v8" fill="#3c5046"/></g>
</defs><rect width="800" height="210" fill="url(#sky)"/>
<circle cx="499" cy="78" r="56" fill="#f1d199"/><circle cx="499" cy="78" r="64" fill="none" stroke="#f1d199" opacity=".42"/>
<g stroke="#b9d5c9" stroke-width="1.2" fill="none" opacity=".5"><path d="M265 49h160m-123 6h95M602 31h154m-101 5h65M512 62h166M216 79h243"/></g>
<path d="M0 124L155 19l106 68 41 -24 66 39 120 -34 71 45 110 -69 131 78v120H0Z" fill="#63877b"/>
<path d="M0 155L238 83l52 28 78 -20 48 23 44 -18 76 26 70 -20 104 -43 90 43v108H0Z" fill="#355f57"/>
<path d="M0 166Q167 77 333 136Q405 163 527 121Q670 76 800 133v87H0Z" fill="#224c43"/>
<path d="M431 47q5 -1 8 3q3 -5 9 -5m-33 15q5 0 7 3q3 -4 8 -5m41 -30q4 -2 7 3q3 -4 9 -5" fill="none" stroke="#213f3a" stroke-width="1.7"/>
<g transform="translate(491 106)"><path d="M-52 24v-29h17v4h8v-4h8v4h8v-12h37v9h7v5h7v-5h7v23" fill="#cebc8c"/>
<path d="M-9 23V2q9 -13 18 0v21" fill="#153c37"/><use href="#tower" x="-59" y="18"/><use href="#tower" x="33" y="15"/><use href="#tower" transform="translate(-13 -6) scale(1.25)"/>
<path d="M0 -54v-32" stroke="#463823" stroke-width="2"/><path d="M0 -86q13 -5 31 3l-8 6 6 4q-13 -4 -29 0Z" fill="#983d2f"/>
</g><path d="M0 210l298 -70 34 15 97 -39q58 -15 122 1l101 30L800 97V210Z" fill="#41624e"/>
<g stroke="#889876" fill="none"><path d="M400 141Q486 86 631 153M390 155Q486 99 667 163M357 175Q487 110 648 169M424 184Q490 137 636 178"/></g>
<use href="#home" x="538" y="150"/><use href="#home" x="580" y="157"/><use href="#home" x="391" y="158"/>
<use href="#home" transform="translate(431 154) scale(1.27)"/><use href="#home" transform="translate(552 162) scale(1.25)"/>
<use href="#tree" x="416" y="150"/><use href="#tree" x="373" y="157"/><use href="#tree" x="577" y="147"/><use href="#tree" x="609" y="153"/>
<path d="M0 175Q253 121 470 164Q565 192 800 110V225H0Z" fill="#113d35"/>
<path d="M490 121Q534 130 498 148Q464 161 554 178Q597 187 566 210H499Q560 188 520 177Q445 157 493 145Q525 129 490 121" fill="#cbb17c"/>
<g transform="translate(679 155) scale(2.1)"><use href="#tree"/><use href="#tree" transform="translate(12 1) scale(.8)"/><use href="#tree" transform="translate(-13 2) scale(.7)"/></g>
<path d="M0 193Q293 133 478 210ZM581 210Q662 138 800 141V223Z" fill="#0a302b"/>
</svg>
<div class="wrap"><span class="cap"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="4.7" y="4.7" width="14.6" height="14.6"/><path d="M12 1 23 12 12 23 1 12Z"/><path fill="currentColor" d="M12 7 17 12 12 17 7 12Z"/></svg> Hikâye ve denge planı</span>
<h1>Beylikten Cihana</h1><p>Osman Gazi’den Kanuni’ye, her hükümdar bir öncekinin kararlarını devralır.</p></div></header>
<nav aria-label="Taslak bölümleri"><div class="wrap"><button aria-pressed="true" data-tab="sefer"><i>01</i> Sefer defteri</button><button aria-pressed="false" data-tab="oyna"><i>02</i> Miras hesabı</button><button aria-pressed="false" data-tab="talim"><i>03</i> Sancak talimi</button></div></nav>
<main class="wrap">
<section id="sefer">
<div class="over"><div class="intro"><h2>Hanedanın yolculuğu</h2><p class="hint">Bir dönemi seç, alt seviyeyi aç ve dört görevi incele. Fetret Devri, 4. ve 5. seviyeler arasında oynanır.</p></div>
<div class="statline"><div><strong>10</strong><small>Ana seviye</small></div><div><strong>120</strong><small>Alt seviye</small></div><div><strong>480</strong><small>Görev</small></div></div></div>
<div id="saat"><div class="result" aria-live="polite"><b id="weeks"></b><small id="hours"></small></div>
<div><label class="slider" for="minutes">Görev başına <output id="mtext"></output></label><input type="range" id="minutes" min="5" max="20" value="10" step="1"></div>
<div><label class="slider" for="daily">Günlük oyun <output id="dtext"></output></label><input type="range" id="daily" min="10" max="120" value="30" step="5"></div>
<div><label class="slider" for="days">Haftada <output id="wtext"></output></label><input type="range" id="days" min="1" max="7" value="5"></div></div>
<div class="grid"><aside><input type="search" id="query" placeholder="Görev veya dönem ara" aria-label="Ad, kod veya görev ara"><div id="hits"></div><select aria-label="Dönem seç" id="eraMobile"></select><div id="eraList"></div>
<div class="asidecopy hint"><b>Süre tahmini</b><p>Hesap, ana görevlerdeki etkin oyun süresini kapsar. Tekrarlar, talimler ve sezonlar bu hesaba girmez.</p></div>
</aside><article class="box era inner" id="era"></article></div>
</section>
<section id="oyna" hidden><div class="over"><div class="intro"><h2>Söğüt’ten Bursa’ya</h2><p class="hint">Bu hesaplayıcıda altı yatırım kararının Orhan Gazi’ye kalacak mirası nasıl değiştirdiğini incele. Haritalı oyun ayrı dosyadadır.</p></div><button class="ghost" id="reset">Başa dön</button></div>
<div class="decisiongrid"><article class="box inner" id="choices" aria-live="polite"></article><aside class="box" id="stats"></aside></div>
<p class="minihelp">Miktarlar soyut oyun birimleridir. Her karardan sonra güncel net gelir bir kez hazineye eklenir. Kararlar yalnızca bu sekme açıkken saklanır.</p>
</section>
<section id="talim" hidden><div class="over"><div class="intro"><h2>Sancak talimi</h2><p class="hint">İki oyuncunun kayıtlı düzenini karşılaştır. Bu yerel hesaplayıcıya gerçek oyuncu bağlanmaz. Sonuç, tarihî fetihleri etkilemez.</p></div><button class="ghost" id="duelReset">Örneği geri getir</button></div>
<div class="duelgrid" id="duelist"></div><div id="score" class="duelinfo" aria-live="polite"></div>
<div class="controls"><button class="ghost" id="reverse">Emirleri takas et</button><button class="ghost" id="same">Emirleri eşitle</button><button class="ghost" id="overpower">Güç farkını artır</button><button class="ghost" id="own" hidden>Kararlarımdan aktar</button></div>
<details class="infobox" open><summary>Eşleşme ve puan hesabı</summary>
<p><b>Eşleşme.</b> Dönemler aynı olmalı. Alt seviye farkı en fazla 3, ordu farkı en fazla %20, servet farkı en fazla %35 olabilir. Her yüzde, farkın büyük değere bölünmesiyle hesaplanır. İki değer sıfırsa fark da sıfırdır. Fetret ayrı bir ara havuzdur.</p>
<p><b>Servet.</b> Servet puanı, hazinedeki miktarla 10 turluk net gelirin toplamıdır. Birikim kuvvete sınırlı destek verir. Çevrimiçi sürüm önerisinde rakip ararken son 7 günün dönem içi zirveleri kullanılır. Bu denemede tek bir kayıt kullanılır.</p>
<p><b>Puan.</b> Ordu gücüne her 10 erzak için 1 puan (en çok 8), her 100 servet için 1 puan (en çok 6) ve üstün emir için 15 puan eklenir. Kesirler aşağı yuvarlanır. Savunma hücumu, hücum kuşatmayı, kuşatma savunmayı yener. Eşit puan beraberliktir.</p>
<p><b>Deney.</b> Önce emirleri eşitle, sonra ticaret ağırlıklı oyuncuya üstün emri ver. Ordusu zayıf kalan tarafın hangi koşulda üstün geldiğine bak. Sayılar ilk denge önerisidir.</p></details>
</section></main>
<footer><div class="wrap"><span>Beylikten Cihana · Hikâye ve denge planı</span><span>Süre tahminleri yalnızca ana görevleri kapsar. Tarihî çerçeve için TDV İslâm Ansiklopedisi kullanıldı. Görevler ve etkileri oyun kurgusudur.</span></div></footer>
<script>
'use strict';
const eras=__ERAS__;
/*__PORTRAITS__*/
const rounds=[
['1.01','Söğüt’te ilk kış','Obalar toplanıyor. İlk kışın eşiğinde, sınırlı insan gücünü nasıl paylaştıracaksın?','Söğüt, erken dönem Osmanlı anlatısının başlıca merkezlerinden biridir.',
['Sürülere kışlak ayır','Fazla ürününü sat. Kışın erzak sıkıntısı çekmezsin.',10,2,1,12],
['Atlı nöbeti kur','Yeni nöbetçiler için hazineden pay ayır. Yol güvenliğini artır.',-10,1,3,6]],
['1.04','Karacahisar pazarında','Pazara gelen kervanlar yolda güvenlik istiyor. Tüccarlarla nasıl bir düzen kuracaksın?','Karacahisar çevresindeki pazar ve akınlar erken dönem kaynaklarında yer alır. Buradaki anlaşma kurgudur.',
['Tezgâhları çoğalt','Daha çok tüccarı pazara al. Düzenli gelirini yükselt.',40,3,1,2],
['Kervana muhafız ver','Geçiş ücretinin bir kısmını atlılara ayır.',15,1,4,0]],
['1.07','Yenişehir’de merkez','Yeni yerleşimde çarşı ile gözetleme hattı aynı ustalara ihtiyaç duyuyor. Hangisi önce kurulacak?','1299 geleneksel kuruluş tarihidir. Kuruluşun hangi tarihle tanımlanacağı tartışmalıdır.',
['Çarşı ile ambarı bağla','Malları tek noktada topla. Tedarik kolaylaşsın.',18,2,2,8],
['Geçitlere karakol kur','Yenişehir çevresini tutacak birlikleri donat.',-5,1,4,5]],
['1.09','Bafeus’ta iki yol','1302’de Bizans kuvvetleri yaklaşıyor. Osman Gazi’nin öncüleri için iki hazırlık yolu var.','Bafeus zaferi Osman Bey’in bölgedeki nüfuzunu güçlendirdi. İki yol da bu tarihî sonuca çıkar.',
['İkmal hattını koru','Yedekleri geride tut. Erzak kaybın sınırlı kalsın.',8,0,6,-6],
['Hızlı atlı kollar çıkar','Erzak harcayarak hareket kabiliyetini artır.',0,0,7,-10]],
['1.12','Bursa önlerinde','Yıllar süren ablukanın devamı Orhan’a kalacak. Son hazırlığında hangi kaynağı güçlendireceksin?','Bursa çevresindeki abluka Osman döneminde başladı. Şehrin teslimi Orhan döneminde gerçekleşti.',
['Köylerden ikmal hattı kur','Tahıl akışını düzenle, Orhan’a dayanıklı bir tedarik ağı bırak.',8,1,3,10],
['Gözetleme hatlarını birleştir','Mevzilere destek gönder. Orhan’a eğitimli bir kuvvet bırak.',-10,1,5,4]],
['2.01','Bursa’nın teslimi','1326. Orhan Gazi olarak şehri teslim alıyorsun. İlk kaynaklarını nasıl dağıtacaksın?','Bursa 1326’da teslim oldu. Bu karar şehirdeki ilk yönetim önceliğini canlandırır.',
['Çarşıyı yeniden aç','Esnafın dönüşünü ve şehir iaşesini öncele.',9,2,5,4],
['Garnizonu güçlendir','İlk geliri kapıların ve şehir yollarının güvenliğine ayır.',-17,2,7,0]]
];
const $=s=>document.getElementById(s), fmt=n=>n.toLocaleString('tr-TR',{maximumFractionDigits:1});
const $all=s=>[...document.querySelectorAll(s)];
function tab(name){for(const s of $all('main>section'))s.hidden=s.id!==name;for(const b of $all('[data-tab]'))b.setAttribute('aria-pressed',String(b.dataset.tab===name));if(window.scrollY>document.querySelector('nav').offsetTop)document.querySelector('nav').scrollIntoView(); }
for(const b of $all('[data-tab]'))b.onclick=()=>tab(b.dataset.tab);
const taskCount=eras.reduce((sum,e)=>sum+e.list.length*4,0);
function duration(){const m=+$('minutes').value,d=+$('daily').value,w=+$('days').value; $('mtext').value=m+' dk';$('dtext').value=d+' dk';$('wtext').value=w+' gün';$('weeks').textContent=fmt(taskCount*m/d/w)+' hafta';$('hours').textContent=fmt(taskCount*m/60)+' saatlik ana hikâye'}
for(const id of ['minutes','daily','days'])$(id).oninput=duration;duration();
const codeName=e=>e.id==='F'?'Ara bölüm':'Seviye '+e.id;
function titleSlug(s){const special={'osman-i':'Osman I','murad-i':'Murad I','murad-ii':'Murad II','mehmed-i':'Mehmed I','mehmed-ii':'Mehmed II','bayezid-i':'Bayezid I','bayezid-ii':'Bayezid II','selim-i':'Selim I','suleyman-i':'Süleyman I','kose-mihal':'Köse Mihal','sogut':'Söğüt','akca-koca':'Akça Koca','suleyman-pasa':'Süleyman Paşa','evrenosogullari':'Evrenosoğulları','kosova-savaslari':'Kosova Savaşları','nigbolu-savasi':'Niğbolu Savaşı','ankara-savasi':'Ankara Savaşı','osmanlilar':'Osmanlılar','varna-muharebesi':'Varna Muharebesi','bucuktepe-vakasi':'Buçuktepe Vakası','otlukbeli-savasi':'Otlukbeli Savaşı','gedik-ahmed-pasa':'Gedik Ahmed Paşa','sahkulu-baba-tekeli':'Şahkulu Baba Tekeli','ridaniye-savasi':'Ridâniye Savaşı','caldiran-savasi':'Çaldıran Savaşı','hadim-sinan-pasa':'Hadım Sinan Paşa','mercidabik-muharebesi':'Mercidâbık Muharebesi','preveze-deniz-muharebesi':'Preveze Deniz Muharebesi','irakeyn-seferi':'Irakeyn Seferi','sigetvar':'Sigetvar','suleymaniye-camii-ve-kulliyesi':'Süleymaniye Camii ve Külliyesi','amasya-antlasmasi':'Amasya Antlaşması','germiyanogullari':'Germiyanoğulları','hamidogullari':'Hamîdoğulları','egriboz':'Eğriboz','istanbul':'İstanbul'};return special[s]||s.split('-').map(a=>a[0].toLocaleUpperCase('tr')+a.slice(1)).join(' ')}
$('eraList').innerHTML=eras.map((e,i)=>'<button data-idx="'+i+'" class="'+(e.id==='F'?'bridge':'')+'"><span class="num">'+(e.id==='F'?'✦':e.id.padStart(2,'0'))+'</span><b>'+e.name+'</b><small>'+e.list.length+'</small></button>').join('');
$('eraMobile').innerHTML=eras.map((e,i)=>'<option value="'+i+'">'+codeName(e)+' · '+e.name+'</option>').join('');
function visitMission(number){
 const start='../../Varliklar/Sehirler.html#bolum='+encodeURIComponent(number);
 const link=(view,text)=>'<a href="'+start+'&amp;bak='+view+'" target="_blank" rel="noopener">'+text+' ↗</a>';
 return '<div class="visit" role="group" aria-label="'+number+' bölümü">'+link('sahne','3B sahne')+link('harita','Tarihî harita')+link('sefer','Sefer durakları')+'</div>'
}
function renderEra(i,key,scroll){
 const e=eras[i]; $('eraMobile').value=i;
 for(const a of $all('[data-idx]'))a.setAttribute('aria-pressed',String(+a.dataset.idx===i));
 const banner=e.id==='6'?'1444–1446 arasında II. Mehmed ilk kez tahta çıkar. Varna’da orduya II. Murad komuta eder. 1446’da II. Murad yeniden tahta geçer.':e.id==='10'?'10. seviye son basamaktır. Hikâyenin ardından dört haftalık ticaret, ikmal ve talim sezonları açılır. Hanedan kaydı korunur.':e.id==='1'?'1299, geleneksel kuruluş tarihidir. Bafeus (1302), Osman Bey’in nüfuzunun yükseldiği dönüm noktasıdır.':e.id==='4'?'Ankara’daki yenilgi değişmez. Kurtardığın kayıtlar ve birlikler Fetret Devri’nin ilk görevini değiştirir.':'';
 $('era').innerHTML='<span class="cap">'+codeName(e)+' · '+e.dates+'</span><h2>'+e.name+'</h2><p class="intro">'+e.idea+'</p><p class="person"><b>'+e.feature+'</b> · '+e.heroes+'</p>'+(banner?'<div class="note">'+banner+'</div>':'')+
 eraStrip(e)+'<div class="row eraTools"><small><b>'+e.list.length+' alt seviye</b> · '+(e.list.length*4)+' görev</small><button class="link" id="unfold">Tümünü aç</button></div>'+
 e.list.map((q,j)=>'<details class="mission" id="q'+j+'" '+((key?key===q[0]:j===0)?'open':'')+'><summary><span>'+q[0]+'</span>'+q[1]+'</summary>'+periodLine(q[0])+'<ol class="tasks">'+q.slice(2).map((x,t)=>'<li><i>'+(t+1)+'</i>'+x+'</li>').join('')+'</ol>'+visitMission(q[0])+'</details>').join('')+
 '<div class="row endrow"><button class="ghost" id="prev" '+(i===0?'disabled':'')+'>← Önceki</button><button class="solid" id="next">'+(i===eras.length-1?'Mirası hesapla':'Sonraki dönem →')+'</button></div><div class="src"><b>Dönem kaynakları</b> · TDV İslâm Ansiklopedisi<br>'+e.sources.map(z=>'<a href="https://islamansiklopedisi.org.tr/'+z+'" target="_blank" rel="noreferrer">'+titleSlug(z)+'</a>').join(' ')+'</div>';
 const all=$all('.mission'), sync=()=>$('unfold').textContent=all.every(d=>d.open)?'Tümünü kapat':'Tümünü aç';
 all.forEach(d=>d.ontoggle=sync);$('unfold').onclick=()=>{const to=!all.every(d=>d.open);all.forEach(d=>d.open=to);sync()};
 watchTimeline(e,all,key);
 $('prev').onclick=()=>{if(i>0)renderEra(i-1,null,true)};$('next').onclick=()=>{if(i+1===eras.length)tab('oyna');else renderEra(i+1,null,true)};
 if(scroll){const dest=key?$('q'+e.list.findIndex(q=>q[0]===key)):$('era');dest.scrollIntoView({block:'start'});}
}
$('eraMobile').onchange=ev=>renderEra(+ev.target.value);for(const a of $all('[data-idx]'))a.onclick=()=>renderEra(+a.dataset.idx,null,$('era').getBoundingClientRect().top<0);
const norm=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i').replace(/['’]/g,'');
$('query').oninput=ev=>{
 const v=norm(ev.target.value.trim());$('hits').replaceChildren();if(!v)return;
 for(const [i,e] of eras.entries())for(const q of e.list){
 if(!norm([e.name,e.heroes,...q].join(' ')).includes(v))continue;
 let b=document.createElement('button');b.innerHTML='<small>'+e.name+' · '+q[0]+'</small>'+q[1];b.onclick=()=>{$('query').value='';$('hits').replaceChildren();renderEra(i,q[0],true)};$('hits').append(b);}
 if(!$('hits').children.length)$('hits').textContent='Bir sonuç bulunamadı.';
};renderEra(0);
const route=[]; const initial=[240,8,50,40];const advance=(s,d)=>{const n=s.map((v,j)=>v+d[j+2]);n[0]+=n[1];return n};const stateAt=steps=>steps.reduce((s,c,j)=>advance(s,rounds[j][c+4]),initial.slice());
const cash=s=>s[0]+10*s[1];const signed=v=>v>0?'+'+v:String(v).replace('-','−');
const metricNames=['Hazine','Net gelir','Ordu','Erzak'];
function renderChoice(){
 const i=route.length,s=stateAt(route);const r=rounds[i], prev=i?rounds[i-1][4+route[i-1]]:null;
 $('stats').innerHTML='<h3>'+(i<5?'Osman Gazi':'Orhan Gazi')+'</h3><div class="metrics">'+s.map((v,j)=>'<div><small>'+metricNames[j]+'</small><b>'+v+'</b></div>').join('')+'</div><div class="hint">Servet <b>'+cash(s)+'</b> · Hazine ve 10 turluk net gelir</div>'+
 (i?'<details class="ledger" '+(innerWidth>760?'open':'')+'><summary>Karar defteri ('+i+')</summary><ol>'+route.map((c,j)=>'<li>'+rounds[j][c+4][0]+'</li>').join('')+'</ol></details>':'');
 const prior=prev?'<div class="last">Son kararın <b>“'+prev[0]+'”</b>. Hazineye '+s[1]+' birim net gelir işlendi.</div>':'';
 const undo=i?'<button class="link" id="undo">← Son kararı geri al</button>':'';
 $('own').hidden=i!==6;
 const pr='<div class="progress" aria-hidden="true">'+rounds.map((r,j)=>'<i class="'+(j<i?'done':j===i?'live':'')+'"></i>').join('')+'</div>';
 if(i<6){
 const opts=(i%2===0?[0,1]:[1,0]).map((c,n)=>{const a=r[4+c];return '<button class="choice" data-path="'+c+'"><i>'+(n?'B':'A')+'</i><span><b>'+a[0]+'</b><small>'+a[1]+'</small><span class="numbers">'+metricNames.map((k,j)=>k+' '+signed(a[j+2])).join(' · ')+'</span></span></button>'}).join('');
 $('choices').innerHTML=pr+'<div class="row"><span class="cap">Karar '+(i+1)+' / 6</span><small>Alt seviye '+r[0]+'</small></div><h2>'+r[1]+'</h2><p>'+r[2]+'</p>'+(i===5?'<div class="note"><b>Taht devri.</b> Osman Gazi’den '+s[0]+' birim hazine, '+s[1]+' birim gelir, '+s[2]+' ordu gücü ve '+s[3]+' erzak devraldın.</div>':'')+'<div class="choicegrid">'+opts+'</div><p class="hint"><b>Tarih notu.</b> '+r[3]+'</p>'+prior+undo;
 for(const b of $all('[data-path]'))b.onclick=()=>{route.push(+b.dataset.path);renderChoice();if($('stats').getBoundingClientRect().top<0)(innerWidth<761?$('stats'):$('choices')).scrollIntoView()};
 }else{
 const share=route.filter(c=>c===0).length;
 $('choices').innerHTML=pr+'<span class="cap">Orhan Gazi · 2.01</span><h2>Bursa teslim oldu</h2><p>'+ (share>3?'Ticaret yolları ve ambarlara öncelik verdin. Düzenli gelirin yüksek, ordun daha küçük.':share<3?'Birliklere ve karakollara öncelik verdin. Ordun büyük, fakat ikmal payın sınırlı.':'Ekonomik yatırımlarla askerî hazırlığı dengeledin.')+'</p><div class="note">Servetin <b>'+cash(s)+'</b>, ordu gücün <b>'+s[2]+'</b>. Aynı dönemde ve aynı alt seviyedeki bir rakiple talim yapabilirsin.</div><div class="controls"><button id="playVersus" class="solid">Bu mirasla talime gir</button><button class="ghost" id="again">Farklı bir yol dene</button></div>'+undo+prior;
 $('playVersus').onclick=()=>{copyRoute();tab('talim')};$('again').onclick=()=>resetRoute();
 }
 if(i)$('undo').onclick=()=>{route.pop();renderChoice()};
}
function resetRoute(){route.length=0;renderChoice()}
$('reset').onclick=resetRoute;renderChoice();
const orders=['Savunma','Hücum','Kuşatma'];const p1=stateAt([0,0,0,0,0,0]),p2=stateAt([1,1,1,1,1,1]);
function duelPanel(j){
 const k='p'+j, label=(name,id,el,w='')=>'<label class="'+w+'" for="'+k+id+'">'+name+el+'</label>',num=(id,val,min=0,max=9999)=>'<input id="'+k+id+'" type="number" step="1" min="'+min+'" max="'+max+'" value="'+val+'">',sel=(id,items)=>'<select id="'+k+id+'">'+items.map((t,v)=>'<option value="'+v+'">'+t+'</option>').join('')+'</select>';
 return '<div class="side box '+(j?'second':'')+'"><h3><span class="blazon" aria-hidden="true"></span><span id="name'+j+'"></span></h3><div class="fieldrow">'+label('Dönem','era',sel('era',eras.map(e=>e.id==='F'?'Fetret Devri':e.id+' · '+e.name)),'wide')+label('Alt seviye','sub',num('sub',1,1,12))+label('Emir','tac',sel('tac',orders))+['Hazine','Net gelir / tur','Ordu gücü','Erzak'].map((n,l)=>label(n,l,num(l,0,l===2?1:0,l===2?100:9999))).join('')+'</div><p class="minihelp" id="wealth'+j+'"></p></div>'}
$('duelist').innerHTML=duelPanel(0)+duelPanel(1);
const field=(j,k)=>$('p'+j+k);
function setP(j,label,vals,t){$('name'+j).textContent=label;field(j,'era').value=1;field(j,'sub').value=1;field(j,'tac').value=t;vals.forEach((v,l)=>field(j,l).value=v)}
function resetDuel(){setP(0,'Çarşı Sancağı',p1,0);setP(1,'Hisar Sancağı',p2,1);drawScore()}
function copyRoute(){if(route.length<6)return;let own=stateAt(route);setP(0,'Senin beyliğin',own,0);const rich=own[2]>=75;setP(1,rich?'Çarşı Sancağı':'Hisar Sancağı',rich?p1:p2,1);drawScore()}
const gap=(a,b)=>Math.max(a,b)===0?0:Math.abs(a-b)/Math.max(a,b);
function calculate(a,b){
 const sw=gap(cash(a.s),cash(b.s)),sg=gap(a.s[2],b.s[2]);
 let reasons=[];if(a.era!==b.era)reasons.push('Dönemler farklı');if(Math.abs(a.sub-b.sub)>3)reasons.push('Alt seviye farkı 3’ü aşıyor');if(sg>0.20)reasons.push('Ordu farkı %20’yi aşıyor');if(sw>0.35)reasons.push('Servet farkı %35’i aşıyor');
 const parts=(x,y)=>[x.s[2],Math.min(8,Math.floor(x.s[3]/10)),Math.min(6,Math.floor(cash(x.s)/100)),(x.tac+1)%3===y.tac?15:0];const pts=[parts(a,b),parts(b,a)];return {sw,sg,reasons,pts,scores:pts.map(v=>v.reduce((p,n)=>p+n,0))}}
function drawScore(){
 let profiles=[],error='';
 for(let j=0;j<2;j++){
 const era=+field(j,'era').value,limit=eras[era].list.length;field(j,'sub').max=limit;let valid=true;
 for(let k of ['sub',0,1,2,3]){const input=field(j,k);if(input.value===''||!input.validity.valid){if(!error)error=(j+1)+'. taraf için '+input.parentNode.firstChild.textContent.toLocaleLowerCase('tr')+' alanına '+input.min+' ile '+input.max+' arasında bir tam sayı gir.';valid=false}}
 const s=[0,1,2,3].map(n=>+field(j,n).value);
 $('wealth'+j).innerHTML=valid?'Servet <b>'+fmt(cash(s))+'</b> · Bu dönemde '+limit+' alt seviye var.':'Değerleri kontrol et.';
 profiles.push({s,era,sub:+field(j,'sub').value,tac:+field(j,'tac').value})
 }
 const out=$('score');out.classList.toggle('warn',!!error);
 if(error){out.textContent=error;return}
 const {sg,sw,reasons,pts,scores}=calculate(...profiles);const diff='Ordu farkı %'+fmt(sg*100)+' · Servet farkı %'+fmt(sw*100);
 if(reasons.length){out.classList.add('warn');out.innerHTML='<div><span class="cap">Dereceli talim</span><h3>Eşleşme yok</h3><p>'+diff+'</p></div><div><p>'+reasons.join('. ')+'.</p><p>Sınırları bozmadan yeni bir rakip aranır. Bu sırada puansız talim yapılabilir.</p></div>';return}
 const winner=scores[0]===scores[1]?-1:scores[0]>scores[1]?0:1;
 const label=winner<0?'Beraberlik':$('name'+winner).textContent+' kazandı';
 const desc=profiles[0].tac===profiles[1].tac?'Emirler aynı. Taktik puanı eklenmedi.':'Üstün emir '+orders[profiles[pts[0][3]?0:1].tac].toLocaleLowerCase('tr')+'. Bu taraf 15 taktik puanı aldı.';
 out.innerHTML='<div><span class="cap">Eşleşme uygun</span><h3>'+label+'</h3><p>'+diff+'</p><p>'+desc+'</p></div><div>'+pts.map((p,j)=>'<div class="scorebar"><span>'+$('name'+j).textContent+'</span><b>'+scores[j]+'</b><div class="bar"><i style="width:'+scores[j]/129*100+'%"></i></div><small>'+p[0]+' ordu + '+p[1]+' erzak + '+p[2]+' servet + '+p[3]+' taktik</small></div>').join('')+'</div>';
}
$('duelist').oninput=ev=>{for(let i=0;i<2;i++)if(ev.target===field(i,'era'))field(i,'sub').value=1;drawScore()};$('duelist').onchange=drawScore;
$('duelReset').onclick=resetDuel;$('own').onclick=copyRoute;
$('reverse').onclick=()=>{const old=field(0,'tac').value;field(0,'tac').value=field(1,'tac').value;field(1,'tac').value=old;drawScore()};
$('same').onclick=()=>{field(0,'tac').value=field(1,'tac').value;drawScore()};
$('overpower').onclick=()=>{resetDuel();field(1,2).value=96;drawScore()};resetDuel();
</script></body></html>
