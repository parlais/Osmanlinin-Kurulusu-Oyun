// Bursa'nın teslimi eski kayıtta S.done olarak kalır. Sıradaki görevi yalnızca
// tamamlanmış emirler belirler. Aynı emir ikinci defa bedel veya ödül doğurmaz.
const Orhan = (() => {
 'use strict';
 const cities = {
  bursa: ['Bursa', '1326', 'Şehir teslim oldu. Hisarın kapısında ekmek bekleyenler var. Söğüt’ten gelen ustalar da tezgâh açacak yer arıyor.'],
  pelekanon: ['Pelekanon', '1329', 'Bizans ordusu İznik’e yardım götürmek için kıyı boyunca ilerliyor. Yükseklerdeki birliklerle kıyı yolunu koruyanlar birbirini desteklemeli.'],
  iznik: ['İznik', '1331', 'Yardım gelmeyince göl kıyısındaki şehir anlaşmayla teslim oldu. Orhan Gazi’nin burada kurduğu medresede Dâvûd-i Kayserî ders verdi.'],
  izmit: ['İzmit', '1337', 'Körfezin sonundaki kale anlaşmayla teslim oldu. Kıyıya inen yollar İzmit’i Bursa ve İznik’e bağlıyor.']
 };
 const chapters = [
  ['2.01','Bursa 1326','bursa',3],
  ['2.02','Bursa çarşısı','bursa',0],
  ['2.03','Pelekanon 1329','pelekanon',0],
  ['2.04','İznik 1331','iznik',0],
  ['2.05','İznik’te eğitim','iznik',0],
  ['2.06','İzmit 1337','izmit',0]
 ];
 const choice = (id, title, gold, food, effect, rule={}) => ({id,title,gold,food,effect,...rule});
 const task = (title, story, options, extra={}) => ({title,story,options,...extra});
 const steps = [
  task('Şehrin iaşesini sağla','Kuşatma bitti. Mahalle fırınları ilk ekmeği çıkarabilmek için tahıl bekliyor.',[
   choice('grain','Ambarlardan tahıl dağıt',0,30,'Mahalle fırınları her tur 2 erzak sağlar.'),
   choice('buy','Köylüden buğday al',45,0,'Yeni pazar bağı her tur 2 hazine getirir.')
  ]),
  task('Zanaatkârları dinle','Dokumacılar düzenli mahalle işi, kervancılar uzun yol için top kumaş istiyor. İlk sözleşmeyi kime vereceksin?',[
   choice('local','Mahalle esnafı',0,10,'Her tur 2 hazine. Tahıl taşıma bedeli düşer.'),
   choice('trade','Kervancılar',12,0,'Her kervanda 12 hazine. Uzak taşıma ucuzlar.')
  ]),
  task('Dükkânları yerleştir','Söğüt’teki pazarı büyütürsen Bursa’da kalıcı bir çarşı açabilirsin. İstersen önce dükkân kirala, çarşıyı sonra kur.',[
   choice('bazaar','Çarşıyı kur',70,0,'Her tur 3 hazine. Çarşı günü açılır.',{market:3,build:'bazaar'}),
   choice('rent','Dükkân kirala',88,0,'Esnaf hemen işe başlar. Çarşı yatırımı açık kalır.')
  ]),
  task('Mal akışını düzenle','İlk yük Söğüt’ten yola çıkacak. Kervan sahipleri ücret, köylüler ise yol azığı istiyor.',[
   choice('carts','Köy arabalarını kullan',0,30,'Her tur 1 erzak.'),
   choice('train','Kervanla taşı',42,0,'Her başarılı kervana 8 hazine.')
  ],{route:'sogut'}),
  task('Ücret dengesini koru','Çıraklar kışlık paylarını, ustalar yeni bir siparişi bekliyor. Hangi gideri üstleneceksin?',[
   choice('apprentice','Çıraklara iaşe ayır',0,24,'Tezgâhlar her tur 2 hazine getirir.'),
   choice('leather','Koşum siparişi ver',38,0,'Birliklerin 4 güç kazanır.')
  ]),
  task('Kıyıdan haber al','İznik’e yardıma giden Bizans ordusu kıyıda görüldü. İzcilerin önce hangi hattı incelesin?',[
   choice('ridge','Sırtları keşfet',0,18,'Yamaçlara 6 mevzi gücü kazandır.'),
   choice('shore','Kıyıya gözcü koy',20,0,'Kıyıya 6 mevzi gücü kazandır.')
  ],{route:'coast',field:true}),
  task('Yamaçları tut','Okçular yamaçta, atlılar kıyıda daha etkili. Birliğe dokunarak yerini değiştir. Her iki hatta da en az 26 mevzi gücü topla.',[
   choice('deploy','Mevzileri tut',0,12,'İki hattı aynı anda güvene al.')
  ],{deploy:true,field:true}),
  task('Yardım ordusunu karşıla','Bizans kuvvetleri yamaçlara yaklaşıyor. Hattı tutup yedeklerini koru ya da atlıları erkenden öne sür.',[
   choice('reserve','Yedeği geride tut',30,12,'İznik yolunda erzak ihtiyacını azaltır.',{power:55}),
   choice('mounted','Atlıları öne sür',0,28,'İznik yolunda muhafız giderini azaltır.',{power:68})
  ],{field:true}),
  task('İznik yolunu denetle','Bizans ordusu kıyıdan çekildi. İznik’e giden yolu gözcülerle tut ya da yerel kılavuzlarla anlaş.',[
   choice('watch','Nöbetçiler bırak',0,28,'Göl yolunda güvenli bir menzil açılır.'),
   choice('guides','Kılavuzlarla anlaş',38,0,'Göl kıyısında taşıma ücreti düşer.')
  ],{field:true,route:'lake'}),
  task('Göl yolunu kontrol et','Hisara erzak taşıyan arabalar göl kıyısında bekliyor. Son menzili nerede kuracaksın?',[
   choice('north','Kuzey kıyısını tut',0,28,'Orduya ayrılan erzak sonraki görüşmeyi kolaylaştırır.'),
   choice('south','Güneydeki köylere uğra',30,0,'Mahalleye ayrılan erzak idare giderini düşürür.')
  ],{field:true}),
  task('Erzak stokunu böl','Altı yükü mahalleyle ordu arasında paylaştır. Her yük için 8 erzak ayıracaksın.',[
   choice('town','4 mahalle · 2 ordu',0,48,'İdare için daha az kaynak gerekir.'),
   choice('even','3 mahalle · 3 ordu',0,48,'İki tarafta da küçük bir tasarruf sağlar.'),
   choice('army','2 mahalle · 4 ordu',0,48,'Görüşmelerde daha az erzak gerekir.')
  ]),
  task('Teslimi müzakere et','İznik halkından kalmak isteyenler kalacak, ayrılmak isteyenlerin yolu açık tutulacak. Geçişi nasıl sağlayacaksın?',[
   choice('escort','Yolculara refakat et',0,32,'Güvenli geçiş sağlanır.',{power:58}),
   choice('transport','Araba tut',45,0,'Yolcular eşyalarıyla birlikte ayrılır.')
  ],{field:true,envoy:true}),
  task('Şehir idaresini kur','İznik 1331’de anlaşmayla teslim oldu. Kadı ve esnaf, ilk gelirlerin nereye ayrılacağını soruyor.',[
   choice('mills','Değirmenleri işler tut',42,0,'Her tur 4 erzak.'),
   choice('tax','Pazar yerini düzenle',0,32,'Her tur 3 hazine.')
  ]),
  task('Öğretim yeri ayır','İznik’te hocalar ve öğrenciler için yer hazırla. Ekonomin henüz 6 değilse bir derslik kiralayıp sonra medrese kurabilirsin.',[
   choice('school','Medreseyi kur',85,15,'Her tur 3 hazine. Ders halkasına kalıcı yer açılır.',{economy:6,build:'school'}),
   choice('class','Derslik kirala',65,20,'Eğitime başla. Medreseyi sonra kurabilirsin.')
  ]),
  task('Gelir kaynağı bul','Öğrenci giderleri için vakfa düzenli bir gelir bağla. Sonraki ödeme bu tercihe göre değişir.',[
   choice('farm','Bir tarlanın ürününü ayır',0,32,'Vakıf gideri erzakla ödenirse indirim sağlar.'),
   choice('dues','Dükkân kirasını bağla',36,0,'Vakıf gideri hazineden ödenirse indirim sağlar.')
  ]),
  task('Hoca ve öğrenci çağır','Dâvûd-i Kayserî’nin ders halkası için gelen öğrencilerin ilk ihtiyacını karşıla.',[
   choice('books','Kitap temin et',45,0,'Hesap bilen kâtipler her tur 2 hazine kazandırır.'),
   choice('kitchen','Öğrenci sofrası kur',0,30,'Yeni mutfak düzeni her tur 3 erzak sağlar.')
  ]),
  task('Vakıf giderlerini karşıla','Dersler başladı. Vakfın ilk yıl için ayırdığı payı tamamla. Bundan sonra giderler kendi gelirinden karşılanacak.',[
   choice('stock','Tahıl vakfet',0,44,'Öğrencilerin yıllık iaşesi karşılanır.'),
   choice('grant','Akçe ayır',56,0,'Ders halkasının yıllık gideri karşılanır.')
  ]),
  task('Körfezi gözetle','Kara yolu ile körfez kıyısı İzmit’te buluşuyor. Hangi güzergâhı gözlemleyeceksin?',[
   choice('hills','Tepelere izci yolla',0,22,'Kara yolu için daha az ordu gücü yeter.'),
   choice('ferry','Kıyıdan haber getir',28,0,'Yol için kiralanan taşıma kolu ucuzlar.')
  ],{field:true,route:'gulf'}),
  task('Kara yolunu emniyete al','Kıyıya inen son yolda arabalar sıkışıyor. Orduyu iki kola ayırabilir ya da yükü yerel taşıyıcılara verebilirsin.',[
   choice('patrol','İki kol çıkar',0,34,'Muhafızlar yol boyunca nöbet tutar.',{power:78}),
   choice('porters','Taşıma kolu kirala',60,10,'Küçük bir birlik yükün yanında ilerler.',{power:55})
  ],{field:true}),
  task('Kale teslimini yönet','Kale idaresiyle ahidnâme üzerinde anlaşmaya varıldı. Kapılardaki geçişler için son hazırlığı yap.',[
   choice('gates','Kapılara iaşe götür',0,38,'Ayrılanların yol azığı hazırlanır.'),
   choice('gatecart','Geçiş arabaları tut',52,0,'Ailelerin yükleri güvenle taşınır.')
  ],{field:true,envoy:true}),
  task('Limana yük indir','İzmit 1337’de teslim oldu. Bursa’dan gelen ilk yükü kıyıya indir. Kalıcı iskeleyi şimdi veya daha sonra kurabilirsin.',[
   choice('dock','İskeleyi kur',95,24,'Her tur 4 hazine ve her kervanda 10 hazine.',{market:3,build:'dock'}),
   choice('land','Kıyıda yer kirala',58,18,'İlk yük teslim edilir. İskele yatırımı açık kalır.')
  ])
 ];
 const last=steps.length;
 function initial(){
  return {orders:[],march:null,formation:[],bazaar:0,loom:false,school:false,dock:false,cloth:[],days:0};
 }
 function load(saved){
  const s=initial();
  if(!saved || !Array.isArray(saved.orders))return s;
  for(const id of saved.orders){
   if(!steps[s.orders.length]?.options.some(o=>o.id===id))break;
   s.orders.push(id);
  }
  const n=s.orders.length,task=steps[n],m=saved.march;
  if(task?.route && task.options.some(o=>o.id===m?.id) && Number.isFinite(m.elapsed)){
   s.march={id:m.id,elapsed:Math.max(0,Math.min(m.elapsed,walkTime))};
  }
  if(Array.isArray(saved.formation))s.formation=saved.formation.slice(0,7).map(Boolean);
  if(n>=3 && (saved.bazaar===1||saved.bazaar===2))s.bazaar=saved.bazaar;
  s.school=n>=14 && saved.school===true;
  s.dock=n===last && saved.dock===true;
  s.loom=s.bazaar===2 && saved.loom===true;
  if(s.loom && Array.isArray(saved.cloth))s.cloth=[...new Set(saved.cloth.filter(k=>k==='wool'||k==='silk'))];
  if(s.bazaar && Number.isSafeInteger(saved.days) && saved.days>0)s.days=saved.days;
  return s;
 }
 function chapter(n){
  const index=n===0?0:Math.min(chapters.length-1,Math.ceil(n/4));
  const [id,title,city]=chapters[index];
  return {id,title,city,index,number:n===0||n===last?4:1+(n-1)%4};
 }
 function benefits(o){
  const a=o.orders,has=id=>a.includes(id);
  return {
   gold:2*has('buy')+2*has('local')+2*has('apprentice')+3*has('tax')+2*has('books')+
        [0,3,5][o.bazaar]+3*o.school+4*o.dock,
   food:2*has('grain')+has('carts')+4*has('mills')+3*has('kitchen')+2*o.cloth.includes('wool'),
   power:4*has('leather'),
   caravan:12*has('trade')+8*has('train')+10*o.dock+15*o.cloth.includes('silk')
  };
 }
 // true = yamaç. Yeni birlikler kıyıdaki yedeğe katılır.
 function lines(s){
  let hill=s.orhan.orders.includes('ridge')?6:0,coast=s.orhan.orders.includes('shore')?6:0;
  s.troops.forEach((kind,i)=>{
   if(s.orhan.formation[i])hill+=kind==='bow'?15:10;
   else coast+=kind==='horse'?15:10;
  });
  return {hill,coast,ready:hill>=26&&coast>=26};
 }
 function offers(s,stats){
  const o=s.orhan, a=o.orders,n=a.length, t=steps[n];
  if(!s.done || s.era!==2 || !t || o.march)return [];
  return t.options.map(opt=>{
   const c={...opt},d=[];
   function discount(key,value,why){
    const less=Math.min(c[key],value);
    if(less>0){c[key]-=less;d.push(why+' −'+less+(key==='gold'?' H':' E'))}
   }
   if(n===3){
    if(a[1]==='local')discount('food',12,'Esnaf');
    if(a[1]==='trade')discount('gold',18,'Kervancılar');
    if(s.merchant==='market')discount('food',6,'Ayşe');
    if(s.merchant==='inn')discount('gold',10,'Ayşe');
   }
   if(n===8)discount(a[7]==='reserve'?'food':'gold',16,'Pelekanon');
   if(n===9)discount(a[8]==='watch'?'food':'gold',14,'Gözcüler');
   if(n===11)discount('food',({army:14,even:7,town:0})[a[10]]+(a[9]==='north'?6:0),'Ordu payı');
   if(n===12)discount(c.gold?'gold':'food',({army:0,even:7,town:14})[a[10]]+(a[9]==='south'?6:0),'Mahalle payı');
   if(n===16)discount(a[14]==='farm'?'food':'gold',24,'Vakıf geliri');
   if(n===18 && a[17]==='hills' && c.id==='patrol'){c.power-=12;d.push('İzciler −12 güç şartı')}
   if(n===18 && a[17]==='ferry')discount('gold',22,'Kıyı haberi');
   if(t.route)discount('food',4*stats.guide,'Keşif yolu');
   if(t.envoy)discount(c.gold?'gold':'food',5*stats.envoy,'Elçiler');
   if(c.market>stats.market)c.lock='Pazar seviyesi '+c.market+' gerekli';
   else if(c.economy>stats.economy)c.lock='Ekonomi '+c.economy+' gerekli';
   else if(c.power>stats.power)c.lock=c.power+' ordu gücü gerekli';
   else if(t.deploy&&!lines(s).ready)c.lock='İki hattı da güçlendir';
   c.discounts=d;
   return c;
  });
 }
 const walkTime=5;
 function pay(s,c){
  if(!c||c.lock||s.gold<c.gold||s.food<c.food)return false;
  s.gold-=c.gold;s.food-=c.food;return true;
 }
 function finish(s,c){
  const o=s.orhan,t=steps[o.orders.length];
  o.orders.push(c.id);o.march=null;
  if(c.build)o[c.build]=c.build==='bazaar'?1:true;
  return {message:t.title+' ✓ '+c.effect,xp:14,field:!!t.field,complete:o.orders.length===last};
 }
 function act(s,stats,index,id){
  const o=s.orhan;
  if(index!==o.orders.length)return;
  const c=offers(s,stats).find(v=>v.id===id);
  if(!pay(s,c))return;
  if(steps[index].route){
   o.march={id,elapsed:0};
   return {message:'Yola çıkıldı. Güzergâhı sefer haritasından izleyebilirsin.',moving:true};
  }
  return finish(s,c);
 }
 function tick(s,dt){
  const o=s.orhan;
  if(!o.march)return;
  o.march.elapsed+=dt;
  if(o.march.elapsed>=walkTime){
   const c=steps[o.orders.length].options.find(v=>v.id===o.march.id);
   return finish(s,c);
  }
 }
 const investments=[
  ['bursa',3,'bazaar',70,0,'Çarşıyı kur','Tur başına +3 hazine. Çarşı günü açılır.',{market:3}],
  ['bursa',3,'expand',80,18,'Çarşıyı büyüt','Her tur 2 hazine daha. Dokuma atölyesi açılır.',{}],
  ['bursa',3,'loom',55,12,'Dokuma atölyesi kur','Eleni Usta’nın iki siparişini açar.',{}],
  ['iznik',14,'school',85,15,'Medreseyi kur','Her tur +3 hazine.',{economy:6}],
  ['izmit',last,'dock',95,24,'İskeleyi kur','Her tur +4, her kervanda +10 hazine.',{market:3}]
 ];
 function projects(s,stats){
  const o=s.orhan;
  if(!s.done||s.era!==2)return [];
  return investments.filter(([,n,id])=>o.orders.length>=n&&
    (id==='expand'?o.bazaar===1:id==='loom'?o.bazaar===2&&!o.loom:!o[id])
  ).map(([city,,id,gold,food,title,effect,req])=>({
   city,id,gold,food,title,effect,...req,
   lock:req.market>stats.market?'Pazar seviyesi 3 gerekli':req.economy>stats.economy?'Ekonomi 6 gerekli':''
  }));
 }
 function invest(s,stats,id){
  const c=projects(s,stats).find(v=>v.id===id);
  if(!pay(s,c))return;
  if(id==='expand')s.orhan.bazaar=2;
  else s.orhan[id]=id==='bazaar'?1:true;
  return {message:({bazaar:'Çarşı kuruldu.',expand:'Çarşı büyüdü.',loom:'Atölye açıldı.',school:'Medrese kuruldu.',dock:'İskele kuruldu.'})[id]+' '+c.effect,xp:20};
 }
 function fabric(s){
  const o=s.orhan;
  if(!s.done||!o.loom)return;
  const far=s.merchant==='inn'||(s.merchant!=='market'&&o.orders[1]==='trade');
  return (far?['silk','wool']:['wool','silk']).find(key=>!o.cloth.includes(key));
 }
 const textiles={
  wool:choice('wool','Mahalleye yün dokut',32,0,'Her tur 2 erzak.'),
  silk:choice('silk','Kervana ipek dokut',22,14,'Her başarılı kervana 15 hazine.')
 };
 function weave(s,id){
  if(!id || fabric(s)!==id || !pay(s,textiles[id]))return;
  s.orhan.cloth.push(id);
  return {message:'Eleni Usta siparişi teslim etti. '+textiles[id].effect,xp:15};
 }
 return {cities,chapters,steps,last,walkTime,initial,load,chapter,benefits,lines,offers,act,tick,projects,invest,textiles,fabric,weave};
})();
