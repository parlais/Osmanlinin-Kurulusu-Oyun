// Y04. İlk iki yapı anlatıya dayalı canlandırmadır. Kubbesiz Orhan
// Camii, zâviye ve iki tabhâneli cami aynı kütleden türetilmemiştir.
import {stone,lightStone,baseStone,brick,slate,tile,oak,timber,boards,plaster,linen,rug,scarlet,iron,brass,black} from '../../geometri.mjs';
import {lime} from './ortak.mjs';
const {PI:pi,sin,cos}=Math;
export function yenisehir(k,p,h,a,f){
 const {at,face,box,panel,sphere,cyl,beam,rod,ring,rnd,pick}=k;
 function tent(x,z,scale,turn,open){
  at(x,0,z,turn,()=>{
   const N=24,levels=[[.049,2.47],[1.629,2.126],[2.286,1.467],[2.919,.511],[3.047,.261]];
   const q=(i,j,dr=0)=>{
    const [y,r]=levels[j];return [(r+dr)*sin(i*2*pi/N),y,(r+dr)*cos(i*2*pi/N)];
   };
   const pt=(i,t)=>[(2.503-.344*t)*sin(i*2*pi/N),.049+t*1.58,(2.503-.344*t)*cos(i*2*pi/N)];
   for(let i=0;i<N;i++){
    const slit=open&&(i===0||i===N-1);
    for(let j=slit?1:0;j<4;j++){
     face(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),linen,[[.03,.012],[.389,.012],[.389,.782],[.03,.782]],i%3?.966:1);
     if(i%3===0&&(!open||i!==0||j!==0))rod(q(i,j,.01),q(i,j+1,.02),.024,oak,5,.024,false);
    }
    if(slit)continue;
    for(const t of [.099,.683,.831])face(pt(i,t),pt(i+1,t),pt(i+1,t+.026),pt(i,t+.026),t<.2?boards:scarlet);
    for(let s of [-1,1]){
     const m=pt(i+.5,.768+s*.111);
     face(pt(i,.758),m,pt(i+.5,.768+s*.055),null,0xad6039);
     face(pt(i+1,.758),m,pt(i+.5,.768+s*.055),null,0xad6039);
    }
    if(i%3===0&&i!==0){
     const t=i*2*pi/N,X=2.715*sin(t),Z=2.715*cos(t);
     rod(q(i,1,.039),[X,.146,Z],.018,0x856034,5);
     cyl(X,.135,Z,.034,.282,oak,6);
    }
   }
   for(const j of [1,3])ring(0,levels[j][0],0,levels[j][1],.038,boards,24,4);
   cyl(0,3.045,0,.288,.073,oak,12,.101);
   cyl(0,.058,0,2.461,.092,rug,24);
   if(open){
    box(0,.821,.693,1.432,1.484,.069,black);
    box(0,.136,1.908,1.087,.029,1.928,rug);
    rod([-.747,1.676,2.079],[.747,1.676,2.079],.135,linen,10);
    for(const s of [-1,1]){
     ring(s*.541,1.678,2.079,.14,.023,timber,10,3,'yz');
     for(let j=0;j<4;j++)rod([s*(.464+.042*j),1.654,2.084],[s*(.572+.068*j),.056,2.46],.051,j%2?scarlet:linen,6,.074,false);
    }
   }
  },scale);
 }
 function storehouse(){
  at(1.092,0,-3.251,-.177,()=>{
   const w=3.609,d=2.793,y=1.744;
   for(const s of [-1,1])for(const t of [-1,1]){
    const x=s*1.528,z=t*1.094;
    box(x,.123,z,.442,.246,.438,baseStone);
    box(x,.997,z,.216,1.569,.215,oak);
    beam([x,.984,z],[x-s*.678,y,z],.143,timber);
   }
   box(0,y,0,w+.201,.239,d+.19,timber);
   box(0,y+.992,0,w,1.899,d,boards);
   h.both(0,0,w,d,L=>{
    for(let i=0;i<8;i++)box(0,y+.178+i*.224,.029,L,.063,.096,i%2?oak:boards);
    for(let t of [-1,1])box(t*(L/2-.054),y+.967,.016,.151,1.952,.157,oak);
   });
   p.door(0,y+.051,d/2+.046,1.036,1.556,true);
   p.roof(0,y+1.954,0,w+.586,d+.619,.94,.5,boards);
   for(let t of [-1,1])beam([t*.377,.062,2.278],[t*.377,y+.088,1.571],.098,oak);
   for(let i=0;i<6;i++)box(0,.198+i*.284,2.254-i*.118,.796,.077,.174,boards);
  });
 }
 function karargah(){
  tent(-2.796,1.664,1.17,.139,true);
  tent(2.518,1.271,.932,.327,false);
  storehouse();
  p.crate(1.721,.037,4.228,.921);
  p.crate(2.633,.04,4.156,.766);
  for(let i=0;i<3;i++)p.sack(.251+i*.394,.03,4.575-.401*(i%2),.774+.11*i);
 }
 function saray(){
  const w=5.152,d=5.067,H=3.019;
  for(const s of [-1,1])for(let t=-1;t<=1;t++){
   const x=s*2.324,z=t*2.293;
   box(x,.159,z,.532,.317,.528,baseStone);
   box(x,1.572,z,.246,2.939,.244,oak);
   for(let i of [-1,1])box(x,2.796+i*.098,z,.326,.133,.332,timber);
   beam([x,2.016,z],[x-s*.86,2.939,z],.17,oak);
   if(t)beam([x,2.016,z],[x,2.94,z-t*.796],.168,oak);
  }
  box(0,H,0,w+.163,.212,d+.151,oak);
  p.frame(0,H,0,w,d,2.996,plaster);
  h.both(0,0,w,d,(L,s,side)=>{
   if(side&&s===1){
    a.lattice(1.002,H+1.632,.039,.821,1.211);
    p.door(-1.585,H+.131,.022,.946,1.944);
   }else a.lattice(0,H+1.553,.043,1.109,1.294);
  });
  a.eaves(0,0,w,d,H+3.041);
  p.roof(0,H+3.039,0,w+1.133,d+1.118,1.418,.044);
  box(3.156,H,-1.546,1.36,.183,1.811,boards);
  for(let t of [-1,1]){
   const x=3.219+t*.506;
   box(x,1.467,-1.954,.148,2.947,.148,oak);
   beam([x,.124,3.252],[x,H-.101,-.689],.152,timber);
   beam([x,1.061,3.091],[x,H+.911,-.786],.107,oak);
   for(let j=0;j<=6;j++)box(x,.733+j*.484,3.084-j*.636,.084,1.014,.081,oak);
  }
  for(let j=0;j<12;j++)box(3.214,.212+j*.244,3.087-j*.333,1.088,.12,.358,boards);
  for(let j=0;j<5;j++)box(3.781,H+.397,-.737-j*.397,.077,.807,.084,oak);
  box(3.786,H+.843,-1.556,.124,.115,1.776,oak);
 }
 function ulu(){
  a.block(0,-1.255,8.652,8.39,4.088,{levels:[.328,.721]});
  a.windows(0,-1.255,8.652,8.39,4.088,{y:1.054,count:4,sides:4});
  a.eaves(0,-1.255,8.652,8.39,4.294);
  p.roof(0,4.194,-1.255,9.473,9.131,2.069,.071);
  a.minare(4.204,2.366,10.178,{foot:3.439,r:.392});
  a.entry(0,.216,2.953,1.91,2.992);
  box(0,.14,4.088,8.94,.281,2.773,lightStone);
  for(let j of [-3,-1,1,3]){
   const u=j*1.252;
   box(u,.443,5.06,.43,.362,.422,baseStone);
   box(u,1.726,5.06,.208,2.49,.204,oak);
   for(let t of [-1,1])beam([u,2.283,5.06],[u+t*.659,2.939,5.06],.122,timber);
   beam([u,2.238,5.06],[u,3.017,4.201],.15,oak);
   if(Math.abs(j)===1)h.archWindow(j*2.487,1.123,2.961,.683,1.065,brick,true,true);
  }
  box(0,3.026,5.064,8.833,.22,.243,timber);
  p.lean(0,3.107,4.172,9.117,2.868,.793,tile);
  h.steps(0,0,5.351,2.339,.284,2,.242);
 }
 function postinpus(){
  // Gerçek giriş açıklığı, duvar boyunca sedir ve batıdaki ocak.
  const w=5.18,z=.033;
  box(0,.16,z,w,.317,7.848,lightStone);
  box(0,2.279,-3.744,w,4.558,.385,stone);
  at(0,0,-3.951,pi,()=>{
   h.panes(0,1.174,.012,2,2.345,.639,1.183,brick,true);
   h.archWindow(0,3.052,.009,.661,.848,lightStone,true,true);
   for(let y of [.719,2.742,4.009])box(0,y,0,w+.069,.103,.113,brick);
  });
  for(const s of [-1,1]){
   box(s*2.337,2.286,z,.502,4.564,7.633,stone);
   a.block(s*4.005,-.151,3.277,5.53,3.215,{levels:[.253,.771]});
   a.dome(4.026*s,3.252,-.15,1.523,1.186,.161);
   h.archWindow(s*4.112,.821,2.621,.671,1.226,brick,true,true);
   at(s*5.651,0,-.153,s*pi/2,()=>h.panes(0,.854,.021,2,2.27,.711,1.112,brick,true));
   at(s*4.045,0,-2.95,pi,()=>h.archWindow(0,.825,0,.646,1.243,brick,true,true));
   box(s*1.627,.526,-.366,.81,.444,5.947,oak);
   box(s*1.639,.807,-.348,.844,.155,5.814,rug);
   for(let j=0;j<5;j++)box(s*1.906,1.019,-2.612+1.133*j,.277,.459,1.079,j%2?rug:scarlet);
   box(s*2.288,1.386,3.612,.588,2.613,.78,stone);
   box(s*2.293,2.606,3.616,.711,.182,.857,baseStone);
  }
  p.spandrel(0,2.645,3.612,4.267,1.732,.769,stone,true);
  p.arch(0,2.645,3.922,4.077,1.641,.246,.305,lightStone,false,true,12);
  box(0,4.719,0,5.323,.503,7.791,stone);
  box(0,4.785,0,5.372,.12,7.819,brick);
  a.dome(0,4.981,.091,2.686,2.053,.233,{n:20});
  box(0,.342,.162,2.395,.056,6.873,rug);
  p.door(0,.33,-3.514,1.216,2.087,true);
  h.steps(0,0,3.999,4.873,.329,2,.247);
 }
 function bali(){
  const z=-1.555;
  a.block(0,z,6.642,6.733,4.976,{levels:[.439,.778]});
  a.dome(0,5.003,z,3.109,2.369,.811,{n:20});
  for(let s of [-1,1]){
   a.block(s*4.498,-.694,2.837,4.914,3.644,{levels:[.359,.8]});
   a.dome(s*4.568,3.678,-.381,1.281,1.091,.203);
   at(s*5.922,0,-.712,s*pi/2,()=>h.panes(0,.984,.014,2,1.977,.663,1.157,brick,true));
   at(s*4.616,0,-3.156,pi,()=>h.archWindow(0,1.075,.009,.683,1.103,brick,true,true));
   h.panes(s*3.123,.924,1.843,2,2.854,.636,1.036,brick,true);
  }
  at(0,0,-4.946,pi,()=>h.panes(0,1.258,.04,3,1.734,.674,1.225,brick,true));
  a.minare(5.64,-2.598,10.345,{r:.422,foot:3.682});
  box(0,.096,3.352,12.273,.194,3.224,lightStone);
  for(let j of [-3,-1,1,3]){
   const u=j*1.837;
   box(u,1.523,4.451,.396,2.872,.417,lightStone);
   for(let s of [-1,1]){
    box(u,1.542+s*1.316,4.456,.565,.184,.58,baseStone);
    beam([u,2.869,4.457],[u+s*.747,3.382,4.457],.151,timber);
   }
   box(u,3.179,4.454,.17,.585,.2,oak);
  }
  box(0,3.388,4.458,12.359,.178,.234,oak);
  p.lean(0,3.436,3.298,12.687,3.266,.666,slate);
  for(let j=-8;j<=8;j++)beam([j*.764,3.457,4.911],[j*.764,4.096,1.69],.027,h.trim);
  a.entry(0,.202,1.942,1.666,2.763);
  h.steps(0,0,4.993,3.094,.203,2);
 }
 function planeTree(x,z){
  const colours=[0x5c6c30,0x7c883a,0x9a9549,0xa8a34f,0x788037];
  at(x,0,z,0,()=>{
   const trunk=[[0,0,0],[-.337,1.231,.17],[.065,2.366,.211],[-.118,3.744,.29],[.573,4.836,.193]];
   for(let j=0;j<trunk.length-1;j++)rod(trunk[j],trunk[j+1],.39-j*.065,oak,8,.328-j*.065);
   for(let i=0;i<8;i++){
    const t=pi*i/4;
    rod([.086,0,0],[.783*sin(t),.023,.783*cos(t)],.22,timber,6,.041);
    const u=i%3+2,n=trunk[u],X=n[0]+1.176*sin(t),Z=n[2]+1.31*cos(t),H=n[1]+1.649;
    rod(n,[X,H,Z],.146,oak,7,.067);
    for(let j of [-1,1]){
     const a=X+j*.397,b=H+.51+rnd()*.427,c=Z+rnd()*.49-.24;
     rod([X,H,Z],[a,b,c],.078,boards,6,.028);
     for(let t=0;t<3;t++)sphere(a+rnd()*.734-.367,b+rnd()*.538,c+rnd()*.681-.34,.614+rnd()*.329,.488+rnd()*.164,.551+rnd()*.279,pick(colours),6,4);
    }
   }
  });
 }
 function cinarli(){
  const x=1.445,z=-1.691;
  a.block(x,z,7.268,7.37,4.029,{levels:[.338,.748]});
  a.windows(x,z,7.268,7.37,4.016,{y:.931,count:3,sides:3});
  box(x,4.018,z,7.525,.179,7.607,slate);
  a.dome(x,4.118,z,3.205,1.868,.677,{gold:false,n:20});
  a.lantern(x,6.587,z,.641);
  a.minare(4.694,-4.609,10.478,{r:.395,foot:4.24});
  box(x,.123,3.511,7.423,.244,3.182,lightStone);
  a.porch(x,.245,4.762,6.866,3.141,3,{striped:true});
  for(let s of [-1,1]){
   at(x+s*3.44,.247,3.416,s*pi/2,()=>a.porch(0,0,0,2.64,3.138,1,{striped:true}));
   h.archWindow(x+s*2.166,1.071,2.017,.625,1.102,brick,true,true);
  }
  a.entry(x,.248,2.021,1.741,2.812);
  p.lean(x,3.461,3.51,7.675,3.481,.596,slate);
  h.steps(x,0,5.004,3.102,.248,2,.235);
  planeTree(-3.631,3.123);
 }
 return {karargah,saray,ulu,postinpus,bali,cinarli};
}
