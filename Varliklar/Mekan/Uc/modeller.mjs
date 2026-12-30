// U01, U02. Geç Bizans ve erken Osmanlı döneminden uç kaleleri ve kıyı yapıları.
import {getArchitectureAtlas} from '../modeller.mjs';
export {useArchitectureAtlas} from '../modeller.mjs';
import {toolkit} from '../geometri.mjs';
import {pieces} from '../parcalar.mjs';
import {historicParts} from '../Donem/parcalar.mjs';
import {europeanParts} from '../Avrupa/ortak.mjs';
import {coastParts} from '../Sahil/ortak.mjs';
import {frontierParts} from './ortak.mjs';
import {inland} from './karacahisar.mjs';
import {coast} from './gelibolu.mjs';

const entries=[
 ['karaca-gate','Karacahisar · Doğu Kapısı',13,8],
 ['karaca-cistern','Karacahisar · Sarnıç kesiti',18,6],
 ['karaca-street','Karacahisar · Kale içi sokak',13,16],
 ['belekoma','Belekoma Kalesi',18,13],
 ['bilecik-orhan','Bilecik Orhan Gazi Camii',15,11],
 ['edebali','Şeyh Edebali Zaviyesi ve Türbesi',17,10],
 ['cobankale','Çobankale · Yalakdere',18,14],
 ['gelibolu-breach','Gelibolu · Depremde yıkılan dış sur',15,9],
 ['gelibolu-castle','Gelibolu İç Kalesi',17,15],
 ['saruca-port','Saruca Paşa · Zincirli liman ağzı',18,11],
 ['gelibolu-yard','Gelibolu Tersanesi',18,15],
 ['gelibolu-mosque','Gelibolu Gazi Süleyman Paşa Camii',13,11]
];
export const siteIds=Object.freeze(entries.map(([id])=>id));
export const siteNames=Object.freeze(Object.fromEntries(entries.map(([id,name])=>[id,name])));
export const siteSizes=Object.freeze(Object.fromEntries(entries.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
export function createSite(T,id){
 const i=siteIds.indexOf(id);
 if(i<0)throw new RangeError('Tanımsız uç yapısı · '+id);
 const k=toolkit(T,getArchitectureAtlas(),412147+i*659);
 const p=pieces(k),h=historicParts(k,p),e=europeanParts(k,p,h),s=coastParts(k,p,h);
 const u=frontierParts(k,p,h,e,s);
 (i<6?inland:coast)(k,p,h,e,s,u)[id]();
 return k.finish(id,1,siteSizes[id]);
}
