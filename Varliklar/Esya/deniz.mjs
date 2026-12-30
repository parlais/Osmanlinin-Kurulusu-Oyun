import {PI,TAU,sin,cos,abs,sqrt,pow,max,min,hypot,signs,X,Y,Z,plus,sub,mul,cross,unit,lerp,each,row,around,wood,linen,metal,leather,stone,leaf,straw,oak,dark,grain,edge,ivory,tan,red,petrol,blue,gold,bronze,iron,steel,coal,hide,rope,rug} from './tezgah.mjs';
import {goods} from './carsi.mjs';
// E03, E07 · Baş ve kıçtaki posta genişliği, borda yüksekliği ve arma gemi türüne bağlı.
export function coast(b){
 const {at,box,beam,rod,ball,face,grid,lathe,ring,pipe,rnd,noise,pick}=b;
 const {barrel,crate}=goods(b);
 function hull(kind){
  const cog=kind===2,g=kind===1,boat=kind===0;
  const l=[6.73,15.65,11.92][kind],width=[2.44,2.46,4.72][kind],h=[.984,1.27,2.05][kind],w=width*.5;
  const rise=t=>h*(.53*pow(abs(t),3.32)+(t<0&&cog?.467*t*t:0));
  const beamAt=t=>w*(.029+.971*pow(max(0,1-t*t),[.714,.649,.526][kind]));
  const p=(t,q,s=1,dx=0)=>[(beamAt(t)*(.131+.869*sqrt(q))+dx)*s,rise(t)+h*q,l*.5*t*(.87+.13*q)];
  const line=(m,q,thick,dx=0)=>signs.forEach(s=>pipe(m,row(27,(_,u)=>p(u*2-1,q,s,dx)),thick,6));
  const L=boat?6:9;
  each(L,(i,u)=>{
   const m=i===L-2?(cog?petrol:red):[dark,oak,grain,oak][i%4];
   for(const s of signs)grid(m,26,1,(f,v)=>p(f*2-1,u+v/L,s,-v*.013),s===1,(a,t)=>.747+t*.24)
  });
  for(const s of signs){
   const end=p(s,1,0);
   beam(dark,p(s,0,0),[0,end[1]+.29,end[2]+.062*s],.132,.139,.017);
   rod(bronze,[0,end[1]+.251,end[2]+.063*s],[0,end[1]+.35,end[2]+.07*s],.098,.052,8);
   for(const t of [-.84,-.643,-.38,-.19,.033,.241,.433,.613,.82]){
    pipe(dark,row(6,(_,u)=>p(t,u,s,-.056)),.041,5)
   }
  }
  line(dark,1,.058);line(dark,.667,.037);
  line(cog?gold:edge,.939,.024,.01);
  line(bronze,.83,.014,.018);
  if(cog)line(gold,.6,.026);
  pipe(dark,row(20,(_,u)=>p(u*2-1,0,0)),.067,6);
  const floor=boat?.401:g?.769:.908;
  grid(oak,1,26,(u,v)=>p(2*v-1,floor,2*u-1),true);
  each(boat?22:33,(i,u)=>{
   const z=(u*2-1)*.937;
   const a=p(z,floor,-.959),d=p(z,floor,.959);
   beam(i%4?grain:oak,a,d,l*(boat?.039:.026),.075)
  });
  if(!cog){
   const N=g?12:3;
   each(N,(i,u)=>{
    const f=(2*i/(N-1)-1)*(g?.561:.475);
    const a=p(f,.816,-.947),z=p(f,.816,.947);
    beam(i%2?grain:oak,a,z,g?.224:.32,.081,.009);
    if(g)for(const s of signs){
     const start=[s*.366,1.588+rise(f),a[2]-.204],end=[s*1.92,.442+rise(f),a[2]+.882];
     rod(edge,start,end,.033,.042,7);
     beam(red,lerp(start,end,.79),plus(end,[s*.04,-.062,.043]),.168,.049)
    }
   });
  }
  const mastH=[4.91,7.55,9.03][kind],mz=g?.536:cog?.135:-.185;
  const top=[0,mastH,mz],mast=[0,h*.282,mz];
  rod(oak,mast,top,boat?.082:.133,boat?.047:.082,13);
  for(const y of [.492,.874,.951])rod(dark,[0,mastH*y,mz],[0,mastH*y+.068,mz],.105,.105,10);
  for(const s of signs){
   rod(rope,[0,mastH*.91,mz],p(s,.998,0),.018,.018,6);
   for(const t of [-.264,.261])rod(dark,[0,mastH*.859,mz],p(t,1,s),.016,.014,5)
  }
  if(cog){
   for(const y of [7.495,7.742,7.948])ring(dark,[0,y,mz],.433,.033,'y',12,.433,5);
   rod(oak,[0,7.283,mz],[0,7.66,mz],.212,.459,12);
   const w=2.32;
   rod(grain,[-w,7.236,mz],[w,7.236,mz],.078,.077,10);
   const sail=(x,t)=>[w*x*(.901+.065*t),7.22-4.581*t+.285*t*(1-x*x),mz+.119+.787*sin(PI*t)*(.85-.29*x*x)+.109*(1-x*x)];
   grid(ivory,24,15,(u,t)=>sail(u*2-1,t),true);
   each(11,i=>pipe(tan,row(14,(_,t)=>plus(sail((i-5)/5,t),[0,0,.006])),.014,4));
   for(const s of signs){
    rod(rope,sail(s,1),p(.265,1,s),.023,.023);
    for(const dx of [-.172,.172])rod(dark,[dx,7.66,mz],[s*1.962,2.025,-1.833+dx*4],.024,.025,5);
    each(13,(i,t)=>{
     const a=e=>lerp([s*1.962,2.025,-1.833+e*4],[e,7.66,mz],t);
     rod(tan,a(-.172),a(.172),.019,.02,5)
    })
   }
  }else{
   const low=g?[.024,2.082,5.582]:[-.082,1.482,2.788],high=g?[.123,7.529,-3.499]:[.121,4.893,-2.133];
   rod(oak,low,high,g?.066:.042,g?.052:.033,10);
   if(g){
    const a=plus(low,[0,-.086,0]),d=plus(high,[0,-.085,0]);
    rod(ivory,a,d,.099,.154,11);
    each(12,(i,t)=>rod(dark,lerp(a,d,t+.013),lerp(a,d,t+.018),.154,.153,8));
    box(dark,0,1.665,-5.071,1.585,.142,2.25,.022);
    for(const x of signs)for(const z of [-6.006,-4.196])rod(bronze,[x*.717,1.668,z],[x*.717,2.797,z],.041,.041,7);
    grid(red,12,1,(u,v)=>[.801*sin(PI*(u-.5)),2.729+.494*sin(PI*u),-6.15+v*2.223],true);
    for(const z of [-6.15,-3.927])pipe(gold,row(15,(_,u)=>[.801*sin(PI*(u-.5)),2.729+.494*sin(PI*u),z]),.034,6);
   }else{
    const end=[.052,1.462,-1.863];
    const sail=(u,t)=>plus(lerp(lerp(high,low,u),end,t),[.556*sin(t*PI)*(1-.5*u),.081*sin(u*PI)*t,.19*sin(t*PI)]);
    grid(ivory,16,12,(u,t)=>sail(u,t),false,(u,t)=>.984+.042*cos(7*TAU*u));
    for(const s of [0,1])pipe(tan,row(12,(_,t)=>sail(s,t)),.017,5);
    rod(rope,end,p(-.88,1,1),.016,.015,5);
   }
  }
  if(cog||g){
   const y=mastH-.084;
   grid(red,11,3,(u,v)=>[sin(TAU*u)*.125,y-(1-u)*v*.596-.148*u,mz-u*1.993]);
   ball(gold,0,mastH+.052,mz,.112,.111,.11,9,5);
  }
  if(cog)for(const s of signs){
   const t=s<0?-.761:.797,y=s<0?3.281:2.795,z=5.831*t,r=1.254;
   box(oak,0,y-.494,z,2.413,1,1.792,.078);
   box(grain,0,y,z,2.736,.12,1.977,.019);
   for(const a of signs){
    for(const yy of [-.683,-.236,.056,.39]){
     box(yy===.056?bronze:dark,0,y+yy,z+.937*a,2.649,.074,.088);
     box(dark,1.268*a,y+yy,z,.082,.074,1.883)
    }
    each(6,i=>{
     const x=(i-2.5)*.458;
     box(grain,x,y+.263,z+a*.907,.256,.47,.187);
     if(i<5)box(oak,r*a,y+.263,z+(i-2)*.369,.151,.466,.188);
     box(coal,x*.842,y-.459,z+a*.902,.185,.207,.036)
    });
   }
   if(s===1){
    at([-.873,1.922,1.325],.243,()=>barrel(false));
    at([.388,1.924,1.874],-.153,()=>crate())
   }
  }
 }
 function raft(){
  each(10,i=>{
   const x=(i-4.5)*.287;
   rod([grain,oak,dark][i%3],[x,.151,-2.432+noise(.057)],[x,.151,2.421+noise(.061)],.144,.142,9);
   for(const s of signs)rod(edge,[x,.151,2.392*s],[x,.151,2.472*s],.119,.117,9)
  });
  for(const s of signs){
   box(oak,0,.352,s*1.661,2.963,.132,.225,.018);
   for(const x of [-1.193,-.312,.312,1.193])for(const d of [-.027,.027])ring(rope,[x+d,.227,s*1.663],.231,.025,'x',12,.181,6)
  }
 }
 function gangway(){
  for(const s of signs){
   beam(oak,[s*.671,.073,-2.472],[s*.671,.348,2.472],.168,.136,.011);
   const post=(u,d=0)=>[s*.865,1.139+d+.273*u,4.505*(u-.5)];
   each(3,i=>{
    const [x,y,z]=post(i/2);
    box(oak,x,y*.5,z,.148,y,.15,.012);
    for(const dy of [-.133,-.087])ring(rope,[x,y+dy,z],.115,.024,'y',8,.115,5);
    if(i<2)pipe(rope,row(10,(_,u)=>post((i+u)/2,-.078-.161*sin(PI*u))),.028,6)
   })
  }
  each(21,(i,t)=>box(i%3?grain:oak,0,.185+.276*t,(i-10)*.237,1.671,.092,.231,.011))
 }
 function chain(){
  each(12,i=>at([.399*(i-5.5),.133+.027*cos(i*.529),0],[i%2?.35:1.78,0,0],()=>{
   ring(metal(i%2?0x75432d:0x584238),[0,0,0],.293,.066,'y',20,.162,8)
  }))
 }
 function slipway(){
  for(const s of signs){
   beam(oak,[s*1.44,.221,-3.878],[s*1.44,1.528,3.856],.314,.279,.03);
   for(const u of [.097,.37,.69,.941]){
    const z=(u-.5)*7.578,x=s*1.44,y=.261+u*1.23;
    box(grain,x,y/2,z,.286,y,.303,.027);
    beam(oak,[x,.136,z-.988],[x,y-.01,z],.172,.168,.018);
    box(dark,x,.124,z-.343,.492,.236,1.629,.022);
    box(stone(0xb49878),x,.068,z,.781,.139,.784,.031);
    ring(iron,[x,y*.713,z],.212,.022,'y',8,.217,5)
   }
  }
  each(9,(i,t)=>{
   const z=(i-4)*.855,y=.319+i*.145;
   rod(i%3?grain:oak,[-1.349,y,z],[1.342,y,z],.181,.181,12);
   for(const s of signs)rod(iron,[s*1.479,y,z],[s*1.646,y,z],.065,.071,9)
  })
 }
 return {boat:()=>hull(0),galley:()=>hull(1),cog:()=>hull(2),raft,gangway,chain,slipway}
}
