// Both portraits come from the in-game wardrobe. A shared viewing angle
// allows a like-for-like comparison, including the profile and nape.
const $=id=>document.getElementById(id);
const queries=q=>Array.from(document.querySelectorAll(q));
for(const key of Object.keys(royalSheets)){
 document.documentElement.style.setProperty('--art-'+key,'url("'+$(key).src+'")');
}
const presets={fatih:[1,3]};
const initial=rulerKeys.includes(location.hash.slice(1))?location.hash.slice(1):'fatih';
let key=initial, years, format='model', angle=.217, full=false, hasWebGL=false, ready=false;
let renderer=null,room=null,camera=null,basePlate=null;
let pointer=null,requested=false,notice='';
const open=new Map();
function galleryObject(code){
 const {k,n}=stageInCode(code);
 return mannequin(k,n)
}
function dataFor(i){
 const n=years[i],row=chronology[key][n],code=stageCode(key,n);
 const person=key==='fatih'&&n===0?'II. Mehmed':sultans[key].name;
 return {i,n,row,code,person,alt:person+' · '+stageLegend(key,n)}
}
const icon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M4 16v4h16v-4"/></svg>';
const panel=i=>'<article class="comparison" aria-label="'+(i?'Sağ':'Sol')+' portre">'+
 '<div class="dates" id="dates'+i+'" role="group" aria-label="'+(i?'Sağ':'Sol')+' portre yılı"></div>'+
 '<div class="pane" id="pane'+i+'"><div class="plate" id="sheet'+i+'" role="img"></div>'+
 '<canvas id="view'+i+'" hidden tabindex="0" role="img"></canvas></div>'+
 '<div class="titleline"><h2 id="scene'+i+'"></h2>'+
 '<button type="button" class="download" id="download'+i+'" hidden>'+icon+'GLB indir</button></div></article>';
$('pair').innerHTML=panel(0)+panel(1);
$('narratives').innerHTML='<p id="note0"></p><p id="note1"></p>';
$('roster').innerHTML=rulerKeys.map(k=>
 '<button class="person" data-id="'+k+'" aria-pressed="false"><span class="token" style="'+portraitStyle(k,officialStudy[k])+'" aria-hidden="true"></span>'+sultans[k].name+'</button>').join('');
$('king').innerHTML=rulerKeys.map(k=>'<option value="'+k+'">'+sultans[k].name+'</option>').join('');
function selectKing(k){
 if(!rulerKeys.includes(k))return;
 key=k;years=presets[k]?.slice()||[0,chronology[k].length-1];
 $('name').textContent=sultans[key].name;
 $('life').textContent=sultans[key].dates;
 $('king').value=key;
 $('sources').innerHTML=historicalNote(key);
 for(const b of queries('.person'))b.setAttribute('aria-pressed',String(b.dataset.id===key));
 for(let i=0;i<2;i++){
  $('dates'+i).innerHTML=chronology[k].map(([date,scene,,age],j)=>
   '<button type="button" data-year="'+j+'" aria-pressed="false" aria-label="'+stageLegend(key,j)+'"><strong>'+date+'</strong>'+
   (age?'<small>'+age+' yaş</small>':'')+'</button>').join('');
  for(const b of $('dates'+i).children)b.onclick=()=>{
   const next=Number(b.dataset.year);
   if(next===years[i])return;
   if(years[1-i]===next)years[1-i]=years[i];
   years[i]=next;
   presets[key]=years.slice();sync();
  }
 }
 sync()
}
function message(text){
 $('status').textContent=text;
}
function sync(){
 const draw=format==='model'&&hasWebGL&&ready;
 const source=format==='profile'?'profile':'front';
 const live=years.map((n,i)=>dataFor(i).code);
 for(const [code,obj] of open)if(!live.includes(code)){
  clear(obj);open.delete(code)
 }
 for(const b of queries('#formats button')){
  b.setAttribute('aria-pressed',String(b.dataset.fmt===format));
  if(b.dataset.fmt==='model')b.disabled=ready&&!hasWebGL
 }
 $('controls').hidden=!draw;
 $('size').textContent=full?'Yakın plan':'Tam boy';
 $('size').setAttribute('aria-pressed',String(full));
 for(const i of [0,1]){
  const {n,row,code,person,alt}=dataFor(i);
  $('scene'+i).textContent=row[1];
  $('note'+i).innerHTML='<b>'+row[0]+'</b> '+portraitScenes[key][n];
  const sheet=$('sheet'+i),pane=$('pane'+i),canvas=$('view'+i);
  canvas.setAttribute('aria-label',alt+'. Ok tuşları ile iki modeli birlikte döndür.');
  sheet.setAttribute('style',portraitStyle(key,n,source));
  sheet.setAttribute('aria-label',alt+(source==='profile'?' · profil':' · önden'));
  for(const b of $('dates'+i).children)b.setAttribute('aria-pressed',String(Number(b.dataset.year)===n));
  sheet.hidden=draw;canvas.hidden=!draw;pane.classList.toggle('reference',!draw);
  const dl=$('download'+i);
  dl.hidden=!hasWebGL||!ready;
  dl.setAttribute('aria-label',person+' '+row[0]+' modelini GLB olarak indir');
  dl.dataset.code=code;
 }
 const tip=draw?'İki modeli birlikte döndürmek için birini sürükle.':'Yukarıdan birer yıl seçerek iki dönemi karşılaştır.';
 message(!ready?'Portreler hazırlanıyor…':notice||tip);
 $('pair').setAttribute('aria-busy',String(!ready));
 if(draw)redraw();
}
function startModel(){
 const surface=document.createElement('canvas');
 const opts={alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'};
 const context=surface.getContext('webgl2',opts);
 if(!context)return false;
 const extension=context.getExtension('WEBGL_debug_renderer_info');
 const software=extension&&/swiftshader|llvmpipe/i.test(context.getParameter(extension.UNMASKED_RENDERER_WEBGL));
 renderer=new T.WebGLRenderer({...opts,context,canvas:surface});
 renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.setClearColor(0x000000,0);
 renderer.userData={scale:software?1.22:Math.min(2.2,Math.max(1.7,devicePixelRatio||1))};
 room=new T.Scene();camera=new T.OrthographicCamera(-1,1,1,-1,.01,35);
 const sun=new T.DirectionalLight(0xfff1df,2.35),rim=new T.DirectionalLight(0xffdab2,1.9);
 sun.position.set(-5,4.4,3.6);rim.position.set(3,4,-4);
 room.add(sun,rim,new T.HemisphereLight(0xfbf8ff,0xc9b8a4,1.62));
 const mesh=new T.CylinderGeometry(.47,.50,.06,64);
 basePlate=new T.Mesh(mesh,new T.MeshStandardMaterial({color:0x355443,roughness:.86}));
 basePlate.position.y=-.033;
 room.add(basePlate);
 surface.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
 return true
}
function fallback(){
 hasWebGL=false;ready=true;format='front';
 notice='3B görünüm bu cihazda açılamadı. İki yılın ön ve profil çizimlerini karşılaştırabilirsin.';
 sync()
}
function renderPair(){
 requested=false;
 if(!ready||!hasWebGL||format!=='model')return;
 if(!renderer)return;
 basePlate.visible=full;
 try{
  for(const i of [0,1]){
   const canvas=$('view'+i),bounds=$('pane'+i).getBoundingClientRect();
   const {code}=dataFor(i);
   if(!open.has(code))open.set(code,galleryObject(code));
   const model=open.get(code);
   const factor=renderer.userData.scale;
   const width=Math.max(10,Math.round(bounds.width*factor)),height=Math.max(10,Math.round(bounds.height*factor));
   if(renderer.domElement.width!==width||renderer.domElement.height!==height)renderer.setSize(width,height,false);
   const aspect=width/height;
   // The same camera distance in both full-body views preserves stature.
   const {top,unit}=model.userData;
   const frame=full?2.28:unit*Math.max(627,557/aspect);
   const level=full?.97:top+unit*34-frame/2;
   camera.left=-frame*aspect/2;camera.right=-camera.left;
   camera.top=frame/2;camera.bottom=-camera.top;
   camera.position.set(-9*Math.sin(angle),level+(full?.92:.088),9*Math.cos(angle));
   camera.lookAt(0,level,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();
   room.add(model);
   renderer.render(room,camera);
   room.remove(model);
   const ctx=canvas.getContext('2d',{alpha:true});
   if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
   ctx.clearRect(0,0,width,height);ctx.drawImage(renderer.domElement,0,0);
   canvas.dataset.model=code;
  }
 }catch(e){console.warn('Çizimler açıldı',e);fallback()}
}
function redraw(){if(!requested){requested=true;requestAnimationFrame(renderPair)}}
function orbit(delta){angle+=delta;redraw()}
async function save(i){
 const button=$('download'+i),{row,code}=dataFor(i);
 if(!ready||!hasWebGL||button.disabled)return;
 button.disabled=true;
 const label=button.innerHTML;
 button.textContent='Hazırlanıyor…';
 const filename='Beylik-'+sultans[key].file+'-'+row[0].slice(0,4)+'.glb';
 try{
  const bytes=await exportBuiltIn(code);
  const url=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}));
  const a=document.createElement('a');a.href=url;a.download=filename;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),35000);
  message('Hazır · '+filename)
 }catch(e){message('Model kaydedilemedi. Tekrar deneyebilirsin.')}
 finally{button.disabled=false;button.innerHTML=label}
}
for(const b of queries('#formats button'))b.onclick=()=>{
 if(b.disabled)return;format=b.dataset.fmt;sync()
};
for(const b of queries('.person'))b.onclick=()=>selectKing(b.dataset.id);
$('king').onchange=e=>selectKing(e.target.value);
$('size').onclick=()=>{full=!full;sync()};
$('reset').onclick=()=>{angle=0;redraw()};
$('left').onclick=()=>orbit(-.41888);
$('right').onclick=()=>orbit(.41888);
for(let i=0;i<2;i++){
 const area=$('view'+i);
 area.onpointerdown=e=>{if(!e.isPrimary)return;pointer={x:e.clientX,a:angle,id:e.pointerId};area.setPointerCapture(e.pointerId)};
 area.onpointermove=e=>{
  if(!pointer||e.pointerId!==pointer.id)return;
  angle=pointer.a+(e.clientX-pointer.x)*Math.PI/Math.max(150,area.clientWidth*.75);
  redraw()
 };
 area.onpointercancel=area.onlostpointercapture=area.onpointerup=()=>{pointer=null};
 area.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();orbit(e.key==='ArrowRight'?.25:-.25)
  }
 };
 $('download'+i).onclick=()=>save(i);
}
new ResizeObserver(()=>redraw()).observe($('pair'));
addEventListener('hashchange',()=>selectKing(location.hash.slice(1)));
selectKing(initial);
Promise.all([...document.images].map(img=>img.decode())).then(()=>{
 ready=true;
 try{hasWebGL=startModel()}catch(e){hasWebGL=false}
 if(!hasWebGL)return fallback();
 sync()
}).catch(fallback);
