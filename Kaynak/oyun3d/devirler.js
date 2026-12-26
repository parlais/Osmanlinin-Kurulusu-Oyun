const artHistory={
 osman:'Gür ve birbirine yakın kaşları, koyu ela gözleri, yuvarlak sakalı ve aşağı sarkan bıyığı sonraki bir saray tasvirinden yorumladık.',
 orhan:'Yuvarlak, al yanaklı yüzü ve orta yaşta kırlaşmaya başlayan sakalı sonraki bir saray tasvirinden yorumladık.',
 murad1:'Yuvarlak yüzü, uzun çeneyi ve kısa sakalı Şemâilnâme’deki tasvirden yorumladık.',
 bayezid1:'Kızıl yanakları, sarıya çalan sakalı ve burma bıyığı Şemâilnâme’deki tasvirden yorumladık.',
 celebi:'Ela gözleri, ince sakalı, koyu kaşları ve uzun boynu sonraki bir saray tasvirinden yorumladık.',
 murad2:'Geniş yüzü ve yay biçimli kaşları, saltanatından sonra derlenen saray tasvirinden yorumladık.',
 fatih:'1480 görünümünde Gentile Bellini’nin portresinin müze kataloğundaki tarifinden ve dönemin profil madalyalarına ilişkin kayıtlardan yararlandık. İlk yılların yüzleri aynı kişiyi daha genç gösteren sanatçı yorumlarıdır.',
 bayezid2:'Buğday teni, geniş yüzü, koyu kaşları ve ela gözleri Şemâilnâme’deki tasvirden yorumladık.',
 yavuz:'Güçlü kaşları ve aşağı doğru uzayan bıyığı Şemâilnâme’deki tasvirden yorumladık.',
 kanuni:'Gençlik görünümünde Venedik elçi raporlarında aktarılan ince yapıyı, ileri yaşlarda saray tasvirlerindeki sakalı esas aldık.'
};
function historicalNote(k){
 const link=(url,caption)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+caption+'</a>';
 const bellini=link('https://www.nationalgallery.org.uk/paintings/gentile-bellini-the-sultan-mehmet-ii','National Gallery')+' '+link('https://collections.vam.ac.uk/item/O142591/medal-mehmed-ii/','V&A');
 const book=link('https://dergipark.org.tr/en/download/article-file/612035','Şemâilnâme incelemesi');
 const docs=k==='fatih'?bellini:k==='kanuni'?book+' '+link('https://dergipark.org.tr/tr/download/article-file/5526276','Elçi raporları'):book;
 return '<details class="notes"><summary>Portrelerin dayanakları</summary><p>'+artHistory[k]+' Bunlar oyun için hazırlanan temsili çizimlerdir. Saray tasvirleri özellikle erken dönem için geriye dönük ve idealize edilmiş anlatımlardır.</p>'+docs+'</details>'
}
// The short scene under each portrait describes the same period as the
// selected face. Reviewing future scenes does not run any campaign action.
const portraitScenes={
 osman:[
  'Söğüt’te ilk kış yaklaşıyor. Ambar kurarak erzak biriktir veya pazarı açıp ticarete başla.',
  'Bafeus yıllarında beyliğin çevresindeki yollar önem kazanıyor. Dimbos geçidi için birliğini hazırla.',
  'Bursa önlerindeki birlikler erzak bekliyor. İkmal yolunu açık tut ve yönetimi Orhan’a devret.'
 ],
 orhan:[
  'Orhan Gazi, Osman Gazi’nin başlattığı ablukayı sürdürüyor. Hazinen, askerlerin ve otağın yeni döneme taşındı.',
  'İznik’in ardından İzmit de beyliğe katılıyor. Kocaeli üzerinden kıyılara ulaşan ticaret yollarını güvenceye al.',
  'Süleyman Paşa’nın kuvvetleri Gelibolu’da. Birliklere Boğaz’ın iki yakasından erzak ulaştır.'
 ],
 murad1:[
  'Anadolu ve Rumeli’deki kuvvetler aynı hazineden geçiniyor. İlk takviyeyi hangi yakaya yollayacağını belirle.',
  'Çirmen’den sonra Rumeli’de yeni yollar açılıyor. Anadolu’daki beyliklerle ittifaklarını koru.',
  'Kosova’ya ilerleyen ordunun geçitlerini ve iaşe hattını güvenceye al. Savaşın ardından sıra Bayezid’e gelecek.'
 ],
 bayezid1:[
  'Kosova’dan sonra iki yakadaki komutanlar ilk emirlerini bekliyor. Hızla hareket edecek bir kuvvet topla.',
  'Niğbolu Kalesi kuşatma altında. Tuna’ya ulaşmak için atlarını ve erzak arabalarını aynı yola yığmadan ilerle.',
  'Timur’un ordusu yaklaşırken Ankara çevresinde su kaynakları önem kazanıyor. Dağılacak birliklerin için toplanma noktaları belirle.'
 ],
 celebi:[
  'Fetret Devri sona erdi. Bursa ve Edirne’de ayrı tutulan gelir kayıtlarını birleştir.',
  'Gelibolu açıklarında Venedik donanmasıyla karşı karşıyasın. Limandaki gemilerle ticaret yollarını koru.',
  'Bursa’daki imar işleri sürerken tahtın devrine hazırlan. Murad’a kalacak gelirleri ve birlikleri düzenle.'
 ],
 murad2:[
  'Bursa’da tahta çıkan genç Murad’a karşı hak iddiaları yükseliyor. Geçitleri tut ve uç beylerinin desteğini kazan.',
  'Selanik seferi için limanlarla ordugâh arasında kesintisiz bir ikmal hattı kur.',
  'II. Murad yeniden tahtta. Edirne’de kuvvetlerini topla ve Rumeli yollarını İkinci Kosova öncesinde güvenceye al.'
 ],
 fatih:[
  'Mehmed ilk kez tahta çıktı. Varna tehdidi karşısında divanı topla. Orduya babası II. Murad komuta ediyor.',
  'Rumeli Hisarı’ndan Haliç’e uzanan kuşatma hattına topları ve erzağı ulaştır. Fethin ardından şehrin iaşesini sağla.',
  'Yeni payitahta ustalar ve tüccarlar geliyor. Sefer bütçesinden İstanbul’un imarı için pay ayır.',
  'Otranto ve Rodos seferleri aynı yılın hazırlıklarını gerektiriyor. Donanmanın taşıyabileceği askerle erzağı limanlara paylaştır.'
 ],
 bayezid2:[
  'Cem Sultan da tahtta hak iddia ediyor. İstanbul ve Bursa arasındaki yolun güvenliğini sağla.',
  'Modon ve Koron seferleri için tersaneleri çalıştır. Donanma denizdeyken kıyı ticaretini sürdür.',
  'Deprem onarımları ve iç karışıklıkların ardından idareyi Selim’e devret.'
 ],
 yavuz:[
  'Selim tahta çıktı. Doğuya yürümeden önce Anadolu’daki menzilleri ve depoları hazırla.',
  'Çaldıran yolunda topları taşımak ve atları beslemek için kervanların hareket sırasını belirle.',
  'Sina geçildi. Ridâniye’den sonra Kahire’nin idaresi ve bölgedeki erzak dağıtımı sırada.'
 ],
 kanuni:[
  'Yeni hükümdarın ilk divanında Belgrad yolunu ele al. Tuna üzerindeki gemilerle kara ordusunun hareketini koordine et.',
  'Barbaros Hayreddin Paşa’nın donanmasını Preveze için hazırla. Akdeniz’deki gemilere limanlardan ikmal sağla.',
  'Amasya Barışı’nın ardından doğu sınırındaki birliklerin giderlerini ve Süleymaniye’nin inşaat bütçesini birlikte yönet.',
  'Zigetvar için son sefer hazırlıkları sürüyor. Ordunun ikmalini sağla ve geride bırakacağın şehirlerin hesabını çıkar.'
 ]
};
