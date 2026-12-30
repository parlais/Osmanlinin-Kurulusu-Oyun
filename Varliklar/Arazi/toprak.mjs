import {abs,axis,clamp,cos,floor,max,min,mix,sin,step,vertexColor} from './alan.mjs';

// Sırasıyla sık çayır, kuru çayır, toprak, kaldırım, taş ve çayır örtüsü.
// Işık rengini araziye gömmeyerek aynı sahnede gün vaktinin değişmesine izin ver.
const tones={
 forest:         [0x627b41,0xb2b055,0xd4a976,0xc3ae8f,0xb9b4a6,.8],
 steppe:         [0x98934e,0xd5b86b,0xd5a86d,0xcab28b,0xaca18e,.51],
 coast:          [0x72884d,0xc1b377,0xdbae7d,0xcbb696,0xb8ad99,.56],
 mediterranean:  [0x838b4e,0xd5b261,0xd69962,0xdfc59d,0xcdac86,.53],
 marsh:          [0x456a45,0xa5a467,0xb69265,0xbfae91,0x918f82,.78],
 winter:         [0xbbcdd8,0xfaf6ec,0xb0967d,0xb4b2a8,0x939b9c,.94],
 desert:         [0xd89b58,0xefc98a,0xd69f64,0xe8c999,0xc68c5e,.38]
};
const rgb=hex=>[hex>>16,(hex>>8)&255,hex&255];
// Yakında her şehrin yol ve toprak dokusu, uzakta metre ölçeğinde
// yinelenen daha ince yüzey ayrıntısı kullanılır. İki ağın dikişi ortaktır.
const LIMIT_X=34,LIMIT_Z=28,WIDTH=88,DEPTH=76;

function palette(area){
 const {noise,sand,snow,marsh,space,depth,road,crag,urban}=area;
 const base=tones[area.biome]||tones.forest;
 const [green,dry,dirt,pavers,rock]=base.slice(0,5).map(rgb);
 const growth=base[5];
 const wet=marsh?[126,123,78]:[194,176,136];
 return (x,z,out,i)=>{
  const d=depth(x,z),r=road(x,z),p=space(x,z);
  const outward=max(abs(x)-32,abs(z)-26);
  // Yakın dokunun son metresinde uzak ağın örnekleyemeyeceği ince renk
  // lekelerini yumuşat. Uzak yüzeyde yalnız ufak malzeme pürüzleri kalır.
  const detail=1-step(1.2,9.5,outward)*(sand?.84:1);
  const broad=mix(noise(x*.036,z*.036),noise(x*.115,z*.115),detail);
  const l=mix(.5,noise(x*.41,z*.41),detail),grit=mix(.5,noise(x*1.55,z*1.55),detail);
  const patch=.6*broad+.26*l+.14*grit;
  const mottling=(grit-.5)*.44+(l-.5)*.42+(broad-.5)*.52;
  const urbanEdge=step(-4,11,outward);
  const influence=1-step(5,29,outward);
  const nearWater=step(-2.5,.05,d+(l-.5)*.75);
  const lane=r+mottling*.9,roadway=(1-step(-.33,.5,lane))*influence;
  const stonework=urban?(1-step(-.43,.08,r+mottling*.56))*(1-urbanEdge)*.98:0;
  const plazas=p.paving*clamp(.87+mottling);
  const curbs=urban?step(-.36,-.20,r)*step(.1,-.15,r)*.16:0;
  const setting=max(plazas,stonework);
  const crops=step(.40,.86,growth-.5+patch+.28+(l-.5)*.4);
  const slope=step(-6,45,outward);
  const cliff=step(.13,.84,.56-slope*.25-patch+.44*slope+(crag?.21:0))*slope;
  const tidal=step(-1.3,-.09,d+mottling*.27);
  const wetness=step(-.5,.1,d+(grit-.5)*.14);
  const meadow=clamp(mix(.27,1,crops)+growth-.65+clamp(slope)*.27);
  let field=meadow*(1-mix(.83,1,p.dust)*p.dust)*(1-roadway*.946)*(1-nearWater*(marsh?.6:1));
  // İzler yolun iki kenarını takip eder. Ortada ot ve çakıl kalır.
  const ruts=step(.225,.018,abs(r+.61+(l-.5)*.16))*influence*(1-setting);
  const verge=step(-.45,-1.5,r)*influence*(1-setting);
  field=clamp(field+.21*verge*(.8+l*.4)-ruts*.35);
  const paver=setting*(1-tidal);
  const stone=clamp(cliff+.24*tidal+.6*wetness*(.7+patch))*(1-paver);
  const grass=field*(1-paver-stone);
  const soil=1-paver-stone-grass;
  const tone=step(.05,.95,patch+.08*sin((x-z)*.19)-p.shade*.22);
  const blend=step(0,1,tone);
  const damp=mix(.99,.71,wetness);
  const grain=1+(.14*(grit-.5)+.13*(l-.5)+.11*(broad-.5))*(sand?.66:1);
  const dunes=sand?(sin(z*4.2+x*1.15+1.9*sin(x*.64+z*.13))+.52*sin(z*7.14-x*.8))*.043*detail:0;
  const tilled=p.furrow*(1-roadway)*(1-nearWater);
  const shade=grain*(1-.208*ruts-.018*verge+curbs+dunes-.37*tilled)*damp*(.2+.8*p.ao);
  for(let k=0;k<3;k++){
   const tuft=mix(green[k],dry[k],blend);
   const coast=mix(dirt[k],wet[k],nearWater);
   const tint=grass*tuft+soil*coast+paver*pavers[k]+stone*rock[k];
   out[i+k]=min(245,tint*shade);
  }
  // Tekrar eden fotoğrafı albedonun tamamına çarpmak yerine sadece
  // malzemelerin ince dokusunu karıştır. Atlasın rengi iklime baskın çıkmaz.
  out[i+3]=grass*shade*(snow?.32:sand?.42:1);
  out[i+4]=soil*shade*(sand?.64:1);
  out[i+5]=paver*shade*1.3;
  out[i+6]=stone*shade;
 };
}

const profiles=new WeakMap();
function tileDetail(image,px){
 if(!image||(!image.width&&!image.naturalWidth))return null;
 if(profiles.has(image)&&profiles.get(image)[px])return profiles.get(image)[px];
 const size=[6,5,4.8,5].map(m=>Math.round(m*px));
 const width=(image.naturalWidth||image.width)/2,height=(image.naturalHeight||image.height)/2;
 const tiles=[];
 for(let i=0;i<4;i++){
  const x=(i&1)*width+8,y=(i>>1)*height+8,n=size[i];
  let bytes,stride,scaleX,scaleY,startX,startY;
  if(image.data){
   bytes=image.data;stride=image.width;scaleX=(width-16)/n;scaleY=(height-16)/n;startX=x;startY=y;
  }else if(typeof document!=='undefined'||typeof OffscreenCanvas!=='undefined'){
   const canvas=typeof document!=='undefined'?document.createElement('canvas'):new OffscreenCanvas(n,n);
   canvas.width=canvas.height=n;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});
   ctx.imageSmoothingQuality='high';
   ctx.drawImage(image,x,y,width-16,height-16,0,0,n,n);
   bytes=ctx.getImageData(0,0,n,n).data;
   stride=n;scaleX=scaleY=1;startX=startY=0;
  }else return null;
  const lum=new Int16Array(n*n);
  let sum=0;
  for(let j=0;j<n;j++)for(let k=0;k<n;k++){
   const read=4*(floor(startX+scaleX*k)+stride*floor(startY+scaleY*j));
   const value=(bytes[read]*3+bytes[read+1]*4+bytes[read+2])>>3;
   lum[j*n+k]=value;sum+=value;
  }
  const mean=sum/(n*n),values=new Int16Array(n*n*4),offset=2*n;
  for(let j=0;j<2*n;j++)for(let k=0;k<2*n;k++){
   const ix=k<n?k:2*n-1-k,iy=j<n?j:2*n-1-j;
   values[j*offset+k]=lum[iy*n+ix]-mean;
  }
  tiles.push({values,offset});
 }
 const previous=profiles.get(image)||{};
 previous[px]=tiles;profiles.set(image,previous);
 return tiles;
}

// Ayrı bir glTF shader'ı gerektirmeyen, kullanılan şehir için bellekte
// üretilen tek doku. Kavşaklar, kıyılar, gölgeler ve bitki örtüsü ortaktır.
function groundTexture(T,area,atlas,px,occlusion){
 const fields=palette(area),tiles=tileDetail(atlas,px);
 const rate=4;
 if(!tiles)px=rate;
 const width=WIDTH*px,height=DEPTH*px;
 const stride=(WIDTH*rate+1)*7,coeff=new Float32Array(stride*(DEPTH*rate+1));
 for(let j=0;j<=DEPTH*rate;j++){
  const z=j/rate-DEPTH/2;
  for(let i=0;i<=WIDTH*rate;i++){
   const pos=j*stride+i*7;
   fields(i/rate-WIDTH/2,z,coeff,pos);
   const attenuation=occlusion[j*(WIDTH*rate+1)+i];
   if(attenuation<1)for(let k=0;k<7;k++)coeff[pos+k]*=attenuation;
  }
 }
 const out=new Uint8ClampedArray(width*height*4);
 const row=new Float32Array(stride),empty={values:new Int16Array(1),offset:1};
 const [g,s,p,r]=tiles||[empty,empty,empty,empty];
 const g0=g.offset,s0=s.offset,p0=p.offset,r0=r.offset;
 const gx=new Uint16Array(width),sx=new Uint16Array(width),pxs=new Uint16Array(width),rx=new Uint16Array(width);
 const x0=new Uint32Array(width),u=new Float32Array(width);
 for(let x=0;x<width;x++){
  const t=(x+.5)*rate/px;x0[x]=floor(t)*7;u[x]=t-floor(t);
  gx[x]=x%g0;sx[x]=x%s0;pxs[x]=x%p0;rx[x]=x%r0;
 }
 for(let y=0,y0=0;y<height;y++){
  const t=(y+.5)*rate/px,iy=floor(t),v=t-iy,base=iy*stride;
  for(let a=0;a<stride;a++)row[a]=mix(coeff[a+base],coeff[a+base+stride],v);
  const gi=(y%g0)*g0,si=(y%s0)*s0,pi=(y%p0)*p0,ri=(y%r0)*r0;
  for(let x=0;x<width;x++,y0+=4){
   const i=x0[x],frac=u[x];
   const detail=mix(row[i+3],row[i+10],frac)*g.values[gi+gx[x]]
      +mix(row[i+4],row[i+11],frac)*s.values[si+sx[x]]
      +mix(row[i+5],row[i+12],frac)*p.values[pi+pxs[x]]
      +mix(row[i+6],row[i+13],frac)*r.values[ri+rx[x]];
   out[y0]=mix(row[i],row[i+7],frac)+detail;
   out[y0+1]=mix(row[i+1],row[i+8],frac)+detail;
   out[y0+2]=mix(row[i+2],row[i+9],frac)+detail*.88;
   out[y0+3]=255;
  }
 }
 const texture=new T.DataTexture(new Uint8Array(out.buffer),width,height,T.RGBAFormat);
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 texture.generateMipmaps=true;texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;
 texture.userData.mimeType='image/jpeg';texture.name='Yerleşim zemini';texture.needsUpdate=true;
 return texture;
}

function distantTile(T,area,atlas){
 const tile=tileDetail(atlas,20)?.[area.sand||area.snow?1:0];
 if(!tile)return null;
 const n=tile.offset,pixel=new Uint8ClampedArray(n*n*4);
 for(let i=0;i<n*n;i++){
  const c=191+tile.values[i]*(area.snow||area.sand?.44:1.02);
  pixel[i*4]=pixel[i*4+1]=pixel[i*4+2]=c;pixel[i*4+3]=255;
 }
 const t=new T.DataTexture(new Uint8Array(pixel.buffer),n,n,T.RGBAFormat);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;
 t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;
 t.magFilter=T.LinearFilter;t.userData.mimeType='image/jpeg';t.name='Yamaç dokusu';t.needsUpdate=true;
 return t;
}

// Bitkilerin kökünü gerçek üçgene oturt. Analitik yükseklik, seyrek
// örneklenen dağlarda iki komşu tepenin arasına denk düşmeyebilir.
function floorSampler(xs,zs,pos){
 function find(list,p){
  let lo=0,hi=list.length-1;
  while(hi-lo>1){
   const m=(lo+hi)>>1;
   if(list[m]<=p)lo=m;else hi=m;
  }
  return lo;
 }
 return (x,z)=>{
  const i=find(xs,x),j=find(zs,z),k=(j*xs.length+i)*3+1;
  const u=clamp((x-xs[i])/(xs[i+1]-xs[i])),v=clamp((z-zs[j])/(zs[j+1]-zs[j]));
  const tl=pos[k],tr=pos[k+3],bl=pos[k+3*xs.length],br=pos[k+3*xs.length+3];
  if((i+j)%2)return v>u?tl+(bl-tl)*v+(br-bl)*u:tl+(tr-tl)*u+(br-tr)*v;
  return u+v<1?tl+(tr-tl)*u+(bl-tl)*v:br+(bl-br)*(1-u)+(tr-br)*(1-v);
 };
}

export function ground(T,area,atlas,options){
 // Temas gölgelerini son dokuda tek tek boyamak yerine yüzey
 // katsayılarına ekle. Çok ince ayrıntıların tonu yaklaşınca da korunur.
 const px=4,w=WIDTH*px+1,h=DEPTH*px+1;
 const occlusion=new Float32Array(w*h).fill(1);
 area.dark=(x,z,r,strength)=>{
  const cx=(x+WIDTH/2)*px,cz=(z+DEPTH/2)*px,radius=max(.89,r*px);
  const left=max(0,floor(cx-radius)),right=min(w,floor(cx+radius+1));
  const top=max(0,floor(cz-radius)),bottom=min(h,floor(cz+radius+1));
  const gain=strength*min(1,r*px);
  for(let j=top;j<bottom;j++)for(let i=left;i<right;i++){
   const a=(j-cz)/radius,b=(i-cx)/radius,d=a*a+b*b;
   if(d<1)occlusion[j*w+i]*=1-gain*(1-d)**2;
  }
 };
 const xs=axis(LIMIT_X,options.compact),zs=axis(LIMIT_Z,options.compact),stride=xs.length;
 const pos=[],uv=[],idx=[],colors=[],outer=[],duplicate=new Map();
 const remote=distantTile(T,area,atlas),tint=new T.Color(),colorAt=palette(area),sample=new Float32Array(7);
 const gain=remote?1.88:1;
 for(const [j,z] of zs.entries())for(const [i,x] of xs.entries()){
  const y=area.height(x,z);
  pos.push(x,y,z);
  uv.push(.5+x/WIDTH,.5+z/DEPTH);
  const n=area.noise(.06*x,.06*z);
  const haze=step(34,100,sqrtXZ(x,z)),cold=area.snow?.04:.21;
  const band=step(1,22,y)*(.72+n*.28);
  const shade=1-.28*band+.17*(n-.5)*haze;
  colors.push(shade*(1-cold*haze),shade*(1-.07*haze),shade*(1+cold*haze));
  if(i>0&&j>0){
   const b=j*stride+i,a=b-1,c=b-stride,d=c-1;
   const near=max(abs(x),abs(xs[i-1]))<WIDTH/2&&max(abs(z),abs(zs[j-1]))<DEPTH/2;
   const target=near?idx:outer;
   if((i+j)%2)target.push(d,a,b, d,b,c);
   else target.push(d,a,c, a,b,c);
  }
 }
 // Aynı konum ve ışık normalleriyle yüzey dikişini koru. Uzak doku için
 // bağımsız UV ve köşe rengi kullanarak kenarlardaki uzamayı engelle.
 const used=new Uint8Array(pos.length/3);
 for(const i of idx)used[i]=1;
 for(const id of outer){
  if(duplicate.has(id))continue;
  const newIndex=used[id]?pos.length/3:id;
  duplicate.set(id,newIndex);
  const x=pos[3*id],y=pos[3*id+1],z=pos[3*id+2];
  if(newIndex!==id)pos.push(x,y,z);
  uv[2*newIndex]=x/15;uv[2*newIndex+1]=z/15;
  colorAt(x,z,sample,0);
  tint.setRGB(sample[0]/255,sample[1]/255,sample[2]/255,T.SRGBColorSpace);
  colors[newIndex*3]=tint.r*gain*colors[3*id];colors[newIndex*3+1]=tint.g*gain*colors[3*id+1];colors[newIndex*3+2]=tint.b*gain*colors[3*id+2];
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 area.floor=floorSampler(xs,zs,geo.attributes.position.array);
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('color',vertexColor(T,colors));
 geo.setIndex(idx.concat(outer));geo.computeVertexNormals();
 const normal=geo.attributes.normal;
 for(const [id,to] of duplicate)if(to!==id)normal.copyAt(to,normal,id);
 geo.setIndex(idx.concat(outer.map(i=>duplicate.get(i))));
 geo.addGroup(0,idx.length,0);geo.addGroup(idx.length,outer.length,1);
 const mesh=new T.Mesh(geo,[null,remote].map(map=>new T.MeshStandardMaterial({map,vertexColors:true,roughness:1})));
 area.finish=()=>{mesh.material[0].map=groundTexture(T,area,atlas,options.compact?10:20,occlusion)};
 mesh.name='Arazi, yollar ve kıyı';mesh.receiveShadow=true;
 return mesh;
}
function sqrtXZ(x,z){return Math.sqrt(x*x+z*z)}
