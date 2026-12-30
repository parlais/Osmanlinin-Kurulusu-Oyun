import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const $=s=>document.getElementById(s);
const rows=JSON.parse($('catalog').textContent);
const {body}=document;
const frames=$('frames'),art=$('art'),stage=$('stage'),canvas=$('model'),photo=$('photo');
const finder=$('finder'),query=$('query'),matches=$('matches'),status=$('status');
const loader=new GLTFLoader(),scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,30);
const orbit=new T.Group();
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const signed=x=>((Math.round(x)%360)+540)%360-180;
const fold=s=>s.toLocaleLowerCase('tr-TR').replaceAll('ı','i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const counter=i=>String(i).padStart(2,'0');
const num=n=>n.toLocaleString('tr-TR');
let row=null,filtered=rows,choice=0,request=0,searchTimer=0,imageURL='',current=null;
let face=false,lit=true,degrees=0,drag=null,ticket=0,renderer;
try{
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
 if(gl){
  renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.setClearColor(0x000000,0);
  scene.add(orbit,new T.HemisphereLight(0xfffcf8,0xf0e4d8,1.92));
  for(const [x,y,z,k,color] of [[-4.5,6,5,1.88,0xfff4e8],[4,1,3,.53,0xe5edff],[2.5,3,-4,1.41,0xffe8d2]]){
   const l=new T.DirectionalLight(color,k);l.position.set(x,y,z);scene.add(l)
  }
 }
}catch(e){console.warn('WebGL başlatılamadı.',e)}
camera.position.set(0,0,6);
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();status.textContent='3B görüntü durakladı.';status.hidden=false
});
canvas.addEventListener('webglcontextrestored',()=>{
 if(current){status.hidden=true;layout()}
});

function bytes(id){
 const s=$(id).textContent.trim();
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);
 const raw=atob(s),a=new Uint8Array(raw.length);
 for(let i=0;i<a.length;i++)a[i]=raw.charCodeAt(i);
 return a
}
function release(item){
 if(!item)return;
 item.root.removeFromParent();
 const dead=new Set();
 for(const {mesh,flat,real} of item.parts){
  dead.add(mesh.geometry);dead.add(real);dead.add(flat);
  for(const v of Object.values(real))if(v?.isTexture)dead.add(v)
 }
 for(const x of dead){x.dispose();x.image?.close?.()}
}
function prepare(root){
 const parts=[];
 const box=new T.Box3().setFromObject(root,true);
 const center=box.getCenter(new T.Vector3());
 const v=new T.Vector3();let radius=0;
 root.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const real=mesh.material;
  const flat=new T.MeshBasicMaterial({map:real.map,color:real.color});
  parts.push({mesh,flat,real});
  const p=mesh.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);
   radius=Math.max(radius,Math.hypot(v.x-center.x,v.z-center.z))
  }
 });
 return {root,parts,center,radius}
}

function paint(){
 ticket=0;
 if(!current||!renderer)return;
 orbit.rotation.y=T.MathUtils.degToRad(degrees);
 for(const {mesh,real,flat} of current.parts)mesh.material=lit?real:flat;
 renderer.render(scene,camera)
}
function draw(){if(!ticket)ticket=requestAnimationFrame(paint)}
function layout(){
 if(!row)return;
 const w=art.clientWidth,h=art.clientHeight;
 if(!w||!h)return;
 const [x0,y0,x1,y1]=row.bounds,[sx,sy]=row.sourceEye;
 const [mx,my,mz]=row.modelEye,sourceHeight=y1-y0;
 const H=row.height,above=(sy-y0)/sourceHeight,modelAbove=1-my/H;
 const top=Math.max(above,modelAbove),bottom=1-Math.min(above,modelAbove);
 // Aynı ekran yüksekliği bir kişinin tam boyunu temsil eder. İki göz
 // merkezi aynı çizgide durur. En ve boy oranı her iki tarafta da sabit.
 const widest=Math.max((x1-x0)/sourceHeight,current?2*current.radius/H:0);
 const size=face?Math.min(w/.19,h/(Math.max(.09,top)+.142)):Math.min(.94*h/(top+bottom),.92*w/widest);
 const eye=face?Math.max(.415*h,size*(top+.013)):(h-(top+bottom)*size)/2+top*size;
 const scale=size/sourceHeight;
 frames.style.setProperty('--eye',eye+'px');
 photo.style.width=row.artSize[0]*scale+'px';
 photo.style.height=row.artSize[1]*scale+'px';
 photo.style.left=w/2-scale*(face?sx:(x0+x1)/2)+'px';
 photo.style.top=eye-scale*sy+'px';
 if(!renderer||!current)return;
 const W=stage.clientWidth;
 const dpr=Math.min(2.5,Math.max(devicePixelRatio||1,1.5),1720/Math.max(h,W));
 const pw=Math.round(W*dpr),ph=Math.round(h*dpr);
 if(canvas.width!==pw||canvas.height!==ph)renderer.setSize(pw,ph,false);
 const mid=current.center;
 current.root.position.set(face?-mx:-mid.x,-my,face?.052*H-mz:-mid.z);
 camera.right=W*H/(2*size);camera.left=-camera.right;
 camera.top=eye*H/size;camera.bottom=(eye-h)*H/size;
 camera.updateProjectionMatrix();
 const floor=$('floor');floor.hidden=face||!lit;
 floor.style.top=(eye+size*my/H)+'px';floor.style.width=.35*size+'px';floor.style.height=.041*size+'px';
 paint()
}
new ResizeObserver(layout).observe(art);
window.addEventListener('resize',layout);

function rotate(a){
 degrees=signed(a);$('degree').textContent=degrees+'°';draw()
}
function mode(close){
 face=close;
 $('whole').setAttribute('aria-pressed',String(!face));
 $('closeup').setAttribute('aria-pressed',String(face));
 frames.dataset.view=face?'face':'body';layout()
}
$('whole').onclick=()=>mode(false);
$('closeup').onclick=()=>mode(true);
$('ccw').onclick=()=>rotate(degrees-30);
$('cw').onclick=()=>rotate(degrees+30);
$('zero').onclick=()=>rotate(0);
$('guideBtn').onclick=()=>{
 $('guideBtn').setAttribute('aria-pressed',String(frames.classList.toggle('lines')))
};
$('light').onclick=()=>{
 lit=!lit;
 $('light').lastElementChild.textContent=lit?'Işıklı':'Yalın renk';
 $('light').title=lit?'Işığı kapatıp renk dokusunu gör':'Model aydınlatmasını aç';
 $('light').setAttribute('aria-pressed',String(lit));layout()
};
canvas.onpointerdown=e=>{
 if(!current||!e.isPrimary||e.button!==0)return;
 canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,yaw:degrees,id:e.pointerId}
};
canvas.onpointermove=e=>{
 if(drag?.id===e.pointerId)rotate(drag.yaw+(e.clientX-drag.x)*270/stage.clientWidth)
};
canvas.ondblclick=()=>rotate(0);
for(const event of ['pointerup','lostpointercapture','pointercancel'])canvas.addEventListener(event,e=>{
 if(e.pointerId===drag?.id)drag=null
});

function refreshCount(){
 $('pos').textContent=counter(filtered.indexOf(row)+1);
 $('count').textContent=counter(filtered.length);
 $('prev').disabled=$('next').disabled=filtered.length<2
}
async function pick(person){
 if(!person)return;
 if(row===person&&current){refreshCount();return}
 const stamp=++request;
 release(current);current=null;row=person;drag=null;
 body.dataset.ready='loading';body.dataset.character=person.id;
 frames.setAttribute('aria-busy','true');
 frames.style.setProperty('--bg','rgb('+person.bg.join(',')+')');
 rotate(0);refreshCount();
 $('name').textContent=person.name;
 document.title=person.name+' · Çizim ve Model';
 $('code').textContent=person.code;
 $('pixels').textContent=person.artSize.join(' × ')+' px';
 $('detail').textContent=num(person.faces)+' üçgen';
 canvas.setAttribute('aria-label',person.name+' 3B modeli. Döndürmek için sürükle veya yön tuşlarını kullan.');
 photo.alt=person.name+' için kullanılan özgün çizim';
 status.hidden=false;status.textContent='Model hazırlanıyor…';
 if(imageURL)URL.revokeObjectURL(imageURL);
 imageURL=URL.createObjectURL(new Blob([bytes('png-'+person.id)],{type:'image/png'}));
 photo.src=imageURL;$('save').href=imageURL;$('save').download=person.code+'.png';
 layout();
 try{
  if(!renderer)throw Error('Üç boyutlu görünüm için WebGL 2 destekli bir tarayıcı gerekiyor.');
  const {scene:root}=await loader.parseAsync(bytes('glb-'+person.id).buffer,'');
  const item=prepare(root);
  if(stamp!==request){release(item);return}
  current=item;orbit.add(root);
  await photo.decode();
  if(stamp!==request)return;
  layout();status.hidden=true;
  body.dataset.ready='yes';
 }catch(e){
  if(stamp!==request)return;
  status.textContent=renderer?'Model görüntülenemedi. Başka bir karakter seç.':e.message;
  body.dataset.ready='error';console.warn(e)
 }finally{if(stamp===request)frames.setAttribute('aria-busy','false')}
}
function move(dir){
 hideMenu();clearTimeout(searchTimer);
 if(filtered.length<2)return;
 const i=filtered.indexOf(row);
 pick(filtered[i===-1?0:(i+dir+filtered.length)%filtered.length])
}
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);

function hideMenu(){
 if(!filtered.length){
  query.value='';filtered=rows;$('clear').hidden=true;$('shortcut').hidden=false;refreshCount()
 }
 matches.hidden=true;query.setAttribute('aria-expanded','false');query.removeAttribute('aria-activedescendant')
}
function highlight(i){
 if(!filtered.length)return;
 choice=(i+filtered.length)%filtered.length;
 const hit=matches.children[choice];
 if(!hit)return;
 for(const child of matches.children)child.setAttribute('aria-selected',String(child===hit));
 query.setAttribute('aria-activedescendant',hit.id);
 hit.scrollIntoView({block:'nearest'})
}
function showMenu(){
 matches.replaceChildren();
 for(const [i,item] of filtered.entries()){
  const opt=document.createElement('div');opt.id='pick-'+item.id;opt.setAttribute('role','option');
  const code=document.createElement('small');code.textContent=item.code;
  opt.append(item.name,code);
  opt.onpointerdown=e=>{if(e.pointerType==='mouse')e.preventDefault()};
  opt.onclick=()=>accept(i);matches.append(opt)
 }
 if(!filtered.length){
  const message=document.createElement('p');message.textContent='Eşleşen karakter yok.';matches.append(message)
 }
 matches.hidden=false;query.setAttribute('aria-expanded','true');highlight(Math.max(0,filtered.indexOf(row)))
}
function find(){
 clearTimeout(searchTimer);
 const text=fold(query.value);
 filtered=rows.filter(p=>fold(p.name+' '+p.code).includes(text));
 $('clear').hidden=!query.value;$('shortcut').hidden=!!query.value;
 refreshCount();showMenu();
 if(filtered.length&&!filtered.includes(row))searchTimer=setTimeout(()=>pick(filtered[0]),180)
}
function accept(i){
 if(!filtered[i])return;
 clearTimeout(searchTimer);
 const selected=filtered[i];
 query.value='';filtered=rows;$('clear').hidden=true;$('shortcut').hidden=false;
 query.blur();hideMenu();pick(selected)
}
query.onfocus=showMenu;
query.onclick=()=>{if(matches.hidden)showMenu()};
query.oninput=find;
$('clear').onclick=()=>{query.value='';query.focus();find()};
document.addEventListener('pointerdown',e=>{if(!finder.contains(e.target))hideMenu()});
document.addEventListener('focusin',e=>{if(!finder.contains(e.target))hideMenu()});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.key==='Escape'){hideMenu();query.blur();return}
 if(e.target===query){
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();if(matches.hidden)showMenu();highlight(choice+(e.key==='ArrowDown'?1:-1))
  }else if(e.key==='Enter'){e.preventDefault();accept(choice)}
  return
 }
 if(e.key==='/'){e.preventDefault();query.focus();query.select()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();const dir=e.key==='ArrowRight'?1:-1;
  if(e.target===canvas)rotate(degrees+dir*15);else move(dir)
 }
 if(e.key==='Home'&&e.target===canvas)rotate(0)
});
mode(false);pick(rows[0]);
