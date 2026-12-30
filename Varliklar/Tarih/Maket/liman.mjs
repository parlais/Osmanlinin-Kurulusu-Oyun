// Müller-Wiener'in yaklaşık 1500 restitüsyonu, Art-Sanat 16, s.64, şekil 2.
// Yalnız planın yönü ve Küçük Ayasofya çevresi yerleştirmeyi destekliyor.
// Eksen 573,197. 1 piksel yaklaşık 1 m. Bir ölçüm kaydı olarak sayılmaz.
import {toolkit,stone,baseStone,oak,brick,black} from '../../Mekan/geometri.mjs';
import {pieces} from '../../Mekan/parcalar.mjs';
import {historicParts} from '../../Mekan/Donem/parcalar.mjs';
import {I02} from '../../Mekan/Payitaht/i02.mjs';
import {inWater} from '../takvim.mjs';
const {PI,max,sin,cos}=Math;
const base='https://dergipark.org.tr/tr/download/article-file/1906444';
const centers=[[-16,-67,-1.852],[-6,-34,-1.753],[1,0,-1.651],[3,34,-1.566],[2,68,-1.508]];
// Tekne sayısı göreceli iş yükünü anlatır. Vergi veya envanter verisi yok.
function slips(year){
 if(year>=1515)return [[null,null],['tekne',null],[null,'iskelet'],[null,null],['tekne',null]];
 if(year>=1462)return [['tekne','iskelet'],['tekne',null],['tekne','tekne'],['iskelet','tekne'],[null,'tekne']];
 return [[null,'tekne'],['iskelet',null],['tekne','tekne'],['tekne',null],[null,'iskelet']]
}
export function kontoskalion(T,map,p,slot,texture){
 const s=map.scale,plot=p.plot,{year}=map;
 const ll=(x,z)=>[p.x+s*x,p.z+s*z];
 const level=(x,z)=>map.altitude(...ll(x,z));
 const water=level(-72,0),stage=slips(year),renewed=year>=1462;
 slot.position.set(p.x,p.base-p.altitude*s,p.z);slot.scale.setScalar(s);
 const parts=[];
 for(const [i,[x,z,yaw]] of centers.entries()){
  const k=toolkit(T,texture,1501+i),deck=pieces(k),h=historicParts(k,deck);
  const dock={slips:stage[i],crane:i===2||i===0&&renewed&&year<1515};
  I02(k,deck,h,{},dock)[0]();
  const pair=k.finish('Kızaklar '+(2*i+1)+'–'+(2*i+2),1,null,true);
  const bounds=new T.Box3().setFromObject(pair,true),size=bounds.getSize(new T.Vector3());
  pair.position.set(x,water-.28,z);pair.rotation.y=yaw;
  // Gözler arasındaki dar geçitleri açık bırak. Eğimli dizi boyunca
  // işçi vinci bulunan bölmenin solunda ek boşluk bulunur.
  pair.scale.set(30.8/size.x,2.28,45.2/size.z);
  pair.userData={slips:dock.slips,crane:dock.crane};
  parts.push({name:pair.name,origin:[x,z],...pair.userData});
  slot.add(pair)
 }
 const k=toolkit(T,texture,1462),work=pieces(k);
 const {box,at,beam,cyl,rod}=k,{roof,door,barrel,crate}=work;
 const {towerBox,panes}=historicParts(k,work);
 // Doğu kenarında ikmal atölyeleri. Sıra ve bölüntü dışında işlev ve
 // görünüş yorumdur. Temel, modern kara dolgusuna gömülmeden oturur.
 function workshop(x,z,yaw,w,d){
  const y=max(water+.72,level(x,z),level(x+5,z-8),level(x-5,z+8));
  at(x,y,z,yaw,()=>{
   box(0,-1.63,0,w+.7,3.4,d+.86,baseStone);
   box(0,2.66,0,w,5.32,d,stone);
   for(const h of [.48,3.76,4.93])box(0,h,0,w+.14,.245,d+.19,brick);
   roof(0,5.35,0,w+.14,d+.3,3.44,.51);
   door(0,.048,d*.5+.036,3.31,3.42,true);
   for(const side of [-1,1]){
    panes(side*w*.322,2.6,d*.5,3,3.36,1.16,1.775,brick,false);
    at(w*.5*side,0,0,PI*.5*side,()=>panes(0,2.42,0,3,2.68,1.16,1.79,brick));
    for(let i=0;i<4;i++)barrel(side*(3.8+i*1.44),.02,d*.5+1.49,1.4)
   }
   crate(-7.58,0,d*.5+3.26,1.34)
  })
 }
 workshop(70,-23,-1.32,46,13);
 workshop(52,62,-1.275,32,14);
 // Haliç tersanesi açıldıktan sonra da süren iç havzanın kıyı eşiği.
 for(const [x,z,angle] of centers){
  at(x,water,z,angle,()=>{
   box(0,.388,20.18,33.92,.834,5,baseStone);
   for(let j=0;j<9;j++){
    const u=-14.7+j*3.684;
    box(u,.819,20.073,3.58,.156,4.87,stone);
    if(j===0||j===4||j===8)cyl(u,1.005,21.769,.273,.64,oak,9)
   }
   // Haliç'teki tersane gibi, taş eşiğin önüne ahşap kızaklar ser.
   // Kuzey ve güney uçta kıyı çekilir. Boş gözün rayı düzlükte kalır.
   for(const axis of [-3.049,8.574]){
    let end=24;
    while(end<38&&!inWater(...ll(x+axis*cos(angle)+end*sin(angle),z-axis*sin(angle)+end*cos(angle)),map.seas))end++;
    end+=3.3;
    for(const side of [-1,1]){
     const u=axis+side*1.13;
     beam([u,1.13,16.5],[u,.96,22.6],.354,oak);
     beam([u,.96,22.6],[u,.18,end],.354,oak)
    }
    for(let d=17;d<end;d+=1.53){
     const h=d<22.6?1.13-.17*(d-16.5)/6.1:.96-.78*(d-22.6)/(end-22.6);
     rod([axis-1.69,h+.14,d],[axis+1.69,h+.14,d],.154,oak,6);
     if(d>22.6&&h>.43)box(axis,h*.42,d,3.55,h*.87,.428,baseStone)
    }
   }
   for(const t of [-1,1]){
    for(let y=0;y<2;y++)box(t*15.4,1.32+y*.46,-.412,.366,.396,18,oak);
    beam([t*15.4,.82,-8.4],[t*15.4,2.32,7.57],.208,oak)
   }
  })
 }
 // Liman ağzına bakan iki tahkimat. 1462 öncesinde ek kule yok.
 if(renewed)for(const [x,z,h] of [[-241,12,12.8],[-237,40,11.7]]){
  const y=level(x,z)-.4;
  at(x,y,z,-.26,()=>{
   towerBox(0,0,10.51,9.68,h,6,6,true,true);
   for(let j=0;j<4;j++)at(0,0,0,j*PI/2,()=>{
    for(let f=-1;f<=1;f++)box(f*2.72,.798*h,j%2?5.29:4.88,.249,1.96,.17,black)
   })
  })
 }
 const building=k.finish('Kadırga · rıhtım ve atölyeler',1,null,true);
 slot.add(building);
 slot.traverse(node=>{if(node.isMesh)node.userData.localGeometry=true});
 const bounds=new T.Box3().setFromObject(slot,true);
 p.y=bounds.min.y;p.top=bounds.max.y;
 p.symbolSize=plot.extent;
 plot.anchored=true;plot.look=[-1.042,.646];
 plot.edge=[];
 for(const x of [-47,85])for(const z of [-95,94])for(const h of [water,water+21]){
  const [u,v]=ll(x,z);plot.edge.push([u,slot.position.y+h*s,v])
 }
 plot.parts=[];
 function mark(name,x,z,r,h,az,alt,basis){
  const [u,v]=ll(x,z),elevation=level(x,z),y=slot.position.y+s*elevation;
  plot.parts.push({name,x:u,z:v,y,top:y+h*s,size:r*s,az,alt,altitude:elevation,basis})
 }
 mark('Çekekler',0,0,69,16,-1.01,.41,'İki gözlü vinçli bölüm. Teknelerin adedi ve yapım aşamaları temsilî.');
 mark('İç havza',-88,6,329,17,-.591,1.016,'Çekekler iç havzanın doğu kıyısında. Dar geçit batıdaki dış limana açılıyor.');
 mark('Geçit',-238,24,75,renewed?15:8,-1.009,.626,renewed?'1462 takviyesi. Kulelerin biçimi ve kesin yeri belirsiz.':'İki kol arasındaki dar giriş. 1462 takviyesi henüz yok.');
 mark('Mendirek',-378,61,334,10,.31,.843,'Dış havzaya uzanan taş hattın boyu ve deniz seviyesi yaklaşık.');
 const note='Yaklaşık 1500 planındaki on çekek gözü ve iki havza diğer yıllara uyarlandı. Küçük Ayasofya çevresinden okunan yön ve ölçek yaklaşık. '+
  (year>=1515?'Haliç tersanesinin açılmasından sonra azalan iş yükü temsilen gösterildi.':'Tekne sayısı, malzeme ve yükseklikler temsilî.');
 plot.rule={...plot.rule,span:plot.span,note,extra:[{title:'Müller-Wiener • Havza ve tersane planı, s. 64',url:base}]};
 Object.assign(slot.userData,{note,parts,meters:plot.span,orientation:0,method:'estimate',slipways:10,guardTowers:renewed?2:0,source:base})
}
