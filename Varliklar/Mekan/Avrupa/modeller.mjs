// A01 ve A02. Temel oyun ile aynı metre, doku ve yön kuralları.
import {getArchitectureAtlas} from '../modeller.mjs';
export {useArchitectureAtlas} from '../modeller.mjs';
import {toolkit} from '../geometri.mjs';
import {pieces} from '../parcalar.mjs';
import {historicParts} from '../Donem/parcalar.mjs';
import {europeanParts} from './ortak.mjs';
import {belgrade} from './belgrad.mjs';
import {vienna} from './viyana.mjs';

const entries=[
 ['despot-gate','Despot Kapısı ve Dizdar Kulesi',13,11],
 ['zindan-gate','Zindan Kapı · Belgrad',14,14],
 ['nebojsa','Belgrad Liman Kulesi · Nebojša',7,7],
 ['despot-castle','Belgrad İç Kalesi · Despot Sarayı',20,17],
 ['belgrade-church','Meryem Ana Metropolit Kilisesi',11,15],
 ['danube-port','Tuna limanı · dış rıhtım',17,16],
 ['stephansdom','Aziz Stefan Katedrali · Stephansdom',15,20],
 ['hofburg','Hofburg · Eski iç avlu',18,18],
 ['karntnertor','Kärntnertor · Viyana',16,12],
 ['schottentor','Schottentor · Viyana',14,7],
 ['schottenkirche','İskoç Manastırı Kilisesi · Schottenkirche',12,19],
 ['ruprechtskirche','Aziz Ruprecht Kilisesi',10,13]
];
export const siteIds=Object.freeze(entries.map(r=>r[0]));
export const siteNames=Object.freeze(Object.fromEntries(entries.map(([id,n])=>[id,n])));
export const siteSizes=Object.freeze(Object.fromEntries(entries.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
export function createSite(T,id,level=1){
 const i=siteIds.indexOf(id);
 if(i<0)throw new RangeError('Avrupa yapısı bulunamadı · '+id);
 const k=toolkit(T,getArchitectureAtlas(),746531+i*797),p=pieces(k);
 const h=historicParts(k,p),e=europeanParts(k,p,h);
 if(level===2&&['belgrade-church'].includes(id)){e.crosses=()=>{};e.converted=true}
 (i<6?belgrade:vienna)(k,p,h,e)[id]();
 return k.finish(id,1,siteSizes[id])
}
