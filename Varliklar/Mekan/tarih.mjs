// Her modelin paftası, gözü, taban ölçüsü ve üreticisi tek yerde.
import {periods,phaseCount} from './evreler.mjs';
import * as base from './Donem/modeller.mjs';
import * as more from './Ek/modeller.mjs';
import * as europe from './Avrupa/modeller.mjs';
import * as coast from './Sahil/modeller.mjs';
import * as frontier from './Uc/modeller.mjs';
import * as iraq from './Irak/modeller.mjs';
import * as central from './Orta/modeller.mjs';
import * as rumelia from './Rumeli/modeller.mjs';
import * as sieges from './Kusatma/modeller.mjs';
import * as capital from './Payitaht/modeller.mjs';
import * as danube from './Tuna/modeller.mjs';
import * as east from './Dogu/modeller.mjs';
import * as isles from './Kiyi/modeller.mjs';
import * as thrace from './Trakya/modeller.mjs';
import * as balkan from './Yeni/Balkan/modeller.mjs';
import * as anatolia from './Yeni/Anadolu/modeller.mjs';
import * as ports from './Yeni/Liman/modeller.mjs';
import * as balkans from './Son/Balkan/modeller.mjs';
import * as harbors from './Son/Liman/modeller.mjs';
import * as inlandFinal from './Son/Anadolu/modeller.mjs';
import * as south from './Son/Guney/modeller.mjs';
const makers=new Map();
const libraries=[
 [base,'Donem/Referanslar/D'],[more,'Ek/Referanslar/Y'],[europe,'Avrupa/Referanslar/A'],
 [coast,'Sahil/Referanslar/L'],[frontier,'Uc/Referanslar/U'],[iraq,'Irak/Referanslar/B'],
 [sieges,'Kusatma/Referanslar/K'],[central,'Orta/Referanslar/A'],[rumelia,'Rumeli/Referanslar/R'],
 [capital,'Payitaht/Referanslar/I'],[danube,'Tuna/Referanslar/N'],
 [east,'Dogu/Referanslar/G'],[isles,'Kiyi/Referanslar/C'],[thrace,'Trakya/Referanslar/T'],
 [anatolia,'Yeni/Referanslar/Y'],[balkan,'Yeni/Referanslar/Y',5],[ports,'Yeni/Referanslar/Y',7],
 [balkans,'Son/Referanslar/S',1],
 [harbors,'Son/Referanslar/S',9],
 [inlandFinal,'Son/Referanslar/S',5],
 [south,'Son/Referanslar/S',13]
];
export const monuments=libraries.flatMap(([set,dir,first=1])=>set.siteIds.map((id,i)=>{
 if(makers.has(id))throw Error('Yinelenen tarihî yapı · '+id);
 makers.set(id,set.createSite);
 const file='Mekan/'+dir+String(first+Math.floor(i/6)).padStart(2,'0')+'.png';
 return {id,name:set.siteNames[id],category:'donem',dimensions:set.siteSizes[id],group:'Dönem mimarisi',landmark:true,references:[file],slot:i%6+1}
}));
export const sites=new Set(makers.keys());
export function createMonument(T,id,level=1){
 const fn=makers.get(id);
 if(!fn)throw new RangeError('Tanımsız tarihî yapı · '+id);
 if(!Number.isInteger(level)||level<1||level>phaseCount(id))throw new RangeError('Tanımsız dönem · '+id+' · '+level);
 const o=fn(T,id,level);
 if(periods[id])Object.assign(o.userData,{level,phase:periods[id].names[level-1],note:periods[id].note});
 return o
}
