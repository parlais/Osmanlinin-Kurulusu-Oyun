// Arayüzde görünen maliyetler ile emri onaylayan kurallar aynı veriyi kullanır.
function orhanGoal(){
 const o=S.orhan,n=o.orders.length,ch=Orhan.chapter(n);
 if(n===Orhan.last)return [4,'İzmit limanı','İlk yük kıyıda. Şehirlerini büyüt veya sefer defterini aç.','region'];
 return [ch.number,ch.title,o.march?'Yolculuk sürüyor. '+Orhan.steps[n].title+'.':Orhan.steps[n].title+'.','region'];
}
function viewedCity(){
 if(person==='fort')return 'bursa';
 return Object.hasOwn(Orhan.cities,person)?person:Orhan.chapter(S.orhan.orders.length).city;
}
function provinceStats(){
 return {market:lvl('market'),economy:eco(),power:force(),guide:helpHero('mihal'),envoy:helpHero('konur')};
}
function skillText(k){
 if(!twoSeats()||!isField(k))return roster[k][2];
 return {
  mihal:'Keşif yolu. Haritadaki yolculuklarda '+4*rank(k)+' erzak tasarrufu.',
  akca:'Birlik talimi. Orduya +'+4*rank(k)+' güç.',
  konur:'Elçiler. İznik ve İzmit tesliminde '+5*rank(k)+' hazine veya erzak tasarrufu.'
 }[k];
}
function seats(){
 return '<div class="token seats"><b>'+(twoSeats()?'Şehir':'Görevli')+' · '+(S.hero?roster[S.hero][0]:'Seçilmedi')+'</b>'+
 (twoSeats()?'<b>Sefer · '+(S.field?roster[S.field][0]:'Seçilmedi')+'</b>'+(S.field?skillText(S.field):'Bir sefer mirası seçebilirsin.'):'')+'</div>';
}
function completeOrder(result){
 if(!result)return;
 if(result.moving){record(result.message,false);return}
 if(twoSeats()&&isField(S.hero)){S.field=S.hero;S.hero=''}
 grant(result.field);
 const note=improve(result.xp);
 if(section==='campaign')person='';
 const newSeats=S.orhan.orders.length===1;
 record(newSeats?'Bursa doydu. Kişiler’den şehir görevlinin yanında bir sefer mirası seçebilirsin.'+note:result.message+note,false);
 if(result.complete)campaignBook(true);
}
function order(index,id){
 completeOrder(Orhan.act(S,provinceStats(),index,id));
}
function investment(id){
 const result=Orhan.invest(S,provinceStats(),id);
 if(result){grant();record(result.message+improve(result.xp),false)}
}
function weave(id){
 const result=Orhan.weave(S,id);
 if(result){grant();record(result.message+improve(result.xp),false)}
}
function turnUnit(i){
 const o=S.orhan;
 if(!Orhan.steps[o.orders.length]?.deploy||!S.troops[i])return;
 o.formation[i]=!o.formation[i];save();drawUI();
 $('line-'+i)?.focus({preventScroll:true});
}
function linePanel(){
 const o=S.orhan,{hill,coast,ready}=Orhan.lines(S);
 const status=(label,val)=>'<span class="'+(val>=26?'safe':'')+'">'+label+'<b>'+val+' / 26'+(val>=26?' ✓':'')+'</b></span>';
 return '<div class="lineup"><div class="lines" aria-live="polite">'+status('Yamaç',hill)+status('Kıyı',coast)+'</div>'+
 '<div class="unitList">'+S.troops.map((kind,i)=>{
  const above=!!o.formation[i],bow=kind==='bow',type=bow?'Okçu':'Atlı';
  return '<button id="line-'+i+'" onclick="turnUnit('+i+')" aria-pressed="'+above+'" aria-label="'+(i+1)+'. birlik, '+type+', '+(above?'yamaçtan kıyıya':'kıyıdan yamaca')+' taşı">'+
  ico(bow?'drill':'army',22)+'<span>'+type+'<b>'+(above?'Yamaç':'Kıyı')+' +'+(above===bow?15:10)+'</b></span></button>'
 }).join('')+'</div><small>'+(o.orders[5]==='ridge'?'Yamaç':'Kıyı')+' keşfi +6.'+
 (ready?' İki hat hazır.':S.troops.length<4?' Talim alanında birlik yetiştirebilirsin.':' Birlikleri diğer hatta taşı.')+'</small></div>';
}
function price(gold,food){
 return [gold&&num(gold)+' H',food&&num(food)+' E'].filter(Boolean).join(' · ')||'Bedelsiz';
}
function choiceButton(c,func,side=false){
 const badge=c.discounts?.length?'<span class="saving">'+c.discounts.join(' · ')+'</span>':'';
 const power=c.power?'<span class="power">'+c.power+' güç</span>':'';
 return '<button class="decision'+(side?' project':'')+'" onclick="'+func+'" data-price="'+c.gold+','+c.food+'" data-choice="'+c.id+'" '+
 (c.lock?'data-locked="true" disabled':'')+'><span class="price">'+price(c.gold,c.food)+'</span><strong>'+c.title+'</strong>'+
 '<small>'+c.effect+'</small>'+power+badge+'<span class="missing">'+(c.lock||'')+'</span></button>';
}
function refreshCosts(){
 for(const b of document.querySelectorAll('button[data-price]:not([data-locked])')){
  const [g,f]=b.dataset.price.split(',').map(Number),gold=Math.max(0,g-S.gold),food=Math.max(0,f-S.food);
  b.disabled=!!(gold||food);
  const message=b.disabled?price(gold,food)+' eksik':'';
  const label=b.querySelector('.missing');if(label.textContent!==message)label.textContent=message;
 }
}
function facilityLink(where){
 const index=S.plots.findIndex(p=>p?.type===where);
 if(index<0)return bt("switchTo('build')",'Söğüt’te '+(where==='market'?'pazar':'talim alanı')+' kur','soft wide');
 return bt('tapPlot('+index+')',where==='market'?'Pazarı geliştir · Sv. '+lvl('market'):'Birlik yetiştir · '+force()+' güç','soft wide');
}
function projectPanel(city){
 const o=S.orhan;
 const options=Orhan.projects(S,provinceStats()).filter(p=>p.city===city);
 const buildings=city==='bursa'&&o.bazaar?'Çarşı · Sv. '+o.bazaar+(o.loom?' ve dokuma atölyesi':''):
 city==='iznik'&&o.school?'İznik Medresesi':city==='izmit'&&o.dock?'İzmit iskelesi':'';
 if(!options.length&&!buildings)return '';
 return '<div class="summary district"><h3>Şehir yatırımları</h3>'+
 (buildings?'<p class="sub">✓ '+buildings+'</p>':'')+
 (city==='bursa'&&o.bazaar?bt('startMarket()','Çarşı gününü oyna','main wide'):'')+
 options.map(c=>choiceButton(c,"investment('"+c.id+"')",true)).join('')+
 (options.some(c=>c.market&&c.lock)?facilityLink('market'):'')+
 (options.some(c=>c.economy&&c.lock)?bt("plot('town')",'Ekonomiyi incele','soft wide'):'')+
 (city==='bursa'?loomPanel():'')+'</div>';
}
function loomPanel(){
 const o=S.orhan,id=Orhan.fabric(S);
 if(!o.loom)return '';
 return '<div class="weaver"><b>Eleni Usta · İlk dokuma</b><p class="sub">'+
 (id?(o.cloth.length?'İlk sipariş ulaştı. Şimdi diğer alıcının sırası.':
 scribeOrigin()+' Önce '+(id==='silk'?'kervancılar ipek':'mahalle yün')+' istiyor.'):
 'İki sipariş de teslim edildi. Her tur +2 erzak, her kervanda +15 hazine.')+'</p>'+
 (id?choiceButton(Orhan.textiles[id],"weave('"+id+"')",true):'')+'</div>';
}
function scribeOrigin(){
 return S.merchant==='inn'||S.merchant==='market'?'Ayşe Hatun’un teslimatı alıcıları buraya getirdi.':'Çarşının ilk sözleşmesi yeni bir iş getirdi.';
}
function provinceIncome(){
 const b=bonuses();
 return '<div class="token"><b>Orhan döneminin ek katkısı</b>Her tur +'+b.gold+' hazine ve +'+b.food+' erzak. Orduya +'+b.power+' güç. Her kervanda +'+b.caravan+' hazine.</div>';
}
function orhanPanel(){
 const o=S.orhan,n=o.orders.length,ch=Orhan.chapter(n),city=viewedCity();
 const [name,date,about]=Orhan.cities[city],t=Orhan.steps[n],current=city===ch.city;
 const stamp=(title)=>'<span class="stamp">'+title+'</span>';
 let html='';
 if(!current||!t){
  const end=n===Orhan.last&&current;
  html=stamp(end?'2.06 · Sefer tamamlandı':date+' · Sefer durağı')+'<h2>'+name+'</h2>'+
    '<p class="sub">'+(end?'İzmit’e ilk yükü indirdin. Açtığın yolları ve şehir yatırımlarını yönetmeye devam edebilirsin.':about)+'</p>'+
    (current?bt('campaignBook()','Seferin sonuçlarını gör'):bt("switchTo('campaign')",t?'Hedefe dön · '+Orhan.cities[ch.city][0]:'İzmit’e dön'));
 }else{
  html=stamp(ch.id+' · '+(t.field?'Sefer':'Şehir')+' · '+ch.number+' / 4')+'<h2>'+t.title+'</h2>'+
    '<p class="sub">'+t.story+'</p>';
  if(o.march){
   const selected=t.options.find(c=>c.id===o.march.id);
   html+='<div class="reward"><strong>'+selected.title+'</strong><div class="miniBar"><i id="marchMeter"></i></div>Yolculuk sürüyor. Bedeli ödendi.</div>';
  }else{
   const choices=Orhan.offers(S,provinceStats());
   if(t.deploy)html+=linePanel();
   html+='<div class="decisions">'+choices.map(c=>choiceButton(c,"order("+n+",'"+c.id+"')")).join('')+'</div>';
   if(choices.some(c=>c.market&&c.lock))html+=facilityLink('market');
   if(choices.some(c=>c.economy&&c.lock))html+=bt("plot('town')",'Ekonomiyi incele','soft wide');
   if(t.deploy||choices.some(c=>c.power&&c.lock))html+=facilityLink('drill');
   if(n===1||t.field&&!S.field)html+=bt("switchTo('people')",n===1?'Şehir görevlisi ve sefer mirası seç':'Sefer mirası seç','smallbtn');
   if(n===10)html+='<p class="hint">Önceki menzil seçimin '+(o.orders[9]==='north'?'ordu':'mahalle')+' payına ek tasarruf getirir.</p>';
  }
 }
 html+=projectPanel(city);
 if(city==='pelekanon'&&n>=7){
  html+='<div class="token"><b>✓ İki hat tutuldu</b>Bizans ordusu kıyıdan çekildiğinde İznik üzerindeki abluka sürdü.</div>';
 }
 if(city==='bursa')html+=traces(true);
 html+='<div class="summary footActions">'+bt('campaignBook()','Sefer defteri','smallbtn')+bt("switchTo('build')",'Söğüt’e dön','smallbtn')+'</div>';
 return html;
}
function campaignBook(victory=false){
 if(!S.done)return;
 const o=S.orhan,n=o.orders.length,current=Orhan.chapter(n),done=n===Orhan.last;
 let list='';
 for(const [j,[id,title,city]] of Orhan.chapters.entries()){
  const future=j>current.index,now=!done&&j===current.index;
  const tasks=Orhan.steps.map((t,i)=>{
   if(Orhan.chapter(i).id!==id)return '';
   const c=t.options.find(k=>k.id===o.orders[i]);
   return '<li class="'+(c?'logged':i===n?'upcoming':'')+'"><b>'+t.title+'</b>'+
     (c?'<span>'+c.title+' · '+c.effect+'</span>':i===n?'<span>'+(o.march?'Yolda':'Sıradaki görev')+'</span>':'')+'</li>';
  }).join('');
  list+='<details class="bookChapter" '+(now||done&&j===current.index?'open':'')+'><summary><span>'+id+'</span> '+title+
   (now?' · Şimdi':future?'':' ✓')+'</summary><ol '+(j===0?'start="4"':'')+'>'+tasks+'</ol>'+
   bt("closeModal();plot('"+city+"')",'Haritada gör','smallbtn')+'</details>';
 }
 modal('logbook',victory?'İzmit’e ulaştın':'Sefer defteri',
  '<span class="stamp">Orhan Gazi · 1326–1337</span>'+
  '<h3 class="bookTitle">'+(done?'Bursa’dan İzmit’e':current.title)+'</h3>'+
  '<p>'+(done?'İlk yük limana indi. Karesi kıyıları ve sonraki bölümler henüz plan aşamasında.':'Bursa’nın tesliminden sonraki '+Orhan.last+' görevden '+n+' tanesini tamamladın.')+'</p>'+
  '<div class="reward">Servet '+num(worth())+' · Ordu '+force()+' · Ekonomi '+eco()+'</div>'+
  provinceIncome()+list+'<div class="btrow">'+bt("closeModal();switchTo('campaign')",done?'Haritayı aç':'Sefere dön')+
  bt("closeModal();switchTo('build')",'Şehre dön','soft wide')+'</div>');
}
function slotDialog(){
 modal('slot',quick?'Ana sefere dön':'Orhan seferini dene',
 '<p>'+(quick?'Söğüt’te başlayan ana kaydını aç. Orhan denemendeki ilerleme ayrı kalır.':'Bursa’nın tesliminden itibaren oyna. Hazır bir pazar, ambar ve talim alanıyla başlarsın. Bu deneme ana seferinden ayrı kaydedilir.')+'</p>'+
 '<p class="hint">İki sefer arasında sayfanın altından geçiş yapabilirsin. Devam eden yan oyun kapanır.</p>'+
 '<div class="btrow">'+bt('changeSlot()',quick?'Ana sefere dön':'Orhan seferini aç')+bt('closeModal()','Vazgeç','soft wide')+'</div>');
}
function changeSlot(){
 save();quick=!quick;S=loadSlot();
 try{history.replaceState(null,'',quick?'#orhan':'#sogut')}catch{}
 restartView();
}
function regionHistory(){
 const list=[['orhan','Orhan'],['bursa','Bursa'],['iznik','İznik'],['davud-i-kayseri','Dâvûd-i Kayserî'],['izmit','İzmit']];
 return '<p>1329’da Pelekanon’da Bizans yardım ordusu geri çekildi. İznik 1331’de, İzmit 1337’de anlaşmayla teslim oldu. İznik Medresesi için kaynaklarda farklı tarihler verilir. Dâvûd-i Kayserî’nin burada ders verdiği bilinir.</p>'+
 '<p>Temsilî sefer haritası görevlerin sırasını gösterir. Çarşıdaki işler, yolculuklar, birlik düzeni, gelirler ve Eleni Usta oyun kurgusudur. Şehir yatırımlarının açıldığı adımlar gerçek inşa tarihlerini göstermez.</p>'+
 '<div class="sources">TDV İslâm Ansiklopedisi<br>'+list.map(([slug,name])=>'<a target="_blank" rel="noopener noreferrer" href="https://islamansiklopedisi.org.tr/'+slug+'">'+name+'</a>').join(' · ')+'</div>';
}

let tradeGame=null;
function marketLink(){
 const ready=S.orhan.bazaar>0;
 return option(ready?'startMarket()':"plot('bursa')",'market','Çarşı günü',
  ready?'Altı müşteriden hangilerine mal vererek en çok gelir sağlayabilirsin?':'Bursa’daki çarşı yatırımını tamamla.',ready?'Oyna':'Bursa');
}
function startMarket(){
 if(!S.done||!S.orhan.bazaar)return;
 tradeGame={day:S.orhan.days,mask:0};
 modal('trade','Çarşı günü','<div id="tradeBoard"></div>');paintMarket()
}
function tradeActive(){
 return modalMode==='trade'&&tradeGame&&S.done&&S.orhan.bazaar&&tradeGame.day===S.orhan.days
}
function chooseTrade(i){
 if(!tradeActive()||!Number.isInteger(i)||i<0||i>=6)return;
 const mask=tradeGame.mask^(1<<i);
 if(!Carsi.score(tradeGame.day,mask).valid)return;
 tradeGame.mask=mask;paintMarket();
 $('order-'+i)?.focus({preventScroll:true})
}
function tradeTip(){
 if(!tradeActive())return;
 const {day,mask}=tradeGame,target=Carsi.best(day).mask;
 for(let i=0;i<6;i++)if(mask&(1<<i)&&!(target&(1<<i))){chooseTrade(i);return}
 for(let i=0;i<6;i++)if(!(mask&(1<<i))&&target&(1<<i)){chooseTrade(i);return}
}
function paintMarket(){
 if(!tradeActive())return;
 const {day,mask}=tradeGame,{stock,list}=Carsi.plan(day),{left,total}=Carsi.score(day,mask),best=Carsi.best(day);
 const cargo=left.map((n,i)=>'<span>'+Carsi.goods[i]+'<b>'+n+' / '+stock[i]+'</b></span>').join('');
 const cards=list.map(([who,...needs],i)=>{
  const pay=needs.pop(),active=!!(mask&(1<<i)),locked=needs.some((n,j)=>n>left[j]);
  const content=needs.map((n,j)=>n?n+' '+Carsi.goods[j].toLocaleLowerCase('tr-TR'):'').filter(Boolean).join(' · ');
  return '<button class="ticket" id="order-'+i+'" aria-pressed="'+active+'" onclick="chooseTrade('+i+')" '+(!active&&locked?'disabled':'')+'>'+
   '<span class="price">'+pay+' H</span><b>'+(active?'✓ ':'')+who+'</b><small>'+content+'</small></button>'
 }).join('');
 const bonus=(S.orhan.bazaar===2?8:0)+(total===best.maximum?10:0);
 $('tradeBoard').innerHTML='<span class="stamp">Bursa · '+(day+1)+'. gün</span><p>Stoktaki malları paylaştır. Bir müşteriye tekrar dokunursan mallar geri gelir. En yüksek satışa ulaşınca 10 hazine ek kazanç var.</p>'+
 '<div class="stock" aria-live="polite">'+cargo+'</div><div class="tickets">'+cards+'</div>'+
 '<div class="reward" aria-live="polite"><b>Satış '+total+' / '+best.maximum+' H</b>'+(mask&&bonus?' · Ek kazanç '+bonus+' H':'')+'</div>'+
 '<div class="btrow">'+bt('sellTrade()','Günü bitir'+(mask?' · '+(total+bonus)+' hazine':''),'main',!mask)+bt('tradeTip()','İpucu','soft',total===best.maximum)+'</div>'+
 '<p class="hint">Bu stok yalnız çarşı günü için ayrıldı. Şehir erzağından düşmez.</p>'
}
function sellTrade(){
 if(!tradeActive())return;
 const {day,mask}=tradeGame,reward=Carsi.settle(S,day,mask);
 if(!reward)return;
 tradeGame=null;grant();
 const note=improve(reward.xp);
 record('Çarşıda '+reward.coins+' hazine kazanıldı.'+note,false);
 const best=Carsi.best(day),plan=Carsi.plan(day);
 const solution=plan.list.filter((_,i)=>best.mask&(1<<i)).map(p=>p[0]).join(', ');
 $('tradeBoard').innerHTML='<div class="reveal">'+(reward.perfect?'Günün en iyi satışı':'Dükkânlar kapandı')+'</div>'+
 '<div class="reward">+'+reward.coins+' hazine · +'+reward.xp+' deneyim'+note+'</div>'+
 '<p>En yüksek satış '+best.maximum+' hazineydi. Bu tutarı veren bir müşteri grubu '+solution+'.</p>'+
 '<div class="btrow">'+bt('startMarket()','Sonraki gün','main')+bt('closeModal()','Şehre dön','soft')+'</div>';
 $('tradeBoard').querySelector('button').focus({preventScroll:true})
}

// Şehir incelemesi mevcut sekmede açılır. Kararlar veya yatırımlar atölyeden
// aktarılmaz. Oyunun ana kayıt ve deneme yuvası görünümden etkilenmez.
function tourPoint(){
 if(section==='campaign'){
  if(S.done){
   const k=viewedCity(),n=S.orhan.orders.length;
   if(k==='bursa')return {scene:n?'bursa':'bursa-teslim',city:k,year:1326,label:'Bursa'};
   if(k==='iznik')return {scene:n>=13?'iznik':'iznik-teslim',city:k,year:n>=13?1336:1331,label:'İznik'};
   return {scene:k,city:k,year:+Orhan.cities[k][1],label:Orhan.cities[k][0]}
  }
  if(person==='pass'||(!S.pass&&!['fort','camp'].includes(person)))return {scene:'dimbos',city:'dimbos',year:1303,label:'Dimbos'};
  return {scene:S.era===2?'bursa-teslim':'bursa-abluka',city:'bursa',year:S.era===2?1326:1325,label:'Bursa'}
 }
 return {scene:lvl('market')?'sogut-pazari':'sogut',city:'sogut',year:lvl('market')?1300:1280,label:'Söğüt'}
}
const sceneCards=JSON.parse(document.getElementById('sceneCards')?.textContent||'null');
function sceneLinks(scene){
 const stops=sceneCards?.stops[scene]?.filter(id=>sceneCards.cards[id]);
 if(!stops?.length)return '';
 const row=stops.map(id=>{
  const [name,preview]=sceneCards.cards[id];
  return '<button type="button" data-piece-id="'+id+'" onclick="openCities(\'focus\',this.dataset.pieceId)">'+
   '<img width="78" height="68" alt="" src="data:image/webp;base64,'+preview+'"><span>'+name+'</span></button>'
 }).join('');
 return '<section class="inScene" aria-label="Sahnedekiler"><h4>Sahnede gör</h4><div>'+row+'</div></section>'
}
function tourPanel(){
 if(!['campaign','town','build'].includes(section))return '';
 const p=tourPoint(),model=section==='build'&&selected>=0&&S.plots[selected];
 return '<div class="tourRow">'+bt("openCities('scene')",p.label+' · 3B gez','tour')+
  bt("openCities('history')",'Tarihî harita','tour')+
  (section==='campaign'?bt("openCities('region')",'Sefer durakları','tour'):'')+
  (model?bt("openCities('model')",'Yeni model ve GLB','tour'):'')+'</div>'+sceneLinks(p.scene)
}
function openCities(mode='scene',target){
 const p=tourPoint(),m=selected>=0&&S.plots[selected],o=S.orhan;
 const params=mode==='history'?{h:p.city,y:p.year}:
  mode==='region'?{sefer:p.scene}:
  mode==='model'&&m?{a:m.type,level:m.lv}:
  mode==='stock'&&target?{a:target}:
  ['horse','camel','ox','wagon','sheep'].includes(mode)?{a:mode}:mode==='art'?{r:'yer-'+p.scene}:{s:p.scene};
 if(params.s){
  if(mode==='focus'&&sceneCards?.stops[p.scene]?.includes(target))params.target=target;
  for(const plot of S.plots)if(plot)params[plot.type]=plot.lv;
  if(o.bazaar)params.bazaar=o.bazaar;
  for(const k of ['school','dock','loom'])if(o[k])params[k]=1
 }
 const dlg=$('citiesDialog'),wrap=$('citySheet'),frame=document.createElement('iframe');
 save();
 frame.title=p.label+' şehir görünümü';
 frame.id='cityFrame';frame.allowFullscreen=true;
 frame.src=dlg.dataset.gallery+'#'+new URLSearchParams(params).toString();
 wrap.innerHTML='<p class="waitTour">Şehirler açılıyor…</p>';
 $('returnGame').hidden=false;
 wrap.append(frame);
 dlg.showModal();
}
function exitCities(){if($('citiesDialog').open)$('citiesDialog').close()}
document.getElementById('citiesDialog').addEventListener('close',()=>{
 $('citySheet').replaceChildren();old=performance.now()
});
window.addEventListener('message',e=>{
 const frame=$('cityFrame');
 if(!frame||frame.contentWindow!==e.source)return;
 if(e.data==='beylik-sehirler-kapat')exitCities();
 else if(e.data==='beylik-sehirler-hazir')$('returnGame').hidden=true
});
