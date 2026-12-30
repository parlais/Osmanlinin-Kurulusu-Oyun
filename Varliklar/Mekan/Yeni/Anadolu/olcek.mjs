// Maket yatay zarfı ve oynanış yüksekliği metre cinsindendir.
// Kaynaksız boyutlar temsili, cap ise sanatsal üst sınırdır. trace:false
// işaretleri, başka yapıları da içine alan izi tek yapıya uygulamaz.
export const sizes={
 'kutahya-kale':{span:79,breadth:46,cap:24},
 'kutahya-balikli':{span:14,breadth:11,cap:20},
 'kutahya-kursunlu':{
  span:12.8,breadth:8.7,cap:20,
  basis:'Kurşunlu Camii araştırmasında kareye yakın harim içten 7,42 × 7,05 m ölçülür. Duvar ve üç gözlü revakla dış zarf yaklaşık 12,8 × 8,7 m. Güncel yapı izine göre yuvarlandı.',
  url:'https://dergipark.org.tr/en/download/article-file/4305449'
 },
 'kutahya-vacidiye':{span:25,breadth:22,cap:15},
 'kutahya-yakub':{span:27,breadth:24,cap:15},
 'kutahya-ulu':{
  span:45,breadth:25,cap:30,
  basis:'Vakıflar’ın Kütahya sayısı bugünkü Ulucami oturumunu yaklaşık 45 × 25 m verir. İlk ahşap direkli düzenin sınırları için bu ölçü yalnız referanstır.',
  url:'https://cdn.vgm.gov.tr/genelicerik/genelicerik_4359_160322/vakif-sehir-kutahya-sayisi.pdf'
 },
 'manisa-kale':{
  span:75,breadth:50,cap:24,trace:false,
  basis:'Manisa Sempozyumu, cilt I. Sandıkkale’deki 75 × 50 m tepe düzlüğü, sarnıçlı kesimin zarfına dayanak alındı. Yaklaşık 15.000 m² iç sur çevresi atlas çizgisinde ayrıca gösterilir.',
  url:'https://manisasempozyumu.mcbu.edu.tr/docs/kitap/Cilt1.pdf'
 },
 'manisa-ulu':{
  span:58.4,breadth:38.1,cap:29,
  basis:'Cami ile medresenin birleşik güncel yapı izi, baskın kenarlara göre yaklaşık 58,4 × 38,1 m. XIV. yüzyıl avlu sınırlarında belirsizlik var.',
  url:'https://www.openstreetmap.org/relation/15541637'
 },
 'manisa-saruhan':{
  span:11.8,breadth:9.8,cap:11,
  basis:'Belleten’deki plan ve kesitte kubbe yaklaşık 6 m ve kuzey girişinin önü dört basamak. Tonozlu ön bölümle dış zarf güncel yapı izinden yaklaşık 11,8 × 9,8 m.',
  url:'https://belleten.gov.tr/tam-metin/1877/tur'
 },
 'manisa-saray':{span:45,breadth:41,cap:16,trace:false},
 'manisa-sultan':{
  span:31,breadth:22,cap:30,trace:false,
  basis:'TDV, 12,30 m çapında orta kubbe, dört yan kubbe, beş gözlü revak ve 30 m yüksekliğinde iki minare verir. Cami gövdesi ve revak için yatay sınırlar yaklaşık. Medrese avlusu dışarıda bırakıldı.',
  url:'https://islamansiklopedisi.org.tr/hafsa-sultan-kulliyesi'
 },
 'manisa-sifa':{
  span:29.2,breadth:23.8,cap:10,
  basis:'Darüşşifa avluları çalışması, bölüm 6. İç avlu yaklaşık 17 × 14 m. Güncel dış izde oda kuşağıyla 29,2 × 23,8 m bulunur. Güneyde üç kubbeli giriş yer alır.',
  url:'https://www.derleme.gen.tr/index.php/derleme/article/download/341/334/1019'
 },
 'sivas-kale':{span:110,breadth:54,cap:25},
 'sivas-ulu':{
  span:55,breadth:38,cap:34,
  basis:'TDV, Sivas mimarisi bölümünde harim kütlesini 55 × 38 m ve on bir sahınla tarif eder. Ön eşik ile minare, oyun zarfının içine sığacak biçimde kısaltıldı.',
  url:'https://islamansiklopedisi.org.tr/sivas'
 },
 'sivas-gok':{
  span:43,breadth:31.25,cap:25,
  basis:'İl Kültür Müdürlüğü 31,25 m cephe, 24,25 × 14,50 m avlu, minarelerle 25 m yükseklik verir. Toplam derinlik avlu ve hücrelerden yaklaşık olarak tamamlandı.',
  url:'https://sivas.ktb.gov.tr/TR-272608/gok-medrese.html'
 },
 'sivas-cifte':{
  span:53.8,breadth:37.54,cap:26,
  basis:'Özkan Ertuğrul, TDV, ön cephe için 37,54 m verir. Kazı alanının güncel izinden ana eyvan çıkmasıyla yaklaşık 53,8 m derinlik alındı. Kayıp avlu dört eyvanlı yorumlandı.',
  url:'https://islamansiklopedisi.org.tr/cifte-minareli-medrese--sivas'
 },
 'sivas-sifaiye':{
  span:61.9,breadth:46.8,cap:20,
  basis:'TDV 61,90 × 46,80 m ölçüsüyle ana kütleyi ve kuzeydeki eki ayrı tarif eder. Güney eyvanı türbedir. Şehir tanıtımındaki 68 × 48 m değeriyle kapsam farkı olabilir.',
  url:'https://islamansiklopedisi.org.tr/sivas'
 },
 'sivas-buruciye':{
  span:36.2,breadth:30.2,cap:13,
  basis:'Bugünkü yapı sınırı baskın kenar doğrultusuna çevrildiğinde yaklaşık 36,2 × 30,2 m. Çıkmalar dahil edildi. Ortaçağ hücrelerinin ölçüsü temsili.',
  url:'https://www.openstreetmap.org/relation/7111070'
 },
 'yenisehir-karargah':{span:23,breadth:19,cap:7,trace:false},
 'yenisehir-saray':{span:9,breadth:8,cap:9,trace:false},
 'yenisehir-ulu':{span:23,breadth:17,cap:23},
 'yenisehir-postinpus':{
  span:18,breadth:15.4,cap:13,
  basis:'Orta sofadaki kubbe 8,5 m çapındadır. Yan tabhânelerle birlikte yaklaşık 18 × 15,4 m dış zarf bugünkü izden alınmıştır.',
  url:'https://islamansiklopedisi.org.tr/postinpus-baba-zaviyesi'
 },
 'yenisehir-bali':{
  span:26.2,breadth:18.8,cap:25,
  basis:'Semavi Eyice’nin aktardığı yaklaşık 9 m ana kubbe ve iki tabhâne esas alındı. Revakla dış sınır bugünkü izde yaklaşık 26,2 × 18,8 m. Özgün tabhâne bölmeleri sonradan değişti.',
  url:'https://islamansiklopedisi.org.tr/bali-bey-camii'
 },
 'yenisehir-cinarli':{span:19,breadth:13.2,cap:22}
};
