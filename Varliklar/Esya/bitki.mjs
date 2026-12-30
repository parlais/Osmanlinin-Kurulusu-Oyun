import {PI,TAU,sin,cos,abs,sqrt,pow,max,min,hypot,signs,X,Y,Z,plus,sub,mul,cross,unit,lerp,each,row,around,wood,linen,metal,leather,stone,leaf,straw,oak,dark,grain,edge,ivory,tan,red,petrol,blue,gold,bronze,iron,steel,coal,hide,rope,rug} from './tezgah.mjs';
// E05 ve E12 · Örtü, tane ve kuru ot. Her modelin tohumu kendi anahtarından gelir.
export function flora(b){
 const {at,box,beam,rod,ball,face,grid,lathe,ring,pipe,rnd,noise,pick}=b;
 const bark=wood(0x60412b),root=wood(0x715036),shade=wood(0x49321f);
 function trunk(path,r){
  pipe(bark,path,t=>r*(1.04-.64*t),9);
  around(7,(i,a)=>{
   const positions=path.map((p,j)=>plus(p,mul([sin(a+j*.41),0,cos(a+j*.41)],r*(1-j*.64/(path.length-1)))));
   pipe(i%2?root:shade,positions,t=>r*(.127-.071*t),4);
   pipe(root,[mul([sin(a+.2),0,cos(a+.2)],2.95*r),mul([sin(a),.44,cos(a)],1.677*r),[r*sin(a),r*1.024,r*cos(a)],path[1]],t=>r*(.102+.234*sin(PI*t)),5)
  })
 }
 function crown(x,y,z,r,h,olive=false){
  const greens=olive?[0x7e854b,0x8e975c,0x7c8841,0x6c794c,0x828c5d]:[0x54652b,0x526925,0x697c26,0x758132,0x596b25];
  const coat=leaf(pick(greens));
  ball(coat,x,y,z,r,h,r*.938,9,5,.214);
  around(5,(i,a)=>{
   const f=.729+rnd()*.122,d=.423+rnd()*.198;
   const p=[x+f*r*cos(a),y+noise(h*.246),z+f*r*sin(a)];
   ball(leaf(pick(greens)),...p,r*d,h*(.418+.56*d),r*d,6,4,.211)
  });
  each(31,()=>{
   const a=rnd()*TAU,angle=noise(1.497),k=1.031+noise(.157);
   const u=r*cos(a)*cos(angle),v=r*sin(a)*cos(angle);
   const p=[x+u*k,y+sin(angle)*h,z+v*k],len=r*(.069+rnd()*.126);
  if(b.frond){
    const t=a+noise(.84),c=cos(t),s=sin(t),m=.755+noise(.149),w=r*(olive?.671:.606)*m;
    const point=(left,up)=>{
     const distance=up*w*(.49+cos(angle)*.492)-.078;
     return plus(p,[distance*c-left*w*s,(up-.312)*w*sin(angle+.65)-left*w*.187,distance*s+left*w*c])
    };
    face(b.frond[olive?1:0],point(-1,0),point(1,0),point(1,1),point(-1,1));
    return
   }
   const c=pick(olive?[0x89925f,0x9ea783,0x646f48,0xb0b47d]:[0x788933,0x394d16,0x697d26,0x93993a]);
   for(const s of signs){
    const edge=[s*len*sin(a),len*.76,-s*len*cos(a)];
    const tip=plus(p,[cos(a)*len,noise(len),sin(a)*len]);
    face(c,p,plus(p,mul(edge,.652)),plus(tip,edge),tip)
   }
  })
 }
 function spread(olive){
  const h=olive?2.312:3.254,R=olive?1.21:1.728;
  const path=[[0,0,0],[-.143,.547,0],[.067,h*.396,.097],[.223,h*.664,-.015],[-.091,h*.805,-.036],[.011,h,0]];
  trunk(path,olive?.275:.33);
  around(9,(i,t)=>{
   const a=t+noise(.163),k=(i%3)/3+noise(.131);
   const r=R*(.896-.436*k),y=h*(.84+.501*k)+noise(.178);
   const p=[r*cos(a),y,r*sin(a)];
   const points=[path[i%2?2:3],[r*.539*cos(a-.27),h*.6,r*.539*sin(a-.27)],plus(p,[-.122,y*-.187,.05]),p];
   pipe(i%3?bark:root,points,t=>(.213-.164*t)*(olive?.818:1),7);
   for(const s of signs){
    const end=plus(p,[.593*sin(a)*s,.047,-.593*cos(a)*s]);
    pipe(root,[points[1],lerp(points[2],end,.412),end],t=>.091-.06*t,6)
   }
   crown(...p,olive?.691+noise(.133):.987+noise(.168),olive?.473+noise(.082):.714+noise(.149),olive)
  });
  crown(-.079,h*1.283,0,olive?.73:1.011,olive?.51:.794,olive)
 }
 function bushes(){
  crown(0,.489,0,.549,.424);
  around(11,(i,a)=>{
   const p=[cos(a)*.298,.668+noise(.106),sin(a)*.484];
   rod(bark,[0,.077,0],p,.027,.01,5);
   around(5,(j,t)=>ball(ivory,p[0]+.044*cos(t),p[1]+.104,p[2]+.044*sin(t),.041,.023,.043,5,3));
   ball(0xe5a12f,p[0],p[1]+.126,p[2],.028,.023,.033,5,3)
  })
 }
 function fir(snow){
  const h=snow?6.413:5.566;
  rod(bark,[0,0,0],[0,h-.18,0],.181,.044,11);
  for(const l of [0,1,2,3,4,5,6]){
   const y=h*(.254+l*.108),r=1.69-.21*l;
   const count=7+(l%3);
   const branch=(a,u,v,s)=>{
    const c=a+(v-.5)*1.092*(1.527-.651*u),d=u*r*(1-.51*abs(v-.5));
    return [d*cos(c),y+.383+(.13-l*.004)*s+(.137-.84*u-.302*sin(PI*u))*(.775+.225*r)-.429*abs(v-.5)*u,d*sin(c)]
   };
   around(count,(i,t)=>{
    const a=t+l*2.13+noise(.136),p=branch(a,.841,.5,0);
    rod(bark,[0,y+.09,0],p,.048,.012,5,true);
    if(b.frond){
     const d=.79+noise(.111),offset=noise(.112);
     for(const j of [0,1,2,3,4]){
      const start=j*.152,extent=(.446-.039*j)*d;
      const vf=(u,v)=>{
       const rt=.544-.272*start,side=(u-.5)*rt;
       const len=start+extent*v;
       const f=branch(a,len,.5,0);
       return plus(f,[-side*r*sin(a),.134+offset-.19*abs(side)+.093*sin(PI*v),side*r*cos(a)])
      };
      grid(b.frond[snow?3:2],2,2,vf,false,1.071+noise(.109))
     }
    }
    const tint=leaf(pick(snow?[0x1b392d,0x193526,0x2a4032]:[0x2b4526,0x25432b,0x3c5524]));
    for(const s of [0,1]){
     const m=s?snow?stone(0xe6f6fd):leaf(pick([0x416422,0x334e20,0x3a5a28])):tint;
     grid(m,3,3,(u,v,j,k)=>branch(a,.034+u*(b.frond?.703:.949)+(j===3&&k%2?.094:0),v,b.frond?0:s),true);
     if(b.frond)break
    }
    if(!b.frond)for(const left of signs)each(5,(j,t)=>{
     const v=left<0?.108:.892, u=.2+.71*t;
     face(tint,branch(a,u-.084,v,0),branch(a,u+.162,v+.136*left,-.446),branch(a,u+.063,.491,1))
    })
   })
  }
  lathe(leaf(0x395633),0,0,[[h-.919,.243],[h-.541,.202],[h+.079,.018]],9,true);
  if(snow)lathe(stone(0xd6eff8),0,0,[[h-.425,.184],[h-.24,.113],[h+.112,.009]],8,true);
 }
 function cypress(){
  rod(bark,[0,0,0],[0,5.034,0],.146,.041,9);
  const green=leaf(0x2e4623);
  lathe(green,0,0,[[.71,.111],[.97,.369],[1.421,.597],[2.396,.704],[3.99,.538],[5.315,.288],[6.577,.011]],18);
  for(let j=0;j<9;j++){
   const q=j/9,y=.861+j*.562,r=.156+.371*sin(pow(q,.689)*PI);
   around(8,(i,a)=>{
    const u=a+j*.48,w=(.907-.444*q);
    ball(leaf(pick([0x36541d,0x456225,0x213921,0x3e4d19])),r*cos(u),y+.464+noise(.184),r*sin(u),.331*w,.758*w,.346*w,6,4,.27)
   })
  }
 }
 function palm(){
  const p=t=>[.745*t-.101*sin(t*PI),5.144*t,.169*sin(PI*t)];
  pipe(oak,row(14,(_,u)=>p(u)),t=>.26-.149*t,9);
  each(25,(i,u)=>{
   const r=.331-u*.145;
   rod(i%3?root:grain,p(u),p(u+.034),r*.851,r,9,true)
  });
  const base=p(1);
  around(15,(i,a)=>{
   const t=a+noise(.097),k=i%3;
   const f=(x,v)=>plus(base,[x*(1.83-.316*k)*cos(t)-v*sin(t),(.759+.138*k)*sin(3.041*x)-x*(1.149-.566*k)-abs(v)*.347,x*(1.83-.316*k)*sin(t)+v*cos(t)]);
   pipe(leaf(0x616327),row(12,(_,t)=>f(t,0)),t=>.039-.032*t,5);
   for(const s of signs)each(20,(j,u)=>{
    const v=s*(.103+sin(PI*u)*.193),x=.056+.83*u;
    face(pick([0x596721,0x687429,0x839032,0x899137,0x49581d]),f(x-.021,0),f(x+.008,.024*s),f(x+.145,v*.787),f(x+.031,v))
   });
   if(k===0){
    const d=plus(base,[.322*cos(a),-.281,.322*sin(a)]);
    rod(edge,base,d,.039,.018,5);
    ball(0x985022,...d,.093,.205,.093,7,4);
    each(12,()=>ball(pick([0xdd8530,0x87441a,0xc6621d]),d[0]+noise(.093),d[1]+noise(.169),d[2]+noise(.094),.045,.061,.045,5,3))
   }
  })
 }
 function stems(reed){
  const n=reed?47:100;
  each(n,i=>{
   const p=reed?[noise(.584),0,noise(.59)]:[(i%10-4.5)*.279+noise(.037),0,(Math.floor(i/10)-4.5)*.279+noise(.049)];
   const h=reed?1.139+rnd()*.974:.722+rnd()*.312,x=noise(reed?.215:.067);
   const c=reed?pick([0x77842e,0x8f9236,0x43511c,0x897b29]):pick([0xd69833,0xe5b946,0xc68d37,0xedc86d]);
   const pt=t=>plus(p,[x*t*t,t*h,t*x*.367]);
   rod(c,p,pt(.942),reed?.014:.01,.009,4,true);
   if(reed){
    if(i%3===0)rod(0x8d4e1f,pt(.871),pt(.997),.032,.039,6);
   }else{
    rod(i%2?0xdca12e:0xf3be56,pt(.825),pt(1),.044,.016,5);
    for(const s of signs)face(0xffda72,plus(pt(.937),[s*.038,0,0]),plus(pt(1.069),[s*.04,0,0]),pt(.931));
   }
   around(reed?5:2,(j,a)=>{
    const t=a+i*.822,d=reed?.462:.119;
    const v=(u,w)=>plus(p,[d*u*u*sin(t)+w*cos(t),h*(reed?.91:.74)*sin(1.969*u),d*u*u*cos(t)-w*sin(t)]);
    grid(c,1,3,(u,t)=>v(t,(u-.5)*(reed?.082:.037)*(1.1-t)))
   })
  })
 }
 function stack(){
  rod(bark,[0,0,0],[0,2.877,0],.087,.062,9);
  lathe(straw(0xd09637),0,0,[[0,.927],[.134,1.185],[.427,1.203],[1.226,.942],[1.754,.701],[2.134,.451],[2.488,.165],[2.526,.006]],18,false,(u,v)=>[v,u]);
  around(98,(i,a)=>{
   const p=(y,w)=>{const r=1.24*(1-(y/2.69)**1.697)+.087;return [r*sin(a+w),y,r*cos(a+w)]};
   for(const y of [.02,.781,1.446,1.994]){
    const dy=y+rnd()*.218;
    face(pick([0xc79239,0xe3b55b,0xc4812a,0xe5bd65]),p(dy,.013),p(dy+.576,.043),p(dy+.561,.012),p(dy-.014,-.01))
   }
  })
 }
 function bundle(){
  const center=[0,.368,0];
  ball(straw(0xe4af55),...center,.689,.289,.279,16,8,.088);
  around(55,(i,a)=>{
   const p=(t,r)=>[t+.039*noise(),.348+sin(a)*r,cos(a)*r];
   const m=pick([0xd08d29,0xb7792a,0xe3a842,0xe9b748,0xf0c977]);
   const path=[p(-.669,.294+noise(.047)),p(-.322,.268),p(-.038,.236),p(.268,.316),p(.563,.297+rnd()*.081),p(.677,.233)];
   pipe(m,path,t=>.023+sin(PI*t)*.013,4);
   rod(m,path[3],path[4],.044,.027,5,true)
  });
  for(const y of [-.079,-.04,-.001])ring(hide,[y,.349,0],.285,.025,'x',18,.279,5)
 }
 return {oak:()=>spread(false),pine:()=>fir(false),cypress,wheat:()=>stems(false),bush:bushes,hay:bundle,haystack:stack,palm,olive:()=>spread(true),reed:()=>stems(true),'snow-pine':()=>fir(true)}
}
export function geology(b){
 const {at,box,beam,rod,ball,face,grid,lathe,ring,pipe,rnd,noise,pick}=b;
 function chunk(p,w,h,d,n=8){
  const lower=[],upper=[],middle=[],colors=[0x8b7d6c,0x9e9584,0xaf9473,0x837d74,0xa0927e];
  const top=plus(p,[w*.418,h*.937,d*-.121]);
  around(n,(i,a)=>{
   const x=w*sin(a),z=d*cos(a);
   lower.push(plus(p,[x*(.895+noise(.152)),0,z*(.841+noise(.142))]));
   middle.push(plus(p,[x+w*.121,h*(.423+noise(.151)),z]));
   upper.push(plus(top,[.461*x,h*noise(.109),z*.562]))
  });
  const m=stone(pick(colors));
  each(n,i=>{
   const j=(i+1)%n;
   face(m,p,lower[j],lower[i]);face(m,lower[i],lower[j],middle[j],middle[i]);
   face(m,middle[i],middle[j],upper[i]);face(stone(pick(colors)),middle[j],upper[j],upper[i]);face(stone(0xb6a78c),upper[i],upper[j],top);
  })
 }
 function outcrop(big){
  const k=big?1.741:1;
  at([0,0,0],.022,()=>{
   chunk([-.089,0,-.04],.632,big?1.557:1.026,.557);
   chunk([-.547,0,-.18],.511,.736,.427);
   chunk([.561,0,.019],.364,.436,.475);
   chunk([-.057,0,.373],.434,.344,.311);
   around(13,(j,a)=>{
    const r=.081+rnd()*.141;
    chunk([.863*sin(a),.001,.671*cos(a)],r,r*(.535+rnd()),r*.963,5)
   })
  },k)
 }
 function dune(){
  const crest=(u,v)=>{
   const x=u*2-1,z=v*2-1,axis=.244*sin(5.1*u)-.077;
   const q=(z-axis)/(1-axis*Math.sign(z-axis)),height=(1-pow(abs(x),1.35))*(q>0?1-q:pow(1+q,1.728));
   const wave=.014*cos(122*v+sin(u*11));
   const dx=x*sqrt(1-.853*z*z),dz=z*sqrt(1-.764*x*x);
   return [dx*2.343+.126*sin(v*11),max(0,height*(1+.152*sin(u*9))+wave*height),1.37*dz+.098*sin(u*11)]
  };
  grid(stone(0xd6a56d),54,48,crest,true,(u,v)=>.925+.057*sin(122*v+sin(u*11)))
 }
 return {rock:()=>outcrop(false),boulder:()=>outcrop(true),dune}
}
