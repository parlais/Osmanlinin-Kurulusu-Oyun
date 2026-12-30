import {stone,lightStone,baseStone,boards,oak,timber,plaster,tile,iron,umber,brick} from '../geometri.mjs';
import {pi,sin,cos,sides,row} from '../Irak/bezeme.mjs';

const limestone={...stone,base:0xd5b589,tint:0xfbedce,size:3.826};
const casing={...baseStone,base:0xad8358,tint:0xd2b28d,size:3.491};
const marble={...lightStone,base:0xf3ddba,tint:0xfffce1};
const andesite={...stone,base:0x928373,tint:0xbdb6a9};
const grey={...stone,base:0x8c8073,tint:0xb5b0ac};
const relief=0xcfa478;

// G03 / 1 ve 2. Bâbülfütûh'ta yuvarlak, Bâbünnasr'da köşeli iki burç.
// 1517 için kuzey surundan yalnız iki kulenin arasındaki geçit dilimi alınır.
export function cairo(k,p,a,id){
 const round=id==='cairo-futuh-gate';
 const {at,box,ring,sphere,beam,panel,face}=k;
 const w=round?11.5:12.11,d=round?12.5:10,h=round?11:12.5;
 const gap=3.762,r=(w-gap)/4,back=-d/2,front=d/2,wall=front-(round?3.124:2.641);
 const cx=gap/2+r,top=h-.923;
 // Kılıç kabzaları ve merkez çıkıntılı kabartma kalkanlar.
 function shield(x,y,z,pointed){
  at(x,y,z,0,()=>{
   for(const s of sides){
    beam([s*.426,-.411,.044],[-s*.414,.472,.044],.063,casing);
    beam([s*.194,-.346,.048],[s*.331,-.202,.048],.069,stone);
    sphere(s*.421,-.407,.044,.068,.068,.053,marble,6,3)
   }
   if(pointed){
    const path=[[-.331,.282],[.331,.282],[.319,-.083],[0,-.481],[-.319,-.083]];
    for(let j=0;j<path.length;j++){
     const v=i=>[...path[i%path.length],.117];
     face([0,0,.187],v(j),v(j+1),null,marble);
     beam(v(j),v(j+1),.047,casing)
    }
   }else{
    sphere(0,0,.097,.343,.343,.083,stone,12,5);
    ring(0,0,.117,.319,.043,marble,14,4,'xy');
   }
   sphere(0,0,.172,.133,.133,.102,casing,8,4)
  })
 }
 // Kule dışının yarım silindiri, iç tarafında geçide bakan düz yüz.
 function drum(z,y0,y1,r0,r1,mat){
  const n=14;
  const pt=(i,y,rr)=>[sin(pi*(i/n-.5))*rr,y,z+cos(pi*(i/n-.5))*rr];
  for(let j=0;j<n;j++){
   panel(pt(j,y0,r0),pt(j+1,y0,r0),pt(j+1,y1,r1),pt(j,y1,r1),mat);
   face([0,y1,z],pt(j,y1,r1),pt(j+1,y1,r1),null,mat);
  }
 }
 function slim(x,y,z,width,rise){
  a.sheet(x,y,z,width*.924,rise,casing);
  a.sheet(x,y,z+.019,width*.495,rise*.917,umber);
  for(const t of sides)box(x,y+t*rise*.5,z+.04,width*1.737,.132,.161,stone)
 }
 for(const s of sides)at(cx*s,0,0,0,()=>{
  const z=round?front-r:front;
  box(0,top*.5,(back+z)*.5,r*2,top,z-back,limestone);
  if(round){
   drum(z,0,2.631,r+.092,r,limestone);
   drum(z,2.63,top,r,r,limestone);
   for(const [y,t,mat] of [[.385,.219,casing],[2.511,.136,stone],[top-2.697,.124,casing],[top-.34,.257,stone]])drum(z,y,y+t,r+.079,r+.054,mat);
   for(let j=-2;j<=2;j++)at(r*sin(j*pi/5),0,z+r*cos(j*pi/5),j*pi/5,()=>{
    slim(0,top-1.466,.015,.332,1.165);
    if(j%2===0){
     a.archFace(0,3.314,.014,.641,2.411,marble,casing);
     slim(0,4.397,.029,.177,1.938);
    }
   });
   for(let i=0;i<7;i++){
    const yaw=(i-3)*pi/7,rr=r-.155;
    at(rr*sin(yaw),top,z+rr*cos(yaw),yaw,()=>a.crenels(0,0,0,2*rr*Math.tan(pi/14)+.063,1,limestone,stone,1.073))
   }
  }else{
   for(const dy of [.327,top-3.761,top-2.409,top-.207])box(0,dy,z,2*r+.082,.176,.224,casing);
   for(const x of [-1.211,0,1.211]){
    shield(x,top-3.063,z+.028,x===0);
    slim(x,top-1.287,z+.015,.331,1.036)
   }
   for(const t of sides){
    box(t*(r-.174),3.706,z+.037,.247,7.171,.096,stone);
    slim(.823*t,5.026,z+.041,.268,1.763)
   }
   a.crenels(0,top,z-.179,2*r,4,limestone,stone,1.073)
  }
  at(0,0,back,pi,()=>{
   for(const x of [-.958,.958]){
    slim(x,top-1.751,.012,.292,1.494);
    a.archFace(x,3.049,.023,.481,1.69,stone,umber)
   }
  });
  for(const t of sides)at(t*r,0,(back+z)*.5,t*pi/2,()=>{
   const width=z-back;
   if(s===t){
    for(const y of [.381,top-2.698,top-.211])box(0,y,.033,width,.131,.129,casing);
    row(5,width-.239,(u,i)=>{
     slim(u,top-1.487,.015,.291,1.106);
     if(i%2===0)slim(u,4.526,.011,.309,1.387)
    });
    if(!round)for(const u of [-1.121,0,1.121])shield(u+2.661,top-3.163,.02,u===0);
    a.crenels(0,top,-.162,width,Math.round(width/.932),limestone,stone,1.073)
   }else{
    const reach=z-wall;
    a.crenels((t<0?1:-1)*(width-reach)*.5,top,-.156,reach,round?1:3,limestone,stone,1.073);
    at((t<0?1:-1)*(width-reach)/2,0,0,0,()=>{
     const span=reach*(round?.655:.732);
     a.archFace(0,1.468,.021,span,3.364,casing,stone);
     p.arch(0,4.832-span*.49,.088,span,span*.49,.151,.172,marble,false,false,12);
     for(let j=0;j<9;j++){
      const phi=(j+.5)*pi/9;
      sphere(span*.521*cos(phi),4.832-span*.49+span*.521*sin(phi),.181,.122,.122,.084,casing,6,3)
     }
    })
   }
  })
 });
 // Profilli kapı taşları, kiriş yuvaları ve alınlığın arkasındaki açık geçiş.
 const crown=round?6.176:6.803;
 a.passage(0,0,(back+wall)/2,gap,top,wall-back,2.901,crown,1.452,limestone,stone,false);
 if(!round){
  box(0,crown-1.448,wall-.097,gap,.417,.597,casing);
  a.sheet(0,crown-1.451,wall+.217,3.716,.241,relief);
  row(11,3.05,x=>a.diamond(x,crown-1.456,wall+.228,.15,.141,marble));
 }
 for(const s of sides){
  const z=s===1?wall:back;
  at(0,0,z,s===1?0:pi,()=>{
   p.arch(0,crown-1.452,.163,3.268,1.654,.18,.267,casing,false,false,14);
   box(0,crown+.618,.089,gap,.14,.247,marble);
   for(const u of [-1.053,0,1.053])slim(u,top-1.622,.031,.332,1.466)
  });
  a.crenels(0,top,z-s*.191,s===1?gap:w,s===1?4:12,limestone,stone,1.073);
 }
 row(6,3.741,x=>{
  box(x,crown+1.019,wall+.432,.276,.292,1.021,stone);
  beam([x,crown+.694,wall+.039],[x,crown+1.024,wall+.785],.249,casing)
 });
 box(0,crown+1.241,wall+.376,3.894,.208,1.223,marble);
 row(5,3.719,x=>box(x,crown+1.581,wall+.812,.567,.517,.276,limestone));
}

// G03 / 3 ve 4. Anadolu Selçuklu dış kale kapıları. Dikdörtgen burçlar,
// açılır köprü ve devşirme mermerler ortak. Arşivde tekil cepheleri yok.
export function seljuk(k,p,a,id){
 const market=id==='konya-carsi-gate';
 const {at,box,cyl,rod,beam,ring}=k;
 const h=market?6.336:8.175,w=market?6.392:6.853;
 const z=market?.674:.419,back=market?-4.531:-5.396;
 // Önde ince, derinlikte tonozlu açıklık, arkada kent yüzü.
 a.passage(0,0,(z+back)*.5,w,h,z-back,3.087,4.171,1.782,limestone,marble);
 for(const s of sides){
  at(0,0,s>0?z:back,s>0?0:pi,()=>{
   const cap=h-.338;
   for(const t of sides){
    box(t*2.801,h*.5,.074,.312,h,.137,casing);
    box(t*2.813,h*.5,.137,.198,h,.126,stone);
    for(const y of [.247,2.489,cap-.309])box(t*2.828,y,.164,.471,.181,.276,marble);
    box(t*2.161,2.287,.122,.641,4.491,.232,stone);
    box(t*2.161,2.341,.261,.482,4.199,.088,casing);
    row(7,3.893,y=>a.diamond(t*2.161,2.314+y,.324,.413,.491,marble));
    a.star(t*1.216,4.191,.109,.338,marble);
   }
   box(0,cap,.108,w+.178,.26,.299,stone);
   box(0,4.749,.084,5.431,.224,.316,marble);
   for(const x of [-1.947,0,1.947]){
    box(x,5.234,.083,1.458,.629,.298,casing);
    box(x,5.234,.221,1.263,.417,.096,marble);
    a.diamond(x,5.234,.276,.411,.302,stone);
    for(const t of sides)a.diamond(x+t*.426,5.234,.276,.241,.209,casing)
   }
  })
 }
 if(market){
  // Nişler geçidi kapatmadan yarım kademelerle taçlanan alınlık.
  row(13,5.156,u=>at(u,5.639,z+.412,0,()=>a.cell(.4,.389,.344,true)));
  for(let j=0;j<3;j++){
   const width=2.286-.435*j,n=7-j*2;
   row(n,width,x=>at(x,4.188+.174*j,z+.273+.081*j,0,()=>a.cell(width/n,.266,.422,true)))
  }
  for(const s of sides)at(5.138*s,0,-1.465,0,()=>{
   const ww=4.247,d=6.942,t=5.838;
   box(0,t*.5,0,ww,t,d,stone);
   for(const [v,b,m] of [[.293,.582,casing],[1.044,.138,marble],[4.711,.167,casing],[5.757,.184,marble]])box(0,v,0,ww+.118,b,d+.117,m);
   a.sidesOf(0,0,0,ww,d,(i,len)=>{
    a.crenels(0,t,-.159,len,i%2?7:4,limestone,marble);
    row(i%2?4:2,len-.351,(x,j)=>{
     a.slit(x,3.657,.021,1.128,casing);
     box(x,1.442,.046,1.041,.426,.162,j%2?marble:limestone);
     if(i===0)a.diamond(x,1.442,.136,.337,.291,casing)
    })
   })
  });
  for(const v of [z,back])a.crenels(0,h,v+(v===back?.177:-.177),w,7,stone,marble)
 }else{
  a.sidesOf(0,0,(back+z)/2,w,z-back,(i,len)=>{
   if(i%2){
    row(3,len-.408,x=>{
     a.slit(x,4.917,.04,1.255,casing);
     a.slit(x,7.148,.054,1.197,casing)
    });
    for(const v of [.351,3.737,5.871,7.756])box(0,v,.076,len+.071,.192,.184,casing)
   }else row(3,w-.614,u=>a.archFace(u,6.223,.039,.587,1.33,marble,umber));
  });
  a.gallery(0,5.921,z,4.592,1.852,6);
  box(0,h-.231,(back+z)*.5,w+.293,.319,z-back+.232,timber);
  p.roof(0,h-.062,(back+z)*.5,w+.964,z-back+.973,1.248,.159,tile)
 }
 // Kaldırma ipleri, pivotlu ahşap tabliye ve başlıkları demirli kazıklar.
 const end=5.612,start=z+.049;
 const len=end-start;
 for(const s of sides){
  const x=1.257*s;
  box(x,.126,(end+start)/2,.18,.223,len,timber);
  for(const v of [start+.167,end-.446]){
   cyl(x,.287,v,.144,.574,timber,8);
   cyl(x,.562,v,.148,.076,iron,8)
  }
  const hook=[1.834*s,4.617,z+.809];
  box(s*1.834,4.617,z+.406,.211,.226,.982,timber);
  rod(hook,[x,.561,end-.446],.041,0x93653b,6);
  ring(...hook,.144,.044,iron,9,4,'xy');
  box(s*1.472,.349,(end+start)/2,.104,.124,len,oak)
 }
 row(17,len,(q,i)=>box(0,.229,q+(end+start)*.5,2.922,.123,len/17-.015,i%4===0?oak:boards));
 rod([-1.668,.191,start],[1.668,.191,start],.117,iron,8)
}

// G03 / 5. İç kalede Alâeddin Camii. Ahşap sundurma, antik taş
// başlıklar ve düzensiz devşirme taş örülü alt kuşak.
export function alaaddin(k,p,a){
 const {at,box,cyl,beam,ring,rod,sphere,pick,rnd}=k;
 const w=8.676,d=10.225,z=-1.433,top=4.923;
 box(0,top/2,z,w,top,d,plaster);
 box(0,.681,z,w+.061,1.362,d+.065,andesite);
 box(0,1.384,z,w+.126,.104,d+.129,stone);
 box(0,4.568,z,w+.114,.148,d+.135,timber);
 box(0,4.886,z,w+.36,.183,d+.337,oak);
 a.sidesOf(0,0,z,w,d,(i,len)=>{
  for(let j=0;j<4;j++){
   const count=8+j%2+(i%2?2:0);
   row(count,len-.092,(x,n)=>{
    if(!i&&Math.abs(x)<1.105)return;
    const mat=pick([grey,andesite,lightStone,baseStone,marble]);
    box(x,.198+j*.317,.055,len/count-.025,.299,.083+rnd()*.065,mat);
    if(n%4===j%2&&j%2===0)a.diamond(x,.198+j*.317,.142,.321,.237,grey);
   })
  }
  row(10,len-.114,x=>beam([x,4.504,.054],[x,4.882,.534],.111,oak));
  if(!i){
   box(0,1.667,.072,2.097,2.968,.167,marble);
   a.opening(0,.284,.133,1.564,2.448,{pointed:true,door:true,frame:baseStone,th:.134});
   box(0,2.966,.189,1.331,.241,.174,stone);
   for(const t of sides)p.window(t*2.817,1.969,.164,.922,1.227,boards)
  }else{
   row(i%2?4:3,len-1.119,x=>{
    p.window(x,2.059,.155,.853,1.241,boards);
    a.opening(x,3.424,.021,.452,.773,{grill:true,pointed:false,frame:marble,rim:false})
   })
  }
 });
 // Ana mahya derinlik boyunca ilerler. Çatı üç cephede geniş saçaklıdır.
 at(0,top,z,pi/2,()=>p.roof(0,0,0,d+1.056,w+1.178,1.936,.251));
 const f=z+d/2;
 box(0,.152,f+1.177,w+.176,.304,2.384,baseStone);
 box(0,.094,f+2.473,3.849,.188,.251,stone);
 row(3,10.359,x=>{
  box(x,.448,f+2.018,.661,.288,.667,stone);
  cyl(x,1.785,f+2.018,.174,2.422,marble,12,.153);
  for(const y of [.627,2.847])cyl(x,y,f+2.018,.257,.141,lightStone,12);
  cyl(x,3.027,f+2.018,.229,.274,marble,12,.341);
  for(const u of sides)for(const v of sides){
   ring(x+.217*u,3.114,f+2.018+v*.252,.114,.042,marble,8,4,'xy');
   sphere(x+.217*u,3.114,f+2.018+v*.252,.071,.071,.047,baseStone,6,3)
  }
  box(x,3.239,f+2.018,.78,.151,.773,marble);
  box(x,3.399,f+2.018,1.012,.182,.529,oak)
 });
 box(0,3.591,f+2.018,w+.193,.214,.306,timber);
 row(11,w+.552,x=>beam([x,3.624,f+2.661],[x,4.428,f-.029],.113,oak));
 p.lean(0,3.698,f+1.307,w+1.073,2.781,.811);
 for(const s of sides)rod([s*(w+.97)/2,3.774,f+2.711],[s*(w+.97)/2,4.504,f-.084],.106,0xa74d2c,7)
}

// G03 / 6. Ankara dış kale girişi. Koyu andezit ile açık renkli
// devşirme bloklar ve tuğla kuşakları. Saat kulesi sonradan eklenmiştir.
export function ankara(k,p,a){
 const {at,box,pick,rnd}=k;
 const stonework=(len,high)=>{
  for(const y of [.62,1.083,1.556,3.278,high-1.489]){
   const n=Math.max(3,Math.ceil(len/.926)+Math.floor(y*3)%2);
   row(n,len-.137,(x,i)=>{
    if(rnd()<.341)return;
    const color=pick([baseStone,lightStone,marble,andesite,grey]);
    box(x,y,.034,len/n-.068,.361+rnd()*.068,.17,color);
    if(i%3===1)a.diamond(x,y,.124,.28,.286,andesite)
   })
  }
  for(const y of [2.087,high-2.376,high-.629]){
   for(const s of sides)box(0,y+s*.093,.038,len+.015,.127,.108,brick);
  }
  row(3,len-.274,x=>a.slit(x,high-1.461,.152,.949,baseStone))
 };
 const gate=5.529;
 a.passage(0,0,-.694,5.921,gate,3.747,2.883,3.677,1.389,andesite,stone,false);
 for(const s of sides)at(0,0,-.694+s*1.8735,s===1?0:pi,()=>{
  p.arch(0,2.288,.094,3.319,1.588,.183,.263,brick,false,false);
  box(0,4.317,.067,5.923,.159,.177,stone);
  box(0,4.828,.044,5.983,.174,.142,brick);
  box(0,gate-.087,.018,5.994,.153,.342,marble);
  for(const x of [-1.411,0,1.411])box(x,4.577,.079,1.019,.29,.231,lightStone);
  a.crenels(0,gate,-.189,5.919,6,andesite,stone,.947)
 });
 at(-4.461,0,-.052,0,()=>{
  const w=4.936,d=5.673,h=6.741;
  box(0,h/2,0,w,h,d,andesite);
  box(0,.196,0,w+.154,.392,d+.155,grey);
  box(0,h-.128,0,w+.273,.251,d+.28,baseStone);
  a.sidesOf(0,0,0,w,d,(i,len)=>{
   stonework(len,h);
   a.crenels(0,h,-.117,len,5,andesite,stone,1.064)
  })
 });
 at(4.312,0,0,0,()=>{
  const h=7.881,r=2.942;
  a.polygon(0,0,0,r,h,5,andesite);
  a.polygon(0,.035,0,r+.149,.408,5,grey,r+.065);
  a.polygon(0,h-.328,0,r+.138,.275,5,timber);
  a.around(0,0,0,r,5,(i,len)=>stonework(len,h));
  a.polygon(0,h-.061,0,r+.438,1.372,5,tile,.061);
  a.around(0,h-.022,0,r+.438,5,(i,w)=>{
   k.beam([-w/2,0,0],[0,1.315,-(r+.438)*cos(pi/5)],.118,0xad5030);
   box(0,-.066,0,w+.044,.132,.126,oak)
  })
 })
}
