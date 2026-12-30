// 64 × 52 m görev planında var olan yerleri kullanır. Coğrafi konumlar ve
// tarihî siluetler için ayrı şehir haritaları Varliklar/Tarih/Sehirler altındadır.
// Her anahtar yerleşimin sahne adından sonraki parçası, değer o yılki modeldir.
// Yalnızca değişenler burada yer alır. Görevler hep ilk yerleşim kimliğini kullanır.
const slots={
 // Söğüt'te iki ayrı kesit. Açık mezar 1280'de henüz gösterilmez.
 sogut:{'house-1':'sogut-well'},
 // Domur'daki ağaç rivayeti yayla ağılının doğusunda. Kulaca'nın
 // geç XIII. yüzyıl baskını öncesinde hisar hâlâ ayakta.
 yaylak:{'tent-2':'domanic-agil','pine-11':'domanic-mizik'},
 'uc-koprusu':{'town-1':'inegol-kulaca'},
 karacahisar:{'gate-1':'karaca-gate','house-6':'karaca-street','house-4':'karaca-cistern'},
 bilecik:{'watchtower-1':'belekoma'},
 bafeus:{'watchtower-1':'cobankale'},
 // Yönetim otağı görev odağıdır. Erken karargâh batısında, bey sarayı
 // kuzeyde görünür. 1481'de Bursa yolu üzerindeki zâviye menzile bakar.
 yenisehir:{'tent-1':'yenisehir-karargah','house-3':'yenisehir-saray'},
 'yenisehir-haber':{'house-bursa-1':'yenisehir-postinpus'},
 'sogut-pazari':{'house-2':'sogut-well','house-3':'sogut-grave'},

 // İç hisar bey sarayına, Gümüşlü Kümbet ilk türbe kullanımına geçer.
 // 1326 çarşısında erken dükkânlar, fırın ve dağıtım tezgâhları kalır.
 'bursa-abluka':{'gate-1':'bursa-hisar','house-bursa-3':'bursa-gumus'},
 'bursa-teslim':{
  'gate-1':'bursa-hisar','bursa-citadel-1':'bursa-palace',
  'house-bursa-4':'bursa-gumus','imaret-1':'market'
 },
 bursa:{
  'gate-1':'bursa-hisar','bursa-citadel-1':'bursa-palace',
  'mosque-1':'bursa-gumus','imaret-1':'market'
 },
 pelekanon:{'camp-1':'eskihisar'},
 // 1331'deki teslim evresi ile 1336 ders avlusu. Erken vakfın iaşesi fırında
 // görülür. Nilüfer Hatun İmareti ve Süleyman Paşa Medresesi daha sonradır.
 'iznik-teslim':{
  'house-iznik-1':'iznik-mosque','house-iznik-10':'iznik-first',
  'house-iznik-6':'iznik-istanbul','house-iznik-9':'iznik-theatre'
 },
 iznik:{
  'school-1':'iznik-first','mosque-1':'iznik-mosque','imaret-1':'bakery',
  'house-iznik-5':'iznik-ozbek','house-iznik-2':'iznik-yenisehir'
 },
 izmit:{'dock-1':'izmit-wharf','house-izmit-2':'izmit-orhan'},
 // Mart depremi. 1390'daki üç kat zincir ve tersane bu evrede yok.
 gelibolu:{'tower-1':'gelibolu-breach'},
 'iki-yaka':{'watchtower-1':'gelibolu-castle','tent-1':'gelibolu-mosque'},
 'gelibolu-deniz':{'tower-1':'saruca-port','watchtower-1':'gelibolu-castle','warehouse-1':'gelibolu-yard'},
 'bogaz-trafigi':{
  'tower-1':'saruca-port','watchtower-1':'gelibolu-castle',
  'warehouse-1':'gelibolu-yard','house-izmit-2':'gelibolu-mosque',
  'house-izmit-3':'gelibolu-azeb'
 },
 // 1365’te Meriç’teki geçişi genel ahşap köprü gösterir. Tunca üzerindeki
 // Gazi Mihal Köprüsü’nün Osmanlı evresi takvimde 1402’de başlar.
 edirne:{'edirne-bridge-1':'bridge','house-3':'edirne-tower','house-4':'edirne-first-site'},
 // İmaret Gümülcine'nin 1383 kesitinde başlar. 1365'te Evrenos'un
 // ordugâhı kalır. Çirmen'de yalnızca kale yönü temsil edilir.
 'rumeli-ucu':{'watchtower-1':'komotini-fort','tent-1':'komotini-east'},
 cirmen:{'tent-2':'cirmen-castle'},
 'anadolu-haber':{'tent-1':'bursa-palace','town-1':'bursa-gumus'},
 hamid:{
  'watchtower-1':'beysehir-hamam','camp-1':'beysehir-esref','tent-1':'beysehir-kumbet'
 },
 'balkan-ittifaki':{'tent-3':'kyustendil-hisarlaka','tent-4':'kyustendil-george'},
 'tuna-kaleleri':{
  'watchtower-1':'vidin-baba-vida','house-1':'vidin-sratsimir','house-2':'vidin-albotin'
 },
 // Kışlak ve sefer çadırlarının gerisinde, geçişe bakan kent kenarı.
 sofya:{'tent-2':'sofia-triangle'},
 // İç kalenin önündeki devir görüşmeleri 1381'de. İmaretin ikinci
 // açılışı 1414'te olduğundan yalnız 1511'deki erzak yolunda kullanılır.
 kutahya:{
  'house-bursa-2':'kutahya-kale','house-iznik-1':'kutahya-kursunlu',
  'house-1':'kutahya-balikli','house-bursa-4':'kutahya-vacidiye'
 },
 sahkulu:{'barn-1':'kutahya-kale','house-1':'kutahya-yakub','tent-3':'kizilkaya-incir'},
 'bati-anadolu':{
  'town-1':'manisa-ulu','house-1':'manisa-kale','house-3':'manisa-saruhan'
 },
 // Savaş sahnelerinde görevin otağı, köprüsü, iç kalesi ve topları korunur.
 // Kenar yerleri uzak yapıların yönünü hatırlatır. Saha içindeki askerler ile
 // bu yerlerin gerçek aralığı, ölçekli şehir haritalarından okunabilir.
 nigbolu:{'tent-1':'nikopol-stakes','oak-3':'nikopol-peter'},
 // Graçaniça üçünde de güneydoğu tarafında kalır. Lab bataklığı kuzeybatı
 // kenarında, toplu araba yalnız 1448'de siperlerin ötesindedir.
 kosova:{'oak-6':'kosova-gracanica'},
 'kosova-divan':{'oak-8':'kosova-gracanica','boulder-2':'balkan-reeds'},
 'kosova-1448':{'oak-5':'kosova-gracanica','oak-1':'kosova-wagon'},
 varna:{'tent-1':'varna-tabur','watchtower-1':'varna-castle','oak-1':'varna-mound'},
 // Nagymajsa güneybatıda. Kuzeydeki ilk sazlık ayrı bir görev hedefidir.
 mohac:{'reed-14':'balkan-reeds','oak-5':'mohac-church'},
 karaman:{'tent-1':'konya-carsi-gate'},

 // Boğaz'da kare başkule. Yapı iki kıyıdan yalnız Anadolu kıyısına aittir.
 'bogaz-kontrol':{'house-izmit-2':'anadolu-hisar'},
 konya:{'stable-1':'konya-aksaray'},
 'karaman-sinir':{'inn-1':'konya-aksaray','tent-1':'konya-yol-gate'},
 'ortak-defter':{
  'house-bursa-1':'edirne-palace','house-bursa-2':'edirne-tower',
  'house-bursa-3':'edirne-yildirim','house-bursa-4':'edirne-old-site'
 },
 // 1398'de iki ayrı merkez. 1400 görünümü kuşatmanın öncesine aittir.
 // 1514 menzilinde onarım tarihi belirsiz yapılardan önce Burûciye seçildi.
 'sivas-amasya':{'camp-1':'amasya-fort','tent-1':'sivas-cifte'},
 'dogu-menzil':{'barn-1':'sivas-kale','house-1':'sivas-sifaiye'},
 'dogu-yolu':{'tent-1':'sivas-buruciye'},
 'amasya-yolu':{'house-1':'amasya-bimar'},
 // Fetret'teki iki haber masasının arkasında iki ayrı merkez canlandırılır.
 'iki-merkez':{'house-bursa-1':'bursa-palace','house-bursa-2':'edirne-palace'},
 // Samakov ocağı, Deliorman meşeliği ve İzlâdi geçidi birer çevre
 // örneğidir. Özgün siper, karargâh ve geçit hedefleri yerinde kalır.
 camurlu:{'tent-1':'samokov-hammer'},
 'ege-ticaret':{'house-izmit-6':'ayasuluk-castle','warehouse-1':'ayasuluk-isa'},
 'rumeli-mahalle':{'oak-1':'deliorman-oaks','house-3':'cherven-tower'},
 'anadolu-gorusme':{
  'town-1':'iznik-mosque','tent-1':'iznik-imaret','tent-2':'iznik-suleyman'
 },
 'tuna-iase':{'house-1':'silistra-citadel','fort-1':'silistra-south'},
 'balkan-kisi':{'tent-1':'izladi-pass'},

 'bursa-onarim':{
  'bazaar-1':'bursa-bedesten','house-bursa-1':'bursa-emirhan',
  'house-bursa-2':'bursa-ulucami','house-bursa-3':'bursa-orhan'
 },
 'bursa-imar':{
  'house-bursa-3':'bursa-green-tomb','house-bursa-1':'bursa-yildirim',
  'house-bursa-8':'bursa-hudavendigar','house-bursa-6':'bursa-bedesten'
 },
 'edirne-ulak':{
  'house-iznik-1':'edirne-yildirim','house-bursa-1':'edirne-old',
  'house-bursa-2':'edirne-bedesten','tower-2':'edirne-tower'
 },
 'bursa-culus':{
  'gate-1':'bursa-hisar','house-bursa-1':'bursa-palace',
  'house-bursa-5':'bursa-ulucami','house-bursa-7':'bursa-zindan',
  'house-bursa-11':'bursa-green-tomb'
 },
 'istanbul-1422':{
  'house-iznik-1':'tekfur','house-iznik-3':'kariye','house-iznik-2':'irene',
  'house-1':'pammakaristos'
 },
 selanik:{
  'house-izmit-1':'heptapyrgion','house-izmit-2':'hagios-demetrios',
  'house-izmit-3':'thess-sophia','house-izmit-4':'thess-rotunda','watchtower-1':'galerius-arch',
  'tower-1':'thess-sea-tower','camp-1':'thess-acheiro'
 },
 // 1482'de Amboise Kapısı henüz yok, hastanenin inşası sürüyor.
 'rodos-elciler':{
  'house-bursa-2':'rhodes-palace','house-izmit-1':'marine-gate',
  'house-bursa-5':'rhodes-castle-church','house-bursa-7':'st-nicholas',
  'house-bursa-3':'rhodes-hospital-site','house-bursa-1':'rhodes-naillac',
  'house-izmit-2':'rhodes-catherine-gate'
 },
 // Misafirhanenin 1516'da yeniden yapılan kanadı tahliye meydanına bakar.
 rodos:{'tower-1':'st-nicholas','camp-1':'rhodes-hospice'},
 'edirne-devir':{
  'school-1':'edirne-palace','house-bursa-8':'gazi-mihal',
  'house-bursa-1':'muradiye-edirne','tower-1':'edirne-tower',
  'house-iznik-1':'edirne-three-site','house-bursa-3':'edirne-topkapi',
  'house-bursa-4':'edirne-sahmelek'
 },
 'edirne-ulufe':{
  'house-bursa-5':'edirne-palace','house-izmit-1':'edirne-old',
  'house-bursa-6':'gazi-mihal','house-iznik-1':'edirne-bedesten',
  'house-bursa-1':'edirne-three-site','house-bursa-2':'edirne-hadis'
 },
 // 1447 sonrasındaki Üç Şerefeli ve 1450–1452 arasındaki saray şantiyesi.
 'manisa-haberi':{
  'house-bursa-1':'three-balconies','house-1':'edirne-palace',
  'house-2':'edirne-old','tower-1':'edirne-tower','inn-1':'manisa-saray'
 },
 'edirne-1451':{
  'house-bursa-1':'edirne-site','house-bursa-6':'edirne-palace',
  'house-bursa-7':'three-balconies','tower-3':'edirne-tower',
  'house-bursa-2':'edirne-topkapi','house-bursa-3':'edirne-beylerbeyi'
 },

 // Kızak 1 görev hedefi olmaya devam eder. Ortadaki kızakta gemi vardır.
 halic:{'slipway-2':'halic-haul','house-izmit-4':'kastellion','house-izmit-5':'chain-tower'},
 'istanbul-1453':{
  'house-iznik-1':'tekfur','house-1':'zeyrek',
  'house-iznik-3':'cemberlitas','house-iznik-2':'irene'
 },
 // Fetih sonrasında Ayasofya'nın ve Aya İrini'nin yeni işlevleri başlar.
 'istanbul-iase':{
  'house-iznik-1':'hagia-fatih','house-izmit-4':'irene','house-izmit-3':'zeyrek',
  'warehouse-1':'galata-vault','house-izmit-2':'holy-apostles'
 },
 // Savunma hattını kesmeyen iç kapılar. Nebojša'nın bugünkü liman kulesi
 // 1456 görünümünde bulunmaz.
 'belgrad-1456':{
  'house-iznik-1':'despot-gate','house-1':'belgrade-church',
  'house-bursa-1':'despot-castle'
 },
 trabzon:{
  'house-izmit-1':'trabzon-sophia','house-izmit-2':'trabzon-panagia',
  'house-izmit-3':'trabzon-monastery','watchtower-1':'trabzon-palace'
 },
 mora:{
  'olive-3':'acrocorinth-gate','tower-1':'acrocorinth-tower','warehouse-1':'acrocorinth-peirene'
 },
 bosna:{
  'town-1':'jajce-royal','oak-1':'jajce-catacombs','inn-1':'jajce-bear','tent-1':'jajce-mary'
 },
 otlukbeli:{'camp-1':'otlukbeli-ordugah'},
 // 1484 ve 1500'de iki ayrı kuşatmanın hatırası aynı görevde. Kili
 // ve Modon batıda, Akkirman ve Koron doğuda. Kesintisiz surlar korunur.
 'kili-akkirman':{
  'tent-1':'chilia-citadel','oak-3':'chilia-watergate','house-6':'akkerman-citadel',
  'watchtower-1':'akkerman-middle','oak-4':'akkerman-gate'
 },
 cukurova:{'tent-1':'adana-akca'},
 tersane:{'shipyard-1':'sinop-slip','house-izmit-4':'sinop-alaeddin'},
 'modon-koron':{
  'olive-4':'methoni-seagate','olive-3':'methoni-john',
  'olive-7':'koroni-gate','tower-1':'koroni-mary'
 },
 'ege-onarim':{
  'olive-7':'smyrna-yard','house-izmit-1':'smyrna-hisar','warehouse-2':'smyrna-cistern'
 },
 'venedik-barisi':{
  'library-1':'cinili','school-1':'topkapi','house-bursa-1':'fatih-old',
  'house-bursa-5':'hagia-fatih','house-bursa-8':'galata','house-izmit-1':'old-bedesten',
  'warehouse-1':'galata-vault','house-bursa-2':'beyazit-palace','house-bursa-4':'sphendone'
 },
 // 1509 depreminde kule henüz eski biçimindedir. Onarılan görünüm 1510'dan sonra.
 'istanbul-deprem':{
  'tower-1':'galata','house-bursa-1':'beyazit','house-bursa-2':'old-bedesten',
  'house-izmit-1':'little-hagia','house-izmit-6':'hagia-fatih',
  'house-izmit-2':'kharisios-gate','house-izmit-4':'pege-gate'
 },
 'selim-devir':{
  'house-bursa-6':'topkapi','house-bursa-1':'hagia-kanuni',
  'house-iznik-1':'beyazit','house-bursa-5':'yedikule','house-bursa-4':'galata-late',
  'house-bursa-3':'pege-gate'
 },
 'selim-culus':{
  'house-bursa-6':'topkapi','house-bursa-7':'cinili','house-iznik-1':'eyup-old',
  'house-izmit-1':'hagia-kanuni','house-bursa-2':'galata-late','house-bursa-4':'kharisios-gate'
 },
 // İlk top incelenecek görev nesnesi. Zincirli toplar ve karşı tarafın
 // çadırı ayrı yerlerden görülebilir. Sina'da ilk odak Arîş'teki kuyudur.
 caldiran:{'cannon-2':'caldiran-top','tent-1':'caldiran-siper'},
 turnadag:{'tent-2':'turnadag-hazine'},
 mercidabik:{'cannon-2':'dabik-guns','tent-1':'dabik-tent','oak-4':'dabik-tell'},
 sina:{'well-1':'arish-well','tent-1':'arish-mosque'},
 'dogu-kisi':{'tent-2':'aleppo-antakya','camp-1':'aleppo-umayyad'},
 // Kuzeydoğudan yaklaşımda Bâbünnasr, şehirde çarşı ekseninin iki kapısı.
 ridaniye:{'gate-1':'cairo-nasr-gate'},
 kahire:{
  'gate-1':'cairo-zuweila','mosque-1':'cairo-azhar','cairo-house-1':'cairo-hasan',
  'cairo-house-2':'cairo-citadel','cairo-house-4':'cairo-qalawun','cairo-house-5':'cairo-futuh-gate'
 },
 'kanuni-divan':{
  'library-1':'topkapi','school-1':'beyazit','mosque-1':'hagia-kanuni',
  'house-bursa-1':'cinili','house-bursa-3':'galata-late','house-bursa-5':'fatih-old',
  'house-bursa-2':'beyazit-palace'
 },
 'belgrad-1521':{
  'dock-1':'danube-port','watchtower-1':'nebojsa','fort-1':'despot-castle',
  'house-3':'despot-gate','house-4':'zindan-gate','house-2':'belgrade-church',
  'tower-2':'jaksic','house-1':'metropolitan-house','house-5':'belgrade-east-gate'
 },
 viyana:{
  'vienna-house-2':'hofburg','vienna-house-3':'stephansdom',
  'vienna-house-4':'karntnertor','vienna-house-6':'ruprechtskirche',
  'tower-2':'vienna-stuben-gate','vienna-house-5':'vienna-neuer'
 },
 budin:{
  'gate-1':'buda-saturday-gate','house-1':'buda-magdalene',
  'house-2':'buda-matthias','house-4':'buda-dominican','house-5':'buda-palace',
  'house-3':'buda-damaged','warehouse-2':'buda-fair','watchtower-1':'buda-rondella'
 },
 irakeyn:{
  'gate-1':'bagdat-wastani','tower-2':'bagdat-khulafa',
  'tower-1':'bagdat-tilsim-gate','tent-1':'bagdat-mercan'
 },
 estergon:{
  'fort-1':'esztergom-palace','house-2':'esztergom-adalbert','tower-1':'esztergom-water',
  'house-3':'stephen-chapel','watchtower-1':'esztergom-gate'
 },
 malta:{'tower-1':'st-elmo','tent-1':'malta-postmill'},
 zigetvar:{
  'bridge-1':'sziget-bridge','gate-1':'sziget-gate','house-1':'sziget-manor',
  'tower-1':'sziget-tower','tower-2':'sziget-palisade',
  'house-bursa-1':'sziget-south-gate','house-iznik-1':'sziget-town-gate'
 },
 donanma:{
  'house-izmit-4':'galata-late','town-1':'topkapi',
  'house-izmit-3':'zeyrek','house-izmit-5':'hagia-kanuni',
  'warehouse-1':'halic-arsenal','barn-1':'galata-vault'
 },
 'bati-elcileri':{
  'town-1':'topkapi','library-1':'cinili','house-bursa-1':'hagia-kanuni',
  'house-bursa-4':'galata-late','house-bursa-2':'beyazit',
  'house-bursa-3':'barbaros-tomb','house-bursa-6':'ibrahim-palace','house-bursa-8':'sehzade-site'
 },
 'suleymaniye-temel':{
  'tent-1':'suleymaniye-site','house-bursa-1':'sehzade',
  'house-izmit-2':'fatih-old','house-izmit-6':'galata-late',
  'house-izmit-4':'beyazit-palace','house-izmit-8':'mihrimah-port'
 },
 // Su üzerindeki modeller eski teknenin merkez ve yönünü izler. Ayrı
 // tarihî harita iki donanmanın temsili mevkilerini de gösterir.
 egriboz:{'tent-1':'euripus-gate','raft-2':'euripus-pontoon'},
 kefe:{
  'house-izmit-1':'caffa-crisco','house-izmit-2':'caffa-clement',
  'house-izmit-3':'caffa-constantine','house-izmit-4':'caffa-dock',
  'house-izmit-5':'caffa-sarkis','house-izmit-6':'caffa-angels'
 },
 otranto:{'tent-1':'otranto-cathedral','olive-1':'otranto-castle'},
 preveze:{'tower-1':'preveza-bouka','galley-2':'preveza-fusta','galley-3':'preveza-bastarda'},
 amasya:{
  'town-1':'amasya-bayezid','house-bursa-1':'amasya-fort','house-bursa-2':'amasya-rock',
  'house-bursa-3':'amasya-gok','house-1':'amasya-bimar','house-bursa-7':'amasya-burmali'
 },
 // Valens bir hat kesitidir. Dirsekten sonraki mahalle su yolu küçük kemerle kalır.
 suleymaniye:{
  'aqueduct-1':'valens','aqueduct-2':'valens',
  'house-bursa-1':'sehzade','house-bursa-2':'fatih-old',
  'house-izmit-4':'haseki-bath','house-izmit-6':'mihrimah-port'
 },
 'kanuni-mirasi':{
  'library-1':'topkapi','school-1':'sehzade','house-bursa-1':'cinili',
  'house-bursa-4':'hagia-kanuni','house-bursa-7':'galata-late','house-bursa-8':'old-bedesten',
  'house-bursa-3':'ibrahim-palace','house-bursa-6':'mihrimah-port','house-bursa-9':'haseki-bath'
 }
};

function sizeOf(dimensions,key){
 const d=dimensions instanceof Map?dimensions.get(key):dimensions?.[key];
 return d?.length===2&&d.every(v=>Number.isFinite(v)&&v>0)?d:null;
}

// Açının ve taban merkezinin korunması, döndürülmüş dikdörtgeni de eski
// sınırda tutar. Eksik dış model ya da ölçü varsa çalışan özgün parça kalır.
export function adapt(sceneId,scene,dimensions){
 const changes=slots[sceneId];
 const prefix=sceneId+'-';
 const placements=scene.placements.map(p=>{
  const slot=changes&&p.id.startsWith(prefix)?p.id.slice(prefix.length):'';
  const asset=slot&&changes[slot];
  if(!asset||p.landmark||asset===p.asset||slot.slice(0,slot.lastIndexOf('-'))!==p.asset)return {...p};
  const source=sizeOf(dimensions,p.asset),target=sizeOf(dimensions,asset);
  if(!source||!target)return {...p};
  const factor=Math.min(1,source[0]/target[0],source[1]/target[1]);
  const scale=(p.scale??1)*factor;
  return {...p,asset,scale,original:p.asset,landmark:true};
 });
 return {...scene,placements};
}
