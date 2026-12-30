// Y05. Niğbolu ve Varna farklı çevre çizgileri, arazi ve iç örgülerle kurulur.
// Turnu'nun dairesel donjonuna daha geç dış savunma dizisi eklenmez.
import {stone,baseStone,lightStone,tile,plaster,brick,oak,boards,timber,iron,umber,black} from '../../geometri.mjs';
const {PI:pi,hypot,sin,cos,ceil}=Math,tau=2*pi;
const earth={...baseStone,base:0x9f784c,tint:0xc3a675,size:2.5};
const lime={...stone,size:1.7};
const shade={...baseStone,size:1.8};
const shingle={...tile,size:1.2};
export function forts(k,p,h){
 const {box,face,panel,at,beam,cyl,rod,sphere,pick,rnd}=k;
 const sides=[-1,1];
 function rubble(x,z,s=1){
  // Etek ve yan sokaklarda iri taşları kuru otla kır.
  for(let i=0;i<7;i++){
   const X=x+(rnd()-.5)*s,Z=z+(rnd()-.5)*s,H=s*(.073+rnd()*.117);
   sphere(X,H*.356,Z,H*1.3,H,H*.92,pick([0x818040,0x777338,0xb8a276]),5,3)
  }
 }
 // İç yüzü açık burçlar, taş seğirdim, almaşık hatıl ve mazgallar.
 function tower(x,z,H,d,yaw,bands=true){
  at(x,0,z,yaw,()=>{
   const t=d*.52;
   box(0,H/2,0,d,H,d,lime);
   box(0,.19,0,d+.142,.42,d+.142,shade);
   if(bands)for(const f of [.32,.68])box(0,H*f,0,d+.04,.112,d+.04,brick);
   box(0,H-.13,0,d+.14,.15,d+.14,shade);
   box(0,H-.015,0,d+.112,.102,d+.112,boards);
   for(let i=0;i<4;i++)at(0,0,0,i*pi/2,()=>{
    box(0,H+.078,t-.049,d,.162,.209,lime);
    for(const f of [0,.4])box(d*f,H+.292,t-.061,.285,.343,.25,lime);
    box(0,H*.832,d*.5+.008,.083,H*.114,.028,black);
    box(.058,H*.829,d*.5+.017,.024,H*.126,.034,lightStone);
    if(i%2)box(0,H*.503,d*.5+.006,.087,H*.128,.027,umber);
   });
  })
 }
 function curtain([ax,az],[bx,bz],H,gate=false,bands=true,D=.54){
  const L=hypot(bx-ax,bz-az);
  at((ax+bx)/2,-.009,(az+bz)/2,Math.atan2(az-bz,bx-ax),()=>{
   const w=1.34;
   if(gate){
    const spring=1.116,rise=.588,top=spring+rise+.158;
    h.passage(0,0,w,D,spring,rise,lightStone,bands,lime);
    box(0,(H+top)/2,0,w,H-top,D,lime);
    for(const s of sides){
     box(s*(L+w)/4,H/2,0,(L-w)/2,H,D,lime);
     box(s*.601,.505,-.582,.079,1.014,.705,oak);
     for(const y of [.15,.813])box(s*.601,y,-.582,.108,.073,.714,iron);
     box(s*.862,.24,.075,.269,.479,D+.15,shade);
    }
    box(0,top+.224,.298,1.719,.12,.3,baseStone);
    for(const x of [-.674,0,.674])box(x,top+.118,.318,.124,.169,.187,stone);
    box(0,.037,0,w,.074,1.44,baseStone);
   }else box(0,H/2,0,L,H,D,lime);
   if(bands)box(0,H-.421,0,L,.103,D+.029,brick);
   box(0,H-.115,0,L,.171,D+.129,shade);
   box(0,H+.033,.156,L,.158,.242,lime);
   const n=ceil(L/.682);
   for(let i=1;i<n;i++)
    box(L*(i/n-.5),H+.229,.154,L/n*.553,.307,.272,lime);
  })
 }
 function circuit(loop,H,gate,bands=true,inner=false){
  for(let i=0;i<loop.length;i++){
   const a=loop[i],b=loop[(i+1)%loop.length];
   if(inner&&i===2)continue;
   curtain(a,b,H,i===gate,bands,inner?.34:.54);
   if(!inner||i<2)tower(a[0],a[1],H+(inner?.43:.96+rnd()*.69),inner?.974:1.32+rnd()*.328,Math.atan2(a[1]-b[1],b[0]-a[0]),bands)
  }
 }
 // Kırma çatı, saçak ve ahşap çatkıyla küçük sokak evleri.
 function house(x,z,w,d,H,yaw,storey=false){
  at(x,0,z,yaw,()=>{
   const a=w*.5,b=d*.5,t=H+.379+d*.077;
   box(0,H*.5,0,w,H,d,storey?plaster:lime);
   box(0,.09,0,w+.074,.194,d+.073,shade);
   if(storey){
    box(0,H*.489,0,w+.083,.085,d+.083,timber);
    for(let s of sides)for(let f of sides)box(s*a,H*.744,f*b,.086,H*.511,.086,timber);
   }
   for(let s of sides){
    at(0,0,0,s>0?0:pi,()=>{
     for(let j=-1;j<=1;j++)box(j*w*.32,H*.72,b+.006,.198,.317,.044,umber);
     box(-w*.187,.327,b+.002,.364,.67,.063,oak);
    });
    for(let u of [-.19,.19])box(s*a,H*.665,d*u,.033,.336,.214,umber);
   }
   box(0,H-.027,0,w+.164,.119,d+.196,timber);
   const A=a+.126,B=b+.115,R=w*.217,f=[-R,t,0],g=[R,t,0];
   for(const s of sides){
    panel([-A,H,s*B],[A,H,s*B],g,f,shingle);
    face([s*A,H,-B],[s*A,H,B],s>0?g:f,null,shingle,[[0,0],[1,0],[.5,.76]]);
    for(const v of sides)beam([s*A,H,v*B],[s*R,t,0],.057,0x963b1e);
   }
   beam(f,g,.094,0xb84c2b);
  })
 }
 function cliff(loop){
  const rows=[[],[],[],[]],colors=[0xaa8b65,0x917860,0xa6937b,0xc7b28f,0x716052,0x83705a];
  for(let j=0;j<loop.length;j++){
   const [x,z]=loop[j],[u,v]=loop[(j+1)%loop.length],n=ceil(hypot(x-u,z-v)/.649);
   for(let i=0;i<n;i++){
    const a=x+(u-x)*i/n,b=z+(v-z)*i/n;
    const ring=(r,y)=>[a*(1+r/hypot(a,b)),y,b*(1+r/hypot(a,b))];
    rows[0].push(ring(1.95+rnd()*.331,-3.45));
    rows[1].push(ring(1.32+rnd()*.595,-2.29+rnd()*.89));
    rows[2].push(ring(.68+rnd()*.711,-.86+rnd()*.615));
    rows[3].push(ring(.619+rnd()*.15,-.057+rnd()*.05));
   }
  }
  for(let i=0;i<rows[0].length;i++){
   const j=(i+1)%rows[0].length;
   face([0,.016,0],rows[3][j],rows[3][i],null,earth);
   face([0,-3.45,0],rows[0][i],rows[0][j],null,0x554533);
   for(let q=0;q<3;q++){
    const a=rows[q][i],b=rows[q][j],c=rows[q+1][j],d=rows[q+1][i];
    face(a,b,c,null,pick(colors));face(a,c,d,null,q===2&&rnd()>.63?0x868042:pick(colors));
    if(q>0&&rnd()>.764){
     const [x,y,z]=a;sphere(x,y,z,.272,.19,.295,pick([0x70713c,0x858441,0x96904a]),5,3)
    }
   }
  }
 }
 function nikopol(){
  const loop=[[-7.53,2.95],[-1.28,4.6],[3.11,6.34],[7.45,3.28],[6.89,-2.61],[-2.74,-6.33],[-6.32,-3.37]];
  cliff(loop);
  circuit(loop,2.96,1);
  house(-2.7,-2.52,4.05,2.57,2.11,-.39,true);
  house(2.821,-1.266,2.99,2.064,1.422,-.352);
  house(-3.964,1.223,2.622,1.85,1.311,-.242);
  // Çarşı kapısından yükselen yol ve su kuyusu.
  const path=[[.223,.037,5.338],[1.388,.037,5.836],[1.977,.038,3.643],[1.193,.039,1.372],[.761,.04,.468],[-.452,.04,-.55],[-1.18,.041,-.419],[-1.325,.041,.139],[-.23,.039,1.132],[.82,.039,3.246]];
  for(let j=0;j<path.length;j++)face(path[j],path[(j+1)%path.length],[.965,.042,1.941],null,baseStone);
  for(let i=0;i<10;i++){
   const x=.664+rnd()*.603,z=2.168+i*.283;
   box(x,.048,z,.243+rnd()*.124,.032,.146,shade,-.314+rnd()*.286)
  }
  cyl(2.849,.176,1.827,.574,.352,stone,10);
  cyl(2.849,.359,1.827,.419,.049,0x4a3421,10);
  for(const s of sides)box(2.849+s*.495,.738,1.827,.075,.993,.075,oak);
  box(2.849,1.229,1.827,1.198,.091,.097,timber);
  for(const [x,z] of [[-5.75,-1.44],[5.22,2.911],[1.62,-3.11]])p.crate(x,.018,z,.55);
  for(const [x,z] of [[-4.7,2.887],[-5.803,-.21],[2.359,4.69],[5.044,.675],[-3.56,-4.55]])rubble(x,z,.936);
  for(const x of [-2.097,-1.53])p.barrel(x,.008,2.266,.625);
  p.sack(-1.56,.016,1.864,.456);
  h.cypress(-.493,.014,-3.583,.74);h.cypress(5.399,.017,-1.862,.738);
  // Merdiven içeriden kuzey duvarına ve seğirdime ulaşır.
  at(.919,.017,-4.848,-.371,()=>h.steps(0,0,0,.828,2.816,12,.169,shade))
 }
 function varna(){
  const loop=[[-7.83,6.826],[-.397,8.482],[6.012,4.96],[8.214,-.836],[5.899,-5.912],[-.7,-7.752],[-7.69,-8.606],[-7.991,-1.59]];
  for(let i=0;i<loop.length;i++){
   const [x,z]=loop[i],[a,b]=loop[(i+1)%loop.length];
   face([x,0,z],[a,0,b],[0,0,0],null,earth);
   panel([x,-.115,z],[a,-.115,b],[a,0,b],[x,0,z],shade);
   face([x,-.115,z],[a,-.115,b],[0,-.115,0],null,0x6d5332)
  }
  circuit(loop,2.228,0,false);
  // Batıdaki iç kale ana sura dayanır. Evler arasındaki kırık sokak boş bırakıldı.
  const rect=[[-4.156,2.36],[-4.124,-.708],[-7.681,-.641],[-7.638,2.316]];
  circuit(rect,2.116,0,false,true);
  house(-5.986,.793,1.673,1.222,1.413,.028,true);
  const rows=[
   [-5.495,4.618,2.402,1.512,1.502,-.177],[-1.719,5.419,2.102,1.67,1.004,-.21],
   [1.271,5.621,1.776,1.184,1.547,.474],[3.589,4.191,1.869,1.288,1.137,.482],
   [-1.365,2.857,2.184,1.452,1.589,-.165],[1.467,2.632,1.789,1.108,.937,.353],
   [4.591,1.495,2.481,1.772,1.342,.363],[-1.118,-.902,3.429,2.29,1.965,.078],
   [2.21,-.891,1.62,1.266,1.141,.158],[5.024,-1.689,2.734,1.565,1.804,.156],
   [-5.585,-2.583,2.513,1.518,1.528,-.101],[-5.435,-5.757,2.473,1.759,1.262,-.118],
   [-2.239,-5.09,2.317,1.452,1.357,-.167],[.935,-4.494,2.6,1.615,1.729,-.278],
   [3.958,-4.09,1.903,1.16,.891,-.273]
  ];
  for(const r of rows)house(...r,r[4]>1.45);
  for(const [x,z] of [[.784,.675],[-5.286,-3.632]])p.barrel(x,.009,z,.424);
  // Kapıdan ana eve dönen yol. İç kalenin geçidi ve ara sokaklar açıktır.
  const bends=[[-3.368,.026,7.656],[-3.141,.024,5.991],[-3.115,.024,3.398],[-3.04,.026,1.206],[-2.432,.027,.726],[-.989,.027,.467]];
  for(let i=1;i<bends.length;i++)beam(bends[i-1],bends[i],.701,baseStone,.023);
  for(const [x,z] of [[-6.858,5.657],[6.298,.11],[2.131,-2.787],[-.47,-6.485],[-4.14,4.124]])rubble(x,z,.72);
  h.cypress(6.692,.016,-1.722,.683);
  h.cypress(-6.913,.019,-4.201,.56);
  p.crate(-1.614,.008,1.106,.41);
  p.sack(-1.176,.011,1.052,.359);
 }
 function turnu(){
  const r=4.35,base=.797,res=48;
  const point=(rad,y,i,n=res)=>[rad*sin(i*tau/n),y,rad*cos(i*tau/n)];
  const berm=[];
  for(let i=0;i<res;i++)berm.push([
   point(4.27,.809,i),point(4.634+rnd()*.124,.772+rnd()*.082,i),
   point(5.419+rnd()*.136,.038+rnd()*.064,i),point(6.46+rnd()*.182,.013,i),
   point(7.127,.669+rnd()*.134,i),point(7.35,.721+rnd()*.092,i),point(7.35,0,i)
  ]);
  for(let i=0;i<res;i++){
   const a=berm[i],b=berm[(i+1)%res];
   face(a[6],b[6],[0,0,0],null,0x665036);
   for(let j=0;j<6;j++){
    const mat=j===2?0x64503b:j===4?0x88804a:j===1||j===3?earth:pick([0x907046,0x80753f,0xab8b58]);
    face(a[j],a[j+1],b[j+1],b[j],mat,undefined,.872+rnd()*.128)
   }
  }
  cyl(0,base+.827,0,r,1.664,lime,res,4.26);
  cyl(0,base+4.625,0,4.265,5.96,lime,res,4.106);
  for(let [y,rad] of [[1.462,4.303],[3.51,4.25],[5.346,4.186],[6.41,4.163]]){
   cyl(0,base+y,0,rad,.167,brick,res);
   cyl(0,base+y+.162,0,rad,.068,brick,res);
  }
  // İki katın mazgalları çevrede şaşırtmalı dizilir.
  for(let i=0;i<13;i++)for(let j=0;j<2;j++){
   if(!i&&!j)continue;
   at(0,base,0,tau*(i+j*.5)/13,()=>{
    const z=j?4.19:4.253;
    box(0,2.33+j*2.14,z,.132,.764,.085,black);
    box(.089,2.33+j*2.14,z+.031,.051,.794,.066,baseStone)
   })
  }
  cyl(0,base+5.943,0,4.164,.885,brick,res);
  for(const y of [5.495,6.354])cyl(0,base+y,0,4.227,.149,timber,res);
  for(let i=0;i<12;i++)at(0,base,0,tau*i/12,()=>{
   for(const s of sides){
    box(s*.374,5.928,4.17,.108,.915,.129,oak,-s*.085);
    beam([-.369,5.936+s*.388,4.201],[.369,5.936-s*.388,4.201],.086,s>0?timber:oak)
   }
  });
  // Saçak altındaki sığ tuğla kemerlerin altı dışarı taşar.
  for(let i=0;i<32;i++)at(0,base,0,tau*i/32,()=>{
   p.arch(0,6.822,4.147,.693,.338,.106,.238,brick,false,false,7);
   box(-.412,6.65,4.137,.147,.373,.215,brick,-pi/32)
  });
  cyl(0,base+7.426,0,4.278,.241,lime,res);
  cyl(0,base+7.562,0,4.294,.119,baseStone,res);
  const deck=base+7.639;
  // Kule damı gerçek bir tahta döşeme, siperin iç yüzü de örülü.
  for(let i=0;i<24;i++){
   const a=point(3.99,deck,i,24),b=point(3.99,deck,i+1,24);
   face(a,b,[0,deck,0],null,i%2?boards:oak,[[0,.01],[.263,.01],[.117,.994]]);
   const A=point(4.283,deck-.03,i,24),B=point(4.283,deck-.03,i+1,24);
   const upper=([x,,z])=>[x,deck+.588,z],inner=([x,,z])=>[x*.95,deck,z*.95];
   panel(A,B,upper(B),upper(A),lime);
   panel(inner(b),inner(a),upper(inner(a)),upper(inner(b)),lime);
   panel(upper(A),upper(B),upper(inner(b)),upper(inner(a)),lightStone)
  }
  for(let i=0;i<16;i++)at(0,deck,0,tau*i/16,()=>{
   box(0,.911,4.006,.955,.728,.562,lime);
   box(0,1.294,4.006,1.013,.106,.616,lightStone)
  });
  box(1.085,deck+.046,-1.526,1.36,.093,1.109,timber);
  for(let i=-2;i<=2;i++)box(1.085+i*.243,deck+.126,-1.526,.219,.081,.973,oak);
  for(const s of sides)box(1.085,deck+.191,-1.526+s*.336,1.224,.057,.079,iron);
  // Doğrudan ahşap sahanlığa oturan kapı ile hendeği aşan tabliye.
  p.door(0,base+1.139,4.249,1.033,1.728,false,true);
  box(0,base+1.109,4.829,1.517,.174,1.002,oak);
  for(let i=0;i<6;i++)box(0,base+1.213,4.42+i*.154,1.59,.094,.138,boards);
  for(let s of sides){
   box(s*.702,1.521,5.223,.144,2.47,.155,timber);
   box(s*.702,2.305,4.474,.109,.784,.109,timber);
   box(s*.702,2.657,4.853,.074,.072,.926,oak);
   beam([s*.62,1.984,5.254],[s*.62,.764,7.288],.155,timber);
   beam([s*.711,.915,5.197],[s*.711,1.797,5.632],.073,oak)
  }
  for(let i=0;i<11;i++){
   const f=i/10;
   box(0,2.042-f*1.198,5.305+f*1.964,1.455,.132,.194,i%3?boards:oak)
  }
 }
 return {'nikopol-castle':nikopol,'turnu-tower':turnu,'varna-castle':varna}
}
