// Pafta sırası önce soldan sağa, sonra aşağı. Ölçüler oyun içindeki taban sınırlarıdır.
import {getArchitectureAtlas} from '../modeller.mjs';
export {useArchitectureAtlas} from '../modeller.mjs';
import {toolkit} from '../geometri.mjs';
import {pieces} from '../parcalar.mjs';
import {Y01} from './y01.mjs';
import {Y02} from './y02.mjs';
import {Y03} from './y03.mjs';
import {Y04} from './y04.mjs';
import {Y05} from './y05.mjs';
import {Y06} from './y06.mjs';
import {Y07} from './y07.mjs';
const records=[
 ["bursa-hisar","Hisar Kapısı · Saltanat Kapısı",12,5],
 ["bursa-zindan","Zindan Kapı · Köşeli burç",14,8],
 ["bursa-kozahan","Koza Hanı",17,16],
 ["bursa-muradiye","Muradiye Camii · Bursa",12,12],
 ["bursa-yildirim","Yıldırım Camii",14,13],
 ["bursa-bedesten","Yıldırım Bedesteni",18,8],
 ["iznik-yenisehir","Yenişehir Kapısı",12,11],
 ["iznik-istanbul","İstanbul Kapısı · İznik",14,12],
 ["iznik-yesil","Yeşil Cami · İznik",9,10],
 ["iznik-ozbek","Hacı Özbek Camii",7,7],
 ["iznik-suleyman","Süleyman Paşa Medresesi",14,11],
 ["izmit-hamam","Süleyman Paşa Çifte Hamamı",11,13],
 ["sogut-tomb","Ertuğrul Gazi Türbesi",6,6],
 ["sogut-grave","Ertuğrul Gazi’nin açık mezarı",2.5,4],
 ["sogut-cami","Çelebi Sultan Mehmed Camii · İlk evre",9,7],
 ["darica-castle","Darıca Kalesi",14,11],
 ["bursa-gumus","Gümüşlü Kümbet · Bizans şapeli",8,8],
 ["anadolu-hisar","Anadolu Hisarı · İlk savunma çekirdeği",12,11],
 ["valens","Bozdoğan Kemeri · Valens",20,4],
 ["cemberlitas","Konstantin Sütunu · Çemberlitaş",5,5],
 ["kariye","Khora Kilisesi · Kariye",12,11],
 ["zeyrek","Pantokrator Kiliseleri · Zeyrek",17,12],
 ["irene","Aya İrini",11,17],
 ["little-hagia","Sergios ve Bakkhos · Küçük Ayasofya",11,12],
 ["old-bedesten","Eski Bedesten · İstanbul",15,11],
 ["beyazit","Beyazıt Camii · İstanbul",18,17],
 ["sehzade","Şehzade Camii",15,19],
 ["edirne-yildirim","Yıldırım Camii · Edirne",13,14],
 ["gazi-mihal","Gazi Mihal Bey Camii",13,11],
 ["edirne-bedesten","Edirne Bedesteni",19,8],
 ["konya-alaeddin","Alâeddin Camii ve iki kümbet",18,13],
 ["konya-palace","Alâeddin Köşkü · II. Kılıçarslan",8,7],
 ["konya-karatay","Karatay Medresesi",12,12],
 ["konya-ince","İnce Minareli Medrese",14,12],
 ["konya-sircali","Sırçalı Medrese",12,16],
 ["konya-mevlana","Mevlânâ Türbesi · Kubbe-i Hadrâ",8,8],
 ["amasya-fort","Harşena Kalesi",18,13],
 ["amasya-rock","Pontus Kral Kaya Mezarları · Doğu grubu",17,7],
 ["amasya-gok","Gökmedrese Camii ve bitişik türbe",13,13],
 ["amasya-bimar","Amasya Dârüşşifâsı",12,15],
 ["amasya-bayezid","II. Bayezid Camii ve külliye kanatları",20,15],
 ["amasya-burmali","Burmalı Minare Camii ve bitişik türbe",11,13]
];
export const siteIds=Object.freeze(records.map(([id])=>id));
export const siteNames=Object.freeze(Object.fromEntries(records.map(([id,name])=>[id,name])));
export const siteSizes=Object.freeze(Object.fromEntries(records.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
const sheets=[Y01,Y02,Y03,Y04,Y05,Y06,Y07];
export function createSite(T,id){
 const i=siteIds.indexOf(id);
 if(i<0)throw new RangeError('Tanımsız ek yapı '+id);
 const k=toolkit(T,getArchitectureAtlas(),13117+i*449),p=pieces(k);
 const sheet=sheets[Math.floor(i/6)];
 if(!sheet)throw new Error('Ek yapı henüz üretimde '+id);
 sheet(k,p)[id]();
 return k.finish(id,1,siteSizes[id]);
}
