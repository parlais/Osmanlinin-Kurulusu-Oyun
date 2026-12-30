// Sıra, M01–M08 referans paftalarının soldan sağa okuma sırasıdır.
import {toolkit} from './geometri.mjs';
import {pieces} from './parcalar.mjs';
import {settlement} from './yerleske.mjs';
import {city} from './sehir.mjs';
import {surroundings} from './cevre.mjs';
import {landmarks} from './anitlar.mjs';
import {completeFacade} from './cephe.mjs';
export const buildingSizes=Object.freeze({
 market:[8,6],barn:[7,6],drill:[9,7],forge:[7,6],inn:[12,10],mill:[8,7],
 stable:[9,6],watchtower:[5,5],bazaar:[12,9],imaret:[10,8],loom:[7,6],school:[12,10],
 dock:[8,10],fort:[12,8],shipyard:[12,12],library:[9,8],foundry:[10,8],aqueduct:[12,3],
 house:[6,5],'house-bursa':[7,6],'house-iznik':[6,5],wall:[8,2],tower:[4,4],gate:[10,4],
 tent:[7,6],bridge:[5,10],well:[3,3],mosque:[10,9],bath:[9,7],fountain:[4,3],
 town:[8,7],pass:[10,5],camp:[9,7],bakery:[6,5],warehouse:[8,6],'house-izmit':[6,5],
 'bursa-citadel':[12,8],'iznik-gate':[10,4],'izmit-castle':[12,8],'edirne-bridge':[5,10],'rumeli-fort':[12,8],'theodosian-gate':[10,4],
 'hagia-sophia':[13,10],galata:[5,5],'green-imaret':[10,8],'cairo-house':[7,6],suleymaniye:[14,12],'vienna-house':[7,6]
});
export const buildingIds=Object.freeze(Object.keys(buildingSizes));
let atlas=null;
export function getArchitectureAtlas(){return atlas}
export function useArchitectureAtlas(texture){
 if(texture!=null&&!texture.isTexture)throw new TypeError('Three.js Texture bekleniyor.');
 atlas=texture??null;
}
export function createBuilding(T,id,level=1){
 const i=buildingIds.indexOf(id);
 if(i<0)throw new RangeError('Tanımsız yapı '+id);
 const stage=Math.min(3,Math.max(1,Math.floor(Number(level)||1)));
 const k=toolkit(T,atlas,3407+i*307),p=pieces(k);
 const pool=i<12?settlement:i<24?city:i<36?surroundings:landmarks;
 pool(k,p,stage)[id]();
 completeFacade(k,p,id,stage);
 return k.finish(id,stage,buildingSizes[id]);
}
