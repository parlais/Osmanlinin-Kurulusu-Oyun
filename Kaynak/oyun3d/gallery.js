let rolePanel=false;
function compareRole(){
 const a=$('heroCanvas'),b=$('portraitRef'),bar=$('rotatebar'),btn=$('seeReference');
 if(!a||!b)return;
 rolePanel=!rolePanel;a.hidden=rolePanel;bar.hidden=rolePanel;b.hidden=!rolePanel;
 btn.textContent=rolePanel?'3B modele dön':'Referans çizimini gör'
}
function refClass(k){
 const key=Object.keys(roster).includes(k)?k:'';
 return key?'ref-'+key:''
}
function cardImage(func,pic,title){
 let c=func.startsWith('assign')?refClass(func.split("'")[1]):'';
 if(c)return '<span aria-hidden="true" class="artBadge '+c+'"></span>';
 const key=Object.keys(defs).find(k=>defs[k][0]===title);
 if(key)return '<span aria-hidden="true" class="artBadge structure ref-'+key+'"></span>';
 return ico(pic,34)
}
function catalog(ref){openArtifact(ref,lvl(ref)||1,false)}
function artButton(ref){return bt("catalog('"+ref+"')","Çizim","inspect")}
function classifyLocal(){
 if(!walk3)return;
 const box=$('fromDisk');if(!box)return;
 const k=Object.keys(roster)[roleNum],host=$('heroCanvas'),label=$('diskLabel');
 if(walk3.hasOwn(k)){label.textContent='Bu oturumda yerel model kullanılıyor.';$('restoreLocal').hidden=false}
 box.onchange=async()=>{
 const file=box.files?.[0];if(!file)return;
 try{label.textContent='Model okunuyor…';await walk3.localModel(file,k,host);label.textContent='Yerel model bu oturum için yüklendi.';$('restoreLocal').hidden=false;
 if(rolePanel)compareRole()
 }catch(e){label.textContent='Model açılamadı. Tüm verileri içine gömülü, en fazla 32 MB boyutunda bir GLB 2.0 dosyası seç.'}
 box.value=''
 };
 $('restoreLocal').onclick=()=>{walk3.removeModel(k,host);label.textContent='Oyunun kendi modeli geri geldi.';$('restoreLocal').hidden=true}
}
function fileShelf(){
 return '<details class="uploadTest"><summary>Kendi 3B modelini dene</summary><p class="hint">Bu kişi için dokusu içine gömülü bir GLB dosyası açabilirsin. Dosya tarayıcıda kalır. Sayfayı yenileyince oyunun kendi modeli geri gelir.</p><label for="fromDisk" class="inspect">GLB seç</label><input id="fromDisk" type="file" accept=".glb,model/gltf-binary"><button class="inspect" id="restoreLocal" hidden>İlk modeli yükle</button><p class="hint" id="diskLabel" role="status"></p></details>'
}
