// Y07–10. Geometri, atlas açıkken de kapalıyken de aynı sırada kurulur.
// Kiliseler, rıhtımlar ve gemiler +Z yönüne bakar. Köprüler X boyunca uzanır.
import {getArchitectureAtlas} from '../../modeller.mjs';
export {useArchitectureAtlas} from '../../modeller.mjs';
import {toolkit} from '../../geometri.mjs';
import {pieces} from '../../parcalar.mjs';
import {historicParts} from '../../Donem/parcalar.mjs';
import {coastParts} from '../../Sahil/ortak.mjs';
import {europeanParts} from '../../Avrupa/ortak.mjs';
import {details} from '../../Kiyi/ortak.mjs';
import {landmarks} from './yapilar.mjs';
import {defenses} from './savunma.mjs';
import {harbor} from './iskele.mjs';
import {fleet} from './gemiler.mjs';

const entries=[
 ['euripus-church','Eğriboz · Dominiken Kilisesi',9.8,15.1,landmarks],
 ['euripus-bailo','Eğriboz · Bailo Binası',13.1,9.3,landmarks],
 ['euripus-crossing','Eğriboz · Evripos Köprüsü',19.8,5.8,harbor],
 ['euripus-gate','Eğriboz · Yukarı Kapı',13.7,5.6,defenses],
 ['euripus-quay','Eğriboz · Venedik İskelesi',6.7,11.6,harbor],
 ['euripus-pontoon','Eğriboz · Gemi Köprüsü',19.4,6.4,harbor],
 ['caffa-crisco','Kefe · Krisco Saat Kulesi',7.2,6.2,defenses],
 ['caffa-clement','Kefe · VI. Clemens Kulesi',7.3,6.8,defenses],
 ['caffa-constantine','Kefe · Aziz Konstantin Kulesi',7.7,7.7,defenses],
 ['caffa-dock','Kefe · Dok Kulesi',7.4,5.9,defenses],
 ['caffa-sarkis','Kefe · Surp Sarkis Kilisesi',8.1,11.5,landmarks],
 ['caffa-angels','Kefe · Başmelekler Kilisesi',8.7,12.1,landmarks],
 ['otranto-cathedral','Otranto · Santa Maria Annunziata',10.8,17.5,landmarks],
 ['otranto-pietro','Otranto · San Pietro',8.5,9.1,landmarks],
 ['otranto-castle','Otranto · Ortaçağ Kalesi',17.9,15.3,defenses],
 ['otranto-gate','Otranto · Kara Kapısı',11.3,10.3,defenses],
 ['otranto-quay','Otranto · Taş Rıhtım',9,12.4,harbor],
 ['otranto-breach','Otranto · Deniz Surundaki Gedik',13,5.8,defenses],
 ['preveza-bouka','Preveze · Buca Kalesi',17.6,14.5,defenses],
 ['preveza-battery','Preveze · Aktium İçin Önerilen Mevzi',13.1,10.1,defenses],
 ['preveza-quay','Preveze · Körfez İskelesi',6.5,12,harbor],
 ['preveza-bastarda','Preveze · Osmanlı Baştardası',9.3,19.8,fleet],
 ['preveza-fusta','Preveze · Fusta',8.1,14.5,fleet],
 ['preveza-galleon','Preveze · Venedik Kalyonu',9,17.5,fleet]
];
export const siteIds=Object.freeze(entries.map(([id])=>id));
export const siteNames=Object.freeze(Object.fromEntries(entries.map(([id,name])=>[id,name])));
export const siteSizes=Object.freeze(Object.fromEntries(entries.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
export function createSite(T,id,level=1){
 const slot=siteIds.indexOf(id);
 if(slot<0)throw new RangeError('Liman yapısı bulunamadı · '+id);
 const k=toolkit(T,getArchitectureAtlas(),127990+slot*311);
 const p=pieces(k),h=historicParts(k,p);
 const s=coastParts(k,p,h),e=europeanParts(k,p,h),a=details(k,p,h);
 entries[slot][4](k,p,h,s,e,a)[id](level);
 return k.finish(id,level,siteSizes[id])
}
