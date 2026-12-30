// Paftalar satır sırasıyla okunur. Ölçüler oyun içindeki yerleşim sınırlarıdır.
import {getArchitectureAtlas} from '../modeller.mjs';
export {useArchitectureAtlas} from '../modeller.mjs';
import {toolkit} from '../geometri.mjs';
import {pieces} from '../parcalar.mjs';
const records=[
 ['hippodrome','Atmeydanı',7,18],
 ['hagia-fatih','Ayasofya · Fatih devri',14,12],
 ['hagia-kanuni','Ayasofya · Kanuni devri',14,12],
 ['fatih-old','İlk Fatih Camii',15,16],
 ['topkapi','Topkapı Sarayı · Bâbüsselâm',16,11],
 ['galata-late','Galata Kulesi · 1509 sonrası',6,6],
 ['eyup-old','İlk Eyüp Sultan Külliyesi',12,11],
 ['tekfur','Tekfur Sarayı',11,7],
 ['yedikule','Yedikule Hisarı',19,16],
 ['edirne-old','Edirne Eski Cami',12,11],
 ['three-balconies','Üç Şerefeli Cami',16,15],
 ['edirne-palace','Edirne Eski Saray',15,12],
 ['edirne-new','Edirne Yeni Saray · Cihannümâ Kasrı',16,13],
 ['muradiye-edirne','Edirne Muradiye Camii',11,10],
 ['edirne-tower','Hadrianopolis Burcu',9,8],
 ['bursa-ulucami','Bursa Ulu Cami',16,13],
 ['bursa-emirhan','Bursa Emir Hanı',14,13],
 ['bursa-orhan','Bursa Orhan Gazi Camii',11,10],
 ['bursa-palace','Bursa Bey Sarayı',15,11],
 ['bursa-hudavendigar','Hüdavendigâr Camii ve Medresesi',12,11],
 ['bursa-green-tomb','Yeşil Türbe',8,8],
 ['iznik-sophia','İznik Ayasofya Bazilikası',9,12],
 ['iznik-mosque','İznik Ayasofya Camii · İlk uyarlama',9,12],
 ['iznik-imaret','Nilüfer Hatun İmareti',11,10],
 ['iznik-theatre','İznik Roma Tiyatrosu',16,12],
 ['iznik-kilns','İznik Çini Fırınları',10,8],
 ['izmit-orhan','İzmit Orhan Gazi Camii',9,8],
 ['izmit-wharf','İzmit Yük İskelesi',10,13],
 ['sogut-well','Söğüt Kuyulu Mescit',7,6],
 ['eskihisar','Eskihisar Kalesi',16,12],
 ['trabzon-sophia','Trabzon Ayasofyası ve Çan Kulesi',13,11],
 ['trabzon-panagia','Panagia Chrysokephalos Katedrali',11,13],
 ['trabzon-eugenios','Aziz Eugenios Kilisesi',9,11],
 ['trabzon-monastery','Kızlar Manastırı',13,11],
 ['trabzon-palace','Komnenos Sarayı',16,12],
 ['trabzon-bridge','Zağnos Köprüsü',6,14],
 ['cairo-citadel','Selâhaddin Kalesi',19,16],
 ['cairo-azhar','Ezher Camii',17,15],
 ['cairo-zuweila','Bâbüzüveyle',11,6],
 ['cairo-hasan','Sultan Hasan Medresesi',15,13],
 ['cairo-tulun','Tolunoğlu Camii',18,16],
 ['cairo-qalawun','Kalavun Külliyesi',15,10],
 ['amasya-alcak','Amasya Alçak Köprü',6,15],
 ['amasya-kunc','Amasya Künç Köprü',6,18],
 ['konya-ahmedek','Konya Ahmedek · Zindankale',16,15],
 ['konya-aksaray','Konya Aksaray Kapısı',12,6],
 ['iznik-first','İlk İznik Medresesi',10,9],
 ['trabzon-1467','Zağnos Köprüsü · 1467 onarımı',6,14],
 ['golden-gate','Altınkapı · Porta Aurea',14,6],
 ['kastellion','Kastellion · Galata kıyı kalesi',10,11],
 ['halic-haul','Haliç’e taşınan çektiri',8,16],
 ['suleymaniye-site','Süleymaniye · Temel inşaatı',15,13],
 ['cinili','Çinili Köşk',12,10],
 ['edirne-site','Edirne Yeni Saray · İlk inşaat',16,13]
];
export const siteIds=Object.freeze(records.map(([id])=>id));
export const siteNames=Object.freeze(Object.fromEntries(records.map(([id,name])=>[id,name])));
export const siteSizes=Object.freeze(Object.fromEntries(records.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
import {sheet01} from './d01.mjs';
import {sheet02} from './d02.mjs';
import {sheet03} from './d03.mjs';
import {sheet04} from './d04.mjs';
import {sheet05} from './d05.mjs';
import {sheet06} from './d06.mjs';
import {sheet07} from './d07.mjs';
import {sheet08} from './d08.mjs';
import {sheet09} from './d09.mjs';
const sheets=[sheet01,sheet02,sheet03,sheet04,sheet05,sheet06,sheet07,sheet08,sheet09];
export function createSite(T,id){
 const i=siteIds.indexOf(id);
 if(i<0)throw new RangeError('Tanımsız dönem yapısı '+id);
 const k=toolkit(T,getArchitectureAtlas(),4913+i*421),p=pieces(k);
 const sheet=sheets[Math.floor(i/6)];
 sheet(k,p)[id]();
 return k.finish(id,1,siteSizes[id]);
}
