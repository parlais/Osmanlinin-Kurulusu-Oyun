// Model study and GLB access. All files are assembled on this device.
const bib={
 market:['Pazar','Pazar'],barn:['Ambar','Ambar'],drill:['Talim alanı','Talim-Alani'],forge:['Demirhane','Demirhane'],inn:['Kervansaray','Kervansaray'],
 town:['Bey otağı','Bey-Otagi'],pass:['Dimbos geçidi','Dimbos'],camp:['Bursa ablukası','Abluka'],fort:['Bursa surları','Bursa-Surlari'],wagon:['Erzak arabası','Erzak-Arabasi'],
 ayse:['Ayşe Hatun','Ayse-Hatun'],ali:['Ali Usta','Ali-Usta'],selma:['Selma Ana','Selma-Ana'],sinan:['Kervancı Sinan','Kervanci-Sinan'],mihal:['Köse Mihal','Kose-Mihal'],akca:['Akça Koca','Akca-Koca'],konur:['Konuralp','Konuralp'],
 ...Object.fromEntries(rulerKeys.map(k=>[k,[sultans[k].name,sultans[k].file]]))
};
function modelShelf(){
 const dynasty='<div class="modelMenu dynastyMenu">'+rulerKeys.map(k=>bt("rulerStudy('"+k+"')",likeness(k)+'<span>'+bib[k][0]+'</span>','soft')).join('')+'</div>';
 if(!walk3){modal('shelf','Hanedan','<p>Yıllara göre değişen portreleri önden ve profilden incele.</p>'+dynasty);return}
 const cols=(ls,formatter)=>'<div class="modelMenu">'+ls.map(formatter).join('')+'</div>';
 modal('shelf','3B atölye',
 '<p>Modeli döndür, çizimini incele veya GLB olarak indir. Buradaki seçimler şehirdeki ilerlemeni etkilemez.</p>'+
 '<div class="tourRow">'+bt("openCities('scene')",'Şehirleri keşfet','tour')+bt("openCities('history')",'Tarihî harita','tour')+bt("openCities('horse')",'Tripo atı','tour')+'</div>'+
 '<h3>Hanedan</h3><p class="hint">Söğüt’ten İzmit’e ilerledikçe hükümdarın portresi değişir. Bir padişah seçip yıllar arasında gezerek 32 görünümü inceleyebilirsin.</p>'+
 dynasty+
 '<h3>Şehir ve sefer</h3>'+cols(Object.keys(bib).slice(0,10),k=>bt("openArtifact('"+k+"',"+(lvl(k)||1)+",true)",bib[k][0],'soft'))+
 '<h3>Kişiler</h3>'+cols(Object.keys(roster),(k,i)=>bt("inspectRole("+i+")",bib[k][0],'soft'))+
 '<p class="hint">On padişah, yedi görevli, üç aşamalı beş yapı ve beş sefer veya yönetim modeli. Yüzler, giysiler ve şehirler oyun için tasarlandı.</p>')
}
function saveButton(ref){return '<button class="inspect exportGLB" onclick="saveModel(this,&quot;'+ref+'&quot;)">GLB indir</button>'}
async function saveModel(el,code){
 if(!walk3)return;
 el.disabled=true;el.textContent='Hazırlanıyor…';
 try{
  const [k,step]=code.split('@');
  const raw=await walk3.exportBuiltIn(code);
  const blob=new Blob([raw],{type:'model/gltf-binary'}),tag=document.createElement('a');
  const url=URL.createObjectURL(blob);tag.href=url;tag.download='Beylik-'+bib[k][1]+(step?'-'+step:'')+'.glb';
  document.body.appendChild(tag);tag.click();tag.remove();
  setTimeout(()=>URL.revokeObjectURL(url),35000);
  el.textContent='GLB indir';
 }catch(e){el.textContent='Yeniden dene';console.warn('Model hazırlanamadı',e)}
 finally{el.disabled=false}
}
function openArtifact(ref,level=1,modelFirst=true){
 const broad=ref==='fort'||ref==='camp',tier=names.includes(ref),slug=tier?ref+'@'+level:ref;
 const picture='<div role="img" aria-label="Oyun için üretilen çizim" class="artworkbig '+(broad?'worldview':'structure ref-'+ref)+'"></div>';
 if(!walk3){modal('design',bib[ref][0],'<span class="stamp">Görsel referans · Oyun tasarımı</span>'+picture+'<p class="sub">Harita bu çizimden yola çıkılarak tasarlandı.</p>'+bt('closeModal()','Haritaya dön'));return}
 const levels=tier?'<div class="levelStep" aria-label="Yapı seviyeleri">'+[1,2,3].map(l=>bt("openArtifact('"+ref+"',"+l+",true)","Seviye "+l,level===l?"chosenLevel":"soft")).join('')+'</div>':'';
 const navigation='<div class="rotatebar" id="rotatebar">'+bt('walk3.viewRole(-.45)','↶','')+'<button type="button" id="changeView" title="Modeli döndürmek için sürükle" aria-pressed="false" onclick="walk3.focusModel(this.getAttribute(&quot;aria-pressed&quot;)!==&quot;true&quot;)">Yandan bak</button>'+bt('walk3.viewRole(.45)','↷','')+'</div>';
 const display='<div id="heroCanvas"></div>'+navigation;
 const cta=bt("openArtifact('"+ref+"',"+level+","+!modelFirst+")",modelFirst?'Referans çizimini gör':'3B modeli gör','flipDesign');
 const tools='<div class="artifactTools">'+bt('modelShelf()','3B atölye','inspect')+saveButton(slug)+bt("closeModal()","Haritaya dön","inspect")+'</div>';
 modal('design',bib[ref][0],'<div class="artBar"><span class="stamp">'+(modelFirst?'3B model':'Çizim')+'</span>'+cta+'</div>'+
 (modelFirst?display+levels:picture+'<p class="hint">Bu çizim oyun için üretildi. Modelin biçimi ve malzemeleri çizimden yola çıkılarak hazırlandı.</p>')+tools);
 if(modelFirst)walk3.showRole(slug,$('heroCanvas'))
}
