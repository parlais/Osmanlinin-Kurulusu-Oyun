// Seçime bağlı, temsili mahalleler. Kaynaklar ve dönem tercihleri README.md'de.
// Yalnız chart() tarafından o yıla açılmış, adı burada seçilen yolların
// belirtilen kesimlerinde ev öner. Kayıt sırası ve pasif yollar etkisizdir.
const plain='house',bay='house-bursa',shop='house-iznik',fish='house-izmit';
const court='cairo-house',gable='vienna-house';
const shapes={
 [plain]:[6,5],[bay]:[7,6],[shop]:[6,5],[fish]:[6,5],[court]:[7,6],[gable]:[7,6]
};
const simple=[plain],town=[plain,plain,bay],street=[bay,bay,plain],market=[plain,bay,shop,plain];
const port=[plain,fish,plain,bay],ceramics=[plain,plain,shop],central=[gable,gable,plain];
const wallCity=['Theodosios','Blakhernai','Haliç surları','Marmara surları'];
const rhodes=['Kuzey suru','Kara suru','Ticaret limanı'];
const thessaloniki=['Batı kara','Yukarı kentin','Akropolü ayıran','Doğu kara','Deniz suru'];
// İlk ve son yol düğümünü belirt. Örneğin 1,3 aralığı 1–2 ve 2–3 kesimleridir.
// Sur adları bir kapalı alan için sıra ile birleştirilir. Bilinmeyen hat atlanır.
const lane=(prefix,limit,types,start=0,end=Infinity,inside=null)=>({prefix,limit,types,start,end,inside});
function selection({city,year,inset}){
 switch(city.id){
  case 'gumulcine':
   return [lane('Evrenos İmareti',8,simple,0,2)];
  case 'kostendil':
   return [lane('Koluşa',8,simple,0,2)];
  case 'vidin':
   return inset?[lane('Vidin eski yerleşmesi',14,simple,0,3)]:[];
  case 'yayca':
   return [lane('Papaz Kapısı',8,simple,0,3)];
  case 'inegol':
   return [lane('İshak Paşa Külliyesi',18,market),lane('Külliye ve hamam',12,town)];
  case 'beysehir':
   return [lane('Cami önündeki ana yol',11,ceramics),lane('Kuzey kapısından çarşıya',13,town)];
  case 'adana':
   return [lane('Batı kıyısındaki yerleşim',36,town),lane('Ramazanoğlu çevresi',23,[plain,court,plain])];
  case 'sinop':
   return [lane('Cami ve medrese',12,town),lane('Alâeddin’den Saray',26,port,1,8)];
  case 'ayasuluk':
   return [lane('İsa Bey',9,simple,2,5)];
  case 'izmir':
   return [lane('Kemeraltı yayı',24,port,0,5)];
  case 'modon':
   return [lane('Büyük meydan',17,port,1,3),lane('Liman kapısına',12,port,0,2)];
  case 'koron':
   return [lane('Borgo’dan',9,port,0,6)];
  case 'kili':
   return [lane('Kili’de su',8,simple,0,1)];
  case 'akkirman':
   return [lane('Kili Kapısı',21,town,1,6)];
  case 'sam':
   return [lane('Düz Cadde',61,[court],0,6),lane('Çarşı ve Emeviyye',38,[court])];
  case 'halep':
   return [lane('Antakya Kapısı',59,[court]),lane('Ulucami ile hanların',28,[court])];
  case 'aris':
   return [lane('Vadi batısında',6,[court])];
  case 'sogut':
   return year>=1421?[lane('Vadi içi',8,simple,1,3)]:[];
  case 'yenisehir':
   return year<1326?[lane('Bursa ile Bilecik',7,simple,2,4)]:
    [lane('Bursa ile Bilecik',20,town,2,6),lane('İznik ve Akbıyık',19,year>=1550?market:town,1,6)];
  case 'kutahya':
   return [lane('Kale eteği',25,town,1,6),lane('Balıklı ve çarşı',year<1414?18:34,market,1,6)];
  case 'manisa':
   return [lane('Kale kapısı',17,simple,1,5),lane('Çarşıdan şehzade',17,town),
    year>=1523&&lane('Çaybaşı ve Sultâniye',26,market,1,7)];
  case 'sivas':
   return [lane('Uzunçarşı',year===1401?8:29,market,0,6),
    lane('Mahalle Çarşısı',year===1401?6:25,year>=1514?street:simple,0,5)];
  case 'nigbolu':
   return [lane('Kale eteği ve kıyı',9,simple,0,3)];
  case 'varna':
   return [lane('Kale ile kıyı',13,port)];
  case 'kefe':
   return [lane('Pazar ve liman',24,port,1,6),lane('İç kale yaklaşımı',16,simple,0,4)];
  case 'egriboz':
   return [lane('Kotsou',16,market,0,5),lane('Dominiken meydanına',11,simple,1,5),lane('Geçit ile deniz',8,port)];
  case 'otranto':
   return [lane('Kara kapısından kaleye',year===1480.5?8:16,simple,1,8),
    lane('Katedral meydanı',9,simple,0,3),lane('San Pietro ve deniz',9,simple,1,5)];
  case 'preveze':
   return [lane('Kale ve iç liman',7,port,1,4)];
  case 'bilecik':
   return [lane('Kale eteği',8,simple,1,3),lane('Zâviye',8,simple,1,4),
    year>=1501&&lane('Kale eteği',8,town,3,5)];
  case 'bursa':
   return [
    lane('Kale içi',26,year<1340?simple:town,0,3,'Hisar çevresi'),
    lane('Saray yolu',13,year<1340?simple:town,0,2,'Hisar çevresi'),
    lane('Hanlar yolu',29,market,1,8),
    lane('Yıldırım yönü',12,town,0,1),
    lane('Yıldırım yönü',8,town,3,4),
    lane('Yeşil yönü',14,street,0,2),
    year>=1426&&lane('Çekirge yönü',8,town,1,2)];
  case 'iznik':
   return [lane('İstanbul–Yenişehir',43,year<1331?simple:town,1,6,'Nikaia'),
    lane('Göl–Lefke',49,year<1331?simple:ceramics,0,3,'Nikaia')];
  case 'izmit':
   return [lane('Hisar–liman',year<1523?22:34,year<1337?simple:town,1,5),lane('İskele çarşısı',24,port,1,4)];
  case 'gelibolu':
   return year<1356?[]:[lane('Liman yokuşu',10,simple,3,4),lane('Kıyı yolu',24,port,2,4),
    year>=1390&&lane('Liman yokuşu',12,town,4,5)];
  case 'edirne':
   return [
    lane('Kulekapı',22,town,0,4,'Hadrianopolis'),lane('Topkapı–Manyas',21,town,0,3,'Hadrianopolis'),
    lane('Keçeciler',17,market,0,3,'Hadrianopolis'),lane('Sur dışı pazar',11,market,4,7),
    year>=1414&&lane('Kulekapı',9,street,4,7),lane('Beylerbeyi',11,town,1,4),
    lane('Muradiye sırtı',8,town,2,4)];
  case 'filibe':
   return [lane('Yukarı kente',19,town,0,3,year<1411?'Üç Tepeler':null),
    lane('Muradiye’den',17,town,0,3),lane('Çarşı ve eski',8,market)];
  case 'sofya':{
   const ring=year<1382.5?'Sredets':null;
   return [lane('Batı Kapısı',19,town,0,4,ring),lane('Kuzey ve güney',30,town,0,6,ring),
    year>=1494&&lane('Kapı dışından',12,town,0,2)];
  }
  case 'konya':
   return [lane('Tepeden türbeye',29,town,0,3,'Selçuklu dış'),
    lane('Larende',14,simple,2,4,'Selçuklu dış'),lane('Kalenin batısı',23,town,0,4,'Selçuklu dış'),
    lane('Pazar yolu',12,market,0,3,'Selçuklu dış')];
  case 'amasya':
   return [lane('Nehir boyunca',36,street,0,5),lane('Nehir boyunca',31,town,5,9),
    lane('Kale kapısı ve çarşı',12,market,3,4)];
  case 'ankara':
   // Büyük ölçekte görünen savaş alanındaki yürüyüş hattı yerleşim değildir.
   return inset?[lane('Dış kaleden',10,simple)]:[];
  case 'selanik':
   return [lane('Mese • Leophoros',28,town,0,8,thessaloniki),
    lane('Aziz Dimitrios caddesi',24,town,0,9,thessaloniki),
    lane('Ayasofya ve yukarı',22,street,0,7,thessaloniki),
    lane('Yukarı kentten',12,town,0,5,thessaloniki),
    lane('Liman mahallesi',8,port,0,3,thessaloniki)];
  case 'istanbul':
   return [
    lane('Mese • Milion',21,market,2,6,wallCity),lane('Divanyolu',21,market,5,9,wallCity),
    lane('Mese • Havariyun',23,town,0,8,wallCity),lane('Fatih ve Edirnekapı',23,town,0,8,wallCity),
    lane('Mese • Altınkapı',11,town,0,4,wallCity),lane('Yedikule ve',11,town,0,4,wallCity),
    lane('Topkapı yaklaşımı',10,simple,2,4,wallCity),lane('Galata kıyısı',12,port,0,3),
    lane('Bedesten’den',16,market,0,5,wallCity),lane('Süleymaniye yolu',11,street,0,3,wallCity),
    lane('Eyüp yolu',6,town,3,5)];
  case 'trabzon':
   return [lane('Saray ekseni',24,town,1,5,'Hisarların'),lane('Liman yolu',28,port,1,4)];
  case 'rodos':
   return [lane('Magna et',36,ceramics,2,10,rhodes),lane('Magna et',10,simple,10,13,rhodes),
    lane('Güney kapısına',25,simple,0,7,rhodes),lane('Büyük Hastane',7,simple,0,1,rhodes)];
  case 'kahire':
   return [lane('Kasaba',37,[court],0,9),lane('Kapıdan kaleye',26,[court],0,5),
    lane('Güney mahalleleri',22,[court],1,5),lane('Kuzey kapıları',10,[court])];
  case 'belgrad':
   return [lane('Aşağı Şehir',19,town,4,7),lane('Pazar ve rıhtım',10,port,1,3)];
  case 'viyana':
   return [
    lane('Kärntner',14,[gable],0,3,'Ringmauer'),lane('Graben',16,[gable],0,3,'Ringmauer'),
    lane('Herrengasse',12,central,0,3,'Ringmauer'),lane('Tuchlauben',19,[gable],0,5,'Ringmauer'),
    lane('Kızıl Kule',12,central,1,4,'Ringmauer'),lane('Wollzeile',15,central,0,4,'Ringmauer'),
    lane('Neuer Markt',8,[gable],0,3,'Ringmauer')];
  case 'bagdat':
   return [lane('Hanlar ve medrese',20,[court]),lane('Sultan Kapısı',15,[court],0,3),
    lane('Horasan yoluna',15,[court],0,4),lane('Çarşıdan Tılsım',16,[court],0,4),
    lane('Güney kapısı',15,[court],0,4),lane('Kerh’ten batı',10,[court],0,1)];
  case 'budin':
   return [lane('Ana pazar ve',13,central),lane('Dominikenlerin',15,central,0,4),
    lane('Eski Yahudi',13,central,0,4),lane('Mecdelli Meryem',24,central,0,5),
    lane('Kuzey kilisesi',15,central,1,5)];
  case 'estergon':
   return [lane('Kıyı mahallesi',25,central,0,6)];
  case 'malta':
   return [lane('Strada della',11,simple,0,4),lane('Hastane sokağı',8,simple,0,5),
    lane('Birgu meydanı',11,simple,1,6),lane('Senglea sırt',16,simple,1,5)];
  case 'zigetvar':
   return year===1566?[lane('Eski Şehir’in',20,simple,1,5,'Eski Şehir palankası')]:[];
  default:
   return [];
 }
}

const {min,max,hypot,atan2,round}=Math;
const MAX_HOUSES=108;
const outside={bilecik:'Kaya üzerindeki',izmit:'İçkale çevresi',gelibolu:'İç kale çevresi',konya:'İç kale'};
// Aynı kesim başka bir yılda hâlâ duruyorsa aday sırası da değişmesin.
function randomStream(key){
 let state=2166136261;
 for(let i=0;i<key.length;i++)state=Math.imul(state^key.charCodeAt(i),16777619);
 return ()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
}
function edges(points,margin,closed=false){
 const result=[];
 for(let i=1;i<points.length+(closed?1:0);i++){
  const [ax,az]=points[i-1],[bx,bz]=points[i%points.length];
  const dx=bx-ax,dz=bz-az,length=hypot(dx,dz);
  if(length<.001)continue;
  result.push({ax,az,bx,bz,ux:dx/length,uz:dz/length,length,margin,
   loX:min(ax,bx),hiX:max(ax,bx),loZ:min(az,bz),hiZ:max(az,bz)});
 }
 return result;
}
function contains(zone,x,z){
 let inside=false;
 for(const {ax,az,bx,bz} of zone){
  if((az>z)!==(bz>z)&&x<ax+(bx-ax)*(z-az)/(bz-az))inside=!inside;
 }
 return inside;
}
function loop(walls,names){
 if(!names)return null;
 const pts=[];
 for(const part of [names].flat()){
  const path=walls.find(w=>w.name.startsWith(part))?.coords;
  if(!path?.length)return [];
  if(!pts.length)pts.push(...path);
  else {
   const [x,z]=pts.at(-1);
   const match=([a,b])=>hypot(x-a,z-b)<.1;
   if(match(path[0]))pts.push(...path.slice(1));
   else if(match(path.at(-1)))pts.push(...path.slice(0,-1).reverse());
   else return [];
  }
 }
 if(pts.length<4||hypot(pts[0][0]-pts.at(-1)[0],pts[0][1]-pts.at(-1)[1])>.1)return [];
 return edges(pts,0,true);
}
// Merkezden yol, kıyı ve sur parçasına uzaklık. Evin çevrel çemberi
// küçük yön düzeltmelerini ve çatı köşelerini de kapsar.
function tooClose(x,z,e,distance){
 if(x<e.loX-distance||x>e.hiX+distance||z<e.loZ-distance||z>e.hiZ+distance)return false;
 const dx=x-e.ax,dz=z-e.az;
 const s=min(e.length,max(0,dx*e.ux+dz*e.uz));
 return (dx-s*e.ux)**2+(dz-s*e.uz)**2<distance**2;
}
function crossed(x,z,fx,fz,e){
 // Yol cephesiyle ev arasına kısa bir duvar, dere veya kıyı sıkışmasın.
 if(max(x,fx)<e.loX||min(x,fx)>e.hiX||max(z,fz)<e.loZ||min(z,fz)>e.hiZ)return false;
 const before=(x-e.ax)*e.uz-(z-e.az)*e.ux;
 const after=(fx-e.ax)*e.uz-(fz-e.az)*e.ux;
 if(before*after>0)return false;
 const side=(a,b)=>(a-x)*(fz-z)-(b-z)*(fx-x);
 return side(e.ax,e.az)*side(e.bx,e.bz)<=0;
}
function reserve(p){
 // Avlu, hazire ve sarayların boşluğu simgenin kenarından başlar.
 const label=(p.id+' '+p.model+' '+p.name).toLocaleLowerCase('tr');
 if(/saray|palace|citadel|iç kale|hippodrome|hipodrom|mezarlık|manastır/.test(label))return 24;
 if(/cami|mescit|mosque|külliye|kilise|katedral|bazilika|sinagog|mezar|türbe|imaret|medrese|darüşşifa|tapına|şapel|meydan|church/.test(label))return 15;
 if(/kapı|gate|kale|fort|hisar|tower|kule|köprü|bridge|iskele|çifte hamam|tersane/.test(label))return 8;
 return 3;
}
function terrain(map){
 const unit=map.scale;
 const points=poly=>poly.map(([x,z])=>[x/unit,z/unit]);
 const metric=r=>({name:r.name,kind:r.kind,coords:points(r.coords),width:r.width});
 const roads=map.roads.map(metric),walls=map.walls.map(metric);
 const streams=map.streams.map(metric);
 const water=map.seas.map(poly=>edges(points(poly),2,true));
 const borders=[
  ...walls.flatMap(w=>edges(w.coords,7)),
  ...streams.flatMap(s=>edges(s.coords,(s.width||20)/2+2)),...water.flat()
 ];
 const streets=roads.flatMap(r=>edges(r.coords,max(5,(r.width||0)/2+1)));
 const blocked=loop(walls,outside[map.city.id]);
 // Ayak izine oturtulan modelin merkezi, konum işaretinden kayabilir.
 // İkisinin de çevresini koru. İzler ayrı parçalardan oluşabilir.
 const clearances=[],outlines=[];
 for(const p of map.places){
  if(p.plot?.axes){
   // Uzun su kemerini daireye çevirmek kollarından birini korumasız
   // bırakır. İki kolu ve aradaki boşluğu ayrı tut.
   for(const line of p.plot.axes)borders.push(...edges(points(line),11));
   continue
  }
  const margin=reserve(p),r=.71*p.symbolSize/unit+margin;
  clearances.push({x:p.x/unit,z:p.z/unit,r});
  if(p.plot?.extent>0){
   const {x,z,extent}=p.plot;
   clearances.push({x:x/unit,z:z/unit,r:.71*max(p.symbolSize,extent)/unit+margin});
  }
  for(const line of p.footprint?.lines||[]){
   const closed=line.length>=3&&line[0][0]===line.at(-1)[0]&&line[0][1]===line.at(-1)[1];
   const boundary=edges(points(line),2,closed);
   borders.push(...boundary);
   if(closed)outlines.push(boundary);
  }
 }
 const available=({x,z,fx,fz,r,offset},zone)=>{
  if(zone&&!contains(zone,x,z)||blocked&&contains(blocked,x,z))return false;
  for(const p of clearances)if((x-p.x)**2+(z-p.z)**2<(r+p.r)**2)return false;
  for(const e of streets){
   // Her cephenin baktığı yol en yakın sokaktır. Kavşak köşeleri açık kalır.
   if(tooClose(x,z,e,max(r+e.margin,offset-.004)))return false;
  }
  for(const e of borders){
   if(tooClose(x,z,e,r+e.margin)||tooClose(fx,fz,e,e.margin-2)||crossed(x,z,fx,fz,e))return false;
  }
  for(const outline of outlines)if(contains(outline,x,z))return false;
  for(const sea of water)if(contains(sea,x,z))return false;
  return true;
 };
 return {walls,roads,available};
}

// Kısa cepheler birlikte seçilir. Uzun hatlar, aralarında bahçe ve
// geçiş boşlukları kalan ikili, üçlü ve daha uzun sıralara bölünür.
function blocks(id,{types,start,end},road){
 const groups=[];
 const centerline=edges(road.coords.slice(start,end+1),0);
 for(const {ax,az,bx,bz,ux,uz,length} of centerline){
  if(length<18)continue;
  const key=[id,round(ax*10),round(az*10),round(bx*10),round(bz*10)].join('/');
  const rand=randomStream(key);
  const count=max(1,round(length/(86+rand()*24)));
  const section=length/count;
  for(let block=0;block<count;block++){
   for(const side of [-1,1]){
    const spacing=16.2+rand()*2.3;
    const n=max(1,min(Math.floor(section/spacing),3+Math.floor(rand()*4)));
    const free=max(0,section-(n-1)*spacing-18);
    const s=(block+.5)*section+(rand()-.5)*free;
    const nx=-side*uz,nz=side*ux;
    const base=atan2(-nx,-nz);
    const yaw=base+(rand()-.5)*.068;
    const setback=13.95+rand()*3;
    const rank=rand();
    const candidates=[];
    for(let i=0;i<n;i++){
     const model=types[Math.floor(rand()*types.length)];
     const [w,d]=shapes[model];
     const width=9.75+rand()*(model===plain?2.08:3.17),depth=width*d/w;
     const r=hypot(width,depth)/2;
     const along=s+(i-(n-1)/2)*spacing+(rand()-.5)*1.42;
     const fx=ax+along*ux,fz=az+along*uz;
     const offset=max(5.18+r,setback+(rand()-.5)*1.65);
     candidates.push({model,fx,fz,offset,x:fx+nx*offset,z:fz+nz*offset,r,width,depth,
      yaw:yaw+(rand()-.5)*.088});
    }
    groups.push({rank,candidates});
   }
  }
 }
 return groups.sort((a,b)=>a.rank-b.rank);
}

export function district(map){
 if(!map?.city||map.city.regional||!map.epoch||!(map.scale>0))return [];
 const routes=selection(map).filter(Boolean);
 if(!routes.length)return [];
 const {roads,walls,available}=terrain(map);
 const placed=[],rows=[];
 for(const rule of routes){
  const road=roads.find(r=>!r.kind&&r.name.startsWith(rule.prefix));
  if(!road)continue;
  const zone=loop(walls,rule.inside);
  if(zone&&!zone.length)continue;
  const row=[];
  for(const group of blocks(map.city.id,rule,road)){
   for(const p of group.candidates){
    if(!available(p,zone))continue;
    if(placed.some(q=>(p.x-q.x)**2+(p.z-q.z)**2<(p.r+q.r+1)**2))continue;
    placed.push(p);
    row.push(p);
    if(row.length===rule.limit)break;
   }
   if(row.length===rule.limit)break;
  }
  if(row.length)rows.push(row);
 }
 // Az örnek gösteren cihazlarda da farklı sokaklardan gruplar görünsün.
 const output=[],unit=map.scale,longest=max(0,...rows.map(r=>r.length));
 for(let i=0;i<longest;i+=3){
  for(const row of rows)for(const p of row.slice(i,i+3)){
   const {model,x,z,yaw,width,depth}=p;
   output.push({model,x:x*unit,z:z*unit,yaw,width:width*unit,depth:depth*unit});
   if(output.length===MAX_HOUSES)return output;
  }
 }
 return output;
}

export {terrain,randomStream,reserve};
