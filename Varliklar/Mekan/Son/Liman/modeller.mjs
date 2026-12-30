// S09–12. Geometri, atlas açıkken de kapalıyken de aynı sırada kurulur.
// İbadet yapılarının girişleri, tersanelerin ve rıhtımların deniz yüzü +Z.
import {getArchitectureAtlas} from '../../modeller.mjs';
export {useArchitectureAtlas} from '../../modeller.mjs';
import {toolkit} from '../../geometri.mjs';
import {pieces} from '../../parcalar.mjs';
import {historicParts} from '../../Donem/parcalar.mjs';
import {coastParts} from '../../Sahil/ortak.mjs';
import {europeanParts} from '../../Avrupa/ortak.mjs';
import {details} from '../../Kiyi/ortak.mjs';
import {sinopEphesus} from './karadeniz.mjs';
import {smyrnaCorinth} from './ege.mjs';
import {messinia} from './mora.mjs';
import {danube} from './tuna.mjs';

const entries=[
 ['sinop-slip','Sinop · İçkale Tersanesi',13.3,18.6,sinopEphesus],
 ['sinop-alaeddin','Sinop · Alâeddin Camii',15.9,16.7,sinopEphesus],
 ['sinop-pervane','Sinop · Pervane Medresesi',11.7,16.4,sinopEphesus],
 ['ayasuluk-castle','Ayasuluk · İç Kale',14.7,19.4,sinopEphesus],
 ['ayasuluk-isa','Ayasuluk · İsa Bey Camii',14.9,18.2,sinopEphesus],
 ['ayasuluk-harbor','Ayasuluk · Çanakgöl İskelesi',10.8,16.6,sinopEphesus],
 ['smyrna-hisar','İzmir · Liman Kalesi',16.3,14.7,smyrnaCorinth],
 ['smyrna-cistern','İzmir · Kadifekale Sarnıcı',12.8,16.4,smyrnaCorinth],
 ['smyrna-yard','İzmir · Kalafat Kızağı',10.5,17.8,smyrnaCorinth],
 ['acrocorinth-gate','Gördüs · İkinci Kapı',13.2,9.2,smyrnaCorinth],
 ['acrocorinth-tower','Gördüs · Güneybatı Kulesi',10.8,9.8,smyrnaCorinth],
 ['acrocorinth-peirene','Gördüs · Yukarı Peirene',9.2,12.6,smyrnaCorinth],
 ['methoni-bembo','Modon · Bembo Burcu',13.1,10.5,messinia],
 ['methoni-seagate','Modon · Deniz Kapısı',13.7,8.4,messinia],
 ['methoni-john','Modon · Aziz Yuhanna Katedrali',9.4,14.3,messinia],
 ['koroni-gate','Koron · Kuzey Kapısı',13.5,10.4,messinia],
 ['koroni-mary','Koron · Meryem Ana Katedrali',10.1,14.6,messinia],
 ['koroni-borgo','Koron · Liman Mahallesi',13.7,10.2,messinia],
 ['chilia-citadel','Kili · İç Kale',13.1,12.1,danube],
 ['chilia-watergate','Kili · Su Kapısı',12.7,9.3,danube],
 ['chilia-landing','Kili · Tuna İkmal İskelesi',11.1,14.8,danube],
 ['akkerman-citadel','Akkirman · İç Kale',14.4,14.4,danube],
 ['akkerman-gate','Akkirman · Büyük Kapı',12.8,11.9,danube],
 ['akkerman-middle','Akkirman · Orta Kapı',12.4,7.5,danube]
];
export const siteIds=Object.freeze(entries.map(([id])=>id));
export const siteNames=Object.freeze(Object.fromEntries(entries.map(([id,name])=>[id,name])));
export const siteSizes=Object.freeze(Object.fromEntries(entries.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
export function createSite(T,id,level=1){
 const slot=siteIds.indexOf(id);
 if(slot<0)throw new RangeError('Liman yapısı bulunamadı · '+id);
 const k=toolkit(T,getArchitectureAtlas(),536213+slot*311);
 const p=pieces(k),h=historicParts(k,p);
 const s=coastParts(k,p,h),e=europeanParts(k,p,h),a=details(k,p,h);
 entries[slot][4](k,p,h,s,e,a)[id](level);
 return k.finish(id,level,siteSizes[id])
}
