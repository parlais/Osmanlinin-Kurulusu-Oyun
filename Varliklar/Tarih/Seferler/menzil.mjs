// Dönemler bölüm sırasındadır. İki durak arasında varsayımsal askerî bir yol
// çizilmez. Aynı yerin bölümleri tek girişte, çift merkezler iki ayrı işarette.
import {historyFor,validAt} from '../takvim.mjs';
const dates=[1280,1326,1362,1389,1402,1413,1421,1451,1481,1512,1520,1566];
const readings={
 'osman-i':'Osman I','murad-i':'Murad I','gelibolu':'Gelibolu','gumulcine':'Gümülcine',
 evrenosogullari:'Evrenosoğulları',cirmen:'Çirmen',bursa:'Bursa',kutahya:'Kütahya',
 germiyanogullari:'Germiyanoğulları',hamidogullari:'Hamîdoğulları','kosova-savaslari':'Kosova savaşları',
 'hudavendigar-meshedi':'Hudâvendigâr Meşhedi','bayezid-i':'Bayezid I','nigbolu-savasi':'Niğbolu Savaşı',
 nigbolu:'Niğbolu','ankara-savasi':'Ankara Savaşı','fetret-devri':'Fetret Devri',samakov:'Samakov',
 'musa-celebi':'Mûsâ Çelebi',ayasuluk:'Ayasuluk','mehmed-i':'Mehmed I','bedreddin-simavi':'Bedreddin Simâvî',
 'murad-ii':'Murad II','varna-muharebesi':'Varna Muharebesi',izladi:'İzlâdi',gordus:'Gördüs',
 mora:'Mora','mehmed-ii':'Mehmed II','bosna-eyaleti':'Bosna Eyaleti',egriboz:'Eğriboz',
 'otlukbeli-savasi':'Otlukbeli Savaşı',erzincan:'Erzincan',kefe:'Kefe','gedik-ahmed-pasa':'Gedik Ahmed Paşa',
 'cem-sultan':'Cem Sultan','bayezid-ii':'Bayezid II',kili:'Kili','kemal-reis':'Kemal Reis',
 'tersane-i-amire':'Tersâne-i Âmire',modon:'Modon',koron:'Koron','sahkulu-baba-tekeli':'Şahkulu Baba Tekeli',
 'caldiran-savasi':'Çaldıran Savaşı','selim-i':'Selim I',dulkadirogullari:'Dulkadıroğulları',
 'mercidabik-muharebesi':'Mercidâbık Muharebesi',dabik:'Dâbık',aris:'Arîş','ridaniye-savasi':'Ridâniye Savaşı',
 'mohac-muharebesi':'Mohaç Muharebesi','preveze-deniz-muharebesi':'Preveze Deniz Muharebesi',
 'suleyman-i':'Süleyman I','amasya-antlasmasi':'Amasya Antlaşması',orhan:'Orhan',
 sogut:'Söğüt','akca-koca':'Akça Koca','kose-mihal':'Köse Mihal','suleyman-pasa':'Süleyman Paşa',
 osmanlilar:'Osmanlılar','bucuktepe-vakasi':'Buçuktepe Vakası',istanbul:'İstanbul',belgrad:'Belgrad',
 'hadim-sinan-pasa':'Hadım Sinan Paşa','irakeyn-seferi':'Irakeyn Seferi',sigetvar:'Sigetvar',
 'suleymaniye-camii-ve-kulliyesi':'Süleymaniye Camii ve Külliyesi',malta:'Malta'
};
const locations={
 'dimbos':['bogaz','Dimbos Boğazı'],
 'bafeus':['ova','Bafeus • Yalakova'],pelekanon:['yamac','Pelekanon'],
 karesi:['biga','Karesi • Biga'],bogaz:['lapseki','Lapseki'],'gece-gecisi':['kemer','Kemer'],
 cimpe:['kazan','Çimpe • Bir öneri'],trakya:['malkara','Malkara'],
 ankara:['akkale','Ankara'],cubuk:['meliksah','Çubuk Ovası'],
 'sivas-amasya':[null,'Amasya'], 'bursa-abluka':['hisar','Bursa']
};
const otherCenters={
 'kili-akkirman':['akkirman',1484],'modon-koron':['koron',1500],
 sahkulu:['kizilkaya',1511],sina:['aris',1517],
 'iki-merkez':['edirne',1399],'manisa-haberi':['edirne',1451],
 'sivas-amasya':['sivas',1398],irakeyn:['konya',1534]
};
const groupCenter=places=>[0,1].map(i=>{
 const a=places.map(p=>p.point[i]);return (Math.min(...a)+Math.max(...a))/2
});
const outline='Duraklar bölüm sırasını izler. Olaylar farklı tarihlerde yaşandı. Kıyılar, iç sular ve yükseltiler güncel verilerden sadeleştirildi. Yapı simgeleri ve akarsu genişlikleri harita ölçeğinde büyütüldü.';
function linked(city,epoch,m){
 const [spot,alias]=locations[m.scene]||[];
 const place=city.places.find(p=>p.id===(spot||epoch.focus)&&validAt(p,epoch.year));
 if(!place)throw Error(m.scene+' tarihî odak bulunamadı.');
 const key=alias?m.scene:city.id;
 return {key,name:alias||city.name,model:place.model,point:place.point,
  note:place.note,accuracy:place.accuracy,osm:place.osm,city:city.id,spot:place.id,
  sources:place.sources.map(s=>city.id+'-'+s),references:city.sources.filter(s=>place.sources.includes(s.id)).map(s=>({...s,id:city.id+'-'+s.id}))}
}
export function campaigns(cities,plan){
 const epochs=[],places=[],volumes={},table=new Map(),links={};
 for(const [i,era] of plan.periods.entries()){
  const from=dates[i],to=dates[i+1],destinations=new Map();
  const chapter=plan.missions.filter(m=>m.period===era.id);
  const add=(m,record,h)=>{
   const {scene,name,id}=m;
   const k=record.key;
   const ref={scene,name,number:id,city:h.city.id,year:h.epoch.year,spot:record.spot};
   let row=destinations.get(k);
   if(!row){
    const {references,key,...rest}=record;
    row={...rest,id:'s'+era.id.toLowerCase()+'-'+k,from,to,yaw:0,chapters:[]};
    for(const s of references||[])table.set(s.id,s);
    destinations.set(k,row)
   }
   row.chapters.push(ref);
   if(!links[scene])links[scene]=[];
   links[scene].push({spot:row.id,year:from,name:row.name});
  };
  for(const m of chapter){
   const h=historyFor(cities,m.scene);
   if(!h)throw Error(m.scene+' bölümünün tarihî haritası eksik.');
   add(m,linked(h.city,h.epoch,m),h);
   const second=otherCenters[m.scene];
   if(second){
    const [id,year]=second,c=cities[id],e=c.epochs.find(e=>e.year===year);
    // İkinci merkezin kendi odağını kullan. İlkine özgü kısa ad burada yanıltır.
    add(m,linked(c,e,{scene:id}),{city:c,epoch:e})
   }
  }
  const entries=[...destinations.values()];
  const label=from+'–'+to+' · '+era.name;
  const e={year:from,period:era.id,label,focus:entries[0].id,scene:chapter[0].scene};
  epochs.push(e);
  places.push(...entries);
  const sourceIds=new Set([...era.sources,...entries.flatMap(p=>p.sources)]);
  const sources=[...sourceIds].map(id=>{
   if(table.has(id))return table.get(id);
   if(!readings[id])throw Error('Bölge haritası kaynağı eksik · '+id);
   return {id,title:'TDV • '+readings[id],url:'https://islamansiklopedisi.org.tr/'+id}
  });
  sources.push({id:'coasts',title:'Natural Earth • 1:10m kıyılar',url:'https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/'},
   {id:'hydrography',title:'Natural Earth • Akarsular ve göller 5.1.2',url:'https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson'},
   {id:'osm',title:'© OpenStreetMap katkıcıları • ODbL 1.0',url:'https://www.openstreetmap.org/copyright'},
   {id:'topo',title:'Mapzen • USGS ve NOAA yükseklik verileri',url:'https://github.com/tilezen/joerd/blob/master/docs/attribution.md'});
  volumes[from]={regional:true,id:'seferler',name:'Seferler',period:era.id,center:groupCenter(entries),
    label,description:era.goal,places:entries,epochs:[e],sources,note:outline,chapter}
 }
 return {id:'seferler',name:'Sefer haritaları',regional:true,epochs,places,volumes,links}
}

export function returnStop(book,city,year,scene,selected){
 const choices=[];
 for(const p of book.places)for(const c of p.chapters){
  if(c.city!==city||c.year!==year)continue;
  const v=book.volumes[p.from];
  const score=(selected===c.spot?2:0)+(scene===c.scene?1:0);
  choices.push({spot:p.id,year:p.from,label:v.label,score})
 }
 return choices.sort((a,b)=>b.score-a.score)[0]
}

// Bölüm planının bağlantıları tasarım numarasını kullanır. Yerleşim kimlikleri,
// harita yılları ve iki merkezli duraklar yalnızca bu veri kümesinde çözülür.
export function missionRoute(book,missions,number,view){
 const mission=missions.find(m=>m.id===number);
 if(!mission)return null;
 const scene=mission.scene;
 if(view==='harita'||view==='sefer'){
  const stops=book.links[scene];
  if(view==='harita')for(const stop of stops){
   const p=book.volumes[stop.year].places.find(p=>p.id===stop.spot);
   const ref=p.chapters.find(c=>c.scene===scene&&c.city);
   if(ref)return {h:ref.city,y:ref.year,spot:ref.spot}
  }
  const {year,spot}=stops[0];
  return {h:'seferler',y:year,spot}
 }
 return {s:scene}
}
