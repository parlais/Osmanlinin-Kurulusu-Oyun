// Belgeli yapılara dokunmadan sivil dokuya bakmak için isteğe bağlı katman.
// Adresler, cepheler ve tezgâhlar temsilîdir. Tarih kaydı veya harita izi eklemez.
import {terrain,randomStream,reserve} from './semt.mjs';
import {variety} from './arka.mjs';
import {toolkit,boards,timber,oak,linen,scarlet,teal,rug,stone,brick} from '../../Mekan/geometri.mjs';
const {sin,cos,hypot,min,max,abs,PI}=Math;

// Çarşı ve mesken bağlamlarını ayrı tut. Dönemi kapalı bir çapa kullanılamaz.
const centers={
 gumulcine:['','imaret kapi'],
 kostendil:['','kolusa'],
 vidin:['','sratsimir petka panteleimon'],
 yayca:['','meryem papaz yeralti'],
 ayasuluk:['','hamam isabey'],
 izmir:['rihtim','kalafat hisar rihtim'],
 koron:['','borgo'],
 kili:['','iskele su'],
 akkirman:['sivil','sivil'],
 inegol:['ishak hamam','yildirim ishak medrese turbe hamam'],
 beysehir:['carsi bedesten','esref hamam medrese carsi bedesten'],
 adana:['eski yag','akca kilise eski yag kucuk konak medrese ulu hamam'],
 sinop:['iskele','alaeddin pervane saray dogu iskele'],
 modon:['','liman yuhanna'],
 sam:['hamam cabiye','emevi turbe hamam cabiye sark'],
 halep:['carsi sabun','ulu sabun antakya hamam husrev carsi'],
 aris:['','sehir mescit'],
 yenisehir:['bali','ulu postinpus cinarli bali kumluk'],
 kutahya:['kapan','balikli vacidiye kursunlu ulu yakub ishak asagi kapan karagoz'],
 manisa:['han','ulu saruhan hatuniye han sultan hamam sifa'],
 sivas:['palas','sifaiye sifaiye-onarim cifte cifte-onarim buruciye gok ulu ulu-onarim palas'],
 nigbolu:['','kilise'],
 varna:['','liman'],
 kefe:['dok','dok sarkis melekler'],
 otranto:['','katedral katedral-onarim pietro liman'],
 egriboz:['iskele','meryem meryem-fatih bailo iskele'],
 istanbul:[
  'bedesten beyazit galata galata-ilk galata-son mahzen',
  'aya aya-fatih aya-son kucuk-kilise kucuk-cami zeyrek-kilise zeyrek-okul zeyrek-cami khora khora-gecis kariye-cami havari pammakaristos patrikhane galata galata-ilk galata-son eyup fatih bedesten beyazit suleyman sehzade mihrimah haseki barbaros'
 ],
 bursa:['emir bedesten koza','orhan ulu bedesten yer bey yesil hudavendigar yildirim muradiye'],
 iznik:['firin','kilise ayasofya medrese ozbek suleyman firin nilufer yesil'],
 izmit:['pazar carsi','kapi pazar orhan hamam iskele carsi'],
 edirne:['pazar bedesten','kule pazar ulu bedesten yildirim mihal sahmelek beylerbeyi hadis muradiye hamam yeni'],
 gelibolu:['','ic iskele buyuk azeb'],
 filibe:['carsi','taksim cuma imaret carsi'],
 sofya:['merkez','rotunda bazilika buyuk petka merkez'],
 konya:['pazar','karatay ince sircali mevlana-ilk mevlana pazar'],
 amasya:['','gok bimar bayezid burmali konak'],
 selanik:['bakircilar bakircilar-sonra','rotunda ayasofya dimitrios havariler acheiro eskicuma bakircilar bakircilar-sonra orfanos hamam'],
 trabzon:['iskele','panagia fatih eugenios iskele'],
 rodos:['meydan','deniz katedral eski-katedral hastane konuk borgo meydan'],
 kahire:['han','ezher zuveyle hasan tulun kalavun futuh nasr han'],
 belgrad:['pazar','metropolit kilise kilise-cami pazar mahalle'],
 viyana:['eski-pazar yeni-pazar','stefan iskoc rupert maria minoriten eski-pazar yeni-pazar'],
 bagdat:['mercan kerh','mustansir gazel mercan suhreverdi iskele kerh geylani-ilk geylani'],
 budin:['cumartesi pazar','meryem suleyman magdalena nikolaos cumartesi sinagog yuhanna aziz-gyorgy pazar'],
 estergon:['','asagi'],
};
function points(map){
 const rules=centers[map.city.id];
 if(!rules)return [];
 return rules.map(keys=>keys.split(' ').map(k=>map.places.find(p=>p.id===k)).filter(Boolean))
}
export function vicinity(map,houses){
 const [markets=[],rows=[]]=points(map),stalls=[],lanes=[];
 if(!houses.length||(!markets.length&&!rows.length))return {stalls,lanes};
 const s=map.scale,{id}=map.city;
 const {available}=terrain(map),used=houses.map(h=>[h.x/s,h.z/s,hypot(h.width,h.depth)/(2*s)]);
 const free=(x,z,r)=>used.every(([a,b,e])=>(a-x)**2+(b-z)**2>(e+r+.65)**2);
 const early=(id==='istanbul'&&map.year<1460)||(id==='bursa'&&map.year<1340);
 const dense=['istanbul','bursa','edirne','konya','viyana','bagdat','kahire','selanik','sam','halep'].includes(id);
 const budget=id==='istanbul'?(early?156:340):dense?214:118;
 function street(p,shop,row,turn){
  const total=shop?stalls:lanes;
  const cap=shop?61:budget;
  const lot=p.plot,span=max(p.symbolSize,lot?.extent||0)/s;
  const cx=(lot?.x??p.x)/s,cz=(lot?.z??p.z)/s;
  const rand=randomStream([id,'mahalle',p.id,shop?'carsı':'ev',row,turn].join('/'));
  const base=(lot?.yaw||0)+turn*PI*.5+(rand()-.5)*(shop?.22:.51);
  const dx=sin(base),dz=cos(base);
  const distance=span*.71+reserve(p)+(shop?5.45:markets.includes(p)?23:12.1)+row*(shop?9:19);
  const length=shop?3+Math.floor(rand()*4):early?3:dense?6:4;
  const shift=(rand()-.5)*(shop?13:37),spacing=shop?6.88:15.8+rand()*2.35;
  const first=total.length;
  for(let j=0;j<length&&total.length<cap;j++){
   if(!shop&&rand()<(early?.34:.16))continue;
   const lateral=shift+(j-(length-1)/2)*spacing;
   const away=distance+rand()*(shop?1.1:4.8)+lateral*lateral*(rand()-.5)*.004;
   const x=cx+dx*away+dz*lateral,z=cz+dz*away-dx*lateral;
   const yaw=base+PI+(rand()-.5)*(shop?.091:.23);
   const model=shop?'tezgah-'+Math.floor(rand()*3):variety(id,id==='izmit'&&rand()>.62?'house-izmit':'',rand());
   const width=shop?4.16+rand()*.7:8.4+rand()*2.8,depth=shop?3.2+rand()*.43:width*(model==='dik'?1.03:.89);
   const r=hypot(width,depth)/2;
   const step=shop?3.65:8.2,fx=x+sin(yaw)*step,fz=z+cos(yaw)*step;
   if(s*(max(abs(x),abs(z))+r)>=88||!free(x,z,r)||!free(fx,fz,1.1))continue;
   if(!available({x,z,r,fx,fz,offset:0})||!available({x:fx,z:fz,fx,fz,r:1.1,offset:0}))continue;
   if(map.floor&&abs(map.floor(x*s,z*s)-map.floor(fx*s,fz*s))>step*.21*s)continue;
   total.push({model,x:x*s,z:z*s,yaw,width:width*s,depth:depth*s,front:[fx*s,fz*s],near:p.id});
   used.push([x,z,r],[fx,fz,1.1])
  }
  // Tek kalmış bir tezgâh dizisi oluşturma.
  if(shop&&total.length-first===1){total.pop();used.splice(-2)}
 }
 for(let side=0;side<4;side++)for(const p of markets)street(p,true,0,side);
 for(let row=0;row<(early?1:2);row++)for(let side=0;side<4;side++)for(const p of rows){
  if(lanes.length>=budget)break;
  street(p,false,row,side)
 }
 return {stalls,lanes}
}

// M01 paftasındaki eğimli iki renkli bez örtü ve satış tezgâhı.
// Kumaşta hafif bir sehim, arka sırada rulo ve sandık, önde mal kapları.
export function stall(T,texture,id){
 const {box,face,beam,cyl,finish}=toolkit(T,texture,173);
 const theme=+id.at(-1),dye=[scarlet,teal,linen][theme];
 const wheat={...linen,tint:0xe5b359},spice={...brick,tint:0xe67143},herb={...teal,tint:0x849a47};
 for(const x of [-1.86,1.86]){
  for(const z of [-1.25,1.25]){
   const h=z>0?2.4:3.02;
   box(x,h/2,z,.125,h,.125,oak);
   beam([x,h-.63,z],[x*.78,h-.13,z],.087,oak)
  }
  beam([x,3,-1.25],[x,2.41,1.25],.135,oak)
 }
 box(0,2.36,1.25,3.84,.12,.13,timber);
 box(0,2.97,-1.25,3.9,.12,.13,timber);
 for(let i=0;i<9;i++){
  const a=(i-4.5)*.48,b=a+.48,m=i%2?(theme===2?scarlet:linen):dye;
  const row=[[-1.62,3.13],[-.2,2.69],[1.26,2.45],[1.63,2.34],[1.63,2.1]];
  for(let j=1;j<row.length;j++){
   const [z,h]=row[j-1],[v,y]=row[j];
   face([a,h,z],[a,y,v],[b,y,v],[b,h,z],m)
  }
 }
 for(const x of [-1.54,1.54])box(x,.4,.68,.16,.8,.86,timber);
 box(0,.85,.68,3.56,.15,1,boards);
 box(0,.57,1.21,1.76,.72,.04,theme===0?rug:dye);
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.81;
  if(theme===1){
   box(x,.991,.66,.67,.13,.78,i%2?linen:scarlet);
   box(x,1.124,.64,.64,.14,.72,i%2?teal:linen)
  }else{
   cyl(x,1.05,.65,.246,.25,oak,8,.361);
   cyl(x,1.246,.65,.321,.174,[herb,wheat,spice,linen][(i+theme)%4],8,.076)
  }
 }
 box(-.82,.41,-.74,1.36,.82,.78,boards);box(-.82,.86,-.74,1.45,.13,.86,oak);
 for(let j=0;j<3;j++)cyl(.25+j*.56,.64,-.81,.243,1.28+j*.14,[dye,stone,rug][j],8);
 return finish('Çarşı tezgâhı · '+id,1,[5,4])
}
