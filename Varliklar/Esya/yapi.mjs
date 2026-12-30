import {PI,TAU,sin,cos,abs,sqrt,pow,max,min,hypot,signs,X,Y,Z,plus,sub,mul,cross,unit,lerp,each,row,around,wood,linen,metal,leather,stone,leaf,straw,oak,dark,grain,edge,ivory,tan,red,petrol,blue,gold,bronze,iron,steel,coal,hide,rope,rug} from './tezgah.mjs';
import {wheels} from './yol.mjs';
import {siege} from './ocak.mjs';
// E11 · İmar ve bakım sahneleri.
export function construction(b){
 const {at,box,beam,rod,ball,face,grid,lathe,ring,pipe,rnd,noise,pick}=b;
 const chalk=stone(0xd3b894),washed=stone(0xc7ae8e),pale=stone(0xf1d6af);
 function stonework(){
  for(const t of signs)for(const side of signs){
   const x=side*.344,z=.219*t;
   at([x,.173,z],noise(.033),()=>box(pick([chalk,pale,washed]),0,0,0,.684,.341,.424,.019));
   if(side===1)at([.042,.514,z],noise(.017),()=>box(chalk,0,0,0,.951,.327,.422,.021))
  }
 }
 function timber(){
  each(3,(i,u)=>each(2,(j,v)=>{
   const x=(i-1)*.364,y=.172+j*.352;
   at([x,y,noise(.094)],noise(.018),()=>{
    box((i+j)%3?grain:oak,0,0,0,.36,.333,2.784,.022);
    for(const s of signs)for(const r of [.048,.091,.122])ring(oak,[.012,0,s*1.392],r,.003,'z',13,r*.918,4)
   })
  }));
  for(const z of [-.876,.926]){
   for(const d of [-.061,0,.058]){
    const x=.557,y=.714;
    pipe(rope,[[-x,.104,z+d],[-x,.607,z+d],[-.469,y,z+d],[.503,y,z+d],[x,.657,z+d],[x,.082,z+d],[.447,.003,z+d],[-.46,.003,z+d]],.034,6,true)
   }
   ball(rope,.595,.534,z,.074,.071,.073,8,5);
   for(const s of signs)pipe(rope,[[.58,.537,z],[.664,.374,z+.061*s],[.628,.091,z+.088*s]],.024,5)
  }
 }
 function crane(){
  const mast=-.431;
  for(const t of signs)at([mast,0,0],t*PI/4,()=>{
   box(oak,0,.124,0,3.168,.243,.237,.018);
   for(const s of signs){
    beam(grain,[.884*s,.199,0],[0,1.147,0],.133,.157,.016);
    box(iron,1.402*s,.128,0,.156,.25,.254,.015);
    box(iron,.912*s,.128,0,.094,.24,.25,.012)
   }
  });
  box(oak,mast,1.967,0,.266,3.884,.241,.021);
  beam(grain,[mast,3.164,0],[1.857,3.936,0],.218,.155,.018);
  beam(oak,[mast,1.805,0],[1.474,3.788,0],.136,.153,.018);
  for(const y of [1.036,1.82,3.194,3.784]){
   box(iron,mast,y,0,.286,.125,.282,.013);
   ball(bronze,mast,y,.144,.032,.032,.022,8,4)
  }
  for(const z of [-.458,.448]){
   box(oak,-1.196,.462,z,.181,.901,.135,.016);
   box(oak,-1.196,.127,z,.694,.225,.178,.01);
   beam(grain,[-1.407,.111,z],[-1.196,.639,z],.083,.113)
  }
  rod(oak,[-1.196,.713,-.681],[-1.196,.713,.653],.142,.142,10);
  each(16,i=>ring(rope,[-1.196,.713,(i-7.5)*.042],.147,.028,'z',14,.147,5));
  for(const z of [-.561,.576])rod(iron,[-1.196,.713,z],[-1.196,.713,z+.087],.196,.196,12);
  around(8,(i,a)=>rod(grain,[-1.196,.713,.609],[-1.196+.479*cos(a),.713+.479*sin(a),.609],.041,.038,8));
  for(const [x,y] of [[mast,3.879],[1.76,3.929]]){
   rod(dark,[x,y,-.132],[x,y,.136],.15,.15,12);
   ring(iron,[x,y,.159],.103,.026,'z',14,.103,6);
   rod(steel,[x,y,.11],[x,y,.207],.032,.031,8)
  }
  for(const z of [-.183,.184])pipe(rope,[[-1.348,.717,z],[mast-.153,3.899,z],[mast,4.009,z],[1.764,4.097,z],[1.899,3.973,z],[1.899,2.28,z*.25]],.026,6);
  rod(dark,[1.899,2.314,-.087],[1.899,2.314,.087],.109,.109,10);
  pipe(iron,[[1.89,2.295,0],[1.891,2.08,0],[2.024,1.97,0],[2.024,1.847,0],[1.91,1.766,0],[1.786,1.815,0],[1.767,1.967,0]],t=>.048*(1.06-t**5),8)
 }
 function scaffold(){
  for(const x of [-1.788,0,1.788]){
   for(const z of [-.489,.489]){
    rod(oak,[x,0,z],[x,3.875,z],.072,.063,8);
    for(const y of [.25,1.375,2.966,3.68]){
     for(const d of [-.054,0,.054])ring(rope,[x,y+d,z],.086,.023,'y',8,.1,5)
    }
   }
   for(const y of [.249,1.35,2.931,3.711])rod(grain,[x,y,-.64],[x,y,.655],.053,.068,8)
  }
  for(const z of [-.489,.489]){
   for(const y of [.265,1.347,2.94,3.703])rod(oak,[-1.941,y,z],[1.941,y,z],.056,.056,8)
  }
  for(const y of [1.396,2.984]){
   each(5,i=>box(i%2?grain:oak,0,y,(i-2)*.18,3.779,.087,.176,.009));
   for(const x of [-.895,.895])for(const s of signs){
    rod(grain,[x-.89*s,y-1.269,-.516],[x+.89*s,y,-.516],.048,.043,7)
   }
  }
  at([1.133,.036,.99],0,()=>siege(b).ladder(3.129,1.01,.319))
 }
 function rubble(){
  ball(stone(0xb69470),0,.104,0,.77,.308,.487,10,5,.186);
  each(27,i=>{
   const x=noise(.787),z=noise(.479),y=.248*max(0,1-abs(x)*1.328-abs(z));
   at([x,y+.091,z],[noise(.411),noise(PI),noise(.39)],()=>box(pick([chalk,washed,stone(0xa46a4b)]),0,0,0,.263+rnd()*.159,.122+rnd()*.163,.184,.043))
  });
  each(6,(i,t)=>{
   at([noise(.397),.254+rnd()*.124,noise(.201)],[noise(.344),noise(1.046),noise(.374)],()=>{
    for(const r of [.194,.163])grid(stone(i%3?0xc8643d:0xa85734),10,1,(u,v)=>[r*cos(u*PI),r*sin(u*PI),.617*(v-.5)],r<.17);
    for(const z of [-.309,.309])grid(stone(0xdc885c),10,1,(u,v)=>[(.163+.031*v)*cos(u*PI),(.163+.031*v)*sin(u*PI),z])
   })
  });
  each(37,()=>ball(pick([washed,pale,stone(0x945943)]),noise(.947),.042,noise(.589),.061,.056,.058,5,4,.146))
 }
 function trough(){
  for(const s of signs){
   box(washed,.664*s,.049,0,.289,.12,.636,.023);
   box(chalk,0,.382,s*.281,1.75,.511,.129,.029);
   box(pale,.819*s,.375,0,.135,.502,.482,.024);
   box(washed,0,.124,s*.285,1.768,.096,.114,.021);
   for(const i of [-1,0,1]){
    const x=i*.385;
    ring(pale,[x,.364,s*.346],.121,.019,'z',8,.119,5);
    for(const j of signs)pipe(washed,[[x,.35,s*.349],[x+j*.052,.417,s*.347],[x,.459,s*.347]],.014,5)
   }
   for(const x of [-.729,.729])for(const y of [.188,.53])box(washed,x,y,s*.337,.082,.062,.029,.009)
  }
  box(washed,0,.168,0,1.746,.142,.591,.017);
  grid(0x347177,27,10,(u,v)=>[1.52*(u-.5),.561+.006*sin(u*45+v*14),(.5-v)*.456],false,(u,v)=>.976+.162*cos(u*46+v*14));
  for(let i=0;i<13;i++){
   const x=noise(.676),z=noise(.191);
   rod(0x7ba8a0,[x,.567,z],[x+.056,.568,z],.002,.003,4,true)
  }
 }
 return {'cut-stone':stonework,timber,crane,scaffold,rubble,trough}
}
