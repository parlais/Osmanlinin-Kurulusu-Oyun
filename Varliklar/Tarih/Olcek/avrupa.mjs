// Yatay uzun kenar, metre. Güncel bir ölçü, eski cephenin tam olarak
// aynı yerde ve biçimde kaldığı anlamına gelmez. Kulelerde dayanak
// gövde çapıdır. Merdiven, avlu ve bitişik duvar ölçeğe ayrıca katılır.
export const europe = {
  // Viyana
  'stephansdom': {
    span: 108.7,
    basis: 'Unser Stephansdom bugünkü dış uzunluğu 108,7 m veriyor. Maket 1529 evresini gösterir.',
    url: 'https://stephansdom.at/geschichte/der-dom-in-zahlen'
  },
  'hofburg': {
    span: 58,
    basis: 'Avrupa Kaleler Enstitüsü EBIDAT veritabanında dört köşe kuleli ilk kale 52,5 × 58 m. Eski saray çekirdeği için kullanıldı.',
    url: 'http://www.ms-visucom.de/cgi-bin/ebidat.pl?id=1565'
  },
  // Budin
  'buda-matthias': {
    span: 65,
    basis: 'Építési Megoldások restorasyon dosyasında bugünkü kilise yaklaşık 65 × 40 m. Geç Gotik evre için uzun kenar esas alındı.',
    url: 'http://epitesimegoldasok.hu/index.php?id=elkeszult-a-budavari-nagyboldogasszony-templom-kulso-felujitasa'
  },
  'buda-synagogue': {
    span: 26.26,
    basis: 'Kultúra.hu geç Gotik salonun dış ölçülerini 26,26 × 10,73 m veriyor. 1541’de yeniden kullanılan yapının uzun kenarı esas alındı.',
    url: 'https://kultura.hu/kozepkori-zsinagogat'
  },
  // Belgrad. Sekizgenin karşılıklı yüzleri arası 8,5 + 2 × 3 m.
  // Avrupa/belgrad.mjs gövde eni 2 × 3,19 × cos(π/8), merdivenli boy 7,338.
  'nebojsa': {
    span: 18,
    basis: 'Popović, Beogradska tvrđava, s. 153. İç açıklık 8,5 m ve duvarlar 3’er m. Dıştan 14,5 m alınca merdivenle birlikte maket yaklaşık 18 m tutuyor.',
    url: 'https://www.serbianmedievalcoins.com/resources/Marko%20Popovic%20Beogradska%20Tvrdjava.pdf#page=155'
  },
  // Estergon. Rumeli/estergon.mjs taban çapı 11,842, duvarlı boy 13,966.
  'esztergom-buda': {
    span: 20,
    basis: 'A hódoltság régészeti kutatása, 1543’teki yuvarlak burcun mevcut çapını 17 m veriyor. Bitişik duvarla birlikte maket yaklaşık 20 m tutuyor.',
    url: 'https://real-eod.mtak.hu/9946/1/a_hodoltsag_regeszeti_kutatasa.pdf'
  },
  // Zigetvar. Kusatma/zigetvar.mjs gövde çapı 4,324, eski kaleyle boy 15,349.
  'sziget-tower': {
    span: 35.5,
    basis: 'Várak.hu’daki ilk yuvarlak kule için 10 m çap esas alındı. Temsilî avlu ve kanatlarla birlikte model yaklaşık 35,5 m tutuyor.',
    url: 'https://varak.hu/latnivalo/index/408-Szigetvar-Var'
  },
  // Rodos
  'rhodes-palace': {
    span: 80,
    basis: 'Yunanistan TAP saray kılavuzunda bina yaklaşık 80 × 75 m, iç avlu 50 × 40 m. Dış sınır esas alındı.',
    url: 'https://etickets.tap.gr/webengines/images/places/000000016/Palace_Grand_Master_en.pdf'
  }
};
