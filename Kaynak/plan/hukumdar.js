// Use the same age sequence as the playable sample. The strip offers
// quick navigation to the relevant chapter without changing any save.
function periodFace(k,n,large=false){
 const name=k==='fatih'&&n===0?'II. Mehmed':sultans[k].name;
 const text=name+' · '+stageLegend(k,n);
 return '<span class="planFace" style="'+portraitStyle(k,n,large?'front':'medallion')+'" role="img" aria-label="'+text+'"></span>'
}
function periodLine(id){
 const phase=stageAtMission(id);
 if(!phase)return '';
 const {k,n}=phase;
 const name=k==='fatih'&&n===0?'II. Mehmed':sultans[k].name;
 let point='Görünüm yılı · '+chronology[k][n][0];
 if(chronology[k][n][3])point+=' · '+chronology[k][n][3]+' yaşındaki portre';
 if(id==='6.09')point='Tahtta II. Mehmed var. Orduya II. Murad komuta ediyor.';
 if(id==='6.10')point='II. Murad 1446’da yeniden tahta geçti.';
 if(id==='7.01')point='1451’de 19 yaşında yeniden tahta çıktı. Bu bölümde fetih dönemi portresi kullanılıyor.';
 return '<div class="missionAge">'+periodFace(k,n)+'<span><b>'+name+'</b><small>'+point+'</small></span></div>'
}
function eraStrip(e){
 if(e.id==='F')return '<div class="note">Taht mücadelesi sırasında tek bir hükümdar portresi gösterilmez.</div>';
 const k=rulerKeys[+e.id-1];
 const ls=chronology[k].map((_,n)=>[k,n]);
 if(e.id==='6')ls.splice(2,0,['fatih',0]);
 const timeline=ls.map(([key,n])=>{
  const [year,scene,mission,age]=chronology[key][n];
  const r=key==='fatih'&&!n?'II. Mehmed':sultans[key].name;
  return '<button type="button" aria-pressed="false" data-profile="'+key+'-'+n+'" data-to="'+mission+'" title="'+r+' · '+scene+'"><span class="planPhoto">'+periodFace(key,n,true)+'</span><b>'+year+'</b><small>'+(key!==k?'II. Mehmed':age?age+' yaş':scene)+'</small></button>'
 }).join('');
 const source=k==='fatih'?'<a href="https://www.nationalgallery.org.uk/paintings/gentile-bellini-the-sultan-mehmet-ii" target="_blank" rel="noreferrer">Bellini’nin 1480 portresi</a>':'<a href="https://dergipark.org.tr/en/download/article-file/612035" target="_blank" rel="noreferrer">Şemâilnâme incelemesi</a>';
 return '<div class="portraitTime"><div class="row"><h3>Yıllar içinde</h3><span>Portreyi seç, ilgili bölüme git.</span></div><div class="periodStrip">'+timeline+'</div><div class="row"><small>Yüzler ve kıyafetler oyun için yorumlandı.</small>'+source+'</div></div>'
}
function watchTimeline(e,all,key){
 function highlight(id){
  const v=stageAtMission(id);
  if(!v)return;
  $all('[data-profile]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.profile===v.k+'-'+v.n)))
 }
 highlight(key||e.list[0][0]);
 for(const btn of $all('[data-to]')){
  btn.onclick=()=>{
   const id=btn.dataset.to,level=id.split('.')[0];
   if(level!==e.id)return renderEra(eras.findIndex(x=>x.id===level),id,true);
   const j=e.list.findIndex(x=>x[0]===id);
   all.forEach((row,i)=>row.open=j===i);highlight(id);
   all[j].scrollIntoView({block:'nearest'})
  }
 }
 all.forEach((row,i)=>row.addEventListener('toggle',()=>{
  if(row.open&&!all.every(r=>r.open))highlight(e.list[i][0])
 }))
}
