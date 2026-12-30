// L01–03, her pafta soldan sağa üst ve alt sırada üçer yapı.
import {getArchitectureAtlas} from '../modeller.mjs';
export {useArchitectureAtlas} from '../modeller.mjs';
import {toolkit} from '../geometri.mjs';
import {pieces} from '../parcalar.mjs';
import {historicParts} from '../Donem/parcalar.mjs';
import {europeanParts} from '../Avrupa/ortak.mjs';
import {coastParts} from './ortak.mjs';
import {rhodes} from './rodos.mjs';
import {thessaloniki} from './selanik.mjs';
import {buda} from './budin.mjs';

const entries=[
 ['rhodes-palace','Rodos Büyük Üstatlar Sarayı',17,17],
 ['marine-gate','Rodos Deniz Kapısı',13,6],
 ['st-nicholas','Aziz Nikola Kalesi',13,13],
 ['rhodes-castle-church','Kale Meryem Ana Kilisesi',11,15],
 ['rhodes-hospital','Şövalyeler Hastanesi',17,18],
 ['amboise-gate','Amboise Kapısı ve taş köprü',17,17],
 ['heptapyrgion','Selanik İç Kalesi · Heptapyrgion',18,15],
 ['thess-rotunda','Selanik Rotondası',12,14],
 ['galerius-arch','Galerius Kemeri',14,6],
 ['thess-sophia','Selanik Ayasofyası',13,15],
 ['hagios-demetrios','Aziz Demetrios Bazilikası',12,19],
 ['thess-apostles','Kutsal Havariler Kilisesi',11,13],
 ['buda-palace','Budin Kraliyet Sarayı',19,20],
 ['buda-matthias','Meryem Ana Kilisesi · Mátyás',12,17],
 ['buda-magdalene','Mecdelli Meryem Kilisesi',10,18],
 ['buda-dominican','Aziz Nikola Dominiken Manastırı',17,17],
 ['buda-saturday-gate','Cumartesi Kapısı · Szombat',15,6],
 ['buda-synagogue','Budin Büyük Sinagogu',10,14]
];
const sheets=[rhodes,thessaloniki,buda];
export const siteIds=Object.freeze(entries.map(([id])=>id));
export const siteNames=Object.freeze(Object.fromEntries(entries.map(([id,name])=>[id,name])));
export const siteSizes=Object.freeze(Object.fromEntries(entries.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
export function createSite(T,id,level=1){
 const i=siteIds.indexOf(id);
 if(i<0)throw new RangeError('Tanımsız sahil yapısı · '+id);
 const k=toolkit(T,getArchitectureAtlas(),829477+i*521);
 const p=pieces(k),h=historicParts(k,p),e=europeanParts(k,p,h),s=coastParts(k,p,h);
 if(level===2&&['buda-matthias','buda-dominican'].includes(id)){e.crosses=()=>{};e.converted=true}
 sheets[Math.floor(i/6)](k,p,h,e,s)[id]();
 return k.finish(id,1,siteSizes[id]);
}
