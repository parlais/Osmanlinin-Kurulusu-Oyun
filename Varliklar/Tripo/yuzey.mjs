// Doku dikişinde aynı UV üst üste gelebilir. Sıfır teğet glTF'de
// geçersizdir. O noktada normale dik birim vektör seç. Hem Studio
// kaynağını açarken hem de geometriye biçim verdikten sonra uygula.
export function surfaceTangents(g){
 g.computeTangents();
 const {tangent,normal}=g.attributes;
 for(let j=0;j<tangent.count;j++){
  const x=tangent.getX(j),y=tangent.getY(j),z=tangent.getZ(j);
  if(x*x+y*y+z*z>=.01)continue;
  const a=normal.getX(j),b=normal.getY(j),c=normal.getZ(j);
  const [u,v,w]=Math.abs(a)>.9?[c,0,-a]:[0,-c,b];
  const k=1/(Math.sqrt(u*u+v*v+w*w)||1);
  tangent.setXYZW(j,u*k,v*k,w*k,1)
 }
}
