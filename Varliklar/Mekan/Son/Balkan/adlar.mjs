// S01–S04, her paftada üst sıradan başlayarak soldan sağa.
const entries=[
 ['komotini-fort','Gümülcine · Dört Köşe Burçlu Kale',17,17],
 ['komotini-east','Gümülcine · Doğu Kapısı',12,7.4],
 ['komotini-imaret','Gümülcine · Gazi Evrenos Bey İmareti',13.5,8.2],
 ['cirmen-castle','Çirmen · Meriç Boyu Kalesi',15,18],
 ['kyustendil-hisarlaka','Köstendil · Hisarlık Kalesi',15,21],
 ['kyustendil-george','Koluşa · Aziz Georgios Kilisesi',9.7,11.5],
 ['samokov-hammer','Samakov · Su Gücüyle İşleyen Demir Ocağı',11.4,9.3],
 ['samokov-ruins','Samakov · Şişmanovo Kalesi ve Bazilika Kalıntıları',14,13],
 ['deliorman-oaks','Deliorman · Meşelik',16,13],
 ['cherven-tower','Çerven · Batı İç Sur Kulesi',10.2,6.2],
 ['izladi-pass','İzlâdi · Kış Geçidi',14,14],
 ['pirdop-elenska','Pirdop · Elenska Bazilikası',13,17],
 ['vidin-baba-vida','Vidin · Baba Vida Kalesi',19,20],
 ['vidin-sratsimir','Vidin · Sratsimir Kulesi',9.7,5],
 ['vidin-albotin','Vidin · Albotin Kaya Manastırı',14.8,7.2],
 ['silistra-citadel','Silistre · Drıstır İç Kalesi',19,16],
 ['silistra-south','Silistre · Güney Kapısı',10,5.6],
 ['silistra-port','Silistre · Kuzey Limanı',13.4,9.3],
 ['jajce-fort','Yayça · Tepe Kalesi',15,21],
 ['jajce-royal','Yayça · Kraliyet Taçkapısı',9.5,3.1],
 ['jajce-mary','Yayça · Meryem Ana Kilisesi ve Aziz Luka Kulesi',8.5,14],
 ['jajce-bear','Yayça · Ayı Kulesi',10,7],
 ['jajce-catacombs','Yayça · Yer Altı Kilisesi ve Mezar Odası',11.4,6],
 ['jajce-falls','Yayça · Pliva Şelalesi',17,11]
];
export const siteIds=Object.freeze(entries.map(r=>r[0]));
export const siteNames=Object.freeze(Object.fromEntries(entries.map(([id,name])=>[id,name])));
export const siteSizes=Object.freeze(Object.fromEntries(entries.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
