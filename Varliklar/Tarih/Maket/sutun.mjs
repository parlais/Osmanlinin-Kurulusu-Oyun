// D01'deki renk, üç baş ve taş kaide korunur. Gövde tek bronz dökümdür.
// Graef ölçüleri ve kıvrım sayısı için bk. https://dergipark.org.tr/tr/download/article-file/2715991
import * as T from 'three';
import {baseStone,lightStone,black} from '../../Mekan/geometri.mjs';
const {cos,sin,PI,min}=Math;
const tau=2*PI;
export function serpent(k){
 const {at,face,cyl,sphere,ring}=k;
 const bronze=0x59705a,dark=0x3a594b,bright=0x8c8b55;
 const base=.245,step=5.35/29,top=base+31*step;
 cyl(0,.085,0,.94,.17,baseStone,20,.938);
 cyl(0,.204,0,.72,.092,lightStone,20,.702);
 cyl(0,.322,0,.341,.157,dark,24,.25);
 // Her üçte bir turda bir sarmal tepe. Altta 54, üstte 41 cm çap.
 // Sağlam kalan bölüm 29 kıvrım, ayrılma bölümü iki kıvrım daha sürer.
 const n=30,rows=31*12;
 function point(i,j){
  const a=tau*(i%n)/n,rise=j/12;
  const groove=.5-.5*cos(3*a-tau*rise);
  const r=.27-.065*min(1,rise/29)-.038*groove**3;
  return [r*sin(a),base+rise*step,r*cos(a)]
 }
 let last=Array.from({length:n},(_,i)=>point(i,0));
 for(let j=1;j<=rows;j++){
  const next=Array.from({length:n},(_,i)=>point(i,j));
  for(let i=0;i<n;i++){
   const v=(i+1)%n;
   const rel=.5-.5*cos(3*tau*(i+.5)/n-tau*(j-.5)/12);
   face(last[i],last[v],next[v],next[i],bronze,undefined,1.18-.51*rel**2+.055*sin(i*3+j*.35))
  }
  last=next
 }
 cyl(0,top-.009,0,.176,.022,dark,24);
 for(let j=0;j<3;j++){
  const a=(j+1)*tau/3,dir=[sin(a),cos(a)];
  const neck=new T.CatmullRomCurve3([
   [.085,top-.12],[.106,top+.018],[.218,top+.153],[.457,top+.39],
   [.597,top+.81],[.579,top+1.33],[.654,7.64],[.738,7.765]
  ].map(([r,y])=>new T.Vector3(dir[0]*r,y,dir[1]*r)));
  const tube=new T.TubeGeometry(neck,36,.101,12,false);
  const P=tube.attributes.position;
  const read=i=>[P.getX(i),P.getY(i),P.getZ(i)];
  for(let m=0;m<tube.index.count;m+=3){
   const ix=i=>read(tube.index.getX(m+i));
   face(ix(0),ix(1),ix(2),null,j===1?0x627356:bronze)
  }
  tube.dispose();
  at(...neck.getPoint(1).toArray(),a,()=>{
   sphere(0,.034,.196,.189,.163,.319,bronze,18,10);
   sphere(0,.019,.433,.166,.099,.189,bronze,16,8);
   sphere(0,-.057,.368,.154,.066,.221,black,16,6);
   sphere(0,-.132,.324,.157,.067,.26,dark,16,7);
   for(const side of [-1,1]){
    sphere(side*.164,.076,.288,.042,.05,.059,bright,12,6);
    sphere(side*.194,.076,.299,.02,.034,.024,black,10,6);
    sphere(side*.073,.086,.539,.026,.018,.029,dark,8,5);
    cyl(side*.114,-.066,.492,.007,.115,bright,7,.028)
   }
   ring(0,-.058,0,.1,.008,bright,12,4,'xz')
  })
 }
 const result=k.finish('delphi',1,null,true);
 const bounds=new T.Box3().setFromObject(result,true);
 const scale=8/(bounds.max.y-bounds.min.y);
 for(const mesh of result.children){
  mesh.geometry.translate(0,-bounds.min.y,0);
  mesh.geometry.scale(1,scale,1);
  mesh.material.metalness=mesh.material.map?0:.32;
  mesh.material.roughness=.72
 }
 return result
}
