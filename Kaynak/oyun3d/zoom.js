const actors=new T.Scene();
function actorLighting(scene){
 scene.add(new T.HemisphereLight(0xfffcf1,0xd7c99a,1.89));
 let face=new T.DirectionalLight(0xffedd1,2.15);face.position.set(-5,7,5);scene.add(face);
 let rim=new T.DirectionalLight(0xffedd3,1.06);rim.position.set(2,4,-5);scene.add(rim);
}
actorLighting(actors);
const troopG=makeGroup(actors),agentG=makeGroup(actors);
let soldiers=[],personName='',troopId='',tintState='',plotID='',wagon=null;
function army(st){
 const id=st.troops.join('.');
 if(troopId!==id){troopId=id;clear(troopG);soldiers=[];
  for(let [j,k] of st.troops.entries()){
   const mounted=k==='horse',soldier=personMesh(mounted?'guard':'bow',false,mounted),r=makeGroup(troopG);
   const horse=mounted?horseMesh(j):null;
   if(mounted){r.add(horse.root);soldier.root.position.set(0,.614,-.096);soldier.root.scale.setScalar(.91);shade(r,0,0,3,5.5)}
   else shade(r,0,.1,2.07,1.96);
   r.add(soldier.root);soldiers.push({r,soldier,horse})
  }
 }
 if(st.hero!==personName){
  personName=st.hero;clear(agentG);
  if(st.hero){
   const hero=officerModel(st.hero)||personMesh(st.hero,false).root;
   agentG.add(hero);hero.scale.multiplyScalar(1.38);shade(agentG,0,0,3.31,2.7);
   if(hero.userData.officer&&!ownModels.has(st.hero))registerVillager(st.hero,hero);
   let [x,y]=[425,617];agentG.position.copy(position(x,y,.04));agentG.rotation.y=-.38
  }
 }
 if((st.wagon||st.sent)&&!wagon){wagon=referenceWagon();actors.add(wagon.root)}
 if(wagon)wagon.root.visible=!!(st.wagon||st.sent)
}
const roadLook=(path,frac)=>{
 const a=api.travel(path,frac),b=api.travel(path,Math.min(1,frac+.035)),d=api.travel(path,Math.max(0,frac-.01));
 return [a,Math.atan2(b[0]-d[0],(b[1]-d[1])/sine)]
};
function motion(st,t){
 let path=st.trip===1?api.firstRoad:st.trip===2?api.secondRoad:null;
 let [loc,rot]=path?roadLook(path,st.progress):[st.camp?[366,264]:st.pass?[642,233]:muster,st.camp?-.84:st.pass?-1.11:-.53];
 soldiers.forEach(({r,soldier:f,horse},i)=>{
  const row=Math.floor(i/3),n=i%3-(Math.min(st.troops.length-row*3,3)-1)/2,dl=path?1.35:2.54;
  const cross=n*dl,back=row*(path?3.27:2.71);
  let x=loc[0]+(cross*Math.cos(rot)-back*Math.sin(rot))*10,y=loc[1]-(cross*Math.sin(rot)+back*Math.cos(rot))*sine*10;
  r.position.set(X(x),waterHeight(x,y)+.121,Z(y));r.rotation.y=rot;
  let phase=(t*7.4+i*2.491),u=path?Math.sin(phase):0;
  if(horse){
  horse.legs.forEach((leg,j)=>leg.rotation.x=u*(j===0||j===3?.25:-.25));
  horse.root.position.y=path?.066*Math.abs(u):0;f.root.position.y=.614+horse.root.position.y;
  }else{
  if(path){f.legs[0].rotation.x=u*.39;f.legs[1].rotation.x=-u*.39;
   for(let j=0;j<2;j++){f.knees[j].rotation.x=.07+Math.max(0,-Math.cos(phase)*(j===0?1:-1)*.56);f.arms[j].rotation.x=u*(j===0?-.18:.18)}
   f.body.position.y=.039*Math.abs(u)
  }else for(let j=0;j<2;j++){f.legs[j].rotation.x=(j===0?-.07:.07);f.knees[j].rotation.x=.052;f.arms[j].rotation.x=0}
  }
 });
 if(wagon?.root.visible){
  let [[x,y],a]=st.wagon?roadLook(api.wagonRoad,st.wprogress):[[412,258],1.49];
  wagon.root.position.set(X(x),waterHeight(x,y)+.131,Z(y));wagon.root.rotation.y=a;
  for(let wheel of wagon.wheels)wheel.rotation.z=-t*3.71;
  wagon.horse.legs.forEach((leg,j)=>leg.rotation.x=st.wagon?Math.sin(t*7.5)*(j===0||j===3?.32:-.32):0)
 }
}
let zoom=1,pivot=V(),turn=0,stamp=-1,dirty=true,lastFull=-1,staticFrame=false,mode=true;
const mapMat=new T.WebGLRenderTarget(el.width,el.height,{depthBuffer:true,stencilBuffer:false,samples:2});
mapMat.depthTexture=new T.DepthTexture(el.width,el.height,T.UnsignedIntType);
const copyCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
const bgQuad=new T.Scene();
const copyMat=new T.ShaderMaterial({
 uniforms:{image:{value:mapMat.texture},depthTex:{value:mapMat.depthTexture}},
 vertexShader:'varying vec2 co;void main(){co=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:'uniform sampler2D image;uniform sampler2D depthTex;varying vec2 co;void main(){vec4 fc=texture2D(image,co);gl_FragColor=vec4(fc.rgb,1.);gl_FragDepth=texture2D(depthTex,co).x;\n#include <colorspace_fragment>\n}',
 depthFunc:T.AlwaysDepth,depthTest:true,depthWrite:true
});
const quad=new T.Mesh(new T.PlaneGeometry(2,2),copyMat);quad.frustumCulled=false;bgQuad.add(quad);
render.autoClear=false;
function mapCam(){
 // Yakındaki otağın tepe bayrağı, durağın ön sırasını örtmesin.
 // Yerleşim koordinatları ve olağan harita izdüşümü sabit kalır.
 const elevation=atCaravan?.894:ang,span=155*Math.cos(elevation);
 cam.position.set(span*Math.sin(turn),155*Math.sin(elevation),span*Math.cos(turn)).add(pivot);
 cam.zoom=zoom;cam.updateProjectionMatrix();cam.lookAt(pivot);cam.updateMatrixWorld();
}
function drawPins(){
 const list=view.querySelectorAll('button'),where=[home,pass,siege,fort,...plots];
 list.forEach((btn,i)=>{
  let a=where[i];if(!a)return;
  let v=position(...a,.08).project(cam);
  const x=(v.x*.5+.5)*100,y=(.5-.5*v.y)*100;
  btn.style.left=x+'%';btn.style.top=y+'%';btn.hidden=x<1.4||x>98.6||y<2||y>99;
  btn.style.display=btn.hidden?'none':'';
  btn.style.width=(Math.min(24,13.4*Math.sqrt(zoom)))+'%';
  btn.style.height=(Math.min(27,15*Math.sqrt(zoom)))+'%';
 });
}
let latestState=null,latestTime=0,lastActorTime=0,lastSnapshot='',inFlight=0;
function frame(st,t,explicit=false){
 if(!mode)return;
 latestState=st;latestTime=t;
 let structure=st.plots.map(x=>x?x.type+x.lv:'').join('-');
 let colorsId=Number(st.done)+':'+Number(st.pass)+':'+Number(st.camp);
 let snapshot=[structure,st.troops.join('.'),st.hero,st.trip,st.sent,st.wagon,st.besieging,st.era,colorsId].join('|');
 if(snapshot!==lastSnapshot){
  if(plotID!==structure){setPlots(st);plotID=structure;dirty=true}
  if(tintState!==colorsId){flags(st);tintState=colorsId;dirty=true}
  army(st);lastSnapshot=snapshot;explicit=true
 }
 if(view.firstElementChild!==renderedFirst){renderedFirst=view.firstElementChild;drawPins()}
 if(dirty||explicit)syncVillagers();
 const animateNearby=mapInView&&liveVillagers>0;
 let now=performance.now(),active=!!(st.trip||st.wagon||animateNearby);
 if(!explicit&&!dirty&&(!active||now-stamp<(softMode?155:narrow?65:44)))return;
 const dt=lim(t-lastActorTime,0,.2);
 stamp=now;lastActorTime=t;
 if(dirty||!staticFrame){
  mapCam();drawPins();render.setRenderTarget(mapMat);
  render.clear();render.shadowMap.autoUpdate=true;render.render(world,cam);
  render.shadowMap.autoUpdate=false;render.setRenderTarget(null);staticFrame=true;dirty=false;lastFull=now;
 }
 motion(st,t);
 if(animateNearby)for(const item of villagers)item.live?.advance(dt);
 render.clear();render.render(bgQuad,copyCam);render.render(actors,cam);
 if(softMode&&explicit)render.getContext().flush();
}
let renderedFirst=null;
function queueMapFrame(){
 if(mode&&!inFlight)inFlight=requestAnimationFrame(()=>{inFlight=0;if(latestState)frame(latestState,latestTime,true)})
}
function refreshCam(){
 let capX=44*(1-1/zoom)+3,capY=58*(1-1/zoom)+3;
 pivot.x=lim(pivot.x,-capX,capX);pivot.z=lim(pivot.z,-capY,capY);
 if(zoom<=1.001){pivot.set(0,0,0);turn=0}
 dirty=true;mapCam();drawPins();
 controls.querySelector('[data-action="restore"]').textContent=zoom===1?'1×':Number(zoom.toFixed(1)).toLocaleString('tr-TR')+'×';
 controls.querySelector('[data-action="less"]').disabled=zoom<=1.001;
 controls.querySelector('[data-action="more"]').disabled=zoom>=3.5;
 el.style.cursor=zoom>1?'grab':'default';el.style.touchAction=zoom>1?'none':'pan-y';
 queueMapFrame()
}
function near(p,k=2.68,caravan=false){
 setCaravanFocus(caravan);
 pivot.set(X(p[0]),caravan?1.34:1.69,Z(p[1]));turn=0;zoom=k;refreshCam();
}
function zoomMap(a){
 if(a==='caravan')return switchCaravan();
 if(a==='restore'){setCaravanFocus(false);turn=0;zoom=1}
 else if(a==='more')zoom=Math.min(3.5,zoom*1.43);
 else if(a==='less'){if(atCaravan)setCaravanFocus(false);zoom=Math.max(1,Math.min(3.5,zoom/1.43))}
 else if(a==='rotate'){if(zoom<1.52)zoom=1.52;turn+=pi/6;if(turn>pi*2-.001)turn=0}
 refreshCam()
}
let drag=null;
el.addEventListener('pointerdown',e=>{if(zoom<=1)return;el.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,c:pivot.clone(),id:e.pointerId};el.style.cursor='grabbing'});
el.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 if(atCaravan&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)setCaravanFocus(false);
 const dx=(e.clientX-drag.x)*90/el.clientWidth/zoom,dz=(e.clientY-drag.y)*75/el.clientHeight/zoom/sine;
 pivot.copy(drag.c).add(V(-Math.cos(turn)*dx-Math.sin(turn)*dz,0,Math.sin(turn)*dx-Math.cos(turn)*dz));
 refreshCam()
});
for(let type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,()=>{drag=null;el.style.cursor=zoom>1?'grab':'default'});
controls.addEventListener('click',e=>{let key=e.target.closest('button')?.dataset.action;if(key)zoomMap(key)});
mapCam();
let studio=null,model=null,modelName='',modelYaw=0;
function showRole(key,container,pose){
 endRoleMotion();
 if(!studio){
 let display=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
 display.setSize(758,798,false);display.setClearColor(0x000000,0);
 let room=new T.Scene(),camera=new T.OrthographicCamera(-1.99,1.99,2.09,-2.09,.01,55);
 camera.position.set(0,3.01,13);camera.lookAt(0,1.562,0);camera.updateMatrixWorld();
 let keyLight=new T.DirectionalLight(0xfff4e7,1.92),soft=new T.HemisphereLight(0xfffafa,0xfff7ef,1.94);
 keyLight.position.set(-4,5,4);room.add(keyLight,soft);let hairLight=new T.DirectionalLight(0xffdab2,2.27);hairLight.position.set(3,4,-4);room.add(hairLight);let platform=makeGroup(room);
 const p=new Batch();
 p.cyl(0,-.125,0,.972,.145,0x315344,1,52);p.cyl(0,-.042,0,.936,.078,0x647056,1,52);
 p.cyl(0,-.103,0,.996,.024,0xd3a051,1,52);p.ring(0,.009,0,.877,.0093,0xe0bf75,null,48);
 p.add(platform,false);shade(platform,0,0,1.59,1.34,.012);
 studio={display,room,camera,platform,keyLight,soft,hairLight};
 let pointer=false;
 const c=display.domElement;
 c.setAttribute('aria-label','Döndürülebilen üç boyutlu görevli modeli');c.setAttribute('role','img');c.style.touchAction='none';
 c.addEventListener('pointerdown',e=>{pointer={x:e.clientX,r:modelYaw};c.setPointerCapture(e.pointerId)});
 c.addEventListener('pointermove',e=>{if(!pointer)return;modelYaw=pointer.r+(e.clientX-pointer.x)*.022;viewRole(0)});
 for(let type of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(type,()=>pointer=false);
 }
 const royalty=stageInCode(key);
 const prop=!royalty&&!Object.hasOwn(outfits,key);
 studio.keyLight.intensity=royalty?2.35:1.92;
 studio.soft.intensity=royalty?1.62:1.94;
 studio.soft.groundColor.setHex(royalty?0xc9b8a4:0xf6ece0);
 studio.hairLight.intensity=royalty?1.9:2.27;
 studio.platform.visible=!prop;
 studio.display.domElement.setAttribute('aria-label',prop?'Döndürülebilen sahne modeli':'Döndürülebilen karakter modeli');
 if(modelName!==key){
  if(model){studio.room.remove(model);clear(model)}
  model=royalty?mannequin(royalty.k,royalty.n):prop?propInStudio(key):officerModel(key,true)||tailor(key);
  modelName=key;
  if(!prop&&!ownModels.has(key)&&!model.userData.officer)model.scale.multiplyScalar(1.815);studio.room.add(model);
 }
 container.replaceChildren(studio.display.domElement);
 container.dataset.model=ownModels.has(key)?'local':model.userData.officer?'tripo':'builtin';
 modelYaw=pose?.angle??(prop?(key==='wagon'?-1.033:-.486):royalty?.217:.264);
 focusModel(pose?.close??(!!royalty||key==='wagon'));
 if(!royalty&&!prop)startRoleMotion(key,container)
}
function focusModel(close){
 if(!studio||!model)return;
 const camera=studio.camera,prop=!studio.platform.visible;
 const royal=stageInCode(modelName);
 // The portrait lens needs extra space at the shoulders. Maintain the
 // vertical field of view when extending the horizontal camera frustum.
 const bust=!!royal&&close,frame=studio.display.domElement;
 const pixels=bust?1197:758;
 if(frame.width!==pixels)studio.display.setSize(pixels,798,false);
 frame.classList.toggle('royalBust',bust);
 camera.right=bust?2.09*pixels/798:1.99;
 camera.left=-camera.right;
 const unit=model.userData.unit*model.scale.y,span=unit*611;
 const center=bust?model.userData.top*model.scale.y+unit*31-span/2:prop?1.50:close?(ownModels.has(modelName)||model.userData.officer?2.766:1.608*model.scale.y):royal?1.661:1.562;
 const lift=bust?.127:prop?(close?(modelName==='wagon'?2.37:2.53):10.35):(close?.671:1.448);
 camera.position.set(0,center+lift,13);
 camera.lookAt(0,center,0);
 camera.zoom=bust?4.18/span:prop?(close?1.218:1.139):(close?3.24:royal?1.052:1.0);
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 const pitch=document.getElementById('changeView');
 if(pitch){
  pitch.setAttribute('aria-pressed',String(close));
  pitch.textContent=close?'Yukarıdan bak':'Yandan bak';
 }
 const label=document.getElementById('magnifyRole');if(label){label.setAttribute('aria-pressed',String(close));label.textContent=close?'Tam boy':'Yakın plan'}
 viewRole(0)
}
function viewRole(r){
 if(!studio||!model)return;
 modelYaw+=r;model.rotation.y=modelYaw;
 if(roleMotion?.live)roleMotion.live.holder.rotation.y=modelYaw;
 studio.display.render(studio.room,studio.camera)
}
const studyPose=()=>studio?{angle:modelYaw,close:studio.display.domElement.classList.contains('royalBust')}:null;
return {frame,near,zoomMap,localModel,removeModel,hasOwn:key=>ownModels.has(key),showRole,viewRole,focusModel,studyPose,exportBuiltIn,softMode,refreshCam,stop:()=>{mode=false;stopMotion()}}
}
