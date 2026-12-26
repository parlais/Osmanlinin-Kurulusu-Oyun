import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import * as es from 'esbuild';
const read=name=>fs.readFile(name,'utf8');
const src=(await Promise.all(['import','setup','referans','woodland','ground','forest','buildings','outposts','characters','horse','yontu','suret','portre','libas','terzi','takim','tailor','models','glb','inbox','zoom'].map(n=>read(n+'.js')))).join('\n');
const o=await es.build({stdin:{contents:src,resolveDir:process.cwd(),sourcefile:'scene.js'},write:false,bundle:true,format:'iife',minify:true,legalComments:'none',target:'es2020'});
let h=await read('../oyun.html');
function swap(a,b){assert(h.includes(a),a);h=h.replace(a,()=>b)}
const photo=async name=>'data:image/webp;base64,'+(await readB(name)).toString('base64');
const readB=async name=>fs.readFile('../../Gorsel-Referanslar/'+name+'.webp');
const paintings=JSON.parse(await read('cizimler.json'));
const periodArt=Object.fromEntries(Object.entries(paintings).filter(([k])=>k.endsWith('-yas')));
const referenceImages=(await Promise.all(Object.entries(paintings).map(async ([id,{base}])=>'<img id="'+id+'" hidden alt="" src="'+await photo(base)+'">'))).join('');
const guides='const royalSheets='+JSON.stringify(periodArt)+';\n'+(await Promise.all(['nisan','vakit','hanedan'].map(k=>read(k+'.js')))).join('\n');
const photoMaps=[
 ['.ref-ayse,.ref-selma,.ref-sinan,.ref-mihal,.ref-akca,.ref-konur','Kadro'],
 ['.structure','Yapilar'],['.ref-pass,.ref-wagon','Sefer-ve-Esya'],['.worldview','Sogut-Bursa']];
let images=(await Promise.all(photoMaps.map(async ([cls,name])=>cls+'{background-image:url("'+await photo(name)+'")}'))).join('\n');
swap('<div id="targets"></div>',`<canvas id="land3d" width="972" height="810" hidden aria-label="Bursa, Dimbos geçidi ve Söğüt yerleşimi. Üç boyutlu izometrik harita."></canvas><div id="targets"></div>
<div id="modeMark"><svg viewBox="0 0 22 22" width="15" height="15"><path d="M2 6.5L11 2l9 4.5v9L11 20l-9-4.5zM2 6.5l9 4.5 9-4.5M11 11v9"/></svg><span>3B yükleniyor</span></div>
<div id="lens" hidden aria-label="Kamera"><button type="button" data-action="more" aria-label="Haritaya yaklaş" title="Yaklaş">+</button><button type="button" data-action="less" aria-label="Haritadan uzaklaş" disabled title="Uzaklaş">−</button><button type="button" data-action="rotate" aria-label="Kamerayı döndür" title="Kamerayı döndür">⟳</button><button type="button" data-action="restore" aria-label="Haritanın tamamına dön" title="Genel görünüm">1×</button></div>`);
swap('<script>', '<!-- Three.js and meshoptimizer (MIT)\nCopyright (C) 2016-2022, by Arseny Kapoulkine.\n'+(await read('node_modules/three/LICENSE'))+'-->\n<script>\n'+o.outputFiles[0].text.replaceAll('</script','<\\/script')+'\n</script>\n<script>');
swap("function paint(t){ctx.drawImage", "function paint(t){if(walk3){try{walk3.frame(S,t);return}catch(e){console.warn('Harita yedeği açıldı',e);disable3D();return}}ctx.drawImage");
swap("drawUI();save();requestAnimationFrame(loop);",guides+"\n"+(await read('runtime.js'))+(await read('gallery.js'))+(await read('shelf.js'))+(await read('otag.js'))+(await read('devirler.js'))+(await read('beyler.js'))+"\ndrawUI();save();requestAnimationFrame(loop);Promise.all(['dokular','faceArt','smithArt','countryside',...Object.keys(royalSheets)].map(k=>$(k).decode().catch(()=>{}))).finally(()=>requestAnimationFrame(()=>requestAnimationFrame(initMap3D)));");
swap('s+=delivery(k);','s+=focused(i)+artButton(k);s+=delivery(k);');
swap("if(S.done)return s+", "const aim=['pass','camp','fort'].includes(person)?person:!S.pass?'pass':!S.camp?'camp':'fort';s+=focused(aim)+artButton(aim);if(S.done)return s+");
swap(" traces(true)+'<div class=\"token\"><b>Yapı dalları", " traces(true)+focused('town')+artButton('town')+'<div class=\"token\"><b>Yapı dalları");
swap("<h2>Görev ver</h2><p", "<h2>Görev ver</h2>'+(walk3?bt('inspectRole()','Kadroyu 3B incele','inspect'):'')+'<p");
swap("<ul><li><b>Şehir kur.", "<ul><li><b>Gezin.</b> 3B haritada sağdaki + ve − ile yaklaş ya da uzaklaş. Büyüttüğünde boş bir alandan sürükle. ⟳ kamerayı döndürür, alttaki çarpan genel görünüme döner. Kişiler sekmesinde modelleri inceleyebilirsin.</li><li><b>Şehir kur.");
swap("Tek oyunculu örnek · Harita ölçeksizdir", "Tek oyunculu örnek · Harita ölçeksizdir");
swap("function focusGoal(){let target", "function focusGoal(){if(walk3)walk3.zoomMap('restore');let target");
swap("function newGame(){S=base();", "function newGame(){S=base();if(walk3)walk3.zoomMap('restore');");
swap("S.hero===k?'select':''", "S.hero===k?'select':''");
swap("function assign(k){if(roster[k]?.[4]()){S.hero=k;", "function assign(k){if(roster[k]?.[4]()){S.hero=k;");

swap('<button id="historical">','<button id="modelShelf" hidden onclick="modelShelf()">3B atölye</button> <button id="historical">');
swap('title="Hedefi aç"><span class="flex">', 'title="Hedefi aç">\'+likeness(reigning())+\'<span class="flex">');
swap('return \'<span class="stamp">Bey otağı', 'return court()+\'<span class="stamp">Bey otağı');
swap('Seviye 2 · Bursa 1326</span><p>Osman Gazi', 'Seviye 2 · Bursa 1326</span>\'+handBanner()+\'<p>Osman Gazi');
swap("(S.era===1?'1. Seviye · Osman Gazi':'2. Seviye · Orhan Gazi')","(S.era===1?'Osman Gazi · '+chronology.osman[currentStudy('osman')][0]:'Orhan Gazi · 1326')");
swap('ico(pic,34)','cardImage(func,pic,title)');
swap('</style>',images+(await read('ref.css'))+(await read('hud.css'))+(await read('vakit.css'))+'\n</style>');
swap('</head><body>', '</head><body>'+referenceImages+'<img id="countryside" src="'+await photo('Bitki-Ortusu')+'" alt="" hidden><img id="faceArt" src="'+await photo('Yuzler')+'" alt="" hidden><img id="smithArt" src="'+await photo('Ali-Usta')+'" alt="" hidden><img id="dokular" src="'+await photo('Dokular')+'" alt="" hidden>');
await fs.writeFile("Sogut-ve-Bursa.html",h);
console.log(h.length+' chars');
