// Dış mahallelerin evleri ve liman tekneleri, görev alanı dışındaki gerçek
// yüzey kotlarına oturur. Aynı sefer kodu aynı yerleşimi verir.
import {propSizes} from '../Esya/olculer.mjs';
const tier={
 bursa:3,'bursa-teslim':2,'bursa-abluka':2,iznik:3,'iznik-teslim':2,izmit:3,edirne:3,
 'edirne-1451':3,'istanbul-1422':2,'istanbul-1453':3,'istanbul-iase':3,'istanbul-deprem':3,
 'kanuni-divan':3,'kanuni-mirasi':3,'suleymaniye-temel':3,suleymaniye:3,halic:3,trabzon:2,
 'rumeli-hisari':2,kahire:3,selanik:2,sofya:2,'edirne-ulak':3,'edirne-devir':3,
 'edirne-ulufe':3,'bursa-culus':3,'bursa-onarim':3,'bursa-imar':3,viyana:2,konya:2,
 'rumeli-mahalle':2,'yenişehir':2,yenisehir:2,'yenisehir-haber':2,filibe:2
};
const hamlet=new Set('sogut sogut-pazari yayla karesi kefe'.split(' '));
const openSea=new Set('halic preveze rodos donanma malta gelibolu modon-koron otranto bogaz-trafigi deniz'.split(' '));
const ship=new Set(['boat','raft','galley','cog']);
const dense=key=>tier[key]||(/(ticaret|mahalle|tersane|saray|imar|vakif|ulufe|arsiv)/.test(key)?2:0);
// Sıkıştırılmış görev alanında birincil yapıya göre yaklaşık yönler.
// X doğu, Z güney. İlk iki sayı arama merkezi, üçüncüsü en büyük açıklık.
// Önce seçilen kenarda uygun taban ara. Yer daralınca yönü koruyup küçült.
const rim={
 'yenisehir-haber':{'yenisehir-ulu':[6,33,8.75]},
 sahkulu:{'kutahya-ulu':[26,33,9.4],'kizilkaya-susuz':[-9,33,8.15]},
 'manisa-haberi':{'manisa-ulu':[-24,33,9.4],'manisa-kale':[-16,42,9.3]},
 'sivas-amasya':{'sivas-sifaiye':[43,10,7.2]},
 'dogu-menzil':{
  'sivas-cifte':[-39,-8,9.45],'sivas-buruciye':[3,-33,8.4],'sivas-ulu':[39,8,8.45]
 },
 'dogu-yolu':{'sivas-kale':[-19,33,9.65],'sivas-gok':[-10,46,8.4]},
 nigbolu:{'nikopol-castle':[-40,-12,10.35]},
 kosova:{'balkan-reeds':[-25,-33,4.72]},
 'kosova-1448':{'balkan-reeds':[-25,-33,4.72]},
 varna:{'varna-mound':[-38,4,5.6]},
 'anadolu-haber':{
  'bursa-hudavendigar':[-39,-32,8.8],'bursa-emirhan':[39,0,8.8],'bursa-orhan':[46,10,8.4]
 },
 hamid:{'beysehir-kapi':[21,-34,9],'beysehir-medrese':[-50,6,8.4]},
 camurlu:{'samokov-ruins':[7,38,8.5]},
 'ege-ticaret':{'ayasuluk-harbor':[-41,9,10.2]},
 'anadolu-gorusme':{
  'iznik-istanbul':[-10,-34,9.2],'iznik-yesil':[39,-8,9.7],'iznik-yenisehir':[-14,34,8.6]
 },
 'tuna-iase':{'silistra-port':[-42,7,9.7]},
 'balkan-kisi':{'pirdop-elenska':[-1,-49,8.7]},
 bosna:{'jajce-fort':[16.5,-44,9.7],'jajce-falls':[41,5,11.8]},
 'kili-akkirman':{'chilia-landing':[-41,7,10.4]},
 tersane:{'sinop-pervane':[11,-49,8.7]},
 'modon-koron':{'methoni-bembo':[-8,-34,9.4],'koroni-borgo':[3,-51,8.7]},
 sina:{
  'damascus-umayyad':[13,-34,9.1],'damascus-saladin':[8,-43,6.7],
  'damascus-citadel':[3,-39,9.5],'damascus-east':[39,-21,8.8]
 },
 'dogu-kisi':{
  'aleppo-citadel':[39,-5,9.65],'aleppo-sabun':[2,-31,7.9],
  'aleppo-hammam':[51,13,6.9],'aleppo-husrev':[26,44.5,8.2]
 }
};
// Yerel +Z daima suya bakar. İlk değer kıyının hangi yanının su
// olduğunu, diğer ikisi model derinliği cinsinden son kara sırası ile
// ilk su sırasını gösterir. Kot düzeltmesi Esya/modeller.mjs içindedir.
const banks={
 'ayasuluk-harbor':[1,-.13,.045], 'chilia-landing':[1,-.125,.16],
 'silistra-port':[1,-.315,-.105], 'jajce-falls':[-1,-.21,.08]
};
// Yalnızca yaklaşık yerleşme kesimi bilinen yerlerde adı tek bir eve
// bağlamadan küçük bir küme göster. Açık ova ve menzil yoluna taşma.
const edges={
 yenisehir:[-12,-34,7,'Karargâh çevresi',['house','tent','barn','house','wheat']],
 'yenisehir-haber':[10,34,8,'Yenişehir yolu',['house','house-bursa','barn','house']],
 kutahya:[39,-10,8,'Hisarın doğu eteği',['house','house-bursa','house','barn']],
 sahkulu:[14,33,5,'Kütahya yolu',['house','house','tent','wheat']],
 'bati-anadolu':[-19,33,7,'Saruhan ili',['house','house-bursa','olive','house']],
 'manisa-haberi':[-26,34,6,'Kale yamacı',['house','house-bursa','olive','house']],
 'dogu-menzil':[-18,-33,4,'Topraktepe çevresi',['house','barn','house']],
 'dogu-yolu':[1,36,4,'Sivas menzili',['house','barn','tent','house']],
 nigbolu:[14,-33,4,'Niğbolu eteği',['house','house','barn']],
 kosova:[39,16,4,'Priştine yönü',['house','house','barn']],
 'kosova-divan':[39,16,4,'Priştine yönü',['house','house','barn']],
 'kosova-1448':[39,16,4,'Priştine yönü',['house','house','barn']],
 varna:[39,-6,4,'Varna yolu',['house','house','tent']],
 mohac:[21,-33,4,'Mohaç yönü',['house','house','barn']],
 // Domaniç'te yaz konakları, Koluşa'da köy kilisesinin çevresi.
 // Çerven batıdaki yerleşmeyi, meşe topluluğu Ağaçdenizi'ni gösterir.
 yaylak:[-36,-12,5,'Yaz otlakları',['tent','tent','bush','haystack'],.68],
 'balkan-ittifaki':[-38,22,5,'Koluşa çevresi',['house','barn','house','wheat']],
 'rumeli-mahalle':[-38,-8,6,'Çerven çevresi',['house','house','barn','wheat']],
 'anadolu-haber':[38,4,7,'Hanların çevresi',['house-bursa','house','house-bursa','warehouse']],
 hamid:[4,-33,5,'Beyşehir çarşısı',['market','house','house','barn'],.67],
 'anadolu-gorusme':[37,-9,6,'İznik sur içi',['house-iznik','house','house-iznik','house']],
 bosna:[-4,-33,5,'Yayça kale eteği',['house','house','barn'],.69],
 // Ayasuluk'ta kalenin eteğini, Sinop'ta iç kale ile doğudaki ticaret
 // kesimini, İzmir'de onarım alanını izleyen temsili ev ve ambarlar.
 'ege-ticaret':[32,-28,6,'Ayasuluk eteği',['house-izmit','house','house','warehouse']],
 tersane:[37,-12,6,'Sinop liman çevresi',['house-izmit','house','warehouse','house'],.74],
 'ege-onarim':[-38,-7,5,'İzmir liman çevresi',['house-izmit','house','warehouse','house'],.74],
 // 1553'te ordu Halep'in kuzeybatısında kışlar. 1517'deki su
 // durağında Şam yapılarının karşı ucunda yalnız menzil çadırları var.
 'dogu-kisi':[-32,-34,5,'Halep kışlağı',['tent','tent','barn']],
 sina:[-39,1,4,'Arîş menzili',['tent','tent','palm']]
};
// Dar görev alanının dışında kalan mimari odaklar. Tekil bir sahnenin
// kapısı ya da görev eşyasıyla çakışmaması için çevre taramasına girerler.
export const suburbs={
 ...Object.fromEntries(Object.entries(rim).map(([scene,targets])=>[scene,Object.keys(targets)])),
 'bursa-imar':['mosque'],'kanuni-divan':['mosque'],
 'iznik-kesif':['iznik-istanbul','iznik-sophia','iznik-theatre'],
 'top-yolu':['theodosian-gate','tekfur'],
 konya:['konya-alaeddin','konya-palace','konya-mevlana','konya-ince','konya-karatay'],
 karaman:['konya-alaeddin','konya-palace','konya-ahmedek','konya-sircali','konya-karatay'],
 'karaman-sinir':['konya-alaeddin','konya-mevlana','konya-karatay'],
 filibe:['plovdiv-nebet','plovdiv-hisar'],
 sofya:['sofia-gate','sofia-george','sofia-sophia'],
 malta:['st-angelo','st-michael','castile-post','birgu-auberge','birgu-hospital'],
 ankara:['ankara-akkale','ankara-zindan','ankara-arslan','ankara-ahi','ankara-augustus'],
 pelekanon:['darica-castle'],selanik:['thess-apostles'],
 rodos:['rhodes-palace','amboise-gate','marine-gate','rhodes-hospital'],
 irakeyn:['bagdat-mustansir','bagdat-palace','bagdat-zumurrud']
};
export function neighbours(key,scene,ground,size,compact=false){
 let seed=2117;
 for(const c of key)seed=Math.imul(seed,157)+c.charCodeAt(0);
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const pick=a=>a[(random()*a.length)|0],jitter=k=>k*(random()-.5);
 const urban=dense(key)||(scene.placements.filter(p=>p.layer==='mekan').length>=15?2:0);
 const limit=compact?.632:1;
 const data=[],{abs,max,cos,sin,PI,hypot}=Math;
 const occupied=[...ground.obstacles];
 function add(id,x,z,yaw,scale,group){
  const [w,d]=size[id],water=ship.has(id),bank=banks[id];
  const r=hypot(w,d)*scale*.5;
  if(abs(x)<32.5+r&&abs(z)<26.5+r)return false;
  if(occupied.some(p=>hypot(x-p.x,z-p.z)<p.r+r+.21))return false;
  const h=[];
  const rows=bank?[-.5,bank[1],bank[2],.5]:[-.5,0,.5];
  for(const u of bank?[-.5,-.25,0,.25,.5]:[-.5,0,.5])for(const v of rows){
   const a=x+scale*(u*w*cos(yaw)+v*d*sin(yaw)),b=z+scale*(v*d*cos(yaw)-u*w*sin(yaw));
   const depth=ground.waterDepth(a,b);
   if(bank&&v>=bank[2]){
    if(depth<.16)return false;
    continue
   }
   if(water?depth<.48:depth>-.33||ground.roadDistance(a,b)<.35)return false;
   h.push(ground.heightAt(a,b))
  }
  // Ayasuluk'ta deponun 1,67 birim yüksekliğindeki taş kaidesi yamaca
  // gömülebilir. Dükkân döşemesi en az 0,20 yerel birim açıkta kalsın.
  if(id==='ayasuluk-harbor'){
   if(max(...h)>1.12*scale-.065)return false
  }else if(!water&&(max(...h)-Math.min(...h)>.235||bank&&max(...h)>.22))return false;
  // Geniş duvar temelleri en düşük köşeye, tek köklü bitkiler ve taşlar
  // merkezdeki toprağa oturur. Su ve kök payları dünya kurulurken eklenir.
  const layer=water?'esya':propSizes[id]?'cevre':'mekan';
  const y=water||bank?-.05:layer==='cevre'?ground.heightAt(x,z):Math.min(...h)-.015;
  const entry={asset:id,id:key+'-ceper-'+(data.length+1),x,y,z,yaw,scale,group,layer,extra:true};
  occupied.push({x,z,r});data.push(entry);
  return true
 }
 for(const [i,id] of (suburbs[key]||[]).entries()){
  if(!size[id])continue;
  const extent=Math.max(...size[id]);
  const positions=[],target=rim[key]?.[id],bank=banks[id];
  if(bank){
   // Kıyı çizgisi oyun alanının dışında kıvrılır. Bir tekne gibi
   // bütünüyle suya koyarsak rıhtımın arkasında açıklık kalır.
   if(!scene.water.length)continue;
   const [x,z]=target,[sign]=bank;
   const bankAt=u=>z-sign*ground.waterDepth(u,z);
   for(let i=0;i<=48;i++){
    const a=x+Math.ceil(i/2)*(i%2?-.5:.5);
    const slope=(bankAt(a+2)-bankAt(a-2))/4;
    const yaw=(sign<0?PI:0)-Math.atan(slope);
    positions.push([a,bankAt(a),yaw])
   }
  }else if(target){
   // Yamaçlarda iki büyük çıkıntı arasındaki dar düzlükler için daha sık
   // örnekle. Arama sahnenin tek kenarında, yapı yüzü içeriye dönük.
   const [x,z]=target,narrow=key==='sivas-amasya'||key==='varna'||key==='dogu-kisi';
   const step=narrow ? .5 : 1.5,side=abs(x)>32;
   const yaw=side?(x<0?PI/2:-PI/2):(z<0?0:PI);
   for(let u=-12;u<=12;u+=step)for(let v=-12;v<=12;v+=step){
    if(hypot(u,v)>12)continue;
    if(side?abs(x+u)<32.5:abs(z+v)<26.5)continue;
    positions.push([x+u,z+v,yaw])
   }
  }else for(const offset of [0,2.5,5,7.5,10]){
   for(let j=-10;j<=10;j++){
    const a=j*3.3;
    positions.push([a,-33-offset,0],[a,33+offset,PI],[-39-offset,a,PI*.5],[39+offset,a,-PI*.5])
   }
  }
  const aim=target||[[-9,-31],[17,-31],[-39,0],[39,2],[0,32]][i%5];
  const cost=([x,z])=>hypot(x-aim[0],z-aim[1])+(target?0:Math.max(0,z)*.34);
  if(!bank)positions.sort((a,b)=>cost(a)-cost(b));
  let placed=false;
  const factors=bank?[1,.86,.73,.61]:[1,.82,.66,.5];
  const spans=target?factors.map(f=>target[2]*f):[10.5,8.75,7.35,6,4.72,3.8];
  for(const span of spans){
   const scale=Math.min(.99,span/extent);
   const shift=bank?scale*size[id][1]*(bank[1]+bank[2])/2:0;
   for(const [x,z,yaw] of positions){
    if(target&&key==='nigbolu'&&(z<=-19||z>=-5))continue;
    const named=id!=='mosque';
    if(add(id,x-shift*sin(yaw),z-shift*cos(yaw),yaw,scale,named?'Tarihî çevre':'Temsilî mahalle mescidi')){
     data.at(-1).landmark=named;data.at(-1).designated=true;placed=true;break
    }
   }
   if(placed)break
  }
 }
 // Komşu parseller aynı sokağa bakar. Tarlalar ve evler bölgeye göre değişir.
 const cultural=['kahire','irakeyn'].includes(key)?['cairo-house','cairo-house','cairo-house','warehouse']:
  ['viyana','budin'].includes(key)?['vienna-house','vienna-house','barn']:
  key.includes('iznik')?['house-iznik','house-iznik','house','house-bursa']:
  key.includes('bursa')?['house-bursa','house-bursa','house','house-iznik']:
  key.includes('izmit')?['house-izmit','house-izmit','warehouse','house']:
  ['house','house-bursa','house-iznik','house-izmit'];
 const edge=edges[key];
 const want=Math.ceil((edge?edge[2]:urban?urban*10:hamlet.has(key)?11:scene.biome==='desert'?2:3)*limit);
 const places=[];
 for(let row=0;row<3;row++)for(const s of [-1,1]){
  for(let i=-5;i<=5;i++){
   const x=i*7.55+(row%2)*3.7+jitter(1.45);
   places.push([x,s*(31.24+row*7.24+jitter(1.22)),s>0?PI:0]);
   places.push([s*(37.44+row*7.24+jitter(1.46)),x,-s*PI*.5]);
  }
 }
 // Dağ ve liman yamaçlarında evler için daha dar aralıklarla yer ara.
 // Yön ve zemin açıklıkları, geniş parsellerdeki kuralları izler.
 if(edge?.[5]){
  const [x,z]=edge,side=abs(x)>32;
  const angle=side?(x<0?PI/2:-PI/2):(z<0?0:PI);
  for(let i=-18;i<=18;i+=1.5)for(let j=-18;j<=18;j+=1.5){
   if(side?abs(x+i)>34:abs(z+j)>28)places.push([x+i,z+j,angle])
  }
 }
 let count=0;
 const distance=([x,z])=>hypot(x-edge[0],z-edge[1]);
 if(edge)places.sort((a,b)=>distance(a)-distance(b));
 for(const [x,z,a] of places){
  if(count>=want||edge&&distance([x,z])>25)break;
  if(edge&&key.startsWith('kosova')&&(x<0||z<0))continue;
  if(edge&&key==='mohac'&&(x<0||z>0))continue;
  if(!edge&&random()<(urban?.146:.65))continue;
  const options=edge?edge[4]:urban?cultural:hamlet.has(key)?['tent','house','house','wheat','wheat']:['tent','bush','rock','boulder'];
  const id=edge?options[count%options.length]:pick(options),scale=(edge ? edge[5]??.79 : urban ? .92 : .881)+jitter(.16);
  if(!size[id])continue;
  if(add(id,x,z,a+jitter(edge||urban ? .231 : .694),scale,edge?edge[3]:urban?'Dış mahalle':'Kır çevresi')){
   count++;
   if(random()>.46){
    const tree=scene.biome==='desert'?'palm':scene.biome==='winter'?'snow-pine':pick(['cypress','bush','bush']);
    add(tree,x+cos(a)*4.727,z-sin(a)*4.727,random()*PI,.747+random()*.2,'Dış bahçe')
   }
  }
 }
 if(scene.water.length){
  const ships=Math.ceil(limit*(openSea.has(key)?7:urban?4:2));
  let n=0;
  for(let i=0;i<130&&n<ships;i++){
   const id=openSea.has(key)?pick(['boat','galley','cog']):pick(['boat','boat','raft']);
   const dx=jitter(102),dz=jitter(94);
   if(add(id,dx,dz,jitter(5.1),.74+random()*.187,'Açık su'))n++
  }
 }
 return data
}
