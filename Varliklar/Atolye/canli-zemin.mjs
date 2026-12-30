// Yazılımsal WebGL'de bütün mahalleyi her pozda yeniden çizmek pahalı.
// Kameranın durduğu süre boyunca ilk geçişin renk ve derinliğini sakla.
// 3B derinlik sınaması sayesinde bedenin yalnız görünür yüzleri eklenir.
import * as T from 'three';

export class CityBackdrop{
 constructor(){
  const material=new T.ShaderMaterial({
   uniforms:{colorMap:{value:null},depthMap:{value:null}},
   depthFunc:T.AlwaysDepth,
   vertexShader:`
    varying vec2 coord;
    void main(){
     coord=uv;
     gl_Position=vec4(position.xy,0.,1.);
    }`,
   fragmentShader:`
    uniform sampler2D colorMap;
    uniform sampler2D depthMap;
    varying vec2 coord;
    void main(){
     gl_FragDepth=texture2D(depthMap,coord).x;
     gl_FragColor=texture2D(colorMap,coord);
     #include <colorspace_fragment>
    }`
  });
  this.quad=new T.Mesh(new T.PlaneGeometry(2,2),material);
  this.quad.frustumCulled=false;this.quad.renderOrder=-1000
 }
 capture(stage,items){
  const {renderer,scene,camera}=stage;
  const {width:w,height:h}=renderer.domElement;
  if(!this.target){
   this.target=new T.WebGLRenderTarget(w,h,{
    minFilter:T.NearestFilter,magFilter:T.NearestFilter,colorSpace:T.SRGBColorSpace,
    samples:Math.min(2,renderer.capabilities.maxSamples),depthTexture:new T.DepthTexture(w,h)
   });
   this.quad.material.uniforms.colorMap.value=this.target.texture;
   this.quad.material.uniforms.depthMap.value=this.target.depthTexture
  }else this.target.setSize(w,h);
  const mats=new Map();
  for(const mesh of items)for(const m of [].concat(mesh.material))if(!mats.has(m)){
   // Aydınlatmada gölgesini koru. Renk ve derinliğini canlı geçişe bırak.
   mats.set(m,[m.colorWrite,m.depthWrite]);m.colorWrite=m.depthWrite=false
  }
  try{
   renderer.setRenderTarget(this.target);
   renderer.shadowMap.needsUpdate=true;
   renderer.render(scene,camera)
  }finally{
   renderer.setRenderTarget(null);
   for(const [m,[color,depth]] of mats){m.colorWrite=color;m.depthWrite=depth}
  }
  this.refresh=performance.now()+2400
 }
 draw(stage,items,rest,render){
  if(!this.target||stage.renderer.shadowMap.needsUpdate||performance.now()>=this.refresh)this.capture(stage,items);
  const hidden=[stage.root,stage.marker,...rest].filter(o=>o?.visible);
  for(const o of hidden)o.visible=false;
  stage.scene.add(this.quad);
  try{render()}finally{
   this.quad.removeFromParent();
   for(const o of hidden)o.visible=true
  }
 }
 dispose(){
  this.target?.dispose();this.quad.geometry.dispose();this.quad.material.dispose()
 }
}
