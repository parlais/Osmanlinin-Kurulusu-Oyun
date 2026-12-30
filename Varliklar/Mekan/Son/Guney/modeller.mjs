// S13–15, her paftada soldan sağa altı görünüm. +Z giriş cephesidir.
import {getArchitectureAtlas} from '../../modeller.mjs';
export {useArchitectureAtlas} from '../../modeller.mjs';
import {toolkit} from '../../geometri.mjs';
import {pieces} from '../../parcalar.mjs';
import {historicParts} from '../../Donem/parcalar.mjs';
import {masonry} from '../../Yeni/Anadolu/ortak.mjs';
import {siteIds,siteNames,siteSizes} from './adlar.mjs';
import {syrian} from './ortak.mjs';
import {damascus} from './sam.mjs';
import {aleppo} from './halep.mjs';
import {provisions} from './menzil.mjs';
export {siteIds,siteNames,siteSizes};

const sheets=[damascus,aleppo,provisions];
export function createSite(T,id){
 const i=siteIds.indexOf(id);
 if(i<0)throw new RangeError('Bilinmeyen sefer yapısı · '+id);
 const k=toolkit(T,getArchitectureAtlas(),597860+i*581);
 const p=pieces(k),h=historicParts(k,p),m=masonry(k,p,h);
 const group=sheets[Math.floor(i/6)];
 group(k,p,h,m,syrian(k,p,h,m))[i%6]();
 const result=k.finish(id,1,siteSizes[id]);
 result.userData.sheet='S'+(13+Math.floor(i/6));
 result.userData.slot=i%6+1;
 return result
}
