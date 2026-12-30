// R01–R02. Filibe, Sofya ve Estergon.
import {getArchitectureAtlas} from '../modeller.mjs';
export {useArchitectureAtlas} from '../modeller.mjs';
import {toolkit} from '../geometri.mjs';
import {pieces} from '../parcalar.mjs';
import {historicParts} from '../Donem/parcalar.mjs';
import {europeanParts} from '../Avrupa/ortak.mjs';
import {coastParts} from '../Sahil/ortak.mjs';
import {frontierParts} from '../Uc/ortak.mjs';
import {rumeliParts} from './ortak.mjs';
import {filibe} from './filibe.mjs';
import {sofya} from './sofya.mjs';
import {estergon} from './estergon.mjs';

const entries=[
 ['plovdiv-nebet','Filibe · Nebet Tepe İç Kalesi',17,14],
 ['plovdiv-hisar','Filibe · Hisar Kapı',12,7],
 ['plovdiv-dzhumaya','Filibe · Hudâvendigâr Camii',13,16],
 ['plovdiv-imaret','Filibe · Şehâbeddin Paşa İmaret Camii',14,13],
 ['sofia-george','Sofya · Aziz Georgi Rotondası',9,10],
 ['sofia-sophia','Sofya · Ayasofya Bazilikası',13,17],
 ['sofia-gate','Sofya · Sredets Doğu Kapısı',16,11],
 ['sofia-buyuk','Sofya · Büyük Cami',14,15],
 ['esztergom-palace','Estergon · Başpiskoposluk Sarayı',17,13],
 ['esztergom-adalbert','Estergon · Aziz Adalbert Katedrali',14,19],
 ['esztergom-water','Estergon · Verpec Kulesi ve Tuna Kapısı',15,12],
 ['esztergom-buda','Estergon · Budin Kapısı Burcu',15,11]
];
export const siteIds=Object.freeze(entries.map(([id])=>id));
export const siteNames=Object.freeze(Object.fromEntries(entries.map(([id,name])=>[id,name])));
export const siteSizes=Object.freeze(Object.fromEntries(entries.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
export function createSite(T,id){
 const i=siteIds.indexOf(id);
 if(i<0)throw new RangeError('Tanımsız Rumeli yapısı · '+id);
 const k=toolkit(T,getArchitectureAtlas(),865792+i*573);
 const p=pieces(k),h=historicParts(k,p),e=europeanParts(k,p,h),s=coastParts(k,p,h);
 const u=frontierParts(k,p,h,e,s);
 const r=rumeliParts(k,p,h,e,s,u);
 (i<4?filibe:i<8?sofya:estergon)(k,p,h,e,s,u,r)[id]();
 return k.finish(id,1,siteSizes[id]);
}
