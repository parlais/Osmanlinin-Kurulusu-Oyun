// K01–02. Malta 1565 ve Zigetvar 1566.
import {getArchitectureAtlas} from '../modeller.mjs';
export {useArchitectureAtlas} from '../modeller.mjs';
import {toolkit} from '../geometri.mjs';
import {pieces} from '../parcalar.mjs';
import {historicParts} from '../Donem/parcalar.mjs';
import {europeanParts} from '../Avrupa/ortak.mjs';
import {coastParts} from '../Sahil/ortak.mjs';
import {frontierParts} from '../Uc/ortak.mjs';
import {malta} from './malta.mjs';
import {sziget} from './zigetvar.mjs';

const entries=[
 ['st-elmo','Malta · Saint Elmo Kalesi',19,20],
 ['st-angelo','Birgu · Saint Angelo Kalesi',14,20],
 ['st-michael','Senglea · Saint Michael Kalesi',15,14],
 ['castile-post','Birgu · Kastilya Mevzisi',15,14],
 ['birgu-auberge','Birgu · Fransa Hanı',11,10],
 ['birgu-hospital','Birgu · Şövalye Hastanesi',11,19],
 ['sziget-tower','Zigetvar · Saat Kulesi ve Eski Kale',16,12],
 ['sziget-manor','Zigetvar · Kaptan Konağı',12,12],
 ['sziget-gate','Zigetvar · İç Kale Kapısı',16,13],
 ['sziget-bridge','Zigetvar · Kazıklı Ahşap Köprü',8,20],
 ['sziget-palisade','Zigetvar · Güneydoğu Tabyası',15,13],
 ['sziget-battery','Zigetvar · Osmanlı Kuşatma Topları',12,10]
];
export const siteIds=Object.freeze(entries.map(([id])=>id));
export const siteNames=Object.freeze(Object.fromEntries(entries.map(([id,name])=>[id,name])));
export const siteSizes=Object.freeze(Object.fromEntries(entries.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
export function createSite(T,id){
 const i=siteIds.indexOf(id);
 if(i<0)throw new RangeError('Tanımsız kuşatma yapısı · '+id);
 const k=toolkit(T,getArchitectureAtlas(),544211+i*337);
 const p=pieces(k),h=historicParts(k,p),e=europeanParts(k,p,h),s=coastParts(k,p,h);
 const u=frontierParts(k,p,h,e,s);
 (i<6?malta:sziget)(k,p,h,e,s,u)[id]();
 return k.finish(id,1,siteSizes[id]);
}
