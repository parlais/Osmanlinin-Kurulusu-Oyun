// A01 · 1402 Ankara kesitindeki anıt simgeleri, okuma sırasıyla.
import {getArchitectureAtlas} from '../modeller.mjs';
export {useArchitectureAtlas} from '../modeller.mjs';
import {toolkit} from '../geometri.mjs';
import {pieces} from '../parcalar.mjs';
import {akkale,zindan,akkopru} from './kale.mjs';
import {arslan,ahi,augustus} from './mabet.mjs';
const models=[
 ['ankara-akkale','Akkale · İç kalenin başburcu',13,11,akkale],
 ['ankara-zindan','Parmak Kapı ve Zindan Kapı',12,10,zindan],
 ['ankara-akkopru','Akköprü · Çubuk suyu',4,23,akkopru],
 ['ankara-arslan','Arslanhane · Ahî Şerafeddin Camii',12,14,arslan],
 ['ankara-ahi','Ahî Şerafeddin Türbesi',6,6,ahi],
 ['ankara-augustus','Augustus Tapınağı · Kilise evresi',10,15,augustus]
];
export const siteIds=Object.freeze(models.map(([id])=>id));
export const siteNames=Object.freeze(Object.fromEntries(models.map(([id,name])=>[id,name])));
export const siteSizes=Object.freeze(Object.fromEntries(models.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
export function createSite(T,id){
 const i=siteIds.indexOf(id);
 if(i<0)throw new RangeError('Tanımsız Ankara yapısı '+id);
 const k=toolkit(T,getArchitectureAtlas(),30017+i*199);
 models[i][4](k,pieces(k));
 return k.finish(id,1,siteSizes[id]);
}
