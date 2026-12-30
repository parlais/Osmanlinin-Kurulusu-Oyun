// Oyundaki durak sabit bir konaklama noktası. Hareketli görev arabasının
// tekerlekleri ve koşum takımı zoom.js içindeki ayrı düzenekte kalır.
const stopControl=controls.querySelector('[data-action="caravan"]');
const stopTray=document.getElementById('cargoBar');
let atCaravan=false;
// Oyun dosyasındaki görevli ve eşya kopyaları metre cinsinden hazır.
// Dışarıdan yüklenen modeller önceliklidir ve bu tabloya kaydedilmez.
const campModels=new Map();
// Taş döşemenin yüksekliği .126 m, parselin yerel sıfırı .131 m.
const pavingY=(.126-.131)/1.495;
const frontYards={
 market:[['student',-1.15,.108,2.36,.15],['cloth',2.34,.1355,2.11,-.12]],
 barn:[['farmer',2.90,pavingY,2.42,-.27]],
 forge:[['porter',.51,pavingY,2.33,-.67],['chest',1.78,pavingY,2.575,.10]],
 drill:[['archer',-1.75,.073,1.66,-2.9]],
 inn:[['guard',.27,.161,-1.58,-.26]]
};
function addSupports(pose,id){
 if(!timberSupports[id])return;
 const cradle=new Batch();
 for(const box of timberSupports[id])cradle.block(...box,0x985931,'wood');
 cradle.add(pose)
}
function populateFront(site,type){
 for(const [id,x,y,z,yaw] of frontYards[type]||[]){
  const source=campModels.get(id);
  if(!source)continue;
  // Konum parsel yapısına göre, boyut her kademede bir dünya metresi.
  const pose=makeGroup(site,x,y,z,yaw,1/site.scale.x);
  const figure=source.scene.clone(true);
  figure.traverse(o=>{if(o.geometry)o.geometry=o.geometry.clone()});
  pose.name=type+'-'+id;
  pose.add(figure);addSupports(pose,id);
  if(hasRig(id))shade(pose,0,0,1.05,.9,.012);
  registerVillager(id,figure)
 }
}
function officerModel(id,showcase=false){
 const replacement=ownModels.get(id);
 if(replacement)return replacement.clone(true);
 const piece=campModels.get(id);
 if(!piece)return null;
 const root=piece.scene.clone(true);
 root.traverse(o=>{if(o.geometry)o.geometry=o.geometry.clone()});
 root.userData.officer=id;
 if(showcase)root.scale.setScalar(3.21/piece.height);
 return root
}
function placeCaravanModels(){
 const loader=new GLTFLoader();
 const sources=[...document.querySelectorAll('script[data-cargo],script[data-piece]')];
 const load=async tag=>{
  const text=tag.textContent.trim();
  const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(text):Uint8Array.from(atob(text),c=>c.charCodeAt(0));
  const item=await loader.parseAsync(bytes.buffer,'');
  item.scene.traverse(o=>{if(o.isMesh)o.receiveShadow=o.castShadow=true});
  const key=tag.dataset.cargo||tag.dataset.piece;
  if(tag.dataset.piece){
   const height=new T.Box3().setFromObject(item.scene,true).getSize(V()).y;
   campModels.set(key,{bytes:bytes.buffer,scene:item.scene,height})
  }
  return [key,item.scene]
 };
 Promise.all(sources.map(load)).then(entries=>{
  if(!mode||entries.length<5)return;
  const parts=Object.fromEntries(entries);
  const circle=point(...cargoStop);
  circle.name='Kervan durağı';
  const at=(id,x,z,angle,k=1,base=0)=>{
   const thing=parts[id].clone(true);
   const pose=makeGroup(circle,x,.014+base,z,angle,k);
   const extent=new T.Box3().setFromObject(thing,true).getSize(V());
   if(base<=0)shade(pose,0,0,extent.x*1.8,extent.z*1.46,.028);
   pose.add(thing);
   registerVillager(id,thing);
   addSupports(pose,id);
   return base+extent.y*k
  };
  // Sol tarafta yük arabası, çevirmenin önünde otlayan küçük sürü.
  // Araba okunun ucu ve öküzün boynuzu birbirinden açıkta kalsın.
  at('wagon',-1.97,-1.83,-1.135,1.044);
  at('ox',-5.81,-1.01,-1.05,1.04);
  at('camel',1.84,.39,-.73,1.07);
  at('horse',4.57,-1.97,-.51,1.057);
  at('sheep',-4.32,1.87,.83,1);
  at('sheep',-2.65,2.54,1.69,.81);
  at('sheep',-3.29,1.29,1.03,.88);
  const furniture=new Batch();
  fence(furniture,-6.43,1.1,-6.43,3.44,2,.78);
  fence(furniture,-6.43,3.44,-2,3.44,4,.78);
  fence(furniture,1.47,-3.75,5.97,-3.75,3,1.09);
  at('stall',1.71,-2.81,-.13,.97);
  at('barrel',3.37,-3.16,-.35,.88);
  at('barrel',3.29,-2.42,.18,.79);
  at('sacks',.67,-1.63,-.27,.84);
  at('basket',1.88,-1.65,.39,.95);
  at('porter',-.69,-.34,.68);
  at('farmer',-5.48,1.15,1.74);
  // Eyerin oturacağı yük kasasının gerçek yüksekliğini kullan.
  const counter=at('crate',-.76,1.68,-.96,1.08);
  at('saddle',-.76,1.68,-.96,1,counter-.008);
  if(parts.cloth)at('cloth',.22,1.67,-.24,.92);
  // Sivri dipli testinin altına iki sıra örme halka.
  if(parts.amphora){
   at('amphora',-1.38,.31,.14,.89);
   furniture.ring(-1.38,.045,.31,.109,.047,0xa4713f);
   furniture.ring(-1.38,.111,.31,.1006,.0329,0xc79a62)
  }
  if(parts.hay)at('hay',-5.5,2.62,.28,.72);
  else hay(furniture,-5.51,2.53,.68);
  // E73'teki su yüzeyi taş yalakla birlikte gelir.
  if(parts.trough)at('trough',4.83,.65,0,1.13);
  else{
   furniture.block(4.83,.23,.65,2.46,.37,.74,0x9d6237,'wood');
   furniture.block(4.83,.466,.65,2.33,.09,.58,0x668e87);
   for(const side of [-1,1]){
    furniture.block(4.83,.33,.65+side*.36,2.68,.57,.1,0x845633,'wood');
    furniture.block(4.83+side*1.19,.31,.65,.12,.57,.74,0x9d693e,'wood')
   }
  }
  furniture.add(circle);
  // Kayıttan açılan binalar, GLB yüklemesinden önce kurulmuş olabilir.
  if(latestState){
   for(const p of parcels)if(p.children.length&&!p.name.startsWith('bare'))p.name='';
   setPlots(latestState)
  }
  if(latestState?.hero)rebuildName(latestState.hero);
  if(modelName&&campModels.has(modelName)&&!ownModels.has(modelName)){
   const host=document.getElementById('heroCanvas'),id=modelName;
   if(host?.isConnected){rebuildName(id);showRole(id,host)}
  }
  stopControl.disabled=false;
  el.dataset.cargo='ready';
  dirty=true;
  if(latestState)frame(latestState,latestTime,true)
 }).catch(e=>{
  el.dataset.cargo='error';stopControl.hidden=true;
  console.warn('Kervan durağı açılamadı.',e)
 })
}
function setCaravanFocus(on){
 atCaravan=on;
 stopTray.hidden=!on;
 stopControl.setAttribute('aria-pressed',String(on));
 stopControl.title=on?'Genel görünüme dön':'Kervan durağına yaklaş';
 stopControl.setAttribute('aria-label',stopControl.title)
}
function switchCaravan(){
 if(atCaravan){zoomMap('restore');return}
 near(cargoStop,5.44,true)
}
placeCaravanModels();
