let memoryPose=null;
function rulerStudy(k,reveal=false,n=currentStudy(k),keep=false){
 const r=sultans[k],i=rulerKeys.indexOf(k),pic=reveal||!walk3;
 const stamp=chronology[k][n],code=stageCode(k,n);
 const firstReign=k==='fatih'&&n===0;
 const changed=firstReign?'murad2':rulerKeys[(i+1)%rulerKeys.length];
 const label=pic?'Çizim':(i<2?'3B model':'3B ön izleme');
 const now=k===reigning()&&n===currentStudy(k);
 const backTo=walk3?'3B atölye':'Hanedan';
 const controls=walk3?bt("rulerStudy('"+k+"',"+!reveal+","+n+",true)",reveal?'3B modele dön':'Çizimi gör','flipDesign'):'';
 if(!keep)memoryPose=null;
 else if(walk3&&$('heroCanvas')?.querySelector('canvas'))memoryPose=walk3.studyPose();
 const opt=chronology[k].map(([year,scene,,age],j)=>
  '<button type="button" data-period="'+j+'" aria-label="'+year+(age?', '+age+' yaşında':'')+', '+scene+'" aria-pressed="'+(j===n)+'" onclick="rulerStudy(&quot;'+k+'&quot;,'+reveal+','+j+',true)">'+
  '<b>'+year+'</b>'+(age?'<small>'+age+' yaş</small>':'')+'</button>').join('');
 const tabs='<div class="ageSteps" role="group" aria-label="Portre yılı">'+opt+'</div>';
 const ref=view=>'<div class="beyStudy '+k+'" style="'+portraitStyle(k,n,view)+'" role="img" aria-label="'+r.name+' · '+stamp[0]+(view==='front'?' önden':' profilden')+'"></div>';
 const gallery=pic?'<div class="studyViews">'+ref('front')+ref('profile')+'</div>':
 '<div id="heroCanvas" class="royalStudio"></div><div class="rotatebar" id="rotatebar"><button aria-label="Sola döndür" onclick="walk3.viewRole(-.45)">↶</button><button type="button" id="magnifyRole" aria-pressed="true" onclick="walk3.focusModel(this.getAttribute(&quot;aria-pressed&quot;)!==&quot;true&quot;)">Tam boy</button><button aria-label="Sağa döndür" onclick="walk3.viewRole(.45)">↷</button></div>';
 const cue=(i>1?'Bu dönem henüz oynanabilir değil. ':'')+(i===1&&n>0?'Örnek sefer 1326’da sona erer. ':'')+(r.note||'');
 const tools='<div class="artifactTools dynastyTools">'+bt('modelShelf()',backTo,'inspect')+(walk3?saveButton(code):'')+bt("rulerStudy('"+changed+"')",bib[changed][0]+' →','inspect')+'</div>';
 const name=firstReign?'II. Mehmed':r.name;
 const contextText='<b>'+(firstReign?'1444–1446':r.dates)+'</b> · '+portraitScenes[k][n];
 const line=now?'Oyundaki dönem':k==='fatih'&&n===0?'6. dönem · 1444–1446':(i+1)+'. dönem';
 modal('dynasty',name,'<div class="study" data-ruler="'+k+'" data-stage="'+n+'">'+tabs+'<div class="artBar"><div><span class="stamp">'+line+' · '+label+'</span><strong>'+stamp[1]+'</strong></div>'+controls+'</div>'+gallery+tools+'<p>'+contextText+'</p>'+(cue?'<p class="hint">'+cue+'</p>':'')+historicalNote(k)+'</div>');
 if(!pic){
  try{walk3.showRole(code,$('heroCanvas'),memoryPose)}
  catch(err){console.warn('Dönem çizimi açıldı',err);rulerStudy(k,true,n,true);return}
 }
 if(keep)$('modalBody').querySelector('.ageSteps [aria-pressed="true"]')?.focus({preventScroll:true})
}
