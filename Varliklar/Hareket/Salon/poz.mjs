// WebGL 2 yoksa Atölye'nin doku ve derinlik sınamalı çizicisini kullan.
// Sahnenin asıl kaynağını değiştirmeden, yalnızca bu görünümün köşelerini
// gerçek zamanlı olarak kemik matrisleri ve dört ağırlıkla taşı.
import * as T from 'three';

export function posedGeometry(mesh) {
 const geometry = mesh.geometry.clone();
 const {position:p, normal:n, skinIndex:idx, skinWeight:weights} = geometry.attributes;
 const positions = new Float32Array(3*p.count), normals = new Float32Array(3*p.count);
 geometry.setAttribute('position', new T.BufferAttribute(positions,3));
 geometry.setAttribute('normal', new T.BufferAttribute(normals,3));
 // BufferAttribute erişimi tamsayı biçimindeki normalize değerleri de çözer.
 const base = new Float32Array(6*p.count);
 const indices = new Uint16Array(4*p.count), factors = new Float32Array(4*p.count);
 for (let i=0; i<p.count; ++i) {
  base.set([p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i)], i*6);
  for (let k=0; k<4; ++k) {
   indices[i*4+k] = idx.getComponent(i,k);
   factors[i*4+k] = weights.getComponent(i,k);
  }
 }
 const {bones, boneInverses} = mesh.skeleton;
 const matrices = bones.map(() => new T.Matrix4()), normalMatrices = bones.map(() => new T.Matrix3());
 const bind = new T.Matrix4();
 const proxy = new T.Mesh(geometry, mesh.material);
 // Bu kopyanın konumu dünya koordinatlarında. Kamera dönüşünde güncellenmez.
 proxy.matrixAutoUpdate = false;

 function update() {
  bind.multiplyMatrices(mesh.matrixWorld,mesh.bindMatrixInverse);
  for (let j=0; j<bones.length; ++j) {
   const transform = matrices[j].multiplyMatrices(bind,bones[j].matrixWorld)
    .multiply(boneInverses[j]).multiply(mesh.bindMatrix);
   normalMatrices[j].getNormalMatrix(transform);
  }
  for (let i=0; i<p.count; ++i) {
   const b=i*6, x=base[b], y=base[b+1], z=base[b+2];
   const nx=base[b+3], ny=base[b+4], nz=base[b+5];
   let px=0, py=0, pz=0, ux=0, uy=0, uz=0;
   for (let k=i*4; k<i*4+4; ++k) {
    const w = factors[k];
    if (w===0) continue;
    const j = indices[k], m = matrices[j].elements, t = normalMatrices[j].elements;
    px += w*(m[0]*x+m[4]*y+m[8]*z+m[12]);
    py += w*(m[1]*x+m[5]*y+m[9]*z+m[13]);
    pz += w*(m[2]*x+m[6]*y+m[10]*z+m[14]);
    ux += w*(t[0]*nx+t[3]*ny+t[6]*nz);
    uy += w*(t[1]*nx+t[4]*ny+t[7]*nz);
    uz += w*(t[2]*nx+t[5]*ny+t[8]*nz);
   }
   const s = i*3;
   positions[s]=px; positions[s+1]=py; positions[s+2]=pz;
   normals[s]=ux; normals[s+1]=uy; normals[s+2]=uz;
  }
  geometry.boundingSphere = null;
 }
 return {proxy, update, release:() => geometry.dispose()};
}
