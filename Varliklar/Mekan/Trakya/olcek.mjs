// Birimler metredir. span uzun, breadth kısa kenar. cap yalnız oyun içi
// yükseklik sınırıdır. Kaynak gösterilmeyen değerler yaklaşık yer tutar.
const basilica={
 span:51.9,breadth:30.8,cap:22,
 basis:'Database of Religious History, Acheiropoietos bazilikasının planını 51,90 × 30,80 m, mahya yüksekliğini yaklaşık 22 m verir. Aynı gövde ilk cami evresinde korunur.',
 url:'https://religiondatabase.org/browse/1460'
};
export const sizes={
 'thess-acheiro':{...basilica},
 'thess-chalkeon':{span:21,breadth:14,cap:17},
 'thess-orphanos':{span:20,breadth:12,cap:9},
 'thess-vlatadon':{span:23,breadth:17,cap:16},
 'thess-bath':{
  span:17,breadth:12.5,cap:7,
  basis:'Yunanistan Kültür Bakanlığı, Selanik Yukarı Kent Bizans hamamı için 17 × 12,5 m verir. Külhan ve baca yaklaşık gösterildi.',
  url:'http://odysseus.culture.gr/h/2/eh251.jsp?obj_id=28384'
 },
 'thess-eskicuma':{...basilica},
 'thess-anna-gate':{span:15,breadth:5,cap:8,trace:false},
 'thess-golden-gate':{span:24,breadth:9,cap:13,trace:false},
 'thess-east-gate':{span:26,breadth:14,cap:16,trace:false},
 'thess-upper-gate':{span:19,breadth:10,cap:12,trace:false},
 'thess-sea-tower':{span:27,breadth:27,cap:19,trace:false},
 'thess-mole-port':{span:63,breadth:14,cap:4,trace:false,note:'Yanaşma yüzü ve taş dolgunun temsili kesiti. Limanın tüm sınırını göstermez.'},
 'edirne-first-site':{span:125,breadth:110,cap:17,trace:false},
 'edirne-old-site':{
  span:49.5,breadth:49.5,cap:20,
  basis:'Columbia Üniversitesi MCID kaydında tamamlanmış Eski Cami’nin kare planı 49,5 × 49,5 m. Şantiye aynı alana yerleştirildi.',
  url:'https://mcid.mcah.columbia.edu/work/w0001584'
 },
 'edirne-sahmelek':{span:15,breadth:11,cap:18},
 'edirne-beylerbeyi':{span:27,breadth:24,cap:26},
 'edirne-hadis':{span:24,breadth:19,cap:23},
 'edirne-three-site':{
  span:60.7,breadth:59.4,cap:39,
  basis:'TDV’de revaklı avlu 60,70 × 35,50 m, harim 60,41 × 23,90 m. Derinlik bu iki bölümün toplamından yaklaşık alındı.',
  url:'https://islamansiklopedisi.org.tr/uc-serefeli-cami-ve-kulliyesi'
 },
 'edirne-topkapi':{span:28,breadth:26,cap:12,trace:false,note:'ODTÜ araştırmasındaki 28 × 13 m yalnız ayakta kalan bölümdür. Yitirilen iki soyunmalık ve külhanla birlikte toplam alan yaklaşık gösterildi.'},
 'gelibolu-azeb':{
  span:12.5,breadth:10,cap:5.6,
  basis:'Museum With No Frontiers, Azebler Namazgâhı’nın boyutlarını 12,50 × 10 m, kıble duvarını 8,30 × 3,85 m verir.',
  url:'https://islamicart.museumwnf.org/database_item.php?id=monument%3BISL%3Btr%3BMon01%3B21%3Btr'
 },
 'plovdiv-nebet-ruin':{span:118,breadth:94,cap:13,trace:false},
 'plovdiv-bridge':{span:36,breadth:7,cap:6,trace:false,note:'Meriç geçidinin güney ucundan bir kesit. Ayak aralığı ve toplam açıklık bilinmiyor.'},
 'plovdiv-bazaar':{span:33,breadth:27,cap:9,trace:false,note:'Çarşı bölgesini göstermek için örnek dükkân sıraları çizildi.'},
 'trabzon-atik':{
  span:42,breadth:17,cap:26,
  basis:'KTÜ mimari yapı kataloğunda bugünkü Fatih Büyük Camii yaklaşık 42 × 17 m. İlk cami ve önceki katedral evreleri aynı tabana oturur.',
  url:'https://sanalkent.ktu.edu.tr/index.php?by=list&id=61.13.61.33'
 }
};
