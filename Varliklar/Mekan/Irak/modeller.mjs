// B01 pafta sırası. Oyun içi taban sınırları metre cinsindedir.
import {getArchitectureAtlas} from '../modeller.mjs';
export {useArchitectureAtlas} from '../modeller.mjs';
import {toolkit} from '../geometri.mjs';
import {pieces} from '../parcalar.mjs';
import {wastani,pontoon} from './gecit.mjs';
import {school,palace} from './avlu.mjs';
import {minaret,tomb} from './mukarnas.mjs';
const models=[
 ['bagdat-wastani','Bâbülvustânî • Horasan Kapısı',10,12,wastani],
 ['bagdat-mustansir','Mustansıriyye Medresesi',18,13,school],
 ['bagdat-palace','Abbâsî Sarayı adıyla anılan yapı',14,12,palace],
 ['bagdat-khulafa','Sûku’l-Gazel minaresi',6,6,minaret],
 ['bagdat-zumurrud','Zümrüd Hatun’a atfedilen türbe',8,8,tomb],
 ['bagdat-bridge','Dicle’nin yüzer köprüsü',5,20,pontoon]
];
export const siteIds=Object.freeze(models.map(([id])=>id));
export const siteNames=Object.freeze(Object.fromEntries(models.map(([id,name])=>[id,name])));
export const siteSizes=Object.freeze(Object.fromEntries(models.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
export function createSite(T,id){
 const i=siteIds.indexOf(id);
 if(i===-1)throw new RangeError('Tanımsız Irakeyn yapısı '+id);
 const k=toolkit(T,getArchitectureAtlas(),17803+i*463);
 models[i][4](k,pieces(k));
 return k.finish(id,1,siteSizes[id]);
}
