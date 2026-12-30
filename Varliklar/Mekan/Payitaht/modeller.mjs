// Payitaht paftaları. Ölçüler oyun sahnesi için metre, asıl büyüklükler olcek.mjs içinde.
import {getArchitectureAtlas} from '../modeller.mjs';
export {useArchitectureAtlas} from '../modeller.mjs';
import {toolkit} from '../geometri.mjs';
import {pieces} from '../parcalar.mjs';
import {historicParts} from '../Donem/parcalar.mjs';
import {europeanParts} from '../Avrupa/ortak.mjs';
import {I01} from './i01.mjs';
import {I02} from './i02.mjs';
import {I03} from './i03.mjs';

const entries=[
 ["pege-gate","Pege • Silivrikapı",16,14],
 ["kharisios-gate","Kharisios • Edirnekapı",15,11],
 ["basilica-cistern","Yerebatan Sarnıcı • Kesit",7,14],
 ["holy-apostles","Havâriyun Kilisesi",15,16],
 ["pammakaristos","Pammakaristos Manastır Kilisesi",13,12],
 ["galata-vault","Kurşunlu Mahzen",10,12],
 ["kontoskalion","Kontoskalion • Kadırga Limanı",14,17],
 ["beyazit-palace","Sarây-ı Atîk • Eski Saray",16,19],
 ["fatih-site","Fatih Camii • Yapım alanı",15,14],
 ["halic-arsenal","Haliç • Tersâne-i Âmire",19,17],
 ["sehzade-site","Şehzade Camii • Yapım alanı",15,16],
 ["chain-tower","Haliç zinciri • Sirkeci ucu",9,13],
 ["ibrahim-palace","İbrâhim Paşa Sarayı",19,13],
 ["haseki-bath","Hürrem Sultan Çifte Hamamı",8,19],
 ["sphendone","Hipodrom • Sfendon",16,10],
 ["mihrimah-port","Üsküdar Mihrimah Sultan Camii",15,14],
 ["barbaros-tomb","Barbaros Hayreddin Paşa Türbesi",7,8],
 ["maiden-fort","Kız Kulesi • Osmanlı hisarı",9,10]
];
export const siteIds=Object.freeze(entries.map(r=>r[0]));
export const siteNames=Object.freeze(Object.fromEntries(entries.map(([id,name])=>[id,name])));
export const siteSizes=Object.freeze(Object.fromEntries(entries.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
export function createSite(T,id,level=1){
 const i=siteIds.indexOf(id);
 if(i<0)throw new RangeError('Tarihî yapı bulunamadı · '+id);
 const k=toolkit(T,getArchitectureAtlas(),551488+i*797),p=pieces(k);
 const h=historicParts(k,p),e=europeanParts(k,p,h);
 const draw=[I01,I02,I03][Math.floor(i/6)];
 const build=draw(k,p,h,e)[i%6];
 if(id==='sphendone'){
  const count=[30,17,0][level-1];
  if(count===undefined)throw new RangeError('Tanımsız Sfendon evresi');
  build(count);
  const o=k.finish(id,1,siteSizes[id]);
  o.userData.columns=count;
  o.userData.note='Sütun sayısı seyyah kayıtlarına, geçiş yılları yaklaşık dönemlere dayanır.';
  return o
 }
 build();
 return k.finish(id,1,siteSizes[id])
}
