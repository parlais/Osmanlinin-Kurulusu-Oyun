// Metre. Aynı binanın ardışık durumlarında ölçü dayanağını koru.
import {europe} from '../../Tarih/Olcek/avrupa.mjs';
export const sizes={
 'belgrade-south-gate':{span:37,breadth:30,cap:20,trace:false},
 'belgrade-east-gate':{span:29,breadth:14,cap:22,trace:false},
 'metropolitan-house':{span:36,breadth:23,cap:17},
 jaksic:{
  // Düz cepheler arası açıklık 9,40 m, iki yanda iki kısa duvar parçası.
  span:10.36,breadth:10.36,cap:23,trace:false,
  basis:'Popović, iç çapı 4,90 m, duvar kalınlığını yaklaşık 2,25 m verir. Karşılıklı dış yüzler arası 9,40 m. Makette duvarlar tarihî plana, tekil modelde ise çizimdeki iki kısa parçaya göre kuruldu. Özgün yükseklik bilinmiyor.',
  url:'https://www.serbianmedievalcoins.com/resources/Marko%20Popovic%20Beogradska%20Tvrdjava.pdf'
 },
 'fish-customs':{span:29,breadth:22,cap:12,trace:false},
 'military-quay':{span:35,breadth:33,cap:12,trace:false},
 'buda-damaged':{...europe['buda-synagogue'],breadth:10.73,cap:15,trace:false},
 'buda-john-gate':{span:23,breadth:20,cap:17,trace:false},
 'fehervar-gate':{span:29,breadth:23,cap:21,trace:false},
 'buda-rondella':{
  span:43,breadth:43,cap:15,
  basis:'BudapestCity, iç çapı 33 m’den fazla ve duvarı 5 m kalınlıkta gösterir. Yedi top mazgalıyla dıştan yaklaşık 43 m alındı.',
  url:'https://budapestcity.org/muemlekek/01/Varfal/index.html'
 },
 'buda-fair':{span:35,breadth:22,cap:13,trace:false},
 'buda-northwest':{span:33,breadth:32,cap:16,trace:false},
 'esztergom-ruin':{span:83,breadth:43,cap:32,trace:false},
 'stephen-chapel':{span:21,breadth:12,cap:16,trace:false},
 'esztergom-gate':{span:28,breadth:24,cap:24,trace:false},
 'sziget-south-gate':{span:32,breadth:19,cap:13,trace:false},
 'sziget-town-gate':{span:32,breadth:12,cap:14,trace:false},
 'sziget-ashes':{span:64,breadth:38,cap:10,trace:false}
};
