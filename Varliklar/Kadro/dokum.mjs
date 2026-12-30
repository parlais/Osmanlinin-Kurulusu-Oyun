// İlk üç boyut x, y (aşağı), z (öne) olmak üzere pafta pikseliyle yazılır.
// Son dönüşüm modelin ayaklarını zemine oturtur ve birimi metreye çevirir.
export const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(x,hi));
export const mix=(a,b,k)=>a+(b-a)*k;
export const smooth=(lo,hi,x)=>{const v=clamp((x-lo)/(hi-lo));return v*v*(3-2*v)};
export const bell=(x,w)=>Math.exp(-Math.pow(x/w,2));
export const tau=2*Math.PI;
export function sampleRows(rows,y){
 let j=1;
 while(j<rows.length-1&&y>rows[j][0])j++;
 const a=rows[j-1],b=rows[j],v=clamp((y-a[0])/(b[0]-a[0]));
 return a.slice(1).map((value,i)=>mix(value,b[i+1],v))
}

const images=new Map();
export function setPersonArt(sheet,image){
 if(!Number.isInteger(sheet)||sheet<1||sheet>7)throw RangeError('Kadro paftası 1–7 arasında olmalı.');
 if(!image){images.delete(sheet);return}
 const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
 if(!w||!h||Math.abs(w/h-2.55)>.02)throw Error('Kadro paftasının boyutunu ve yüklenmesini kontrol et.');
 let data=image.data;
 if(!data){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0);data=ctx.getImageData(0,0,w,h).data;
 }
 if(data.length!==w*h*4)throw Error('Kadro dokusu dört kanallı olmalı.');
 images.set(sheet,{w,h,data});
}

// Aynı modelin yüzü, başlığı, gövdesi ve uzuvları tek dokuya yerleşir.
// Her parçanın kenarındaki 3 piksellik pay uzaktan renk sızmasını azaltır.
const tiles={
 coat:[0,0,472,220],skirt:[0,220,472,438],
 armL:[0,658,224,366],armR:[224,658,224,366],
 face:[472,0,296,199],hat:[768,0,256,199],
 legL:[472,199,168,322],legR:[640,199,168,322],
 bootL:[472,521,156,196],bootR:[628,521,156,196],
 veil:[472,717,320,240],sash:[792,720,228,96],
 collar:[808,199,216,148],apron:[808,347,208,358],
 leftHand:[796,818,104,131],rightHand:[904,818,104,131],
};
const floatsFromColor=c=>[c>>16,(c>>8)&255,c&255];
// Çizimde eldeki eşya giysinin önünü örttüğünde aynı kumaşı öbür
// taraftan örnekle. Eşyanın kendi geometrisi ilk paftadan doku alır.
const covered={
 mihal:[[-80,388,55,62],[-113,437,66,41]],akca:[[95,447,61,102]],
 konur:[[-75,426,45,133],[91,329,28,180]],nilufer:[[-77,498,40,64]],
 davud:[[48,270,47,67]],'suleyman-pasa':[[77,399,43,152]],
 'lala-sahin':[[66,440,49,157]],evrenos:[[-72,430,51,140]],
 timurtas:[[82,411,62,81]],'candarli-ali':[[43,315,35,59]],'bayezid-pasa':[[52,380,41,41]],
 'haci-ivaz':[[-55,442,63,80],[109,460,51,57]],turahan:[[-79,375,43,48]],
 'candarli-halil':[[-66,389,58,52]],zaganos:[[69,403,46,148]],
 'ali-kuscu':[[-30,449,61,72],[69,313,42,66]],'kemal-reis':[[-112,518,58,107],[89,403,48,125]],
 'piri-reis':[[79,317,45,100]],'hadim-sinan':[[89,413,54,147]],
 idris:[[-68,388,57,61]],barbaros:[[-35,345,57,74]],hurrem:[[-67,362,63,61]],
 'mimar-sinan':[[-67,401,51,71],[96,451,48,98]],ayse:[[-98,408,51,123],[62,363,40,42]],
 ali:[[-112,473,44,70]],selma:[[96,276,55,124]],sinan:[[83,380,57,73]],
 eleni:[[-74,383,29,126],[100,493,46,100]],yusuf:[[79,446,51,103]],marko:[[-113,484,53,51]],
 zehra:[[73,271,54,90]],ester:[[-64,464,52,50]],niko:[[-110,478,58,93]],
 meryem:[[-92,478,36,54],[72,288,64,96]],hasan:[[101,470,65,76]],
 archer:[[-87,428,45,120]],guard:[[99,386,57,108]],student:[[68,325,39,54]],
 farmer:[[-49,292,75,132]],sailor:[[-112,482,63,103]]
};
function bake(src,target,tile,params,U,V,person,key){
 const [x,y,w,h]=tile,stride=7,line=(U+1)*stride;
 const {w:W,h:H,data}=src;
 const zones=(key==='coat'||key==='skirt'||key==='legL'||key==='legR')?covered[person.id]:null;
 const back=/^(arm|leg|boot|sash|collar|veil|hat)/.test(key);
 const lower=/^(leg|boot)/.test(key);
 const faceOrArm=/^(face|leftHand|rightHand|arm|hat|veil|collar)/.test(key);

 const sx=W/2001,sy=H/786;
 const v=new Float32Array(stride);
 for(let j=0;j<h;j++){
  const fy=clamp((j-2.5)/(h-5))*V,iy=Math.min(V-1,fy|0),ky=fy-iy;
  for(let i=0,out=((y+j)*1024+x)*4;i<w;i++,out+=4){
   const fx=clamp((i-2.5)/(w-5))*U,ix=Math.min(U-1,fx|0),kx=fx-ix;
   let k=iy*line+ix*stride;
   for(let a=0;a<stride;a++,k++){
    v[a]=mix(mix(params[k],params[k+stride],kx),mix(params[k+line],params[k+line+stride],kx),ky)
   }
   let tx=v[0],ty=v[1];
   if(zones){
    for(const [dx,dy,rx,ry] of zones){
     const x0=tx-person.axis-dx,y0=ty-dy;
     if(x0*x0/(rx*rx)+y0*y0/(ry*ry)<1){
      const mirror=2*person.axis-tx;
      let clear=true;
      for(const zone of zones){
       const xx=(mirror-person.axis-zone[0])/zone[2],yy=(ty-zone[1])/zone[3];
       if(xx*xx+yy*yy<1.08){clear=false;break}
      }
      if(clear)tx=mirror;
      else if(person.id==='ali-kuscu'&&key==='skirt'){
       ty=565+(ty-449)*.63;
      }else if(key==='legL'||key==='legR'){
       tx=person.axis+(key==='legL'?-1:1)*(person.stance*.7+Math.sin(tx*.07)*11);
       ty=person.gather-70+Math.sin(ty*.032)*31;
      }else{
       tx=person.axis+person.fabricX+Math.sin(tx*.07)*11;
       ty=person.fabricY+Math.sin(ty*.032)*31;
      }
      break
     }
    }
   }
   const u=clamp(tx*sx,0,W-1.01),t=clamp(ty*sy,0,H-1.01);
   const u0=u|0,t0=t|0,r=u-u0,s=t-t0;
   const p=(u0+W*t0)*4,q=p+W*4;
   const green=mix(mix(data[p+1],data[p+5],r),mix(data[q+1],data[q+5],r),s);
   let use=v[2];
   // Kıyıdaki açık zemin, koyu kumaşın üstüne taşmamalı.
   if(lower)use*=1-smooth(134,189,green);
   else if(green>179&&v[3]+v[4]+v[5]<380){
    // Açık gömlek ve iç entari pafta zeminiyle aynı tona yaklaşabilir.
    // Bu yüzden yalnızca siluetin dış sınırlarında açık fonu ayıkla.
    const outer=faceOrArm||(key==='coat'&&ty<person.shoulderTop+33)||
     (key==='skirt'&&Math.abs(tx-person.axis)>person.flare*.72);
    if(outer&&!(person.id==='candarli-ali'&&ty>354&&key==='armL'))use*=1-smooth(181,220,green);
   }
   let grain=1+((i*21771^j*30917^(i*j*67))%41-20)*.002;
   if(back&&use<.95){
    // Sırt ve kol arkasında beliren dikişler kaynak dokunun açık-koyu
    // örüntüsünden gelir. Nesne veya yüz rengi arkaya kopyalanmaz.
    const avg=(data[p]+green*2+data[p+2])*.25;
    const edge=(data[p+1]-data[p+5])*.003;
    const scale=clamp((avg-(v[3]+v[4]*2+v[5])*.25)*.0014,-.075,.075);
    grain*=1+clamp(edge+scale,-.19,.19)*(1-use);
   }
   for(let c=0;c<3;c++){
    const color=mix(mix(data[p+c],data[p+4+c],r),mix(data[q+c],data[q+4+c],r),s);
    target[out+c]=clamp(mix(v[3+c]*grain,color*1.08,use)*v[6],0,255);
   }
   target[out+3]=255;
  }
 }
}
function part(){
 return {pos:[],normal:[],color:[],uv:[],idx:[]}
}
export function builder(T,p){
 const root=new T.Group();root.name=p.name;
 const groups={textile:part(),base:part(),metal:part()};
 const source=images.get(p.sheet),pixels=source?new Uint8Array(1024*1024*4):null;
 const color=new T.Color(),P=new T.Vector3(),N=new T.Vector3(),Q=new T.Quaternion(),E=new T.Euler(),M=new T.Matrix4();
 const unitUp=new T.Vector3(0,1,0),unit=p.unit;
 const geometry={};
 const cache=(key,create)=>geometry[key]||(geometry[key]=create());
 const loc=(x,y,z)=>new T.Vector3(x*unit,(p.floor-y)*unit,z*unit);
 function put(g,x,y,z,w,h,d,tint,angle,metal=false){
  const b=metal?groups.metal:groups.base,offset=b.pos.length/3;
  color.setHex(tint);
  if(angle?.isQuaternion)Q.copy(angle);
  else if(angle)Q.setFromEuler(E.set(...angle,'XYZ'));
  else Q.identity();
  M.compose(loc(x,y,z),Q,new T.Vector3(w*unit,h*unit,d*unit));
  for(let i=0;i<g.attributes.position.count;i++){
   P.fromBufferAttribute(g.attributes.position,i).applyMatrix4(M);
   N.fromBufferAttribute(g.attributes.normal,i);
   N.set(N.x/w,N.y/h,N.z/d).applyQuaternion(Q).normalize();
   b.pos.push(P.x,P.y,P.z);b.normal.push(N.x,N.y,N.z);
   const tone=.94+.06*N.y;
   b.color.push(color.r*tone,color.g*tone,color.b*tone)
  }
  for(const n of g.index.array)b.idx.push(offset+n)
 }
 function egg(x,y,z,w,h,d,tint,angle,n=9,metal=false){
  put(cache('s'+n,()=>new T.SphereGeometry(1,n,Math.max(4,Math.round(n*.66)))),x,y,z,w,h,d,tint,angle,metal)
 }
 function block(x,y,z,w,h,d,tint,angle,metal=false){
  put(cache('b',()=>new T.BoxGeometry(1,1,1)),x,y,z,w,h,d,tint,angle,metal)
 }
 function rod(a,b,r,tint,taper=1,n=7,metal=false){
  const d=new T.Vector3(b[0]-a[0],a[1]-b[1],b[2]-a[2]),h=d.length();
  if(h<.0001)return;
  const q=new T.Quaternion().setFromUnitVectors(unitUp,d.normalize());
  put(cache('c'+n+'-'+taper,()=>new T.CylinderGeometry(taper,1,1,n)),
   (a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,h,r,tint,q,metal)
 }
 function pipe(points,r,tint,n=6,metal=false){
  for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,tint,1,n,metal)
 }
 function ring(x,y,z,w,h,thickness,tint,angle,n=16,metal=false){
  const ratio=thickness/w;
  put(cache('t'+n+'-'+ratio,()=>new T.TorusGeometry(1,ratio,5,n)),x,y,z,w,h,w,tint,angle,metal)
 }
 // U çevreyi, V düşey hattı örnekler. Aynı konumda iki UV bulunabilen
 // arka dikişte ikisinin yüzey normalleri eşitlenir.
 function surface(key,tint,U,V,plot,closed=true){
  const textured=source&&(key==='gear'?tiles.apron:tiles[key]);
  const b=textured?groups.textile:groups.base,off=b.pos.length/3,step=U+1;
  const params=[],xyz=[],idx=[],uv=[],colors=[];
  for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
   const u=i/U,v=j/V,a=(u-.5)*tau;
   const [x,y,z,tx=0,ty=0,weight=0,c=tint,shade=1]=plot(a,v,j,u);
   xyz.push(x*unit,(p.floor-y)*unit,z*unit);
   const k=i+step*j;
   if(i<U&&j<V)idx.push(k,k+step,k+1,k+1,k+step,k+step+1);
   if(textured){
    const [X,Y,W,H]=textured;
    params.push(tx,ty,weight,...floatsFromColor(c),shade);
    uv.push((X+2.5+(W-5)*u)/1024,(Y+2.5+(H-5)*v)/1024)
   }else{
    color.setHex(c);colors.push(clamp(color.r*shade),clamp(color.g*shade),clamp(color.b*shade))
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(idx);
  g.computeVertexNormals();const normal=g.attributes.normal;
  if(closed)for(let j=0;j<=V;j++){
   const l=step*j,r=l+U;
   N.fromBufferAttribute(normal,l).add(P.fromBufferAttribute(normal,r)).normalize();
   for(const k of [l,r])normal.setXYZ(k,N.x,N.y,N.z);
  }
  if(textured){b.uv.push(...uv);bake(source,pixels,textured,params,U,V,p,key)}
  else b.color.push(...colors);
  b.pos.push(...xyz);b.normal.push(...normal.array);for(const i of idx)b.idx.push(off+i);
  g.dispose();
 }
 function finish(){
  for(const g of Object.values(geometry))g.dispose();
  for(const [key,b] of Object.entries(groups)){
   if(!b.idx.length)continue;
   const g=new T.BufferGeometry();
   const attr=(name,data,n=3)=>g.setAttribute(name,new T.Float32BufferAttribute(data,n));
   attr('position',b.pos);attr('normal',b.normal);g.setIndex(b.idx);
   const cloth=key==='textile',metal=key==='metal';
   let map=null;
   if(cloth){
    attr('uv',b.uv,2);
    map=new T.DataTexture(pixels,1024,1024,T.RGBAFormat);
    map.name=p.id+'-dokuma';map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
    map.anisotropy=4;map.generateMipmaps=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
    map.userData.mimeType='image/jpeg';
   }else attr('color',b.color);
   g.computeBoundingBox();g.computeBoundingSphere();
   const mat=new T.MeshStandardMaterial({map,vertexColors:!cloth,roughness:metal?.42:.87,
    metalness:metal?.47:0,side:cloth?T.DoubleSide:T.FrontSide});
   mat.name=cloth?'Paftadan dokunan yüz ve giysi':metal?'Dövme maden':'Deri, ahşap ve kumaş';
   const mesh=new T.Mesh(g,mat);mesh.name=p.id+'-'+key;mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh)
  }
  // Araç, heybe ve silahlar modele asimetrik hacim ekleyebilir. Orijini
  // son geometrinin taban merkeziyle çakıştır, dış düğüm dönüşümsüz kalsın.
  const bounds=new T.Box3().setFromObject(root,true);
  const center=bounds.getCenter(new T.Vector3());
  for(const m of root.children)m.geometry.translate(-center.x,-bounds.min.y,-center.z);
  root.userData={kimlik:p.id,pafta:p.sheet,sutun:p.column+1,dokulu:!!source};
  return root;
 }
 return {root,source,surface,egg,block,rod,ring,pipe,finish}
}
