// Y05 ve Y06, her sırada soldan sağa üç örnek. Buradaki ölçüler oyun birimi.
import {getArchitectureAtlas} from '../../modeller.mjs';
export {useArchitectureAtlas} from '../../modeller.mjs';
import {toolkit} from '../../geometri.mjs';
import {pieces} from '../../parcalar.mjs';
import {historicParts} from '../../Donem/parcalar.mjs';
import {forts} from './kaleler.mjs';
import {churches} from './kiliseler.mjs';
import {quay} from './rihtim.mjs';
import {wagons} from './arabalar.mjs';
import {fields} from './ova.mjs';

const entries=[
 ['nikopol-castle','Niğbolu · Tepe Kalesi',20,18.4,forts],
 ['turnu-tower','Turnu · Hendekli Ana Kule',15,15,forts],
 ['nikopol-peter','Niğbolu · Aziz Petrus ve Pavlus Kilisesi',7.8,11.3,churches],
 ['kosova-gracanica','Kosova · Graçaniça Manastırı Kilisesi',10,15,churches],
 ['varna-castle','Varna · Kaleiçi ve İç Kale',19,20,forts],
 ['varna-galata','Varna · Galata Taş Rıhtımı',17.8,7.4,quay],
 ['nikopol-stakes','Niğbolu · Kazık Engeli',10,4.2,fields],
 ['kosova-wagon','Kosova · Toplu Savaş Arabası',5.4,3.3,wagons],
 ['varna-tabur','Varna · Arabalarla Kurulan Tabur',11,3.5,wagons],
 ['varna-mound','Varna · Trak Höyüğü',11.6,9.8,fields],
 ['mohac-church','Mohaç · Nagymajsa Kilisesi',7.6,12.5,churches],
 ['balkan-reeds','Rumeli · Ova Sazlığı',6,5,fields]
];
export const siteIds=Object.freeze(entries.map(r=>r[0]));
export const siteNames=Object.freeze(Object.fromEntries(entries.map(([id,name])=>[id,name])));
export const siteSizes=Object.freeze(Object.fromEntries(entries.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
export function createSite(T,id){
 const slot=siteIds.indexOf(id);
 if(slot<0)throw new RangeError('Rumeli modeli bulunamadı · '+id);
 const k=toolkit(T,getArchitectureAtlas(),398810+slot*113);
 const p=pieces(k),h=historicParts(k,p);
 entries[slot][4](k,p,h)[id]();
 return k.finish(id,1,siteSizes[id])
}
