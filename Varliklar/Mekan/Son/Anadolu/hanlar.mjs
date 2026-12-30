// S08 alt sıra, İncir Hanı ve Susuz Han. Yalnız ilkinde avluya ilişkin
// kazı ve restitüsyon verisi var. İkisinde de üst örtü oyun yorumudur.
import {stone,lightStone,baseStone,brick,tile,slate} from '../../geometri.mjs';
import {lime,ochre} from '../../Yeni/Anadolu/ortak.mjs';
import {lead} from './detay.mjs';
const {cos,PI:pi}=Math,halves=[-1,1];
export function hanlar(k,p,h,a,d){
 const {panel,face,at,box,beam,cyl,sphere}=k;
 function spur(x,y,z,w,H,D,kind=0){
  at(x,y,z,0,()=>{
   if(kind===2){
    cyl(0,H*.447,.148,w*.59,H*.894,stone,12,w*.539);
    cyl(0,H*.937,.148,w*.544,H*.111,lightStone,12,w*.465);
    return;
   }
   // İncir Hanı'nın doğu duvarında iki destek beş yüzlüdür.
   const profile=kind?
     [[-.5,-.272],[-.512,.672],[-.304,1],[.304,1],[.512,.672],[.5,-.272]]:
     [[-.5,-.272],[-.5,1],[.5,1],[.5,-.272]];
   const Q=(i,t,r,f)=>[w*profile[i][0]*r,H*t,D*profile[i][1]*f];
   const bands=[[0,1,1],[.079,1,1],[.081,.936,.965],[.367,.903,.855],[.396,.901,.844],[.914,.846,.688],[1,.805,.195]];
   for(let j=0;j<bands.length-1;j++)for(let i=0;i<profile.length-1;i++){
    const mat=[baseStone,lime,stone,ochre,stone,lightStone][j];
    panel(Q(i,...bands[j]),Q(i+1,...bands[j]),Q(i+1,...bands[j+1]),Q(i,...bands[j+1]),mat);
   }
   for(let i=0;i<profile.length-1;i++)face(Q(i,...bands[6]),Q(i+1,...bands[6]),[0,H,-D*.221],null,lime);
  });
 }
 function incir(){
  // E. Daş restitüsyonu, Çakmak s. 609 şekil 2. 1 px ≈ 0,0362 sahne
  // birimi, ortak duvar merkezi z=0. Kışlığın dış duvarı avludan dardır.
  const W=7.827,H=4.443,z=-4.721,D=9.828;
  a.block(0,z,W,D,H,{levels:[.255,.57,.609]});
  a.roof(0,H+.023,z,8.071,10.082,.739,.199);
  d.portal(-.047,.162,.187,3.017,4.229,'shell');
  at(0,0,-9.637,pi,()=>{
   for(const x of [-3.915,-1.169,1.169,3.915])spur(x,0,0,.678,H-.109,.521,Math.abs(x)>2?2:1);
   for(const x of [-2.637,0,2.637])h.archWindow(x,2.663,.029,.269,.944,baseStone);
  });
  for(const s of halves)at(s*W*.5,0,z,s*pi/2,()=>{
   for(let i=0;i<2;i++)spur(s*(1.593-i*3.388),0,0,.709,3.136,.631,s<0?0:2-i);
   for(let i=-2;i<=2;i++)h.archWindow(i*1.813,2.957,.041,.247,.817,ochre,false,false);
  });
  // Avlu döşemesi ile doğu ve batı cephelerinin dört dayanağı.
  box(0,.066,4.541,9.966,.132,9.574,lightStone);
  for(const s of halves){
   a.block(s*4.689,4.591,.619,9.792,2.587,{levels:[.367]});
   at(s*5,0,4.596,s*pi/2,()=>{
    for(const z of [-4.994,-1.438,1.863,4.981])spur(-s*z,0,0,.721,2.589,.447,s>0&&Math.abs(z)<2?1:0);
   });
   // Duvar ve kışlık arasında kalan kısa bağlantı.
   a.block(s*4.227,-.065,.846,.593,2.517,{levels:[.374]});
  }
  // Batı kanadı iki açık sıra. Sekiz açıklığın arasında yedişer ayak.
  for(const [x,H] of [[-2.134,1.741],[-3.259,2.044]])at(x,0,4.654,pi/2,()=>{
   a.porch(0,.136,0,8.975,H,8,{square:true,depth:.238,base:ochre});
  });
  at(-3.269,0,4.661,pi/2,()=>d.porchRoof(0,1.952,0,9.284,2.736,.664,tile));
  // Doğuda sekiz hücre. Bölmeler tam derinlikte devam eder, kapıda
  // gölgelik boşluğu bırakır. En güneydeki avlu köşesi kırılır.
  at(3.603,0,4.641,-pi/2,()=>{
   for(let i=0;i<8;i++){
    const u=(i-3.5)*1.119;
    box(u,.898,-.689,1.116,1.778,.438,stone);
    p.door(u,.142,-.454,.499,1.106);
    for(const t of halves)box(u+t*.443,.913,.146,.241,1.826,1.54,lightStone);
    d.arch(u,1.231,.964,.624,.398,.125,.236,lime,ochre,true,8);
    // Üstündeki kiremit altında kalan tonozun yalnız ağzı görünür.
    box(u,1.741,.027,1.119,.431,1.816,stone);
    p.spandrel(u,1.226,.849,.629,.393,.169,stone,true);
   }
   d.porchRoof(0,2.185,0,9.242,2.146,.393,tile);
   box(3.285,1.022,1.023,.628,2.044,.17,lightStone,pi/4);
  });
  // Girişin iki yanındaki odalar.
  for(const t of halves){
   const x=t<0?-1.458:1.504;
   a.block(x,8.486,t<0?1.415:1.762,1.344,2.341,{levels:[.702]});
   at(x,0,7.792,pi,()=>a.entry(0,.153,.048,.558,1.309));
   a.roof(x,2.321,8.483,t<0?1.563:1.822,1.469,.251);
   a.block(t*2.828,9.319,4.348,.559,2.551,{levels:[.371,.764]});
   spur(t*2.638,0,9.581,.793,2.483,.571);
  }
  d.portal(0,.041,9.513,2.109,2.992);
  d.arch(0,1.771,9.954,1.033,.853,.129,.16,brick,lime,true,10);
  h.steps(0,0,10.019,1.331,.154,2,.136);
 }
 function susuz(){
  const W=11.245,D=12.061,H=4.957;
  a.block(0,0,W,D,H,{levels:[.311,.402,.818,.852],mat:lightStone});
  for(const s of halves){
   at(s*W/2,0,0,s*pi/2,()=>{
    for(let i=-2;i<=2;i++)spur(i*2.662,0,0,1.006,4.267,.926,i%2?1:0);
    for(const j of [-1.5,-.5,.5,1.5])h.archWindow(j*2.662,2.716,.031,.193,.749,baseStone);
   });
   at(0,0,s*D/2,s<0?pi:0,()=>{
    for(const t of halves){
     spur(t*4.911,0,0,1.191,4.553,.923);
     h.archWindow(t*3.514,2.69,.041,.207,.87,ochre);
     if(s<0)spur(t*1.918,0,0,1.183,4.412,.918,1);
    }
    if(s<0)h.archWindow(0,2.693,.068,.287,.971,baseStone);
   });
  }
  // Sığ taş tonozların üzerinde ortadaki açıklığı örten sekizgen fener.
  for(const i of [-2,-1,0,1,2]){
   const x=i*2.176;
   a.vault(x,H-.018,0,2.177,D-.402,i?.441:.689,stone);
   for(const z of [-3.721,3.721])at(x,H-.015,z,0,()=>{
    d.arch(0,0,0,2.057,i?.403:.649,.076,.163,lime,lightStone,false,8);
   });
  }
  const r=2.056,y=5.383;
  cyl(0,y,0,2.218,.395,baseStone,8,r);
  cyl(0,y+1.142,0,r,1.949,lightStone,8);
  for(const u of [.246,.42,1.916,2.09])cyl(0,y+u,0,r+.091,.109,u===.42?ochre:lime,8);
  for(let i=0;i<8;i++)at(0,y,0,(i+.5)*pi/4,()=>{
   const t=r*cos(pi/8)+.052;
   h.archWindow(0,.489,t,.708,1.23,ochre);
   for(const s of halves){
    box(s*.709,1.108,t,.098,1.697,.119,lightStone);
    for(const v of [.704,1.128]){
     for(const j of [-1,0])beam([j*.298,v,t+.053],[(j+1)*.298,v+s*.36+.146,t+.053],.024,baseStone);
    }
   }
  });
  const profile=[[1,0],[.78,.351],[.443,.773],[.14,.991],[0,1.009]];
  d.surface(0,7.525,0,2.279,.964,profile,[lead,slate,0x82828a],8,0xa5a398);
  sphere(0,8.583,0,.192,.179,.198,0x8c7252);
  // Taçkapı alnındaki mukarnas dizileri, iki yandaki iç içe rozetlerle
  // birlikte yandan da görülebilen tepelik çıkıntısına oturur.
  at(0,0,D*.5,0,()=>{
   box(0,2.853,.261,4.948,5.706,.621,stone);
   d.portal(0,.114,.544,4.619,5.763);
   box(0,5.83,.471,5.111,.198,1.193,lightStone);
   for(const s of halves){
    const t=s*2.314;
    box(t,2.84,.913,.241,5.566,.288,ochre);
    box(t,2.837,1.042,.118,5.613,.153,lime);
    d.knot(s*1.349,4.688,.931,.246,baseStone);
    // Dönerek yükselen oyma örgü şeridi.
    for(let i=0;i<17;i++){
     const v=.494+i*.283;
     for(const j of halves){
      const f=u=>[t+j*.084*(1-2*u),v+u*.271,1.127];
      beam(f(0),f(1),.026,baseStone);
     }
    }
   }
   d.arch(0,1.731,.928,2.035,1.067,.157,.185,lime,ochre,true,10);
   d.hood(0,2.884,.711,2.211,1.944);
   h.steps(0,0,1.219,2.194,.168,2,.159);
  });
 }
 return [incir,susuz];
}
