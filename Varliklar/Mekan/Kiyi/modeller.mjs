// C01–C04. Dizideki sıra paftaların soldan sağa, yukarıdan aşağı sırasıdır.
import {getArchitectureAtlas} from '../modeller.mjs';
export {useArchitectureAtlas} from '../modeller.mjs';
import {toolkit} from '../geometri.mjs';
import {pieces} from '../parcalar.mjs';
import {historicParts} from '../Donem/parcalar.mjs';
import {europeanParts} from '../Avrupa/ortak.mjs';
import {coastParts} from '../Sahil/ortak.mjs';
import {details} from './ortak.mjs';
import {rhodes} from './rodos.mjs';
import {malta} from './malta.mjs';
import {vienna} from './viyana.mjs';
import {sofia} from './sofya.mjs';

const entries=[
 ['rhodes-naillac','Rodos · Naillac Kulesi',8,10],
 ['rhodes-angel','Rodos · Melek Kulesi',9,11],
 ['rhodes-john-gate','Rodos · Aziz Yahya Kapısı',15,11],
 ['rhodes-catherine-gate','Rodos · Azize Katerina Kapısı',10,5],
 ['rhodes-hospice','Rodos · Azize Katerina Misafirhanesi',13,9],
 ['rhodes-borgo','Rodos · Santa Maria del Borgo',11,16],
 ['rhodes-mills','Rodos · Değirmenler Mendireği',6,19],
 ['rhodes-hospital-site','Rodos · Büyük Hastane İnşaatı',17,18],
 ['malta-elmo-ruin','Malta · Kuşatma Sonunda Saint Elmo',19,20],
 ['malta-lawrenz','Birgu · San Lawrenz Kilisesi',9,12],
 ['malta-postmill','Senglea · Değirmenler Tepesi',10,10],
 ['malta-guiral','Birgu · De Guiral Bataryası',15,7],
 ['vienna-stuben-gate','Viyana · Stubentor',12,6],
 ['vienna-widmer-gate','Viyana · Widmertor',14,7],
 ['vienna-roter-gate','Viyana · Kızıl Kule',7,11],
 ['vienna-maria','Viyana · Kıyıdaki Meryem Kilisesi',8,18],
 ['vienna-minoriten','Viyana · Minoritenkirche',14,16],
 ['vienna-hoher','Viyana · Hoher Markt',13,10],
 ['sofia-west-gate','Sofya · Batı Kapısı',16,8],
 ['sofia-cardo-gate','Sofya · Kuzey ve Güney Geçitleri',11,4],
 ['sofia-triangle','Sofya · Üçgen Kule',10,6],
 ['sofia-round','Sofya · Kuzeydoğu Köşe Kulesi',10,8],
 ['sofia-petka','Sofya · Semerciler Azize Petka Kilisesi',6,12],
 ['vienna-neuer','Viyana · Neuer Markt',13,10]
];
export const siteIds=Object.freeze(entries.map(([id])=>id));
export const siteNames=Object.freeze(Object.fromEntries(entries.map(([id,name])=>[id,name])));
export const siteSizes=Object.freeze(Object.fromEntries(entries.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
export function createSite(T,id){
 const i=siteIds.indexOf(id);
 if(i<0)throw new RangeError('Tanımsız tarihî yapı · '+id);
 const k=toolkit(T,getArchitectureAtlas(),68507+i*337),p=pieces(k);
 const h=historicParts(k,p),e=europeanParts(k,p,h),s=coastParts(k,p,h);
 const a=details(k,p,h);
 const build=i<8?rhodes:i<12?malta:i<18||i===23?vienna:sofia;
 build(k,p,h,e,s,a)[id]();
 return k.finish(id,1,siteSizes[id]);
}
