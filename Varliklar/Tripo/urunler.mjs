// Y +yukarı, Z ileri. Aynı varlığın bütün eksenleri tek oranla değişir.
// Hesaplanan ölçü sahne planının zarfını ve hayvanın doğal boyunu aşamaz.
import sizes from './olcekler.json' with {type:'json'};
import joins from './baglar.json' with {type:'json'};
import {slipway} from './kizak.mjs';
import {surfaceTangents} from './yuzey.mjs';
// Turn çeyrek tur cinsinden. Kadroda boy başlığa, taban ayakkabı altına kadar.
// Aynı listeyi plan üreticisi de okur. Sadece oynanabilir sürümde kullanılan
// kervan modelleri oyun HTML'sine ayrıca gömülür.
export const variants=Object.fromEntries(Object.entries(sizes).map(([k,v])=>[k,{...v,yaw:v.turn*Math.PI/2}]));
export const cargo=Object.fromEntries(['camel','ox','wagon','sheep'].map(id=>[id,variants[id]]));
export const hasStudioVariant=id=>Object.hasOwn(variants,id);
// E19 çiziminde iki üzengi aynı yanda görünüyordu. Studio diğer yanda
// da aynısını kurmuş. Öndeki bir çifti tut, arkadakileri eyerin kayışına
// bağlı iki küçük tokaya dönüştür. UV dikişinde delik açmadan uçları kısalt.
function saddleBuckles(T,mesh){
 if(!mesh.isMesh)return;
 const g=mesh.geometry=mesh.geometry.clone(),p=g.attributes.position;
 if(g.index.count!==11834*3)throw Error('E19 için üzengi konumunu yeni modelle eşleştir.');
 const points=new T.Float32BufferAttribute(new Float32Array(p.count*3),3);
 let changed=0;
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(y<-.233&&Math.abs(x)>.281&&z<-.04&&z>-.29){
   const r=Math.min(1,(-y-.233)/.042),k=1-.72*r*r*(3-2*r);
   x=Math.sign(x)*(.303+(Math.abs(x)-.303)*k);
   y=-.233+(y+.233)*.28;
   z=-.161+(z+.161)*k;
   changed++
  }
  points.setXYZ(i,x,y,z)
 }
 if(changed<200)throw Error('E19 arka kayış geometrisi yok.');
 g.setAttribute('position',points);
 g.computeVertexNormals();surfaceTangents(g);
 g.computeBoundingBox();g.computeBoundingSphere()
}
function reshape(mesh,count,change){
 if(!mesh.isMesh)return;
 const g=mesh.geometry=mesh.geometry.clone(),p=g.attributes.position;
 if(g.index.count!==count*3)throw Error('Ölçü düzeltmesini yeni Studio modeliyle eşleştir.');
 for(let i=0;i<p.count;i++){
  const [x,y,z]=change(p.getX(i),p.getY(i),p.getZ(i),i);
  p.setXYZ(i,x,y,z)
 }
 g.computeVertexNormals();surfaceTangents(g);
 g.computeBoundingBox();g.computeBoundingSphere()
}
// Tripo bazı yaprakları, ot tellerini ve tezgâhtaki ürünü ayrı ve
// boşlukta bıraktı. Her parçanın UV ile bölünen kenarlarını birlikte
// taşı. Aralıklar iki uç dahil, ötelemeler modelin yerel eksenlerinde.
function attachParts(mesh,{vertices,triangles,parts}){
 if(!mesh.isMesh)return;
 if(mesh.geometry.attributes.position.count!==vertices)throw Error('Bağlama aralıklarını yeni Studio modeliyle eşleştir.');
 const offsets=new Array(vertices);
 for(const {ranges,offset} of parts)for(const [first,last] of ranges){
  if(first<0||last>=vertices||first>last)throw Error('Geçersiz bağlama aralığı');
  offsets.fill(offset,first,last+1)
 }
 reshape(mesh,triangles,(x,y,z,i)=>{
  const d=offsets[i];
  return d?[x+d[0],y+d[1],z+d[2]]:[x,y,z]
 })
}
// Bu modellerde tabanlar yerel Z ekseninde ayrılıyor. Yüksekteki
// ayakkabıyı 1–4 mm indir, bileğe gelmeden düzeltmeyi bitir.
const boots={konur:11564,idris:11446,zaganos:11664,ester:11320,sinan:11468,
 'gedik-ahmed':11356,sailor:11804,'piri-reis':11752,niko:11942,meryem:11558,hasan:11952};
function levelBoots(mesh,count){
 if(!mesh.isMesh)return;
 const g=mesh.geometry=mesh.geometry.clone();
 if(g.index.count!==count*3)throw Error('Taban düzeltmesini yeni Studio modeliyle eşleştir.');
 const {position:p,normal:n}=g.attributes,sole=[Infinity,Infinity];
 for(let i=0;i<p.count;i++){
  const z=p.getZ(i),y=p.getY(i);
  if(y<-.46&&Math.abs(z)>.02)sole[+(z>0)]=Math.min(y,sole[+(z>0)])
 }
 const side=sole[0]>sole[1]?-1:1,gap=Math.abs(sole[0]-sole[1]);
 if(!Number.isFinite(gap)||gap>.004)throw Error('Yeni modelde iki ayakkabının tabanını denetle.');
 // Ayakkabının altını ötele. Geçişte normali yerel dönüşümün ters
 // devriğiyle taşı. Tüm ağı yeniden hesaplamak yüzdeki UV dikişlerini
 // keskinleştiriyor ve Tripo'nun normal haritasıyla çelişiyor.
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),z=p.getZ(i);
  const t=Math.min(1,Math.max(0,(-y-.426)/.038));
  const s=Math.max(0,Math.min(1,z*side/.02));
  if(!t||!s)continue;
  const f=gap*t*t*(3-2*t);
  p.setY(i,y-f*s);
  if(t===1&&s===1)continue;
  const dy=1+gap*s*6*t*(1-t)/.038,dz=s<1?-f*side/.02:0;
  const a=n.getX(i),b=n.getY(i)/dy,c=n.getZ(i)-dz*b;
  const length=Math.hypot(a,b,c);
  if(length>0)n.setXYZ(i,a/length,b/length,c/length)
 }
 surfaceTangents(g);
 g.computeBoundingBox();g.computeBoundingSphere()
}
// Paftanın perspektifi, düz nesnelerin alt yüzünde de görülebilir.
// Taban normalini, özel ölçek ve kıvrım düzeltmesinden önce düşeye getir.
function levelBase(T,mesh,count,normal,shape){
 const q=new T.Quaternion().setFromUnitVectors(
  new T.Vector3(...normal).normalize(),new T.Vector3(0,1,0)
 );
 const p=new T.Vector3();
 reshape(mesh,count,(x,y,z)=>{
  p.set(x,y,z).applyQuaternion(q);
  return shape(p.x,p.y,p.z)
 })
}
// E31'de dingilin uçları farklı yükseklikte ve sol teker yerden
// 7,6 cm yukarıdaydı. Aksı yataya al. Tutamakların ucunu sabit tut.
function cartAxle(mesh){
 reshape(mesh,11394,(x,y,z)=>{
  const t=Math.max(0,Math.min(1,(z+.354)/.37)),v=x*t*t*(3-2*t);
  // Kasa kalaslarının eğimi tekerleklerin ters yönünde.
  const atBed=Math.min(1,Math.max(0,(.214-Math.abs(x))/.031));
  const up=Math.min(1,Math.max(0,(y+.045)/.061));
  return [x,y+(-.06317+.085*atBed*up)*v,z+.169*v]
 })
}
// E35'in geniş çapraz tabanını daralt. Kumaşın oranını bozmadan
// direğin ahşap bölümünü uzat. Plan yüksekliği 3,037 m.
function bannerPole(mesh){
 reshape(mesh,11664,(x,y,z)=>{
  const shaft=Math.min(1,Math.max(0,(y+.389)/.378));
  const leg=Math.min(1,Math.max(0,(-y-.395)/.01));
  return [x*(1-.228*leg),y+.483*shaft,z-(z-.174)*.228*leg]
 })
}
// E36 paftasındaki perspektif kilimin bir ucunu daraltmış. Boyuna
// kesitlerden ölçülen kenar eğimini kaldır, havı 28 mm ile sınırla.
function rugEdges(mesh){
 reshape(mesh,11254,(x,y,z)=>[x,y*.221,(z+.0016)*.318/(.264+.053*x)])
}
// Gömülü ocak ışığı alevin üst bölümünde. Taş ve kütükleri
// büyütmeden yalnız alevin ucunu ışığın merkezine yaklaştır.
function campFire(mesh){
 reshape(mesh,11938,(x,y,z)=>{
  const t=Math.min(1,Math.max(0,(y-.036)/.2615));
  return [x+.212*t,y+.318*t,z+.087*t]
 })
}
// E42'nin bütün ana dalları çizim düzlemine paralel gelmişti.
// Kademeler arasındaki dar gövde bölümlerinden döndür. Kökleri ve
// ortadaki gövdeyi şişirmeden yaprakların derinliğini artır.
function pineCrown(mesh){
 const step=t=>{const v=Math.max(0,Math.min(1,t));return v*v*(3-2*v)};
 reshape(mesh,11572,(x,y,z)=>{
  const h=y+.5;
  const a=-.47*step((h-.112)/.081)+1.03*step((h-.335)/.081)
    -.96*step((h-.562)/.097)+.73*step((h-.81)/.07);
  const u=x*(1+.45*step((h-.11)/.155));
  return [u*Math.cos(a)-z*Math.sin(a),1.305*y,z*Math.cos(a)+u*Math.sin(a)]
 })
}
// E38 tek önden görünüşle üretildiği için arka yüzde de bir göbek
// oluşmuştu. Arkadakini tutamağın bağlantı puluna indir. İki ucun
// tahtaya girdiği yere kase biçiminde ikinci bir çıkıntı ekleme.
function shieldBack(mesh){
 reshape(mesh,11882,(x,y,z)=>[x>.078?.078+(x-.078)*.097:x,y,z])
}
function shieldGrip(T){
 const shape=new T.CatmullRomCurve3([
  [0,-.112,-.052],[0,-.097,-.139],[0,.097,-.139],[0,.112,-.052]
 ].map(p=>new T.Vector3(...p)));
 const leather=new T.MeshStandardMaterial({color:0x72401e,roughness:.83});
 leather.name='E38 · Deri';
 const grip=new T.Mesh(new T.TubeGeometry(shape,6,.021,8,false),leather);
 grip.name='Kalkan tutamağı';grip.receiveShadow=grip.castShadow=true;
 return grip
}
// E55'in tek görünüşünden gelen ağda arkadan öteki uç görünüyor.
// Çizimdeki kapalı bronz yüzü ve küçük kabartmayı oyun kopyasına ekle.
function bombard(T,pivot){
 pivot.traverse(m=>reshape(m,11146,(x,y,z)=>{
  const base=Math.min(1,Math.max(0,(-y-.20)/.07));
  const back=Math.min(1,Math.max(0,-z/.32));
  return [x,y-.00296*base*back,z*1.31]
 }));
 const cap=(name,w,d,z,segments,rings,color)=>{
  const material=new T.MeshStandardMaterial({color,roughness:.63,metalness:.26});
  material.name='E55 · '+name;
  const part=new T.Mesh(new T.SphereGeometry(1,segments,rings),material);
  part.scale.set(w,w,d);part.position.set(0,.048,z*1.31);
  part.name=name;part.castShadow=part.receiveShadow=true;
  pivot.add(part)
 };
 cap('Bronz arka yüz',.149,.039,-.442,24,10,0x624127);
 cap('Döküm kabartması',.046,.027,-.466,16,6,0xa27241)
}
export function scaledStudio(T,source,id,limits){
 const {height,yaw,room,axis}=variants[id];
 if(!limits)limits=[room,room];
 if(!source)throw Error(id+' için Tripo modeli yüklenmemiş.');
 const pivot=new T.Group(),root=new T.Group();
 pivot.rotation.y=yaw;pivot.add(source.clone(true));root.add(pivot);
 // Bazı resimlerde nesne eğik duruyor. Yön dönüşünden sonra ölçülen
 // merkez eksenini +Y'ye al. Ölçüm yalnız bu biçimde alınan modele aittir.
 if(axis)pivot.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(
  new T.Vector3(...axis).normalize(),new T.Vector3(0,1,0)
 ));
 if(id==='saddle')pivot.traverse(m=>saddleBuckles(T,m));
 if(id==='cart')pivot.traverse(cartAxle);
 if(id==='flag')pivot.traverse(bannerPole);
 if(id==='rug')pivot.traverse(rugEdges);
 if(id==='fire')pivot.traverse(campFire);
 // E39 tekil çizimdeki kalın sapı mevcut talim setine uydur.
 if(id==='spear')pivot.traverse(m=>reshape(m,11512,(x,y,z)=>[x*.42,y,z*.42]));
 // E40'ın profil çiziminden kestirilen kalınlığı elde kavranabilir ölçüye çek.
 if(id==='bow')pivot.traverse(m=>reshape(m,11288,(x,y,z)=>[x*.31,y,z]));
 if(id==='pine')pivot.traverse(pineCrown);
 if(id==='slipway')pivot.traverse(m=>slipway(T,m));
 if(id==='bombard')bombard(T,pivot);
 // E71. Ön sıradaki sağ dikme ile merdivenin iki yan kolu kısa.
 // Yalnız alt kesimlerini indir. Korkuluk, döşemeler ve basamaklar
 // aynı seviyede kalır. Dar şantiye geçidinde derinlik 1,8 m.
 if(id==='scaffold')pivot.traverse(m=>reshape(m,11486,(x,y,z,i)=>{
  const leg=Math.min(1,Math.max(0,(-y-.363)/.094));
  const gap=z<-.214?(x<-.14?.02038:.02264):x<-.28&&z<0?.03448:0;
  // Merdivenin üst ucunu döşemeye yasla, iki ayağını yerinde tut.
  const ladder=(i>=8634&&i<=8676)||(i>=8726&&i<=8734)||(i>=8778&&i<=8810)||
   (i>=8836&&i<=8869)||(i>=8879&&i<=9780);
  return [x*1.093,y-gap*leg,z*.773+(ladder?.011*Math.max(0,Math.min(1,(y+.5)/.68)):0)]
 }));
 // E69. Tahtaların uzun ekseni ile Z arasında 10,3° var.
 // Bağların düğümlerine dokunmadan çifte halatın arasını ve
 // açıkta kalan uçları uzat. En alt lifleri zemine oturt.
 if(id==='timber')pivot.traverse(m=>reshape(m,11558,(x,y,z)=>{
  const u=(x-.182*z)/1.01643,w=(z+.182*x)/1.01643;
  const length=Math.min(.117,Math.abs(w))+.41*Math.max(0,Math.abs(w)-.305);
  const h=y+.17504;
  return [u*1.067,y+.91*Math.max(0,.00325-h),
   w+Math.sign(w)*length]
 }));
 // E62. Omurga ve cilt köşeleriyle ölçülen eğimi gider.
 // Açık sayfaların ve alt kapaktan taşan ayracın kıvrımını tut.
 if(id==='ledger')pivot.traverse(m=>levelBase(T,m,11548,[.147,1,-.0285],
  (x,y,z)=>[x,.877*y,1.211*z]));
 // E63. Kâğıdın kat yerlerini ve kabartmalı gemileri koru,
 // alt taraftaki dalgalanmaları azalt.
 if(id==='map')pivot.traverse(m=>levelBase(T,m,11826,[.30,1,.171],
  (x,y,z)=>[x,Math.min(0,y+.033)*.11+Math.max(0,y+.033)*.307,.97*z]));
 // E64. Havada kalan sağ püskülü bağlandığı düğümden itibaren indir.
 if(id==='scroll')pivot.traverse(m=>reshape(m,11970,(x,y,z)=>{
  const u=Math.max(0,Math.min(1,(x-.103)/.103));
  const v=Math.max(0,Math.min(1,(.035-z)/.035));
  return [x,y-.0335*u*v,z]
 }));
 // E67. Ahşap sırıkları yetişkin boyuna uyarla. Askıların alt
 // ilmeklerini aynı düzleme getirirken bezin kıvrımlarını tut.
 if(id==='stretcher')pivot.traverse(m=>levelBase(T,m,11908,[.004,1,-.057],
  (x,y,z)=>{
   const t=Math.max(0,Math.min(1,(-y-.023)/.025));
   const gap=x<0?(z<0?.0063:0):(z<0?.0005:.0056);
   return [x*1.085,(y-gap*t)*.82,z*.984]
  }));
 // E65. Tekil resimde kaşenin yüzü öne, sapı arkaya bakıyor.
 // Tabanı yatırdıktan sonra pirinç sapı bileziğin eksenine çevir.
 if(id==='seal')pivot.traverse(m=>levelBase(T,m,11958,[-1.096,1,-.53],
  (x,y,z)=>{
   const t=Math.min(1,Math.max(0,(y+.209)/.123));
   const angle=.474*t*t*(3-2*t),c=Math.cos(angle),u=Math.sin(angle);
   return [(x+.171)*c-(y+.197)*u-.171,(x+.171)*u+(y+.197)*c-.197,z]
  }));
 // E61. Defter, harita ve mühür için 2,15 × 1,07 m tabla.
 // Oyma ayakların dairesel kesitini bozmadan iki ucunu arala.
 // Kıvrımlı dış bordürü tut, yazı yüzeyini 82 cm'de düzleştir.
 if(id==='desk')pivot.traverse(m=>reshape(m,11318,(x,y,z)=>{
  const span=(v,extra)=>v+extra*Math.max(-1,Math.min(1,v/.253));
  const apron=Math.min(1,Math.max(0,(.201-y)/.071));
  const edge=Math.min(1,Math.max(0,(y-.296)/.014));
  const width=x*1.363;
  return [width+apron*(span(x,.114)-width),y+(.327515-y)*edge,
   span(z,.3585)]
 }));
 // E60. Açık giriş rampasının menteşesini sabit tut. Ucunu
 // tekerleklerin zeminine indir, gergi halatlarını da beraberinde taşı.
 if(id==='siege-tower')pivot.traverse(m=>reshape(m,10920,(x,y,z)=>{
  const t=Math.max(0,(x-.17)/.289);
  const wheel=Math.min(1,Math.max(0,(-y-.403)/.078));
  const gap=x<-.1?(z<0?.00147:.00079):(z<0?.00064:0);
  return [x,y-(.03132+.0025*z)*t-(x<.17?gap*wheel:0),z]
 }));
 // E52. İki uçtaki ayaklar orta ayak çiftinden 3,6–6 cm daha kısa.
 // Zemine kadar uzatırken güverte eğimini ve halatları koru.
 if(id==='gangway')pivot.traverse(m=>reshape(m,11368,(x,y,z)=>{
  const leg=Math.min(1,Math.max(0,(Math.abs(x)-.14)/.18));
  const end=Math.min(1,Math.max(0,(-y-.117)/.057));
  const gap=x<0?(z<0?.0116:.0122):(z<0?.011:.0073);
  return [x,y-gap*leg*end,z]
 }));
 // E50'de yelkenli kargo teknesinin boyunu iskelenin 12 m'lik gözüne göre ayarla.
 if(id==='cog')pivot.traverse(m=>reshape(m,11524,(x,y,z)=>[x,y,z*1.17]));
 // E49. Dar su yolundaki dört metrelik en sınırını kürek uçları
 // belirliyor. Güverte genişliğini koru, küreklerin suya inişini
 // dikleştir ve baş ile kıç arasını sefer planına uyarla.
 if(id==='galley')pivot.traverse(m=>reshape(m,11412,(x,y,z)=>{
  const side=Math.abs(x);
  return [Math.sign(x)*(.96*Math.min(side,.082)+.622*Math.max(0,side-.082)),y,z*1.19]
 }));
 // E45'in toprak hizasını sabit bırak. Buğday başakları yer yer
 // kısa ve hafif yatık durur. Ölçüler üç metrelik tarla karesini aşmaz.
 if(id==='wheat')pivot.traverse(m=>reshape(m,11768,(x,y,z)=>{
  const t=Math.max(0,Math.min(1,(y+.15)/.353));
  const ripple=Math.sin(10*x+6*z)*.014+Math.cos(9*z-5*x)*.009;
  return [x+t*t*(.014+ripple),y+t*(ripple-.021),z+.008*t*t]
 }));
 // E41 gövde ile köklerin çapını koru, yandan dar kalan taçta
 // dalların aralığını kademeli olarak artır.
 if(id==='oak')pivot.traverse(m=>reshape(m,11818,(x,y,z)=>{
  const t=Math.min(1,Math.max(0,(y+.195)/.28));
  return [x*(1+.43*t*t*(3-2*t)),y,z]
 }));
 // E74. Kökleri ve hurma salkımlarını koru. Yandan yassı kalan
 // yapraklara derinlik ver, boyu avluda ayrılan alana göre düzelt.
 if(id==='palm')pivot.traverse(m=>reshape(m,11440,(x,y,z)=>{
  const u=Math.min(1,Math.max(0,(y+.28)/.22));
  const fan=Math.min(1,Math.max(0,(Math.abs(x)-.035)/.109));
  return [x*(1+.705*u*fan),y*1.4,z]
 }));
 // E75. Zeytinin gövde boğazı dar kalırken yan dallar genişler.
 if(id==='olive')pivot.traverse(m=>reshape(m,11400,(x,y,z)=>{
  const t=Math.min(1,Math.max(0,(y+.258)/.218));
  return [x*(1+.475*t*t*(3-2*t)),1.094*y,z]
 }));
 // E79. Paftadaki uzun kum sırtını 4,8 × 2,86 m tabana yay.
 // İlk santimetreyi yumuşatarak ince kum eteğini zemine indir.
 if(id==='dune')pivot.traverse(m=>reshape(m,11880,(x,y,z)=>{
  const h=y+.1808929443359375;
  return [x*.931,.489*h*Math.min(1,h/.006),z]
 }));
 if(boots[id])pivot.traverse(m=>levelBoots(m,boots[id]));
 if(joins[id])pivot.traverse(m=>attachParts(m,joins[id]));
 if(id==='shield'){
  pivot.traverse(shieldBack);
  const grip=shieldGrip(T);
  grip.rotation.y=-yaw;
  pivot.add(grip)
 }
 const box=new T.Box3().setFromObject(pivot,true);
 const c=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
 const ratio=Math.min(limits[0]/size.x,height/size.y,limits[1]/size.z);
 pivot.scale.setScalar(ratio);
 pivot.position.set(-c.x,-box.min.y,-c.z).multiplyScalar(ratio);
 // E31. Tekerlek takımı ve kasa ayrı çıkmış. Dingil üstü 0,62 m,
 // kasa altı 0,75 m. Yükü iki yandan taşıyan ahşap yataklar ekle.
 if(id==='cart'){
  const oak=new T.MeshStandardMaterial({color:0x814f2b,roughness:.86});
  oak.name='E31 · Meşe';
  for(const x of [-.313,.313]){
   const part=new T.Mesh(new T.BoxGeometry(.12,.18,.252),oak);
   part.name=x<0?'Sol dingil yatağı':'Sağ dingil yatağı';
   part.position.set(x,.685,-.705);part.castShadow=part.receiveShadow=true;
   root.add(part)
  }
 }
 root.userData.variant='tripo';
 return root
}
