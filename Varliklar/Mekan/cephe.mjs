// Bir yapının önü +Z. Yardımcı cepheler bağımsız birer nesne oluşturmadan
// ana modelin geometri grubuna eklenir. Yerleşim merkezi sabit kalır.
import {stone,baseStone,lightStone,boards,oak,timber,plaster,linen,scarlet,teal,rug,brick,brass,iron,black,cream} from './geometri.mjs';
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
export function completeFacade(k,p,id,level){
 const {at,box,face,panel,beam,rod,cyl,sphere,ring,pick,rnd}=k;
 const {lean,window,door,pot,crate,sack,arch}=p;
 const rear=(x,z,fn,y=0)=>at(x,y,z,pi,fn);
 const flank=(x,z,s,fn,y=0)=>at(x,y,z,pi*s/2,fn);
 // Küçük ızgarada gölgeli açıklık tek yüzdür. Kasa, eşik ve ahşap
 // kepenkler profilde de görünen parçalar olarak yerinde kalır.
 function pane(x,y,z,w=.672,h=.934,shutter=null){
  box(x,y,z,w+.102,h+.114,.108,timber);
  const rect=(x,y,z,w,h,c)=>face([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c);
  rect(x,y,z+.061,w,h,black);
  for(let i=0;i<3;i++){
   rect(x+(i-1)*w/4,y,z+.073,.034,h,0xba8853);
   rect(x,y+(i-1)*h/4,z+.071,w,.033,0xa47247);
  }
  for(const s of [-1,1]){
   box(x,y+s*(h/2+.046),z+.059,w+.211,.1,.161,oak);
   if(shutter){
    const u=x+s*(w*.765+.056);
    box(u,y,z+.069,w*.498,h,.091,shutter);
    for(const j of [-1,1])rect(u,y+j*h*.272,z+.121,w*.479,.043,iron);
   }
  }
 }
 function wicket(x,z,w=1.067,h=1.936){
  box(x,h/2,z,w+.158,h,.122,oak);
  for(const s of [-1,1]){
   box(x+s*(w/2+.051),h/2,z+.067,.113,h,.141,timber);
   box(x,h*(.511+.318*s),z+.094,w,.117,.077,timber);
  }
  beam([x-w*.46,h*.193,z+.091],[x+w*.46,h*.829,z+.091],.104,boards);
  box(x,h+.059,z+.04,w+.384,.122,.233,oak);
  box(x,.065,z+.103,w+.192,.13,.284,stone);
  sphere(x+w*.32,h*.472,z+.136,.052,.052,.041,brass,6,3);
 }
 function awning(x,y,z,w,d,mat){
  lean(x,y,z+d/2,w,d,.318,mat);
  for(const s of [-1,1])beam([x+s*w*.402,y-.389,z],[x+s*w*.402,y-.029,z+d*.91],.081,oak);
 }
 function herb(x,y,z,w){
  box(x,y,z,w,.214,.279,boards);
  box(x,y+.094,z,w+.039,.053,.33,timber);
  for(let i=0;i<11;i++){
   const u=x+w*((i+.55)/11-.5),v=y+.269+rnd()*.156,q=z+.079*rnd();
   face([u-.057,y+.094,q],[u+.057,y+.094,q],[u+.189*(rnd()-.5),v,q+.138],null,pick([0x6d8337,0x477038,0x91a043]));
   face([u,y+.095,q-.069],[u,y+.095,q+.069],[u+.177*(rnd()-.5),v+.056,q+.113],null,0x647c2d);
   if(i%3===1)sphere(u,v,q+.094,.057,.062,.054,pick([0xdb562c,0xe2bd5a,cream]),5,3);
  }
 }
 function clothes(x,y,z,w,colors){
  const pos=t=>[x+w*(t-.5),y-.192*sin(t*pi),z+.307+.053*sin(t*pi)];
  for(const s of [-1,1]){
   const u=x+s*w/2;
   beam([u,y,z],[u,y,z+.376],.071,oak);
   beam([u,y-.286,z],[u,y,z+.267],.059,timber);
  }
  for(let i=0;i<10;i++)rod(pos(i/10),pos((i+1)/10),.016,0x966830,4);
  colors.forEach((col,i)=>{
   const p=t=>pos((i+.135+.73*t)/colors.length);
   const drop=.551+.17*(i%3),q=(j,v)=>{
    const [a,b,c]=p(j/6);
    return [a+.031*sin(j*2.1)*v,b+.012-drop*v,c+.047*cos(pi*j*.693)+.013*v];
   };
   for(let j=0;j<6;j++){
    const a=j/6,b=(j+1)/6;
    face(q(j,1),q(j+1,1),q(j+1,0),q(j,0),col,[[a,0],[b,0],[b,1],[a,1]],j%2?.84:1);
   }
   for(const t of [.136,.869]){
    const [a,b,c]=p(t);
    box(a,b,c+.024,.033,.092,.068,0xb8894e);
   }
  });
 }
 function woodpile(x,y,z,n=3){
  for(let j=0;j<n;j++)for(let i=0;i<2;i++){
   const h=y+.095+.184*j,d=z+.096+.195*i,L=.619+.141*rnd();
   rod([x-L,h,d],[x+L,h,d],.096,i===j?oak:boards,6);
  }
 }
 function ladder(x,y,z,h,angle=.346){
  for(const s of [-1,1])beam([x+.294*s,y,z+angle],[x+.294*s,y+h,z+.022],.07,oak);
  const n=Math.round(h/.316);
  for(let i=0;i<n;i++){
   const t=(i+.5)/n;
   box(x,y+t*h,z+angle*(1-t)+.039,.632,.051,.064,boards);
  }
 }
 function slot(x,y,z){
  box(x,y,z,.116,.571,.039,black);
  for(let t of [-1,1])box(x,y+.335*t,z,.317,.112,.115,baseStone);
 }
 function bracket(x,y,z){
  beam([x,y+.206,z],[x,y+.219,z+.291],.069,oak);
  rod([x,y+.184,z+.241],[x,y-.094,z+.241],.017,iron,5);
  cyl(x,y-.229,z+.241,.126,.316,0xe8a03b,6,.102);
  cyl(x,y-.048,z+.241,.167,.109,brass,6,.026);
  cyl(x,y-.406,z+.241,.143,.042,brass,6);
 }
 switch(id){
  case 'house':
   rear(0,-1.814,()=>{
    pane(-1.317,1.933,0,.722,.867,boards);
    pane(.813,1.937,0,.711,.872);
    herb(.813,1.296,.131,1.014);
    woodpile(-1.33,0,.044);
    for(let i=0;i<3;i++){
     const u=1.378+i*.214;
     beam([u,.037,.561],[u+.156,1.391+.237*i,.039],.159,boards,.092);
    }
    pot(-.14,0,.259,.698);
   });
   break;
  case 'house-bursa':
   rear(0,-2.551,()=>{
    for(let s of [-1,1]){
     window(s*1.817,4.151,.018,.756,1.194,s===1?teal:boards);
     box(s*.873,4.035,.017,.094,2.63,.124,oak);
     beam([s*2.173,2.078,-.223],[s*2.173,2.762,.118],.118,oak);
    }
    for(let j of [-1,1])pane(j*.338,4.069,.014,.473,1.266);
    herb(-1.807,3.375,.128,1.116);
    clothes(.426,2.975,.003,3.621,[scarlet,plaster,teal,linen,rug]);
    wicket(-1.532,-.212,.981,1.836);
    awning(-1.533,2.036,-.238,1.971,.612,teal);
    pane(.422,1.252,-.214,.73,.771);
    pane(1.741,1.322,-.214,.55,.761);
    pot(1.746,0,.099,.868);pot(2.263,0,.069,.678);
    woodpile(.158,0,-.185,2);
   });
   break;
  case 'house-iznik':
   rear(-.719,-2.103,()=>{
    pane(-.866,1.862,0,.511,.782,teal);
    pane(.702,1.872,0,.543,.831,teal);
    box(0,.812,.136,2.712,.118,.323,boards);
    for(let s of [-1,1])beam([s*1.129,.361,.04],[s*1.129,.779,.262],.067,oak);
    for(let j=0;j<5;j++){
     const x=(j-2)*.51;
     cyl(x,.971,.164,.071,.192,j%2?0x348180:0xd4b079,8,.166);
     cyl(x,1.073,.164,.124,.014,0x704021,8);
    }
    pot(.626,0,.216,.618,0x9a4932);
   });
   flank(-2.549,-.313,-1,()=>{
    pane(.732,1.899,.014,.523,.775,boards);
    ladder(-.742,0,.024,2.383,.311);
   });
   break;
  case 'house-izmit':
   rear(-.579,-2.326,()=>{
    pane(-1.097,3.834,.012,.832,1.227,teal);
    pane(1.133,3.868,.012,.761,1.196,boards);
    herb(1.131,3.057,.111,.981);
    clothes(-.166,2.667,.013,3.047,[linen,teal,plaster]);
    pane(-.999,1.318,-.176,.714,.953);
    wicket(.713,-.179,1.017,1.913);
    for(let i=0;i<3;i++)ring(-1.173,.43,.14+i*.061,.389-i*.041,.047,0xba8748,12,4,'xy');
    for(const u of [1.377,1.666]){
     rod([u,.047,.332],[u+.246,2.181,-.132],.043,oak,6);
     beam([u,.04,.33],[u+.069,.655,.199],.178,boards,.049);
    }
   });
   break;
  case 'market':
   rear(0,-2.425,()=>{
    const top=level===3?5.41:3.43;
    for(let j of [-1,0,1])pane(j*1.423,top-.912,0,.672,.845,j===0?teal:null);
    wicket(0,0,1.122,1.857);
    clothes(-1.459,1.934,.037,1.555,[teal,linen,scarlet]);
    crate(1.562,.001,.261,.571);
    herb(1.416,top-1.493,.139,.914);
    if(level===3)for(let x of [-1.227,1.217])pane(x,2.728,0,.624,.62);
   },.108);
   break;
  case 'barn':
   rear(-.481,-2.335,()=>{
    const h=2.51+(level-1)*.347;
    for(let s of [-1,1])pane(s*1.244,h+.06,0,.556,.514);
    box(0,h-.28,.044,1.129,1.225,.143,boards);
    for(let s of [-1,1])box(0,h-.28+s*.414,.127,1.204,.101,.088,timber);
    beam([-.496,h-.692,.141],[.496,h+.134,.141],.112,oak);
    ladder(.835,0,.078,h-.243,.393);
    woodpile(-.989,0,.146);
   });
   break;
  case 'forge':
   rear(-.991,-2.474,()=>{
    pane(-.837,2.063,0,.671,.751);
    ladder(.881,0,.03,2.684,.294);
    woodpile(-.774,0,.066);
    box(-.285,1.281,.08,2.216,.103,.134,oak);
    for(let j=0;j<4;j++)ring(-1.132+j*.43,1.124,.174,.156,.029,iron,8,4,'xy');
   });
   flank(-2.8,-.65,-1,()=>{wicket(0,0);awning(0,2.181,0,1.942,.541,linen)});
   break;
  case 'inn':
  case 'school':
   rear(0,-4.678,()=>{
    for(let s of [-1,1])for(let j of [1.791,3.203,4.541])pane(j*s,2.048,0,.528,.754,j===3.203?oak:null);
    wicket(0,.016,1.204,2.067);
    awning(0,2.322,0,2.163,.415,id==='school'?teal:scarlet);
    bracket(-1.121,2.042,.013);
    if(id==='school')for(let x of [-.979,0,.979])pane(x,4.324+(level-1)*.234,.181,.492,.668);
   },.164);
   break;
  case 'mill':
   rear(-.852,-2.894,()=>{
    for(let s of [-1,1])pane(s*1.016,3.672,.013,.827,1.089,boards);
    wicket(.71,0);
    pane(-.884,1.544,.037,.671,.694);
    sack(-.942,.006,.183,.724);
    sack(-1.521,.006,.169,.566);
   });
   flank(-2.947,-.711,-1,()=>{
    pane(0,3.641,0,.976,1.084,teal);
    clothes(0,2.567,0,2.161,[linen,plaster,linen]);
   });
   break;
  case 'stable':
   rear(0,-2.488,()=>{
    for(let i of [-1,0,1]){
     const x=i*2.525;
     pane(x,1.943,0,1.015,.792,boards);
     box(x,1.334,.081,1.272,.12,.16,timber);
     for(let j of [-1,1])ring(x+j*.38,1.172,.187,.146,.024,iron,9,4,'xy');
    }
    woodpile(-2.534,0,.081,2);
    ladder(1.277,0,.046,2.599,.31);
   });
   for(let s of [-1,1])flank(3.987*s,-.508,s,()=>pane(.113,1.782,0,.724,.863));
   break;
  case 'bazaar':
   rear(0,-4.232,()=>{
    wicket(0,0,1.383,2.202);
    awning(0,2.435,0,2.129,.318,teal);
    for(let s of [-1,1]){
     pane(s*2.032,1.86,0,.79,.834,oak);
     herb(s*2.032,1.249,.12,1.043);
    }
   },.164);
   break;
  case 'imaret':
   rear(0,-3.634,()=>{
    wicket(-.964,0);
    for(let x of [-3.137,.947,2.941])pane(x,2.094,0,.763,1.129);
    woodpile(1.046,0,.024);
    clothes(2.891,1.445,.007,1.725,[linen,linen,plaster]);
   },.184);
   break;
  case 'loom':
   rear(0,-2.549,()=>{
    for(let x of [-1.85,0,1.85])pane(x,3.093,0,.812,.893,boards);
    clothes(0,2.355,0,5.094,[teal,plaster,scarlet,rug,linen]);
    woodpile(-1.833,0,.03);
    ladder(2.496,0,.037,2.437,.283);
   },.184);
   break;
  case 'dock':
   rear(.582,-4.367,()=>{
    wicket(0,0,1.198,1.918);
    for(let s of [-1,1])pane(s*1.489,1.472,.015,.529,.732);
    bracket(-.989,2.054,.017);
    for(let j=0;j<3;j++)ring(1.266,.347,.088+j*.053,.323-.035*j,.033,0xc99b5e,11,4,'xy');
   },.814);
   for(let s of [-1,1])flank(.582+2.057*s,-2.836,s,()=>pane(0,2.154,0,.833,.829,teal));
   break;
  case 'fort':
   rear(0,-3.036,()=>{
    for(let x of [-2.674,-1.298,0,1.298,2.674])slot(x,2.435,.011);
    for(let x of [-1.961,1.961]){
     box(x,1.272,.137,.398,2.544,.354,stone);
     box(x,2.567,.141,.439,.122,.413,baseStone);
    }
    box(0,3.37,.012,7.163,.152,.096,brick);
   });
   break;
  case 'library':
   rear(0,-3.657,()=>{
    for(let i=-2;i<=2;i++){
     const x=i*1.312;
     pane(x,2.036,.013,.743,1.313);
     arch(x,2.785,.043,.869,.431,.118,.163,lightStone,false,true,8);
     if(i%2===0)pane(x,4.062,.014,.598,.541);
    }
    for(let s of [-1,1])herb(s*1.313,1.154,.123,1.001);
   });
   break;
  case 'foundry':
   rear(-1.229,-3.367,()=>{
    wicket(.968,.011,1.827,2.423);
    pane(-1.434,2.459,.011,.833,.935);
    awning(.968,2.773,.014,2.582,.524,linen);
    ladder(-2.324,0,.072,3.824,.391);
    for(let j=0;j<4;j++)box(-1.845+.443*j,.197,.229,.386,.393,.388,iron);
   });
   for(let s of [-1,1])flank(-1.229+3.114*s,-.931,s,()=>{for(let x of [-1.207,1.207])pane(x,2.412,0,.789,.855)});
   break;
  case 'gate':
   rear(0,-1.338,()=>{
    for(let i=-1;i<=1;i++)pane(i*1.067,4.786,0,.511,.51);
    for(let s of [-1,1]){
     wicket(s*3.478,.411,1.004,2.006);
     slot(s*3.478,4.411,.421);
    }
   });
   break;
  case 'bath':
   rear(0,-3.331,()=>{
    for(let x of [-2.106,0,2.106])pane(x,2.913,.014,.334,.562);
    wicket(-2.104,0,1.056,1.876);
    woodpile(1.973,0,.039);
    clothes(.698,2.127,0,2.876,[linen,plaster,linen]);
   });
   break;
  case 'fountain':
   rear(0,-1.194,()=>{
    box(0,2.373,.046,2.714,1.357,.17,lightStone);
    box(0,2.363,.144,2.411,1.075,.064,teal);
    for(let i of [-1,0,1]){
     const q=j=>[i*.774+.314*sin(pi*j/4),2.363+.314*cos(pi*j/4),.188];
     for(let j=0;j<8;j++)beam(q(j),q(j+2),.025,cream);
    }
    box(0,.254,.122,3.539,.508,.244,baseStone);
   });
   break;
  case 'pass':
   rear(0,-1.468,()=>{
    for(let s of [-1,1]){
     wicket(s*2.854,.021,.936,1.687);
     pane(s*2.854,2.793,.04,.617,.641);
     if(s===1)ladder(s*3.499,0,.164,4.642,.611);
     else woodpile(s*2.015,0,.099,2);
    }
   });
   break;
  case 'bakery':
   rear(0,-2.321,()=>{
    pane(-1.244,1.646,0,.672,.758,boards);
    wicket(.88,.014,.963,1.896);
    herb(-1.247,1.095,.129,1.09);
    woodpile(-1.174,0,.033);
   });
   break;
  case 'warehouse':
   rear(0,-2.992,()=>{
    wicket(0,.001,1.672,2.33);
    for(let s of [-1,1]){
     pane(s*1.836,1.591,.011,.633,.674);
     pane(s*2.287,4.207,.086,.488,.758);
    }
    for(let s of [-1,1])box(.641*s,4.033,.138,1.237,1.593,.144,oak);
    for(let s of [-1,1])beam([0,3.359,.241],[1.261*s,4.682,.241],.11,boards);
    ladder(.968,0,.185,3.79,.27);
   });
   break;
  case 'izmit-castle':
   rear(0,-3.774,()=>{
    for(let x of [-4.05,-2.376,-.702,.972])slot(x,1.566,.017);
    slot(-4.452,3.764,-.638);
    for(const x of [-3.244,.061])box(x,1.062,.069,.434,2.124,.241,baseStone);
   });
   break;
  case 'theodosian-gate':
   rear(0,-1.894,()=>{
    for(let s of [-1,1]){
     slot(s*2.338,2.641,.011);
     for(let i of [-1,1])pane(s*2.338+.321*i,4.576,.009,.332,.769);
    }
   });
   break;
 }
}
