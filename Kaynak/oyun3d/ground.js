const riverPoints=[[-650,192],[-140,198],[-20,185],[52,228],[126,297],[198,318],[301,293],[379,303],[497,354],[570,390],[639,386],[731,379],[800,412],[862,510],[918,531],[1180,448],[1390,471],[1770,411]];
function river(x){
 let i=0;while(i<riverPoints.length-2&&riverPoints[i+1][0]<x)i++;
 const [a,b]=riverPoints[i],[u,v]=riverPoints[i+1],j=riverPoints[Math.min(i+2,riverPoints.length-1)],k=riverPoints[Math.max(i-1,0)],
 t=lim((x-a)/(u-a),0,1),s=(v-k[1])/(u-k[0])*(u-a),r=(j[1]-b)/(j[0]-a)*(u-a);
 return (2*t*t*t-3*t*t+1)*b+(t*t*t-2*t*t+t)*s+(-2*t*t*t+3*t*t)*v+(t*t*t-t*t)*r+1.25*Math.sin(x*.11)+.62*Math.sin(x*.214)
}
const cargoStop=[345,514];
const riverW=x=>31+Math.sin(x*.018)*3+5*Math.cos(x*.038);
const roadSets=[
 [[-180,675],[15,666],[87,612],[154,591],[244,569],[311,570],[378,582],[489,625],[583,658],[689,674],[783,609],[869,630],[1000,699]],
 [[153,466],[226,517],[288,564],[371,586]],
 [[103,465],[87,542],[142,590],[198,646],[203,780]],
 [[345,428],[396,483],[428,549],[491,564],[598,595],[659,567],[657,498],[730,477]],
 [[367,591],[424,538],[458,480],[464,400],[497,354],[532,305],[542,282],[619,259],[693,217],[806,193],[879,142],[1110,126]],
 [[530,288],[434,269],[351,232],[255,191],[189,159],[137,99],[35,85]],
 [[274,103],[331,132],[381,168],[443,184],[504,166],[559,146],[634,166],[692,211]],
 [[352,430],[254,414],[191,443],[152,461]],
 [[487,567],[494,504],[457,449],[367,431]],
 [[296,589],[317,648],[373,680],[468,716],[566,653]],
 [[669,523],[702,553],[742,555],[779,603]]
];
const groundBounds={l:-302,t:-222,w:1500,h:1200};
function roofland(x,y){
 const edge=Math.max(sm(92,-122,y),sm(27,-185,x),sm(869,1100,x),sm(776,942,y));
 const wave=Math.sin(.039*x+.016*y)+.5*Math.sin(.063*y-.029*x)+.34*Math.sin(.08*x+.053*y);
 const rolling=.084*wave+.26*Math.sin(.018*x)*Math.cos(.026*y);
 const dist=Math.abs(y-river(x)),w=riverW(x);
 const crest=sm(82,-75,y)*(6.4+3*Math.sin(x*.044)+3.5*Math.cos(x*.018));
 let h=edge*(5+2*wave)+crest+rolling;
 let f=1;for(let [u,v] of [...plots,home,fort,pass,siege,cargoStop,[244,189],[418,159],[734,550]]){
 const q=((x-u)/105)**2+((y-v)/76)**2;f=Math.min(f,sm(.53,1.5,q))
 }
 h=h*f;return h*sm(w,w+27,dist)-1.53*(1-sm(.38*w,w,dist))
}
const fieldTex=tex('field',2048,2048,(p,w,h)=>{
 const B=groundBounds;
 p.save();p.scale(w/B.w,h/B.h);p.translate(-B.l,-B.t);
 const grd=p.createLinearGradient(-32,-130,299,871);grd.addColorStop(0,'#617047');grd.addColorStop(.35,'#809452');grd.addColorStop(.75,'#a4a34f');grd.addColorStop(1,'#718a4b');
 p.fillStyle=grd;p.fillRect(B.l,B.t,B.w,B.h);
 const sp=(x,y,rx,ry,c,angle=0)=>{p.fillStyle=c;p.beginPath();p.ellipse(x,y,rx,ry,angle,0,tau);p.fill()};
 for(let i=0;i<29200;i++){
 let x=rndf(B.l,B.l+B.w),y=rndf(B.t,B.t+B.h),s=rndf(1.3,28)*(rnd()**2)+.9;
 sp(x,y,s,.65*s,choose(['#ded18122','#ecda9327','#654f2b18','#cec96c19','#416a291d','#51723626','#ffda9520','#6491472c','#d6a16324']),rnd())
 }
 for(let i=0;i<2200;i++){
 let x=rndf(-65,969),y=rndf(-88,831),s=rndf(7,51),g=p.createRadialGradient(x,y,0,x,y,s);
 g.addColorStop(0,choose(['#345a2570','#44632e77','#f0cc6c57','#81522433','#a359233d']));g.addColorStop(1,'#78964000');sp(x,y,s,s,g)
 }
 p.save();p.globalAlpha=.398;
 for(let yy=B.t;yy<B.t+B.h;yy+=117)for(let xx=B.l;xx<B.l+B.w;xx+=146)
  p.drawImage(textures.meadow.image,xx,yy,147,118);
 p.restore();
 function line(path,width,c){
 p.beginPath();p.lineCap='round';p.lineJoin='round';p.strokeStyle=c;p.lineWidth=width;
 p.moveTo(...path[0]);for(let i=1;i<path.length-1;i++){let a=path[i],b=path[i+1];p.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}
 p.lineTo(...path.at(-1));p.stroke()
 }
 const flow=[];for(let x=-399;x<=1299;x+=4)flow.push([x,river(x)]);
 for(let [w0,c] of [[86,'#76965167'],[71,'#769052be'],[61,'#c1b475'],[51,'#cfb679'],[46,'#a6926e'],[40,'#667c69']])line(flow,w0,c);
 for(let [i,path] of roadSets.entries()){
 const a=i===4||i===5||i===0?1:.62;
 for(let [ww,c] of [[36,'#8a742e21'],[26,'#b3985766'],[21,'#caa864aa'],[17,'#d4ac74'],[11,'#ddb77e']])line(path,ww*a,c);
 for(let d of [-4.2,4.2])line(path.map(([x,y],j)=>[x+a*d*(i===4?.72:.12),y+d*a*(i===4?.43:.98)+Math.sin(j*28)*1.45]),1.5*a,'#99633766')
 }
 for(let [x,y] of [...plots,home,fort,pass,siege,[355,146],[685,543]]){
 for(let j=0;j<9;j++)sp(x+rndf(-13,13),y+rndf(-11,11),rndf(38,65),rndf(17,29),'#ca98592f',rndf(-.38,.39))
 }
 for(let j=0;j<63500;j++){
 let x=rndf(-80,994),y=rndf(-60,819);
 sp(x,y,rndf(.4,2.45),rndf(.2,1.5),choose(['#642e183a','#fff6c136','#d4da7930','#ebdaa82b','#64451226','#ffea9842','#20191526']),rnd()*2)
 }
 p.restore();grain(p,w,h,13)
},false);
const surface=new T.PlaneGeometry(150,120/sine,185,195);surface.rotateX(-pi/2);surface.translate(-.2,0,.46);
const pos=surface.attributes.position;
for(let i=0;i<pos.count;i++){let x=450+10*pos.getX(i),y=375+10*sine*pos.getZ(i);pos.setY(i,roofland(x,y))}
surface.computeVertexNormals();
const soil=new T.Mesh(surface,new T.MeshLambertMaterial({map:fieldTex}));soil.receiveShadow=true;world.add(soil);
const waterT=tex('water',1024,512,(p,w,h)=>{
 fill(p,'#48918c',w,h);
 const grad=p.createLinearGradient(0,0,0,h);
 for(let [a,c] of [[0,'#c7c088'],[.14,'#7ebb9f'],[.28,'#50a7a3'],[.57,'#3b8b96'],[.82,'#6db39f'],[1,'#98c9b8']])grad.addColorStop(a,c);
 fill(p,grad,w,h);
 for(let j=0;j<3000;j++){
 p.strokeStyle=choose(['#faffed4d','#19787342','#e8fffa5e','#2b674841','#ecfbe53e','#19566335']);p.lineWidth=rndf(.5,2.9);let x=rndf(-45,w),y=rnd()*h;
 p.beginPath();p.moveTo(x,y);p.lineTo(x+rndf(2,36),y+rndf(-2,2));p.stroke()
 }grain(p,w,h,5)
});
const wat=new T.BufferGeometry(),wPos=[],wUv=[],wIdx=[];
for(let i=0;i<=280;i++){
 let x=-324+5.6*i;
 for(let j=0;j<=7;j++){
 let y=river(x)+(j/7-.5)*2.08*riverW(x);wPos.push(X(x),-.48+.026*Math.cos(i*.38+j*.86),Z(y));wUv.push(x/168,j/7);
 if(i>0&&j>0){let a=8*i+j;wIdx.push(a,a-1,a-9,a-9,a-8,a)}
 }}
wat.setAttribute('position',new T.Float32BufferAttribute(wPos,3));wat.setAttribute('uv',new T.Float32BufferAttribute(wUv,2));wat.setIndex(wIdx);wat.computeVertexNormals();
const water=new T.Mesh(wat,new T.MeshPhongMaterial({map:waterT,specular:0x97decb,shininess:65,side:T.DoubleSide}));water.receiveShadow=true;world.add(water);
const position=(x,y,off=0)=>V(X(x),roofland(x,y)+off,Z(y));
function point(x,y,r=0,s=1){const g=makeGroup(world,X(x),roofland(x,y),Z(y),r,s);return g}
function bridge(){
 const g=point(497,354,-.5);g.position.y=.04;let b=new Batch();
 for(let i=-13;i<=13;i++){
 const z=i*.437;let h=.45-.0135*z*z;
 b.block(0,h,z,4.86,.25,.432,col(0xe4b884,rndf(.94,1.25)),'wood',[.027*z,0,0]);
 }
 for(let s of [-1,1]){
 for(let f of [-1,1])b.block(1.85*s,.02,2.85*f,.38,.49,6.02,0x704a2f,'wood',[f*.08,0,0]);
 for(let i=-2;i<=2;i++){
 const z=i*2.77,y=.45-.0135*z*z;
 b.cyl(s*2.27,y-.65,z,.161,3.97,0xb48d56,1,8,'wood');b.cyl(s*2.27,y+1.22,z,.184,.12,0x524342);b.cyl(s*2.27,y+1.317,z,.197,.103,0xa9834b);
 if(i<2){
 const zz=z+2.77,yy=.45-.0135*zz*zz;
 b.rod(V(s*2.26,y+.086,z),V(s*2.26,yy+1.033,zz),.084,0xa97844,6);for(let off of [.52,1.11])b.rod(V(s*2.27,y+off,z),V(s*2.27,yy+off,zz),.101,0x704323)
 }}}
 b.add(g)
}bridge();
function waterHeight(x,y){return (Math.abs(y-river(x))<44&&Math.abs(x-497)<49)?.56:roofland(x,y)}
