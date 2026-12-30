// node Varliklar/Mekan/Son/Anadolu/dogrula.mjs [şehir-json-dizini]
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as T from '../../../../Kaynak/oyun3d/node_modules/three/build/three.module.js';
import {siteIds,siteNames,siteSizes,createSite,useArchitectureAtlas} from './modeller.mjs';
import {sizes} from './olcek.mjs';
import {chart,validAt,inWater,projection} from '../../../Tarih/takvim.mjs';
const dir=process.argv[2]?pathToFileURL(resolve(process.argv[2])+'/'):new URL('../../../Tarih/Sehirler/',import.meta.url);
const data=path=>readFile(new URL(path,import.meta.url));
const json=async path=>JSON.parse(await data(path));
const prompts=await json('../istemler.json');
const groups=[
 ['beysehir'],
 ['domanic','inegol'],
 ['adana'],
 ['otlukbeli','caldiran','turnadag','kizilkaya']
];
const maps={};
for(const [i,list] of groups.entries()){
 const id='S0'+(i+5);
 const png=await data('../Referanslar/'+id+'.png');
 assert.equal(png.readUInt32BE(0),0x89504e47,id);
 assert(png.readUInt32BE(16)>=1300&&png.readUInt32BE(20)>=900,id+' çözünürlük');
 assert(prompts[id]?.length>500,id+' istem');
 for(const city of list){
  const m=maps[city]=await json(new URL(city+'.json',dir));
  assert.equal(m.id,city);
  assert(m.places.length>=4);
  const refs=new Set(m.sources.map(s=>s.id));
  for(const p of m.places){
   assert(p.sources.length&&p.sources.every(s=>refs.has(s)),city+' kaynak '+p.id);
   assert(m.epochs.some(e=>validAt(p,e.year)),city+' takvim '+p.id);
  }
 }
}
assert.equal(siteIds.length,24);
assert.equal(new Set(siteIds).size,24);
for(const collection of [siteNames,siteSizes,sizes])assert.deepEqual(Object.keys(collection).sort(),[...siteIds].sort());
assert.throws(()=>createSite(T,'bilinmeyen'),RangeError);
const atlas=new T.Texture(),unique=new Set();
let total=0,peak=0,rays=0,source=0,bound=0;
for(const [slot,id] of siteIds.entries()){
 const city=id.split('-')[0];
 assert(groups[Math.floor(slot/6)].includes(city),id+' yanlış pafta');
 const places=maps[city].places.filter(p=>p.model===id);
 assert(places.length,id+' kayıt yok');
 bound+=places.length;
 const rule=sizes[id];
 assert(rule.cap>0&&rule.span>=rule.breadth&&rule.breadth>0,id);
 assert.equal(!!rule.url,!!rule.basis,id);
 if(rule.url){
  assert.equal(new URL(rule.url).protocol,'https:');
  assert(rule.basis.length>24);source++;
 }
 useArchitectureAtlas(atlas);
 const root=createSite(T,id);
 useArchitectureAtlas(null);
 const solid=createSite(T,id);
 root.updateMatrixWorld(true);
 assert(root.children.length>=1&&root.children.length<=2,id+' çizim sayısı');
 assert(root.children.some(mesh=>mesh.material.map===atlas),id+' doku');
 assert.equal(root.name,id);
 assert.equal(root.userData.asset,id);
 const bounds=new T.Box3().setFromObject(root),center=bounds.getCenter(new T.Vector3());
 const dim=bounds.getSize(new T.Vector3()),[w,b]=siteSizes[id];
 assert(dim.x>w*.6&&dim.z>b*.6&&dim.x<=w+.001&&dim.z<=b+.001&&dim.y>1,id+' sınır');
 assert(Math.hypot(center.x,center.z,bounds.min.y)<1e-5,id+' taban');
 let triangles=0;
 for(const [i,mesh] of root.children.entries()){
  const g=mesh.geometry,q=solid.children[i].geometry;
  const {position,uv,normal,color}=g.attributes;
  assert.equal(mesh.material.map,uv?atlas:null,id);
  assert.deepEqual(position.array,q.attributes.position.array,id+' sabit geometri');
  assert.deepEqual(g.index.array,q.index.array,id+' sabit dizin');
  assert(g.index.array.every(v=>v>=0&&v<position.count),id);
  for(const attr of Object.values(g.attributes))assert(attr.count===position.count&&attr.array.every(Number.isFinite),id);
  for(const attr of [uv,color].filter(Boolean))assert(attr.array.every(u=>u>=0&&u<=1),id+' renk veya UV');
  const v=new T.Vector3(),a=v.clone(),b=v.clone();
  for(let j=0;j<normal.count;j++)assert(Math.abs(v.fromBufferAttribute(normal,j).length()-1)<1e-4,id+' normal '+j);
  for(let j=0;j<g.index.count;j+=3){
   v.fromBufferAttribute(position,g.index.getX(j));
   a.fromBufferAttribute(position,g.index.getX(j+1)).sub(v);
   b.fromBufferAttribute(position,g.index.getX(j+2)).sub(v);
   assert(a.cross(b).lengthSq()>1e-17,id+' sıfır alan '+j/3);
  }
  triangles+=g.index.count/3;
 }
 assert(triangles>1000&&triangles<=15000,id+' üçgen '+triangles);
 const key=[triangles,dim.x.toFixed(3),dim.z.toFixed(3),dim.y.toFixed(3)].join(',');
 assert(!unique.has(key),id+' tekrarlanan kütle');
 unique.add(key);total+=triangles;peak=Math.max(peak,triangles);
 const ray=(origin,dir,far=70)=>{
  rays++;
  return new T.Raycaster(new T.Vector3(...origin),new T.Vector3(...dir),0,far).intersectObject(root,true);
 };
 const high=(x,z)=>ray([x,30,z],[0,-1,0])[0]?.point.y;
 const clear=(x,y,distance=28)=>!ray([x,y,14],[0,0,-1],distance).length;
 if(id==='beysehir-esref'){
  assert(high(0,0)<.25&&high(1.57,0)>2.95,id+' kar çukuru');
  assert(dim.y>9.6,id+' minare');
 }
 if(id==='beysehir-kumbet'){
  assert(high(0,-.7)>9,id+' külâh');
  for(const x of [-1.1,1.1])assert(high(x,3.124)>.28,id+' merdiven');
 }
 if(id==='beysehir-kapi'){
  for(const x of [-.84,0,.84])assert(clear(x,1.47),id+' açık geçit');
  assert(!clear(0,5),id+' kapı üstü');
 }
 if(id==='beysehir-hamam'){
  for(const x of [-2.71,2.71])assert(high(x,-.54)>4.73,id+' çift kubbe');
  assert(!clear(0,1,9),id+' ara duvar');
 }
 if(id==='beysehir-medrese'){
  for(const x of [-1,1])for(const z of [-1,1])assert(high(x,z)<.4,id+' avlu');
  assert(clear(0,1.213,16),id+' açık taçkapı');
  assert(high(0,-6)>4.6,id+' eyvan');
 }
 if(id==='beysehir-bedesten'){
  for(const x of [-3.97,0,3.97])for(const z of [-1.97,1.97])assert(high(x,z)>5.5,id+' kubbe');
  assert(high(0,0)<4.9&&clear(0,1.2),id+' iki pâyeli açık geçiş');
 }
 if(id==='domanic-agil'){
  assert(dim.y<4.1&&dim.y>3.1&&high(0,0)>2,id+' barınak');
  assert(high(-4.39,0)<.31,id+' sürü alanı');
 }
 if(id==='domanic-mizik'){
  assert(clear(2.11,.743),id+' asılı beşik');
  assert(high(-1.331,0)>3.8,id+' dallar');
 }
 if(id==='inegol-kulaca'){
  assert(high(0,0)<2.1&&high(-5,0)>3,id+' iç avlu');
  assert(!clear(.415,2.88),id+' kapalı kapı');
 }
 if(id==='inegol-ishak'){
  assert(high(-.32,1.44)>7.6&&high(-.32,-3.54)>6.51,id+' iki kubbe ve fener');
  for(const s of [-1,1])assert(high(s*4.25-.32,1.95)>4.1,id+' tabhâne');
 }
 if(id==='inegol-medrese'){
  assert(high(0,2.15)<.33&&high(0,-2.856)>5,id+' avlu ve dershane');
  for(const s of [-1,1])for(const z of [-2,0,2])assert(high(s*6.412,z)>2.3,id+' hücreler');
 }
 if(id==='inegol-turbe')assert(high(0,-.6)>5.8&&high(0,3.03)<4.29,id+' kasnaksız kubbe');
 if(id==='adana-kopru'){
  const span=2.233;
  for(let i=0;i<16;i++)assert(clear((i-7.5)*span,.375),id+' kemer '+(i+1));
  for(const i of [2,5,8,11,14]){
   const x=(i-8)*span,y=1.368+.306*(1-Math.abs(x)/(8.5*span))-.054-.23;
   assert(clear(x,y)&&!clear(x,.531),id+' tahliye '+i);
  }
  assert(high(0,0)>high(17,0)+.24,id+' dışbükey tabliye');
 }
 if(id==='adana-akca'){
  assert(high(-1.1,-1.1)>7.19,id+' tuğla kubbe');
  for(const x of [0,4])assert(high(x,4)<4.52&&high(4,x)>3.63,id+' sundurma');
 }
 if(id==='adana-konak'){
  assert(high(0,1.009)<.2&&high(0,-2.103)>7.4,id+' avlulu harem');
  assert(high(4,0)>high(-4,0)+1.7,id+' kat farkı');
 }
 if(id==='adana-yag'){
  assert(high(.46,0)>5&&dim.y>10,id+' tonoz ve minare');
  for(const x of [-4.55,-2.23,3.214,5.55])assert(high(x,.1)>4.79,id+' yan nef');
 }
 if(id==='adana-ulu'){
  assert(high(0,0)<.23&&high(0,-5.06)>3.22,id+' revak');
  assert(high(-1,5.22)>7.66&&high(5.86,5.27)>7.1,id+' çift kubbe');
  assert(!ray([9,1.3,.21],[-1,0,0],6).length,id+' doğu geçidi');
 }
 if(id==='adana-medrese'){
  assert(high(0,0)<.26,id+' avlu');
  for(const x of [-1.65,1.65])assert(high(x,-5.1)>5.36,id+' dershane');
 }
 if(id==='otlukbeli-ordugah'){
  assert(high(-1.96,1.6)>2&&high(2.113,-1.42)>2.8,id+' iki çadır');
  assert(high(.512,.019)>high(.512,.636)+.617,id+' iki kota oturan sahanlık');
 }
 if(id==='caldiran-top'){
  const front=(x,y)=>ray([x,y,6],[0,0,-1])[0]?.point.z;
  for(const s of [-1,1]){
   const x=s*1.522,mouth=front(x,2.001),inside=front(x,1.76);
   assert(mouth>2&&mouth-inside>1.18,id+' açık namlu');
  }
  assert(front(0,.276)>.2&&front(0,.15)<-1.11,id+' zincir sarkması');
 }
 if(id==='caldiran-siper'){
  for(const x of [-2.11,2.11])assert(high(x,-.33)>2.237,id+' araba örtüsü');
  assert(!clear(0,1.257,13)&&clear(0,2.309),id+' ahşap siper');
 }
 if(id==='turnadag-hazine'){
  assert(high(-.428,-1.849)>3.86&&high(-.514,.511)>2.306,id+' kaya altında çadır');
  assert(high(-.812,2.571)>.973&&high(.114,2.058)>.9,id+' sandık');
 }
 if(id==='kizilkaya-incir'){
  assert(high(0,3.257)<.2&&high(0,-4.21)>4.804,id+' avlu ve kışlık');
  // Yedi ara paye ve iki sıra. Güneyde son açıklık giriş hücresine bitişik.
  const along=(x,z,sign)=>ray([x,.849,z],[sign,0,0],5)[0]?.point.x;
  for(let i=0;i<8;i++){
   const z=.651+i*1.119;
   assert(along(2.473,z,1)>3.821,id+' doğu hücresi '+(i+1));
   assert(along(-2.555,z,-1)<-4.241,id+' batı kemeri '+(i+1));
   if(i<7){
    assert(along(-1.839,z,-1)<-4.241,id+' revak geçişi');
    assert(along(-1.839,z+.523,-1)>-2.053,id+' dış ayak');
    assert(along(-2.565,z+.523,-1)>-3.266,id+' iç ayak');
    assert(along(2.473,z+.523,1)<2.869,id+' ara duvar');
   }
  }
 }
 if(id==='kizilkaya-susuz'){
  assert(high(0,0)>8&&high(0,5.342)>4.964,id+' fener ve kapalı hol');
  assert(high(4.33,.347)>4.822&&high(-4.33,.347)>4.822,id+' tonozlar');
 }
 for(const group of [root,solid])for(const child of group.children){child.geometry.dispose();child.material.dispose()}
}
atlas.dispose();
function expect(city,year,yes,no=[]){
 const view=chart(maps[city],year);
 assert(view.epoch,city+' yıl '+year);
 const ids=view.places.map(p=>p.model);
 for(const model of yes)assert(ids.includes(city+'-'+model),city+' '+year+' '+model);
 for(const model of no)assert(!ids.includes(city+'-'+model),city+' '+year+' '+model);
}
expect('beysehir',1302,['esref','kumbet','hamam','kapi'],['bedesten','medrese']);
expect('beysehir',1382,['medrese'],['bedesten']);
expect('beysehir',1551,['bedesten']);
expect('domanic',1280,['agil','mizik']);
expect('inegol',1280,['kulaca'],['ishak','medrese','turbe']);
expect('inegol',1299,[],['kulaca','ishak','medrese','turbe']);
expect('inegol',1469,['ishak'],['medrese','turbe']);
expect('inegol',1487,['ishak','medrese','turbe']);
expect('adana',1488,['kopru','akca'],['konak','ulu','medrese','yag']);
expect('adana',1501,['konak'],['ulu','medrese','yag']);
expect('adana',1541,['ulu','medrese'],['yag']);
expect('adana',1558,['yag']);
expect('otlukbeli',1473,['ordugah']);
expect('caldiran',1514,['top','siper']);
expect('turnadag',1515,['hazine']);
expect('kizilkaya',1511,['incir','susuz']);
// Güncel göl yatağı ile tarihî muharebe yerlerini karıştırma.
const ot=chart(maps.otlukbeli,1473);
assert.equal(ot.seas.length,1);
assert.equal(ot.streams.length,2);
assert(inWater(...ot.xy([40.01701,39.97853]),ot.seas));
const xy=projection([40.01701,39.97853]);
const ring=maps.otlukbeli.water[0].map(xy);
const area=Math.abs(ring.reduce((v,[x,z],i)=>{
 const [u,t]=ring[(i+1)%ring.length];return v+x*t-u*z;
},0))/2;
assert(area>9000&&area<19500,'Göl ölçeği '+area);
assert.equal(bound,24);assert(source>=12);
console.log({models:unique.size,bound,source,rays,total,peak,lakeM2:Math.round(area)});
