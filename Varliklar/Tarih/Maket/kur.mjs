import * as T from 'three';
import {stats} from '../../Atolye/depo.mjs';
import {dataset} from '../kot.mjs';
import {landform} from '../Kabarti/kabarti.mjs';
import {measurement} from '../Olcek/boyutlar.mjs';
import {draft} from '../../Esya/modeller.mjs';
import {district} from '../Semt/semt.mjs';
import {gardens} from '../Semt/bahce.mjs';
import {courtyards,cottage} from '../Semt/arka.mjs';
import {vicinity,stall} from '../Semt/cevre.mjs';
import {anchored,placeSpecial} from './istanbul.mjs';
import {kontoskalion} from './liman.mjs';
import {resolve,foundation,fitShore,drafts} from './konum.mjs';
import {ramparts,plinths} from './surlar.mjs';
import {visibleRoads} from './yollar.mjs';

const {min,max}=Math;
const centers=new WeakMap();
function modelData(model){
 if(!centers.has(model))centers.set(model,stats(model));
 return centers.get(model)
}
const roles={'konum':0x165b4d,'yaklaşık':0xca7922,'temsili':0x933723};
function dot(group,p,s){
 const mark=new T.Mesh(new T.CylinderGeometry(1.39*s,.86*s,3.3*s,8),new T.MeshStandardMaterial({color:roles[p.accuracy]}));
 mark.name=p.name+' · konum işareti';mark.position.set(p.x,p.y+1.4*s,p.z);
 group.add(mark);p.top=p.y+3.05*s;p.plain=true;return mark
}
function meshAt(plot,q,y){
 const o=new T.Object3D();
 const c=q.center;
 o.position.set(plot.x,y,plot.z);o.rotation.y=plot.yaw;
 o.scale.set(plot.kx??plot.k,plot.ky??plot.k,plot.kz??plot.k);
 o.updateMatrix();
 return o.matrix.clone().multiply(new T.Matrix4().makeTranslation(-c[0],-q.base,-c[2]))
}
// Yakın görünümün ilk açısı. Azimut +Z cephesinden, yükseklik ufuktan ölçülür.
const views={
 'nikopol-castle':[.62,.74],'turnu-tower':[.35,.43],'nikopol-peter':[.78,.39],
 'kosova-gracanica':[.8,.4],'varna-castle':[.69,.75],'varna-galata':[.85,.57],
 'nikopol-stakes':[.82,.38],'kosova-wagon':[-.86,.38],'varna-tabur':[-.72,.38],
 'varna-mound':[.6,.26],'mohac-church':[-.71,.32],'balkan-reeds':[.7,.19],
 'euripus-crossing':[.58,.34],'euripus-pontoon':[-.51,.46],'caffa-crisco':[.48,.39],
 'preveza-bastarda':[.96,.33],'preveza-fusta':[-.98,.36],'preveza-galleon':[.89,.39],
 'preveza-bouka':[.63,.67],'otranto-cathedral':[-.54,.48],'otranto-breach':[-.64,.41],
 'vidin-baba-vida':[.75,.64],'silistra-port':[-.65,.39],'jajce-falls':[.36,.46],
 'jajce-catacombs':[.78,.81],'samokov-hammer':[-.59,.41],'izladi-pass':[.49,.6],
 'beysehir-esref':[.68,.41],'beysehir-kapi':[-.45,.36],'inegol-medrese':[.44,.71],
 'adana-kopru':[.42,.19],'adana-ulu':[.63,.53],'adana-konak':[.52,.42],
 'caldiran-top':[.78,.32],'caldiran-siper':[.54,.41],'otlukbeli-ordugah':[.65,.55],
 'sinop-slip':[.79,.4],'ayasuluk-harbor':[-.76,.45],'smyrna-yard':[.79,.42],
 'koroni-borgo':[-.61,.42],'chilia-landing':[.68,.41],'akkerman-gate':[.53,.41],
 'damascus-umayyad':[-.54,.7],'damascus-saladin':[.59,.41],'damascus-citadel':[.74,.66],
 'damascus-east':[-.7,.32],'damascus-salim':[.46,.53],'damascus-takiyya':[.5,.56],
 'aleppo-citadel':[1.08,.415],'aleppo-umayyad':[-.58,.65],'aleppo-sabun':[.42,.47],
 'aleppo-hammam':[.72,.54],'aleppo-husrev':[.55,.42],'aleppo-antakya':[-.49,.3],
 'arish-castle':[.45,.645],'arish-well':[-.49,.326],'arish-mosque':[.67,.465],
 'dabik-tell':[.7,.43],'dabik-tent':[.51,.37],'dabik-guns':[.62,.34]
};
function blocks(choices,depot,lot,floor,scale,pads,trees=false,back=false){
 const groups=new Map();
 const placed=[];
 for(const r of choices){
  const model=depot.get(r.model),q=modelData(model);
  const k=trees?r.height/q.height:min(r.width/q.width,r.depth/q.depth);
  const plot={x:r.x,z:r.z,yaw:r.yaw,k,width:k*q.width,depth:k*q.depth,extent:k*max(q.width,q.depth)};
  const pad=trees?null:foundation(plot,r.model,floor,scale);
  // Dik uçurumlara veya suya doğru taşacak ev sıralarını bırakma.
  if(pad&&pad.drop>min(2.7*scale,plot.extent*.24))continue;
  if(pad)pads.push(pad);
  if(!groups.has(model))groups.set(model,[]);
  groups.get(model).push(meshAt(plot,q,pad?.y??floor(r.x,r.z)-.09*scale));
  placed.push(r)
 }
 for(const [source,list] of groups){
  source.updateMatrixWorld(true);
  source.traverse(mesh=>{
   if(!mesh.isMesh)return;
   const part=new T.InstancedMesh(mesh.geometry,mesh.material,list.length);
   part.name=(trees?'Temsilî bahçe · ':source.name.startsWith('Çarşı')?'Temsilî pazar · ':back?'Temsilî arka sokak · ':'Temsilî konut · ')+source.name;
   part.userData={note:'Konut, tezgâh ve ağaçların adedi, yerleri ve boyutları temsilîdir.'};
   if(back)part.userData.localGeometry=true;
   for(const [i,m] of list.entries())part.setMatrixAt(i,m.clone().multiply(mesh.matrixWorld));
   part.castShadow=part.receiveShadow=true;part.computeBoundingSphere();lot.add(part)
  })
 }
 return placed
}
export async function miniature(map,depot,{paper,water,dwellings}){
 const {city,year,scale}=map;
 const grid=map.inset?dataset[city.id].inset:dataset[city.id];
 const [earth,masonry]=await Promise.all(['Arazi/Referans/Doku.png','Mekan/Referans/Doku.png'].map(path=>depot.texture(path)));
 for(const p of map.places){
  const metric=p.model&&modelData(depot.miniature(p.model,p.level));
  p.plot=resolve(p,scale,metric,measurement(p));
  fitShore(map,p)
 }
 map.drawnRoads=visibleRoads(map);
 const {group:terrain,floor,altitude,detail,waterLevel}=landform(T,map,grid,{paper,water,earth});
 const texture=masonry.clone();texture.needsUpdate=true;
 const group=new T.Group(),lot=new T.Group(),labels=new Map(),picking=new Map();
 lot.name='Dönemin yerleri';group.name=city.name+' · '+year+' · maket';
 map.miniature=true;map.floor=floor;map.altitude=altitude;map.waterLevel=waterLevel;map.symbols=true;
 map.names=map.names.map(p=>({...p,base:floor(p.x,p.z)}));
 group.userData={
  origin:city.center,year,unitMeters:1/scale,datumMeters:terrain.userData.datum,projection:'WGS84 local tangent plane',
  credit:'© OpenStreetMap contributors, ODbL 1.0 · https://www.openstreetmap.org/copyright · Mapzen, USGS, NOAA',
  sources:city.sources,note:'Yatay ve düşey eksenlerde aynı ölçek. Güncel yükseklik ızgarası. Sur yükseklikleri, temeller ve veri dışı ölçüler temsilî. '+city.note
 };
 terrain.name='Arazi ve yapay dolgular';
 const pads=[];
 map.fitCounts={source:0,trace:0,estimate:0,point:0};
 for(const p of map.places){
  p.asset=p.model;
  const source=p.model?depot.miniature(p.model,p.level):null;
  const metric=source&&modelData(source);
  const plot=p.plot;
  map.fitCounts[plot.method]++;
  p.altitude=altitude(p.x,p.z);
  p.base=floor(p.x,p.z);
  p.symbolSize=plot.extent||8*scale;
  p.y=p.base;p.scale=plot.k||1;
  labels.set(p.id,p);
  const slot=new T.Group();slot.name=p.name;
  slot.userData={id:p.id,point:p.point,accuracy:p.accuracy,description:p.note,sources:p.sources,
   meters:plot.span,orientation:plot.yaw,method:plot.method,altitude:p.altitude};
  if(plot.method==='source')Object.assign(slot.userData,{basis:plot.rule.basis,url:plot.rule.url,extra:plot.rule.extra});
  if(p.osm)slot.userData.osm=p.osm;
  if(plot.waterfront)slot.userData.shoreOffsetMeters=plot.waterfront;
  lot.add(slot);
  if(!source){dot(terrain,p,scale);continue}
  if(anchored(p.model)||p.model==='kontoskalion'){
   map.fitCounts[plot.method]--;
   if(p.model==='kontoskalion')kontoskalion(T,map,p,slot,texture);
   else placeSpecial(map,p,slot,texture);
   map.fitCounts[plot.method]++;
   slot.traverse(node=>{if(node.isMesh)picking.set(node,p)});
   continue
  }
  const pad=foundation(plot,p.model,floor,scale);
  if(['ayasuluk-harbor','chilia-landing','silistra-port'].includes(p.model)){
   // Yük iskelesi ve kayık aynı model. Zemin yüksekliği, rıhtımın
   // merkezi yerine kayığın kendi su çizgisinden hesaplanır.
   pad.y=waterLevel-draft[p.model]*plot.ky;
   slot.userData.draftMeters=draft[p.model]*plot.ky/scale;
   slot.userData.draftNote='Kayığın temsili su çizgisi. Tarihî su seviyesi belirsiz.'
  }
  if(Object.hasOwn(drafts,p.model)){
   slot.userData.draftMeters=drafts[p.model];
   slot.userData.draftNote='Temsilî su çekimi. Su düzlemi güncel ortalama deniz seviyesidir.'
  }
  if(['mihrimah-port','sphendone','maiden-fort','jaksic','haseki-bath','ibrahim-palace','barbaros-tomb',
   'halic-arsenal','beyazit-palace','belgrade-east-gate','belgrade-south-gate','military-quay',
   'metropolitan-house','buda-rondella','buda-northwest','buda-damaged','fatih-site','sehzade-site',
   'gate','pege-gate','kharisios-gate','sziget-south-gate','sziget-town-gate','chain-tower','fish-customs'].includes(p.model)){
   // +Z ön cephe. Haritayı kuzeye döndürme komutu ayrıca kullanılabilir.
   plot.front=[plot.yaw+(p.model==='jaksic'?.174:.56),p.model==='jaksic'?.424:.565]
  }
  const viewAngle=views[p.model];
  if(viewAngle)plot.front=[plot.yaw+viewAngle[0],viewAngle[1]];
  if(p.model==='basilica-cistern'){
   // Sarnıcın çatısı bile sokaktan aşağıda kalır. Kesit ve üstteki
   // konum imi, dışa aktarılan makette de ayrı nesnelerdir.
   plot.underground=true;
   p.top=min(p.base,...pad.points.map(point=>point[2]))-.9*scale;
   p.y=p.top-metric.height*plot.ky;
   slot.userData.underground=true;
   slot.userData.note='Yerebatan yer altında, derinlik temsilî. Zemin üstünde yalnız konum işareti var.';
   picking.set(dot(terrain,{...p,y:p.base},scale),p)
  }else{
   pads.push(pad);
   p.y=pad.y;p.top=p.y+metric.height*plot.ky
  }
  slot.userData.dimensions=[plot.width/scale,metric.height*plot.ky/scale,plot.depth/scale];
  slot.userData.heightNote='Düşey ölçüler temsilîdir.';
  meshAt(plot,metric,p.y).decompose(slot.position,slot.quaternion,slot.scale);
  const view=source.clone(true);slot.add(view);
  view.traverse(node=>{if(node.isMesh)picking.set(node,p)})
 }
 const lots=district(map);
 map.hasLots=lots.length>0;map.dwellings=!!(dwellings&&map.hasLots);
 map.homeCount=map.treeCount=map.backCount=map.stallCount=map.streetCount=0;
 if(map.dwellings){
  await depot.prepare([...new Set(lots.map(p=>p.model))]);
  const homes=blocks(lots,depot,lot,floor,scale,pads);
  const rear=courtyards(map,homes);
  const models=new Map();
  const local={get(id){
   if(!models.has(id))models.set(id,id.startsWith('tezgah-')?stall(T,texture,id):cottage(T,texture,id));
   return models.get(id)
  }};
  const added=blocks(rear,local,lot,floor,scale,pads,false,true);
  homes.push(...added);
  map.backCount=added.length;
  const {lanes,stalls}=vicinity(map,homes);
  const extra=blocks(lanes,local,lot,floor,scale,pads,false,true);
  const shops=blocks(stalls,local,lot,floor,scale,pads,false,true);
  homes.push(...extra);
  map.streetCount=extra.length;map.stallCount=shops.length;
  const streets=[...shops,...homes];
  for(const p of map.places){
   const span=(p.plot?.extent||p.symbolSize)/scale;
   p.neighborhood=streets.some(h=>Math.hypot(h.x-p.x,h.z-p.z)/scale<Math.max(96,span*.85+65))
  }
  const trees=gardens(map,homes,shops);
  if(trees.length){
   await depot.prepare([...new Set(trees.map(p=>p.model))]);
   blocks(trees,depot,lot,floor,scale,pads,true)
  }
  map.homeCount=homes.length;map.treeCount=trees.length;
  detail(streets,trees);
  group.userData.note+=' Yol boyu konutlar, tezgâhlar ve bahçeler temsilîdir.';
  group.userData.representative={houses:homes.length,stalls:shops.length,trees:trees.length}
 }else detail([],[]);
 plinths(T,terrain,pads,texture);
 const walls=ramparts(T,map,floor,texture);
 terrain.add(walls);
 if(!walls.children.length&&!pads.some(p=>p.solid)&&!map.places.some(p=>p.plot.anchored))texture.dispose();
 group.add(terrain,lot);
 return {group,terrain,lot,picking,labels,placements:map.places,map}
}
