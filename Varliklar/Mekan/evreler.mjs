// Tarihî kullanım evreleri, oyun binalarının satın alınabilir kademelerinden ayrıdır.
// Aynı geometriyi paylaşan iki durakta tarihî bir değişiklik bilinmiyorsa tek görünüm kalır.
export const periods={
 'euripus-church':{
  title:'Eğriboz’daki Dominiken kilisesi',names:['Kilise','Fâtih Camii'],
  note:'Bazilika gövdesi 1470’teki işlev değişiminde korundu. İlk ibadet düzeni ve dışarıdaki değişikliklerin ayrıntıları yorumdur.'
 },
 'otranto-cathedral':{
  title:'Otranto Katedrali',names:['1480 kuşatması','Cami dönemi','1481 ve onarım'],
  note:'Kısa süreli kullanımlar ana yapının üzerinden okunur. Bugünkü batı cephesinin sonraki süslemeleri bu tarihe taşınmadı.'
 },
 sphendone:{
  title:'Sfendon’un sütunları',names:['30 sütun','17 sütun','Söküm sonrası'],
  note:'İlk iki görünüm XV. yüzyıl başı ile XVI. yüzyıl ortasındaki anlatılara dayanır. Sökümün kesin yılı bilinmiyor.'
 },
 'belgrade-church':{
  title:'Metropolitlik kilisesi',names:['Kilise','1521 sonrası'],
  note:'Camiye çevrilen yapının gövdesi korundu. Çatıdaki haç kaldırıldı. İlk minarenin varlığı ve konumu belirsiz.'
 },
 'buda-matthias':{
  title:'Meryem Ana Kilisesi',names:['Kilise','1541 sonrası'],
  note:'Süleyman Camii’nin ilk görünümü, eski yapının üstündeki haçlar ve arma olmadan yorumlandı. Daha geç minareler eklenmedi.'
 },
 'buda-dominican':{
  title:'Aziz Nikola Manastırı',names:['Manastır','Cephanelik'],
  note:'1541’den sonra cephaneliğe çevrilen yapı, çatı haçları kaldırılmış hâliyle gösterilir. Depo dönemi ayrıntıları yorumdur.'
 }
};
export const phaseCount=id=>periods[id]?.names?.length||1;
