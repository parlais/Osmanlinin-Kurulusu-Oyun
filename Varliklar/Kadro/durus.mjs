// Çizimdeki bel bandının üst ve alt sınırları, omuz başlangıcı, şalvarın
// paçaya toplandığı yükseklik ve iki elin kavrama merkezleri. Son iki değer
// arkadaki kumaşa doku örneği veren, aletsiz bir bölgenin merkezidir.
// Sol ve sağ izleyiciye göredir. Derinlikler paftadaki duruşa göre verildi.
const marks={
 mihal:       [280,339,129,653,[-127,416,66],[104,419,32],  67,526],
 akca:        [299,331,128,654,[-111,413,34],[122,411,88], -69,532],
 konur:       [278,342,126,634,[-112,410,34],[104,356,98],  56,474],
 nilufer:     [275,298,141,647,[-81,404,70],[103,410,29], -54,599],
 davud:       [263,325,130,650,[-97,433,30],[42,309,105],-68,535],
 'suleyman-pasa':[283,325,125,614,[-112,408,31],[114,406,36], -62,505],
 'lala-sahin':[296,345,152,653,[-107,444,30],[105,440,34],-60,533],
 evrenos:     [294,355,144,652,[-121,433,78],[104,437,24], 58,488],
 timurtas:    [300,357,158,654,[-125,443,33],[119,431,86], -64,522],
 'candarli-ali':[287,354,143,663,[-106,450,31],[51,324,110],-67,573],
 'bayezid-pasa':[291,350,151,651,[-96,444,30],[101,442,32],-81,570],
 'haci-ivaz': [289,351,153,683,[-104,434,82],[114,437,81], -76,555],
 turahan:     [298,355,137,621,[-116,416,36],[122,406,79], 57,499],
 'candarli-halil':[289,343,127,660,[-73,391,102],[119,414,32],24,553],
 zaganos:     [292,342,143,601,[-117,420,33],[125,414,30],-102,552],
 'ali-kuscu': [281,348,149,655,[-38,339,106],[74,357,106],-52,570],
 'gedik-ahmed':[310,352,146,641,[-124,420,25],[118,315,109],-86,520],
 'kemal-reis':[295,357,149,625,[-114,419,76],[116,417,27],-80,501],
 'piri-reis': [280,351,138,662,[-110,431,65],[91,372,100],63,506],
 'hadim-sinan':[301,347,130,657,[-132,410,33],[125,414,26],-86,516],
 idris:       [284,343,147,665,[-89,411,111],[114,416,39],-67,555],
 barbaros:    [287,351,137,653,[-55,356,109],[137,421,31],-117,527],
 hurrem:      [273,300,152,651,[-64,388,107],[108,430,34], 68,596],
 'mimar-sinan':[285,338,146,693,[-112,430,91],[114,428,85],-75,537],
 ayse:        [266,310,153,646,[-106,389,89],[107,435,29],64,560],
 ali:         [294,331,122,626,[-126,410,84],[114,409,33],-31,473],
 selma:       [277,328,171,650,[-108,427,33],[94,304,102],-114,545],
 sinan:       [264,336,118,656,[-116,416,33],[121,410,32],-85,495],
 eleni:       [266,302,152,645,[-65,314,98],[103,419,70],-94,535],
 yusuf:       [284,366,122,625,[-99,410,36],[117,417,33],-56,486],
 marko:       [306,334,122,664,[-127,414,82],[114,415,34],9,505],
 zehra:       [275,329,142,669,[-97,422,29],[61,291,111],-70,532],
 ester:       [266,314,128,658,[-79,418,90],[108,425,31],-83,591],
 niko:        [276,344,129,654,[-116,416,84],[117,410,36],-64,547],
 meryem:      [302,321,162,638,[-101,434,83],[55,321,105],-106,560],
 hasan:       [281,329,123,647,[-122,422,79],[116,416,79],-56,466],
 archer:      [290,336,146,604,[-113,430,36],[122,432,82],54,431],
 guard:       [310,338,149,616,[-109,311,110],[105,373,73],-61,498],
 porter:      [285,347,132,650,[-111,413,36],[111,415,35],-53,484],
 student:     [277,327,137,657,[-90,416,31],[77,364,94],-63,523],
 farmer:      [296,327,167,641,[-48,315,104],[103,417,35],-91,524],
 sailor:      [303,336,127,638,[-107,412,65],[105,415,35],-57,504],
};
const sleeves={
 ali:0x963a21,marko:0xd9bb8d,niko:0xe3cda9,yusuf:0xdcc7ab,porter:0xe1c9a2,sailor:0xd9bd98,
 idris:0xc28d46,selma:0xc18432,konur:0x6e6654,guard:0x81291f,'kemal-reis':0x1a3043,
};
const trousers={
 konur:0x71311d,zaganos:0x6d252d,marko:0x3a3942,ali:0x503927,niko:0x352c29,yusuf:0x343340,
 sailor:0x432919,porter:0x44362a,'kemal-reis':0x202333,guard:0x493a32,
};
export function pose(person){
 const [beltTop,beltBase,shoulderTop,gather,left,right,fabricX,fabricY]=marks[person.id];
 const {id,female,armour}=person;
 return {...person,beltTop,beltBase,shoulderTop,gather,left,right,fabricX,fabricY,
  small:person.sheet===7,sleeve:sleeves[id]||person.coat,
  pants:trousers[id]||0x3d2c21,skin:female?0xc78c65:0xb3754e,
  mail:armour||['akca','lala-sahin','suleyman-pasa','gedik-ahmed','hadim-sinan'].includes(id),
  loose:['davud','candarli-ali','bayezid-pasa','ali-kuscu','candarli-halil','hurrem','student','ester','haci-ivaz','nilufer'].includes(id),
  short:person.hem<450,
 };
}
