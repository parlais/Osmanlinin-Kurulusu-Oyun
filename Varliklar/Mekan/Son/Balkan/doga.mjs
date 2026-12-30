import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,brick,slate,brass,iron,umber,black,cream} from '../../geometri.mjs';
import {pi,tau,sin,cos,sides,polar,rock,moss,sand,snow,coal,bark} from './ayrinti.mjs';

export function doga(k,p,h,d){
 const {at,box,beam,cyl,face,panel,rod,sphere,ring,pick,rnd}=k;
 const {cutRock,cliff}=d;
 const foliage=[0x706e25,0x677330,0x888c36,0x566831,0x879446,0x9b962e];
 const sunlight=[0x9c993b,0xa8a044,0x9b9934,0x857c23];
 const shade=[0x344322,0x445221,0x585d1e,0x424b23];
 const pine=[0x354332,0x365032,0x425944,0x365643];
 function tuft(x,y,z,S,colors=foliage,N=8){
  for(let i=0;i<N;i++){
   const a=tau*i/N+rnd()*.292,H=(.43+.57*rnd())*S;
   const P=polar(x,y,z,.048*S,a),Q=polar(x,y,z,.092*S,a+.882),R=polar(x,y+.524*H,z,.399*S,a),V=polar(x,y+.586*H,z,.454*S,a+.253),T=polar(x,y+H,z,.714*S,a);
   face(P,Q,V,R,pick(colors));face(R,V,T,null,pick(colors))
  }
 }
 function ruins(){
  const ground=[[-4.687,5.917],[3.562,5.489],[6.424,3.618],[6.337,.54],[5.998,-3.545],[1.178,-5.819],[-3.973,-5.422],[-6.38,-3.967],[-6.274,1.699]];
  cliff(ground,.482,1.063,rock,moss);
  const hill=[[-4.397,-1.066],[2.151,-1.83],[4.883,-3.092],[2.246,-4.845],[-2.7,-4.719],[-5.077,-3.054]];
  at(0,1.787,-3.058,0,()=>cliff(hill.map(([x,z])=>[x,z+3.058]),1.826,1.183));
  function masonry(x,z,L,H,N,rot=0){
   at(x,0,z,rot,()=>{
    const step=L/N;
    for(let i=0;i<N;i++){
     const X=step*(i+.5-N/2),Y=H*(.62+.31*rnd()),w=step-.007;
     box(X,Y/2,0,w,Y,.412+rnd()*.061,pick([h.mortar,stone,baseStone]));
     box(X+step*(rnd()-.5)*.169,Y+.089,0,w*.849,.194,.389,lightStone,(rnd()-.5)*.183);
     if(i%3)box(X,Y*.478,0,w*.997,.071,.489,brick)
    }
   })
  }
  // Kalenin dışında ana nef, iki yan nef ve taş apsis.
  for(let s of sides){
   masonry(-.865,1.931+s*2.372,7.233,.771,12);
   masonry(-.673,1.931+s*1.341,5.761,.346,10);
   for(let x of [-2.991,-.816,1.423]){
    box(x,.303,1.926+s*1.346,.535,.604,.527,baseStone);
    cyl(x,.744,1.926+s*1.346,.194,.311+rnd()*.21,stone,8)
   }
   masonry(2.714,1.931+s*1.821,1.131,.885,3,pi/2);
   masonry(-4.313,1.931+s*1.579,1.77,.861,4,pi/2);
   masonry(-3.331,1.931+s*1.839,1.157,.46,3,pi/2)
  }
  for(let i=0;i<13;i++){
   const a=(i+.5)*pi/13,H=.812+.406*rnd();
   at(2.744+1.36*sin(a),0,1.931+1.36*cos(a),a,()=>{
    box(0,H/2,0,.341,H,.444,stone);
    box(0,.383,0,.349,.106,.455,brick);
    box(0,H+.041,0,.332,.134,.49,pick([stone,lightStone,baseStone]))
   })
  }
  at(.043,1.774,-3.468,.132,()=>{
   masonry(.322,-.075,7.734,1.783,15);
   masonry(-3.313,.177,1.458,2.866,4,.243);
   masonry(-3.702,.549,1.886,2.439,4,pi/2);
   for(let j=0;j<9;j++)box(-3.104+j*.146,2.35-j*.167,.326,.157,.387,.454,stone);
   at(2.489,0,.138,0,()=>d.opening(0,0,.958,.461,2.239,1.277,.528,1.465,false,.116,brick));
   for(let i=0;i<8;i++){
    const x=-1.904+.431*i;
    box(x,1.375+.52*sin(i*.793),-.051,.404,.613,.498,h.mortar)
   }
  });
  for(let i=0;i<90;i++){
   let a=tau*rnd(),S=.142+rnd()*.458,x=5.531*sin(a),z=4.415*cos(a)+.29;
   if(z< -1.937)continue;
   if(i%3)cutRock(x,0,z,S,.131+rnd()*.164,S*.739,rock,5);
   else tuft(x,0,z,.641,foliage)
  }
 }
 function oakTree(x,y,z,S,angle,tall=false){
  at(x,y,z,angle,()=>{
   const joints=[[0,0,0],[-.139,1.421,.087],[.427,2.551,-.137],[.151,3.449,.079],[.287,4.566,-.241]];
   for(let i=0;i<4;i++){
    const R=[.576,.391,.326,.219,.141];
    rod(joints[i],joints[i+1],R[i],i===2?0x66412a:timber,8,R[i+1],false);
    if(i)sphere(...joints[i],R[i],R[i]*1.404,R[i],bark,6,3)
   }
   for(let i=0;i<7;i++){
    const a=tau*i/7+rnd()*.286;
    const P=polar(0,.191,0,.654,a);
    rod([0,.91,0],P,.172,0x573820,6,.13,false);
    rod(P,polar(0,.04,0,.936+rnd()*.425,a+.131),.131,0x603c20,5,.011,false)
   }
   for(let i=0;i<7;i++){
    const a=i*tau/7,T=joints[2+Number(i%3===2)],l=.931+.589*rnd(),u=.718+rnd()*.292;
    let B=polar(.167,T[1]+.788,.091,l,a),C=polar(.121,4.193+rnd()*.939,.017,l+.437,a+.129);
    if(i===6)C=[.307,5.483,-.224];
    rod(T,B,.219,0x664425,7,.121,false);
    rod(B,C,.143,0x705334,6,.072,false);
    const [X,Y,Z]=C;
    rod(B,[X+.298,Y-.273,Z-.441],.079,0x614127,5,.022,false);
    sphere(X,Y-.177,Z,1.071*u,.739*u,1.177*u,pick(shade),7,4);
    for(let j=0;j<(tall?3:2);j++){
     const A=j*2.19+i,V=.373+rnd()*.352;
     sphere(X+sin(A)*.553,Y+.182+rnd()*.267,Z+cos(A)*.553,.981*V,.957*V,1.174*V,pick(j===2?sunlight:foliage),6,4);
     for(let t=0;t<3;t++){
      const x=X+sin(A)*1.04+.35*(rnd()-.5),y=Y+.411*rnd(),z=Z+cos(A)*1.161+.283*(rnd()-.5);
      face([x-.16,y,z],[x,y+.204,z+.041],[x+.171,y+.044,z],[x+.066,y-.107,z+.166],pick(foliage))
     }
    }
   }
  },S)
 }
 function forest(){
  const N=16,track=u=>.873*sin(u*.514-.383);
  const q=(j,t,u=0)=>{
   const z=j*.634-5.073,x=track(z),w=1.164+.211*cos(z*.495);
   return [x+t*w,u,z]
  };
  for(let j=0;j<N;j++){
   for(let s of sides){
    const a=q(j,s),b=q(j+1,s),c=[s*6.137,.113,b[2]],d=[s*6.136,.113,a[2]];
    const u=[(a[0]+c[0])*.5,.126,(a[2]+c[2])*.5];
    for(let [A,B] of [[a,b],[b,c],[c,d],[d,a]])face(A,B,u,null,pick(moss));
    face(d,c,[c[0],-.178,c[2]],[d[0],-.178,d[2]],0x715634)
   }
   face(q(j,-1),q(j,1),q(j+1,1),q(j+1,-1),pick([0xac8050,0xb58754,0xb88956]));
   face(q(j,-.747,.008),q(j,.787,.008),q(j+1,.787,.008),q(j+1,-.747,.008),pick(sand))
  }
  for(let [x,z,s,a,b] of [[-3.67,2.299,1.262,.486,true],[3.126,.378,1.038,-.33,true],[-3.319,-3.316,.973,-.69],[3.694,-3.674,.952,.305],[4.834,3.731,.736,.27]])
   oakTree(x,.05,z,s,a,b);
  for(let s of sides)for(let i=0;i<42;i++){
   const z=(rnd()-.5)*9.811,x=track(z)+s*(1.353+2.719*rnd()),R=.113+rnd()*.474;
   if(i%3)tuft(x,.054,z,R*1.171);
   else cutRock(x,.059,z,R,R*1.523,R*1.353,rock,5,s*.39)
  }
  for(let s of sides)for(let i=0;i<19;i++){
   let z=-4.88+rnd()*9.76,x=s*(3.371+rnd()*2.671),R=.224+.477*rnd();
   sphere(x,.083+R*.427,z,R*1.251,R*.81,R,pick(i%3?shade:foliage),6,3);
   tuft(x,.213,z,.686,foliage,7)
  }
  for(let i=0;i<57;i++){
   const z=(rnd()-.5)*10.015,x=track(z)+(rnd()-.5)*2.007;
   box(x,.035,z,.048+.126*rnd(),.068,.063+rnd()*.102,pick([0x966e38,0x82452a,0xb28232,0x99582c]),i*.486)
  }
 }
 function conifer(x,y,z,S){
  at(x,y,z,0,()=>{
   cyl(0,1.606,0,.148,3.211,timber,7,.052);
   for(let i=0;i<6;i++){
    const H=.662+i*.456,R=1.063-i*.131;
    for(let j=0;j<6;j++)at(0,H,0,tau*j/6+i*.282,()=>{
     const u=1+rnd()*.164;
     const O=[0,.876,0],A=[-R*.403,.102*u,R*.721],B=[-.129,-.045,R*u],C=[R*.414,.054,R*.822];
     face(A,B,O,null,pick(pine));face(B,C,O,null,pick(pine));
     face(A,C,B,null,0x395440);
     const snowPoint=([x,y,z])=>[x*.974,y+.123,z*.96];
     face(snowPoint(A),snowPoint(B),snowPoint(O),null,pick(snow));
     face(snowPoint(B),snowPoint(C),snowPoint(O),null,pick(snow))
    })
   }
  },S)
 }
 function pass(){
  const N=18,K=7,spine=z=>1.067*sin(z*.533-.73);
  const road=(i,s)=>{
   const z=(i-N/2)*.737,base=.146+(N-i)*.093;
   return [spine(z)+s*(1.424+.312*cos(z*.591)),base,z]
  };
  for(let i=0;i<N;i++){
   const a=road(i,-1),b=road(i,1),c=road(i+1,-1),q=road(i+1,1);
   face(a,b,c,null,pick(snow));face(c,b,q,null,pick(snow));
   for(let t of [-.42,.42]){
    const point=([x,y,z],d)=>[spine(z)+t+d,y+.019,z];
    face(point(a,-.092),point(a,.092),point(c,.081),point(c,-.093),pick([0x9c978c,0xb6b3b5,0xc8c5c0]))
   }
  }
  for(let s of sides){
   const geo=[];
   for(let i=0;i<=N;i++){
    const a=road(i,s),max=2.178+1.12*cos(a[2]*.42+1.17*s)+.537*rnd();
    geo[i]=[a];
    for(let j=1;j<=K;j++){
     const x=a[0]+(s*6.568-a[0])*j/K;
     const h=max*[0,.146,.396,.587,.915,1,.791,.531][j]+.302*rnd();
     geo[i].push([x+rnd()*.31,a[1]+h,a[2]+(rnd()-.5)*.337])
    }
   }
   for(let i=0;i<=N;i++){
    for(let j=1;j<=K;j++){
     const A=geo[i][j-1],B=geo[i][j];
     if(i===0||i===N)face(A,B,[B[0],0,B[2]],[A[0],0,A[2]],pick(rock));
     if(!i)continue;
     const C=geo[i-1][j],D=geo[i-1][j-1],ice=j===1||j>4||B[1]-A[1]<.293;
     face(A,B,C,null,pick(ice?snow:rock));face(D,C,A,null,pick(ice?snow:rock));
     if(j===K)face(B,C,[C[0],0,C[2]],[B[0],0,B[2]],pick(rock));
     if(j<5&&rnd()<.266){
      cutRock(A[0],A[1]-.161,A[2],.478,.721,.668,rock,5,-s*.228);
      cutRock(A[0],A[1]+.338,A[2],.464,.288,.613,snow,5,-s*.246)
     }
     if(j<=2&&rnd()<.378)tuft(A[0],A[1],A[2],.519,[0x725c45,0x826342,0x97744d],6)
    }
   }
   for(let [i,r] of s<0?[[4,.742],[13,1.184]]:[[1,.692],[9,.887],[16,.717]]){
    const [x,y,z]=geo[i][5];conifer(x,y-.376,z,r)
   }
  }
 }

 // Öndeki alt su çanağı, arkadaki Pliva ve taş perdesinin arasındaki
 // serbest düşüş ayrı yüzeylerdir. Sular duvarın önünden dışa açılır.
 function waterfall(){
  const lower=0x347079,upper=0x498585;
  const cols=[0x92c5c6,0x70a8ae,0xa5d1d4,0xcde2dc,0xbcd8d9];
  const foam=[0xd5efea,0xe9f4ed,0xbcdad9,0xfcfcf5];
  const limestone=[baseStone,0xcab083,0xbba379,0x9a8668,0xa68a67,0x897464];
  const algae=[0x43552b,0x667133,0x82853a,0x545e29];
  box(0,.056,.753,16.431,.112,8.241,lower);
  for(let i=0;i<29;i++){
   const x=(i-14)*.551,H=5.07+.045*cos(x*1.816)+rnd()*.053,z=-1.16+.132*sin(x*2.216)+.138*rnd();
   const d=z+4.461;
   box(x,H*.497,z-d*.5,.556,H,d,pick(limestone));
   box(x,H+.013,z-d*.506,.558,.121,d*.988,upper);
   for(let j=0;j<4;j++){
    const y=j*1.133;
    cutRock(x,y-.132,z-.272,.597,1.49,.719,limestone,5,.207);
    if(j>0&&rnd()<.5)tuft(x,y+.911,z+.317,.673,algae,6)
   }
   if(i%5===0)for(let j=0;j<5;j++){
    let X=x+rnd()*.356-.123;
    rod([X,H,z+.155],[X-.101,H-1.083-rnd(),z+.377],.116,pick(algae),5,.019,false)
   }
   for(let j=0;j<3;j++)box(x,H+.081,z-.319-rnd()*2.552,.058,.033,.473,pick(cols))
  }
  // Sağ ve sol kolların akış genişlikleri farklı.
  for(const [cx,w,drop] of [[-6.01,.979,.904],[-4.371,1.687,1.032],[-2.878,.618,.971],[-1.084,2.362,1.371],[1.061,.942,.889],[3.487,2.044,.974],[5.271,.687,.927],[6.221,.349,.78]]){
   const N=Math.max(4,Math.ceil(w/.172));
   for(let i=0;i<N;i++){
    const x=cx+w*((i+.5)/N-.5),H=5.218+.042*cos(x*1.811),Z=-.834+.123*rnd(),width=w/N*.636;
    const q=(t,s)=>[x+width*s*(.934+.592*t)+.14*sin(t*3.246+x*2.334),H-.123*t-(H-.378)*t*t,Z-.917+2.702*drop*t];
    const color=pick(cols);
    for(let j=0;j<8;j++){
     const t=j/8,u=(j+1)/8;
     const co=j===7?pick(foam):color;
     face(q(t,-1),q(t,1),q(u,1),q(u,-1),co);
     if((i+j)%3!==2)rod(q(t,.689),q(u,.689),.027,pick(foam),4,.017,false)
    }
    const [X,Y,A]=q(1,0);
    for(let j=0;j<2;j++)sphere(X+(rnd()-.5)*.467,.192+rnd()*.199,A+(rnd()-.5)*1.042,.366+rnd()*.273,.111+rnd()*.267,.469,pick(foam),6,3)
   }
  }
  for(let s of sides){
   for(let j=0;j<9;j++){
    cutRock(s*(7.582+.351*rnd()),.046,-3.52+j*.838,.933,j<5?5.733:1.512,.867,limestone,6,-s*.144);
    if(j<5)tuft(s*7.586,5.793,-3.518+j*.838,.817,foliage)
   }
   for(let j=0;j<8;j++)cutRock(s*(4.322+3.018*rnd()),.126,3.124+rnd()*1.496,.432,.137+rnd()*.461,.544,limestone)
  }
  for(let j=0;j<112;j++)box((rnd()-.5)*14.821,.128,1.971+rnd()*2.793,.11+rnd()*.551,.011,.046,pick(cols),.162*sin(j))
 }
 return {'samokov-ruins':ruins,'deliorman-oaks':forest,'izladi-pass':pass,'jajce-falls':waterfall}
}
