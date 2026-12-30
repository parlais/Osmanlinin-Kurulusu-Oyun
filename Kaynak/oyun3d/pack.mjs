import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import * as es from 'esbuild';
import {webp} from '../../Varliklar/Atolye/paket.mjs';
import {sceneCopy} from '../../Varliklar/Tripo/sahne.mjs';
import {gom} from '../../Varliklar/Hareket/gomme.mjs';
const read=name=>fs.readFile(name,'utf8');
const src=(await Promise.all(['import','setup','referans','woodland','ground','forest','buildings','outposts','characters','horse','yontu','suret','portre','libas','terzi','takim','tailor','models','glb','inbox','hareket','kervan','zoom'].map(n=>read(n+'.js')))).join('\n');
const o=await es.build({stdin:{contents:src,resolveDir:process.cwd(),sourcefile:'scene.js'},nodePaths:[path.resolve('node_modules')],write:false,bundle:true,format:'iife',minify:true,legalComments:'none',target:'es2020'});
let h=await read('../oyun.html');
const stock={horse:'At',camel:'Deve',ox:'Öküz',wagon:'Araba',sheep:'Koyun'};
const assets=await Promise.all(Object.keys(stock).map(async id=>{
 const data=await fs.readFile('Kervan/'+id+'.glb');
 assert(data.toString('ascii',0,4)==='glTF'&&data.readUInt32LE(8)===data.length,id);
 return '<script type="application/octet-stream" data-cargo="'+id+'">'+data.toString('base64')+'</script>'
}));
const workshop='../../Varliklar/';
// Oyuncuyu bulunduğu zamana ait gerçek bir yerleşime götür. Tam 3B
// sahneler ayrı sayfada açılır. Oyun yalnız seçili küçük resimleri alır.
const stops={
 sogut:['ayse','ali','anvil'],
 'sogut-pazari':['sinan','mihal','stall'],
 dimbos:['akca','konur','shield'],
 'bursa-abluka':['archer','guard','wagon'],
 'bursa-teslim':['nilufer','porter','cart'],
 bursa:['nilufer','eleni','loom-frame'],
 pelekanon:['archer','spear','boat'],
 'iznik-teslim':['sailor','anchor','rope'],
 iznik:['davud','student','books'],
 izmit:['suleyman-pasa','yusuf','boat']
};
const layouts=JSON.parse(await read(workshop+'Plan/yerlesim.json')).scenes;
const select=await read(workshop+'Tripo/Secim.html');
const album=JSON.parse(select.split('<script id="catalog" type="application/json">')[1].split('</script>')[0]);
const atStop={
 'Pazar':['stall','barrel','sacks','basket','cloth','amphora','crate'],
 'Hayvan bakımı':['trough','hay','saddle'],
 'Halk':['porter','farmer']
};
const options=Object.entries(atStop).map(([group,ids])=>'<optgroup label="'+group+'">'+ids.map(id=>{
 const row=album.models.find(m=>m.id===id);
 assert(row&&/^[^<>&]+$/u.test(row.name),'Kervan seçkisinde eksik model '+id);
 return '<option value="'+id+'">'+row.name+'</option>'
}).join('')+'</optgroup>').join('');
const cards={};
for(const [scene,ids] of Object.entries(stops)){
 for(const id of ids){
  assert(layouts[scene]?.placements.some(p=>p.asset===id),'Sahnede yok '+scene+' '+id);
  const row=album.models.find(m=>m.id===id);
  assert(row,'Sahne seçkisinde model eksik '+id);
  assert(row.scenes.includes(scene)&&row.images[1],id);
  cards[id]=[row.name,row.images[1]]
 }
}
const previews=JSON.stringify({stops,cards}).replaceAll('<','\\u003c');
assets.push('<script id="sceneCards" type="application/json">'+previews+'</script>');
const profiles=JSON.parse(await read(workshop+'Tripo/olcekler.json'));
const rosterIds=['ayse','ali','selma','sinan','mihal','akca','konur'];
const officers=rosterIds.filter(id=>id==='ali'||profiles[id]);
const goods=['barrel','sacks','stall','porter','farmer','saddle','basket','crate','cloth','amphora','hay','trough','student','guard','archer','chest'];
const additions=officers.concat(goods.filter(id=>profiles[id]));
// Çevrimdışı oynanabilsin. Burada yalnız görevli ve sahnedeki kişiler gerekir.
assets.push(await gom(additions));
const cache=workshop+'Atolye/.cache';
await fs.mkdir(cache,{recursive:true});
for(const id of additions){
 const bytes=await fs.readFile(workshop+'GLB/Cesit/'+id+'-tripo.glb');
 const {small}=await sceneCopy(bytes,'oyun-'+id,cache,workshop+'Tripo/Paket');
 assets.push('<script type="application/octet-stream" data-piece="'+id+'">'+small.toString('base64')+'</script>')
}
swap('</head><body>', '</head><body>'+assets.join(''));
function swap(a,b){assert(h.includes(a),a);h=h.replace(a,()=>b)}
const photo=async name=>'data:image/webp;base64,'+(await readB(name)).toString('base64');
const readB=async name=>fs.readFile('../../Gorsel-Referanslar/'+name+'.webp');
const paintings=JSON.parse(await read('cizimler.json'));
const periodArt=Object.fromEntries(Object.entries(paintings).filter(([k])=>k.endsWith('-yas')));
const referenceImages=(await Promise.all(Object.entries(paintings).map(async ([id,{base}])=>'<img id="'+id+'" hidden alt="" src="'+await photo(base)+'">'))).join('');
const guides='const royalSheets='+JSON.stringify(periodArt)+';\n'+(await Promise.all(['nisan','vakit','hanedan'].map(k=>read(k+'.js')))).join('\n');
const photoMaps=[
 // Önceki atölyenin altı kişilik paftası genel .ref-* sınıflarında
 // kalır. Görevli kartı ve yakın plan aşağıda tekil çizimi seçer.
 [rosterIds.filter(id=>id!=='ali').map(id=>'.ref-'+id).join(','),'Kadro'],
 ['.structure','Yapilar'],['.ref-pass,.ref-wagon','Sefer-ve-Esya'],['.worldview','Sogut-Bursa']];
let images=(await Promise.all(photoMaps.map(async ([cls,name])=>cls+'{background-image:url("'+await photo(name)+'")}'))).join('\n');
for(const id of officers)if(profiles[id]){
 const src=await webp('Kadro/Tekil/'+profiles[id].sheet+'.png');
 images+='\n#modalBody #portraitRef.ref-'+id+',.artBadge.ref-'+id+'{background-image:url("'+src+'")}';
 images+='\n#modalBody #portraitRef.ref-'+id+'{background-size:cover;background-position:center}';
 images+='\n.artBadge.ref-'+id+'{background-size:342%;background-position:50% 3%}';
}
images+='\n.structure:is(.ref-market,.ref-barn,.ref-drill,.ref-forge,.ref-inn){background-image:url("'+await webp('Mekan/Referans/M01.png')+'")}';
swap('../Varliklar/Esya/Referanslar/Marmara.png',await webp('Esya/Referanslar/Marmara.png'));
swap('<img id="marmara"','<img id="cityAtlas" alt="" hidden src="'+await webp('Mekan/Referans/Doku.png')+'"><img id="marmara"');
swap('data-gallery="../Varliklar/Sehirler.html"','data-gallery="../../Varliklar/Sehirler.html"');
swap('<div id="targets"></div>',`<canvas id="land3d" width="972" height="810" hidden aria-label="Bursa, Dimbos geçidi ve Söğüt yerleşimi. Üç boyutlu izometrik harita."></canvas><div id="targets"></div>
<div id="modeMark"><svg viewBox="0 0 22 22" width="15" height="15"><path d="M2 6.5L11 2l9 4.5v9L11 20l-9-4.5zM2 6.5l9 4.5 9-4.5M11 11v9"/></svg><span>3B yükleniyor</span></div>
<div id="lens" hidden aria-label="Kamera"><button type="button" data-action="more" aria-label="Haritaya yaklaş" title="Yaklaş">+</button><button type="button" data-action="less" aria-label="Haritadan uzaklaş" disabled title="Uzaklaş">−</button><button type="button" data-action="rotate" aria-label="Kamerayı döndür" title="Kamerayı döndür">⟳</button><button type="button" data-action="caravan" aria-label="Kervan durağına yaklaş" aria-pressed="false" title="Kervan durağına yaklaş" disabled><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11V8a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v3M3 11h18l-2 5H5l-2-5ZM9 11V8a5 5 0 0 1 5-5M4 16H1"/><circle cx="7" cy="18" r="2.5"/><circle cx="17" cy="18" r="2.5"/></svg></button><button type="button" data-action="restore" aria-label="Haritanın tamamına dön" title="Genel görünüm">1×</button></div>
<div id="cargoBar" hidden aria-label="Kervan modellerini incele">${Object.entries(stock).map(([id,label])=>'<button type="button" data-stock="'+id+'">'+label+'</button>').join('')}<select id="cargoMenu" aria-label="Kervandaki diğer nesneler ve kişiler"><option value="" disabled selected>Diğer</option>${options}</select></div>`);
swap('<script>', '<!-- Three.js and meshoptimizer (MIT)\nCopyright (C) 2016-2022, by Arseny Kapoulkine.\n'+(await read('node_modules/three/LICENSE'))+'-->\n<script>\n'+o.outputFiles[0].text.replaceAll('</script','<\\/script')+'\n</script>\n<script>');
for(const name of ['orhan','carsi','bolge','sefer']){
 swap('<script src="oyun3d/'+name+'.js"></script>','<script>\n'+(await read(name+'.js'))+'\n</script>');
}
swap('<link rel="stylesheet" href="oyun3d/sefer.css">','<style>\n'+await read('sefer.css')+'\n</style>');
swap("ctx.drawImage(bg,0,0,900,750);", "if(walk3){try{walk3.frame(S,t);return}catch(e){console.warn('Harita yedeği açıldı',e);disable3D();return}}ctx.drawImage(bg,0,0,900,750);");
swap("drawUI();save();requestAnimationFrame(loop);",guides+"\n"+(await read('runtime.js'))+(await read('gallery.js'))+(await read('shelf.js'))+(await read('otag.js'))+(await read('devirler.js'))+(await read('beyler.js'))+"\ndrawUI();save();requestAnimationFrame(loop);Promise.all(['dokular','faceArt','smithArt','countryside',...Object.keys(royalSheets)].map(k=>$(k).decode().catch(()=>{}))).finally(()=>requestAnimationFrame(()=>requestAnimationFrame(initMap3D)));");
swap('s+=delivery(k);','s+=focused(i)+artButton(k);s+=delivery(k);');
swap("if(person==='fort'&&S.era===1)", "const aim=['pass','camp','fort'].includes(person)?person:!S.pass?'pass':!S.camp?'camp':'fort';s+=focused(aim)+artButton(aim);if(person==='fort'&&S.era===1)");
swap(" traces(true)+'<div class=\"token\"><b>Yapı dalları", " traces(true)+focused('town')+artButton('town')+'<div class=\"token\"><b>Yapı dalları");
swap("<h2>Görev ver</h2>", "<h2>Görev ver</h2>'+(walk3?bt('inspectRole()','Kadroyu 3B incele','inspect'):'')+'");
swap("<ul><li><b>Şehir kur.", "<ul><li><b>Gezin.</b> 3B haritada sağdaki + ve − ile yaklaş ya da uzaklaş. Büyüttüğünde boş bir alandan sürükle. ⟳ kamerayı döndürür, alttaki çarpan genel görünüme döner.</li><li><b>Kişileri incele.</b> Kervan durağına veya bir yapıya yaklaşınca çevredeki insanları görebilirsin. Kişiler sekmesinden <b>Kadroyu 3B incele</b> seçeneğini aç. Bir hareket seçip duraklatabilir, modeli döndürebilir veya iskeletiyle birlikte indirebilirsin.</li><li><b>Şehir kur.");
swap("function focusGoal(){let target", "function focusGoal(){if(walk3)walk3.zoomMap('restore');let target");
swap("function restartView(){", "function restartView(){if(walk3)walk3.zoomMap('restore');");

swap('<button id="historical">','<button id="modelShelf" hidden onclick="modelShelf()">3B atölye</button> <button id="historical">');
swap('title="Hedefi aç"><span class="flex">', 'title="Hedefi aç">\'+likeness(reigning())+\'<span class="flex">');
swap("['dokular','faceArt'", "['cityAtlas','dokular','faceArt'");
swap('return \'<span class="stamp">Bey otağı', 'return court()+\'<span class="stamp">Bey otağı');
swap('Seviye 2 · Bursa 1326</span><p>Osman Gazi', 'Seviye 2 · Bursa 1326</span>\'+handBanner()+\'<p>Osman Gazi');
swap("(S.era===1?'1. Seviye · Osman Gazi':'2. Seviye · Orhan Gazi')","(S.era===1?'Osman Gazi · '+chronology.osman[currentStudy('osman')][0]:'Orhan Gazi · 1326')");
swap('ico(pic,34)','cardImage(func,pic,title)');
swap('</style>',images+(await read('ref.css'))+(await read('hud.css'))+(await read('vakit.css'))+'\n</style>');
swap('</head><body>', '</head><body>'+referenceImages+'<img id="countryside" src="'+await photo('Bitki-Ortusu')+'" alt="" hidden><img id="faceArt" src="'+await photo('Yuzler')+'" alt="" hidden><img id="smithArt" src="'+await photo('Ali-Usta')+'" alt="" hidden><img id="dokular" src="'+await photo('Dokular')+'" alt="" hidden>');
await fs.writeFile("Sogut-ve-Bursa.html",h);
console.log(h.length+' chars');
