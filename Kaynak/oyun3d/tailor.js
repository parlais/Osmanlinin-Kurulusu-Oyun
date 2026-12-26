// Tailored gallery figures. Coordinates in metres, with +Z toward the player.
// Each material is batched. The low detail character is used only at army scale.
function wardrobe(){
 if(mats.twilled)return;
 const keep=seed;seed=73119;
 const smooth=(id,t,roughness=.88,metalness=0)=>mats[id]=new T.MeshStandardMaterial({vertexColors:true,map:t,roughness,metalness,side:T.DoubleSide});
 smooth('twilled',tex('twilled',256,256,(c,w,h)=>{
  fill(c,'#efe8dc',w,h);
  for(let i=-w;i<w*2;i+=3){
   c.fillStyle='#513c221f';c.fillRect(i,0,.85,h);
   c.fillStyle='#855e4828';c.fillRect(0,i,w,1);
   c.strokeStyle='rgba(255,255,241,.32)';c.lineWidth=1.1;c.beginPath();c.moveTo(i,0);c.lineTo(i-h,h);c.stroke()
  }
  grain(c,w,h,25)
 }));
 smooth('hide',tex('hide',256,256,(c,w,h)=>{
  fill(c,'#e1ceb3',w,h);
  for(let i=0;i<2700;i++){
   let x=rnd()*w,y=rnd()*h;
   c.fillStyle=rnd()>.5?'#41260e0c':'#fff2cf20';
   c.beginPath();c.ellipse(x,y,rndf(3,15),rndf(1,7),rnd()*pi,0,tau);c.fill()
  }
  strokes(c,1250,w,h,.2,8);grain(c,w,h,32)
 }),.65);
 smooth('gold-thread',tex('gold-thread',384,48,(c,w,h)=>{
  fill(c,'#442614',w,h);c.lineWidth=2.4;c.strokeStyle='#e7b46d';
  for(let vy of [3,45]){c.fillStyle='#fac473';c.fillRect(0,vy-1,w,2.2)}
  for(let i=-1;i<9;i++){
   const x=48*i+24;c.beginPath();c.moveTo(x,5);c.lineTo(x+26,24);c.lineTo(x,43);c.lineTo(x-26,24);c.closePath();c.stroke();
   c.fillStyle='#ffe19f';c.beginPath();c.arc(x,24,4.5,0,tau);c.fill();
   c.beginPath();c.arc(x,24,10,0,tau);c.stroke();
  }
  grain(c,w,h,31)
 }),.63,.08);
 smooth('mail',tex('mail',256,256,(c,w,h)=>{
  fill(c,'#454440',w,h);
  for(let i=-1;i<15;i++)for(let j=-1;j<18;j++){
   let x=i*21.333+(j%2)*10.67,y=j*16;
   c.beginPath();c.ellipse(x,y,8.8,10.2,j%2?.41:-.41,0,tau);c.strokeStyle='#26272a';c.lineWidth=4.4;c.stroke();
   c.beginPath();c.ellipse(x,y,8.3,10,j%2?.41:-.41,pi*.75,tau+.7);c.strokeStyle='#cdc2aa';c.lineWidth=2.8;c.stroke();
   c.beginPath();c.ellipse(x,y,8.3,10,j%2?.41:-.41,pi*.93,pi*1.85);c.strokeStyle='#f5efde';c.lineWidth=1.45;c.stroke()
  }
  grain(c,w,h,10)
 }),.49,.19);
 smooth('iron',null,.43,.31);smooth('flesh',null,.88);
 smooth('apron',tex('apron',440,768,(c,w,h)=>c.drawImage(document.getElementById('smithArt'),292,340,440,740,0,0,w,h),false),.71);
 seed=keep
}
function tailor(name){
 wardrobe();
 const root=makeGroup(),body=makeGroup(root),head=makeGroup(body,0,1.612,.016),b=new Batch();
 root.name='Beylikten Cihana | '+name;body.name='Gövde ve giysi';head.name='Baş ve başlık';
 const scribe=name==='ayse',miller=name==='selma',smith=name==='ali',rider=name==='sinan',guide=name==='mihal',elder=name==='akca',archer=name==='konur';
 const woman=scribe||miller;
 let localSeed=574;const dice=()=>{localSeed=(Math.imul(1664525,localSeed)+1013904223)>>>0;return localSeed/4294967296};
 const shirt=scribe?0x254348:miller?0x883627:smith?0x84261f:rider?0x9e6030:guide?0x424651:elder?0x822e28:0x3e4936;
 const textile='twilled',coatTint=shirt;
 const lining=scribe?0xe8d3ae:miller?0x644529:elder?0x6c6660:0x4a342a;
 const accent=scribe?0x873424:miller?0xc7af90:smith?0x683729:rider?0x344b43:elder?0x604737:guide?0x54402c:0x574033;
 const hair=elder?0xbbae98:guide?0x5a4c44:miller?0x776755:0x2c211b;
 const skin=woman?0xdca17d:smith?0xc38a62:guide?0xb88162:0xc48761;
 const leather=0x805336,edge=0x3b291f,brass=0xce994d,shiny=0xefd18e,steel=0x999993;
 const wide=smith?1.1:elder?1.07:miller?1.065:scribe?.9:1;
 const hgt=scribe?.976:miller?.953:archer?1.014:1;
 const mix=(x,y,u)=>x+(y-x)*u,blend=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t);
 const knots=(arr,t)=>{
  t=lim(t,0,1)*(arr.length-1);const j=Math.min(arr.length-2,Math.floor(t)),f=t-j;
  const a=arr[Math.max(j-1,0)],q=arr[j],v=arr[j+1],z=arr[Math.min(arr.length-1,j+2)];
  return q.map((r,i)=>.5*(2*r+(-a[i]+v[i])*f+(2*a[i]-5*r+4*v[i]-z[i])*f*f+(-a[i]+3*r-3*v[i]+z[i])*f*f*f))
 };
 function surface(nx,ny,fn,c,k='twilled',loop=false){
  const a=b.part(k),start=a.pos.length/3,p0=[],ix=[],verts=(nx+1)*(ny+1);
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   let u=i/nx,v=j/ny;
   let [p,s=1,tx=u,ty=v,cc=c]=fn(u,v);
   let value=col(cc,s);a.color.push(value.r,value.g,value.b);p0.push(p.x,p.y,p.z);a.uv.push(tx,ty);
   if(i===nx||j===ny)continue;
   let n=i+j*(nx+1),q=n+nx+1;ix.push(n,n+1,q,n+1,q+1,q)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p0,3));g.setIndex(ix);g.computeVertexNormals();
  let normals=g.getAttribute('normal');
  if(loop)for(let j=0;j<=ny;j++){
   let i=j*(nx+1),n=i+nx;
   let v=V().fromBufferAttribute(normals,i).add(V().fromBufferAttribute(normals,n)).normalize();
   normals.setXYZ(i,v.x,v.y,v.z);normals.setXYZ(n,v.x,v.y,v.z);
  }
  for(let i=0;i<verts;i++){
   a.pos.push(p0[3*i],p0[3*i+1],p0[3*i+2]);a.normal.push(normals.getX(i),normals.getY(i),normals.getZ(i))
  }
  for(let i of ix)a.idx.push(start+i);g.dispose()
 }
 const ell=(x,y,z,a,d,e,c,rot=null,k='flesh',n=15)=>b.put(ball(n,Math.max(6,Math.floor(n*.68))),x,y,z,a,d,e,c,k,rot,.17,1.35,1.3);
 const dot=(p,r,c,k='iron')=>ell(p.x,p.y,p.z,r,r,r,c,null,k,7);
 function pipe(points,rad,c,k='plain',factor=1,n=6,segments=0){
  let path=points.map(p=>Array.isArray(p)?V(...p):p),track=new T.CatmullRomCurve3(path);
  let steps=segments||Math.max(4,(path.length-1)*3),g=new T.TubeGeometry(track,steps,rad,n,false);
  if(factor!==1){
   let pos=g.getAttribute('position');
   for(let j=1;j<=steps;j++){
    let t=j/steps,p=track.getPointAt(t);
    for(let i=0;i<=n;i++){let id=j*(n+1)+i;let v=V().fromBufferAttribute(pos,id).lerp(p,t*(1-factor));pos.setXYZ(id,v.x,v.y,v.z)}
   }
   g.computeVertexNormals()
  }
  b.put(g,0,0,0,1,1,1,c,k,null,.06,1,1);g.dispose()
 }
 // Closed draped surface. Rings specify y, half width, depth, horizontal and forward offset.
 function drape(rows,c,k='twilled',fold=0,n=40,turn=0,tilt=0,opts={}){
  let h0=rows[0][0],h1=rows.at(-1)[0],amp=opts.flare||.003;
  let wave=opts.wave||9;
  function points(u,v){
   const [y,r,d,x=0,z=0]=knots(rows,v);
   const a=(u-.5)*tau+turn;
   const ripple=fold*(Math.sin(wave*a+.6*v)+.47*Math.sin(a*(wave+4)-1.37*v)+.31*Math.sin(a*(wave*2+3)+v*2.5));
   const line=1+ripple+(fold?.014*Math.sin(28*v+.25*Math.sin(a*8)):0);
   const crease=1+lim(ripple*2.6,-.24,.12)+.032*Math.cos(v*22+a*4);
   return [V(x+Math.sin(a)*r*line,y+Math.min(1,Math.abs(r)*16)*(amp*(.65*Math.sin(5*a+v*3)+.48*Math.sin(7*a+v*4))+tilt*Math.sin(a)),z+Math.cos(a)*d*line),crease*(.87+.13*sm(0,.25,v)),u*(opts.kx||Math.max(1,r*16)),(y-h0)/(h1-h0)*(opts.ky||Math.max(1,Math.abs(h1-h0)*3.8))]
  }
  const m=opts.seg||Math.max(4,(rows.length-1)*3);
  surface(n,m,points,c,k,true);return points
 }
 function strip(path,w,c,k='hide',freq=1){
  const q=path.map(p=>Array.isArray(p)?V(...p):p);
  const curve=new T.CatmullRomCurve3(q);
  const point=(u,v)=>{
   let p=curve.getPointAt(v),n=curve.getTangentAt(v);
   const side=V(n.y,-n.x,0).normalize();
   return [p.addScaledVector(side,(u-.5)*w),.92+.08*Math.sin(pi*u),v*freq,u]
  };
  surface(4,Math.max(7,3*q.length),point,c,k);return point
 }
 function trimLine(points,c=shiny,r=.0019,k='iron'){
  pipe(points,r,c,k,1,5)
 }
 function stitch(points,offset=.0022,step=12){
  const a=new T.CatmullRomCurve3(points.map(p=>Array.isArray(p)?V(...p):p));
  for(let i=0;i<step;i++){
   let o=V(0,0,offset);b.rod(a.getPoint((i+.15)/step).add(o),a.getPoint((i+.74)/step).add(o),.0011,0xd6ad72,4)
  }
 }
 function snap(f,u,v,d=.001){
  const p=f(u,v)[0];p.z+=d;return p
 }
 // Broadcast only the reference portion that corresponds to this face in an exported model.
 const faceData={
  ayse:[272,228,63,441],selma:[779,211,67,435],sinan:[1292,213,63,472],
  mihal:[268,723,63,989],akca:[774,709,65,1024],konur:[1288,728,64,979],ali:[517,124,28,246]
 };
 const [cx,cy,half,chin]=faceData[name],img=document.getElementById(smith?'smithArt':'faceArt');
 const texid='face-'+name;
 if(!mats[texid]){
  const span=half*5.28,yStart=cy-half*2.82,h=chin-yStart;
  const t=tex(texid,384,448,(ctx,w,hh)=>ctx.drawImage(img,cx-span*.5,yStart,span,h,0,0,w,hh),false);
  mats[texid]=new T.MeshStandardMaterial({map:t,side:T.DoubleSide,vertexColors:true,roughness:.925});
 }
 const jaw=woman?.108:elder?.146:guide?.133:.129;
 const fwide=woman?(miller?1.034:.977):smith?1.045:1;
 // Skull profiles from chin to crown. Each section controls the jaw, brow ridge, temples and back.
 const skull=[
  [-jaw,.006,.062,.044],[-jaw+.007,.026,.089,.035],[-jaw+.018,.046,.094,.015],
  [-.076,.065,.093,-.039],[-.051,.071,.095,-.081],[-.025,.075,.092,-.101],
  [0,.076,.09,-.105],[.021,.077,.095,-.106],[.048,.076,.09,-.102],[.077,.066,.073,-.086],
  [.098,.045,.05,-.06],[.108,.018,.023,-.028],[.11,.001,0,-.004]
 ];
 function ga(x,y){return Math.exp(-x*x-y*y)}
 function derm(u,v){
  let [y,w,front,back]=knots(skull,v),a=(u-.5)*tau,wc=Math.cos(a),x=w*Math.sin(a),dx=Math.abs(x);
  let z=(front+back)/2+(front-back)/2*wc;
  const weight=sm(.05,.69,wc);
  if(weight>0){
   z+=weight*(
    .012*ga((dx-.046)/.019,(y+.023)/.021)-
    .006*ga((dx-.032)/.016,(y-.003)/.008)+
    .005*ga((dx-.037)/.022,(y-.015)/.009)+
    .014*ga(x/.011,(y+.019)/.025)+
    .011*ga(x/.013,(y+.034)/.01)+
    .009*ga((dx-.012)/.006,(y+.037)/.006)+
    .0045*ga(x/.028,(y+.06)/.009)-
    .002*ga(x/.025,(y+.073)/.006)+
    .004*ga(x/.025,(y+.089)/.014)
   );
  }
  let tx=.5+x/.1665;
  const scale=half*2.82+chin-cy;
  let ty=1-(half*2.82-y*(y<0?(chin-cy)/jaw:half/.0318))/scale;
  let tone=blend(hair,0xfffcf8,sm(-.09,.29,wc));
  if(woman)tone=blend(0x70432f,0xffffff,sm(-.17,.18,wc));
  return [V(x*fwide,y,z),.965,lim(tx,.032,.968),lim(ty,.01,.998),tone]
 }
 surface(96,66,derm,0xffffff,texid,true);
 // Separate ears and neck keep the profile dimensional when turned.
 for(let s of [-1,1]){
  ell(.076*s,-.023,-.001,.0115,.031,.018,skin,[.23,0,-s*.16]);
  ell(.082*s,-.021,.006,.005,.019,.012,col(skin,.71),[.2,0,-s*.08]);
  pipe([[.079*s,-.041,.009],[.087*s,-.016,.009],[.085*s,.004,.002],[.08*s,.004,-.01]],.0029,col(skin,1.16),'flesh',.62)
 }
 if(!woman){
  ell(0,.017,-.071,.081,.085,.052,hair,null,'twilled',21);
  for(let i=0;i<23;i++){
   let a=1.455+i*(tau-2*1.455)/22;
   let x=Math.sin(a),z=Math.cos(a),fill=elder?.6:1;
   ell(.074*x,-.027,-.014+.092*z,.012+dice()*.009,.046+fill*dice()*.027,.019,col(hair,.75+dice()*.57),[.15,a,.17*Math.sin(i*1.22)],'twilled',9);
  }
  for(let i=0;i<56;i++){
   let u=.326+.348*i/55,v=.118+.124*Math.pow((i-27.5)/27.5,2);
   let p=derm(u,v)[0],q=derm(u*.92+.04,v-.057)[0],end=derm(u*.86+.07,v-.1)[0];
   let q2=q.clone().add(V(0,-.003,dice()*.004));
   pipe([p,q2,end],.00104,col(hair,.84+dice()*.78),'twilled',.092,4,4)
  }
 }

 // The headwear changes the silhouette at normal map scale.
 if(smith){
  drape([[.034,.083,.102,0,-.009],[.048,.088,.107,0,-.009],[.097,.082,.099,0,-.011],[.126,.071,.084,0,-.013],[.143,.044,.052,0,-.015],[.151,.0004,.0005,0,-.012]],0x8e271b,'twilled',.017,52,0,.008);
  drape([[.033,.086,.107],[.04,.091,.109],[.071,.089,.109],[.076,.085,.106]],0x513123,'hide',.004,48,0,.007);
  drape([[.05,.092,.11],[.059,.091,.111]],0xffd289,'gold-thread',0,64,0,.007,{kx:4,ky:1});
 }else if(woman){
  const veil=scribe?0xc28d3f:0xe2c9a4;
  const draped=(u,v)=>{
   let a=(.839+.065*v)+u*(tau-2*(.839+.065*v));
   let [y,w,d,z]=knots([[-.331,.149,.121,-.071],[-.234,.142,.14,-.062],[-.144,.125,.139,-.043],[-.041,.112,.133,-.029],[.047,.106,.127,-.021],[.092,.082,.101,-.014],[.12,.056,.069,-.012],[.132,.015,.022,-.01],[.138,.0001,.0005,0]],v);
   let fold=1+.068*Math.cos(a*13+.6*v)*sm(.48,.08,v);
   return [V(w*Math.sin(a)*fold,y+.011*(1-v)*Math.cos(a*9),z+d*Math.cos(a)*fold),.89+.1*Math.cos(a*12),u*2,v*2.4]
  };
  surface(53,24,draped,veil);
  for(let s of [-1,1]){
   let p=Array.from({length:17},(_,i)=>draped(s===1?.003:.997,i/16)[0]);pipe(p,.0042,scribe?0xa16e32:0xbe946e,'twilled');
   if(scribe){
    b.ring(s*.08,-.059,.024,.012,.0024,brass,[0,0,0],12);
    ell(s*.08,-.079,.024,.008,.013,.005,brass,null,'iron',9);
    ell(s*.08,-.094,.024,.004,.005,.004,0xffefd2,null,'iron',8);
   }
  }
  for(let i=0;i<4;i++){
   const kk=i===3?veil:scribe?0x245055:0x9e907b;
   drape([[.044+i*.016,.084-i*.003,.101-i*.003],[.051+i*.016,.091-i*.002,.106-i*.002],[.069+i*.016,.082-i*.003,.099-i*.002],[.096+i*.013,.041,.052],[.105+i*.013,.001,.001]],kk,'twilled',.008,52,0,.009*Math.cos(i),{seg:14})
  }
 }else if(guide||archer){
  drape([[.03,.088,.108],[.077,.096,.113],[.116,.081,.098],[.148,.046,.064],[.164,.003,.003]],guide?0x535457:0x754233,'twilled',.021);
  for(let i=0;i<84;i++){
   let a=i*tau/84,h=.028+dice()*.017,c=col(0x694b33,.67+dice()*.74);
   ell(.091*Math.sin(a),.083+.004*Math.sin(a*4),.11*Math.cos(a),.016,h,.017,c,[0,a,.23-.5*dice()],'twilled',7);
   if(i%2===0)pipe([[.09*Math.sin(a),.054,.107*Math.cos(a)],[.109*Math.sin(a),.082,.129*Math.cos(a)],[.105*Math.sin(a+.07),.123+dice()*.01,.119*Math.cos(a+.07)]],.005,col(0x8e6848,.76+dice()*.53),'twilled',.09,4,5)
  }
 }else if(elder){
  const shell=drape([[.028,.087,.108],[.059,.088,.109],[.091,.078,.099],[.121,.057,.071],[.153,.013,.018],[.18,.002,.002]],0xbabab3,'iron',0,64);
  drape([[.023,.091,.11],[.049,.089,.111]],0xe3be81,'gold-thread',0,64,0,0,{kx:2.9,ky:1});
  for(let i=0;i<6;i++){
   let a=i/6;const path=Array.from({length:12},(_,j)=>shell(a,.14+j*.072)[0]);
   pipe(path,.0038,0xe1b470,'iron',.79)
  }
  surface(46,16,(u,v)=>{
   let a=.771+u*(tau-1.542),w=.103-.011*v+.095*Math.pow(1-v,6);
   return [V(Math.sin(a)*w,-.206+.261*v,.014+Math.cos(a)*(w+.008)),.9+Math.sin(15*a)*.06,u*3.8,v*1.5]
  },0xe0e0db,'mail')
 }else if(rider){
  drape([[.041,.091,.112],[.132,.086,.097],[.165,.057,.062],[.17,.001,.001]],0x32443b,'twilled',.013);
  for(let i=0;i<4;i++){
   let off=.026+i*.016,r=.107+(i<2?.005:0);
   drape([[.009+off,r-.01,.11],[.023+off,r,.129],[.052+off,r,.132],[.073+off,r-.022,.106]],col(0xebd8b7,1-.074*(i%3)),'twilled',.012,48,0,(i%2?1:-1)*.011,{ky:1,kx:3.2})
  }
 }
 b.add(head,true);head.rotation.y=smith?-.08:-.135;head.rotation.x=.014;head.scale.set(1.043,1.008,1.01);
 drape([[1.385,.09,.081],[1.474,.069,.067],[1.55,.061,.065],[1.61,.068,.07]],skin,'flesh',0,32);
 // Loose tunic pulled in by the belt. The skirt follows the hips and flares out.
 const hem=scribe?.184:miller?.198:guide?.381:rider?.41:elder?.422:smith?.501:.622;
 function uniform(hem,scale,finish,c,k='twilled'){
  return drape([[hem,(woman?.281:.239)*wide*scale,.19*scale],[hem+.04,(woman?.275:.236)*wide*scale,.186*scale],[.79,.205*wide*scale,.15*scale],[.946,.179*wide*scale,.129*scale],[finish,.17*wide*scale,.126*scale]],c,k,.042,72,0,-.006,{flare:.01,kx:4.4,ky:3.6,wave:13});
 }
 if(!smith)uniform(hem-.059,.925,.981,lining,elder?'mail':'twilled');
 const cloak=uniform(hem,1,.993,coatTint,textile);
 const chest=drape([[.895,.172*wide,.133,0,0],[.971,.162*wide,.119,0,0],[1.018,.171*wide,.123,0,0],[1.045,.178*wide,.131,0,0],[1.099,.169*wide,.134,0,0],[1.185,.178*wide,.138,0,.002],[1.268,.189*wide,.136,0,.002],[1.34,.203*wide,.14,0,.003],[1.388,.213*wide,.115,0,0],[1.427,.189*wide,.086,0,0],[1.465,.104,.075,0,.007],[1.479,.065,.06,0,.01]],coatTint,textile,.017,56,0,.002,{flare:.008,kx:4.6,ky:2.27});
 const collar=[[-.121,1.457,.053],[-.093,1.432,.096],[-.051,1.391,.131],[.015,1.326,.146],[.081,1.252,.143]];
 if(!smith){
  surface(80,2,(u,v)=>{let a=cloak(u,.026+.147*v)[0];a.x*=1.008;a.z*=1.011;return [a,1,u*8,v]},0xffe3ab,'gold-thread',true);
  for(let s of [-1,1]){
   const path=Array.from({length:18},(_,i)=>snap(cloak,.508+s*(.031-i*.00132),i/17,.006));
   strip(path,.019,0xf0dcb4,'gold-thread',3.24);
  }
  if(!woman)strip(collar,.023,0xe0cc9c,'gold-thread',1.7)
 }
 if(!smith)strip([[-.005,1.015,.135],[.004,1.101,.147],[.012,1.217,.149],[.036,1.327,.151],[.081,1.403,.127],[.1,1.463,.047]],.024,0xf5daa4,'gold-thread',2.25);
 // Legs, slouch folds of the trousers and stitched boots. Different heel and toe profiles.
 for(let s of [-1,1]){
  const tx=s*(woman?.095:.122),tz=s>0?-.019:.031;
  const trousers=[[.274,.069,.074,tx,tz],[.315,.08,.077,tx,tz],[.34,.072,.076,tx,tz],[.361,.096,.112,tx,tz],[.401,.09,.095,tx-.012*s,tz],[.428,.102,.118,tx,tz],[.475,.112,.123,tx-.013*s,tz],[.55,.122,.126,tx-.019*s,tz],[.665,.116,.121,tx-.025*s,tz*.64],[.8,.107,.117,tx-.043*s,.01],[.947,.103,.103,s*.084,0],[.976,.05,.056,s*.08,0]];
  if(!woman){
   const cap=smith?hem-.012:hem-.06;
   const left=trousers.filter(row=>row[0]<cap);
   if(left.length<2)left.push([.304,.067,.065,tx,tz]);
   left.push([cap+.017,.077,.092,.112*s,tz*.46],[cap+.044,.066,.07,.101*s,.024],[cap+.065,.024,.023,.101*s,.018]);
   drape(left.map(([y,w,d,x,z],i)=>[y,w*.92,d*.92,x*.917,z*.714]),smith?0x433933:0x574434,'twilled',.039,40,0,s*.006,{wave:6,flare:.008});
  }
  const x=tx+.012*s,z=tz;let boot=0x5c3925;
  if(!woman){drape([[.02,.057,.082,x,z+.022],[.087,.056,.079,x,z+.014],[.101,.062,.083,x,z+.012],[.121,.053,.058,x,z+.002],[.142,.064,.068,x,z],[.169,.058,.061,x,z],[.183,.063,.072,x,z],[.201,.057,.061,x,z],[.264,.067,.069,tx,tz],[.315,.067,.077,tx,tz],[.326,.069,.077,tx,tz]],boot,'hide',.019,30,0,s*.006,{wave:6,flare:.007});
  drape([[.295,.07,.079,tx,tz],[.314,.072,.08,tx,tz],[.322,.069,.078,tx,tz]],0x724c32,'hide',0,28,0,.005);
  }
  const toe=(u,v)=>{
   let [y,rx,rz,dz]=knots([[.006,.055,.127,.063],[.017,.061,.133,.06],[.025,.061,.134,.06],[.039,.056,.132,.06],[.063,.056,.126,.058],[.088,.053,.088,.041],[.113,.049,.052,.012],[.126,.007,.013,.012]],v);
   let a=(u-.5)*tau,p=V(Math.sin(a)*rx,y,dz+Math.cos(a)*rz).applyAxisAngle(up,.247*s).add(V(x,0,z));
   return [p,1,u*1.5,v*1.3,v<.317?edge:boot]
  };
  surface(32,24,toe,boot,'hide',true);
  const top=Array.from({length:24},(_,j)=>toe(j/23,.309)[0]);
  pipe(top,.0028,0x986339,'hide',1,4);
  if(!woman)pipe([[x,.092,z+.109],[x,.152,z+.072],[tx,.244,tz+.071],[tx,.304,tz+.08]],.0025,0x90603c,'hide')
 }

 if(smith){
  // Curved leather apron. The upper, side and bottom seams share its surface profile.
  function apron(u,v,extra=0){
   const [y,w,z,drop,px,py]=knots([
    [.543,.224,.209,.123,202,1051],[.606,.222,.199,.126,195,995],
    [.81,.204,.177,.124,178,816],[.924,.185,.156,.123,16e1,712],
    [.99,.175,.145,.106,151,655],[1.043,.191,.163,.118,16e1,612],
    [1.135,.173,.157,.107,141,526],[1.231,.141,.162,.063,122,442],
    [1.338,.116,.155,.034,107,358]
   ],v);
   let uu=(u-.5)*2;
   const dz=.0041*Math.sin(uu*11+v*5)+.003*Math.sin(uu*21+v*3)+.0039*Math.cos(uu*3+v*42);
   return [V(uu*w,y+.009*Math.sin(uu*2.2+v*7),z+.007-(drop-.008)*uu*uu+dz+extra),
    .928+.05*Math.cos(uu*14+7*v),lim((523+px*uu-292)/440,.015,.985),lim(1-(py-340)/740,.011,.99)]
  }
  surface(52,36,apron,0xfff7f2,'apron');
  for(let s of [-1,1]){
   let path=Array.from({length:19},(_,i)=>apron(s===1?.985:.015,i/18,.003)[0]);
   pipe(path,.004,0x794427,'hide');stitch(path,.005,31);
   strip([[s*.076,1.47,.062],[s*.064,1.433,.102],[s*.03,1.408,.126],[s*.012,1.383,.144],[s*.01,1.33,.161]],.013,0xffcf8d,'gold-thread',.8);
   const strap=[[s*.103,1.265,.127],[s*.106,1.331,.136],[s*.1,1.405,.102],[s*.104,1.46,.036],[s*.102,1.459,-.044],[s*.114,1.422,-.094],[s*.127,1.289,-.118],[s*.15,1.113,-.102],[s*.179,.986,-.066]];
   strip(strap,.035,leather);
   b.ring(s*.105,1.326,.144,.0195,.0043,brass,[0,0,0],18);
   for(let p of [strap[0],strap[2]])dot(V(...p).add(V(0,0,.01)),.006,brass);
  }
  let cont=Array.from({length:23},(_,j)=>apron(j/22,.011,.003)[0]);pipe(cont,.0034,0x824728,'hide');
  for(let s of [-1,1]){
   pipe([[.074+s*.018,1.051,.151],[.076+s*.015,1.16,.143],[.077-s*.005,1.224,.152],[.08-s*.014,1.25,.151],[.079-s*.005,1.282,.155]],.0053,0x4b4b45,'iron',.61,8,12)
  }
  dot(V(.077,1.222,.153),.0068,steel);
  strip([[.041,1.186,.155],[.081,1.186,.165],[.112,1.187,.137]],.019,0x9a5732);
 }else if(scribe||miller){
  // Gathered shawl draped around both shoulders.
  const shawl=(u,v)=>{
   let a=(u-.5)*tau,loc=sm(.55,1,Math.cos(a)),low=scribe?.755:1.047;
   let t=1-v,rad=.105+.21*Math.pow(t,.61),rear=sm(-.2,-1,Math.cos(a));
   let h=1.502-t*(1.502-low)*(.21+rear*.78)+.012*Math.sin(a)*v;let zh=.108+.128*Math.pow(t,.48);
   return [V(Math.sin(a)*rad,h+.007*Math.cos(a*6),zh*Math.cos(a)),.91+.08*Math.cos(a*11+v*4),u*4,v*2.8]
  };
  surface(72,17,shawl,accent,'twilled',true);
  surface(72,3,(u,v)=>{let p=shawl(u,.041+.13*v)[0];p.z*=1.016;p.x*=1.012;return [p,1,u*6,v]},scribe?0xeec48e:0xf9ddab,'gold-thread',true)
 }else if(guide){
  if(guide)for(let i=0;i<98;i++){
   let a=tau*(.108+.784*(i/98));
   const x=Math.sin(a),z=Math.cos(a),len=.061+.055*dice();
   ell(.172*x,1.404+.012*dice(),.114*z,.054,len,.046,col(0x745438,.68+.62*dice()),[.37*z,.14,-.64*x],'twilled',10);
   pipe([[.163*x,1.456,.102*z],[.229*x,1.414,.15*z],[.282*x,1.414-len,.141*z]],.017,col(0x745032,.82+dice()*.84),'twilled',.06,4,5)
  }
 }
 const belt=drape([[.902,.182*wide,.154],[.917,.186*wide,.161],[.963,.187*wide,.161],[.978,.183*wide,.155]],rider?accent:0x5d3925,rider?'twilled':'hide',.008,60,0,-.009);
 if(!rider){
  trimLine([[-.04,.903,.164],[-.054,.917,.166],[-.049,.972,.167],[.046,.969,.168],[.045,.91,.168],[-.04,.903,.164]],brass,.006);
  pipe([[-.047,.942,.169],[-.015,.94,.171]],.0035,brass,'iron');
  for(let i=0;i<=6;i++){
   let p=snap(belt,.5+(i-3)*.032,.49,.003);
   if(i===2||i===3||i===4)continue;dot(p,.0049,edge,'hide');
  }
  for(let s of [-1,1]){
   let t=V(.121*s,.939,.135);
   b.block(t.x,t.y,t.z,.021,.089,.017,0x845032,'hide',[.04,s*.523,-.067],.02,.25,.4)
  }
 }else for(let i=0;i<3;i++)drape([[.881+.035*i,.185,.15],[.901+.034*i,.197,.161],[.935+.038*i,.184,.145]],accent,'twilled',.024,55,0,.027*(i%2===0?1:-1));
 const bag=scribe||guide||archer?-1:1;
 const bp=V(bag*.177*wide,.865,.103);
 ell(bp.x,bp.y,bp.z,.069,.077,.054,0x76452b,[0,bag*.57,.032],'hide',18);
 ell(bp.x+.019*bag,bp.y+.032,bp.z+.034,.064,.044,.025,0x96613d,[.1,bag*.57,.07],'hide',16);
 strip([[bp.x+bag*.036,.846,.159],[bp.x+bag*.03,.891,.169],[bp.x+bag*.019,.942,.143],[bp.x+bag*.006,.973,.098]],.024,0x7b4d2b);
 dot(V(bp.x+.037*bag,bp.y-.006,bp.z+.06),.008,brass);
 if(guide||elder||archer||rider){
  const sign=rider?-1:1;
  const path=[[.139*sign,1.461,.051],[.128*sign,1.402,.108],[.09*sign,1.332,.158],[-.046*sign,1.164,.17],[-.11*sign,1.065,.133],[-.16*sign,.963,.106]];
  strip(path,.039,0x724632);stitch(path,.005,26);
  if(archer)strip(path.map(([x,y,z])=>[-x,y,z-.012]),.035,0x633f29);
  b.block(.033*sign,1.25,.172,.052,.032,.014,brass,'iron',[0,0,-sign*.675],.03,.4,.4)
 }
 // Arms follow a shoulder-elbow-wrist curve. The grip and tool share the same point.
 function part(path,c,k='twilled',fold=.02,n=28){
  const end=path.length-1;
  surface(n,Math.max(8,end*3),(u,v)=>{
   let [x,y,z,r,d]=knots(path,v);let a=u*tau;
   const v0=knots(path,Math.max(0,v-.023)),v1=knots(path,Math.min(1,v+.023));
   const slope=V(v1[0]-v0[0],v1[1]-v0[1],v1[2]-v0[2]).normalize();
   let ax=V(1,0,0);if(Math.abs(slope.x)>.92)ax=V(0,1,0);
   let across=slope.clone().cross(ax).normalize(),ax2=across.clone().cross(slope).normalize();
   let wav=1+fold*(Math.sin(7*a+v*3)+.45*Math.sin(11*a+v*6));
   let p=V(x,y,z).addScaledVector(ax2,Math.cos(a)*r*wav).addScaledVector(across,-Math.sin(a)*d*wav);
   return [p,.95+.041*Math.sin(a*7+4*v),u*2,v*2]
  },c,k,true)
 }
 function shapeTube(p0,p1,values,c,k='twilled',fold=.024,n=28){
  const path=values.map(([t,w,d=w])=>[...p0.clone().lerp(p1,t).toArray(),w,d]);part(path,c,k,fold,n)
 }
 const freeHand=(p,s)=>{
  ell(p.x,p.y,p.z,.038,.055,.043,skin,[-.05,.12*s,-.09*s],'flesh',17);
  for(let j=0;j<4;j++){
   let q=p.clone().add(V(.006*s,-.029,(j-1.5)*.018)),q2=q.clone().add(V(-s*.006,-.032,.006)),q3=q.clone().add(V(-s*(.035+.006*Math.cos(j)),-.054-.009*Math.sin(j),.009));
   pipe([q,q2,q3],.0119,col(skin,.965-.055*(j%2)),'flesh',.72,8,5);
   dot(q3,.0079,skin,'flesh')
  }
  let f=p.clone().add(V(-s*.019,.021,.023));
  pipe([f,f.clone().add(V(-s*.01,-.02,.016)),f.clone().add(V(-s*.017,-.048,.026))],.0156,skin,'flesh',.64,9,6)
 };
 function grasp(p,s,tilt=false,r=.021){
  const R=new T.Quaternion().setFromAxisAngle(V(0,0,1),tilt?1.325:0);
  let ref=(x,y,z)=>V(x,y,z).applyQuaternion(R).add(p);
  let palm=ref(.019*s,.003,-.014);
  ell(palm.x,palm.y,palm.z,.036,.056,.042,skin,[.07,0,tilt?1.325:0],'flesh',16);
  for(let j=0;j<4;j++){
   let v=.035-j*.023;
   let pl=[ref(s*(r+.018),v,-.007),ref(s*(r+.014),v-.002,.017),ref(s*.01,v-.003,r+.011),ref(-s*.016,v-.007,r+.008)];
   pipe(pl,.0122,blend(0xb67149,skin,.83-.14*(j%2)),'flesh',.84,8,7);
   dot(pl[3],.009,skin,'flesh')
  }
  let pl=[ref(.014*s,.023,-.022),ref(-.02*s,.032,-.008),ref(-.023*s,.04,.019),ref(-.012*s,.022,r+.015)];
  pipe(pl,.0158,skin,'flesh',.77,9,6);dot(pl[3],.011,skin,'flesh')
 }
 const hands=[];
 for(let s of [-1,1]){
  const isLeft=s===-1;
  let start=V(s*.187*wide,1.36,0),elbow=V(s*(woman?.225:.249*wide),1.072,.045);
  let goal=V(s*(smith?.337:.269),.82,.148);
  if(smith&&isLeft)goal.set(-.341,.816,.211);
  if(woman)goal.set(s*.043,s>0?1.125:1.073,.24);
  if(guide&&!isLeft)goal.set(.085,1.15,.217);
  if(archer&&!isLeft)goal.set(.303,.83,.215);
  if((elder||rider)&&isLeft)goal.set(-.363,rider?1.193:1.224,.226);
  if(elder&&!isLeft)goal.set(.309,1.011,.267);
  if(rider&&!isLeft)goal.set(.149,.915,.159);
  hands.push(goal);
  let wrist=goal.clone().lerp(elbow,lim(.055/elbow.distanceTo(goal),.14,.31));
  const slip=smith?.083:.075;
  let k=elder?'mail':'twilled';
  shapeTube(start,elbow,[[-.235,.028,.042],[-.136,.068,.068],[.031,.092,.1],[.223,.088,.091],[.471,.078,.083],[.61,.078,.084],[.728,.082,.078],[.793,.071,.075],[.86,slip,.086],[.915,.074,.079],[1,.069,.071],[1.072,.035]],coatTint,textile,.035);
  ell(elbow.x,elbow.y,elbow.z,.07,.076,.079,smith?shirt:elder?0xf2e7d7:shirt,null,k);
  if(smith){
   shapeTube(elbow,wrist,[[-.03,.06,.06],[.134,.066,.069],[.31,.063,.064],[.49,.055,.053],[.714,.043,.046],[.927,.035,.039],[1.16,.034,.034]],skin,'flesh',.005);
   shapeTube(elbow,wrist,[[-.171,.075],[-.119,.088],[-.034,.081],[.037,.089],[.107,.085],[.159,.071],[.168,.052]],shirt,'twilled',.026);
  }else{
   let inner=miller||rider?0xd0b693:archer?0x77543b:elder?0xd8cbb5:shirt;
   shapeTube(elbow,wrist,[[-.14,.059],[-.01,.074],[.23,.072],[.34,.066],[.52,.072],[.638,.066],[.8,.062],[.91,.056],[1.02,.055],[1.033,.035]],inner,k,.036);
   let trim=elder||archer?leather:0xfce8c7;
   if(archer||miller||rider||elder){
    shapeTube(elbow,wrist,[[-.136,.081],[-.097,.094],[.004,.096],[.086,.093],[.101,.086],[.137,.081]],shirt,'twilled',.02,36);
    shapeTube(elbow,wrist,[[.066,.096],[.084,.096],[.14,.089],[.155,.084]],0xefcc95,'gold-thread',.008,36);
   }
   shapeTube(elbow,wrist,[[.789,.064],[.822,.069],[.95,.064],[.976,.062]],trim,elder||archer?'hide':'gold-thread',.011,34)
  }
  shapeTube(wrist,goal,[[-.14,.036],[.47,.034],[1,.027]],skin,'flesh',.002,14);
  if(smith&&isLeft)grasp(goal,-1,true,.019);
  else if((rider||elder)&&isLeft||guide&&!isLeft||archer&&!isLeft)grasp(goal,s,false,guide?.031:.018);
  else if(woman){
   ell(goal.x,goal.y,goal.z,.061,.034,.026,skin,[.045,0,.19*s],'flesh');
   for(let j=0;j<4;j++){
    let x=goal.x,y=goal.y+.022-.016*j,z=goal.z+.012;
    pipe([[x,y,z],[x-.039*s,y-.009,z+.012],[x-(.048+.015*Math.sin(j))*s,y-.025,z+.009]],.0092,skin,'flesh',.73,8,4)
   }
   ell(goal.x+s*.018,goal.y+.031,goal.z,.026,.012,.013,skin,[.03,0,-.32*s]);
  }else freeHand(goal,s)
 }

 const [left,right]=hands;
 if(smith){
  let headPoint=left.clone().add(V(.187,-.042,.026));
  let butt=left.clone().add(V(-.109,.024,-.015));
  b.rod(butt,headPoint,.019,0xedb67a,14,.96,'wood');
  const forward=V(.223,.975,.01);
  let faces=[[-.071,.026,.027],[-.067,.031,.031],[-.05,.031,.031],[-.014,.023,.024],[.015,.023,.024],[.056,.014,.023],[.061,.013,.022]];
  shapeTube(headPoint,headPoint.clone().add(forward),faces,0x5d5c56,'iron',0,4);
  b.block(headPoint.x-.014,headPoint.y-.064,headPoint.z,.055,.012,.052,0xaa9d85,'iron',[0,.078,-.22]);
  b.block(headPoint.x,headPoint.y,headPoint.z,.043,.052,.048,0x55514e,'iron',[0,.1,-.22])
 }else if(guide){
  const hand=right;let axis=V(.435,.885,0);
  b.rod(hand.clone().addScaledVector(axis,-.17),hand.clone().addScaledVector(axis,.162),.035,0xffdf9b,15,.99,'linen');
  b.rod(hand.clone().addScaledVector(axis,.041),hand.clone().addScaledVector(axis,.063),.036,0xa3412e,15);
  b.rod(hand.clone().addScaledVector(axis,.161),hand.clone().addScaledVector(axis,.163),.025,0x976839,15)
 }else if(elder){
  let lean=V(-.057,1,0).normalize();
  const point=left.clone().addScaledVector(lean,.364);
  b.rod(left.clone().addScaledVector(lean,-1.221),point,.0152,0xb77b49,10,.854,'wood');
  b.rod(point,point.clone().addScaledVector(lean,.202),.031,steel,5,.025,'iron');
  b.rod(point.clone().addScaledVector(lean,-.021),point,.018,brass,9,1,'iron');
  const shield=right.clone().add(V(.012,-.017,.091));
  for(let i=0;i<4;i++)b.cyl(shield.x,shield.y,shield.z+.013*i,[.29,.284,.261,.082][i],.025,[0x523a24,0xc49359,0x8a3326,0xdeae63][i],1,48,i===2?'hide':'iron',[pi/2,0,0]);
  ell(shield.x,shield.y,shield.z+.052,.069,.069,.049,0xdfb561,null,'iron',20);
  for(let i=0;i<22;i++){
   let a=tau*i/22;dot(shield.clone().add(V(.272*Math.sin(a),.272*Math.cos(a),.03)),.0058,0xefd08a,'iron')
  }
  for(let i=0;i<8;i++){
   let a=tau*i/8;const pt=(d,r=0)=>shield.clone().add(V(d*Math.sin(a+r),d*Math.cos(a+r),.039));
   trimLine([pt(.079),pt(.151,.067),pt(.175),pt(.151,-.067),pt(.127),pt(.238)],0xdbab52,.0021)
  }
 }else if(archer){
  let bows=[[-.335,-.238,.019],[-.321,-.188,.013],[-.254,-.132,.009],[-.12,-.093,.003],[0,0,0],[.079,.113,.003],[.104,.256,.021],[.111,.354,.019],[.152,.379,.023]].map(v=>V(...v).add(right));
  pipe(bows,.011,0xb56e40,'hide',.693,8);b.rod(bows[0],bows.at(-1),.00145,0xd3b875,5);
  b.rod(V(-.074,.984,-.169),V(-.206,1.418,-.188),.077,0x985634,11,.97,'hide');
  for(let j=0;j<8;j++){
   let p=V(-.261-.053*dice(),1.505+dice()*.103,-.197+dice()*.051);
   b.rod(V(-.163,1.156,-.175),p,.005,0xb07543,6);
   ell(p.x+.011,p.y-.022,p.z,.011,.036,.004,0xdad0ae,[0,0,.34],'twilled',6);
  }
 }else if(scribe){
  const center=V(.032,1.178,.184),turn=[-.074,.095,-.395];
  b.block(center.x,center.y,center.z,.172,.242,.048,0x59301a,'hide',turn,.18,.8,1.2);
  b.block(center.x,center.y,center.z+.019,.168,.226,.032,0xf8dfbb,'linen',turn,.1,1,1);
  b.block(center.x,center.y,center.z+.034,.176,.24,.009,0x824723,'hide',turn,.12,.8,1.2);
  b.block(.036,1.206,.224,.048,.048,.006,0xdfb05d,'iron',[-.074,.095,.394]);
 }else if(miller){
  surface(14,12,(u,v)=>{
   const p=cloak(.425+.156*u,.215+.765*v)[0];p.z=.177+.057*(1-v)-.125*(u-.5)**2;
   return [p,1,u*.29,v*.384]
  },0xffe3c2,'kilim');
  for(let i=0;i<28;i++){
   let st=V(-.092+.063*dice(),.935+.03*dice(),.211+.02*dice());
   let up=V(.029+.168*dice(),1.305+.118*dice(),.184+.03*dice());
   b.rod(st,up,.0036,0xd89c49,4);
   for(let j=0;j<4;j++){
    ell(up.x+.007*j,up.y+.014*j,up.z,.007,.016,.007,col(0xfaaf3c,.69+.68*dice()),[0,0,-.54+(j%2)*.35],'twilled',6)
   }
  }
 }else if(rider){
  let foot=V(-.405,.014,.226);
  pipe([foot,left,left.clone().add(V(.016,.14,-.005)),left.clone().add(V(.042,.173,-.003))],.016,0x95633c,'hide',1,9,16);
  dot(left.clone().add(V(.042,.173,-.003)),.021,0xb57946,'hide');
  ell(.234,.784,-.045,.123,.157,.123,0x724629,[0,.03,.27],'hide');
  ell(.249,.86,.013,.12,.089,.086,0x996642,[.21,.06,.25],'hide');
 }
 b.add(body,true);root.scale.setScalar(hgt);
 return root
}
