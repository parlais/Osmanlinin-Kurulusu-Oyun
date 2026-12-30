// Tur sırası coğrafi veya tematik bir inceleme önerisidir.
// Satırlar kimlik, başlık, not, durak adayları ve isteğe bağlı [ilk, son)
// yıl sınırını taşır. Birbiri yerine geçen evreler yan yana yazılır.
// Hangi yapının o sırada görüldüğüne chart'ın ürettiği liste karar verir.
export function tours(map){
 if(map.city.regional||!Object.hasOwn(routes,map.city.id))return [];
 const visible=new Set(map.places.map(p=>p.id));
 const result=[];
 for(const [id,title,note,sequence,first=-Infinity,last=Infinity] of routes[map.city.id]){
  if(map.year<first||map.year>=last)continue;
  const stops=sequence.split(' ').filter(key=>visible.has(key));
  if(stops.length>1)result.push({id,title,note,stops});
 }
 // İlk seçenek harita açıldığında görülen odağa en yakın temayı sunsun.
 const focus=result.findIndex(t=>t.stops.includes(map.epoch?.focus));
 if(focus>0)result.unshift(...result.splice(focus,1));
 return result;
}

const routes={
 // S01–S04 · Rumeli. Uzak görüşler ve savaş alanı önerileri ayrı
 // duraklardır. Sıra, birliklerin izlediği bir yol anlamına gelmez.
 camurlu:[
  ['camurlu-vadi','Çamurlu ve eski Samakov','1413’teki karşılaşmaya adını veren köyün olası yerinden güneye, Samakov’a ve Şişmanovo Kalesi’ne bak.','camurlu samakov kale'],
  ['camurlu-demir','İskar’ın çarkları','Beli İskar ile Çerni İskar’ın birleştiği yerden Bistritsa ağzına ve demir ocağındaki iki çarka geç.','iki-kol bistritsa ocak']
 ],
 gumulcine:[
  ['gumulcine-burclar','Egnatia yolunu gözeten burçlar','Kalenin kuzeybatısındaki dörtgen çıkıntılarla güneydoğudaki yuvarlak köşe burcunu karşılaştır.','kale grigora temeller sokratus'],
  ['gumulcine-dogu','Doğu kapısından Bukluca’ya','Doğu duvarındaki taş merdiveni bul ve Bukluca’nın eski yatağının surlara ne kadar yaklaştığına bak.','kapi dere',1365,1383],
  ['gumulcine-dogu','Evrenos Bey’in imareti','Doğu kapısı dışında Eskicami’nin olası yerinden imaretin orta eyvanına, oradan Bukluca’ya geç.','kapi eskicami imaret dere',1383]
 ],
 cirmen:[
  ['cirmen-meric','Meriç’in kıvrımında','1371’deki savaşın yerini ararken Çirmen çevresiyle sol yaka tarifini ve yukarı çığırı karşılaştır.','cirmen dirsek sol-yaka ust']
 ],
 kostendil:[
  ['kostendil-hisar','Koluşa’dan Hisarlık’a','Koluşa’daki kubbeli kiliseden doğuya bakıp Hisarlık’ın en geniş kapısının açıldığı yamacı bul.','kolusa hisarlik dogu'],
  ['kostendil-ova','Velbujd ovasındaki sıcak sular','Konstantin’in ülkesinde tepenin eteğindeki ovadan sıcak su kaynaklarına ve Banştitsa vadisine in.','ova ilica dere']
 ],
 deliorman:[
  ['deliorman-agac','Ağaçdenizi ve iki kale','Şeyh Bedreddin anlatılarındaki Ağaçdenizi’ni batıda Çerven, güneydoğuda Şumnu kalesiyle birlikte incele.','cerven agacdenizi sumnu'],
  ['deliorman-tuna','Tuna’nın güneyindeki plato','Beli Lom yakınındaki Abritus kalıntılarının Rusçuk ve Silistre’ye uzaklığını karşılaştır.','ruscuk abritus silistre']
 ],
 izladi:[
  ['izladi-dag','İzlâdi adının izinde','Pirdop’taki Elenska Bazilikası’ndan bakıp Zlatitsa havzası ile güneydeki Medet geçidi önerilerini karşılaştır.','elenska izladi medet'],
  ['izladi-aday','Kış seferinin olası geçitleri','1443 kışındaki karşılaşma için Petriç, Poibrene ile Muhovo çevresi ve Kostenets düzlüğü önerilerini incele.','petric poibrene muhovo kostenets']
 ],
 vidin:[
  ['vidin-kale','Baba Vida’nın hendeği','Tuna’nın su verdiği hendeğin ardında iç suru ve kuzeydeki Sratsimir Kulesi’nin tuğla sıralarını bul.','babavida sratsimir'],
  ['vidin-emanet','Azize Petka’nın emanetleri','Petka’nın emanetlerine bağlanan kilise yerinden güneye, piskoposluk avlusundaki eski temellere geç.','petka panteleimon'],
  ['vidin-cevre','Kaya hücrelerinden Tuna’ya','Vidin’in batısında kireçtaşına oyulan Albotin hücreleriyle nehrin öte yakasındaki Kalafat yönünü karşılaştır.','albotin kalafat']
 ],
 silistre:[
  ['silistre-liman','Drıstır’ın kuzey limanı','Tuna’daki erzak iskelesinin gerisinde kıyı duvarını ve eski patriklik bazilikasının yerini bul.','iskele kuzey bazilika'],
  ['silistre-kara','Güney kapısının iki yanı','İç kaleden batı surunun Tuna’ya döndüğü yere bak ve güney kapısını koruyan burçların izlerini ara.','kale bati guney burc']
 ],
 yayca:[
  ['yayca-kral','Kralın taçkapısı','1463 yazında iç kalenin girişindeki arma ile kuzey hattının Papaz Kapısı’na uzanan bölümünü incele.','tackapi kale papaz'],
  ['yayca-kaya','Kayanın üstü ve altı','Ayı Kulesi’nin kalın duvarından Hrvoje’nin yer altı kilisesine ve Aziz Luka’nın çan kulesine geç.','ayi yeralti meryem'],
  ['yayca-pliva','Pliva’nın son basamağı','Pliva’nın Vrbas’a döküldüğü şelalenin hemen kuzeyinde Travnik yönüne açılan geçidi bul.','selale travnik']
 ],
 // S05–S08 · Anadolu. Kayıp yapının alanı ve sonraki kullanım,
 // aynı konumda art arda görünüyorsa ortak tur sırasını korur.
 beysehir:[
  ['beysehir-iki-yaka','Çayın iki yanındaki camiler','Göl çıkışında Hacı Armağanşah Camii’nden sur içine geçip Eşrefoğlu Camii’nin doğu duvarındaki kümbeti bul.','armagan esref kumbet'],
  ['beysehir-vakif','Eşrefoğlu vakfının gelirleri','Kuzey kapısının güneyinde çifte hamam ile cami vakfına gelir sağlayan çarşının yerini incele.','kapi hamam carsi',1302,1382],
  ['beysehir-vakif','Kuzey kapısından Taş Medrese’ye','Kuzey kapısından içeri bakıp çifte hamam ve çarşının güneyindeki açık avlulu medreseyi bul.','kapi hamam carsi medrese',1382,1551],
  ['beysehir-vakif','Altı kubbeli bedesten','Kuzey kapısından eski çarşı alanına in ve çifte hamamla Taş Medrese arasındaki bedestenin kubbelerini say.','kapi hamam bedesten medrese',1551]
 ],
 domanic:[
  ['domanic-yayla','İnegöl ovasından yaylağa','Yaz göçünü düşünürken Kocayayla Geçidi ile Durabey’in yüksek otlaklara göre konumuna bak.','kocayayla durabey yaylak'],
  ['domanic-hayme','Hayme Ana anlatıları','Domur’daki Mızık Çamı’na bağlanan beşik rivayetini Çarşamba’daki anma yeriyle birlikte oku.','mizik carsamba']
 ],
 inegol:[
  ['inegol-ova','Yaylak yolundaki iki hisar','Kulaca için önerilen höyük ile İnegöl tekfurunun hisarına bağlanan Cumatepe’yi ovada ayrı ayrı bul.','kulaca hisar',1280,1299],
  ['inegol-ova','Baskından sonra Kulaca','Kulaca’daki baskın alanıyla köyün yerini ayırt et ve batıdaki İnegöl’ün 1299’da el değiştiren merkezine bak.','baykoca baskin koy inegol-fetih',1299,1469],
  ['inegol-ova','Kulaca ve Hamzabey','Hamzabey’de Baykoca’ya atfedilen anma yerinden Kulaca baskınına bağlanan tepeye ve köye bak.','baykoca baskin koy',1469],
  ['inegol-kent','İshak Paşa’nın iki kubbesi','Cumatepe’den güneye doğru Yıldırım Camii’nin yerini ve İshak Paşa’nın art arda iki kubbeli camisini bul.','inegol-fetih yildirim ishak',1469,1487],
  ['inegol-kent','Cuma Camii çevresi','İnegöl’ün eski merkezinde Sinan Bey Hamamı için önerilen yer ile Cuma Camii arasındaki mesafeye bak.','inegol-fetih hamam yildirim',1487],
  ['inegol-kulliye','Medrese, cami ve türbe','Medrese avlusundan İshak Paşa Camii’ne geç ve caminin güneybatısındaki Tâcünnisâ Sultan Hatun Türbesi’ni bul.','medrese ishak turbe',1487]
 ],
 kizilkaya:[
  ['kizilkaya-savunma','Teke’de savunma izleri','Şahkulu hareketinin başladığı çevrede Gündoğdu, Avdancık ve Karapınar’ın konumlarını karşılaştır.','kizilkaya gundogdu avdancik karapinar'],
  ['kizilkaya-hanlar','Antalya’dan Eğirdir yönüne','Kırkgöz’den kuzeye doğru Susuz ve İncir hanlarındaki tonozlu kışlıkların yerini bul.','kirkgoz susuz incir']
 ],
 otlukbeli:[
  ['otlukbeli-gol','Üçağızlı ve göl çevresi','1473’teki ordugâh için önerilen alanla gölün kuzeyindeki anma yerini traverten setine göre karşılaştır.','ordugah anma traverten'],
  ['otlukbeli-ova','Karakulak ve envanter işareti','Küçükotlukbeli’nin güneyinde kalan ikinci yer önerisinin Karakulak’a uzaklığını incele.','alan karakulak']
 ],
 caldiran:[
  ['caldiran-siper','Ovada top ve araba siperi','Çaldıran’da Osmanlı merkezini anlatan iki sahnede zincirle bağlanan toplarla araba siperini karşılaştır.','top siper'],
  ['caldiran-ova','Siyahçeşme’nin batısı','Seyyid Sadreddin’e atfedilen mezarın bugünkü Gol Aşağı ile Sedel arasında nerede kaldığına bak.','siyahcesme gol sadreddin sedel']
 ],
 turnadag:[
  ['turnadag-ordekli','Ördekli için iki ayrı tarif','1515’teki karşılaşmayı Göksun’un güneyinde arayan tarifle Elbistan yönünü gösteren tarifi karşılaştır.','andirin ordekli goksun elbistan'],
  ['turnadag-hazine','Alâüddevle Bey’in son günleri','Dağa çıkarılan hazine anlatısını ve Gökçebel’deki mezar rivayetini iki ayrı yer önerisi olarak incele.','hazine gokcebel']
 ],
 adana:[
  ['adana-kopru','Taşköprü’nün batı ucu','Seyhan üzerindeki kemerlerden kentin kapısına geç ve kuzeyde köprüyü gözeten iç kalenin yerini bul.','kopru kapi kale'],
  ['adana-pazar','Köprüden çarşıya','1488’de el değiştiren şehirde Akça Ahmed Mescidi ile Saint Jacques Kilisesi’nin yerlerini karşılaştır.','akca kilise',1488,1501],
  ['adana-pazar','Eskicami ve üç katlı konak','Halil Bey’in camiye çevirdiği kiliseden iki küçük mescide, ardından üç katlı konağa geç.','eski akca kucuk konak',1501,1541],
  ['adana-pazar','Eskicami ve Çarşı Hamamı','Akça Ahmed Mescidi’nden çarşı hamamına ve Halil Bey’in kiliseden çevirdiği Eskicami’ye geç.','akca hamam eski',1541,1558],
  ['adana-pazar','Yağ pazarı ve genişleyen cami','Çarşı Hamamı’nın batısında yağ pazarından adını alan caminin geniş orta nefini incele.','akca hamam yag',1558],
  ['adana-kulliye','Ramazanoğullarının külliyesi','Konaktan Ulu Cami’nin iki taçkapısına geç ve doğuda eski küçük mescide bitişen medreseyi bul.','konak ulu kucuk medrese',1541]
 ],
 // S09–S12 · Kıyı yerleşimleri. Limanların yaklaşık yerleriyle
 // günümüzde izlenebilen kapılar aynı kesinlikte ele alınmaz.
 sinop:[
  ['sinop-tersane','Göke’nin kızağı','İç kalenin kuzeybatı burcundan depo avlusuna in ve Göke kızağını güneydeki tersane kemerlerine göre incele.','burc depo kizak kemer'],
  ['sinop-avlu','Karşılıklı iki giriş','Pervane Medresesi’nden Alâeddin Camii’nin kuzey girişine bak ve geniş avlunun köşesindeki türbeyi bul.','pervane alaeddin'],
  ['sinop-liman','Saray Mescidi ve iç liman','Saray Mescidi’nden limana doğru bakıp yükleme yerinin doğu suruna uzaklığını incele.','saray iskele dogu']
 ],
 ayasuluk:[
  ['ayasuluk-iskele','Çanakgöl’den kale yamacına','Batı iskelesi için önerilen yer ile Artemision kalıntılarını ve hamamın bulunduğu yamacı karşılaştır.','iskele artemision hamam'],
  ['ayasuluk-tepe','Ayasuluk Tepesi’ndeki iki kapı','İç kalenin batı kapısını, İsa Bey Camii’nin doğusundaki bazilikaya açılan Takip Kapısı’ndan ayırt et.','kale bati isabey yuhanna takip']
 ],
 izmir:[
  ['izmir-kalafat','Kemeraltı’nın eski koyu','1503’te koyun girişindeki kaleden eski rıhtım yayına ve kalafat kızağı için seçilen kıyıya bak.','hisar rihtim kalafat'],
  ['izmir-kadife','Agora’dan Kadifekale’ye','Tiyatro kalıntılarının yukarısında batı burcunu bul ve mescidin yanındaki büyük sarnıcın taş ayaklarını say.','agora tiyatro kale sarnic mescit']
 ],
 gordus:[
  ['gordus-kapilar','Akrokorint’e batıdan çıkış','1458’de ovadan kaleye çıkışı denetleyen üç kapı arasında Bizans çekirdeğini koruyan ikinci girişe bak.','birinci ikinci ucuncu'],
  ['gordus-su','Sırttaki kule ve su kaynağı','Güneybatı kulesinden doğuya bakıp eski tapınak tepesinin güneyinde Yukarı Peirene’nin basamaklarını bul.','frank kaynak zirve']
 ],
 modon:[
  ['modon-kara','Bembo burcundan büyük meydana','Kuşatma öncesinde kara cephesini koruyan çokgen burçtan meydana in ve doğu kapısı yanındaki granit sütunu bul.','bembo kara meydan dogu'],
  ['modon-deniz','Denize bakan iki geçit','Aziz Yuhanna yakınındaki liman kapısını güneyde açık kayalığa bakan San Marco Kapısı’yla karşılaştır.','liman yuhanna deniz kayalik']
 ],
 koron:[
  ['koron-liman','Borgo’dan kuzey kapısına','Zeytinyağı yüklenen liman mahallesinin üstünde kireç taşı kapıyı ve batıdaki küçük iç kaleyi bul.','borgo kuzey ic'],
  ['koron-livadia','Katedralden Livadia’ya','Teslimden önce Latin katedrali olan bazilikanın doğusundaki geçitten sur dışı tarlalara bak.','meryem dogu livadia']
 ],
 kili:[
  ['kili-kale','Tuna suyuyla dolan hendekler','Yeni Kili’nin kuzey ve doğu hendeklerinden kalan iki su izini küçük iç kalenin önerilen yeriyle karşılaştır.','kuzey dogu ic'],
  ['kili-iskele','İskele, kapı ve sığınak','Boğdan tahılının yüklendiği kıyıda bir su kapısının olası yerini bul ve halkın sığındığı avluya bak.','iskele su avlu']
 ],
 akkirman:[
  ['akkirman-giris','Büyük Kapı’dan Orta Kapı’ya','Tyras kalıntıları önündeki Kili Kapısı’ndan sivil avluya gir ve karşı uçtaki eski Orta Kapı’yı bul.','tyras buyuk sapel sivil orta'],
  ['akkirman-hisar','Dinyester kıyısı ve garnizon','Su Kapısı yakınından garnizonun batı kulesine bakıp dört yuvarlak köşe kulesiyle iç kaleyi ayırt et.','su bati garnizon ic']
 ],
 // S13–S15 · Suriye ve kuzey Sina.
 halep:[
  ['halep-kale','Yedi kemerli kale köprüsü','1516’da Yelboğa Hamamı’nın kuzeyinde hendek üzerinden taht salonuna yükselen eğimli köprüyü incele.','hamam kale',1516,1546],
  ['halep-kale','Hendek ve Hüsreviye','Kalenin karşısında Hüsreviye’nin beş gözlü revakını bul ve doğusundaki Yelboğa Hamamı’nın kubbelerine bak.','kale husrev hamam',1546],
  ['halep-carsi','Antakya Kapısı’ndan Sabun Hanı’na','Batıdaki ikiz kulelerden Medine çarşılarına geçip Ulucami’nin kare minaresiyle Sabun Hanı’nın kapısını bul.','antakya carsi ulu sabun'],
  ['halep-kuzey','Kuzey surunun iki geçidi','Kuzeyde Nasr Kapısı ile kalenin kuzeydoğusuna açılan Demir Kapı’nın yerlerini karşılaştır.','nasr hadid',1516,1553],
  ['halep-kuzey','Kanûnî’nin kış menzili','1553 kışını temsil eden ordugâhı Nasr Kapısı ile Demir Kapı’ya göre incele.','kis nasr hadid',1553]
 ],
 sam:[
  ['sam-duz','Düz Cadde’nin iki ucu','Batıda Câbiye’den Nûreddin Hamamı’na, oradan doğu kapısına bakıp Bâbütûmâ’nın nehre yakınlığını incele.','cabiye hamam sark tuma'],
  ['sam-kale','Kale ve Emeviyye','1516’da Şam’ın kuzeybatı köşesini tutan kaleden Selâhaddin’in türbesine geç ve Emeviyye’nin üç minaresini bul.','kale turbe emevi',1516,1518],
  ['sam-kale','Emeviyye’den Sâlihiye’ye','Selâhaddin’in türbesini ve kale köşesini bulduktan sonra surların ötesindeki Selimiye’ye bak.','emevi turbe kale selim',1518,1559],
  ['sam-kale','Caminin kuzeybatısı','Emeviyye avlusundan Selâhaddin’in çokgen kasnaklı türbesine ve batıdaki kale duvarlarına bak.','emevi turbe kale',1559],
  ['sam-tekke','Sur dışındaki iki külliye','Sâlihiye’deki Selimiye ile Beredâ kıyısında hacılara konaklama sağlayan Süleymaniye’yi karşılaştır.','selim tekke',1559]
 ],
 dabik:[
  ['dabik-ordular','Dâbık çayırında iki ordu','1516’daki karşılaşmayı anlatan sahra toplarıyla Memlük otağının temsili yerlerini çayırlığa göre incele.','top cayir memluk'],
  ['dabik-su','Höyük ve Kuveyk kıyısı','Dâbık’ın kuzeyindeki höyükten yerleşime ve doğudaki Kuveyk yatağına bak.','hoyuk dabik su']
 ],
 aris:[
  ['aris-menzil','Mısır yolunda su arayışı','1517 kışındaki su sıkıntısını anlatan kuyudan vadinin batısındaki yerleşime ve mescidin önerilen yerine geç.','kuyu sehir mescit',1517,1560],
  ['aris-menzil','Arîş’in köşe kuleleri','Sınır kalesinin sekizgen kulelerini incele ve kuzeyinde eski menzilin mescidiyle kuyu için önerilen alanı bul.','kale mescit sehir kuyu',1560],
  ['aris-kiyi','Kuru vadinin Akdeniz’e açıldığı yer','Mevsimlik akışın izlediği geniş yataktan vadi ağzına ve batıya uzanan Kuzey Sina kıyısına bak.','vadi agiz kiyi']
 ],
 egriboz:[
  ['egriboz-kent','Dominiken meydanı ve çarşı','Bailo diye anılan yapının yanından Dominiken kilisesinin bulunduğu meydana ve Yahudi mahallesine geç.','bailo meryem meryem-fatih giudecca kara'],
  ['egriboz-gecit','Evripos geçidi','Evripos’un daraldığı yerdeki geçit ile deniz kapısı yakınındaki iskelenin yerlerini karşılaştır.','bogaz bogaz-sonra iskele'],
  ['egriboz-kusatma','Gemilerden kurulan köprüler','Karababa’daki topların karşısında, boğazın iki yönünde önerilen gemi köprüsü konumlarını bul.','karababa yuzer kuzey karargah']
 ],
 kefe:[
  ['kefe-hisar','Karantina Tepesi ve iç kale','İç kalenin kapısı yakınındaki kuleleri ve konsolosluk çevresinin yönetim değişikliğini incele.','krisco clemens gecit yonetim frenk thomas'],
  ['kefe-liman','Liman çevresi','Ceneviz devrinden Osmanlı idaresine geçerken liman ile kıyıdaki kulelerin konumunu karşılaştır.','konstantin dok liman liman-osmanli scaffa'],
  ['kefe-kilise','Ermeni kiliseleri','Surp Sarkis Kilisesi’nden Mikayel ve Gabriel Kilisesi’ne uzanan mesafeyi incele.','sarkis melekler']
 ],
 otranto:[
  ['otranto-kilise','Katedral ve San Pietro','San Pietro ile katedrali karşılaştır ve kuşatma sonrasında katedralin kullanımındaki değişimi izle.','katedral cami katedral-onarim pietro minerva minerva-sonra'],
  ['otranto-savunma','Kapılar ve Idro vadisi','Eski kapıdan limanın üzerindeki kaleye geç ve deniz tarafındaki surların konumunu incele.','vadi kara kale gedik liman']
 ],
 preveze:[
  ['preveze-gecit','Körfezin dar ağzı','Buca Kalesi’nin karşısındaki Aktium kıyısını ve burada tartışılan top mevzisi önerisini incele.','iskele buca burun batarya apollon'],
  ['preveze-deniz','İç sulardan açık denize','Kadırga, fusta ve kalyonun boyutlarını deniz muharebesi için önerilen temsili dizilişte karşılaştır.','bekleme bastarda fusta kalyon']
 ],
 yenisehir:[
  ['yenisehir-uc','Karargâh ve saray çevresi','Ova kenarında önerilen karargâhla yerel geleneğin saraya bağladığı kesimi incele.','karargah saray',1299,1326],
  ['yenisehir-ova','Ova ile eski merkez','Çarpışma alanı için önerilen ova kesimini eski merkezdeki yapılarla karşılaştır.','ova saray ulu postinpus',1481,1482],
  ['yenisehir-ova','Beylikten kalan izler','Bey Sarayı için önerilen yerden Ulu Cami ve zâviye çevresine geç.','saray ulu postinpus',1482],
  ['yenisehir-carsi','Çarşıdaki camiler','Çınarlı ve Bâlî Bey camilerinden Kumluk Camii için önerilen erken konuma geç.','cinarli bali kumluk']
 ],
 kutahya:[
  ['kutahya-hisar','Hisar ve Germiyan Sarayı','Yukarı Hisar’ın girişinden saray için önerilen yere bak ve değişen savunma hattını izle.','kale kuzey saray asagi'],
  ['kutahya-medrese','Balıklı’dan Gök Şadırvan’a','Medresenin iki yanındaki ibadet yapıları ile sonradan eklenen imaretin şehir içindeki yerlerini bul.','balikli vacidiye kursunlu ulu yakub'],
  ['kutahya-han','Kapan Hanı çevresi','İshak Fakih Mescidi ile han çevresindeki Karagöz Ahmed Paşa Külliyesi’nin yapım aşamalarını incele.','ishak kapan karagoz-insa karagoz']
 ],
 manisa:[
  ['manisa-kale','Kale yamacında Saruhanoğulları','Kalenin aşağısındaki mescitten Ulucami ve Mevlevîhâne’ye uzanan eğime bak.','kale fetih ulu mevlevihane'],
  ['manisa-saray','Saray ve vakıflar','Saruhan Bey Türbesi ile Gülgün Hatun Külliyesi’nin yerini sonraki kesitlerde saray çevresiyle karşılaştır.','saruhan gulgun saray cesnigir ivaz'],
  ['manisa-sultan','Hatuniye ve Hafsa Sultan','Kurşunlu Han’dan Hafsa Sultan’ın yaptırdığı camiye geç ve külliyeye eklenen yapıları izle.','hatuniye han sultan hamam sifa']
 ],
 sivas:[
  ['sivas-meydan','Meydanın iki yanı','Şifâiye’nin karşısında Çifte Minareli Medrese’yi bul ve yakındaki Burûciye’nin konumunu incele.','sifaiye sifaiye-onarim cifte cifte-hasar cifte-onarim buruciye'],
  ['sivas-kale','Topraktepe ile Palas Kapısı','Yukarı Kale’den Ulucami’ye doğru in ve çevredeki yapıların kuşatmadan sonraki durumlarını karşılaştır.','kale kale-hasar kale-onarim gok ulu ulu-hasar ulu-onarim palas']
 ],
 nigbolu:[
  ['nigbolu-tuna','Tuna’nın iki yakası','Osam’ın ağzından Niğbolu Kalesi’ne ve karşı kıyıda yer alan daha küçük Turnu Kalesi’ne bak.','osam turnu kale kilise iskele'],
  ['nigbolu-sirt','Kuşatma ve güney sırtları','Kıyıdaki kamp ile güneydeki ordugâh arasındaki kazıklı hattın olası yerini incele.','karsi kiyi kazik ordugah']
 ],
 kosova:[
  ['kosova-ova','Priştine ve ova','Graçaniça ile Priştine’nin konumunu savaş alanı için önerilen Mazgit ve Gazi Mestan çevresiyle karşılaştır.','gracanica pristine gazi mazgit meshed'],
  ['kosova-lab','Lab ve Sitniça','İki ırmağın kavşağından Lab’ın aşağı kesimlerindeki sulak araziye doğru ilerle.','kavusma batak lab arabalar']
 ],
 varna:[
  ['varna-korfez','Körfezin iki limanı','Varna Kalesi önündeki limanla karşı kıyıda Galata Burnu’nun eteğindeki rıhtımı karşılaştır.','kale liman galata galata-liman'],
  ['varna-hoyuk','Plato ve höyükler','Franga platosunun eteklerinden iki eski höyüğün arasındaki düzlüğe bak.','franga hoyuk trak ova'],
  ['varna-kamp','Sazlıktan ordugâha','Göl kıyısındaki sazlıktan araba taburu ve şehir önündeki ordugâh için önerilen yerlere geç.','sazlik tabur konak']
 ],
 mohac:[
  ['mohac-majs','Majs ve Sátorhely','Majs yakınındaki buluntularla Sátorhely’deki toplu mezarların savaş yeri tartışmasındaki yerini incele.','kilise majs borza foldvar mezar'],
  ['mohac-tuna','Tuna düzlüğü','Csele deresi ile sazlıkların ordugâh için önerilen kesime ve Hünkâr Tepesi’ne uzaklığını incele.','csele kent kamp sazlik tepe']
 ],
 sogut:[
  ['sogut-vadi','Kuyunun çevresi','Kuyulu Mescit ile Söğüt Çayı yakınındaki kışlağın temsili konumunu karşılaştır.','kuyu oba',1280,1300],
  ['sogut-vadi','Kışlak ve pazar','Söğüt vadisinde kışlakla pazarın temsili yerlerini ve Ertuğrul Gazi’nin açık mezarını incele.','oba kuyu pazar mezar',1300,1421],
  ['sogut-carsi','Çarşı ve türbe','Çelebi Mehmed döneminde çarşı çevresindeki yapılarla Ertuğrul Gazi Türbesi’nin yerini incele.','turbe kuyu pazar cami',1421]
 ],
 karacahisar:[
  ['karaca-kale','Doğu Kapısı ve iç sur','Doğu girişinin ardında ocaklı evlerin bulunduğu dar sokağı ve iç surun geçidini bul.','kapi sokak ic evler sarnic',1280,1300],
  ['karaca-evler','Taş evler ve sarnıç','Ocaklı mekânların açıldığı dar sokağa ve kalenin güneybatısındaki su deposuna yakından bak.','sokak kapi ic evler sarnic',1300]
 ],
 bilecik:[
  ['bilecik-kale','Hamsu ve Belekoma','İki dere arasındaki kayalığı, kale eteğindeki yerleşmeyi ve Hamsu geçidini birlikte incele.','menzil hisar kale'],
  ['bilecik-vadi','Orhan Gazi’nin vadisi','Zâviye ve caminin karşısındaki yamaçta imaretin yerini bul.','pazar edebali orhan imaret']
 ],
 bafeus:[
  ['yalakova','Yalakdere ve Hersek','Çobankale ile Hersek kıyısı arasındaki ova, Bafeus için önerilen alanlardan biridir.','hisar gecit ova helen iskele']
 ],
 dimbos:[
  ['dimbos-bogaz','Yenişehir ve Dimbos','Yenişehir ovasıyla Kestel arasındaki köylerin dar geçide göre konumlarını karşılaştır.','yenisehir koyunhisar bogaz kestel']
 ],
 sakarya:[
  ['sakarya-kollar','Sakarya’nın kolları','Karasu’nun Sakarya’ya kavuştuğu yeri ve Çadırlı ile Leblebici için önerilen noktaları incele.','gol cadirli kavusma'],
  ['sakarya-bogazlar','Lefke ve Mekece','Göksu vadisinin ağzından Geyve’ye uzanan kesimde hisarlarla ova yerleşimlerini karşılaştır.','goksu lefke mekece akhisar pamukova geyve gecit',1304,1305],
  ['sakarya-bogazlar','Akhisar ve ova','Lefke ile Geyve arasında Paşalar Kalesi’nin Pamukova’ya nasıl baktığını incele.','goksu lefke mekece akhisar pamukova geyve',1305],
  ['sakarya-kuzey','Geyve Boğazı','Sakarya kıvrımı, Adliye ve Absu için önerilen Karapürçek çevresi kuzeye açılan vadiyi gösterir.','gecit bogaz adliye absu',1305]
 ],
 bursa:[
  ['bursa-hisar','Hisar’ın dört kapısı','Pınarbaşı ile Zindan Kapı arasındaki surlara ve tekfurun merkezine yukarıdan bak.','pinar yer zindan-ilk saray-once manastir hisar',1325,1326],
  ['bursa-hisar','Hisar ve Gümüşlü Kümbet','Hisar’ın kapıları, Bey Sarayı ve Osman Gazi’nin kabrini çevreleyen savunma hattını gösterir.','pinar yer zindan-ilk zindan bey gumus hisar',1326],
  ['bursa-hanlar','Orhan Gazi çarşısı','Hisar’ın doğusundaki cami ile Emir Hanı arasındaki kısa mesafeye dikkat et.','orhan emir',1340,1366],
  ['bursa-hanlar','Çekirge ve çarşı','Çekirge’deki Hüdavendigâr Külliyesi’nin Emir Hanı çevresindeki çarşıya uzaklığını incele.','hudavendigar emir orhan',1366,1400],
  ['bursa-hanlar','Han ve bedesten','Emir Hanı ile Yıldırım Bedesteni’nin Ulu Cami çevresindeki konumlarını karşılaştır.','orhan emir bedesten ulu',1400,1491],
  ['bursa-hanlar','Bursa’nın ipek hanları','Koza Hanı ile Emir Hanı’nın avlularını ve bedestenin kapalı çarşısını incele.','orhan koza emir bedesten ulu',1491],
  ['bursa-kulliyeler','Ovanın iki yamacı','Çekirge’deki Hüdavendigâr Külliyesi ile doğudaki Yıldırım Camii kentin iki ucunu işaretler.','hudavendigar yildirim',1400,1421],
  ['bursa-kulliyeler','Yeşil ve Çekirge','Çekirge’den doğuya doğru uzanan külliyeler arasında Yeşil Cami ile türbenin karşılıklı konumuna bak.','hudavendigar muradiye turbe yesil yildirim',1421]
 ],
 pelekanon:[
  ['pelekanon-kiyi','Darıca ve Eskihisar','İki kalenin arasındaki düzlük ve yamaçlar, Pelekanon için önerilen kıyı kesimini gösterir.','darica ova yamac eskihisar']
 ],
 iznik:[
  ['iznik-kapilar','İznik’in dört kapısı','İstanbul ile Yenişehir kapılarının ekseni, gölü Lefke yönüne bağlayan caddeyi keser.','istanbul lefke yenisehir gol'],
  ['iznik-merkez','Tiyatro ve Ayasofya','Roma Tiyatrosu ile iki ana caddenin kavşağındaki Ayasofya Kilisesi’ni karşılaştır.','tiyatro kilise',1302,1331],
  ['iznik-merkez','Ayasofya ve ilk medrese','Tiyatronun kuzeydoğusunda, camiye çevrilen Ayasofya ile ilk medrese için önerilen yeri incele.','tiyatro ayasofya medrese ozbek',1331,1359],
  ['iznik-merkez','İki medresenin çevresi','Ayasofya yakınındaki ilk medresenin tahmini yeri ile Süleyman Paşa Medresesi’ni karşılaştır.','tiyatro ayasofya medrese ozbek suleyman firin',1359,1388],
  ['iznik-merkez','Çini ustalarının mahallesi','Fırınların Süleyman Paşa Medresesi’ne ve Ayasofya’ya yakınlığına bak.','tiyatro firin suleyman ayasofya medrese',1388],
  ['iznik-dogu','Lefke yolundaki vakıflar','Doğu caddesinde Hacı Özbek Camii ile Nilüfer Hatun İmareti’nin cephelerini incele.','ozbek nilufer yesil',1388]
 ],
 izmit:[
  ['izmit-kale','Nikomedeia ve körfez','İçkale ile kıyı iskelesi arasındaki pazar yerinin yamaçtaki konumuna bak.','kapi hisar pazar kiyi',1329,1337],
  ['izmit-kale','İçkale ve yamaç','Körfeze bakan kalede batı savunması ile Orhan Gazi Camii’ni karşılaştır.','kapi hisar orhan hamam',1337],
  ['izmit-iskele','Pazardan iskeleye','Kalenin altındaki pazarla yük boşaltılan iskele arasındaki yolu incele.','pazar kiyi',1337,1523],
  ['izmit-iskele','İskele Mahallesi','Çarşu ile İskele Mahallesi’nin kıyıdaki tersaneye uzaklığını karşılaştır.','carsi iskele kiyi tersane',1523]
 ],
 cimpe:[
  ['karesi-kiyi','Karesi kıyıları','Biga’nın iç kesimleriyle Pegae ve Parion kıyılarını karşılaştır.','biga pegae kemer cardak lapseki gelibolu',1348,1352],
  ['karesi-kiyi','Karesi ve Boğaz ağzı','Karabiga ve Kemer kıyılarından Boğaz ağzındaki Çardak ile Lapseki’ye bak.','biga pegae kemer cardak lapseki',1352],
  ['bolayir','Gelibolu ve Bolayır','Yarımadanın daraldığı Bolayır ile Gelibolu limanının Kozludere için önerilen yere uzaklığını karşılaştır.','gelibolu kozludere bolayir',1352,1353],
  ['cimpe-yer','Çimpe nerede?','Sestos, Bolayır’ın kuzeyi ve Cinbasar Tepe aynı kalenin yeri için ileri sürülen üç ayrı görüştür.','sestos tabya kazan cinbasar',1353],
  ['trakya-uc','Bolayır’ın iki yanı','Kozludere’nin kuzeydeki yer önerisi ile Gelibolu limanını Bolayır’a göre incele.','gelibolu kozludere bolayir',1353,1357],
  ['trakya-uc','Trakya uçları','Kozludere için önerilen iki noktayı ve Kavak ovasının Malkara yönündeki geçişini incele.','cevizli gelibolu-sonra kozludere bolayir kavak odkukluk malkara',1357]
 ],
 gelibolu:[
  ['gelibolu-hisar','Depremin ardından','Hisar tepesindeki duvar izleriyle deprem gediğinin limana göre konumunu karşılaştır.','gedik kalinti ic-once iskele',1354,1356],
  ['gelibolu-hisar','Hisarın onarımı','Gelibolu İç Kalesi’nin eski iskeleyi nasıl gözettiğine bak.','kalinti ic iskele buyuk',1356,1390],
  ['gelibolu-liman','Saruca Paşa’nın limanı','Liman ağzındaki iki kule, tersanenin çekekleri ve iç kale aynı koyu çevreler.','kalinti ic cekek zincir buyuk',1390,1407],
  ['gelibolu-liman','Çekekler ve namazgâh','Tersanenin çekekleri ile Boğaz’a bakan Azebler Namazgâhı arasındaki kıyıyı incele.','kalinti ic zincir cekek buyuk azeb',1407]
 ],
 edirne:[
  ['edirne-kale','Tunca’dan saray tepesine','Eski geçitle kale dışındaki pazar arasında yükselen Büyük Kule’ye ve ilk sarayın yerine bak.','gecit kale kule pazar saray-insa saray',1365,1399],
  ['edirne-kale','Kaleiçi ve pazar','Kaleiçi’nin kuzeydoğu köşesindeki Büyük Kule ile saray arasındaki pazarı bul.','kale kule pazar ulu-insa ulu bedesten saray',1399,1436],
  ['edirne-tunca','Tunca’nın batı yakası','Yıldırım Bayezid Camii ile Tunca geçidinin eski merkeze göre konumunu incele.','yildirim gecit mihal mihal-kopru',1399,1436],
  ['edirne-tunca','Gazi Mihal Köprüsü','Batı yakasındaki iki camiyle karşı kıyıdaki Şah Melek Mescidi’ni bağlayan geçide bak.','yildirim mihal mihal-kopru sahmelek hadis',1436],
  ['edirne-kale','Kaleiçi ve vakıf çarşısı','Büyük Kule’nin doğusunda bedesten ile Ulucami’nin yan yana gelişine dikkat et.','kale kule pazar bedesten ulu',1436,1437],
  ['edirne-kale','Yeni Cami yapılırken','Büyük Kule ile Ulucami arasında yükselen Yeni Cami’nin inşaatını incele.','kale hamam kule pazar yeni-insa bedesten ulu',1437,1447],
  ['edirne-kale','Üç Şerefeli ve Eski Cami','Bedestenin iki yanındaki Üç Şerefeli ile Eski Cami’nin kubbelerini karşılaştır.','kale hamam kule yeni bedesten ulu',1447],
  ['edirne-saray','Muradiye tepesi','Eski Saray’ın kuzeyinde Muradiye ile Beylerbeyi’nin Tunca ovasına göre yerlerini karşılaştır.','saray muradiye beylerbeyi',1436,1450],
  ['edirne-saray','Edirne’nin iki sarayı','Kale dışındaki Eski Saray ile Saraçhane Köprüsü’nün ötesindeki yeni saray alanını karşılaştır.','saray muradiye beylerbeyi sarachane yeni-saray cihannuma',1450]
 ],
 filibe:[
  ['filibe-tepeler','Filibe’nin üç tepesi','Taksim ve Cambaz tepeleriyle Nebet Tepe arasındaki savunma düzenini Hisar Kapı çevresinde incele.','taksim cambaz hisar nebet garnizon eski-kale'],
  ['filibe-meric','Meriç ve Muradiye çarşısı','Meriç’in güney kıyısındaki köprü başıyla Cuma Camii çevresindeki çarşıya bak.','kopru imaret carsi cuma',1450]
 ],
 sofya:[
  ['sofya-kapilar','Sredets’in kapıları','İki ana yolun kavşağı, surun kuzey ve güney geçitlerini doğu ve batı kapılarına bağlar.','bati kuzey ucgen kose dogu guney merkez',1382,1382.5],
  ['sofya-tas','Rotonda ve bazilika','Aziz Georgi’nin dairesel yapısıyla Ayasofya Bazilikası’nın uzun gövdesini karşılaştır.','rotunda bazilika',1382,1382.5],
  ['sofya-eksen','Serdika’nın eski yolları','Eski doğu ve batı kapılarının izleri arasında ana yolların kesiştiği yeri bul.','bati-iz merkez rotunda eski-dogu bazilika',1382.5,1494],
  ['sofya-eksen','Serdika’nın eski yolları','Eski doğu ve batı kapılarının izleri arasında Semerciler Kilisesi’nin konumuna bak.','bati-iz merkez petka eski-dogu',1494],
  ['sofya-kubbeler','Sofya’nın ibadet yapıları','Aziz Georgi Rotondası, Büyük Cami ve Ayasofya Bazilikası’nın farklı örtülerini karşılaştır.','rotunda buyuk bazilika',1494]
 ],
 konya:[
  ['konya-tepe','Alâeddin Tepesi','Zindankale ile köşk arasında yükselen tepede cami ve medreselerin yerlerini karşılaştır.','zindan ince alaeddin kosk karatay sircali'],
  ['konya-kuzey','Kuzey ve batı kapıları','Sille ve Meram yönündeki kapıların surun kuzeydeki dönüşüne göre konumlarına bak.','ertas halka ayas sille meram cesme yeni'],
  ['konya-dogu','Mevlânâ Türbesi ve surlar','Doğu surundaki Aksaray Kapısı ile sur dışındaki türbe alanı arasındaki mesafeye dikkat et.','larende at telli aksaray debbag mevlana-ilk mevlana',1387,1534],
  ['konya-dogu','Irakeyn yolunda Konya','Aksaray Kapısı’nın dışındaki menzil ile Mevlânâ Türbesi’nin yerini karşılaştır.','larende at telli debbag aksaray pazar mevlana',1534]
 ],
 amasya:[
  ['amasya-kopru','Harşena ve Yeşilırmak','Kalenin altındaki kaya mezarlarına ve vadiyi birleştiren iki köprüye bak.','har mezar alcak kunc',1398,1555],
  ['amasya-kopru','Amasya’da elçiler','Osmanlı ve Safevî heyetlerinin buluşmasını temsil eden işaretin iki köprüye uzaklığını karşılaştır.','har mezar konak alcak kunc',1555],
  ['amasya-vakif','Irmağın güney yakası','Gökmedrese ile darüşşifa arasındaki kıyıda eğitim ve ibadet yapılarını incele.','gok bayezid burmali bimar']
 ],
 ankara:[
  ['cubuk-ova','Çubuk Ovası','Ravlı ile Melikşah arasında Çubuk suyunun savaş alanı için önerilen yerlere yakınlığını incele.','ravli cay meliksah kizilca kutuoren'],
  ['ankara-kale','Akkale ve iç sur','Akkale’nin kayalık ucuyla dış kale girişi arasındaki kapıları incele.','akkale zindan alaaddin dis'],
  ['ankara-ahi','Ahî mahallesi','Eski tapınaktan kalenin güneyindeki Ahî mahallesine kadar uzanan yerleşime bak.','akkopru augustus ahi arslan']
 ],
 selanik:[
  ['selanik-yukari','Yukarı Kent ve akropol','Yedikule’nin eteğinde Anna Kapısı, Vlatadon ve hamamın sura uzaklığını karşılaştır.','akropol anna vlatadon hamam orfanos yeni-altin'],
  ['selanik-mese','Mese’nin kiliseleri','Ayasofya ile Acheiropoietos’un ana caddenin iki yanında nasıl yerleştiğine bak.','bakircilar acheiro ayasofya kemer rotunda kalamaria',1430,1430.5],
  ['selanik-mese','Mese’de Eskicuma','Camiye çevrilen bazilikanın Ayasofya ve Galerius Kemeri’ne göre konumunu incele.','bakircilar-sonra eskicuma ayasofya kemer rotunda kalamaria',1430.5],
  ['selanik-liman','Üst cadde ve liman','Aziz Dimitrios’un önünden batı suruna uzanan caddenin aşağısında Vardar Kapısı ile limanı bul.','dimitrios lytaia havariler altin mendirek kiyi']
 ],
 istanbul:[
  ['istanbul-bogaz','Boğaz ve Galata','Boğaz’ın daraldığı kesimdeki hisarla Galata’nın kulelerini karşılaştır.','anadolu galata kastellion',1395,1452],
  ['istanbul-bogaz','Boğaz ve Haliç','Boğaz’ın karşılıklı iki hisarından Galata’ya ve Haliç girişine bak.','anadolu rumeli galata kastellion',1452,1453],
  ['istanbul-bogaz','Boğaz ve Haliç','İki hisardan Haliç’e dönüp zincirin ve gemilerin indirildiği kıyının yerini bul.','anadolu rumeli nakil galata kastellion zincir',1453,1453.5],
  ['istanbul-bogaz','Boğaz ve Haliç','İki hisarın güneyinde Kız Kulesi’ni ve Haliç’in Galata kıyısındaki mahzeni bul.','anadolu rumeli kiz-kulesi mahzen galata-ilk eyup',1453.5,1509],
  ['istanbul-bogaz','Depremin ardından Galata','Haliç’e bakan yamaçta depremde hasar gören Galata Kulesi’nin kıyıdaki mahzene uzaklığını incele.','anadolu rumeli kiz-kulesi mahzen galata-hasar eyup',1509,1512],
  ['istanbul-bogaz','Galata ve Eyüp','Boğaz’dan Haliç’e dönerek onarılan Galata Kulesi ile Eyüp’ün kıyıya göre konumlarını incele.','anadolu rumeli kiz-kulesi mahzen galata-son eyup',1512,1515],
  ['istanbul-bogaz','Boğaz ve Haliç Tersanesi','Hisarlardan Haliç’e doğru uzanan kıyılarda tersanenin Galata ve Eyüp’e yakınlığını karşılaştır.','anadolu rumeli kiz-kulesi mahzen galata-son tersane eyup',1515],
  ['istanbul-sur','Kara surları ve kapılar','Altınkapı ile Tekfur Sarayı arasındaki surlarda Topkapı’nın yerini bul.','altin silivri topkapi-kara mesoteikhion edirnekapi tekfur',1395,1459],
  ['istanbul-sur','Yedikule’den Tekfur Sarayı’na','Yedikule’den kuzeye doğru sıralanan kapıların ardında Patrikhâne’nin yerini bul.','yedikule silivri topkapi-kara edirnekapi tekfur khora khora-gecis kariye-cami patrikhane',1459],
  ['istanbul-merkez','Hipodrom ve Büyük Kilise','Kadırga limanının yukarısındaki Hipodrom ile Ayasofya arasında sarnıcın yerini bul.','kadirga kucuk-kilise sfendon hipodrom sarnic aya irene',1395,1453.5],
  ['istanbul-merkez','Atmeydanı ve Ayasofya','Eski Hipodrom’un güney ucundan Atmeydanı’na ve camiye çevrilen Ayasofya’ya bak.','kadirga kucuk-kilise sfendon atmeydani sarnic aya-fatih cephane',1453.5,1479],
  ['istanbul-merkez','Kadırga ve Atmeydanı','Kadırga limanının yukarısında Hipodrom’un yarım daire biçimli güney ucunu ara.','kadirga kucuk-kilise kucuk-cami sfendon atmeydani ibrahim sarnic',1479,1547],
  ['istanbul-merkez','Kadırga’dan Yerebatan’a','Kadırga’dan Sfendon’a çıkıp Gilles’in anlattığı sütunların kuzeydoğusunda Yerebatan’ın yerini bul.','kadirga sfendon sarnic',1547,1550],
  ['istanbul-merkez','Kadırga’dan Yerebatan’a','Kadırga’dan Sfendon’un sütunsuz duvarına çık ve yarım dairenin kuzeydoğusundaki Yerebatan’ı bul.','kadirga sfendon sarnic',1550],
  ['istanbul-tepeler','Kemer ve manastırlar','Su kemerinin kuzeyinde birbirini izleyen dinî yapıların Haliç’e göre konumlarını incele.','sutun kemer zeyrek-kilise zeyrek-okul havari pammakaristos khora',1395,1459],
  ['istanbul-pazar','Eski Saray ve Zeyrek','Eski Saray’ın bulunduğu tepeden su kemerine ve Zeyrek’e bak.','sutun eski-saray kemer zeyrek-okul',1459,1461],
  ['istanbul-pazar','Bedesten ve saray tepesi','Bedestenin yukarısındaki Eski Saray ile Bozdoğan Kemeri’nin ötesindeki Zeyrek’i karşılaştır.','sutun bedesten eski-saray kemer zeyrek-okul',1461,1463],
  ['istanbul-pazar','Fatih Külliyesi kurulurken','Eski Saray ile bedestenin batısında Fatih Külliyesi’nin inşaat alanını bul.','sutun bedesten eski-saray kemer zeyrek-okul fatih-insa',1463,1470],
  ['istanbul-pazar','Bedestenden Fatih’e','Eski Saray ile Fatih Camii arasındaki su kemerinin kuzeyinde Zeyrek’i bul.','sutun bedesten eski-saray kemer zeyrek-cami fatih',1470,1505],
  ['istanbul-pazar','Bayezid ve Fatih tepeleri','Bedesten ile Eski Saray arasında yükselen Bayezid Camii’ni Fatih Camii’yle karşılaştır.','sutun bedesten beyazit eski-saray kemer zeyrek-cami fatih',1505],
  ['istanbul-saray','Ayasofya ve yeni saray','Ayasofya’nın ardında sarayın ilk avlusunu, Çinili Köşk’ü ve Bâbüsselâm’ı incele.','aya-fatih aya-son cephane-saray cinili saray',1479,1547],
  ['istanbul-saray','Atmeydanı ve iki saray','Atmeydanı’ndaki İbrâhim Paşa Sarayı ile Ayasofya’nın ardındaki padişah sarayını karşılaştır.','kucuk-cami atmeydani ibrahim aya-son cephane-saray cinili saray',1547],
  ['istanbul-sinan','Sinan’ın erken eserleri','Beşiktaş’taki türbe ve Üsküdar’daki camiden sonra Şehzade Camii’nin inşaatına bak.','barbaros mihrimah sehzade-insa',1547,1550],
  ['istanbul-sinan','Sinan’ın iki külliyesi','Boğaz kıyısındaki eserlerin ardından Şehzade Camii ile Süleymaniye’nin inşaatını karşılaştır.','barbaros mihrimah sehzade suleyman-insa',1550,1557],
  ['istanbul-sinan','Sinan’ın İstanbul’u','Sinan’ın iki yakada kurduğu türbe, cami ve hamamların kubbelerini karşılaştır.','barbaros mihrimah haseki sehzade suleyman',1557]
 ],
 trabzon:[
  ['trabzon-vadi','Zağnos ve Yukarıhisar','Şehrin batısındaki Ayasofya’dan vadinin öte yanında yükselen katedrale ve saraya bak.','ayasofya gecit panagia saray',1461,1461.5],
  ['trabzon-vadi','Ortahisar ve Yukarıhisar','Zağnos vadisinin doğusunda eski katedralden çevrilen cami ile sarayın yerini karşılaştır.','ayasofya gecit zagnos fatih saray',1461.5],
  ['trabzon-liman','Boztepe’den limana','Kızlar Manastırı ve Aziz Eugenios Kilisesi’nin aşağısında Frenkhisarı ile doğu limanını bul.','kizlar eugenios hisar iskele']
 ],
 rodos:[
  ['rodos-yukari','Büyük Hastane yapılırken','Büyük Üstat Sarayı’ndan limana inen caddenin ucunda hastane inşaatını ve katedrali bul.','saray hastane-insa katedral',1482,1522],
  ['rodos-yukari','Şövalyelerin mahallesi','Amboise Kapısı’nın ardında saraydan limana inen caddenin ucunda hastane ile katedrali bul.','amboise saray hastane katedral',1522,1522.5],
  ['rodos-yukari','Rodos’un yukarı mahallesi','Eski Büyük Üstat Sarayı ile eski katedralin arasında hastanenin avlusunu incele.','amboise eski-saray hastane eski-katedral',1522.5],
  ['rodos-liman','Rodos’un liman kuleleri','Aziz Nikolaos Hisarı ile Değirmenler mendireği arasındaki liman kulelerini incele.','nikolaos naillac deniz melek degirmenler'],
  ['rodos-asagi','Borgo ve liman kapısı','Meydanın doğusunda yıkılan misafirhanenin yerini ve Azize Katerina Kapısı’nı bul.','yuhanna meydan borgo konuk-harabe katerina',1482,1522],
  ['rodos-asagi','Borgo ve misafirhane','Yeniden yapılan misafirhaneyle Azize Katerina Kapısı’nın yakınlığına dikkat et.','yuhanna meydan borgo konuk katerina',1522]
 ],
 kahire:[
  ['kahire-kale','Kalenin eteğinde','Kale meydanındaki Sultan Hasan Medresesi’nin avlusu ile Tolunoğlu Camii’nin avlusunu karşılaştır.','kale meydan hasan tulun'],
  ['kahire-carsi','Kahire’nin çarşı yolu','Kuzey kapıları ile Bâbüzüveyle arasındaki çarşıda Gûrî Hanı ve Ezher’in yerini bul.','nasr futuh kalavun ezher han zuveyle']
 ],
 belgrad:[
  ['belgrad-kale','Yukarı Şehir kapıları','Doğu geçidinde Zindan ve Despot kapılarının ardında iç kalenin yerini bul.','guney zindan despot ic'],
  ['belgrad-asagi','Tuna kıyısında metropolitlik','Doğu Kapısı’nın ardındaki Metropolitlik Sarayı ile Meryem Ana Kilisesi’ni incele.','jaksic asagi-dogu metropolit kilise',1456,1521.5],
  ['belgrad-asagi','Aşağı Şehir’de ilk cami','Doğu surundaki top kulesiyle eski kiliseden çevrilen Sultan Süleyman Camii’ni karşılaştır.','jaksic asagi-dogu kilise-cami',1521.5],
  ['belgrad-liman','Tuna limanı','Askerî iskele ile dış rıhtım arasında balık pazarının ve zanaatkârların yerini bul.','bati mahalle pazar rihtim liman-kule']
 ],
 viyana:[
  ['viyana-kapilar','Kale ve sur kapıları','Güney kapısı ile Tuna kıyısındaki Kızıl Kule arasında doğu surunun çizgisini izle.','burg widmer karintiya stuben kirmizi'],
  ['viyana-pazar','Katedral ve iki pazar','Aziz Stephan Katedrali’nin kuzeyindeki ana pazar ile güneyindeki yeni pazarın yerini karşılaştır.','rupert eski-pazar stefan yeni-pazar'],
  ['viyana-kilise','İskoç Manastırı çevresi','Schottentor yakınındaki manastırla kıyıya ve saraya doğru uzanan sokaklardaki kiliselere bak.','iskoc schotten maria minoriten']
 ],
 bagdat:[
  ['bagdat-kopru','Kerh ve Rusâfe','Kerh’ten Dicle’nin yüzer köprüsüne, karşı kıyıdaki iskeleye ve Rusâfe çarşısına bak.','zumurrud kerh kopru iskele mustansir mercan gazel'],
  ['bagdat-kapilar','Rusâfe’nin dört kapısı','Sultan Kapısı’ndan doğu suruna doğru kapılarla dış bahçelerin dağılımını izle.','saray ic-kale muazzam bahce vustani tilsim sarki'],
  ['bagdat-ziyaret','Bağdat’ın ziyaret yerleri','Dicle’nin iki yakasındaki Kâzımiye ve Âzamiye ile sur içindeki ziyaret yerlerini karşılaştır.','kazimiye-ilk azamiye-ilk suhreverdi geylani-ilk',1534,1534.5],
  ['bagdat-ziyaret','Bağdat’ta kışın imar işleri','Kâzımiye, Âzamiye ve Geylânî’de kış boyunca yapılan imar işlerinin yerlerine bak.','kazimiye azamiye suhreverdi geylani',1534.5]
 ],
 budin:[
  ['budin-kale','Tuna’ya bakan saray','Kale tepesinin güney ucunda sarayın büyük yuvarlak burcuyla dış avlusunu incele.','guney-burcu saray saray-sonra dis-avlu'],
  ['budin-pazar','Aziz György pazarı','İki kapının arasında kurulan pazarın kuzeyinde Meryem Ana Kilisesi ile manastırı bul.','fehervar aziz-gyorgy yuhanna meryem nikolaos',1541,1541.5],
  ['budin-pazar','Sultan Süleyman Camii','Pazarın kuzeyindeki eski kiliseden çevrilen cami ile yanındaki manastırın yerlerini karşılaştır.','fehervar aziz-gyorgy yuhanna suleyman cephanelik',1541.5],
  ['budin-cumartesi','Cumartesi Kapısı','Estergon burcunun doğusundaki pazar yerinin Büyük Sinagog’a uzaklığını incele.','estergon magdalena pazar cumartesi sinagog-hasar sinagog']
 ],
 estergon:[
  ['estergon-tepe','Başpiskoposun tepesi','Yukarı kale girişinin ardında başpiskoposluk sarayıyla Aziz Adalbert Katedrali’ne bak.','kapi saray katedral istefanos',1543,1543.5],
  ['estergon-tepe','Budin Kapısı Burcu','Budin Kapısı’nın kuzeyinde eski sarayla katedralden çevrilen caminin yerini incele.','burc kapi eski-saray cami istefanos',1543.5],
  ['estergon-su','Tuna kıyısında Su Şehri','Tuna Kapısı’nın güneyine yayılan aşağı mahalle ile sıcak su kaynağını incele.','su-kulesi asagi kaynak ada']
 ],
 malta:[
  ['malta-liman','Büyük Liman’ın ağzı','Sciberras sırtının ucundaki Saint Elmo ile karşı kıyıdaki Saint Angelo’nun konumlarını karşılaştır.','sciberras elmo elmo-sonra angelo'],
  ['malta-birgu','Birgu’da şövalyeler','Fransa Hanı ve hastanenin Birgu meydanına ve Kastilya mevzisine uzaklığını karşılaştır.','lawrenz meydan hastane han kastilya'],
  ['malta-senglea','Senglea ve Değirmenler Tepesi','Saint Michael Kalesi’nden tepeye uzanan yarımadaya karşı kıyıdaki bataryadan bak.','batarya degirmen michael']
 ],
 zigetvar:[
  ['zigetvar-ic','İç kalenin kısa köprüsü','Saat kulesiyle konak olduğu düşünülen yapının önünde iki kaleyi bağlayan kısa köprüyü bul.','toprak kule konak kapi'],
  ['zigetvar-uzun','Eski Şehir’in uzun köprüsü','Eski Şehir’in kuzey kapısı ile dış kalenin güney kapısı arasındaki uzun köprüyü incele.','eski sehir-kapi uzun-kopru dis-kapi',1566,1566.5],
  ['zigetvar-uzun','Palankadan dış kaleye','Yanan palankanın kuzeyindeki Eski Şehir ile dış kale arasında uzanan köprüye bak.','tabya-sonra eski-sonra sehir-kapi uzun-kopru dis-kapi',1566.5],
  ['zigetvar-guney','Yeni Şehir’in önü','Piyade ordugâhı ile kumanda çadırları arasında güneydoğu tabyasının konumuna bak.','ordugah tabya guneydogu',1566,1566.5]
 ]
};
