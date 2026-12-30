// S06, ilk iki hücre. Mevsimlik ağıl ve Domur rivayetindeki karaçam.
import {baseStone,boards,oak,timber,linen,rug,cream,brass,iron,black} from '../../geometri.mjs';
import {basalt,ochre} from '../../Yeni/Anadolu/ortak.mjs';
const {PI:pi,sin,cos}=Math,tau=2*pi;
const felt={...linen,base:0x544338,tint:0x615045,size:1.782},bark={...oak,base:0x6c4d38,tint:0xb9a78d,size:1.512};
const dirt={...baseStone,base:0xc4a477,tint:0xe2c699,size:3.27};
export function pasture(k,p){
 const {at,rod,cyl,ring,panel,face,sphere,rnd,pick}=k;
 function agil(){
  const x=5.44,z=4.379,N=24;
  // İki sıra örme dal karşılıklı kazıkların bir içinden bir dışından geçer.
  const q=(i,y,v=0)=>{
   const t=tau*i/N+.259;
   const n=.126*sin(5*t)+.053*sin(7*t)+v;
   return [(x+n)*sin(t),y,(z+n)*cos(t)];
  };
  for(let i=0;i<N;i++){
   face(q(i,.126,.251),q(i+1,.126,.251),[0,.126,0],null,dirt);
   face(q(i,0,.206),q(i+1,0,.206),q(i+1,.126,.251),q(i,.126,.251),baseStone);
   if(i>N-2)continue;
   rod(q(i,.052),q(i,1.461+rnd()*.125,.055),.082,oak,7,.073);
   if(i===0||i===N-2)for(const y of [.57,1.215]){
    const [u,v,w]=q(i,y);
    ring(u,v,w,.118,.034,0xb48a58,8,3);
   }
   if(i===N-2)continue;
   for(let j=0;j<7;j++){
    const y=.345+j*.134,s=(i+j)%2?1:-1,m=j%3?boards:oak;
    const u=q(i,y,.106*s),v=q(i+.5,y+.021*s),w=q(i+1,y,-.106*s);
    rod(u,v,.046,m,5,.049,false);
    rod(v,w,.049,m,5,.044,false);
   }
   for(const j of [.02,.51]){
    const [u,y,v]=q(i+j,.186,.085);
    sphere(u,y,v,.353+rnd()*.07,.181,.367,pick([baseStone,basalt,ochre]),6,3);
   }
  }
  // İki keçe kanat. Yüksek orta sırık ile gerdirme halatları çatıyı taşır.
  at(-.618,.129,-1.174,-.233,()=>{
   for(const s of [-1,1]){
    const v=2.04*s;
    rod([0,0,v],[.044,3.646,v],.111,boards,8,.087);
    ring(0,2.974,v,.134,.041,0xc69868,8,4);
    for(let i=-1;i<=1;i++){
     const t=1.946*i;
     rod([s*2.395,0,t],[s*2.344,1.038,t],.059,oak,6);
     rod([s*2.344,1.005,t],[s*2.994,.024,t+.19],.022,0xb79764,5);
     rod([s*2.999,0,t+.19],[s*3.027,.219,t+.175],.043,timber,6);
    }
    const f=(i,j)=>{
     const u=i/7,v=j/5;
     return [s*u*2.505,3.297-u*2.269-.275*sin(pi*u)-.16*sin(pi*v)*(1-u),4.469*(v-.5)];
    };
    for(let i=0;i<7;i++)for(let j=0;j<5;j++){
     panel(f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1),felt,j%2?.934:1);
     if(!j)rod(f(i,0),f(i+1,0),.036,boards,6);
     if(j===4)rod(f(i,5),f(i+1,5),.031,0xb29268,5);
    }
    for(let j=0;j<5;j++)rod(f(7,j),f(7,j+1),.034,oak,5);
    for(let i=0;i<7;i++)face(f(i,0),f(i+1,0),[0,.047,-2.224],null,felt);
    face(f(7,0),[s*2.494,.029,-2.226],[0,.047,-2.224],null,felt);
   }
   rod([0,3.243,-2.451],[0,3.243,2.53],.095,oak,8);
   for(let i=0;i<2;i++){
    const x=.46+i*.417,y=1.761+.303*i,z=1.976;
    rod([0,3.232,z],[x,y+.39,z],.021,0xc59a61,6);
    sphere(x,y,z,.19,.252,.191,0x9a542f,8,4);
    cyl(x,y+.282,z,.109,.207,oak,8,.058);
    ring(x,y+.368,z,.087,.025,0xb8905c,8);
   }
   for(let j=0;j<3;j++){
    const t=.412+j*.503;
    rod([-1.38,t,-1.043],[-.83,t,.103],.26,j===1?rug:linen,10);
    for(const u of [.178,.808])ring(-1.38+.549*u,t,-1.043+1.145*u,.255,.032,oak,10,3,'xy');
   }
   for(const u of [.275,1.052])p.sack(u,.019,-.594,.889);
   cyl(1.393,.361,.651,.303,.69,boards,12,.382);
   cyl(1.393,.712,.651,.342,.021,black,12);
   for(let i=0;i<6;i++)ring(1.393,.125+.106*i,.651,.329+.01*i,.024,0xaa7943,12,3);
  });
  at(-.11,.127,2.229,.348,()=>{
   p.table(0,0,0,2.115,.849,.857);
   for(let j=0;j<11;j++)sphere(.158+rnd()*.736,.915+rnd()*.165,(rnd()-.5)*.595,.172,.176,.156,pick([cream,linen,0xe9cfac]),6,3);
   for(const s of [-1,1]){
    ring(-.788,.931,s*.112,.085,.017,iron,8);
    rod([-.71,.93,.103*s],[-.216,.933,-.097*s],.031,iron,6,.012);
   }
   cyl(-.465,.959,.016,.047,.046,brass,6);
  });
 }
 function mizik(){
  // Dağılan kökler, yarılmış gövde, kabuk sırtları ve geniş yatay dallar.
  const spine=(path,radii,flutes=0)=>{
   for(let j=0;j<path.length-1;j++){
    const A=path[j],B=path[j+1],u=radii[j],v=radii[j+1];
    rod(A,B,u,bark,flutes?10:6,v);
    if(flutes){
     const pt=(P,r,i)=>[P[0]+r*.954*sin(i*tau/flutes),P[1],P[2]+r*.954*cos(i*tau/flutes)];
     for(let i=0;i<flutes;i++)
      rod(pt(A,u,i+j*.169),pt(B,v,i+(j+1)*.169),u*.124,i%2?0x503520:0x93714a,4,v*.135,false);
    }
   }
  };
  for(let i=0;i<11;i++){
   const t=tau*i/11,l=1.37+1.32*rnd(),q=(r,a,y)=>[-1.275+l*r*cos(t+a),y,l*r*sin(t+a)];
   spine([q(.021,0,.645),q(.48,.098,.286),q(.773,-.057,.167),q(1,.076,.061)],[.315,.229,.131,.014]);
   const [x,y,z]=q(.772,.034,.108);
   sphere(x,y,z,.305,.143,.247,pick([ochre,baseStone,basalt]),6,3);
  }
  spine([[-1.236,.32,.083],[-1.312,1.184,0],[-1.784,2.242,-.143],[-1.651,3.157,-.228],[-.909,4.239,-.016],[-.48,5.326,.311],[.362,5.839,.108]],[.787,.697,.609,.487,.341,.215,.109],10);
  spine([[-1.164,.923,.091],[-.43,1.986,.198],[.736,2.863,.111],[1.567,3.374,.194],[2.699,3.292,.245],[3.274,3.551,.346],[4.19,4.086,.126]],[.533,.361,.303,.229,.171,.086,.023],7);
  const greens=[0x404826,0x505728,0x555f30,0x687037,0x77763b,0x67652e,0x7e803b];
  function tuft(x,y,z,r){
   // İğnelerin uçları her halkada farklı uzunluktadır.
   const n=8,top=[x,y+r*.543,z],base=[x,y-.264*r,z];
   const band=Array.from({length:n},(_,j)=>{
    const a=tau*j/n,l=r*(.813+.252*rnd());
    return [x+l*sin(a),y+r*(rnd()-.5)*.29,z+l*cos(a)];
   });
   for(let j=0;j<n;j++){
    const b=band[j],c=band[(j+1)%n];
    face(b,c,base,null,pick(greens.slice(0,3)));
    face(b,c,top,null,pick(greens));
    const u=[(b[0]+c[0])/2,y+r*(.187+rnd()*.235),(b[2]+c[2])/2];
    face(b,c,u,null,pick(greens.slice(2)));
   }
  }
  const branches=[
   [[-1.735,2.644,-.125],[-4.429,3.351,.485]],
   [[-1.629,3.193,-.074],[-3.16,3.772,-2.132]],
   [[-1.455,3.822,-.101],[-1.79,4.155,2.22]],
   [[-.925,4.249,.231],[-3.474,5.142,.018]],
   [[-.563,4.875,.182],[.91,5.372,-2.233]],
   [[-.543,4.998,.287],[1.32,5.31,2.134]],
   [[-.356,5.203,.292],[-.884,6.103,-1.035]],
   [[.029,5.568,.125],[2.268,5.955,.193]],
   [[.274,5.891,.198],[.517,6.773,.213]],
   [[1.316,3.213,.123],[1.74,4.453,-1.524]],
   [[2.942,3.408,.224],[4.444,3.878,1.244]],
   [[3.214,3.578,.318],[4.496,4.356,-.778]],
   [[-.478,4.631,.026],[.149,4.79,1.081]]
  ];
  for(const [A,B] of branches){
   const m=t=>A.map((v,j)=>v+(B[j]-v)*t),C=m(.501);
   C[1]-=.108;C[2]+=.13;
   spine([A,C,B],[.171,.102,.034]);
   for(let j=0;j<5;j++){
    const t=.437+.573*rnd(),q=m(t),e=tau*j/5;
    const v=[q[0]+cos(e)*.683,q[1]+.421+rnd()*.176,q[2]+sin(e)*.731];
    spine([q,v],[.059,.014]);
    tuft(...v,.467+.324*rnd());
    tuft(v[0]-.221,v[1]+.178,v[2]+.163,.431+rnd()*.263);
   }
  }
  // Beşik döşemesinin üstü boştur. İpler iki ayrı düğümden dala asılır.
  at(2.071,1.286,.239,0,()=>{
   const q=(i,y,r=1)=>[.709*r*cos(tau*i/14),y,.368*r*sin(tau*i/14)];
   for(let i=0;i<14;i++){
    face(q(i,0,.862),q(i+1,0,.862),[0,.007,0],null,boards);
    face(q(i,0,.862),q(i+1,0,.862),q(i+1,.327),q(i,.327),linen);
    face(q(i,.097,.929),q(i+1,.097,.929),q(i+1,.225,.982),q(i,.225,.982),rug);
    rod(q(i,.337),q(i+1,.337),.032,oak,6);
    rod(q(i,.003,.865),q(i+1,.003,.865),.024,0xc1975c,5);
    if(i%2===0)rod(q(i,.012,.87),q(i,-.113,.92),.023,cream,5,.043);
   }
   for(const s of [-1,1]){
    const x=s*.504,y=2.036-s*.032;
    ring(x,y,0,.222,.037,0xb3985f,12,4,'yz');
    ring(x+.071,y,0,.224,.033,0x9c7643,12,4,'yz');
    for(const side of [-1,1])rod([x,.314,side*.267],[x,y,-.067],.027,0xb38e57,6);
   }
  });
 }
 return [agil,mizik];
}
