<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#103d37">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline' 'wasm-unsafe-eval'<!--SOURCES-->; connect-src blob: data:; base-uri 'none'; form-action 'none'">
<link rel="icon" href="data:,">
<title>Hareket atölyesi · Beylikten Cihana</title>
<style><!--CSS--></style>
</head>
<body data-mode="<!--MODE-->">
<header class="mast">
 <div class="brand">
  <svg viewBox="0 0 46 46" aria-hidden="true"><path d="M23 2 30 9H37V16L44 23 37 30V37H30L23 44 16 37H9V30L2 23 9 16V9H16Z"/><path d="m23 9 5 9 9 5-9 5-5 9-5-9-9-5 9-5Z"/><path d="M23 16 30 23 23 30 16 23Z" fill="currentColor"/></svg>
  <b>Beylikten Cihana</b><span>Hareket atölyesi</span>
 </div>
 <nav aria-label="Hareket atölyesi">
  <div class="total"><i data-icon="signal"></i><span id="total"></span></div>
  <button id="browse" aria-controls="shelf" aria-expanded="false"><i data-icon="group"></i>Kadro</button>
  <button id="help" title="Kullanım ve klavye kısayolları" aria-label="Kullanım ve klavye kısayolları"><i data-icon="info"></i><span>Bilgi</span></button>
 </nav>
</header>
<div class="layout">
 <div id="shade" hidden></div>
 <aside class="shelf" id="shelf" aria-label="Karakter seçimi">
  <div class="shelfHead"><div class="label">
   <h2>Karakterler</h2><span id="matches" role="status"></span><button class="round" id="closeShelf" aria-label="Karakter listesini kapat"><i data-icon="x"></i></button>
  </div>
  <label class="query"><i data-icon="search"></i><input id="q" type="search" autocomplete="off" placeholder="Karakter, kod veya görev ara" aria-label="Karakter, kod veya görev ara"><kbd>/</kbd></label>
  </div>
  <div id="list" role="group" aria-label="Kadro"></div>
  <div id="empty" hidden>Bu aramayla eşleşen karakter yok.<button id="clear">Aramayı temizle</button></div>
 </aside>
 <main>
  <div class="top">
   <div class="head">
    <small id="role"></small>
    <h1 id="name" aria-live="polite">Hareket atölyesi</h1>
   </div>
   <div class="topActions">
    <button id="bones" aria-pressed="false" disabled><i data-icon="bones"></i><span>İskelet</span></button>
    <a id="download" hidden><i data-icon="download"></i><span>GLB indir</span></a>
   </div>
  </div>
  <section class="studio" id="studio" aria-label="Üç boyutlu karakter">
   <canvas id="floor" aria-hidden="true"></canvas>
   <canvas id="view" tabindex="0" aria-label="Karakter görünümü. Yön tuşlarıyla döndür, artı veya eksiyle yakınlaştır."></canvas>
   <canvas id="joints" hidden aria-hidden="true"></canvas>
   <div class="angles" role="group" aria-label="Hazır açılar">
    <button id="front" title="Önden bak">Ön</button>
    <button id="side" title="Yandan bak">Yan</button>
    <button id="back" title="Arkadan bak">Arka</button>
   </div>
   <div class="framing">
    <button id="face" title="Yüzü yakından incele (Y)" aria-label="Yüzü yakından incele" aria-pressed="false" disabled><i data-icon="face"></i><span>Yüz</span></button>
    <button class="round" id="expand" aria-pressed="false" aria-label="Büyük görünüm"><i data-icon="expand"></i></button>
   </div>
   <div class="tools">
    <button class="round" id="near" title="Yakınlaştır (+)" aria-label="Yakınlaştır"><i data-icon="plus"></i></button>
    <button class="round" id="far" title="Uzaklaştır (−)" aria-label="Uzaklaştır"><i data-icon="minus"></i></button>
    <button class="round" id="reset" title="Kamerayı sıfırla (R)" aria-label="Kamerayı sıfırla"><i data-icon="center"></i></button>
   </div>
   <div class="stats">
    <span id="jointCount"></span><span id="legibility"></span><span id="atlas"></span>
   </div>
   <div id="loading" role="status">Karakter hazırlanıyor…</div>
   <div id="error" hidden role="alert"><p></p><button id="retry">Yeniden dene</button></div>
   <div id="notice" hidden role="status"></div>
  </section>
  <section class="controls" aria-label="Hareket denetimleri">
   <div class="clipRow">
    <h2>Hareketler</h2>
    <div id="clips" role="group" aria-label="Hareket seçimi"></div>
    <select id="selector" aria-label="Hareket" hidden></select>
   </div>
   <div class="transport">
    <div class="playback">
     <button class="plain" id="rewind" title="Başa dön" aria-label="Başa dön" disabled><i data-icon="start"></i></button>
     <button id="play" aria-label="Oynat" disabled><i data-icon="play"></i></button>
    </div>
    <div class="track">
     <span id="now">0,00</span>
     <input id="time" type="range" min="0" max="1" step="any" value="0" aria-label="Hareket zamanı" disabled>
     <span id="duration">0,00 sn</span>
    </div>
    <div class="playOptions">
     <button class="round" id="repeat" aria-label="Döngü" title="Döngü" aria-pressed="true" disabled><i data-icon="loop"></i></button>
     <label class="speed"><select id="rate" aria-label="Oynatma hızı" title="Oynatma hızı" disabled><option value=".25">0,25×</option><option value=".5">0,5×</option><option value=".75">0,75×</option><option value="1" selected>1×</option><option value="1.5">1,5×</option><option value="2">2×</option></select><i data-icon="chev"></i></label>
    </div>
   </div>
  </section>
  <noscript>Bu sayfa JavaScript ile çalışır.</noscript>
 </main>
</div>
<dialog id="info" aria-labelledby="helpTitle">
 <div class="label"><h2 id="helpTitle">Hareket atölyesi</h2><button class="round" id="close" aria-label="Kapat"><i data-icon="x"></i></button></div>
 <div class="helpBody">
  <p id="summary"></p>
  <p id="fitNote" hidden></p>
  <p><b>Yüz</b> baş hareketlerini izler. <b>Tam boy</b> karakterin tamamını gösterir. Her görünümde sürükleyerek döndürebilir, tekerlekle veya iki parmakla yakınlaşabilirsin. Yakın planda iki parmakla veya sağ tuşla kaydır.</p>
  <p>Doku boyutu karakterin tamamına ait renk atlasını belirtir. Yüz, saç ve kıyafetler bu alanı paylaşır. Bunlar gövde hareketleridir. Mimik ve dudak hareketleri yoktur. Kıyafete bitişik eşyalar eldeki tutuşla birlikte hareket eder.</p>
  <p><b>İskelet</b> çizgileri oynayan modelin gerçek kemiklerini ve eklemlerini gösterir. Bir pozu incelemek için duraklatıp zaman çizgisini sürükle.</p>
  <p id="downloadNote"></p>
  <dl>
   <dt>Oynat veya duraklat</dt><dd><kbd>Boşluk</kbd></dd>
   <dt>Zaman çizgisinde kare adımı</dt><dd><kbd>←</kbd> <kbd>→</kbd></dd>
   <dt>Kamerayı sıfırla</dt><dd><kbd>R</kbd></dd>
   <dt>Yüz veya tam boy</dt><dd><kbd>Y</kbd></dd>
   <dt>İskelet</dt><dd><kbd>İ</kbd></dd>
   <dt>Büyük görünüm</dt><dd><kbd>B</kbd></dd>
   <dt>Karakter ara</dt><dd><kbd>/</kbd></dd>
  </dl>
  <p class="muted" id="renderInfo"></p>
 </div>
</dialog>
<script type="application/json" id="faces"><!--FACES--></script>
<!--MODELS-->
<script><!--JS--></script>
</body>
</html>
