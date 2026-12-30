import {getArchitectureAtlas} from '../../modeller.mjs';
export {useArchitectureAtlas} from '../../modeller.mjs';
import {toolkit} from '../../geometri.mjs';
import {pieces} from '../../parcalar.mjs';
import {historicParts} from '../../Donem/parcalar.mjs';
import {siteIds,siteSizes} from './adlar.mjs';
export {siteIds,siteNames,siteSizes} from './adlar.mjs';
import {details} from './ayrinti.mjs';
import {savunma} from './savunma.mjs';
import {ibadet} from './ibadet.mjs';
import {doga} from './doga.mjs';
import {islik} from './islik.mjs';
import {kaya} from './kaya.mjs';
const makers=[savunma,savunma,ibadet,savunma,savunma,ibadet,islik,doga,doga,savunma,doga,ibadet,savunma,savunma,kaya,savunma,savunma,islik,savunma,ibadet,ibadet,savunma,kaya,doga];
export function createSite(T,id){
 const slot=siteIds.indexOf(id);
 if(slot<0)throw new RangeError('Balkan modeli bulunamadı · '+id);
 const k=toolkit(T,getArchitectureAtlas(),531491+slot*179),p=pieces(k),h=historicParts(k,p);
 makers[slot](k,p,h,details(k,p,h))[id]();
 return k.finish(id,1,siteSizes[id])
}
