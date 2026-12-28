// Tailoring details, measured against Osman/front and its matching back.
// The sheath follows a gentle curve at the left hip. Digits are separate
// volumes with their own joints, not a mitten or painted silhouette.
function details(root,point,reach,key,n,robe,coat,trunk){
 const p=plate('osman'),S=skinMaker(root,p,point);
 const sign=n%2===0?1:-1;
 for(let side of [-1,1]){
  const x0=131*reach,arm=side*x0;
  const palm=[[475,0,13.5,14.5,29],[486,0,13.5,15,32],[499,-1,14.5,17,37],
   [508,0,15.5,19,39],[522,-1,15.5,19,41],[533,-1,14,17,40],[539,-1,10.5,14,39],[543,-1,.34,1,39]];
  S(side<0?'Sağ el':'Sol el',32,28,(a,v)=>{
   const h=tween(475,543,v),[dx,rx,rz,cz]=loftRow(palm,h);
   const x=dx+Math.sin(a)*side*rx,z=cz+Math.cos(a)*rz;
   const fx=946+x*.815,fy=lim(h,490,529),bx=1087-x*.76,by=lim(h+1,496,531);
   return [arm+side*x,h,z,fx,fy,bx,by,sm(1.04,1.8,Math.abs(a)),.98-.23*sm(.2,1,v)]
  },144,80);
  for(let j=0;j<5;j++){
   const thumb=j===4;
   const y0=thumb?502:522+(j-1.5)**2*1.8;
   const span=[45,48,45,39,40][j];
   S(['İşaret parmağı','Orta parmak','Yüzük parmağı','Serçe parmak','Başparmak'][j],12,17,(a,v)=>{
    const [dx,r,dz]=thumb?loftRow([[0,-6,6.2,50],[.31,-14,6.9,55],[.63,-17,5.9,57],[.84,-18,5.6,56],[.95,-18,4.7,55],[1,-17,.14,55]],v):
     loftRow([[0,-2,5,0],[.24,-1.3,4.6,1],[.51,-5,4.6,2],[.78,-11,4.1,3],[.89,-14,3.9,2],[.95,-15.6,3.7,1],[.985,-16.2,2.5,.5],[1,-16.4,.21,0]],v);
    const rot=side*Math.sin(a),r0=r*(j===3?.865:1);
    const y=y0+span*v+rot*r0*sm(.44,.83,v)*(thumb?.21:.69);
    const x=dx+(thumb?0:3.9+(j-1.5)*3.74)+rot*r0;
    const z=dz-7+(thumb?0:55-j*6.6)+Math.cos(a)*r0;
    const fx=thumb?924+rot*r0*.62:loftRow([[0,947],[.29,946],[.65,938],[1,927]],v)[0]+rot*r0*.83;
    return [arm+x*side,y,z,fx,thumb?526+v*22:537+v*34,0,0,0,.9+.08*Math.cos(a)-.04*j]
   },52,58)
  }
  const trousers=[[737,58,52,55],[795,65,53,56],[824,67,50,56],[839,67,46,51],[848,67,40,45],[853,67,33,39],[860,67,29,34]];
  const shift=side*sign*11;
  S('Şalvar',50,27,(a,v)=>{
   const y=tween(737,860,v),c=Math.cos(a),sn=Math.sin(a);
   const [xc,rx,rz]=loftRow(trousers,y),fold=(Math.sin(10*a+.036*y)*3+Math.cos(6*a-.05*y)*2)*Math.sin(pi*v);
   const x=side*xc+sn*(rx+fold),z=c*(rz+fold);
   return [x,y+sm(795,858,y)*Math.sin(3*a)*1.74,z+shift,839+side*sn*46,lim(y,812,844),1185-side*sn*42,lim(y,810,845),sm(1.12,2.01,Math.abs(a)),.93-.35*gauss(y-799,15)]
  },230,138);
  const boots=[
   [829,61,33,36,2],[849,61,33,36,1],[856,61,33,36,1],[864,62,32,36,1],
   [884,64,31,35,0],[910,66,27,31,-1],[920,66,26,30,-2],[926,66,27.5,31,1],
   [932,66,26,29,1],[939,67,25,29,2],[945,67,26,30,3],[954,68,26,32,4],[964,68,27,37,9],
   [976,69,27.5,54,23],[983,70,28,67,36],[991,71,28.5,73,41],[998,71,29,73.5,41],
   [1001,71,30,74,41],[1003,71,30,75,41],[1008,71,29,74,41],[1010,71,28,73,41]];
  S('Çizme · deri ve kösele',48,43,(a,v)=>{
   const y=tween(829,1010,v),c=Math.cos(a),sn=Math.sin(a);
   const [xc,rx,rz,zc]=loftRow(boots,y);
   const z=zc+c*rz;
   const wrinkle=gauss(y-937,27)*Math.cos(3*a+.5*y)*1.4;
   const x=side*(xc+5+z*.116)+sn*(rx+wrinkle)*.96;
   const fore=loftRow([[844,839,25],[869,847,24],[920,842,20],[953,843,20],[980,854,21],[1006,861,22]],y);
   return [x,y,z+shift,fore[0]+fore[1]*sn*side,lim(y,859,1009),1184-18*sn*side,lim(y,858,1007),sm(1.33,1.91,Math.abs(a)),y<1000?.96:.64]
  },260,210);
  S('Çizme tabanı',36,2,(a,v)=>{
   const z=41+Math.cos(a)*73*(1-v);
   return [side*(76+z*.116)+Math.sin(a)*27*(1-v),1010,z+shift]
  },0,0,{color:0x2d211c})
 }
 // Dark inner facing of cuffs and hem is recessed from the edge.
 S('Kaftan astarı',84,4,(a,v)=>{
  const [x,z]=trunk(a,802);
  return [x*(1-v),799-v*12+(robe.length||0),z*(1-v)]
 },0,0,{color:0x2c1d1b});
 if(key!=='osman'||n===0)return;
 S('Kemer kesesi',36,25,(a,v)=>{
  const y=tween(394,458,v),r=.95-.33*Math.pow(2*v-1,8);
  const x=-55+Math.sin(a)*27*r-.105*(y-410);
  const z=54+(x+56)*.58+14*Math.cos(a)*r;
  return [x,y,z,719+Math.sin(a)*19*r-4*v,399+58*v]
 },182,102);
 const bladeRows=[[344,66,1,12,69],[348,65,8,12,71],[355,68,10,12,72],[365,72,8,10,70],[399,84,8,10,69],
  [406,86,11,11,68],[439,91,11,11,69],[501,105,9,9,67],[581,125,9,9,60],[642,147,8,8,50],[674,163,5,6,42],[683,168,.7,.8,40]];
 S('Kılıç · kabza ve kın',32,84,(a,v)=>{
  const y=tween(344,683,v),[xc,r,w,zc]=loftRow(bladeRows,y);
  const x=xc-5+r*Math.sin(a),z=zc-9+w*Math.cos(a);
  return [x,y,z,779+xc+Math.sin(a)*r*.68,y]
 },130,410,{rough:.69,metal:.18});
 S('Balçak · tunç',32,8,(a,v)=>{
  const x=79+Math.sin(a)*25*(1-.12*Math.pow(2*v-1,6));
  return [x,402+v*6-(x-79)*.27,60+13*Math.cos(a),850+Math.sin(a)*8,402+v*4]
 },100,60,{rough:.58,metal:.38});
}
