// Tarihî siluetler ve ortak malzemeler. Bütün ölçüler küçültülmüş oyun ölçeğinde.
import {stone,baseStone,lightStone,boards,oak,timber,tile,plaster,linen,scarlet,teal,rug,brick,slate,brass,iron,umber,black,cream} from '../geometri.mjs';
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
import {historicParts} from './parcalar.mjs';
export function sheet08(k,p){
 const {at,box,face,panel,beam,rod,cyl,sphere,ring,pick,rnd}=k;
 const {roof,lean,frame,window,door,arch,spandrel,column,arcade,dome,barrel,sack,pot,crate,table,chimney,fence}=p;
 const {pale,mortar,lead,trim,archWindow,drum,coneRoof,crenels,towerBox,wall,passage,canopy,buttress,
  minaret,finial,cypress,plants,steps,belt,panes,both,basin,gallery,portal,canopyRow}=historicParts(k,p);
 const basalt={...stone,base:0x8c775e,tint:0xb9b3ae,size:2.762};
 // Dolguyu kemer eğrisi ile yol profili arasında kur. Yol yönü +Z.
 function bridge(type){
  const kunc=type===1,repair=type===2,low=type===0;
  const mat=kunc?basalt:repair?mortar:stone;
  const spans=low?[[-5.16,2.766],[-1.72,2.766],[1.72,2.766],[5.16,2.766]]
   :kunc?[[-5.898,4.272],[0,5.676],[5.898,4.272]]:[[-4.6,2.948],[0,4.589],[4.6,2.948]];
  const L=kunc?8.761:low?7.279:6.879,D=kunc?3.053:repair?3.647:3.196;
  const top=x=>low?1.752:(repair?3.324:2.743)+(repair?.776:1.314)*cos(x*pi/(2*L))**2;
  const abutments=[];
  let left=-L;
  at(0,0,0,-pi/2,()=>{
   for(let [x,w] of spans){
    abutments.push([left,x-w/2]);left=x+w/2;
    const rise=low?.944:kunc?x===0?2.127:1.476:x===0?1.751:1.247;
    const spring=low?.327:kunc?x===0?1.131:.753:1.927;
    const segments=18;
    const q=(j,s,upper)=>{
     const a=j*pi/segments,u=x-w*.5*cos(a);
     return [u,upper?top(u)-.068:spring+rise*sin(a),D*s/2];
    };
    for(let j=0;j<segments;j++){
     for(let s of [-1,1])panel(q(j,s,0),q(j+1,s,0),q(j+1,s,1),q(j,s,1),mat);
     panel(q(j,-1,0),q(j+1,-1,0),q(j+1,1,0),q(j,1,0),baseStone);
    }
    arch(x,spring,0,w-.179,rise-.069,low?.192:.232,D+.128,kunc?baseStone:lightStone,false,false,segments);
    for(let s of [-1,1])box(x+s*(w/2-.026),spring/2,0,.152,spring,D+.121,kunc?baseStone:lightStone);
   }
   abutments.push([left,L]);
   for(let i=0;i<abutments.length;i++){
    const [a,b]=abutments[i],w=b-a,c=(a+b)/2;
    for(let s of [-1,1]){
     const z=D*s/2;
     panel([a,0,z],[b,0,z],[b,top(b)-.062,z],[a,top(a)-.062,z],mat);
    }
    for(let x of [a,b])panel([x,0,-D/2],[x,0,D/2],[x,top(x)-.059,D/2],[x,top(x)-.059,-D/2],mat);
    if(i===0||i===abutments.length-1)continue;
    if(low)for(let s of [-1,1]){
     cyl(c,.353,s*D/2,.388,.706,mortar,10,.329);
     cyl(c,.756,s*D/2,.327,.101,lightStone,10,.234);
    }
    if(kunc)for(let s of [-1,1]){
     // Üçgen sel yaran ayakların eğimli taş başlıkları.
     const p=[[-w*.541,D/2],[0,D/2+1.207],[w*.541,D/2]];
     for(let j=0;j<2;j++){
      const a=p[j],b=p[j+1];
      panel([c+a[0],0,a[1]*s],[c+b[0],0,b[1]*s],[c+b[0],1.546,b[1]*s],[c+a[0],1.546,a[1]*s],mat);
      face([c+a[0],1.546,a[1]*s],[c+b[0],1.546,b[1]*s],[c,2.688,D*s/2],null,stone);
     }
    }
    if(repair){
     for(let j=0;j<4;j++)box(c,.108+j*.214,0,w+.467-j*.091,.217,D+.49-j*.092,mortar);
     box(c,1.822,0,w+.204,.172,D+.202,lightStone);
    }
   }
   const n=Math.ceil(2*L/.499),joint=j=>L*(2*j-n)/n;
   for(let i=0;i<n;i++){
    const a=joint(i),b=joint(i+1);
    panel([a,top(a),D/2],[b,top(b),D/2],[b,top(b),-D/2],[a,top(a),-D/2],stone);
    for(let s of [-1,1]){
     const z=s*D/2,h=low?.138:.257;
     beam([a,top(a)-.089,z],[b,top(b)-.089,z],.164,baseStone,.219);
     beam([a,top(a)+h*.47,z*.934],[b,top(b)+h*.47,z*.934],h,low?stone:lightStone,.201);
     if((i===0&&s<0)||(i===n-1&&s>0))box(s*L,top(L)-.087,0,.068,.179,D,baseStone);
    }
   }
  });
 }
 function ahmedek(){
  const points=[[-3.147,4.453],[-6.684,-.539],[-3.332,-5.424],[3.332,-5.424],[6.684,-.539],[3.147,4.453]];
  // Her iki komşu kenardan aynı uzaklıktaki kesişim noktası. Hendek ve
  // istinat duvarı altı köşede de boşluksuz birleşir.
  function moat(j,d,h){
   const [x,z]=points[j%6];
   const tangent=n=>{
    const [u,v]=points[(j+n+6)%6],l=Math.hypot(u-x,v-z);
    return [n*(v-z)/l,n*(x-u)/l];
   };
   const [a,b]=tangent(-1),[c,e]=tangent(1),s=d/(1+a*c+b*e);
   return [x+s*(a+c),h,z+s*(b+e)];
  }
  for(let i=0;i<6;i++){
   const [x,z]=points[i],[nx,nz]=points[(i+1)%6];
   face([0,.471,-.387],[x,.471,z],[nx,.471,nz],null,0xb39365);
   if(i!==5)wall(x,z,nx,nz,4.021,.723,8,4.021,false);
   towerBox(x,z,1.973,1.926,i===2||i===3?5.903:5.367,3,3,false);
   box(x,.413,z,2.149,.826,2.133,mortar);
   both(x,z,1.973,1.926,()=>archWindow(0,3.988,.015,.273,.734,baseStone));
   const bank=(r,y,t,h,m)=>panel(moat(i,r,y),moat(i+1,r,y),moat(i+1,t,h),moat(i,t,h),m);
   bank(.237,.151,1.812,.151,0x655446);
   bank(1.812,.151,1.812,.297,baseStone);
   bank(1.812,.297,2.097,.297,baseStone);
   bank(2.097,.297,2.097,0,baseStone);
  }
  for(let s of [-1,1]){
   wall(s*1.083,4.451,s*2.517,4.451,4.026,.821,2,4.026,false);
   box(s*1.238,2.031,4.497,.376,4.039,1.109,lightStone);
  }
  passage(0,4.463,2.184,.818,2.156,1.139,baseStone,false);
  box(0,3.735,4.467,2.371,.621,.828,stone);
  box(0,4.106,4.463,2.867,.19,1.364,baseStone);
  for(let i=-2;i<=2;i++)archWindow(i*.488,3.616,4.896,.168,.297,baseStone);
  for(let s of [-1,1]){
   box(s*.836,.298,6.103,.167,.237,3.351,timber);
   box(s*.837,.237,7.36,.162,.474,.241,oak);
   rod([s*1.193,3.337,5.091],[s*.957,.623,7.264],.033,iron,6);
   for(let j=0;j<15;j++)ring(s*(1.193-.235*j/15),3.337-2.71*j/15,5.091+2.174*j/15,.071,.018,iron,6,3,j%2?'yz':'xy');
  }
  for(let j=0;j<12;j++)box(0,.472,4.558+j*.261,2.038,.137,.249,j%2?boards:oak);
  box(0,1.682,-2.549,5.486,2.479,2.754,stone);
  belt(0,-2.549,5.486,2.754,[1.012,2.461],brick);
  roof(0,2.958,-2.597,6.161,3.4,1.166,.236);
  door(0,.458,-1.147,1.158,1.733,true,true);
  for(let s of [-1,1])archWindow(s*1.71,1.092,-1.141,.493,1.078,brick,true,true);
  for(let j=0;j<3;j++)crate(-3.927+j*.757,.469,-.48,.765);
 }
 // Aslanlar kapı gövdesine oyulmuş, birbirine bakan alçak kabartmalar.
 function lion(x,y,z,s){
  const mat=0xe2c79e,shade=0xc09d70;
  at(x,y,z,0,()=>{
   box(0,0,0,2.801,2.347,.237,baseStone);
   for(let t of [-1,1]){
    box(0,t*1.143,.137,2.891,.157,.154,lightStone);
    box(t*1.367,0,.126,.162,2.371,.173,lightStone);
   }
   sphere(-s*.121,.017,.132,.742,.344,.17,mat,12,7);
   sphere(-s*.594,.041,.146,.341,.41,.17,mat,10,6);
   sphere(s*.432,.185,.147,.368,.426,.191,mat,10,6);
   for(let [u,v,p,q] of [[.448,.614,.925,-.777],[.238,.247,.428,-.822],[-.472,-.187,-.443,-.792],[-.654,-.939,-.876,-.784]]){
    const a=[s*u,.014,.209],b=[s*v,-.449,.222],c=[s*p,q,.214];
    rod(a,b,.131,mat,8,.081);
    rod(b,c,.089,mat,8,.081);
    sphere(c[0]+s*.049,c[1],.216,.146,.074,.096,mat,8,4);
   }
   for(let i=0;i<14;i++){
    const dx=.586+sin(tau*i/14)*.365,dy=.446+cos(tau*i/14)*.406;
    sphere(s*dx,dy,.276,.099,.134,.089,i%2?mat:shade,7,4);
   }
   sphere(.644*s,.489,.278,.328,.322,.146,mat,10,5);
   sphere(.904*s,.408,.286,.211,.163,.136,mat,8,4);
   sphere(.786*s,.539,.418,.038,.04,.029,umber,6,3);
   sphere(1.064*s,.458,.369,.063,.047,.028,umber,6,3);
   const tail=[[-.78,.111],[-1.069,.36],[-1.134,.648],[-.905,.813],[-.514,.78],[-.281,.629],[-.327,.472]];
   for(let j=1;j<tail.length;j++){
    const p=i=>[tail[i][0]*s,tail[i][1],.197];
    rod(p(j-1),p(j),.055,mat,7);
   }
   sphere(-s*.296,.467,.19,.134,.078,.079,mat,7,4);
  });
 }
 function aksaray(){
  for(let s of [-1,1]){
   towerBox(s*4.131,0,3.521,3.364,6.293,5,4,true);
   lion(s*4.078,1.372,1.852,-s);
   archWindow(s*4.12,3.415,1.719,.366,1.041,brick,true);
   panes(s*4.117,5.129,1.722,3,.751,.269,.532,baseStone);
   at(s*5.907,0,0,s*pi/2,()=>panes(0,3.318,0,2,1.447,.366,.937,brick,true));
   at(s*4.134,0,-1.711,pi,()=>{for(let y of [1.076,3.594])panes(0,y,0,2,1.317,.343,.918,baseStone,true)});
   box(s*1.982,3.249,0,.999,6.486,3.222,stone);
   box(s*1.606,1.287,0,.353,2.576,3.627,lightStone);
  }
  spandrel(0,2.575,0,3.217,2.226,3.238,stone,true);
  arch(0,2.561,0,3.013,2.196,.369,3.596,lightStone,false,true,16);
  for(let i=1;i<16;i+=2){
   const q=(i,r,b)=>[r*cos(pi*i/16),2.563+b*sin(pi*i/16)*(1-.29*Math.abs(cos(pi*i/16))),1.801];
   face(q(i,1.506,2.196),q(i+1,1.506,2.196),q(i+1,1.876,2.565),q(i,1.876,2.565),basalt);
  }
  box(0,5.778,0,3.351,1.661,3.228,stone);
  box(0,6.639,0,5.246,.154,3.478,baseStone);
  for(let j=-3;j<=3;j++){
   for(let s of [-1,1])box(j*.749,6.942,s*1.419,.416,.568,.41,stone);
   archWindow(j*.587,5.953,1.647,.218,.424,baseStone);
  }
  for(let i=0;i<3;i++)box(0,5.228+.249*i,1.684,4.51,.106,.169,i===1?baseStone:lightStone);
  for(let j=-7;j<=7;j++){
   const x=j*.285;
   face([x-.128,5.478,1.784],[x,5.609,1.784],[x+.128,5.478,1.784],[x,5.347,1.784],cream);
  }
  for(let s of [-1,1]){
   box(s*2.054,3.124,1.769,.348,4.656,.241,baseStone);
   for(let j=0;j<10;j++){
    const x=s*2.054,y=1.003+j*.431;
    for(let h of [-1,1])beam([x+.131*h,y,1.911],[x-.131*h,y+.355,1.913],.047,cream);
   }
  }
 }
 function school(){
  box(0,.082,0,9.657,.168,8.437,baseStone);
  box(0,1.731,-2.553,9.103,3.462,2.875,mortar);
  belt(0,-2.553,9.103,2.875,[.603,2.656,3.129],brick);
  roof(0,3.443,-2.553,9.834,3.611,1.004,.5);
  at(0,0,-4.041,pi,()=>panes(0,1.064,0,5,1.493,.579,1.384,brick,true,true));
  at(-4.579,0,-2.531,-pi/2,()=>panes(0,1.074,0,2,.999,.503,1.359,brick,true,true));
  for(let j=0;j<3;j++)archWindow(-3.598+j*1.578,.984,-1.071,.599,1.218,brick,true,true);
  door(1.042,.156,-1.044,.987,1.823);
  box(3.301,1.534,1.252,2.517,3.052,4.826,pale);
  box(3.301,.51,1.252,2.577,1.03,4.912,stone);
  at(3.301,0,1.307,pi/2,()=>{
   roof(0,3.106,0,5.392,3.119,.939);
   panes(0,1.273,1.273,3,1.219,.551,1.137,brick,true,true);
  });
  archWindow(3.319,1.293,3.681,.521,1.103,brick,true,true);
  lean(-.87,2.316,.123,5.966,2.932,.492,boards);
  for(let j=0;j<4;j++){
   const x=[-3.522,-2.157,-.792,1.764][j];
   box(x,1.223,1.461,.15,2.113,.151,timber);
   beam([x,1.616,1.459],[x+(j===3?-.561:.563),2.241,1.458],.099,oak);
  }
  for(let j=0;j<3;j++)at(-3.482+j*1.176,.172,.656,j===2?.139:0,()=>{
   table(0,0,0,.991,.663,.638);
   table(0,0,-.756,.893,.364,.396);
   for(let s of [-1,1]){
    const a=s*.139;
    box(a,.718,0,.244,.067,.417,linen);
    for(let i=0;i<3;i++)box(a,.753,-.096+i*.089,.149,.01,.014,0xad8a61);
   }
  });
  pot(1.693,.16,1.989,.811);
  box(-4.471,.763,1.32,.358,1.531,5.593,mortar);
  for(let s of [-1,1]){
   const len=s===1?1.598:3.927;
   box(s*(.732+len/2),.751,3.924,len,1.497,.461,mortar);
   box(s*(.732+len/2),1.491,3.924,len+.107,.119,.527,baseStone);
  }
  passage(0,3.924,1.419,.451,1.439,.597,brick,false);
  box(0,2.22,3.921,1.82,.113,.661,baseStone);
  plants(-3.739,.138,2.819,1.177,4);
 }
 return {'amasya-alcak':()=>bridge(0),'amasya-kunc':()=>bridge(1),'konya-ahmedek':ahmedek,
  'konya-aksaray':aksaray,'iznik-first':school,'trabzon-1467':()=>bridge(2)};
}
