// S13 Şam, S14 Halep, S15 Mercidâbık ve Arîş. Tabanlar görev sahnesi birimindedir.
const entries=[
 ['damascus-umayyad','Şam · Emeviyye Camii',19.8,13.35],
 ['damascus-citadel','Şam · Eyyûbî Kalesi',20,13.1],
 ['damascus-saladin','Şam · Selâhaddin Eyyûbî Türbesi',7.4,7.7],
 ['damascus-east','Şam · Bâbüşşarkī',13.6,5.4],
 ['damascus-salim','Şam · Selimiye Külliyesi',13.3,12.7],
 ['damascus-takiyya','Şam · Süleymaniye Tekkesi',17.9,19.2],
 ['aleppo-citadel','Halep · Kale ve Taş Köprü',19.9,20],
 ['aleppo-umayyad','Halep · Ulucami',17,14],
 ['aleppo-sabun','Halep · Sabun Hanı',11.8,12.7],
 ['aleppo-antakya','Halep · Antakya Kapısı',12.7,6.4],
 ['aleppo-hammam','Halep · Yelboğa Hamamı',8.3,13.9],
 ['aleppo-husrev','Halep · Hüsreviye Camii',14.2,10.3],
 ['dabik-tell','Dâbık · Höyük ve Evler',13.5,11.6],
 ['dabik-guns','Mercidâbık · Sahra Topları',6.1,4.25],
 ['dabik-tent','Mercidâbık · Memlük Ordugâhı',12.8,10.6],
 ['arish-castle','Arîş · Kanûnî Kalesi',17.6,12.5],
 ['arish-mosque','Arîş · Selim Mescidi',7.9,9.7],
 ['arish-well','Arîş · Kuyu ve Su Tulumları',5.6,4.4]
];
export const siteIds=Object.freeze(entries.map(([id])=>id));
export const siteNames=Object.freeze(Object.fromEntries(entries.map(([id,name])=>[id,name])));
export const siteSizes=Object.freeze(Object.fromEntries(entries.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
