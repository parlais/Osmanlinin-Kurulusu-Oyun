document.documentElement.style.setProperty('--smith','url('+document.getElementById('smithArt').src+')');
let walk3=null,roleNum=0;
function setSceneNotice(txt){
 $('modeMark').lastElementChild.textContent=txt
}
function disable3D(message){
 if(walk3)walk3.stop();walk3=null;document.getElementById('cargoBar').hidden=true;
 $('modelShelf').hidden=false;$('modelShelf').textContent='Hanedan';$('lens').hidden=true;$('land3d').hidden=true;$('map').hidden=false;
 setSceneNotice(message||'2B · WebGL 2 kapalı');
 $('save').title='Tarayıcı 3B görünümü başlatamadı. Oynanış 2B görünümde sürüyor.';
 $('historical').title='Tarayıcı WebGL 2 desteklediğinde 3B görünüm açılır.';
 drawUI()
}
function initMap3D(){
 try{
 const el=$('land3d');
 const game=window.createBeylikScene({el,controls:$('lens'),view:$('targets'),land:$('scene'),plots,home,muster,pass,siege,fort,travel,firstRoad,secondRoad,wagonRoad});
 if(!game){disable3D();return}
 walk3=game;game.frame(S,anim,true);
 $('map').hidden=true;$('modelShelf').hidden=false;$('lens').hidden=false;el.hidden=false;
 setSceneNotice('3B');el.addEventListener('webglcontextlost',e=>{e.preventDefault();disable3D('2B · Görüntü korundu')});
 old=performance.now();drawUI()
 }catch(err){console.warn('3B ortam başlatılamadı.',err);disable3D()}
}
function inspectRole(i){
 if(!walk3)return;
 const list=Object.keys(roster),startIndex=list.indexOf(S.hero||S.field);
 roleNum=i===undefined?Math.max(0,startIndex):(i+list.length)%list.length;
 const key=list[roleNum],desc=roster[key];
 rolePanel=false;let html='<div id="roleTop"><span class="stamp">'+desc[1]+' · '+(roleNum+1)+' / '+list.length+'</span><button id="seeReference" onclick="compareRole()">Referans çizimini gör</button></div><div id="heroCanvas"></div>'+
 '<div id="roleMotion" hidden><label for="heroAction">Hareket</label><select id="heroAction"></select><button type="button"></button></div>'+
 '<div id="portraitRef" class="ref-'+key+'" role="img" aria-label="Karakter tasarımı" hidden></div>'+
 '<div id="rotatebar" class="rotatebar">'+bt("walk3.viewRole(-.45)",'↶','')+'<button type="button" id="magnifyRole" aria-pressed="false" onclick="walk3.focusModel(this.getAttribute(&quot;aria-pressed&quot;)!==&quot;true&quot;)">Yakın plan</button>'+bt("walk3.viewRole(.45)",'↷','')+'</div>'+
 '<p class="heroDescription">'+skillText(key)+' '+(!desc[4]()?'Açmak için '+desc[3].charAt(0).toLocaleLowerCase('tr-TR')+desc[3].slice(1):'Ustalık seviyesi '+rank(key)+'.')+'</p>'+
 '<div class="charPager">'+bt("inspectRole(roleNum-1)",'← Önceki','soft')+bt("inspectRole(roleNum+1)",'Sonraki →','soft')+'</div>';
 if(desc[4]()&&!active(key))html+='<div class="btrow">'+bt("assign('"+key+"');closeModal()",twoSeats()&&isField(key)?'Mirası seç':'Göreve getir')+'</div>';
 if(desc[4]()&&active(key))html+='<div class="token">'+(twoSeats()&&isField(key)?'Bu birikimi seferde kullanıyorsun.':'Şu an bu kişi görevde.')+'</div>';
 if(desc[1].includes('Tarihî'))html+='<p class="hint" style="margin-top:9px">Kıyafet ve yüz, oyun için temsili olarak tasarlandı.</p>';
 html+='<div class="artifactTools">'+bt('modelShelf()','3B atölye','inspect')+saveButton(key)+'<button type="button" class="inspect" id="animatedGLB" title="İskelet ve hareketlerle birlikte indir" hidden>Hareketli GLB</button></div>';modal('role',desc[0],html+fileShelf());classifyLocal();
 try{walk3.showRole(key,$('heroCanvas'))}catch(err){$('heroCanvas').innerHTML='<p style="color:white;text-align:center">Bu cihazda model görüntüleyici çalışmıyor.</p>'}
}
function spotlight(n){
 if(!walk3)return;walk3.near(n==='town'?home:n==='fort'?fort:n==='pass'?pass:n==='camp'?siege:plots[n],n==='fort'?2.02:2.72);
 if(innerWidth<=800)$('scene').scrollIntoView({block:'center',behavior:'auto'})
}
function focused(n){
 if(!walk3)return '';
 const a=typeof n==='string'?"'"+n+"'":n;
 return bt("spotlight("+a+")",'3B yakından bak','inspect')
}

document.getElementById('cargoBar').addEventListener('click',event=>{
 const id=event.target.closest('[data-stock]')?.dataset.stock;
 if(id)openCities(id)
});
document.getElementById('cargoMenu').addEventListener('change',event=>{
 const menu=event.currentTarget,id=menu.value;
 menu.selectedIndex=0;
 if(id)openCities('stock',id)
});
