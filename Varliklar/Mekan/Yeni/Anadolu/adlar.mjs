// Pafta sırası değişmez. Son iki sütun görev sahnesindeki yatay sınırdır.
const entries=[
 ['kutahya-kale','Kütahya · İç Kale',12,16],
 ['kutahya-balikli','Kütahya · Balıklı Camii',9,11],
 ['kutahya-kursunlu','Kütahya · Kurşunlu Camii',10,12],
 ['kutahya-vacidiye','Kütahya · Vâcidiye Medresesi',14,14],
 ['kutahya-yakub','Kütahya · II. Yâkub Bey İmareti',15,13],
 ['kutahya-ulu','Kütahya · Ahşap Direkli Ulucami',12,17],
 ['manisa-kale','Manisa · Sandıkkale',14,12],
 ['manisa-ulu','Manisa · İshak Çelebi Ulucamii ve Medresesi',18,15],
 ['manisa-saruhan','Manisa · Saruhan Bey Türbesi',8,10],
 ['manisa-saray','Manisa · Saray-ı Âmire',16,15],
 ['manisa-sultan','Manisa · Hafsa Sultan Camii',15,12],
 ['manisa-sifa','Manisa · Hafsa Sultan Dârüşşifâsı',15,13],
 ['sivas-kale','Sivas · Topraktepe Yukarı Kale',11,19],
 ['sivas-ulu','Sivas · Ulucami',16,13],
 ['sivas-gok','Sivas · Gökmedrese',13,17],
 ['sivas-cifte','Sivas · Çifte Minareli Medrese',14,17],
 ['sivas-sifaiye','Sivas · İzzeddin Keykâvus Dârüşşifâsı',15,18],
 ['sivas-buruciye','Sivas · Burûciye Medresesi',14,15],
 ['yenisehir-karargah','Yenişehir · Akın Karargâhı',13,11],
 ['yenisehir-saray','Yenişehir · Gökgöz Bey Sarayı',8,8],
 ['yenisehir-ulu','Yenişehir · Orhan Gazi Camii',10,12],
 ['yenisehir-postinpus','Yenişehir · Postinpûş Baba Zâviyesi',12,10],
 ['yenisehir-bali','Yenişehir · Bâlî Bey Camii',14,11],
 ['yenisehir-cinarli','Yenişehir · Çınarlı Camii',12,12]
];
export const siteIds=Object.freeze(entries.map(r=>r[0]));
export const siteNames=Object.freeze(Object.fromEntries(entries.map(([id,n])=>[id,n])));
export const siteSizes=Object.freeze(Object.fromEntries(entries.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
