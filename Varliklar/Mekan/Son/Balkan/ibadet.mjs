import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,brick,slate,brass,iron,umber,black,cream} from '../../geometri.mjs';
import {pi,tau,sin,cos,sides,polar,rock,moss,sand,snow,coal,bark} from './ayrinti.mjs';

// İmaretin kuzeye açılan eyvanı, haç planlı kilisenin hareketli çatısı
// ve bazilikanın duvarları bağımsız hacimlerdir. Ortak taş örgü küçük
// birimlerde sıklaşır.
export function ibadet(k,p,h,d){
 const {at,box,beam,cyl,face,panel,rod,sphere,ring,pick,rnd}=k;
 const {wall,parapet,slit,blind,opening,edges,prism,cornice,conic,pentRoof}=d;
 // Kasnağın sekiz yüzünde pencere. Kiremit kabuk yarım küreye yaklaşır.
 function cupola(x,y,z,r,H,rise,plain=false){
  at(x,y,z,0,()=>{
   const n=8,R=r*cos(pi/n),w=2*r*sin(pi/n);
   prism(n,0,0,r,H,r,stone,true);
   for(let j=0;j<n;j++)at(0,0,0,j*tau/n,()=>{
    at(0,0,R,0,()=>{
     const ww=Math.min(.47,w*.409),hh=H*.675;
     h.archWindow(0,H*.113,0,ww,hh,plain?lightStone:brick,true,true);
     if(!plain)blind(H*.66,w,1,H*.188);
     for(const s of sides)box(s*w*.414,H*.463,.027,.097,H*.805,.079,baseStone)
    })
   });
   prism(n,H-.116,0,r+.044,H+.039,r+.051,brick);
   const q=(i,j,u=0)=>{
    const t=j*pi/10;
    return polar(0,H+rise*sin(t)+u,0,(r+.104)*cos(t),tau*i/24)
   };
   for(let i=0;i<24;i++){
    for(let j=0;j<5;j++){
     const mat=i%4?tile:0xc46a36;
     face(q(i,j),q(i+1,j),q(i+1,j+1),j===4?null:q(i,j+1),mat,[[.07,.08],[.43,.08],[.43,.374],[.07,.374]],.956+.044*(i%2));
     if(!(i%2))rod(q(i,j,.031),q(i,j+1,.031),.047-j*.005,0xbb582c,5,.041-j*.005,false)
    }
   }
   sphere(0,H+rise+.108,0,.112,.141,.112,0xc78343,7,3)
  })
 }
 function apse(x,y,z,r,H,dir=pi,n=10){
  at(x,y,z,dir,()=>{
   const points=Array.from({length:n+1},(_,i)=>polar(0,0,0,r,(i/n-.5)*pi));
   for(let i=0;i<n;i++){
    const a=points[i],b=points[i+1],top=v=>[v[0],H,v[2]];
    panel(a,b,top(b),top(a),h.mortar);
    const uv=(v,Y,R)=>[v[0]*R,Y,v[2]*R];
    for(let Y of [.271,H*.487,H-.217])
     panel(uv(a,Y,1.018),uv(b,Y,1.018),uv(b,Y+.104,1.018),uv(a,Y+.104,1.018),brick);
    face(uv(a,H,1.097),uv(b,H,1.097),[0,H+r*.626,0],null,tile);
    rod(uv(a,H+.026,1.084),[0,H+r*.626+.02,0],.052,0xb35b35,5,.018,false);
    if(i%2===0)at(0,0,0,pi*((i+.5)/n-.5),()=>{
     const width=Math.min(.356,1.388*r*sin(pi/2/n));
     h.archWindow(0,H*.531,r*cos(pi/2/n),width,H*.327,brick,false,true)
    })
   }
  })
 }
 function gable(x,y,z,w,len,rise,eaves=.243){
  at(x,y,z,0,()=>{
   for(let s of sides){
    const Z=s*len/2;
    face([-w/2,0,Z],[w/2,0,Z],[0,rise,Z],null,stone,[[0,0],[1,0],[.5,.661]]);
    beam([-w/2,0,Z],[w/2,0,Z],.102,brick);
    for(let q of sides)beam([q*w/2,.033,Z],[0,rise+.022,Z],.14,lightStone);
    const x=s*(w/2+eaves),L=len/2+eaves,F=-rise*eaves*2/w;
    panel([x,F,L],[x,F,-L],[0,rise,-L],[0,rise,L],tile);
    beam([x,F-.054,L],[x,F-.054,-L],.102,timber);
    for(let t of sides)rod([x,F+.021,t*L],[0,rise+.035,t*L],.099,0xb6512f,6);
    const N=Math.ceil(len/.384);
    for(let i=1;i<N;i++){
     const z=L*(i*2/N-1);
     rod([x,F+.044,z],[0,rise+.033,z],.048,i%3?0xc56839:0xaa4f30,5,.034,false)
    }
   }
   rod([0,rise+.047,-len*.5-eaves],[0,rise+.047,len*.5+eaves],.111,0xab4f29,8)
  })
 }
 function imaret(){
  const H=6.194,Z=2.961;
  box(0,.086,0,12.421,.174,5.614,lightStone);
  // Taş lento yerine yüksek, açık bir yuvarlak kemer.
  opening(0,Z-.411,4.186,.842,H,3.015,2.029,5.467,false,.247);
  p.arch(0,3.012,Z+.072,4.422,2.169,.115,.119,brick,false,false,16);
  box(0,H/2,-2.811,5.462,H,.607,stone);
  box(0,H-.296,-.015,5.436,.593,5.421,stone);
  for(let s of sides){
   box(s*2.482,H/2,.048,.583,H,5.076,stone);
   at(s*2.172,0,-.038,-s*pi/2,()=>{
    h.archWindow(0,.279,0,1.131,2.259,lightStone);
    p.door(0,.215,.046,.886,1.753);
    p.arch(0,2.173,.052,1.437,.634,.128,.106,brick)
   });
   at(s*4.454,0,-.418,0,()=>{
    box(0,1.793,0,3.476,3.586,4.698,h.mortar);
    box(0,.166,0,3.592,.334,4.871,baseStone);
    h.belt(0,0,3.478,4.702,[.928,2.419,3.188],brick,.094);
    h.both(0,0,3.476,4.698,(L,t,side)=>{
     if(side&&s!==t)return;
     if(!side&&t===1){
      h.archWindow(s*.431,.128,0,1.082,1.976,brick,true);
      p.arch(s*.431,1.763,.059,1.205,.586,.137,.102,brick);
      p.door(s*.431,.129,.059,.82,1.633);
      h.archWindow(-s*.734,1.765,0,.419,1.136,brick,true,true)
     }else for(let x of [-.802,.802])h.archWindow(x,1.103,0,.559,1.177,lightStone,true,true)
    });
    cornice(0,3.583,0,3.494,4.708,7);
    pentRoof(0,3.692,0,3.909,5.105,.895,.032);
    cupola(0,4.233,0,1.043,.888,.614,true);
    p.chimney(s*.749,4.066,-1.259,.49,1.452)
   })
  }
  // İçteki mihrap nişi ile iki odanın kapıları göz hizasından görülebilir.
  h.archWindow(0,.542,-2.493,1.189,2.248,baseStone,true);
  p.arch(0,2.268,-2.397,1.501,.982,.209,.231,lightStone,false,true);
  box(0,.325,-1.904,4.38,.328,1.122,baseStone);
  for(let s of sides){
   const x=s*1.181;
   cyl(x,.771,-1.942,.424,.557,iron,12,.333);
   ring(x,1.037,-1.942,.346,.042,brass,12,4);
   cyl(x,1.053,-1.942,.297,.049,coal,12)
  }
  at(0,0,-3.122,pi,()=>{
   for(let x of [-1.672,1.672])h.archWindow(x,2.565,0,.621,1.371,brick,true,true);
   p.arch(0,2.906,.021,1.812,1.207,.189,.201,brick,false,true);
   box(0,2.295,.018,1.906,1.34,.042,lightStone)
  });
  cornice(0,H,-.081,5.436,6.072);
  pentRoof(0,H+.074,-.081,5.927,6.53,1.382,.031);
  cupola(0,H+.692,-.071,1.992,1.398,1.251,true);
  for(let i=0;i<9;i++)box(0,.095,-2.16+i*.593,4.234,.172,.556,pick([stone,baseStone,lightStone]))
 }
 function georgios(){
  const span=7.087,len=8.327;
  box(0,1.74,0,span,3.481,len,h.mortar);
  box(0,.237,0,span+.151,.486,len+.161,baseStone);
  h.belt(0,0,span,len,[.649,2.633,3.243],brick,.106);
  // Haçın iki beşik çatısı ve daha alçak köşeler.
  box(0,4.06,0,3.34,1.751,len+.031,h.mortar);
  box(0,4.054,-.111,span+.027,1.728,3.72,h.mortar);
  for(let sign of sides){
   for(let b of sides)at(sign*2.536,0,b*2.823-.042,sign*pi/2,()=>{
    p.lean(0,3.479,0,3.099,2.594,.914);
    for(let v of [-1.01,-.53,0,.53,1.01])rod([v,3.512,1.297],[v,4.427,-1.297],.057,0xbe6033,5)
   });
   at(0,0,sign*(len*.5+.019),sign>0?0:pi,()=>{
    if(sign>0){
     p.door(0,.088,0,1.108,1.992,false,true);
     box(0,2.186,.147,1.815,.241,.271,lightStone);
     p.arch(0,2.936,.028,2.381,1.236,.164,.14,brick);
     h.archWindow(0,2.711,.059,.448,1.063,brick,true,true)
    }
    for(let s of sides){
     p.arch(s*2.505,1.989,.032,1.4,.831,.139,.121,brick);
     h.archWindow(s*2.505,1.031,.034,.447,1.406,brick,false,true)
    }
   });
   at(sign*(span*.5+.019),0,-.111,sign*pi/2,()=>{
    p.arch(0,2.812,.038,2.962,1.383,.15,.169,brick);
    for(let x of [-2.859,0,2.963]){
     h.archWindow(x,1.083,.066,.536,x?1.361:2.494,brick,true,true);
     if(x)p.arch(x,2.036,.051,1.439,.832,.145,.137,brick)
    }
   })
  }
  gable(0,4.937,0,3.352,len+.035,1.144);
  at(0,0,-.111,pi/2,()=>gable(0,4.912,0,3.731,span+.081,1.167));
  apse(0,0,-4.039,1.517,3.456);
  for(let s of sides)apse(s*2.438,0,-4.019,.838,2.684,pi,7);
  cupola(0,5.746,-.111,1.976,2.021,1.196)
 }

 function elenska(){
  const yard=[[-5.459,7.148],[5.459,7.148],[5.459,-7.148],[-5.459,-7.148]];
  box(0,-.121,0,11.362,.242,14.805,0xa59154);
  edges(yard,(L,i)=>{
   if(!i){
    for(let s of sides)at(s*(L+2.391)/4,0,0,0,()=>wall((L-2.391)/2,1.826,.521,false,.647,.338));
    opening(0,0,1.258,.709,2.662,1.499,.645,2.394,false,.123,brick);
    box(0,2.681,0,2.51,.131,.89,baseStone)
   }else wall(L,1.861,.518,false,.671,.34)
  });
  yard.forEach(([x,z],i)=>{
   const y=i<2?3.412:4.304;
   box(x,y/2,z,1.606,y,1.554,stone);
   h.belt(x,z,1.606,1.554,[.392,y-.77]);
   h.both(x,z,1.606,1.554,()=>slit(0,y-.543,0,.132,.342));
   p.roof(x,y,z,1.948,1.927,.796,.033)
  });
  // Üç nef, doğuya doğru üç ayrı apsis, batıda açık üç gözlü narteks.
  box(0,1.64,-1.75,6.426,3.28,6.468,stone);
  box(0,4.056,-1.75,3.762,1.783,6.519,h.mortar);
  for(let s of sides){
   at(s*2.634,0,-1.748,s*pi/2,()=>p.lean(0,3.204,0,6.898,1.761,.914));
   at(s*3.213,0,-1.75,s*pi/2,()=>{
    for(let i=-2;i<=2;i++)h.archWindow(i*1.208,1.231,0,.469,1.177,brick,true,true);
    for(let t of [1.064,2.744])box(0,t,.026,6.399,.107,.071,brick)
   });
   at(s*1.886,0,-1.75,s*pi/2,()=>h.panes(0,4.136,.014,5,1.194,.361,.637,brick));
   apse(s*2.302,0,-4.929,.789,2.721,pi,7)
  }
  apse(0,0,-4.879,1.478,3.826);
  gable(0,4.881,-1.759,3.764,6.564,1.207);
  cupola(0,5.614,-2.393,1.781,1.467,1.043);
  p.door(0,.089,1.491,1.308,2.147,false,true);
  for(let x of [-1.219,1.219])h.archWindow(x,3.511,1.529,.403,.978,brick,true,true);
  h.archWindow(0,3.503,1.527,.571,1.277,brick,true,true);
  h.gallery(0,.109,2.975,5.79,2.929,3,true,false);
  box(0,.072,2.396,6.211,.161,2.139,lightStone);
  p.lean(0,3.124,2.326,6.619,2.022,.711);
  for(let s of sides)box(s*2.892,1.378,2.116,.269,2.76,1.288,stone);
  h.steps(0,0,3.351,6.281,.132,2,.232);
  at(4.266,0,1.773,0,()=>{
   box(0,.808,0,1.398,1.621,3.189,h.mortar);
   gable(0,1.617,0,1.407,3.21,.563,.106);
   p.door(0,.079,1.609,.553,1.149)
  });
  for(let j=0;j<38;j++)box((rnd()-.5)*7.481,.023,3.913+rnd()*2.677,.239+rnd()*.416,.044,.221,pick(sand),rnd()-.53)
 }
 function quatrefoil(x,y,z,r,material){
  ring(x,y,z,r,.046,material,14,5,'xy');
  for(let i=0;i<4;i++){
   const a=tau*i/4;
   rod([x+.416*r*sin(a),y+.416*r*cos(a),z],[x+.416*r*sin(a),y+.416*r*cos(a),z+.061],r*.381,coal,9)
  }
 }
 function royal(){
  const W=9.178,H=7.412;
  opening(0,0,3.127,1.71,H,2.631,2.052,W,true,.254,lightStone,h.mortar);
  for(let s of sides){
   at(0,0,.858*s,s>0?0:pi,()=>{
    for(let j=0;j<4;j++){
     const r=1.657+j*.135;
     const material=[baseStone,lightStone,h.mortar,lightStone][j];
     p.arch(0,2.608,.102+.033*j,2*r,2.124+j*.112,.115,.168,material,false,true,16);
     for(let side of sides)cyl(side*(r+.052),1.319,.104+.033*j,.086,2.638,material,7)
    }
    for(let side of sides){
     box(side*2.424,2.804,.193,.418,5.61,.478,lightStone);
     box(side*2.424,.375,.279,.716,.761,.647,baseStone);
     box(side*2.424,1.074,.232,.59,.652,.562,stone);
     box(side*2.424,4.988,.229,.582,.216,.59,baseStone);
     cyl(side*2.424,5.756,.207,.347,1.262,lightStone,4,.052);
     sphere(side*2.424,6.46,.209,.101,.154,.099,brass,6,4);
     quatrefoil(side*1.664,4.684,.186,.373,lightStone);
     box(side*3.573,5.41,.027,2.033,.113,.091,brick)
    }
    box(0,5.253,.097,4.546,.156,.213,lightStone)
   })
  }
  parapet(W,H,1.707,1.309,.763);
  // Hanedan armasının taş kabartması. Taç, zambaklar ve çapraz şerit.
  at(0,5.456,1.061,0,()=>{
   const path=[[-.818,1.134],[.818,1.134],[.702,.647],[.431,.224],[0,-.027],[-.431,.224],[-.702,.647]];
   const point=([u,v],D)=>[u,v,D];
   path.forEach((v,i)=>{
    const q=path[(i+1)%path.length];
    face(point(v,.034),point(q,.034),[0,.661,.034],null,0xc0a477);
    panel(point(v,-.233),point(v,.034),point(q,.034),point(q,-.233),baseStone);
    rod(point(v,.051),point(q,.051),.044,cream,6)
   });
   beam([-.664,1.026,.072],[.451,.312,.072],.103,lightStone,.049);
   for(const [X,Y] of [[-.519,.738],[-.32,.486],[.028,.263],[.032,.921],[.328,.793],[.568,.99]]){
    for(let j of [-1,0,1])sphere(X+j*.051,Y+(j?0:.057),.126,.032,.059,.045,cream,5,3);
    box(X,Y-.054,.122,.049,.119,.064,cream)
   }
   for(let i=-2;i<=2;i++){
    const a=i*.362,b=i*.423;
    cyl(a,1.246,.039,.065,.254,lightStone,6,.066);
    beam([a,1.247,.049],[b,1.511,.049],.077,lightStone);
    sphere(b,1.537,.054,.092,.108,.08,cream,7,3);
    if(i!==2)beam([b,1.476,.04],[a+.209,1.26,.04],.056,lightStone)
   }
   box(0,1.18,.022,1.702,.126,.219,lightStone)
  })
 }
 function belfry(x,z){
  at(x,0,z,0,()=>{
   box(0,3.654,0,2.518,7.308,2.517,stone);
   box(0,.199,0,2.718,.414,2.688,baseStone);
   h.belt(0,0,2.518,2.517,[2.116,4.789,6.724],brick,.129);
   h.both(0,0,2.518,2.517,()=>{for(let y of [1.282,3.835,5.91])slit(0,y,0,.174,.664)});
   const ht=1.503;
   for(let row=0;row<3;row++){
    const y=7.304+row*ht;
    box(0,y+.056,0,2.776,.141,2.782,lightStone);
    box(0,y+.178,0,2.609,.098,2.59,baseStone);
    for(let s of sides)for(let t of sides)box(s*1.119,y+.792,t*1.119,.267,1.396,.267,stone);
    for(let j=0;j<4;j++)at(0,y,0,j*pi/2,()=>{
     for(let x of [-.372,.372]){
      cyl(x,.638,1.102,.069,.894,lightStone,8);
      box(x,1.043,1.102,.216,.135,.209,lightStone);
      box(x,.293,1.102,.195,.119,.188,baseStone)
     }
     for(let x of [-.718,0,.718]){
      p.spandrel(x,1.101,1.096,.721,.274,.233,stone);
      p.arch(x,1.096,1.116,.6,.248,.103,.253,lightStone,false,false,8)
     }
    });
    if(row===1){
     beam([-.936,y+1.364,0],[.936,y+1.364,0],.174,oak);
     cyl(0,y+.934,0,.42,.724,0x917048,12,.187);
     cyl(0,y+.55,0,.523,.111,0xb19052,12,.41);
     sphere(0,y+.431,0,.099,.165,.102,iron,6,4)
    }
   }
   cornice(0,11.811,0,2.531,2.539,7);
   pentRoof(0,11.907,0,2.993,2.993,2.584,0);
   sphere(0,14.567,0,.105,.174,.104,brass,7,4)
  })
 }
 function mary(){
  box(0,2.58,.731,5.044,5.162,9.312,stone);
  box(0,.274,.732,5.304,.561,9.521,baseStone);
  h.belt(0,.731,5.044,9.312,[.775,2.52,4.996],brick,.108);
  gable(0,5.176,.731,5.043,9.317,2.518);
  box(0,2.177,-4.943,3.247,4.356,3.191,h.mortar);
  gable(0,4.352,-4.943,3.267,3.209,1.673);
  at(0,0,-6.544,pi,()=>{
   for(let j of [-.566,.566])h.archWindow(j,1.512,0,.503,2.128,lightStone,true,true)
  });
  for(let s of sides)at(s*2.527,0,.731,s*pi/2,()=>{
   for(let i=0;i<5;i++)h.buttress((i-2)*2.179,.039,.397,4.532,.745);
   for(let j=0;j<4;j++){
    const x=(j-1.5)*2.179;
    h.archWindow(x,1.598,.028,.62,2.391,lightStone,true,true);
    p.arch(x,3.657,.043,.833,.73,.088,.113,baseStone,false,true,10)
   }
  });
  at(0,0,5.394,0,()=>{
   p.door(0,.109,.124,1.417,1.961,true,true);
   h.archWindow(0,.116,.057,1.862,2.732,baseStone,true);
   for(let i=0;i<3;i++){
    p.arch(0,1.879,.157+.048*i,1.914+i*.254,.984+.121*i,.114,.163,i%2?baseStone:lightStone);
    for(let s of sides)cyl(s*(1.007+.126*i),.976,.183+.049*i,.094,1.843,lightStone,7)
   }
   const y=4.537;
   rod([0,y,-.062],[0,y,.111],1.104,coal,24);
   for(let R of [.225,.918,1.133])ring(0,y,.168,R,.088,lightStone,24,5,'xy');
   for(let i=0;i<12;i++){
    const a=i*tau/12;
    rod([.225*sin(a),y+.225*cos(a),.169],[.942*sin(a),y+.942*cos(a),.169],.049,lightStone,6);
    const b=a+pi/12;ring(.703*sin(b),y+.703*cos(b),.163,.183,.033,baseStone,9,4,'xy')
   }
   box(0,8.086,.019,.12,.986,.119,lightStone);
   box(0,8.284,.018,.607,.119,.126,lightStone)
  });
  belfry(-3.176,-4.219)
 }
 return {'komotini-imaret':imaret,'kyustendil-george':georgios,'pirdop-elenska':elenska,'jajce-royal':royal,'jajce-mary':mary}
}
