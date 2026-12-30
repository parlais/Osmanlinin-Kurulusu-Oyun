// Sabit tohum, aynı pafta sırası ve iki malzeme grubu.
import {getArchitectureAtlas} from '../../modeller.mjs';
export {useArchitectureAtlas} from '../../modeller.mjs';
import {toolkit} from '../../geometri.mjs';
import {pieces} from '../../parcalar.mjs';
import {historicParts} from '../../Donem/parcalar.mjs';
import {masonry} from '../../Yeni/Anadolu/ortak.mjs';
import {siteIds,siteNames,siteSizes} from './adlar.mjs';
import {details} from './detay.mjs';
import {beysehir} from './beysehir.mjs';
import {uc} from './uc.mjs';
import {adana} from './adana.mjs';
import {sefer} from './sefer.mjs';
export {siteIds,siteNames,siteSizes};
const sheets=[beysehir,uc,adana,sefer];
export function createSite(T,id){
 const i=siteIds.indexOf(id);
 if(i<0)throw new RangeError('Tanınmayan Anadolu varlığı · '+id);
 const k=toolkit(T,getArchitectureAtlas(),281599+347*i);
 const p=pieces(k),h=historicParts(k,p),a=masonry(k,p,h);
 const d=details(k,p,h,a);
 sheets[Math.floor(i/6)](k,p,h,a,d)[i%6]();
 return k.finish(id,1,siteSizes[id]);
}
