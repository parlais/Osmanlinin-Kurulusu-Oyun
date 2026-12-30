// Tuna paftaları. Ölçüler oyun sahnesi için metre, asıl büyüklükler olcek.mjs içinde.
import {getArchitectureAtlas} from '../modeller.mjs';
export {useArchitectureAtlas} from '../modeller.mjs';
import {toolkit} from '../geometri.mjs';
import {pieces} from '../parcalar.mjs';
import {historicParts} from '../Donem/parcalar.mjs';
import {europeanParts} from '../Avrupa/ortak.mjs';
import {N01} from './n01.mjs';
import {N02} from './n02.mjs';
import {N03} from './n03.mjs';

const entries=[
 ["belgrade-south-gate","Belgrad • Güney Kapısı",13,15],
 ["belgrade-east-gate","Aşağı Şehir • Doğu Kapısı",13,7],
 ["metropolitan-house","Belgrad • Metropolitlik Sarayı",13,11],
 ["jaksic","Jakšić Kulesi",10,6],
 ["fish-customs","Belgrad • Balık pazarı ve gümrük",12,10],
 ["military-quay","Belgrad • Askerî iskele",12,12],
 ["buda-damaged","Budin • Hasar gören sinagog",10,15],
 ["buda-john-gate","Budin • Aziz Yahya Kapısı",11,12],
 ["fehervar-gate","Budin • Fehérvár Kapısı",13,11],
 ["buda-rondella","Budin • Büyük Rondella",13,13],
 ["buda-fair","Budin • Kent pazarı",12,10],
 ["buda-northwest","Budin • Estergon Burcu",11,11],
 ["esztergom-ruin","Estergon • Katedralin kuşatma sonrası",13,19],
 ["stephen-chapel","Estergon • Aziz İstefanos Kilisesi",8,12],
 ["esztergom-gate","Estergon • Kalenin avlu girişi",14,13],
 ["sziget-south-gate","Zigetvar • Dış kale kapısı",15,11],
 ["sziget-town-gate","Zigetvar • Eski Şehir Kapısı",15,7],
 ["sziget-ashes","Zigetvar • Yanmış palanka",14,10]
];
export const siteIds=Object.freeze(entries.map(r=>r[0]));
export const siteNames=Object.freeze(Object.fromEntries(entries.map(([id,name])=>[id,name])));
export const siteSizes=Object.freeze(Object.fromEntries(entries.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
export function createSite(T,id,level=1,city=false){
 const i=siteIds.indexOf(id);
 if(i<0)throw new RangeError('Tarihî yapı bulunamadı · '+id);
 const k=toolkit(T,getArchitectureAtlas(),164712+i*797),p=pieces(k);
 const h=historicParts(k,p),e=europeanParts(k,p,h);
 const draw=[N01,N02,N03][Math.floor(i/6)];
 const build=draw(k,p,h,e)[i%6];
 // Kentte duvarları planın kendi kırık hattı kurar.
 if(id==='jaksic'&&city)build(false);else build();
 return k.finish(id,1,siteSizes[id])
}
