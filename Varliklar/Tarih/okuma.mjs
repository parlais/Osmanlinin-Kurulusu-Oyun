// Dönemin resimli tasvirleri, topografya ve sonradan çıkarılan planları
// kaynaklarıyla birlikte göster. Aynı şehrin farklı yılları farklı dayanak
// kullanabilir. Listeden seçilen kaynağın bütün ayrıntıları defterde kalır.
import {validAt} from './takvim.mjs';
import {plansFor,checkPlan} from './esleme.mjs';
// Her satır ilk geçerli yıl, defter başlığı ve şehir kaydındaki kaynakları taşır.
// Ara yıllarda aynı şehirdeki son kesitin önerileri sürer.
const notes={
 adana:[
  [1488,'1488’de Seyhan ve iç kale','savas kale kopru akca yag'],
  [1501,'Halil Bey’in konağı ve Eskicami','ramazan konak-yer yag kopru'],
  [1541,'Ramazanoğlu camisi ve medresesi','ulu ramazan medrese-yer akca'],
  [1558,'Yağ Camii’nin genişlemesi','yag yag-yer ramazan akca']
 ],
 akkirman:[[1484,'1476 onarımı ve eski Orta Kapı','evre gecit ad plan']],
 amasya:[
  [1398,'Harşena ve Amasya sancağının mahalleleri','plan tdv har bimar'],
  [1402,'Çelebi Mehmed’in dönüşü ve Yeşilırmak geçitleri','plan tdv alcak kunc'],
  [1486,'Nehir kıyısındaki Bayezid Külliyesi','plan bay kunc'],
  [1555,'Amasya görüşmeleri ve konaklama','plan ant tdv']
 ],
 ankara:[[1402,'Çubuk Ovası’nda yaklaşma ve kale kuşatması','plan kazi savas ova']],
 aris:[
  [1517,'1517’de Sina geçişi ve su ikmali','selim sefer aris'],
  [1560,'Arîş Kalesi’nin planı','plan aris kale']
 ],
 ayasuluk:[[1416,'Eski limanlar ve Ayasuluk Tepesi','liman delta iskele onarim cami']],
 bafeus:[[1302,'Hersek iskelesi ve Yalakdere kazıları','belleten kazi osman altinova']],
 bagdat:[
  [1534,'Matrakçı’nın Bağdat’ı ve Dicle geçişi','minyatur menzil sefer tekne'],
  [1534.5,'Kış aylarında Bağdat’ın imarı','minyatur menzil kent imar azamiye']
 ],
 belgrad:[
  [1456,'Popović’in 1456 planı ve Zindan Kapısı','plan1456 sefer zindan'],
  [1521,'Popović’in 1521 planı ve liman kulesi','plan1521 baski sefer kule'],
  [1521.5,'Aşağı Şehir ve Metropolitlik Kilisesi','plan1521 baski asagi metropolit']
 ],
 beysehir:[
  [1302,'Eşrefoğlu vakfı ve iki mahalle','cami sehir kapi armagan'],
  [1382,'Beyşehir’in satışı ve Taş Medrese','satis kapi arastirma sehir'],
  [1551,'Bedestenin yapımı ve onarımı','bedesten onarim boyut medrese']
 ],
 bilecik:[
  [1299,'Belekoma ve Hamsu Vadisi','il vadi'],
  [1331,'Orhan Camii, minare ve zâviye','vadi zaviye orhan minare'],
  [1520,'Bilecik’in vadi mahalleleri','vadi zaviye il']
 ],
 budin:[
  [1541,'Schön’ün kuşatma baskısı ve Budin Sarayı','schon plan kusatma saray'],
  [1541.5,'Budin’de cami ve cephanelik olan yapılar','schon plan matyas cami islev']
 ],
 bursa:[
  [1325,'Bursa surları ve Hisar’ın beş kapısı','surlar kentsel bey'],
  [1326,'Gümüşlü Kümbet ve Hisar’daki saray','surlar kentsel top saray'],
  [1340,'Orhan Gazi Külliyesi ve ilk çarşı','surlar kentsel han orhan'],
  [1366,'Bursa’nın batıya uzanan külliyeleri','surlar kentsel kulliye'],
  [1373,'Bey Sarayı’nın yerine dair araştırmalar','surlar kentsel bey saray'],
  [1400,'Yıldırım Külliyesi ve Ulu Cami','surlar kentsel yildirim ulu'],
  [1413,'Bursa’da onarım ve Ulu Cami','surlar kentsel ulu yesil'],
  [1421,'Yeşil Külliye ve türbe tepesi','surlar kentsel yesil turbe'],
  [1426,'Muradiye ve Bursa’nın batı tepesi','surlar kentsel kulliye burc'],
  [1491,'Koza Han’ın vakfiyesi ve bedesten','surlar kentsel koza bedesten']
 ],
 caldiran:[[1514,'1514’te ova ve araba siperi','savas iran koyler ziyaret']],
 camurlu:[[1413,'Çamurlu’nun yeri ve demir çarkları','kent ad baraj cark']],
 cimpe:[
  [1348,'Karesi uçları ve iki Biga','karesi biga suleyman'],
  [1350,'Boğaz geçişleri ve yardım seferleri','suleyman inalcik biga'],
  [1352,'Kemer’den Bolayır’a geçiş görüşleri','suleyman inalcik cimbi'],
  [1353,'Çimpe’nin konumuna dair görüşler','cimbi inalcik tetik'],
  [1357,'Bolayır ve Trakya uçlarının iskânı','cimbi inalcik gelibolu']
 ],
 cirmen:[[1371,'1371 karşılaşması ve yer tarifleri','savas kale yer nehir']],
 dabik:[[1516,'Dâbık sahrası ve Kuveyk','olay alan toplar yol']],
 deliorman:[[1416,'Bedreddin ve Ağaçdenizi’nin sınırları','bedreddin orman agac yol']],
 dimbos:[[1303,'İki Koyunhisar ve Dimbos Boğazı','osman inalcik']],
 domanic:[[1280,'Göç yolu ve Hayme Ana rivayetleri','osman inalcik mizik hayme']],
 edirne:[
  [1365,'Edirne’nin kale çevresi ve ilk saray yeri','plan tdv saray'],
  [1368,'Eski Saray ve Kavak Meydanı','plan saray tdv'],
  [1399,'Tunca’nın batısı ve erken geçit','plan tdv gecit kopru'],
  [1413,'Fetret sonunda Edirne Ulucamii inşaatı','plan tdv ulu'],
  [1414,'Edirne’nin dokuz kubbeli Eski Camii','plan ulu hamam-plan'],
  [1420,'Eski Cami’ye gelir sağlayan bedesten','plan bedesten ulu'],
  [1422,'Gazi Mihal Camii ve Tunca Köprüsü','plan gecit kopru mihal'],
  [1436,'Saray ovasına bakan Muradiye','plan muradiye hadis-plan'],
  [1444,'Eski Saray ve Murad devrinin imarı','plan tdv saray muradiye'],
  [1446,'Edirne’de yeni caminin inşaatı','plan uc tdv'],
  [1447,'Üç Şerefeli’nin avlusu ve minareleri','plan uc beylerbeyi-plan'],
  [1451,'Saraylar ve Saraçhane Köprüsü','plan saray sarachane'],
  [1452,'Cihannümâ Kasrı ve Yeni Saray’ın büyümesi','plan saray saray-evre']
 ],
 egriboz:[
  [1470,'Negroponte surları ve iki yüzer köprü','plan kusatma kopru yuzer'],
  [1470.5,'Eğriboz garnizonu ve Fâtih Camii','plan kent fetih kilise']
 ],
 estergon:[
  [1543,'1543 baskısı ve Kale Tepesi’ndeki katedral','gravur plan fetih tepe'],
  [1543.5,'Budin Kapısı burcundaki arkeolojik izler','gravur plan arkeoloji su']
 ],
 filibe:[
  [1363,'Stanev’in sur planı ve Nebet Tepe','plan harita katman nebet'],
  [1363.5,'Filibe’nin el değiştirmesine dair tarihler','plan harita katman fetih tdv'],
  [1450,'Boykov’un atlasında Cuma Camii ve imaret','plan harita katman cuma boykov imaret']
 ],
 gelibolu:[
  [1354,'Gelibolu depremi ve iç kale kalıntıları','sehir duvar'],
  [1356,'Gelibolu Hisarı’nın onarımı ve kıyı','sehir duvar gravur'],
  [1362,'İki kıyı arasında Gelibolu Kalesi','sehir buond duvar'],
  [1390,'Saruca Paşa’nın limanı ve tersane','onarma tersane gravur'],
  [1416,'Gelibolu Savaşı ve liman zincirleri','deniz onarma buond'],
  [1422,'Buondelmonti’nin Gelibolu limanı','buond duvar gravur tersane']
 ],
 gordus:[[1458,'Akrokorint surları ve Peirene planı','sefer plan kapi peirene']],
 gumulcine:[
  [1365,'Gümülcine surları ve kilise temelleri','sur temel dere'],
  [1383,'Evrenos İmareti ve Bukluca yatağı','evrenos uc dere sur']
 ],
 halep:[
  [1516,'1516’da kale ve Medine çarşıları','selim kale sabun antakya'],
  [1553,'Halep’te kış ve Hüsreviye','suleyman husrev hamam kale']
 ],
 inegol:[
  [1280,'İnegöl ve Kulaca hisarları','osman hisar arkeoloji'],
  [1299,'Kulaca baskını ve İnegöl’ün alınışı','osman sehir hisar mimari'],
  [1469,'İnegöl’de iki caminin izleri','ishak medrese yildirim arkeoloji'],
  [1487,'İshak Paşa Külliyesi ve vakıf kayıtları','medrese ishak turbe-yer mimari']
 ],
 istanbul:[
  [1395,'Anadolu Hisarı ve Boğaz geçişi','batiplan surlar anadolu'],
  [1422,'Murad’ın kuşatması ve kara surları','batiplan surlar murad'],
  [1452,'Boğazkesen ve karşı kıyıdaki hisar','batiplan surlar rumeli anadolu'],
  [1453,'Haliç zinciri ve gemilerin indirildiği kıyı','batiplan surlar fetih ttk halic'],
  [1453.5,'Ayasofya ve fetihten sonra Galata','batiplan surlar aya aya2 pera'],
  [1459,'Eyüp’te ilk cami ve Yedikule surları','batiplan surlar eyup yedi'],
  [1461,'Bedesten ve Eski Saray’ın yerleri','batiplan surlar bedesten eski erken'],
  [1463,'Havâriyun’dan Fatih Külliyesi’ne','batiplan surlar fatih egitim'],
  [1470,'Fatih medreseleri ve Zeyrek','batiplan surlar fatih zeyrek egitim'],
  [1479,'Yeni Saray’ın avluları ve Bâbüsselâm','batiplan surlar saray saray2 irini'],
  [1505,'Bayezid meydanı ve bedesten','osmanliplan batiplan bayezid bedesten'],
  [1509,'Depremde Galata ve Kariye','osmanliplan batiplan galata kariye-tarih rumeli'],
  [1512,'Galata Kulesi’nin onarımı ve Ceneviz surları','osmanliplan batiplan galata pera'],
  [1520,'Kanûnî devrinin başında saray ve tersane','osmanliplan batiplan saray2 tersane'],
  [1534,'Matrakçı’nın İstanbul’u ve Haliç Tersanesi','osmanliplan batiplan tersane halic'],
  [1547,'Gilles’in sütunları ve Şehzade inşaatı','osmanliplan batiplan liman-plan sfendon yerebatan sehzade'],
  [1550,'Sfendon ve Süleymaniye’nin temeli','osmanliplan batiplan liman-plan sfendon yerebatan suleymaniye'],
  [1557,'Süleymaniye’nin açılışı ve Haseki Hamamı','osmanliplan batiplan liman-plan sfendon yerebatan suleymaniye haseki'],
  [1566,'Kanûnî devrinin sonunda iki yakanın yapıları','osmanliplan batiplan liman-plan sfendon yerebatan iskele barbaros suleymaniye']
 ],
 izladi:[[1443,'Kış seferinin beş yer önerisi','sefer aday medet elen']],
 izmir:[[1503,'Kemeraltı koyu ve Kadifekale sarnıcı','kiyi yapim baris olcu']],
 izmit:[
  [1329,'Nikomedeia surları ve kıyı çizgisi','kale tdv'],
  [1337,'İzmit İçkalesi’nde ilk imar','kale orhan tdv'],
  [1360,'Yukarı Pazar ve hamam','kale pazar hamam'],
  [1523,'İzmit tahririnde İskele Mahallesi','kale tdv pazar liman']
 ],
 iznik:[
  [1302,'İznik surları ve dört kapı','surlar kazilar tdv'],
  [1331,'İznik’in teslimi ve Ayasofya’nın dönüşümü','surlar kazilar tdv orhan'],
  [1336,'İlk medrese ve Dâvûd-i Kayserî','surlar kazilar ilm davut'],
  [1359,'İznik’te açık avlulu medrese','surlar kazilar medrese ilm'],
  [1388,'Nilüfer Hatun İmareti ve tiyatro','surlar kazilar kent'],
  [1392,'İznik Yeşil Camii ve Lefke yönü','surlar kazilar yesil ozbek'],
  [1423,'İstanbul Kapısı ve İznik’in sokakları','surlar kazilar tdv kent'],
  [1510,'İznik çini atölyeleri ve kazı alanları','surlar kazilar ciniler']
 ],
 kahire:[
  [1517,'Mukattam sırtlarındaki kale ve Kahire yolları','eksen kapilar harita kale'],
  [1517.5,'Tomanbay ve Bâbüzüveyle','eksen kapilar harita tom zuveyle']
 ],
 karacahisar:[
  [1288,'Karacahisar’ın doğu kapısı ve kazı planı','kazi saha kale'],
  [1300,'Karacahisar’ın iç surundaki yapı sıraları','kazi saha anadolu su']
 ],
 kefe:[
  [1475,'Ceneviz Kefe’sinin iki sur hattı','plan kusatma kuleler mimari'],
  [1475.5,'Frenk Hisarı ve Osmanlı limanı','plan fetih osmanli ticaret']
 ],
 kili:[[1484,'Yeni Kili’nin avluları ve Tuna limanı','plan katalog inceleme ticaret']],
 kizilkaya:[[1511,'Şahkulu hareketi ve Teke hanları','sahkulu arazi yol incir']],
 konya:[
  [1387,'Frenkyazısı ve Alâeddin Tepesi','murad kale saray'],
  [1397,'Konya’nın iç kalesi ve saray köşkü','tdv kale saray iz'],
  [1415,'Çelebi Mehmed’in Konya kuşatması','mehmed kale menzil'],
  [1534,'Matrakçı’nın Konya tasviri ve Alkan planı','menzil iz turbe']
 ],
 koron:[[1500,'Koron’un kapıları ve eski bazilika','plan efor']],
 kosova:[
  [1389,'İlk Kosova Savaşı ve Mazgit','savas ilk meshed kent'],
  [1448,'Lab vadisi ve ikinci muharebe','savas saha kent plan']
 ],
 kostendil:[[1389,'Hisarlık planı ve Velbujd ovası','hisar plan kolusa term']],
 kutahya:[
  [1381,'Germiyan’ın çeyizi ve kale dışı mahalleler','sehir gelisim kazi vacidiye'],
  [1414,'Yâkub Bey’in imareti ve taş vakfiye','yakub cini ulu sehir'],
  [1511,'Kütahya kuşatması ve kale girişi','sehir kazi gelisim ishak'],
  [1534,'Ulu Cami ve Kapan deresi çevresi','sehir ulu kapan gelisim']
 ],
 malta:[
  [1565,'Camocio haritası ve Saint Elmo’nun savunması','camocio gravur plan elmo haziran'],
  [1565.5,'D’Aleccio’nun Birgu ve Senglea tasviri','camocio gravur plan birgu senglea kastilya']
 ],
 manisa:[
  [1390,'Saruhan yapıları ve Spil’deki kale','sehir beylik plan medrese'],
  [1451,'Şehzade sarayı ve hasbahçe','sehir saray kule'],
  [1523,'Hafsa Sultan’ın vakfı ve çarşı','sehir hafsa han'],
  [1539,'Sultâniye hamamı ve dârüşşifâ avlusu','hafsa avlu sehir']
 ],
 modon:[[1500,'Bembo burcu ve 1500 kuşatması','bembo plan sefer kent']],
 mohac:[[1526,'Majs buluntuları ve Földvár tartışması','kazi foldvar savas su mezar']],
 nigbolu:[[1396,'Niğbolu kuşatması ve karşı kıyıdaki Turnu','savas kent sefer turnu']],
 otlukbeli:[[1473,'Üçağızlı ve saha çalışmaları','savas arazi jeoloji alan']],
 otranto:[
  [1480,'Otranto surları ve Idro vadisindeki kuşatma','plan sur kusatma idro'],
  [1480.5,'Osmanlı garnizonu ve katedralin işlevi','plan kent kusatma katedral'],
  [1481,'Katedral cephesi ve Aragon onarımları','plan katedral mimari kale']
 ],
 pelekanon:[[1329,'Pelekanon için kıyı ve yamaç görüşleri','savas kale orhan']],
 preveze:[[1538,'Preveze baskısı ve körfezin sığlıkları','plan baski savas filo buca']],
 rodos:[
  [1482,'Cem Sultan ve Rodos limanının tasviri','plan portre cem saray'],
  [1522,'Rodos kuşatması ve Aziz Nikolaos Kulesi','plan portre fetih sur nikolaos'],
  [1522.5,'Rodos’un teslimi, Deniz Kapısı ve katedral','plan portre fetih deniz katedral']
 ],
 sakarya:[
  [1304,'Osman Bey’in Sakarya vadisindeki seferi','arikan kaleler osman'],
  [1305,'Akhisar ve Kara Cebiş için yer önerileri','arikan kaleler osman konur']
 ],
 sam:[
  [1516,'Emeviyye, kapılar ve Mısır seferi','sam emevi surlar sefer'],
  [1518,'Sâlihiye’de Selimiye ve İbnü’l-Arabî','ibnarabi sam emevi'],
  [1559,'Beredâ kıyısındaki Süleymaniye','suleyman tekke ibnarabi kale']
 ],
 selanik:[
  [1430,'Geç Bizans Selânik’inde surlar ve ana yol','plan harita sur kapilar'],
  [1430.5,'Selânik’in fethi ve Eskicuma’ya dönüşüm','plan harita anlatim eskicuma ayasofya']
 ],
 silistre:[[1443,'Drıstır kazı planı ve liman','plan sur liman kilise']],
 sinop:[[1495,'Göke inşası ve İçkale Tersanesi','tersane kale goz cami medrese']],
 sivas:[
  [1398,'Sivas’ın devri ve Çifte Minareli Medrese','sehir cifte kazi sifa'],
  [1400,'Timur’un kuşatması ve Topraktepe','isgal kale sehir'],
  [1401,'Kuşatma sonrası Ulu Cami ve şehir','sehir isgal tamir ulu'],
  [1514,'Çaldıran yolunda Sivas ve kale','caldiran sehir kale islev'],
  [1534,'Irakeyn menzili ve Şifâiye’nin işlevi','menzil minyatur vakif islev']
 ],
 sofya:[
  [1382,'Sredets kuşatması ve doğu kapısı','plan dogu fetih tdv tarih'],
  [1382.5,'Sofya surlarının akıbeti ve Rotunda','plan dogu yikim gezgin rotunda'],
  [1494,'Büyük Cami ve eski Sredets merkezi','plan merkez buyuk muze']
 ],
 sogut:[
  [1280,'Söğüt vadisi ve çay kenarındaki kuyu','vadi kuyu'],
  [1300,'Söğüt kışlağı ve Ertuğrul Gazi’nin mezarı','vadi kuyu turbe'],
  [1421,'Söğüt çarşısı ve caminin vakıf kaydı','vadi cami turbe']
 ],
 trabzon:[
  [1461,'Trabzon’un vadileri ve liman mahalleleri','iz sehir liman gemi'],
  [1461.5,'Trabzon’un teslimi ve eski katedral','iz sehir yukari orta ortahisar'],
  [1480,'Osmanlı Trabzon’unda köprü ve mahalleler','iz sehir kopru yukari']
 ],
 turnadag:[[1515,'Ördekli için farklı yer tarifleri','tdv tez maras goksun']],
 varna:[[1444,'Varna ovası, Franga sırtları ve göl','saha savas plan park kale']],
 vidin:[[1396,'Vidin Kalesi ve Tuna geçişi','sefer kale kule kalafat manastir']],
 viyana:[[1529,'Meldeman’ın Viyana panoraması ve sur kapıları','meldeman plan kusatma karintiya widmer']],
 yayca:[[1463,'Yayça surları ve kraliyet taçkapısı','kent kale kapi bosna']],
 yenisehir:[
  [1302,'Osman Bey’in karargâhı ve İznik yolu','tarih osman saray arama'],
  [1481,'Cem’in Yenişehir Ovası’ndaki karşılaşması','cem tarih orhan zaviye'],
  [1550,'Bâlî Bey Camii ve Yenişehir menzili','tarih bali anitlar kumluk']
 ],
 zigetvar:[
  [1566,'Zigetvar kuşatmasının başında dört ada','erken kazi arsiv tabya'],
  [1566.5,'Lafréry baskısı ve iç kale kapısı','gravur kazi kopru hendek']
 ],
};
const insetNotes={
 ankara:['Ankara Kalesi ve Arslanhane çevresi','plan kale arslan zaviye tapinak'],
 vidin:['Baba Vida ve eski kilise alanları','kale kule petka panteleimon']
};
export function evidence(city,y){
 const close=insetNotes[city.id];
 if(close&&city.inset&&city.places.every(p=>city.inset.places.includes(p.id)))return close.slice();
 const rows=notes[city.id];
 if(!rows)return ['Şehir araştırması',city.sources[0].id];
 let i=rows.length-1;
 while(i>0&&rows[i][0]>y)i--;
 return rows[i].slice(1)
}
export function shifts(map){
 const {city,epoch,year}=map,previous=city.epochs[city.epochs.indexOf(epoch)-1];
 if(!previous)return;
 const before=city.places.filter(p=>validAt(p,previous.year)&&!validAt(p,year));
 const after=map.places.filter(p=>!validAt(p,previous.year));
 const changes=after.map(place=>{
  // Yalnızca aynı yere kayıtlı ad ve işlevler çift olarak okunur.
  const old=before.findIndex(p=>p.point[0]===place.point[0]&&p.point[1]===place.point[1]);
  return {place,was:old<0?null:before.splice(old,1)[0]}
 });
 return {previous,changes,before}
}
export function journal(map,attr,sources){
 const {city,year}=map;
 const regs=plansFor(city).filter(r=>!r.year||r.year<=year);
 const last=Math.max(0,...regs.map(r=>r.year||0));
 const active=regs.filter(r=>!r.year||r.year===last);
 const [caption,ids]=evidence(city,year);
 const diff=shifts(map);
 let body='<details class="readingNotes"><summary>'+attr(caption)+'</summary>';
 if(city.method?.note)body+='<p>'+attr(city.method.note)+'</p>';
 for(const reg of active){
  const {residuals,rms,skipped,predictiveRms}=checkPlan(reg);
  const metres=n=>n.toLocaleString('tr-TR',{maximumFractionDigits:1})+' m';
  body+='<p>Sayfa '+attr(String(reg.page))+', şekil '+attr(String(reg.figure))+'. Planda '+reg.anchors.length+' nokta güncel konumlarla eşleştirildi. Karesel ortalama hata '+metres(rms)+'.</p>';
  if(predictiveRms!==null)body+='<p>Her nokta sırayla dışarıda bırakılıp diğerlerinden hesaplandığında bu hata '+metres(predictiveRms)+' oldu. Tek tek yapıların belirsizliği ayrıca belirtilir.</p>';
  body+='<details><summary>Dayanaklar ve sapmaları</summary><p class="citation">'+attr(reg.frame)+'</p><ul>'+reg.anchors.map((a,i)=>'<li>'+attr(a.name)+' · '+metres(residuals[i])+(skipped[i]===null?'':' · dışarıda '+metres(skipped[i]))+'</li>').join('')+'</ul>';
  if(Object.keys(reg.points).length===0)body+='<p class="citation">Bu plan mevcut konumları denetlemek için kullanıldı.</p>';
  body+='</details>'
 }
 body+=sources([...ids.split(' '),...active.map(r=>r.source)])+'</details>';
 if(diff&&(diff.changes.length||diff.before.length)){
  const list=diff.changes.map(({place,was})=>'<button class="step" data-place="'+place.id+'"><span class="num">'+(was?'↻':'+')+'</span><span>'+(was?'<small>'+attr(was.name)+' →</small><br>':'')+attr(place.name)+'</span>›</button>');
  body+='<details><summary>Önceki görünümden bu yana</summary><p class="citation">Yeni görünen yerler, adlar ve işlevler. Değişiklikler iki görünüm arasındaki süreyi kapsar.</p>'+list.join('');
  if(diff.before.length)body+='<p>Bu kesitte artık gösterilmeyenler</p><ul>'+diff.before.map(p=>'<li>'+attr(p.name)+'</li>').join('')+'</ul>';
  body+='<button class="return" data-atlas="'+city.id+'" data-year="'+diff.previous.year+'">‹ '+attr(diff.previous.label)+' · '+Math.floor(diff.previous.year)+'</button></details>'
 }
 const lines=[...map.walls,...map.streams,...map.roads,...(city.waterNotes||[])];
 if(lines.length)body+='<details><summary>Sur, su ve yol çizgileri</summary>'+lines.map(l=>'<p><b>'+attr(l.name||'Kıyı çizgisi')+'</b> · '+attr(l.accuracy||'yaklaşık')+'</p>'+(l.note?'<p class="citation">'+attr(l.note)+'</p>':'')+
  (l.sources?.length?'<details><summary>Dayanaklar</summary>'+sources(l.sources,false)+'</details>':'')).join('')+'</details>';
 return body
}
