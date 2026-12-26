// Static costume studies. Coordinates are authored in the front and side
// plates, with +y down, then converted to metres once per sampled vertex.
const tween=(a,b,u)=>a+(b-a)*u;
const gauss=(d,w)=>Math.exp(-d*d/(w*w));
function loftRow(rows,y){
 const n=rows.length-1;
 if(y<=rows[0][0])return rows[0].slice(1);
 if(y>=rows[n][0])return rows[n].slice(1);
 let i=1;while(y>rows[i][0])i++;
 let a=rows[i-1],b=rows[i],l=rows[Math.max(0,i-2)],r=rows[Math.min(n,i+1)];
 const d=b[0]-a[0],v=(y-a[0])/d,t=v*v*(3-2*v);
 const answer=[];
 for(let j=1;j<a.length;j++){
  const ma=(b[j]-l[j])/(b[0]-l[0])*d,mb=(r[j]-a[j])/(r[0]-a[0])*d;
  answer.push(tween(a[j],b[j],t)+v*(1-v)*((1-v)*ma-v*mb))
 }
 return answer
}
function plate(id){
 const im=document.getElementById(id);
 if(!im||!im.naturalWidth)throw Error('Çizim henüz hazır değil · '+id);
 const c=document.createElement('canvas'),w=c.width=im.naturalWidth,h=c.height=im.naturalHeight;
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);
 let bytes=ctx.getImageData(0,0,w,h).data;
 // Bilinear samples are taken in native coordinates, before sewing views.
 function sample(x,y,rgb){
  x=lim(x,0,w-1.01);y=lim(y,0,h-1.01);
  let i=0|x,j=0|y,n=4*(i+w*j),p=n+w*4;
  let v=x-i,t=y-j;
  for(let k=0;k<3;k++,n++,p++){
   const a=bytes[n],b=bytes[p];
   rgb[k]=a+(bytes[n+4]-a)*v+(b-a+((bytes[p+4]-b)-(bytes[n+4]-a))*v)*t
  }
 }
 const light=(x,y)=>bytes[4*((0|lim(x,0,w-1))+w*(0|lim(y,0,h-1)))+1]/255;
 return {sample,light,w,h}
}
// A landmark grid supplies two projections for every point on a closed
// surface. Bake the projections in continuous coordinates around the object.
// UV remains independent of camera, lighting and eventual GLB consumer.
function projectAtlas(pic,params,n,m,w,h,detail){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d'),im=ctx.createImageData(w,h),rgba=im.data;
 const stride=detail?9:6;
 const a=[0,0,0],b=[0,0,0],d=[0,0,0],q=new Float32Array(stride),step=stride*(n+1);
 for(let j=0,out=0;j<h;j++){
  const v=(j+.5)*m/h,y=v|0,fy=v-y;
  for(let i=0;i<w;i++,out+=4){
   const u=(i+.5)*n/w,x=u|0,fx=u-x;
   let ii=stride*x+y*step;
   for(let t=0;t<stride;t++,ii++){
    const l=params[ii],r=params[ii+step],top=l+(params[ii+stride]-l)*fx;
    q[t]=top+(r+(params[ii+step+stride]-r)*fx-top)*fy
   }
   const k=q[4],f=q[5];
   if(k<1)pic.sample(q[0],q[1],a);
   if(k>0)pic.sample(q[2],q[3],b);
   const patch=detail?q[8]:0;
   if(patch>0)detail.sample(q[6],q[7],d);
   for(let ch=0;ch<3;ch++)rgba[out+ch]=f*tween((1-k)*a[ch]+k*b[ch],d[ch],patch);
   rgba[out+3]=255
  }
 }
 ctx.putImageData(im,0,0);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return map
}
function skinMaker(parent,pic,where){
 // plot returns [x,y,z, first U,V, second U,V, contribution, brightness].
 return function surface(name,nu,nv,plot,w,h,cfg={}){
  const g=new T.BufferGeometry(),xyz=[],uv=[],idx=[],params=[];
  const step=nu+1;
  for(let j=0;j<=nv;j++){
   for(let i=0;i<=nu;i++){
    const u=i/nu,v=j/nv;
    const [x,y,z,a=0,b=0,c=a,d=b,k=0,f=1,tx=0,ty=0,blend=0]=plot((u-.5)*tau,v,u);
    const [px,py,pz]=where(x,y,z);
    xyz.push(px,py,pz);uv.push(u,1-v);params.push(a,b,c,d,k,f);
    if(cfg.detail)params.push(tx,ty,blend);
    const t=j*step+i;
    if(i<nu&&j<nv){
     if(cfg.invert)idx.push(t,t+1,t+step,t+1,t+step+1,t+step);
     else idx.push(t,t+step,t+1,t+1,t+step,t+step+1)
    }
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();
  const normal=g.attributes.normal;
  if(!cfg.open)for(let j=0;j<=nv;j++){
   const l=step*j,r=l+nu;
   let no=V().fromBufferAttribute(normal,l).add(V().fromBufferAttribute(normal,r)).normalize();
   for(let k of [l,r])normal.setXYZ(k,no.x,no.y,no.z)
  }
  const map=w?projectAtlas(pic,params,nu,nv,w,h,cfg.detail):null;
  const mat=new T.MeshStandardMaterial({map,color:cfg.color??0xffffff,metalness:cfg.metal??0,roughness:cfg.rough??.92,side:T.DoubleSide});
  mat.name=name;mat.userData.study=true;
  const o=new T.Mesh(g,mat);o.name=name;o.castShadow=true;o.receiveShadow=true;parent.add(o);
  return o
 }
}
