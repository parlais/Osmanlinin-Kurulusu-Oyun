// Modal selections are local to the gallery. The played campaign always
// computes its portrait from achieved milestones, even for pre-existing saves.
for(const id of Object.keys(royalSheets)){
 document.documentElement.style.setProperty('--art-'+id,'url("'+$(id).src+'")')
}
function reigning(){return S.era===1?'osman':'orhan'}
function currentStudy(k){
 if(k!==reigning())return officialStudy[k];
 if(k==='orhan')return stageAtMission(Orhan.chapter(S.orhan.orders.length).id).n;
 return S.pass?2:lvl('drill')&&(lvl('market')||lvl('barn'))?1:0
}
function likeness(k,n=currentStudy(k)){
 return '<span class="beyFace '+k+'" data-year="'+chronology[k][n][0]+'" style="'+portraitStyle(k,n)+'" aria-hidden="true"></span>'
}
function court(){
 const k=reigning(),n=currentStudy(k);
 return '<button class="court" onclick="rulerStudy(&quot;'+k+'&quot;)">'+likeness(k,n)+'<span><span class="stamp">'+chronology[k][n][0]+' · Yönetimde</span><b>'+bib[k][0]+'</b><small>'+(walk3?'3B modeli ve yılları incele':'Dönem portrelerini incele')+'</small></span></button>'
}
function handBanner(){
 return '<div class="inheritArt"><div>'+likeness('osman',2)+'Osman Gazi</div><span aria-hidden="true">→</span><div>'+likeness('orhan',0)+'Orhan Gazi</div></div>'
}
