// S05–S08, her satır önce soldan sağa, sonra alt sıraya.
// Son iki sütun görev sahnesindeki yatay model zarfını sınırlar.
const entries=[
 ['beysehir-esref','Beyşehir · Eşrefoğlu Camii',12,16],
 ['beysehir-kumbet','Beyşehir · Süleyman Bey Kümbeti',8,10],
 ['beysehir-hamam','Beyşehir · Eşrefoğlu Çifte Hamamı',12,15],
 ['beysehir-kapi','Beyşehir · Kuzey Kale Kapısı',14,6],
 ['beysehir-medrese','Beyşehir · İsmail Ağa Taş Medresesi',13,16],
 ['beysehir-bedesten','Beyşehir · Altı Kubbeli Bedesten',15,12],
 ['domanic-agil','Domaniç · Yaylak Ağılı',12,10],
 ['domanic-mizik','Domaniç · Mızık Çamı Rivayeti',10,8],
 ['inegol-kulaca','İnegöl · Kulaca Hisarı',13,12],
 ['inegol-ishak','İnegöl · İshak Paşa Camii',13,13],
 ['inegol-medrese','İnegöl · İshak Paşa Medresesi',15,11],
 ['inegol-turbe','İnegöl · Tâcünnisâ Sultan Hatun Türbesi',8,9],
 ['adana-kopru','Adana · Seyhan Taşköprü',38,3],
 ['adana-akca','Adana · Akça Ahmed Mescidi',10,10],
 ['adana-konak','Adana · Ramazanoğlu Konağı',11,8],
 ['adana-yag','Adana · Yağ Camii',15,12],
 ['adana-ulu','Adana · Ulu Cami ve Türbe',17,16],
 ['adana-medrese','Adana · Ramazanoğlu Medresesi',14,14],
 ['otlukbeli-ordugah','Otlukbeli · Üçağızlı Ordugâhı',10,8],
 ['caldiran-top','Çaldıran · Zincirle Bağlı Toplar',7,5],
 ['caldiran-siper','Çaldıran · Araba Siperi',8,5],
 ['turnadag-hazine','Turnadağ · Dulkadir Hazinesi',9,7],
 ['kizilkaya-incir','Bucak · İncir Hanı',12,21],
 ['kizilkaya-susuz','Bucak · Susuz Han',13,14]
];
export const siteIds=Object.freeze(entries.map(([id])=>id));
export const siteNames=Object.freeze(Object.fromEntries(entries.map(([id,n])=>[id,n])));
export const siteSizes=Object.freeze(Object.fromEntries(entries.map(([id,,w,d])=>[id,Object.freeze([w,d])])));
