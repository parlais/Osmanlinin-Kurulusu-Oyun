// Konvoylar temsili Marmara minyatüründe hareket eder. Tarihî harita ve
// bağlantılı 3B sahneler ayrı açılır, sefer kaydına dışarıdan veri almaz.
const Province=(()=>{
 const places={
  bursa:[252,535,0],pelekanon:[302,178,5],iznik:[589,388,9],izmit:[719,194,17],sogut:[766,633,0]
 };
 const roads={
  sogut:[[766,636],[698,611],[611,619],[531,602],[494,575],[412,553],[333,560],[269,542]],
  coast:[[266,526],[227,462],[165,411],[137,368],[222,298],[248,237],[303,180]],
  lake:[[303,180],[358,227],[357,253],[416,301],[486,301],[551,339],[588,382]],
  gulf:[[599,372],[646,340],[669,300],[716,262],[735,233],[719,194]]
 };
 const starts={sogut:3,coast:5,lake:8,gulf:17};
 function paint(o){
  const canvas=$('atlas'),c=canvas.getContext('2d'),picture=$('marmara');
  c.setTransform(1.8,0,0,1.8,0,0);
  c.clearRect(0,0,900,750);
  if(picture.naturalWidth)c.drawImage(picture,0,0,900,750);
  const n=o.orders.length;
  c.lineJoin=c.lineCap='round';
  for(const [key,points] of Object.entries(roads)){
   const start=starts[key],done=n>start,now=n===start;
   if(n<start)continue;
   c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
   c.setLineDash([]);c.strokeStyle=now?'#5d281aea':'#57321cbe';c.lineWidth=now?7:5;c.stroke();
   c.lineWidth=now?4.3:2.5;c.strokeStyle=done?'#ffe4a0':'#fffbe1';c.setLineDash(now?[6,8]:[10,5]);c.stroke()
  }
  c.setLineDash([])
 }
 function draw(o,city){
  paint(o);
  const image=$('marmara');
  if(!image.naturalWidth)image.onload=()=>{if(!$('region').hidden)paint(S.orhan)};
  const n=o.orders.length,goal=Orhan.chapter(n).city;
  $('routeTitle').textContent='Marmara · '+Orhan.cities[city][1];
  $('places').innerHTML=Object.entries(places).map(([k,[x,y,from]])=>{
   const village=k==='sogut';
   const [name,date]=village?['Söğüt','Şehir']:Orhan.cities[k];
   const title=village?'Söğüt’e dön':name+' · '+date;
   const item=k==='bursa'?o.bazaar?(o.loom?'Dokuma':'Çarşı '+o.bazaar):'':k==='iznik'&&o.school?'Medrese':k==='izmit'&&o.dock?'İskele':'';
   const current=n!==Orhan.last&&goal===k;
   return '<button title="'+title+'" aria-label="'+title+'" aria-pressed="'+(city===k)+'" class="port'+(current?' current':'')+(n<from?' future':'')+
   '" style="left:'+x/9+'%;top:'+y/7.5+'%" data-port="'+k+'"><span class="point"></span><b>'+name+'</b><small>'+(item||date)+'</small></button>'
  }).join('');
  $('places').onclick=e=>{
   const k=e.target.closest('[data-port]')?.dataset.port;
   if(k==='sogut')switchTo('build');else if(k)plot(k)
  };
  $('convoy').innerHTML=o.orders.length===3?ico('food',28):ico('army',28);
  move(o)
 }
 function move(o){
  const el=$('convoy'),route=Orhan.steps[o.orders.length]?.route;
  el.hidden=!o.march||!route;
  if(el.hidden)return;
  const v=Math.min(1,o.march.elapsed/Orhan.walkTime);
  const [x,y]=travel(roads[route],v);
  el.style.left=x/9+'%';el.style.top=y/7.5+'%';
  const meter=$('marchMeter');if(meter)meter.style.width=v*100+'%';
 }
 return {draw,move}
})();
