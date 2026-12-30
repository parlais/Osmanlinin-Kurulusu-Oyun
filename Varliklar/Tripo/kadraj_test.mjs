// Node 24 • node Varliklar/Tripo/kadraj_test.mjs [kimlik ...]
import {registerHooks} from 'node:module';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=path.resolve(import.meta.dirname,'../..');
const parentURL=pathToFileURL(path.join(root,'Kaynak/oyun3d/package.json')).href;
const base=path.join(root,'Varliklar');
const mod=p=>import(pathToFileURL(path.join(base,p)).href);
const json=p=>JSON.parse(fs.readFileSync(path.join(base,p),'utf8'));
registerHooks({resolve(id,c,next){
 const res=next(id,id==='three'||id.startsWith('three/')?{...c,parentURL}:c);
 if(res.url.endsWith('.json'))return {...res,importAttributes:{type:'json'}};
 return res;
}});
const T=await import('three');
const {Stage}=await mod('Atolye/sahne.mjs');
const {Depot,stats}=await mod('Atolye/depo.mjs');
const {populate,disposeWorld}=await mod('Atolye/dunya.mjs');
const {OrbitControls}=await import('three/addons/controls/OrbitControls.js');
const {MeshoptDecoder}=await import('three/addons/libs/meshopt_decoder.module.js');
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
const {adapt}=await mod('Plan/anitsahneleri.mjs');
const {monuments}=await mod('Mekan/tarih.mjs');
const {variants,hasStudioVariant}=await mod('Tripo/urunler.mjs');
const {useHorse}=await mod('Esya/modeller.mjs');

const {missions,assets}=json('Plan/plan.json'), layout=json('Plan/yerlesim.json');
const dimensions=Object.fromEntries([...assets,...monuments].filter(a=>a.dimensions).map(a=>[a.id,a.dimensions]));
const scenes=Object.fromEntries(missions.map(m=>[m.scene,adapt(m.scene,layout.scenes[m.scene],dimensions)]));
const depot=new Depot();
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).register(()=>({name:'skipPixels',loadTexture:()=>Promise.resolve(new T.Texture())}));
depot.loadStudio=async id=>{
 if(depot.studio[id])return;
 const raw=fs.readFileSync(path.join(base,'Tripo/Model/'+id+'.glb'));
 const {scene}=await loader.parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
 depot.studio[id]=scene;
 if(id==='horse')useHorse(scene)
};
const studio=id=>id==='ali'||id==='horse'||hasStudioVariant(id);
async function world(key,compact){
 const scene=scenes[key],items=scene.placements;
 for(const id of new Set(items.map(p=>p.asset).filter(studio)))await depot.loadStudio(id);
 const w=await populate({depot,items,dimensions,scene,key,time:scene.lighting.time,compact});
 w.group.updateMatrixWorld(true);
 return w;
}

const argv=process.argv.slice(2),flag=name=>argv.includes('--'+name),value=(k,def)=>argv.find(a=>a.startsWith('--'+k+'='))?.slice(k.length+3)??def;
const defaults='390x844,667x375,1240x790';
if(flag('help')){console.log('node Varliklar/Tripo/kadraj_test.mjs [kimlik ...] [--all] [--scene=sogut] [--sizes='+defaults+'] [--limit=5] [--ui] [--plus] [--verbose] [--json]');process.exit(0)}
const models=argv.filter(k=>!k.startsWith('--')),ids=models.length?models:['horse','ali',...Object.keys(variants)];
const sizes=value('sizes',defaults).split(',').map(v=>v.split('x').map(Number));
const limit=Number(value('limit','5')),sceneKey=value('scene',null);
const N=96;
assert(limit>=0&&limit<=100,'--limit=0..100');
if(sceneKey)assert(scenes[sceneKey],sceneKey);
for(const [w,h] of sizes)assert(w>=220&&h>=220,'--sizes=390x844,667x375');
for(const id of ids)assert(studio(id),'Ölçeği henüz kayıtlı olmayan model: '+id);
const requests=new Map(),flat=[];
for(const id of ids){
 const match=Object.keys(scenes).filter(key=>(!sceneKey||sceneKey===key)&&scenes[key].placements.some(p=>p.asset===id));
 if(!match.length){if(!sceneKey||models.length)console.error('Sahne eşleşmesi yok: '+id);continue}
 for(const key of flag('all')?match:match.slice(0,1)){
  if(!requests.has(key))requests.set(key,new Set());
  requests.get(key).add(id);flat.push([id,key])
 }
}
// Stage.fit, setupView, focus ve OrbitControls gerçek kamera durumunu üretir.
// Boş çizim kuyruğu ağ, GPU veya doku çözümlemesi gerektirmez.
function view(width,height,subject,key,layout,world=null){
 const camera=new T.OrthographicCamera(-48,48,36,-36,.05,730);
 const controls=new OrbitControls(camera);
 const h=height-(height<=525?102:width<=580?125:width<=830?133:width<=1090?149:width>=1550?169:155);
 const dom={clientWidth:layout?.w||width,clientHeight:layout?.h||h,hasAttribute:a=>a==='data-panel'&&width>830&&!!subject};
 const stage=Object.assign(Object.create(Stage.prototype),{camera,controls,dom,model:!!subject,key,dimensions,
  world,root:subject||world?.group,compact:width<=720,smallGPU:false,depot,definition:scenes[key],
  aspect:dom.clientWidth/dom.clientHeight,marker:new T.Object3D(),queue(){}});
 if(subject){
  const m=stage.metrics=stats(subject);
  stage.unit=Math.max(m.width,m.depth,m.height);
  stage.center=new T.Vector3(...m.center);
 }
 stage.setupView();
 return stage
}
const mat=()=>new T.Matrix4(),v=new T.Vector3();
function collect(group,picking,id){
 group.updateMatrixWorld(true);
 const parts=[];
 group.traverseVisible(m=>{
  if(!m.isMesh||m.material.opacity===0)return;
  const geo=m.geometry;
  if(!geo.boundingSphere)geo.computeBoundingSphere();
  for(let i=0;i<(m.isInstancedMesh?m.count:1);i++){
   const world=m.matrixWorld.clone();
   if(m.isInstancedMesh){const a=mat();m.getMatrixAt(i,a);world.multiply(a)}
   const name=id||picking.get(m)?.[i]?.id||m.name||'Arazi';
   parts.push({name,geo,world,material:m.material,bounds:geo.boundingSphere.clone().applyMatrix4(world)});
  }
 });
 return parts;
}
function coverage(parts,vp){
 const b=new T.Box3();
 for(const p of parts){
  const m=mat().multiplyMatrices(vp,p.world),a=p.geo.attributes.position;
  for(let i=0;i<a.count;i++)b.expandByPoint(v.fromBufferAttribute(a,i).applyMatrix4(m))
 }
 assert(!b.isEmpty()&&Number.isFinite(b.min.x+b.max.y),'Modelin ekrana izdüşümü boş.');
 return b;
}
let coords=new Float64Array(0);
// Ortografik izdüşümde ekran üzerindeki üçgenin derinliği doğrusaldır.
// Ölçüm yalnız modelin kadraj içi sınır kutusunda yapılır. Taşma ayrıca ölçülür.
function paint(p,matrix,z,owner,index){
 const g=p.geo,pos=g.attributes.position,ix=g.index?.array;
 const a=mat().multiplyMatrices(matrix,p.world).elements;
 if(pos.count*3>coords.length)coords=new Float64Array(pos.count*3);
 const P=coords;
 for(let i=0,t=0;i<pos.count;i++,t+=3){
  const x=pos.getX(i),y=pos.getY(i),d=pos.getZ(i);
  P[t]=a[0]*x+a[4]*y+a[8]*d+a[12];
  P[t+1]=a[1]*x+a[5]*y+a[9]*d+a[13];
  P[t+2]=a[2]*x+a[6]*y+a[10]*d+a[14];
 }
 const groups=Array.isArray(p.material)?g.groups:[{start:0,count:ix?.length??pos.count}];
 for(const range of groups){
  const material=Array.isArray(p.material)?p.material[range.materialIndex]:p.material;
  if(!material?.visible||material.opacity<.5)continue;
  for(let i=range.start,end=range.start+range.count;i<end;i+=3){
   const A=(ix?ix[i]:i)*3,B=(ix?ix[i+1]:i+1)*3,C=(ix?ix[i+2]:i+2)*3;
   const x=P[A],y=P[A+1],x1=P[B],y1=P[B+1],x2=P[C],y2=P[C+1];
   const l=Math.max(0,Math.ceil(Math.min(x,x1,x2))),r=Math.min(N-1,Math.floor(Math.max(x,x1,x2)));
   if(l>r)continue;
   const top=Math.max(0,Math.ceil(Math.min(y,y1,y2))),bottom=Math.min(N-1,Math.floor(Math.max(y,y1,y2)));
   if(top>bottom)continue;
   const ux=x1-x,uy=y1-y,vx=x2-x,vy=y2-y,det=ux*vy-uy*vx;
   if(Math.abs(det)<1e-12||material.side===T.FrontSide&&det>=0||material.side===T.BackSide&&det<=0)continue;
   const d=P[A+2],du=P[B+2]-d,dv=P[C+2]-d;
   for(let j=top;j<=bottom;j++)for(let k=l,t=j*N+l;k<=r;k++,t++){
    const u=((k-x)*vy-(j-y)*vx)/det;
    if(u<0||u>1)continue;
    const v=((j-y)*ux-(k-x)*uy)/det;
    if(v<0||u+v>1)continue;
    const depth=d+u*du+v*dv;
    if(depth>=-1&&depth<=1&&depth<z[t]-1e-9){z[t]=depth;owner[t]=index}
   }
  }
 }
}

// --ui yalnızca Atölye şablonunun CSS yerleşimini ölçer. Dış bağlantı yok.
// Bir kez Chromium açılır. Fazladan WebGL bağlamı, doku ya da HTML paketi gerekmez.
const layouts=new Map();
function uiFor(w,h,id,key){return layouts.get([w,h,id,key].join(':'))}
if(flag('ui')){
 const {execFileSync}=await import('node:child_process');
 const {createRequire}=await import('node:module');
 const use=createRequire(import.meta.url);
 let pw;try{pw=use('playwright')}catch{
  const pkg=execFileSync('python3',['-B','-c',"import pathlib,playwright;print(pathlib.Path(playwright.__file__).parent/'driver'/'package')"],{encoding:'utf8'}).trim();
  pw=use(pkg);
 }
 const chromium=process.env.CHROMIUM||['/usr/bin/chromium','/usr/bin/chromium-browser'].find(f=>fs.existsSync(f));
 const browser=await pw.chromium.launch({executablePath:chromium,headless:true,args:['--disable-gpu','--renderer-process-limit=1','--disable-background-networking']});
 try{
  const page=await browser.newPage({locale:'tr-TR',offline:true});
  const {icon}=await mod('Atolye/simgeler.mjs');
  const read=f=>fs.readFileSync(path.join(base,'Atolye',f),'utf8');
  const html=read('arayuz.html').replace('/* STIL */',()=>read('atolye.css')).replace(/<i data-icon="([^"]+)"><\/i>/g,(_,k)=>icon(k));
  await page.setContent(html);
  const {periods}=json('Plan/plan.json');
  const configs=[...ids.map(id=>[id,'']),...flat].map(([id,key])=>{
   const a=assets.find(a=>a.id===id),m=missions.find(m=>m.scene===key);
   return {id,key,label:a.name,title:m?.name||a.name,desc:m?m.id+' · '+periods.find(p=>p.id===m.period).name:id==='ali'?'Kadro · '+a.character.role:'Codex · Tripo'};
  });
  const btn=k=>'<button>'+icon(k)+'</button>';
  await page.evaluate(([tools,times,peek])=>{
   document.getElementById('tools').innerHTML=tools;
   document.getElementById('times').innerHTML=times;
   document.getElementById('peek').innerHTML=peek;
   document.getElementById('contents').style.height='1100px';
  },[btn('plus')+btn('minus')+'<hr>'+btn('rotate')+btn('top')+btn('home'),['dawn','day','sunset','night'].map(btn).join(''),
   '<strong></strong><button class="gold">'+icon('target')+'Yaklaş</button><button>'+icon('cube')+'Modeli aç</button><button class="close">'+icon('close')+'</button>']);
  for(const [w,h] of sizes){
   await page.setViewportSize({width:w,height:h});
   const found=await page.evaluate(configs=>configs.map(({id,key,label,title,desc})=>{
    const node=id=>document.getElementById(id),detail=!key&&innerWidth>830;
    document.body.dataset.mode=key?'s':'a';
    document.body.classList.toggle('details',detail);
    node('detail').hidden=!detail;node('times').hidden=!key;
    node('title').textContent=title;node('eyebrow').textContent=desc;
    node('saveText').textContent=key?'Sahne GLB':'Model GLB';
    node('peek').hidden=node('focusTag').hidden=!key;
    node('peek').firstChild.textContent=label;node('focusTag').textContent=label;
    const screen=node('screen'),b=screen.getBoundingClientRect();
    const rects=['picker','save','times','tools','full','hide','peek','detail'].map(tag=>{
     const r=node(tag).getBoundingClientRect();
     return ['#'+tag,r.left-b.left,r.top-b.top,r.right-b.left,r.bottom-b.top]
    }).filter(r=>r[3]>r[1]&&r[4]>r[2]);
    return {w:screen.clientWidth,h:screen.clientHeight,rects,tag:[node('focusTag').offsetWidth,node('focusTag').offsetHeight]};
   }),configs);
   configs.forEach(({id,key},i)=>layouts.set([w,h,id,key].join(':'),found[i]));
  }
 }finally{await browser.close()}
}

const rows=[];
function inspect(stage,parts,entry,key,layout,mode){
 const {camera,dom}=stage,w=dom.clientWidth,h=dom.clientHeight,name=entry.id;
 camera.updateMatrixWorld(true);
 const vp=mat().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 const own=parts.filter(p=>p.name===name),b=coverage(own,vp);
 const L=(1+b.min.x)*w/2,R=(1+b.max.x)*w/2,U=(1-b.max.y)*h/2,D=(1-b.min.y)*h/2;
 const pads=[L,w-R,U,h-D],clip=pads.some(p=>p<-.001)||b.min.z< -1||b.max.z>1;
 const x=Math.max(L,0),y=Math.max(U,0),dx=Math.min(w,R)-x,dy=Math.min(h,D)-y;
 const hits=new Map(),visible=dx>0&&dy>0;
 // Üstünde eşya bulunan bir masada o eşyanın altını görememek
 // doğaldır. Yalnız planda açıkça bu desteğe bağlı parçaların payını
 // ayır. O parçaların kendi kadrajını ayrıca ölçüyoruz.
 const above=new Set(key?scenes[key].placements.filter(p=>p.support===name).map(p=>p.id):[]);
 let total=0,blocked=0,onTop=0,ui=0;
 if(visible&&(key||layout)){
  const crop=mat().set(w/dx,0,0,(w-2*x-dx)/dx,0,h/dy,0,(dy-h+2*y)/dy,0,0,1,0,0,0,0,1).multiply(vp);
  const bounds=new T.Frustum().setFromProjectionMatrix(crop);
  const pix=mat().set(N/2,0,0,(N-1)/2,0,-N/2,0,(N-1)/2,0,0,1,0,0,0,0,1).multiply(crop);
  const z=new Float64Array(N*N).fill(Infinity),owner=new Int32Array(N*N).fill(-1);
  for(const p of own)paint(p,pix,z,owner,0);
  const mask=owner.slice();
  for(const [i,p] of parts.entries()){
   if(p.name!==name&&bounds.intersectsSphere(p.bounds))paint(p,pix,z,owner,i+1)
  }
  const rects=layout?.rects?.slice()||[];
  if(key&&layout?.tag){
   const c=stage.labelPoint(entry);
   const tx=(1+c.x)*w/2,ty=(1-c.y)*h/2,[tw,th]=layout.tag;
   rects.push(['#focusTag',tx-tw/2,ty-th*1.15,tx+tw/2,ty-th*.15])
  }
  for(let i=0;i<mask.length;i++){
   if(mask[i]!==0)continue;total++;
   const sx=x+((i%N)+.5)*dx/N,sy=y+((i/N|0)+.5)*dy/N;
   const overlay=rects.find(q=>sx>q[1]&&sx<q[3]&&sy>q[2]&&sy<q[4]);
   const obstacle=owner[i]>0?parts[owner[i]-1].name:null;
   if(above.has(obstacle))onTop++;
   else if(obstacle)blocked++;
   if(overlay)ui++;
   for(const reason of [obstacle,overlay?.[0]])if(reason)hits.set(reason,(hits.get(reason)||0)+1);
  }
  assert(total>0||clip,'Siluet oluşmadı: '+name);
 }
 const percent=a=>total?Math.round(a*1000/total)/10:0;
 const blockers=[...hits.entries()].sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' %'+percent(n));
 const source=key?'s='+key+'&focus='+entry.id:'a='+name+(name==='ali'?'&variant=tripo':'');
 const row={model:entry.asset,mode,source:'#'+source,canvas:w+'x'+h,px:pads.map(v=>+v.toFixed(1)),clip,
  blocked:percent(blocked),onTop:percent(onTop),covered:percent(blocked+onTop),ui:percent(ui),blockers};
 rows.push(row);return row
}
async function run(){
 for(const id of ids){
  await depot.loadStudio(id);
  const m=depot.get(id,1,true),parts=collect(m,null,id);
  for(const [w,h] of sizes){
   const layout=uiFor(w,h,id,''),stage=view(w,h,m,id,layout);
   inspect(stage,parts,{id,asset:id},null,layout,'tekil');
   if(flag('plus')){stage.zoom(1.33);inspect(stage,parts,{id,asset:id},null,layout,'tekil+')}
  }
 }
 for(const [key,targets] of requests){
  for(const compact of new Set(sizes.map(([w])=>w<=720))){
   const wld=await world(key,compact),parts=collect(wld.group,wld.picking);
   const pool=flag('all')?wld.placements.filter(p=>targets.has(p.asset)):[...targets].map(id=>wld.placements.find(p=>p.asset===id));
   for(const p of pool)for(const [w,h] of sizes){
    if(compact!==(w<=720))continue;
    const layout=uiFor(w,h,p.asset,key),stage=view(w,h,null,key,layout,wld);
    stage.focus(p,true);inspect(stage,parts,p,key,layout,'sahne')
   }
   disposeWorld(wld);
  }
 }
}
await run();
// Masa veya sıra üstündeki parçalarla birlikte bile en az dörtte üçü görünmeli.
const issue=r=>r.clip||r.ui>limit||r.blocked>limit||r.covered>25;
const summary={models:ids.length,scenes:requests.size,views:rows.length,clipped:rows.filter(r=>r.clip).length,blocked:rows.filter(r=>r.blocked>limit).length,ui:flag('ui')?rows.filter(r=>r.ui>limit).length:null};
summary.covered=rows.filter(r=>r.covered>25).length;
summary.maxOnTop=rows.reduce((v,r)=>Math.max(v,r.onTop),0);
if(flag('json'))console.log(JSON.stringify({summary,rows},null,2));
else{
 const out=flag('verbose')?rows:rows.filter(issue);
 for(const r of out)console.log([r.mode,r.model,r.source,r.canvas,'sol/sağ/üst/alt '+r.px.join('/')+' px',r.clip?'TAŞMA':'',r.blocked?'engel %'+r.blocked:'',r.ui?'arayüz %'+r.ui:'',r.blockers.slice(0,4).join(', ')].filter(Boolean).join(' · '));
 if(summary.maxOnTop)console.log('Destek üzerinde en fazla %'+summary.maxOnTop+' eşya, toplam örtülme %25 üzerinde '+summary.covered+' görünüm.');
 console.log(summary.models+' model, '+summary.scenes+' sahne, '+summary.views+' görünüm. Kadraj taşması '+summary.clipped+', %'+limit+' üzeri engel '+summary.blocked+(summary.ui==null?' (arayüz için --ui).':', arayüz '+summary.ui+'.'))
}
if(rows.some(issue))process.exitCode=1;
