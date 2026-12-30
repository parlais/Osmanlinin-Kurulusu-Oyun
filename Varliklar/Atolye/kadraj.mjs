// Bir karaktere ya da eşyaya yaklaşırken omuz, bel ve ayak hizasında
// önünü kapatan komşuları bul. Kutular modelin gerçek boyutu ve dönüşünde.
// Ölçüm yalnız "Yaklaş" anında çalışır. Serbest kamera hareketine karışmaz.
const {cos,sin,min,max,abs}=Math;
function box(p){
 const [cx,,cz]=p.frame.center,c=cos(p.yaw),s=sin(p.yaw),k=p.scale;
 return {x:p.x+(c*cx+s*cz)*k,z:p.z+(c*cz-s*cx)*k,
  y:p.top-p.frame.height*k,top:p.top,c,s,w:p.frame.width*k*.5,d:p.frame.depth*k*.5}
}
// Kameraya giden bir ışının komşunun yerel X ve Z aralıklarından geçişi.
function blocked(x,y,z,s,c,rise,b){
 const dx=x-b.x,dz=z-b.z;
 const a=dx*b.c-dz*b.s,u=s*b.c-c*b.s||1e-12;
 const h=dx*b.s+dz*b.c,v=s*b.s+c*b.c||1e-12;
 const t0=(-b.w-a)/u,t1=(b.w-a)/u,r0=(-b.d-h)/v,r1=(b.d-h)/v;
 return max(0,min(t0,t1),min(r0,r1),(b.y-y)/rise)<min(max(t0,t1),max(r0,r1),(b.top-y)/rise)
}
export function clearAngle(entry,placements,terrain){
 const unit=box(entry),height=unit.top-unit.y;
 const person=entry.layer==='kadro',long=unit.d>unit.w*1.35;
 const furniture=placements.some(p=>p.support===entry.id);
 const flat=height<Math.max(unit.w,unit.d)*.52;
 const frontal=['bow','shield','loom-frame','flag'].includes(entry.asset);
 const stone=entry.asset==='rock'||entry.asset==='boulder';
 const chain=entry.asset==='chain';
 const desk=entry.asset==='desk';
 // Atın sağrısı ve başı, yandan yaklaşırken bize yakın kenarın
 // gerisinde kalır. İnce fener direkleri için orta hattı da tara.
 const planes=entry.asset==='horse'?[.79,.12,-.45]:[person?.32:stone?.58:.79];
 const tilt=person?.275:frontal?.31:desk?.456:furniture?.157:chain?1.29:flat?.99:stone?(entry.extra?.87:.72):.53;
 const turn=person?.29:frontal?.24:desk?.41:furniture?.16:chain?.21:long?1.04:.54;
 const near=[];
 for(const p of terrain?.obstacles||[]){
  const {x,z,r,frame}=p;
  if(frame){
   const {min:a,max:b}=frame;
   near.push({x:(a.x+b.x)/2,z:(a.z+b.z)/2,c:1,s:0,w:(b.x-a.x)/2,d:(b.z-a.z)/2,y:a.y,top:b.y})
  }else{
   const y=terrain.heightAt(x,z);
   near.push({x,z,w:r,d:r,c:1,s:0,y,top:y+r*1.4})
  }
 }
 for(const p of placements){
  if(p===entry||!p.frame||p.top<=unit.y)continue;
  const radius=(p.top-unit.y)/Math.tan(tilt)+(p.frame.width+p.frame.depth)*p.scale/2+unit.w+unit.d;
  if(Math.abs(p.x-entry.x)<radius&&Math.abs(p.z-entry.z)<radius)near.push(box(p))
 }
 let best;
 // Sekideki kitap gibi parçalarda yakın bir çatı ile oturma yüzeyinin
 // arasından bakabilmek için daha küçük yükseklik adımlarını da tara.
 const elevations=furniture?[tilt,.212,.23,.242,.257,.3,.337,.517,.97,1.17]:
   [tilt,tilt+.18,tilt+.36,.97,1.17,1.35];
 for(const alt of elevations){
  if(alt<tilt||alt>1.36)continue;
  for(const offset of [turn,-turn,0,.83,-.83,1.34,-1.34,1.87,-1.87,2.53,-2.53,Math.PI]){
   const az=entry.yaw+offset,s=sin(az),c=cos(az),rise=Math.tan(alt);
   const w=unit.w*abs(cos(offset))+unit.d*abs(sin(offset));
   const d=unit.w*abs(sin(offset))+unit.d*abs(cos(offset));
   let penalty=abs(offset-turn)*.15+(alt-tilt)*(person?1.6:1);
   if(person)penalty+=max(abs(offset)-.64,0)*.87;
   if(frontal)penalty+=1.95*(1-abs(cos(offset)))+max(0,abs(offset)-1.6)*.65;
   if(best&&best.penalty<=penalty)continue;
   scan:for(const plane of planes)for(const side of [0,-.42,.42,-.8,.8]){
    // Alçak eşyalarda alt kenarı örten en yakın yüzü de hesaba kat.
    const front=d*plane*(1-.4*abs(side));
    const x=unit.x+side*w*c+front*s,z=unit.z-side*w*s+front*c;
    for(const frac of [.88,.61,.37,.16,.055]){
     const y=unit.y+height*frac;
     if(near.some(b=>blocked(x,y,z,s,c,rise,b)))penalty+=frac>.25?2:1;
     if(best&&best.penalty<=penalty)break scan
    }
   }
   if(!best||penalty<best.penalty)best={az,alt,penalty,x:unit.x,y:unit.y+height*.5,z:unit.z,
    width:2*w,height:height*cos(alt)+2*d*sin(alt)};
   if(!penalty)return best
  }
 }
 return best
}
