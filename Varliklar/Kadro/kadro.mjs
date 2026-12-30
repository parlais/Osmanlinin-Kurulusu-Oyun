// Tam boy paftalarda yüz ve giysi için elle ölçülen bağlantı noktaları.
// Önce kafa ekseni, göz, çene/sakal ucu ve yüz yarıçapı; sonra başlık türü,
// tepe, alın, başlık yarıçapı; gövde ekseni, omuz, bel, etek ve ayak ölçüleri.
// Son dört renk giysi, başlık, saç ve kuşak içindir. Boy, başlık dahil metredir.
const plates=[
 ['mihal','Köse Mihal',1.76,183,72,127,30,'fur',10,53,49,181,91,76,641,132,74,'22332f 463122 30211b 5b3621'],
 ['akca','Akça Koca',1.84,511,89,165,33,'sheepskin',10,76,52,511,97,84,626,135,76,'8b3825 aa3326 d5c8b1 714026'],
 ['konur','Konuralp',1.82,834,75,122,28,'helmet',11,66,39,834,86,71,573,119,65,'bb7c31 867864 251914 742b21'],
 ['nilufer','Nilüfer Hatun',1.65,1164,81,127,29,'veil',32,58,38,1159,74,62,749,156,43,'144944 b98039 492a19 9b692d'],
 ['davud','Dâvûd-i Kayserî',1.78,1484,82,185,31,'turban',14,69,49,1482,86,81,725,131,56,'653d29 624530 bbb3a4 80684e'],
 ['suleyman-pasa','Süleyman Paşa',1.84,1830,58,118,31,'turban',7,49,45,1830,90,79,596,129,74,'25344f 8c2e25 221817 cd8a2a'],

 ['lala-sahin','Lala Şahin Paşa',1.83,184,97,156,30,'tall',9,80,48,181,88,73,649,132,70,'183c49 76202a 918276 8e2b29'],
 ['evrenos','Evrenos Bey',1.76,516,92,142,33,'fur',22,82,54,508,99,82,617,126,71,'765333 5e4631 655950 53361e'],
 ['timurtas','Timurtaş Paşa',1.82,839,90,146,31,'helmet',13,78,41,837,94,79,641,139,78,'912e25 918272 33211c 683b20'],
 ['candarli-ali','Çandarlı Ali Paşa',1.83,1158,90,178,31,'large',18,71,61,1159,88,78,712,153,64,'842034 f3e5c4 3b2d22 d99833'],
 ['bayezid-pasa','Bayezid Paşa',1.77,1492,99,150,31,'turban',32,81,51,1493,86,78,718,147,60,'253e32 35433b 2c2117 6c3b27'],
 ['haci-ivaz','Hacı İvaz Paşa',1.75,1828,102,158,30,'ochre',34,84,50,1829,83,77,676,136,61,'702034 6a4528 65564e 902d23'],

 ['turahan','Turahan Bey',1.85,187,88,141,32,'sheepskin',9,71,53,177,96,81,627,139,81,'26444b 762530 5c4b40 623a22'],
 ['candarli-halil','Çandarlı Halil Paşa',1.84,532,80,176,33,'large',10,59,66,524,99,88,731,157,69,'61202d f3e7d1 d8cbb9 8f2626'],
 ['zaganos','Zağanos Paşa',1.87,864,78,139,29,'brass',8,65,39,859,91,80,438,107,77,'414424 b68541 774026 68442a'],
 ['ali-kuscu','Ali Kuşçu',1.75,1177,98,160,30,'large',35,74,58,1177,83,73,714,134,55,'213650 f8e6c7 baac94 907656'],
 ['gedik-ahmed','Gedik Ahmed Paşa',1.87,1504,99,149,31,'ironwrap',15,85,54,1504,94,81,641,145,74,'903421 6d645b 1c1816 623d26'],
 ['kemal-reis','Kemal Reis',1.76,1835,95,150,31,'turban',37,81,43,1835,85,79,609,127,67,'bb7b2a 9a2e1c 201916 1e484c'],

 ['piri-reis','Pîrî Reis',1.78,172,79,137,30,'turban',13,61,51,165,83,70,659,132,49,'223853 9e3625 746053 8b3121'],
 ['hadim-sinan','Hadım Sinan Paşa',1.86,502,78,134,36,'turban',6,60,55,502,106,92,629,145,69,'2a3825 851e29 2c231f cd8f36'],
 ['idris','İdrîs-i Bitlisî',1.84,822,93,189,30,'large',5,72,68,820,91,81,735,151,59,'6b2e3d f3e5ca 3a2d27 26442b'],
 ['barbaros','Barbaros Hayreddin Paşa',1.88,1168,92,174,36,'turban',6,73,61,1163,104,88,699,158,71,'8c2822 9e1924 9d4422 ca8a23'],
 ['hurrem','Hürrem Sultan',1.71,1511,91,140,30,'pearls',32,61,47,1515,76,61,755,165,44,'164333 872434 893d21 b38d38'],
 ['mimar-sinan','Mimar Sinan',1.76,1839,95,189,31,'turban',24,77,55,1838,84,78,692,141,53,'b97528 442521 e4d7c1 983921'],

 ['ayse','Ayşe Hatun',1.67,196,82,131,29,'redveil',30,53,40,185,75,60,685,133,34,'1f4042 9a3326 38211b d8952e'],
 ['ali','Ali Usta',1.83,524,61,117,32,'curls',8,34,45,520,95,78,552,108,83,'99452b 362316 2d2119 543526'],
 ['selma','Selma Ana',1.59,841,104,151,33,'whiteveil',63,78,48,837,81,78,706,145,57,'b57127 e4ceac b29e8a 84402a'],
 ['sinan','Kervancı Sinan',1.80,1173,59,116,31,'brownwrap',4,42,53,1173,91,80,656,139,76,'1e3e40 a65729 38211c 98362a'],
 ['eleni','Eleni Usta',1.66,1512,85,134,30,'blueveil',30,55,46,1505,75,62,694,125,43,'34445f 495271 44261c 973124'],
 ['yusuf','Yusuf Reis',1.76,1830,59,114,33,'knit',13,41,41,1829,92,80,356,87,75,'343344 8d2b21 38251c 8b3325'],

 ['marko','Marko Usta',1.77,184,61,116,32,'knit',7,33,40,180,90,75,576,116,66,'c7ab86 413633 876348 573920'],
 ['zehra','Zehra',1.66,512,78,128,29,'redveil',20,49,43,512,77,61,693,128,41,'454d39 8e342b 342019 973425'],
 ['ester','Ester',1.66,837,70,124,30,'blueveil',8,39,55,827,77,63,737,146,43,'2b3854 293b5e 302120 d8952e'],
 ['niko','Niko',1.81,1158,59,117,33,'knit',4,35,42,1158,94,79,352,86,76,'28384b 922b24 38261e 8f2926'],
 ['meryem','Meryem',1.64,1491,90,137,32,'whiteveil',38,58,45,1484,79,73,719,134,50,'9e5646 e4cfb1 968578 5a3929'],
 ['hasan','Hasan',1.78,1812,64,118,32,'greenwrap',4,40,53,1815,87,77,571,120,58,'94602c 294230 302019 593923'],

 ['archer','Okçu',1.77,177,81,132,29,'pointed',15,65,38,174,82,70,521,105,63,'394036 963926 35231b 893228'],
 ['guard','Muhafız',1.85,503,83,145,29,'helmet',16,68,40,506,94,84,572,128,64,'893628 918575 39271e 583a20'],
 ['porter','Hamal',1.79,840,75,128,32,'ochre',29,58,40,844,85,76,433,91,65,'695039 b97b31 30221a 913328'],
 ['student','Öğrenci',1.75,1168,79,127,29,'turban',21,59,46,1168,78,66,685,116,46,'283650 2f405e 34241e 786550'],
 ['farmer','Çiftçi',1.62,1511,99,150,31,'whiteveil',55,69,43,1507,76,66,689,123,45,'b9772b ddcbaf 4c3421 393d49'],
 ['sailor','Denizci',1.76,1836,71,123,32,'knit',22,51,41,1838,86,74,390,83,62,'253e40 93342a 302019 603c21']
];

export const people=Object.fromEntries(plates.map((row,i)=>{
 const [id,name,height,x,eye,chin,cheek,hat,top,brow,brim,axis,shoulder,waist,hem,flare,stance,colors]=row;
 const [coat,cap,hair,sash]=colors.split(' ').map(c=>parseInt(c,16));
 const sheet=1+Math.floor(i/6),floor=[0,766,766,766,770,763,771,751][sheet];
 return [id,{id,name,height,x,eye,chin,cheek,hat,top,brow,brim,axis,shoulder,waist,hem,flare,stance,
    sheet,column:i%6,floor,coat,cap,hair,sash,unit:height/(floor-top),
    female:/veil|pearls/.test(hat),armour:/helmet|brass/.test(hat),
    apron:['ali','marko','selma','eleni','meryem','farmer'].includes(id),
    rolled:['ali','marko','yusuf','niko','porter','sailor'].includes(id)}]
}));
export const personIds=Object.keys(people);
export function personSheet(id){return people[id]?.sheet}
