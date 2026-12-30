import {sizes as base} from './olcek.mjs';
import {anatolia} from './anadolu.mjs';
import {europe} from './avrupa.mjs';
import {east} from './dogu.mjs';
import {istanbul} from './istanbul.mjs';

import {sizes as capital} from '../../Mekan/Payitaht/olcek.mjs';
import {sizes as danube} from '../../Mekan/Tuna/olcek.mjs';
import {sizes as inland} from '../../Mekan/Dogu/olcek.mjs';
import {sizes as coastline} from '../../Mekan/Kiyi/olcek.mjs';
import {sizes as thrace} from '../../Mekan/Trakya/olcek.mjs';
import {sizes as inner} from '../../Mekan/Yeni/Anadolu/olcek.mjs';
import {sizes as balkan} from '../../Mekan/Yeni/Balkan/olcek.mjs';
import {sizes as balkans} from '../../Mekan/Son/Balkan/olcek.mjs';
import {sizes as harbors} from '../../Mekan/Son/Liman/olcek.mjs';
import {sizes as inlandFinal} from '../../Mekan/Son/Anadolu/olcek.mjs';
import {sizes as south} from '../../Mekan/Son/Guney/olcek.mjs';
import {sizes as ports} from '../../Mekan/Yeni/Liman/olcek.mjs';

// Uzun kenara ek olarak yayından okunabilen ikinci yatay ölçü.
const breadths={
 'ankara-akkopru':7,'ankara-arslan':24.7,'ankara-augustus':36,
 cobankale:120,'bagdat-mustansir':50,'bilecik-orhan':16.5,
 'bursa-emirhan':45,'bursa-bedesten':15,'bursa-ulucami':55,
 'bursa-citadel':110,'bursa-palace':110,'edirne-old':49.5,'edirne-bedesten':40.54,
 'izmit-orhan':15.4,'karaca-cistern':15,eskihisar:80,'trabzon-bridge':7,'trabzon-1467':7,
 'sogut-well':6.1,'trabzon-panagia':17,'trabzon-eugenios':16,
 'iznik-theatre':79.04,'amasya-bimar':25.6,'amasya-gok':20,
 'konya-karatay':26.5,'konya-ince':20.3,'konya-sircali':17,
 'cairo-tulun':162,'plovdiv-dzhumaya':25.18,'sofia-buyuk':36.3,
 'hagios-demetrios':33,'thess-apostles':17.6,'hofburg':52.5,
 'buda-matthias':40,'buda-synagogue':10.73,'rhodes-palace':75
};
// Çok büyük alanların oyuncu kamerası için sıkıştırılan planı açılınca
// yükseklikleri de aynı katsayıyla büyütmek, 200 m kuleler üretebilir.
// Bu sanatsal üst sınırlar tarihî yükseklik verisi olarak gösterilmez.
const heightCaps={
 'cairo-citadel':45,'cairo-hasan':83,'cairo-tulun':50,'cairo-azhar':57,'cairo-qalawun':46,
 'buda-palace':46,'buda-dominican':38,'st-angelo':32,'st-elmo':23,'st-michael':25,
 'gelibolu-castle':28,'gelibolu-breach':24,'gelibolu-yard':18,town:23,fort:27,
 'amasya-fort':30,'amasya-rock':24,'trabzon-palace':32,'trabzon-monastery':30,
 yedikule:32,'bursa-citadel':28,'bursa-palace':26,'bursa-bedesten':16,'bursa-emirhan':16,
 belekoma:30,'anadolu-hisar':33,'esztergom-palace':37,'izmit-castle':29,
 'plovdiv-nebet':24,'darica-castle':26,'konya-mevlana':34,'konya-alaeddin':30,
 'hagia-sophia':56,'hagia-fatih':63,'hagia-kanuni':64,irene:36,
 'golden-gate':28,'theodosian-gate':26,tekfur:26,cinili:20,topkapi:30,
 'edirne-palace':27,'edirne-new':40,eskihisar:26,cobankale:21,
 'rhodes-palace':32,'rhodes-hospital':20,'saruca-port':16,shipyard:17,kastellion:27,
 'sziget-tower':24,'sziget-bridge':7,'bagdat-bridge':5,'ankara-akkopru':10,
 'edirne-bridge':9,'trabzon-bridge':14,'trabzon-1467':14
};
const narrow={suleymaniye:68,'suleymaniye-site':70,'cairo-hasan':88,
 'buda-dominican':24,'sziget-bridge':8,'bagdat-bridge':11,'edirne-bridge':7,
 'zindan-gate':16,'amasya-alcak':8,'amasya-kunc':9,belekoma:92};
const limits={...base};
for(const table of [capital,danube,inland,coastline,thrace,inner,balkan,balkans,harbors,inlandFinal,south,ports]){
 for(const [id,rule] of Object.entries(table)){
  if(Object.hasOwn(limits,id))throw Error('Yinelenen ölçü · '+id);
  limits[id]=rule
 }
}
for(const table of [anatolia,europe,east,istanbul]){
 for(const [id,rule] of Object.entries(table)){
  if(!Object.hasOwn(base,id))throw Error('Ölçü kimliği bulunamadı · '+id);
  limits[id]={...base[id],...rule}
 }
}
export const sizes=Object.fromEntries(Object.entries(limits).map(([id,r])=>[id,{
 ...r,breadth:r.breadth||breadths[id],narrow:r.narrow||narrow[id],cap:r.cap||heightCaps[id]
}]));
sizes['ankara-akkopru'].extra=[{
 url:'https://www.kgm.gov.tr/Sayfalar/KGM/SiteTr/Projeler/ProjelerDetay.aspx?q=133',
 title:'Karayolları restorasyon kaydında 83 × 5 m bildirir. Burada TDV ölçüsü kullanıldı.'
}];
export function measurement(p){
 if(p.model==='edirne-bridge'){
  // Simge üç göz gösterir. Bugünkü köprülerin tamamına yayma.
  const early=p.id==='mihal-kopru';
  return {...sizes[p.model],span:early?78:62,trace:false,
   note:early?'Tunca geçidinin üç gözlü kesiti. 1402 onarımının kapsamı bilinmiyor.':'Üç gözlü geçiş kesiti. 1702 uzatmasından önceki uzunluk yaklaşık.'}
 }
 return sizes[p.model]
}
