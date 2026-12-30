// G01–G03 satır sırası. Buradaki ölçüler oyun sahnesindeki yuva sınırlarıdır.
// Coğrafi maket metreleri ve dayanakları olcek.mjs içindedir.
import {getArchitectureAtlas} from '../modeller.mjs';
export {useArchitectureAtlas} from '../modeller.mjs';
import {toolkit} from '../geometri.mjs';
import {pieces} from '../parcalar.mjs';
import {ornaments} from './ortak.mjs';
import {khan,shrine,talisman,rusafa,quay,fort} from './dicle.mjs';
import {azam,gilani,kazim} from './ziyaret.mjs';
import {cairo,seljuk,alaaddin,ankara} from './kapilar.mjs';

const models=[
 ['bagdat-mercan','Mercan Hanı',12,17,khan],
 ['bagdat-suhreverdi','Ömer es-Sühreverdî Türbesi',5,5,shrine],
 ['bagdat-tilsim-gate','Bâbüttılsım',10,10,talisman],
 ['bagdat-rusafe-gate','Rusâfe sur kapısı',15,7,rusafa],
 ['bagdat-wharf','Rusâfe’de yük iskelesi',10,15,quay],
 ['bagdat-citadel','Dicle kıyısında iç kale',17,18,fort],
 ['bagdat-azamiye-old','Âzamiye • İmâm-ı Âzam’ın kabri',15,14,azam],
 ['bagdat-geylani-old','Abdülkādir-i Geylânî’nin kabri',12,10,gilani],
 ['bagdat-kazimiye-old','Kâzımiye • İki kubbeli türbe',16,14,kazim],
 ['bagdat-azamiye','Âzamiye • Türbe ve medresenin imarı',15,14,azam],
 ['bagdat-geylani','Geylânî • Türbenin yenilenmesi',12,10,gilani],
 ['bagdat-kazimiye','Kâzımiye • Eksiklerin tamamlanması',16,14,kazim],
 ['cairo-futuh-gate','Bâbülfütûh',12,13,cairo],
 ['cairo-nasr-gate','Bâbünnasr',13,11,cairo],
 ['konya-carsi-gate','Konya • Çarşı kapısı yorumu',15,12,seljuk],
 ['konya-yol-gate','Konya • Yol kapısı yorumu',8,12,seljuk],
 ['ankara-alaaddin','Sultan Alâeddin Camii',10,14,alaaddin],
 ['ankara-dis-gate','Ankara • Dış kale girişi',15,7,ankara]
];
export const siteIds=Object.freeze(models.map(([id])=>id));
export const siteNames=Object.freeze(Object.fromEntries(models.map(([id,name])=>[id,name])));
export const siteSizes=Object.freeze(Object.fromEntries(models.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
export function createSite(T,id){
 const i=siteIds.indexOf(id);
 if(i===-1)throw new RangeError('Tanımsız Doğu yapısı · '+id);
 const k=toolkit(T,getArchitectureAtlas(),52631+i*659),p=pieces(k);
 models[i][4](k,p,ornaments(k,p),id);
 return k.finish(id,1,siteSizes[id])
}
