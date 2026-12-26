// Four natural surfaces projected on tree crowns, pine boughs, wheat and paths.
const natural=document.getElementById('countryside');
for(let [k,x,y] of [['leaf',0,0],['pine',1,0],['wheat',0,1],['meadow',1,1]]){
 const t=tex(k,512,512,(c,w,h)=>{
  if(!natural.naturalWidth){fill(c,'#e5dfc9',w,h);return}
  const side=natural.naturalWidth/2;
  c.drawImage(natural,side*x+4,side*y+4,side-8,side-8,0,0,w,h)
 });
 mat(k,t,{side:T.DoubleSide});
}
mats.leaf.color.setRGB(1.49,1.51,1.67);
mats.pine.color.setRGB(.85,1.27,1.21);
mats.wheat.color.setRGB(1.23,1.26,1.14);
function leafCloud(n){
 return geom('leaves'+n,()=>{
  const g=new T.IcosahedronGeometry(1,n),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const pt=V().fromBufferAttribute(p,i),a=.172*Math.sin(pt.x*6+pt.y)*Math.sin(pt.z*7+pt.x*5);
   pt.multiplyScalar(1+a);p.setXYZ(i,pt.x,pt.y,pt.z)
  }
  g.computeVertexNormals();return g
 })
}
function coneBranches(b,x,y,z,s,base,rotation,tint){
 for(let j=0;j<6;j++){
  let t=j/5,w=base*(2.61-1.99*t),h=(1.56+1.215*j)*s,k=1.8*s;
  for(let i=0;i<8;i++){
   let a=i*tau/8+rotation+j*2.06;
   let d=(.97+.141*Math.cos(a*13+j*3))*w;
   const P=(angle,r,y0)=>V(x+Math.sin(a+angle)*r,y+h+y0,z+Math.cos(a+angle)*r);
   let c0=col(tint,(.68+.43*t)*(.96+.096*Math.sin(a*4)));
   for(let u of [-1,1]){
    const mid=P(0,d*1.105,-.14*s),edge=P(u*.406,d*.716,.21*s);
    const base1=P(0,.06*w,k*.94),base2=P(u*.414,.132*w,k*.79);
    if(u>0)b.face(mid,edge,base2,base1,c0,'pine',.54,.85,.33);
    else b.face(edge,mid,base1,base2,c0,'pine',.54,.85,.32)
   }
  }
 }
}
