import * as T from 'three';
import {SoftwareRenderer} from '../../Atolye/yazilim.mjs';
import {posedGeometry} from './poz.mjs';

function rigidGeometry(mesh) {
 const proxy = new T.Mesh(mesh.geometry,mesh.material);
 proxy.matrixAutoUpdate = false;
 return {proxy, update:() => proxy.matrix.copy(mesh.matrixWorld)};
}

export class MotionRenderer extends SoftwareRenderer {
 constructor(canvas) {
  // Derinlik yazılmayan piksellerden sahnenin saydam zemini görünecek.
  canvas.getContext('2d',{alpha:true});
  super(canvas,{textureLimit:2048});
  this.objects = [];
 }
 attach(root,scene) {
  root.traverseVisible(mesh => {
   if (!mesh.isMesh) return;
   const obj = mesh.isSkinnedMesh ? posedGeometry(mesh) : rigidGeometry(mesh);
   this.objects.push(obj);
   scene.add(obj.proxy);
  });
 }
 detach() {
  for (const obj of this.objects) {
   obj.proxy.removeFromParent();
   obj.release?.();
  }
  this.objects.length = 0;
  this.renderLists.dispose();
 }
 render(scene,camera,changed) {
  if (changed) for (const obj of this.objects) obj.update();
  super.render(scene,camera);
  const {rgb,z} = this;
  for (let i=0; i<z.length; ++i) if (z[i]===Infinity) rgb[i] = 0;
  this.ctx.putImageData(this.frame,0,0);
 }
}
