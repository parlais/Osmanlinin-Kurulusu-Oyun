import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,rug,brick,slate,brass,iron,black} from '../geometri.mjs';
const PI=Math.PI,tau=2*PI;
 const {sin,cos,min}=Math;
export function I03(k,p,h,e){
 const {at,box,face,panel,beam,rod,cyl,rnd,pick}=k;
 const {roof,door,arch,column}=p;
 const {lead,archWindow,drum,wall,canopy,buttress,minaret,finial,cypress,plants,steps,belt,panes,both,basin,gallery,portal,canopyRow}=h;

 function divan(){
  // Meydan boyunca dört avlulu, seyir sofası revak üzerinde yükselen kütle.
  const cuts=[-9.15,-5.47,-.82,4.75,9.15],back=[-2.81,-4.08,-3.26,-2.81];
  for(let i=0;i<4;i++){
   const a=cuts[i],b=cuts[i+1],w=b-a,x=(a+b)/2,z=back[i],y=i===2?2.28:1.9;
   box(x,.062,(z+2.86)/2,w,.124,2.86-z,baseStone);
   box(x,y/2,z+.65,w,y,1.33,stone);
   roof(x,y,z+.65,w+.21,1.695,.564,.354);
   panes(x,.72,z+1.33,5,w/5,.27,.68,lightStone);
   at(x,0,z-.024,PI,()=>panes(0,.753,0,5,w/5,.25,.59,brick));
   const end=2.88,start=i?min(z,back[i-1]):z;
   at(a,0,(end+start)/2,PI/2,()=>{
    box(0,.763,0,end-start,1.526,.632,stone);
    roof(0,1.55,0,end-start+.092,.918,.29,.448);
    panes(.11,.594,.317,4,.718,.212,.464)
   });
   if(i!==1)cypress(a+1.22,.102,z+2.061,.758+i*.073);
   if(i===2)basin(x+.433,.119,z+3.119,.413,false);
   if(i===1)plants(x,.108,.271,2.73,4);
  }
  box(9.06,.769,.043,.26,1.538,5.718,stone);
  box(9.06,1.567,.043,.388,.136,5.76,tile);
  box(0,.66,2.146,18.371,1.32,1.75,stone);
  box(0,1.321,2.146,18.518,.132,1.841,lightStone);
  for(const [x,w,h,n] of [[-7.22,3.88,2.66,4],[7.083,4.17,2.314,5]]){
   box(x,h*.5,2.18,w,h,1.776,stone);
   roof(x,h,2.18,w+.423,2.171,.629,.286);
   panes(x,1.529,3.076,n,w/n*.91,.411,.687,lightStone,true);
   panes(x,.338,3.077,n,w/n*.91,.273,.56,brick);
   for(const s of [-1,1])box(x+s*(w/2-.17),.871,3.106,.323,1.742,.291,lightStone)
  }
  gallery(-.143,1.38,2.885,10.021,1.104,13,true,true);
  box(-.143,1.936,1.556,10.19,1.216,.196,plaster);
  box(-.143,2.489,2.286,10.392,.153,2.017,timber);
  roof(-.143,2.565,2.251,10.774,2.42,.628,.408);
  for(let i=0;i<13;i++){
   const x=-.143+(i-6)*.771;
   box(x,1.493,2.906,.687,.236,.115,oak);
   archWindow(x,.411,3.034,.301,.631,lightStone);
   if(i%3===2)box(x,1.289,3.058,.43,.688,.044,rug)
  }
  portal(-5.102,0,3.221,.874,1.486);
  steps(-5.102,0,3.403,1.434,.194,2,.163);
 }
 function doubleBath(){
  box(0,.127,0,5.141,.254,17.144,baseStone);
  for(const s of [-1,1])at(0,0,0,s<0?PI:0,()=>{
   box(0,1.327,6.084,4.88,2.654,4.891,lightStone);
   belt(0,6.084,4.88,4.891,[.38,2.457,2.681],baseStone);
   drum(0,2.668,6.084,2.304,.881,8,stone,lightStone);
   canopy(0,3.514,6.084,2.257,1.636,true,false,20);
   both(0,6.084,4.88,4.891,(len,side,lateral)=>{
    if(!lateral&&side<0)return;
    const n=lateral?3:2;
    panes(0,1.739,0,n,lateral?1.32:2.981,.392,.522,baseStone);
    if(lateral)panes(0,.586,0,3,1.345,.46,.74,stone,false,true)
   });
   box(0,.999,1.839,4.539,1.992,3.722,stone);
   belt(0,1.839,4.541,3.722,[1.966],lightStone);
   for(const [x,z,r] of [[0,1.261,1.201],[-1.578,2.806,.706],[0,2.931,.741],[1.578,2.806,.706],[-1.742,.933,.476],[1.742,.933,.476]]){
    cyl(x,2.113,z,r+.023,.294,lightStone,12);
    canopy(x,2.269,z,r,r*.823,false,false,12);
    for(let j=0;j<8;j++){
     const u=x+r*.638*cos(j*PI/4),v=z+r*.638*sin(j*PI/4);
     cyl(u,2.299+r*.612,v,.068,.127,lead,6);
     cyl(u,2.375+r*.612,v,.05,.026,0xc0d1c1,6)
    }
    cyl(x,2.267+r*.851,z,.104,.102,0x92b2af,8);
   }
   for(const side of [-1,1]){
    const x=side*2.039;
    box(x,1.821,1.914,.349,3.642,.351,stone);
    box(x,3.517,1.914,.427,.114,.437,brick);
    cyl(x,3.708,1.914,.156,.205,baseStone,8,.12)
   }
   if(s>0){
    portal(0,.127,8.641,.995,1.736);
    for(const x of [-2.06,-.783,.783,2.06])column(x,.115,9.668,2.187,.084);
    roof(0,2.328,9.16,5.16,1.727,.452,.351,slate);
    steps(0,0,8.589,4.48,.24,2,.206)
   }else at(2.46,0,6.189,PI/2,()=>portal(0,.112,0,.899,1.553))
  })
 }
 // Erken XV. yüzyıl ve Gilles'in XVI. yüzyıl ziyareti için farklı sayıda
 // sütun. Sonraki devrede terasın yalnız altyapısı gösteriliyor.
 function southCurve(count=30){
  const n=24,R=7.542;
  const point=(i,y,r)=>[sin(PI*i/n-PI/2)*r,y,cos(PI*i/n-PI/2)*r];
  const ground=0x98805a;
  for(let i=0;i<n;i++){
   for(const [a,b,r,c] of [[0,.281,R+.121,baseStone],[.279,2.38,R,stone],[2.379,2.611,R+.03,brick],[2.609,2.838,R+.105,stone]]){
    panel(point(i,a,r),point(i+1,a,r),point(i+1,b,r),point(i,b,r),c)
   }
   face([0,2.838,0],point(i,2.838,R+.105),point(i+1,2.838,R+.105),null,ground);
   face([0,0,0],point(i+1,0,R+.121),point(i,0,R+.121),null,baseStone);
   at(0,0,0,(i+.5)*PI/n-PI/2,()=>{
    const z=R*cos(PI/n);
    box(0,1.002,z+.025,.728,1.497,.056,baseStone);
    for(const side of [-1,1]){
     box(.427*side,1.135,z+.079,.146,1.744,.195,brick);
     box(.422*side,1.682,z+.117,.187,.09,.183,lightStone)
    }
    arch(0,1.702,z+.109,.718,.441,.133,.226,brick,false,false,10);
    for(const y of [.695,1.094,1.501,2.259])box(0,y,z+.047,1.001,.046,.061,brick);
    if(i%5===3)plants(0,2.842,5.931,1.1,3,0x77713c)
   })
  }
  box(0,1.417,-.965,R*2+.012,2.836,1.94,stone);
  box(0,2.837,-.965,R*2+.013,.012,1.946,ground);
  for(let i=0;i<30;i++){
   const a=(i-14.5)*PI/30,r=7.288;
   const retained=count===30||count===17&&i>=4&&i<=20;
   at(0,0,0,a,()=>{
    box(0,2.899,r,.221,.13,.226,lightStone);
    if(!retained)return;
    cyl(0,3.471,r,.081,1.09,lightStone,9,.065);
    cyl(0,3.98,r,.101,.106,baseStone,8,.124);
    box(0,4.067,r,.246,.074,.257,lightStone)
   });
   if(retained&&i<(count===17?20:29)&&![2,6,11,12,13,21,25].includes(i)){
    const pos=t=>[sin(a+t*PI/30)*r,4.156,cos(a+t*PI/30)*r];
    beam(pos(0),pos(1),.155,lightStone,.193)
   }
  }
  for(let j=0;j<20;j++)box((rnd()-.5)*8,2.888,rnd()*4.616,.2+rnd()*.411,.137,.217,pick([baseStone,stone,brick]),rnd()*PI)
 }
 function iskelesi(){
  box(0,.267,.372,12.786,.534,11.863,baseStone);
  box(0,.551,.372,12.883,.091,11.961,lightStone);
  at(0,.581,0,0,()=>{
   box(0,2.163,-1.53,8.827,4.326,7.862,lightStone);
   belt(0,-1.53,8.827,7.862,[.32,3.267,4.354],baseStone);
   both(0,-1.53,8.827,7.862,(len,s,lateral)=>{
    if(!lateral&&s>0)return;
    panes(0,.611,0,5,1.445,.636,1.248,stone,false,true);
    panes(0,2.185,0,5,1.445,.507,.827,baseStone);
    for(let x of [-2.269,2.269])buttress(x,.099,.468,4.313,.418)
   });
   for(let a of [-PI/2,PI/2,PI])at(0,0,-1.02,a,()=>{
    cyl(0,4.545,2.184,2.097,.515,stone,16);
    canopy(0,4.851,2.184,2.14,1.745,true,true,16)
   });
   box(0,4.857,-1.027,4.682,1.18,4.694,lightStone);
   drum(0,5.409,-1.027,2.368,1.141,12,lightStone,baseStone,true);
   canopy(0,6.528,-1.027,2.364,2.069,true,false,24);
   for(const side of [-1,1]){
    minaret(side*4.751,1.932,12.955,1,lightStone,.25,'',.26);
    panes(side*2.643,.714,2.403,3,1.04,.49,1.227,baseStone);
   }
   portal(0,0,2.427,1.389,2.697);
   gallery(0,0,4.269,9.237,3.016,5,true,true);
   box(0,3.049,3.36,9.552,.169,2.219,lightStone);
   canopyRow(0,3.173,3.372,5,1.832,.875);
   for(let j=0;j<=8;j++)column((j-4)*1.434,0,5.886,2.218,.089);
   for(let s of [-1,1])for(let j=0;j<3;j++)column(s*5.736,0,2.81+j*1.029,2.218,.089);
   for(let s of [-1,1])at(s*5.265,2.211,4.159,PI/2,()=>roof(0,0,0,4.235,1.549,.478,.345,slate));
   roof(0,2.233,5.418,12.171,1.711,.562,.412,slate);
   basin(0,.042,6.111,.889,false);
   roof(0,2.316,6.308,3.745,2.796,.541,.12,slate);
   for(let s of [-1,1])column(s*1.465,0,7.423,2.262,.094)
  });
  for(let s of [-1,1])steps(3.718*s,0,6.319,3.45,.602,4,.182);
  box(0,.286,6.911,3.459,.573,1.356,stone)
 }
 function seaCaptain(){
  const n=8,r=2.911,z=-.718;
  for(let [y,radius,l,m] of [[.143,r+.19,.286,baseStone],[2.041,r,3.826,lightStone],[.51,r+.07,.157,stone],[2.222,r+.022,.077,stone],[3.978,r+.083,.151,baseStone],[4.091,r+.144,.125,lightStone]]){
   at(0,0,z,PI/n,()=>cyl(0,y,0,radius,l,m,n))
  }
  for(let i=0;i<n;i++)at(0,0,z,i*tau/n,()=>{
   const dz=r*cos(PI/n)+.004;
   if(i){
    archWindow(0,.708,dz,.827,1.262,stone,true,true);
    archWindow(0,2.608,dz,.626,.844,baseStone,false,true)
   }else portal(0,.247,dz,1.154,2.182)
  });
  cyl(0,4.317,z,2.577,.476,stone,16);
  canopy(0,4.531,z,2.612,1.933,true,false,24);
  for(let s of [-1,1])column(s*1.372,.253,3.862,2.751,.136);
  box(0,.147,2.991,3.281,.294,2.312,baseStone);
  steps(0,0,4.142,3.313,.281,2,.209);
  box(0,3.056,2.969,3.383,.175,2.538,lightStone);
  roof(0,3.164,2.979,3.494,2.667,.799,0,slate);finial(0,3.953,2.979,.503)
 }
 function seaFort(){
  cyl(0,.426,0,4.364,.852,baseStone,13,3.941);
  for(let i=0;i<23;i++){
   const a=tau*i/23,r=3.913;
   at(sin(a)*r,.282,cos(a)*r,a,()=>cyl(0,0,0,.49+rnd()*.278,.412+rnd()*.224,pick([baseStone,stone]),6,.218+rnd()*.377))
  }
  box(0,.913,0,5.926,.421,5.659,stone);
  box(-.623,3.117,-.391,2.644,4.246,2.511,lightStone);
  belt(-.623,-.391,2.644,2.511,[1.531,2.697,4.946],baseStone);
  both(-.623,-.391,2.644,2.511,()=>{
   panes(0,3.681,0,3,.636,.291,.651,baseStone);
   box(0,4.912,.107,3.051,.143,.417,boards)
  });
  roof(-.623,5.23,-.391,3.246,3.063,.839,0,slate);
  door(-.621,1.126,.882,.836,1.562,true,true);
  at(0,1.064,0,0,()=>{
   for(let s of [-1,1]){
    wall(s*2.616,-2.5,s*2.616,2.501,1.518,.511,6,1.518,false);
    wall(.619*s,2.501,2.621*s,2.501,1.293,.486,3,1.293,false);
   }
   wall(-2.613,-2.5,2.612,-2.5,1.438,.509,6,1.438,false);
   for(const a of [-PI/2,PI/2,PI])at(0,0,0,a,()=>{
    box(0,.832,2.193,.689,1.614,1.288,oak);
    rod([0,1.682,1.67],[0,1.881,3.673],.227,0x665335,10,.165);
    cyl(0,1.656,1.847,.228,.203,iron,8);
    rod([0,1.88,3.659],[0,1.883,3.726],.19,brass,10);
    rod([0,1.88,3.721],[0,1.883,3.739],.118,black,10)
   })
  });
  steps(0,0,2.812,1.311,1.118,6,.218)
 }
 return [divan,doubleBath,southCurve,iskelesi,seaCaptain,seaFort]
}
