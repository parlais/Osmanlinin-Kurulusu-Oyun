import {Vector3,MathUtils} from 'three';

// Başlığın yüksekliği ve çenenin konumu karakterden karaktere değişiyor.
// Bağlama pozunda iskelete bağlı gerçek tepe noktalarından kadraj çıkar.
// Kadraj merkezini başın yerel uzayında tutarak eğilme ve adımları izle.
export function portrait(root,bones,height) {
 const byName = new Map([...bones].map(bone=>[bone.name,bone]));
 const head = byName.get('Head') || byName.get('FacialBone');
 if (!head) return null;
 const face = byName.get('FacialBone') || head;
 const eyes = face.getWorldPosition(new Vector3());
 const center = head.getWorldPosition(new Vector3()).lerp(eyes,.4);
 const radius = .115*height;
 const point=new Vector3();
 let top=-Infinity,bottom=Infinity;
 let left=eyes.x, right=eyes.x;

 root.traverseVisible(o=>{
  if (!o.isSkinnedMesh) return;
  const {position,skinIndex,skinWeight}=o.geometry.attributes;
  const skull=o.skeleton.bones.map(bone=>/^(?:Head|FacialBone|[LR]_Eye)$/i.test(bone.name));
  for (let i=0;i<position.count;++i) {
   // Bağlama pozunda uzak yüzeyleri ve omuz seviyesinden aşağısını atla.
   point.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld);
   if (point.y < eyes.y-.25*height || Math.abs(point.x-eyes.x)>radius ||
       Math.abs(point.z-center.z)>1.35*radius) continue;
   let weight=0;
   for (let k=0;k<4;++k)
    if (skull[skinIndex.getComponent(i,k)]) weight+=skinWeight.getComponent(i,k);
   // Şapka, miğfer ve yüksek sarık da kadrajda yer almalı.
   if (weight<.32 && (point.y<eyes.y+.036*height || Math.abs(point.x-eyes.x)>.08*height)) continue;
   top=Math.max(top,point.y);
   bottom=Math.min(bottom,point.y);
   if (point.y>=eyes.y-.027*height) {
    left=Math.min(left,point.x);
    right=Math.max(right,point.x);
   }
  }
 });
 // Bazı iskeletlerde yüz kemiği göz çizgisinin yerine sarığın tepesinde.
 // O durumda kamerayı modelin gerçek tepesine göre boyun hizasına indir.
 if (!Number.isFinite(top)) top=eyes.y+.085*height;
 const cap=(top-eyes.y)/height;
 const eyeLine=cap<.05 || cap>.175 ? top-.097*height : eyes.y;
 bottom=MathUtils.clamp(bottom,eyeLine-.108*height,eyeLine-.084*height);
 center.y=(top+bottom)*.5+.005*height;
 const local=head.worldToLocal(center);
 return {
  center:out=>out.copy(local).applyMatrix4(head.matrixWorld),
  vertical:Math.max(.206,(top-bottom)/height*1.24),
  horizontal:MathUtils.clamp((right-left)/height*1.36,.183,.221)
 };
}
