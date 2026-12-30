// Şehir merkezleri ve güncel coğrafi dayanaklar. Siyasi sınırlar ve varsayımsal rotalar çizilmez.
'use strict';
function harita(data,cities,choose){
 const field=document.getElementById('map'), can=field.querySelector('canvas'),ctx=can.getContext('2d');
 const rad=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
 const merc=lat=>-Math.asinh(Math.tan(lat*rad))/rad,latOf=y=>Math.atan(Math.sinh(-y*rad))/rad;
 const xy=([lat,lon])=>[lon,merc(lat)];
 const names=['istanbul','bursa','edirne','kahire','ankara','sogut','viyana','iznik','belgrad','bagdat','amasya','izmit','malta','trabzon','konya','canakkale','saraybosna','sofya','sivas','budin','rodos','diyarbekir','varna','selanik'];
 const dots=cities.map(c=>({id:c.id,name:c.name,p:xy(c.center),rank:names.includes(c.id)?names.indexOf(c.id):60-c.views.length}));
 const W=data.w,H=data.h,L=data.left,R=L+(W-1)/data.step,T=merc(data.top),B=merc(data.top-(H-1)/data.step);
 function shade(){
   // Kuzeybatı ışığıyla yükseklik örneklerinden kabartma. Birim metre.
   const source=Uint8Array.from(atob(data.height),v=>v.charCodeAt(0));
   const panel=document.createElement('canvas');
   panel.width=W;panel.height=Math.round((B-T)*data.step);
   const c=panel.getContext('2d'),im=c.createImageData(W,panel.height);
   for(let y=0;y<panel.height;y++){
     const lat=latOf(T+(B-T)*(y+.5)/panel.height),line=clamp((data.top-lat)*data.step,1,H-2.01),off=Math.floor(line)*W,f=line%1;
     const sample=i=>source[i]*(1-f)+source[i+W]*f;
     for(let x=0;x<W;x++){
       const j=off+clamp(x,1,W-2),i=(W*y+x)*4,a=sample(j),dx=sample(j+1)-sample(j-1),dy=sample(j+W)-sample(j-W);
       const h=Math.min(1,a*data.quantum/2500),rock=Math.max(0,(h-.55)*2);
       const light=clamp(1.36*dx+1.08*dy,-38,37);
       im.data[i]=236-28*h+29*rock+light;
       im.data[i+1]=222-39*h+24*rock+light;
       im.data[i+2]=186-35*h+20*rock+light*.94;
       im.data[i+3]=255;
     }
   }
   c.putImageData(im,0,0);return panel;
 }
 const land=shade(),sea=new Path2D(),coast=new Path2D(),rivers=new Path2D(),lakes=new Path2D();
 const edge=(a,b)=>(a[0]===b[0]&&a[0]%5===0)||(a[1]===b[1]&&a[1]%5===0);
 function trace(p,path,closed,border){
   if(!path.length)return;
   p.moveTo(...xy(path[0]));
   for(let i=1;i<path.length;i++)p.lineTo(...xy(path[i]));
   if(closed)p.closePath();
   if(!border)return;
   border.moveTo(...xy(path[0]));
   for(let i=1;i<=path.length;i++){
     const a=path[i-1],b=path[i%path.length];
     if(edge(a,b))border.moveTo(...xy(b));else border.lineTo(...xy(b));
   }
 }
 data.sea.forEach(poly=>poly.forEach(a=>trace(sea,a,true,coast)));
 data.rivers.forEach(a=>trace(rivers,a,false));
 data.lakes.forEach(a=>trace(lakes,a,true));
 let w=0,h=0,s=1,cx=29,cy=merc(40.2),focus='',active=[],all=false,repaint=0,motion=false;
 const loc=x=>[(x[0]-cx)*s+w*.5,(x[1]-cy)*s+h*.5];
 const point=(x,y)=>[cx+(x-w*.5)/s,cy+(y-h*.5)/s];
 function constrain(){
   const maxH=B-T,maxW=R-L;
   s=clamp(s,Math.min(w/36,h/27),Math.max(440,w/.42));
   const bound=(p,a,b,r)=>b-a>2*r?clamp(p,a+r,b-r):(a+b)*.5;
   cx=bound(cx,L,R,w/(2*s));cy=bound(cy,T,B,h/(2*s));
   document.getElementById('scaleUp').disabled=s>=Math.max(440,w/.42)-.01;
   document.getElementById('scaleDown').disabled=s<=Math.min(w/36,h/27)+.01;
 }
 function fit(){
   const xs=dots.map(d=>d.p[0]),ys=dots.map(d=>d.p[1]),lo=Math.min(...xs),hi=Math.max(...xs),top=Math.min(...ys),bot=Math.max(...ys);
   s=Math.min((w-55)/(hi-lo),(h-96)/(bot-top));cx=(lo+hi)/2;cy=(top+bot)/2;
   all=true;constrain();request();
 }
 function place(id,move=true){
   const dot=dots.find(d=>d.id===id);if(!dot)return;
   focus=id;
   if(move){
     [cx,cy]=dot.p;
     s=Math.max(w/9.6,h/9.8);all=false;
     constrain();
   }
   can.setAttribute('aria-label',dot.name+' seçili. Oklarla kaydır, artı ve eksiyle yakınlığı değiştir. Yer seçmek için şehir listesini de kullanabilirsin.');
   request();
 }
 function request(){if(!repaint)repaint=requestAnimationFrame(paint)}
 function size(){
   const prev=w;
   w=field.clientWidth;h=field.clientHeight;
   if(w<1||h<1)return;
   const ratio=Math.min(2,window.devicePixelRatio||1);
   can.width=Math.round(w*ratio);can.height=Math.round(h*ratio);
   if(all)fit();else if(prev)s*=Math.max(1,w/prev)*Math.min(1,w/prev);else s=Math.max(w/9.6,h/9.8);
   constrain();request();
 }
 function paint(){
   repaint=0;if(!w||!h)return;
   const g=ctx;
   g.setTransform(can.width/w,0,0,can.height/h,0,0);
   g.fillStyle='#e2cfa7';g.fillRect(0,0,w,h);
   g.save();
   g.translate(w/2-s*cx,h/2-s*cy);g.scale(s,s);
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
   g.drawImage(land,L,T,R-L,B-T);
   g.strokeStyle='#899c87';g.lineWidth=.9/s;g.stroke(rivers);
   const water=g.createLinearGradient(0,cy-h/s/2,0,cy+h/s/2);
   water.addColorStop(0,'#75a9a6');water.addColorStop(.65,'#95bfb4');water.addColorStop(1,'#77aaa5');
   g.fillStyle=water;g.fill(sea,'evenodd');g.fill(lakes,'evenodd');
   g.lineJoin='round';g.strokeStyle='rgba(18,73,71,.4)';g.lineWidth=1.05/s;g.stroke(coast);g.stroke(lakes);
   g.strokeStyle='rgba(240,243,219,.26)';g.lineWidth=3.9/s;g.stroke(coast);
   const delta=s>180?.5:s>80?1:s>36?2:5;
   g.beginPath();
   for(let p=L;p<R;p+=delta){g.moveTo(p,T);g.lineTo(p,B)}
   for(let a=25;a<55;a+=delta){g.moveTo(L,merc(a));g.lineTo(R,merc(a))}
   g.lineWidth=.65/s;g.strokeStyle='rgba(55,74,55,.18)';g.stroke();g.restore();
   const label=(title,lat,lon,angle,need)=>{
     if(s<need)return;
     const [x,y]=loc(xy([lat,lon]));
     if(x<25||x>w-54||y<25||y>h-36)return;
     g.save();g.translate(x,y);g.rotate(angle);
     g.font='italic 14px Georgia,serif';g.textAlign='center';
     g.fillStyle='#1a5454';g.fillText(title,0,4);g.restore();
   };
   label('Marmara Denizi',40.59,28.07,-.105,93);label('Karadeniz',43.31,34.65,-.055,10);
   label('Ege Denizi',38.57,24.74,-.72,28);label('Akdeniz',34.53,29.04,-.07,10);
   g.lineWidth=1.6;
   let choices=dots.map(d=>{const [x,y]=loc(d.p);return {...d,x,y}}).filter(d=>d.x>5&&d.x<w-5&&d.y>5&&d.y<h-5);
   choices.sort((a,b)=>(a.id===focus?-100:a.rank)-(b.id===focus?-100:b.rank));
   const occupied=[[w-59,8,w-9,158],[0,h-44,w,h],[10,10,61,72]];
   const hit=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
   active=[];
   const mark=(x,y,r,fill,outline,width=1.5)=>{
     g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=fill;g.fill();
     if(outline){g.lineWidth=width;g.strokeStyle=outline;g.stroke()}
   };
   for(const d of choices){
     const selected=d.id===focus;
     if(!selected&&active.some(a=>Math.hypot(a.x-d.x,a.y-d.y)<(a.id===focus?15:8)))continue;
     active.push(d);
   }
   const labels=[];
   for(const d of active){
     const selected=d.id===focus;
     g.font=selected?'bold 17px Georgia,serif':'600 13px system-ui,sans-serif';
     const len=g.measureText(d.name).width,dx=selected?12:4,dy=selected?15:10;
     const options=selected?[[0,-35],[0,36],[len*.5+32,0],[-len*.5-32,0]]:
       [[len*.5+11,-3],[-len*.5-11,-3],[0,-18],[0,19]];
     for(const [u,v] of options){
       const x=d.x+u,y=d.y+v,b=[x-len/2-dx,y-dy,x+len/2+dx,y+dy];
       if(b[0]<4||b[1]<6||b[2]>w-5||b[3]>h-7||occupied.some(a=>hit(a,b)))continue;
       if(!selected&&active.some(a=>a!==d&&hit(b,[a.x-6,a.y-6,a.x+6,a.y+6])))continue;
       labels.push({id:d.id,t:d.name,x,y,b,font:g.font,selected});
       occupied.push(b);break;
     }
   }
   for(const d of active.slice().reverse()){
     const {x,y}=d;
     if(d.id===focus){
       mark(x,y,13,'rgba(174,64,27,.17)','#9d4526',1);
       mark(x,y,7,'#aa4425','#fffbec',2);mark(x,y,2,'#ffedc4');
     }else mark(x,y,d.rank<20?4.8:3.7,'#133e37','#fff6d8');
     d.box=labels.find(m=>m.id===d.id)?.b;
   }
   for(const m of labels.slice().reverse()){
     g.font=m.font;g.textAlign='center';g.textBaseline='middle';
     const [l,t,r,b]=m.b;
     if(m.selected){
       g.fillStyle='#103f37';g.beginPath();g.roundRect(l,t,r-l,b-t,7);g.fill();
       g.fillStyle='#fff2d9';
     }else{
       g.lineWidth=3.5;g.lineJoin='round';g.strokeStyle='#faefd8';g.strokeText(m.t,m.x,m.y+.4);g.fillStyle='#143a32';
     }
     g.fillText(m.t,m.x,m.y+.4);
   }
   const km=111.195*Math.cos(latOf(cy)*rad)/s;
   let step=1;for(const n of [2,5,10,20,25,50,100,200,500])if(n/km<84)step=n;
   const meter=document.getElementById('scaleLine');
   meter.style.width=(step/km)+'px';meter.textContent=step+' km';
 }
 function scale(r,x=w/2,y=h/2){
   const [px,py]=point(x,y);s*=r;constrain();
   cx=px-(x-w/2)/s;cy=py-(y-h/2)/s;all=false;constrain();request();
 }
 const plus=document.getElementById('scaleUp'),minus=document.getElementById('scaleDown');
 plus.onclick=()=>scale(1.6);minus.onclick=()=>scale(1/1.6);
 document.getElementById('allMap').onclick=fit;
 document.getElementById('toCity').onclick=()=>place(focus);
 function pick(x,y){
   const direct=active.find(d=>d.box&&x>=d.box[0]&&x<=d.box[2]&&y>=d.box[1]&&y<=d.box[3]);
   if(direct)return direct;
   const dist=d=>Math.hypot(x-d.x,y-d.y);
   const p=active.slice().sort((a,b)=>dist(a)-dist(b))[0];
   return p&&dist(p)<18?p:null;
 }
 let start,prev,gap;const fingers=new Map();
 function local(e){const b=can.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
 const points=()=>[...fingers.values()];
 const distance=()=>{const [p,q]=points();return Math.hypot(p[0]-q[0],p[1]-q[1])};
 can.onpointerdown=e=>{
   if(e.button!==0||fingers.size>=2)return;
   const p=local(e);can.setPointerCapture(e.pointerId);
   fingers.set(e.pointerId,p);
   if(fingers.size===2){gap=distance();motion=true}else{start=prev=p;motion=false}
 };
 can.onpointermove=e=>{
   const q=local(e);
   if(!fingers.has(e.pointerId)){can.style.cursor=pick(...q)?'pointer':'grab';return}
   fingers.set(e.pointerId,q);
   if(fingers.size===2){
     const [a,b]=points(),d=distance();if(gap>1&&d>1)scale(d/gap,(a[0]+b[0])/2,(a[1]+b[1])/2);gap=d;return;
   }
   if(Math.hypot(q[0]-start[0],q[1]-start[1])>5)motion=true;
   if(motion){can.style.cursor='grabbing';cx-=(q[0]-prev[0])/s;cy-=(q[1]-prev[1])/s;all=false;constrain();request();prev=q}
 };
 can.onpointercancel=can.onpointerup=e=>{
   if(!fingers.has(e.pointerId))return;
   fingers.delete(e.pointerId);can.style.cursor='grab';
   if(fingers.size){prev=points()[0];return}
   if(!motion&&e.type==='pointerup'){const dot=pick(...local(e));if(dot)choose(dot.id)}
 };
 can.onwheel=e=>{
   if(!e.ctrlKey&&document.activeElement!==can)return;
   e.preventDefault();scale(Math.exp(-clamp(e.deltaY,-160,160)*.0035),...local(e));
 };
 can.onkeydown=e=>{
   const dx={ArrowLeft:-1,ArrowRight:1},dy={ArrowUp:-1,ArrowDown:1};
   if(e.key in dx||e.key in dy){all=false;cx+=(dx[e.key]||0)*w/(5*s);cy+=(dy[e.key]||0)*h/(5*s);constrain();request()}
   else if(['+','='].includes(e.key))scale(1.6);
   else if(e.key==='-')scale(1/1.6);
   else if(e.key==='Home')place(focus);
   else return;
   e.preventDefault();
 };
 new ResizeObserver(size).observe(field);size();
 return {place,fit};
}
