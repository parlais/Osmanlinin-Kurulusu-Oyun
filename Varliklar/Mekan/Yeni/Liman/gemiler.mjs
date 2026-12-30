// 1538 · Y10'un ikinci sırası. Pruva +Z'de, kürek palaları iskele ve sancakta.
// Kaplama sıraları, baş bodoslaması, küpeşte ve direkler üç tipte farklıdır.
import {timber,boards,oak,teal,linen,scarlet,iron,black,brass,cream,umber} from '../../geometri.mjs';
const {PI,sin,cos,sqrt,abs}=Math;
const rope=0x805533,gilt=0xe0ac56,wax=0xe3bd7b,seam=0xb89b76;
const red={...scarlet,base:0x9b2b1f,tint:0xac2f1f};
const canvas={...linen,tint:0xfff1db,base:0xf3dfb9,size:2.4};
const wood={...boards,tint:0xd5ad85,base:0x99522c};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function fleet(k,p,h,s,e,a){
 const {at,box,face,beam,rod,cyl,ring,sphere,pick}=k;
 const thread=(u,v,r=.015,col=rope)=>rod(u,v,r,col,4,r,false);
 function cable(path,r=.024,col=rope){
  for(let j=1;j<path.length;j++)thread(path[j-1],path[j],r,col);
 }
 function coil(x,y,z,n=4){
  for(let i=0;i<n;i++)ring(x,y+.044+i*.062,z,.287+i*.006,.035,0xc79b5d,10,4);
 }
 // Sarma, seren boyunca bağ noktaları arasında kendi ağırlığıyla sarkar.
 function furled(A,B){
  const n=8;
  for(let j=0;j<n;j++){
   const weight=.253+.241*sin(PI*(j+.5)/n);
   const q=(v,f)=>{
    let [x,y,z]=mix(A,B,(j+v)/n);
    let sag=weight*sqrt(Math.max(0,sin(v*PI)));
    return [x+(.06+sag*.546)*cos(f*PI/3),y-.063-sag*(.829+.508*sin(f*PI/3)),z];
   };
   for(let i=0;i<6;i++)for(let t=0;t<6;t++)
    face(q(i/6,t),q((i+1)/6,t),q((i+1)/6,t+1),q(i/6,t+1),canvas,undefined,.925+t*.028);
   const start=mix(A,B,(j+.98)/n),end=mix(A,B,(j+1.018)/n);
   rod(start,end,.165,rope,7);
   const point=v=>q(v,0);
   cable([point(.087),point(.339),point(.643),point(.944)],.013,seam);
  }
 }
 function lateen(A,B,C,n=10,belly=.658){
  // Üçgen ağın son sırası tek tepeye toplanır. Baştan sona kavisli bir alt yaka.
  rod(A,B,.098,boards,9,.06);
  const q=(i,j)=>{
   const t=j/n,u=i/n,v=1-u-t,delta=sin(PI*u)*sin(PI*v);
   return [
    A[0]*v+B[0]*u+C[0]*t+belly*(4*(u*t+u*v+t*v))*(1-v*u*2)*sin(t*PI*.884),
    A[1]*v+B[1]*u+C[1]*t+.796*t*v*4+.022*delta,
    A[2]*v+B[2]*u+C[2]*t+.709*t*u*4
   ];
  };
  for(let j=0;j<n;j++)for(let i=0;i<n-j;i++){
   const last=i+j===n-1;
   const uv=[i,j].map(t=>.036+t/n*.9),[u,v]=uv,s=.9/n;
   face(q(i,j),q(i+1,j),last?q(i,j+1):q(i+1,j+1),last?null:q(i,j+1),canvas,
    [[u,v],[u+s,v],[u+(last?0:s),v+s],[u,v+s]],.951+.051*(i%2));
   if(!j){
    const at=(i+.36)/n;
    rod(mix(A,B,at-.0034),mix(A,B,at+.0034),.116,rope,6);
   }
   if(i%2===0)thread(q(i,j),q(i,j+1),.009,seam);
   if(i===0)thread(q(i,j),q(i,j+1),.021,wax);
   if(last)thread(q(i+1,j),q(i,j+1),.022,wax);
  }
 }
 function squareSail(z,y,W,H){
  const n=12,m=8;
  const q=(i,j)=>{
   const u=2*i/n-1,t=j/m;
   return [
    u*(.5*W+.219*sin(PI*t)),
    y-H*t+.663*t*(1-u*u),
    z+.351*t+(.746+.536*(1-u*u))*sin(PI*t)+.051*sin(u*PI*6)*sin(t*PI)
   ];
  };
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const uv=(i,j)=>[.032+i*.935/n,.961-j*.935/m];
   face(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),canvas,[uv(i,j),uv(i+1,j),uv(i+1,j+1),uv(i,j+1)],i%2?.943:1);
   if(j%3===2)thread(q(i,j),q(i+1,j),.012,seam);
   if(i%2===0)thread(q(i,j),q(i,j+1),.013,seam);
   if(j===m-1)thread(q(i,m),q(i+1,m),.025,wax);
   if(i===n-1)thread(q(n,j),q(n,j+1),.026,wax);
  }
  for(let direction of [-1,1]){
   const tip=direction*(W/2+.246);
   rod([0,y+.063,z],[tip,y+.063,z],.107,oak,8,.057);
   thread([tip,y+.065,z],[0,y+2.573,z-.143],.021);
   for(let i=0;i<4;i++){
    const x=(.184+i*.241)*tip;
    ring(x,y+.053,z,.096,.034,rope,7,4,'yz');
   }
  }
  return [q(0,m),q(n,m)];
 }
 function mast(x,y,z,H,r,top=false){
  const Y=y+H;
  cyl(x,y+H*.5,z,r,H,boards,10,r*.569);
  for(let t of [.031,.336,.636,.94,.985])
   cyl(x,y+H*t,z,r*(1.164-t*.391),r*.476,t<.9?timber:brass,9);
  sphere(x,Y+.073,z,r*.609,r*.853,r*.609,gilt,7,4);
  if(top){
   const floor=Y-1.582;
   cyl(x,floor-.211,z,.351,.388,oak,10,.851);
   cyl(x,floor,z,.887,.116,boards,10);
   for(let i=0;i<10;i++){
    const point=j=>[x+.839*sin(j*PI/5),floor+.641,z+.839*cos(j*PI/5)];
    const u=point(i);
    thread(u,[u[0],floor,u[2]],.058,timber);
    thread(u,point(i+1),.048,gilt);
   }
  }
  return [x,Y,z];
 }
 function shrouds(X,y,z,head,wide,ties=8,n=4){
  for(let q of [-1,1]){
   const f=(t,v)=>mix([q*X,y,z+v*wide],[head[0]+q*.136,head[1],head[2]+v*.091],t);
   for(let i=0;i<n;i++)thread(f(0,2*i/(n-1)-1),f(1,2*i/(n-1)-1),.021,rope);
   for(let k=1;k<ties;k++){
    const t=k/ties;
    thread(f(t,-1),f(t,1),.012,rope);
   }
  }
 }
 function hull(L,R,Y,type){
  const g=type===2,big=type===1,n=g?24:20;
  const width=t=>R*(1-.964*Math.pow(abs(t),g?3.8:3.25))*(1-.062*t);
  const sheer=t=>Y+(t>0?g?.946:.423:g?.798:.483)*Math.pow(abs(t),3);
  const coat=g?[timber,oak,boards,oak,wood,wood,timber]:[timber,oak,wood,wood,big?red:teal,oak];
  const layers=g?[[0,.048],[.111,.411],[.24,.704],[.483,.922],[.677,1],[.873,.991],[.958,.936],[1,.939]]:
   [[0,.053],[.174,.557],[.391,.863],[.579,.994],[.686,1],[.915,.992],[1,.966]];
  const station=(i,side,row)=>{
   const t=2*i/n-1,[y,w]=layers[row];
   return [side*width(t)*w,y*sheer(t)+(1-y)*.271*t*t,t*L*.5*(1-(1-y)*(t>0?.091:.049))];
  };
  const last=layers.length-1;
  for(let q of [-1,1])for(let j=0;j<last;j++)for(let i=0;i<n;i++){
   const pt=(l,r)=>station(l,q,r);
   const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1);
   face(a,b,c,d,coat[j],[[.012,.043],[.904,.043],[.904,.309],[.012,.309]],.94+.03*(i%3));
   if(j===last-1||j===last-2||j===3)thread(c,d,.042,g||big?gilt:wax);
   if(g&&j===2)thread(c,d,.051,timber);
   if(j!==last-1)continue;
   for(let row=0;row<2;row++){
    const point=(i,r)=>mix(station(i,q,last),station(i,-q,last),r/4);
    face(point(i,row),point(i+1,row),point(i+1,row+1),point(i,row+1),row?boards:wood,
     [[.019,.014],[.019,.423],[.225,.423],[.225,.014]],.921);
   }
   if(i%2===0&&(!g||i<3||i>21))cyl(d[0],d[1]+.157,d[2],.049,.317,timber,5);
   if(!g||i<3||i>21)thread([c[0],c[1]+.314,c[2]],[d[0],d[1]+.314,d[2]],.041,oak);
  }
  for(let i=0;i<n;i++){
   face(station(i,-1,0),station(i+1,-1,0),station(i+1,1,0),station(i,1,0),timber);
  }
  for(let i of [0,n]){
   for(let j=0;j<last;j++)face(station(i,1,j),station(i,-1,j),station(i,-1,j+1),station(i,1,j+1),oak);
   const a=station(i,1,0),b=station(i,1,last),d=[0,b[1]+.588,b[2]*1.007];
   beam([0,a[1],a[2]],d,.169,timber);
   rod(d,[0,d[1]+.107,d[2]],.118,gilt,7);
  }
  return {width,sheer};
 }
 function oars(L,R,Y,n,start,end,W){
  for(let j=0;j<n;j++){
   const z=start+(end-start)*j/(n-1);
   box(0,Y+.086,z,2*R-.348,.123,.247,boards);
   for(let q of [-1,1]){
    const a=[q*.401,Y+.534,z-.176],b=[q*(W-.731),.507,z-.874],c=[q*W,.334,z-1.11];
    rod(a,b,.044,boards,6,.063);
    beam(b,c,.178,wood,.088);
    box(q*R,Y+.251,z-.31,.127,.446,.106,timber);
    if(j%2===0)ring(q*R,Y+.398,z-.309,.095,.026,rope,6,3,'yz');
   }
  }
  for(let q of [-1,1]){
   const z=(end+start)/2;
   box(q*R,Y+.237,z-.315,.151,.397,end-start+.899,n===17?red:teal);
   for(let y of [.071,.432])box(q*R,Y+y,z-.315,.173,.069,end-start+.976,n===17?gilt:boards);
   if(n===17)for(let j=0;j<n;j++){
    const u=start+(end-start)*j/(n-1)-.312;
    box(q*R,Y+.254,u,.181,.305,.056,brass);
   }
  }
 }
 function command(){
  const z=-6.744,w=1.307,d=1.422,y=1.863,h=1.667;
  box(0,y-.26,z,w*1.883,.49,d*2,red);
  box(0,y,z,w*2,.137,d*2.046,boards);
  hTrim();
  function hTrim(){
   for(let q of [-1,1]){
    for(let sign of [-1,1]){
     const x=w*q,Z=z+sign*d;
     cyl(x,y+h/2,Z,.073,h+.231,boards,7);
     sphere(x,y+h+.211,Z,.119,.176,.119,brass,7,3);
     cyl(x,y+.444,Z,.113,.137,gilt,7);
    }
    box(q*w,y+.696,z,.113,.134,d*2,gilt);
    for(let j=0;j<9;j++)cyl(q*w,y+.356,z+d*(j/4-1),.041,.651,oak,6);
    box(q*w,y-.236,z,.127,.339,d*2,red);
    for(let u of [-.451,-.072])box(q*w,y+u,z,.182,.056,2*d+.079,gilt);
   }
   for(let j=0;j<7;j++)cyl(w*(j/3-1),y+.337,z-d,.048,.674,timber,5);
   box(0,y+.681,z-d,w*2,.132,.139,gilt);
  }
  for(let i=0;i<10;i++){
   const q=(i,s)=>[w*1.067*(2*i/10-1),y+h+.691*sin(PI*i/10),z+s*d*1.061];
   face(q(i,1),q(i+1,1),q(i+1,-1),q(i,-1),red,undefined,i%2?.898:1);
   for(let side of [-1,1])thread(q(i,side),q(i+1,side),.042,gilt);
   if(!(i%3))thread(q(i,1),q(i,-1),.026,gilt);
  }
  for(let q of [-1,1])for(let i=0;i<9;i++){
   const x=q*w*1.072,u=z+d*1.059*(i/4.5-1),Y=y+h;
   face([x,Y,u],[x,Y,u+.34],[x,Y-.239,u+.171],null,scarlet);
   thread([x,Y,u],[x,Y-.237,u+.171],.031,gilt);
   thread([x,Y-.237,u+.171],[x,Y,u+.34],.031,gilt);
  }
 }
 function galley(large){
  const L=large?17.347:12.686,R=large?1.218:.93,Y=large?1.318:.929;
  hull(L,R,Y,large?1:0);
  oars(L,R,Y,large?17:8,large?-4.779:-3.641,large?5.192:3.366,large?4.517:3.971);
  const tip=[0,large?.817:.476,L*.5+(large?2.212:1.667)];
  for(let q of [-1,1]){
   const z=L/2;
   cable([[q*.611,Y*.646,z*.868],[q*.162,Y*.747,z],tip],large?.087:.063,gilt);
   if(large)for(let j=0;j<5;j++){
    const u=.708+.037*j,x=R*(1-.964*Math.pow(u,3.25))*.947;
    ring(q*x,Y*.842+.217*Math.pow(u,3),z*u,.094,.023,gilt,7,3,'yz');
   }
  }
  beam([0,Y*.719,L*.5-.951],tip,.143,large?gilt:oak);
  beam([0,.242,-L*.5+.274],[0,Y+.237,-L*.5-.085],.166,oak,.392);
  const z=large?1.421:.151,top=mast(0,Y,z,large?9.713:6.763,large?.147:.124);
  const A=[.094,Y+.869,L*.5+.501],B=[.119,large?11.936:8.876,large?-4.071:-3.802];
  if(large){
   lateen(A,B,[.121,2.594,-3.542],11,.634);
   command();
   const rear=mast(0,Y,-4.686,5.789,.115);
   lateen([.081,2.563,-2.131],[.123,7.826,-7.034],[.11,4.236,-7.772],7,.341);
   thread([0,4.248,-7.772],[0,2.069,-8.276],.018);
   thread(rear,[0,Y+.331,-7.857],.021);
   thread(rear,[0,Y+.279,-2.126],.017);
   shrouds(1.042,Y+.268,-4.433,[0,5.94,-4.686],.391,7,3);
   thread([.121,2.594,-3.542],[0,Y+.479,-4.33],.023);
  }else{
   rod(A,B,.089,boards,9,.062);
   furled(A,B);
   coil(0,Y+.24,-4.898,5);
   coil(.031,Y+.241,4.658,3);
  }
  // Seren ve direğin buluşma noktasına mandar ile boğata.
  const junction=mix(A,B,(A[2]-z)/(A[2]-B[2]));
  for(let j=-1;j<=1;j++)ring(.067,junction[1]+j*.134,z,.218,.034,rope,9,4);
  thread([0,junction[1]+.366,z],mix(A,B,.548),.032,rope);
  thread(top,[0,Y+.846,L*.5],.025);
  thread(top,[0,Y+.483,-L*.355],.017);
  thread(A,[0,Y+.246,L*.442],.028);
  thread(top,mix(A,B,.516),.026);
  thread(top,mix(A,B,.763),.018);
  shrouds(R,Y+.394,z-.589,[0,top[1]-.631,z],.741,11,4);
 }
 function galleon(){
  const L=14.273,Y=3.016,R=2.216;
  const {width,sheer}=hull(L,R,Y,2);
  // Baş ve kıç kaleleri, alttaki gövdeden dışa taşan kat döşemeleri.
  function castle(x,y,z,w,d,count){
   for(let k=0;k<count;k++){
    const X=x,U=y+k*1.339,W=w+.12*k,D=d+.136*k;
    box(X,U+.671,z,W,1.363,D,oak);
    for(let t of [.197,1.17])box(X,U+t,z,W+.184,.101,D+.181,gilt);
    box(X,U+.709,z,W+.097,1.041,D+.092,wood);
    h.both(X,z,W+.117,D+.114,(l,q,side)=>{
     const n=side?4:3;
     for(let i=0;i<n;i++){
      const u=l*((i+.5)/n-.5),y=U+.39,mat=count>1?gilt:brass;
      face([u-.181,y,.061],[u+.181,y,.061],[u+.181,y+.515,.061],[u-.181,y+.515,.061],black);
      for(let dir of [-1,1])box(u+.207*dir,y+.234,.052,.059,.536,.098,oak);
      const pt=(i,d)=>[u-(.181+d)*cos(PI*i/6),y+.515+(.147+d)*sin(PI*i/6),.061+d*.32];
      for(let t=0;t<6;t++){
       face(pt(t,0),pt(t+1,0),[u,y+.515,.061],null,black);
       face(pt(t,0),pt(t+1,0),pt(t+1,.063),pt(t,.063),mat);
      }
      face([u-.27,y-.043,.09],[u+.27,y-.043,.09],[u+.27,y+.025,.09],[u-.27,y+.025,.09],gilt);
     }
    });
   }
   const U=y+count*1.339,W=w+.142*(count-1),D=d+.159*(count-1);
   box(x,U,z,W+.194,.258,D+.189,boards);
   h.both(x,z,W+.181,D+.177,l=>{
    for(let j=0;j<=6;j++){
     const u=l*(j/6-.5);
     box(u,U+.354,.014,.059,.761,.081,oak);
     if(j===3)sphere(u,U+.837,0,.112,.131,.112,gilt,6,3);
    }
    box(0,U+.731,.021,l+.125,.112,.133,gilt);
    box(0,U+.307,.032,l+.118,.264,.087,red);
   });
   return U;
  }
  const rear=castle(0,Y+.081,-5.362,2.918,3.142,2);
  const fore=castle(0,Y+.064,5.277,2.776,2.608,1);
  for(let q of [-1,1]){
   for(let j=-3;j<=3;j++){
    const z=j*1.437,y=sheer(z/(L/2))*.751,x=q*width(z/(L/2));
    at(x,y,z,q*PI/2,()=>{
     box(0,0,0,.682,.536,.193,black);
     beam([-.343,.218,0],[-.343,.378,.369],.061,oak);
     beam([.343,.218,0],[.343,.378,.369],.061,oak);
     beam([0,.28,0],[0,.443,.373],.738,timber,.069);
     rod([0,0,.081],[0,0,.446],.124,iron,9,.103,false);
     ring(0,0,.433,.119,.021,bronze,8,4,'xy');
     rod([0,0,.228],[0,0,.241],.104,black,8);
    });
   }
   for(let j=0;j<10;j++){
    const z=(j-5)*.731,x=q*.943*width(z/(L/2)),y=sheer(z/(L/2));
    let zn=z+.731,xn=q*.943*width(zn/(L/2)),yn=sheer(zn/(L/2));
    box(x,y+.171,z,.091,.367,.108,oak);
    thread([x,y+.364,z],[xn,yn+.364,zn],.052,gilt);
   }
   for(let v of [-1,1]){
    const bottom=[v*.799,Y+.091,q*2.86];
    const top=[v*1.174,q<0?rear:fore,q*4.431];
    beam(bottom,top,.115,boards);
    for(let t of [.2,.4,.6,.8]){
     const x=mix(bottom,top,t),end=[x[0]*.761,x[1]+.412,x[2]+q*.234];
     beam(x,end,.071,oak);
    }
   }
   for(let k=0;k<6;k++)box(0,Y+.093+k*.226,q*(3.186+k*.186),1.58,.151,.238,boards);
  }
  const tip=[0,5.917,10.229];
  rod([0,3.619,5.574],tip,.143,boards,9,.069);
  rod([0,1.216,6.723],[0,4.366,7.218],.169,oak,8,.132);
  for(let q of [-1,1]){
   thread(tip,[q*.358,3.158,6.555],.025);
   cable([[q*.702,3.129,6.351],[q*.549,3.076,6.991],[q*.166,3.782,7.889]],.081,gilt);
   ring(q*.233,3.542,7.272,.253,.064,gilt,9,4,'yz');
  }
  // Ön ve ana serenleri birbirinin izdüşümünü tümüyle kapatmasın.
  const tops=[];
  for(let i=0;i<2;i++){
   const z=i?-1.337:3.263,H=i?11.483:9.684,y=Y+H-2.661;
   const head=mast(0,Y,z,H,i?.174:.151,true);
   tops.push(head);
   const targ=squareSail(z+.219,y,i?8.214:7.042,i?4.993:3.966);
   for(let q of [-1,1]){
    const point=targ[q>0?1:0];
    thread(point,[q*1.64,Y+.354,z-1.157],.024);
    thread(head,[q*1.342,Y+.312,z-2.287],.021);
   }
   shrouds(i?2.124:1.91,Y+.339,z-.597,[0,Y+H-1.739,z],.843,12,5);
  }
  const back=mast(0,rear,-5.446,4.788,.109);
  lateen([.113,rear+.912,-3.587],[.117,11.124,-6.842],[.081,rear+.978,-7.108],7,.276);
  thread(tops[0],tip,.024);thread(tops[0],tops[1],.018);thread(tops[1],back,.019);
  for(let x of [-1.341,1.341])thread(back,[x,rear+.712,-6.874],.021);
  coil(-.611,Y+.031,.376,3);
 }
 const bronze=0x886c44;
 return {
  'preveza-bastarda':()=>galley(true),
  'preveza-fusta':()=>galley(false),
  'preveza-galleon':galleon
 };
}
