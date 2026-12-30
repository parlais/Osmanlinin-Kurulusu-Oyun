// T01–T04. Oyun birimleri ile maket metreleri ayrı tutulur.
import {getArchitectureAtlas} from '../modeller.mjs';
export {useArchitectureAtlas} from '../modeller.mjs';
import {toolkit} from '../geometri.mjs';
import {pieces} from '../parcalar.mjs';
import {historicParts} from '../Donem/parcalar.mjs';
import {coastParts} from '../Sahil/ortak.mjs';
import {craft} from './ortak.mjs';
import {basilicas} from './selanik.mjs';
import {forts} from './surlar.mjs';
import {edirne} from './edirne.mjs';
import {towns} from './kentler.mjs';

const entries=[
 ['thess-acheiro','Selanik · Acheiropoietos Bazilikası',11,18],
 ['thess-chalkeon','Selanik · Bakırcılar Kilisesi',10,14],
 ['thess-orphanos','Selanik · Aziz Nikolaos Orfanos Kilisesi',10,15],
 ['thess-vlatadon','Selanik · Vlatadon Ana Kilisesi',11,14],
 ['thess-bath','Selanik · Yukarı Kent Hamamı',10,13],
 ['thess-eskicuma','Selanik · Eskicuma Camii',11,18],
 ['thess-anna-gate','Selanik · Anna Paleologina Kapısı',11,4],
 ['thess-golden-gate','Selanik · Vardar Kapısı',14,6],
 ['thess-east-gate','Selanik · Kalamaria Kapısı',13,7],
 ['thess-upper-gate','Selanik · Üst Cadde Kapıları',12,7],
 ['thess-sea-tower','Selanik · Deniz Suru Köşe Kulesi',11,11],
 ['thess-mole-port','Selanik · Tseremboulon Mendireği',8,19],
 ['edirne-first-site','Edirne · İlk Sarayın İnşaatı',15,17],
 ['edirne-old-site','Edirne · Eski Cami İnşaatı',15,15],
 ['edirne-sahmelek','Edirne · Şah Melek Paşa Mescidi',10,13],
 ['edirne-beylerbeyi','Edirne · Beylerbeyi Camii',14,15],
 ['edirne-hadis','Edirne · Dârülhadis Camii',13,15],
 ['edirne-three-site','Edirne · Üç Şerefeli Camii İnşaatı',18,18],
 ['edirne-topkapi','Edirne · Topkapı Hamamı',13,17],
 ['gelibolu-azeb','Gelibolu · Azebler Namazgâhı',12,13],
 ['plovdiv-nebet-ruin','Filibe · Nebet Tepe Kalıntıları',17,14],
 ['plovdiv-bridge','Filibe · Lala Şâhin Köprüsü Güney Başı',7,19],
 ['plovdiv-bazaar','Filibe · Muradiye Çarşısı',14,16],
 ['trabzon-atik','Trabzon · Câmi-i Atîk',11,13]
];
export const siteIds=Object.freeze(entries.map(r=>r[0]));
export const siteNames=Object.freeze(Object.fromEntries(entries.map(([id,n])=>[id,n])));
export const siteSizes=Object.freeze(Object.fromEntries(entries.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
export function createSite(T,id){
 const i=siteIds.indexOf(id);
 if(i<0)throw new RangeError('Trakya ve Karadeniz yapısı bulunamadı · '+id);
 const k=toolkit(T,getArchitectureAtlas(),343311+(i===5?0:i)*113);
 const p=pieces(k),h=historicParts(k,p),s=coastParts(k,p,h);
 const group=[basilicas,forts,edirne,towns][Math.floor(i/6)];
 group(k,p,h,s,craft(k,p,h,s))[id]();
 return k.finish(id,1,siteSizes[id])
}
