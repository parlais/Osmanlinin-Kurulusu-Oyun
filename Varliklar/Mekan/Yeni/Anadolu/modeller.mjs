// Y01–Y04. Paftalardaki altılı sıralar adlar.mjs ile aynı sıradadır.
import {getArchitectureAtlas} from '../../modeller.mjs';
export {useArchitectureAtlas} from '../../modeller.mjs';
import {toolkit} from '../../geometri.mjs';
import {pieces} from '../../parcalar.mjs';
import {historicParts} from '../../Donem/parcalar.mjs';
import {siteIds,siteNames,siteSizes} from './adlar.mjs';
export {siteIds,siteNames,siteSizes};
import {masonry} from './ortak.mjs';
import {fortifications} from './hisar.mjs';
import {kutahya} from './kutahya.mjs';
import {manisa} from './manisa.mjs';
import {sivas} from './sivas.mjs';
import {yenisehir} from './yenisehir.mjs';

const sheets=[kutahya,manisa,sivas,yenisehir];
export function createSite(T,id){
 const i=siteIds.indexOf(id);
 if(i<0)throw new RangeError('Anadolu yapısı bulunamadı · '+id);
 const k=toolkit(T,getArchitectureAtlas(),705849+149*i);
 const p=pieces(k),h=historicParts(k,p),a=masonry(k,p,h);
 const f=fortifications(k,p,h,a);
 sheets[Math.floor(i/6)](k,p,h,a,f)[id.substring(id.indexOf('-')+1)]();
 return k.finish(id,1,siteSizes[id]);
}
