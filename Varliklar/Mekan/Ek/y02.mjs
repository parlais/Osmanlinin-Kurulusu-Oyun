// İznik'in kuzey ve güney girişleri, çini, eğitim ve su mimarisi.
import {stone,baseStone,lightStone,tile,brick,slate,linen,scarlet,teal,oak,boards,rug} from '../geometri.mjs';
import {architecture,grey,warm,sides,pi,tau,row,sin,cos} from './ortak.mjs';

export function Y02(k,p){
 const {at,box,rod,ring,sphere,face}=k;
 const {block,sidesOf,diamond,opening,archFace,gallery,steps,wall,portal,turret,cap,drum,minaret}=architecture(k,p);

 function yenisehir(){
  // Kare avluya doğru alçalan dış hat, antik iç tak ve şehir tarafındaki savunma hattı.
  portal(0,4.744,10.43,1.018,2.968,2.478,1.381,1.087,{arch:lightStone,th:.197});
  portal(0,-2.531,5.806,1.251,6.471,3.379,2.292,1.525,{roman:true,th:.312});
  portal(0,-4.468,10.465,1.024,3.656,2.414,1.603,1.104,{arch:brick,th:.199});
  for(const s of sides){
   wall([s*5.026,4.363],[s*5.026,-4.563],3.629,.914,stone,{bands:[1.756,2.857,3.473]});
   wall([s*2.792,-2.524],[s*5.447,-2.524],4.603,1.109,stone,{bands:[2.796,3.865,4.302]});
   wall([s*4.422,2.442],[s*4.422,-2.217],2.813,1.135,stone,{bands:[2.422]});
   wall([s*3.077,-2.792],[s*3.077,-4.542],3.782,.651,stone,{bands:[2.724]});
   // Dış cephede kapının iki yanında almaşık duvar kuşakları.
   for(const h of [1.311,2.669]){
    box(s*3.431,h,5.269,3.568,.106,.055,brick);
    box(s*3.431,h,-4.997,3.568,.106,.055,brick);
   }
   at(s*5.485,0,-.249,s*pi/2,()=>row(4,7.323,dx=>opening(dx,2.103,0,.169,.535,{rim:false})));
  }
  box(0,5.612,-1.907,5.764,1.61,.084,brick);
  row(3,5.241,(x,i)=>{
   const w=i===1?1.679:1.296;
   p.arch(x,5.408,-1.836,w,.596,.127,.122,baseStone,false,false,8);
   box(x,5.085,-1.846,w,.624,.103,brick);
  });
  // Döneme özgü devşirme mermer söveler.
  for(const s of sides){
   box(0,4.516,-2.531+s*.769,4.871,.166,.231,lightStone);
   box(s*2.571,2.324,-1.832,.227,4.449,.223,lightStone);
  }
 }
 function istanbul(){
  portal(0,4.771,6.862,1.171,3.016,2.393,1.442,1.076,{arch:brick,th:.203});
  portal(0,-2.139,6.583,1.37,6.397,3.549,2.428,1.823,{arch:lightStone,th:.373,mat:brick});
  portal(0,-4.858,8.685,1.113,3.931,2.547,1.742,1.093,{arch:brick,th:.17});
  // Cephe takındaki devşirme granit lento ve düşey söveler.
  box(0,2.991,-1.532,3.668,.429,1.353,grey);
  for(const s of sides){
   const sign=s<0?pi:0;
   for(const z of [-1.291,-2.947]){
    at(s*1.96,0,z,sign,()=>p.column(0,0,0,2.395,.226));
    box(s*1.677,1.358,z,.314,2.747,.314,grey);
   }
   box(s*1.011,3.113,-5.444,.506,.437,.117,baseStone);
   diamond(s*1.011,3.113,-5.514,.256,.294,lightStone);
   // Kısa doğrularla izlenen oval iç avlu, ana burçtan ilk kapıya bağlanır.
   let previous;
   for(let j=0;j<=7;j++){
    const t=pi*j/7;
    const point=[s*(3.474+1.894*sin(t)),1.142-3.558*cos(t)];
    if(previous)wall(previous,point,2.814,.63,stone,{bands:[1.219,2.19,2.58],h:.411});
    previous=point;
   }
   wall([s*3.992,-4.688],[s*4.925,-2.329],3.193,.677,stone,{bands:[1.223,2.714]});
   turret(s*3.322,4.357,1.47,3.475,{bands:[.791,1.233,2.298,2.91],windows:[1.512],merlons:9});
   turret(s*4.614,-2.231,2.101,5.79,{bands:[1.331,1.656,2.841,3.143,4.755,5.068],windows:[1.914,3.661],merlons:13});
  }
 }
 function yesil(){
  const bands=[[.533,.093,baseStone],[3.803,.081,lightStone],[4.16,.076,baseStone]];
  block(0,-1.221,6.871,6.508,4.589,warm,bands);
  box(0,4.633,-1.221,6.987,.122,6.662,slate);
  drum(0,4.669,-1.221,3.138,1.231,warm,14,{frame:baseStone,pointed:true});
  cap(0,5.96,-1.221,3.216,2.161,slate,{n:28,m:6,gold:true});
  minaret(3.638,1.326,0,10.725,'tile',1.103);
  for(const s of sides){
   at(s*3.436,0,-1.221,s*pi/2,()=>row(3,6.061,x=>{
    opening(x,.945,0,.826,1.763,{pointed:true,frame:lightStone,grill:true});
    archFace(x,3.068,.023,.388,.681,baseStone);
   }));
   block(s*3.261,3.191,.344,2.514,3.448,warm,[[2.984,.12,baseStone]]);
   opening(s*1.964,.991,2.041,.694,1.473,{grill:true,frame:baseStone});
  }
  at(0,0,-4.488,pi,()=>row(3,5.776,x=>opening(x,1.025,0,.78,1.576,{pointed:true,grill:true})));
  opening(0,.26,2.047,1.358,2.323,{door:true,frame:lightStone,pointed:true,th:.163});
  box(0,.132,3.27,6.932,.264,2.664,lightStone);
  steps(0,4.861,2.197,0,.263,2,.535);
  gallery(0,.259,4.339,6.381,3.204,3,'plain');
  box(0,3.513,3.239,6.993,.17,2.757,baseStone);
  box(0,3.643,3.239,7.035,.116,2.754,slate);
  cap(0,3.742,3.133,1.079,.666,slate,{gold:true});
  // Mermer korkuluğun baklava dolgusu.
  for(const side of [-1,0,1]){
   const len=side?2.649:6.827;
   at(side*3.416,3.675,side?3.246:4.601,side*pi/2,()=>{
    box(0,.303,0,len,.092,.135,warm);
    row(side?9:23,len,(x,i)=>{
     box(x,.156,0,.28,.247,.075,lightStone);
     diamond(x,.156,.041,.196,.187,i%2?0x887860:0xac9a79);
    });
   });
  }
  for(const s of sides){
   const x=s*2.126;
   box(x,2.488,4.317,1.628,.675,.037,linen);
   for(const j of [-1,1]){
    box(x+j*.622,2.485,4.342,.063,.673,.02,s<0?scarlet:teal);
    box(x+j*.516,2.485,4.342,.04,.673,.02,0xc8954e);
   }
   box(x,2.849,4.327,1.88,.059,.08,oak);
  }
 }
 function ozbek(){
  block(0,-.751,5.042,4.884,3.232,stone,[[.586],[1.432],[2.182],[2.873]]);
  box(0,3.301,-.751,5.278,.156,5.082,tile);
  drum(0,3.323,-.751,2.204,1.159,stone,8,{every:2,frame:brick});
  // Dairesel kiremit sıraları ve kırmızı mahyalar.
  cap(0,4.521,-.751,2.294,1.522,tile,{knob:baseStone,n:28,m:7,seam:0x9e411c});
  for(let j=1;j<6;j++){
   const a=j*pi/13;
   ring(0,4.521+1.522*sin(a),-.751,2.294*cos(a),.025,0xa34327,28,4);
  }
  for(const s of sides){
   at(2.522*s,0,-.741,s*pi/2,()=>row(2,3.782,x=>opening(x,.923,0,.713,1.322,{frame:brick,grill:true})));
   block(s*2.352,2.425,.348,1.664,2.677,stone,[[.591],[1.431],[2.184]]);
  }
  at(0,0,-3.206,pi,()=>row(2,3.782,x=>opening(x,.923,0,.713,1.322,{frame:brick,grill:true})));
  opening(.916,.141,1.704,.846,1.931,{door:true,frame:brick});
  opening(-.722,.873,1.704,.666,1.043,{frame:brick,grill:true});
  box(0,.074,2.435,5.051,.148,1.745,lightStone);
  gallery(0,.138,3.107,4.752,2.535,3,'plain');
  row(3,4.752,dx=>p.arch(dx,1.793,3.242,1.417,.667,.11,.156,brick,false,false,10));
  // Yüksek kasnaklı kubbe ile tonozlu yan revak ayrı yapılır.
  const span=5.276,depth=1.857;
  for(let i=0;i<7;i++){
   const q=(j,s)=>[s*span/2,2.706+.437*sin(pi*j/7),2.467+depth*.5*cos(pi*j/7)];
   k.panel(q(i,-1),q(i,1),q(i+1,1),q(i+1,-1),tile);
   for(const s of sides)face([s*span*.469,2.656,2.467],q(i,s),q(i+1,s),null,brick);
  }
  steps(0,3.443,1.821,0,.148,2,.367);
 }
 function medrese(){
  box(0,.044,0,13.747,.088,10.526,lightStone);
  const bands=[[.478],[1.995,.157],[2.248,.094]];
  // On iki birim. Bir arka hücre daha yüksek dershane olarak vurgulanır.
  row(6,13.5,(dx,i)=>{
   const height=i===2?3.637:2.723;
   block(dx,-3.975,2.254,2.372,height,stone,bands);
   cap(dx,height+.062,-3.975,1.061,i===2?.789:.665,slate,{gold:true,n:12});
   if(i>=1&&i<5)opening(dx,.101,-2.785,.674,1.557,{door:true,frame:brick,th:.078});
   if(i===2)opening(dx,2.728,-2.749,.381,.643,{frame:brick,th:.059});
   at(dx,0,-5.164,pi,()=>archFace(0,.844,.046,.571,1.032));
  });
  for(const s of sides){
   at(5.517*s,0,1.203,s*pi/2,()=>{
    row(3,7.934,dx=>{
     block(dx,0,2.649,2.436,2.709,stone,bands);
     cap(dx,2.774,0,1.143,.741,slate,{n:12,gold:true});
     opening(dx,.842,1.231,.607,1.039,{grill:true,frame:brick});
     at(dx,0,-1.224,pi,()=>opening(0,.094,0,.655,1.567,{door:true,frame:brick}));
    });
   });
   at(s*3.109,0,1.876,-s*pi/2,()=>{
    gallery(0,.123,0,6.337,2.269,3,'plain');
    box(0,2.476,-.689,6.763,.183,1.714,slate);
   });
  }
  gallery(0,.123,-1.322,6.318,2.269,3,'plain');
  box(0,2.483,-2.069,8.676,.181,1.813,slate);
  box(0,.102,-2.023,8.637,.075,1.887,baseStone);
  for(const s of sides)box(3.649*s,.105,1.86,1.599,.071,6.551,baseStone);
  box(-.273,.115,-.61,2.575,.039,1.143,rug);
  p.scroll(-.191,.133,-.712,.744);
  for(let j=0;j<3;j++)at(.477,.134+j*.071,-.734,-.119*j,()=>{
   box(0,.023,0,.416,.064,.278,j===1?teal:boards);
   box(0,.029,.019,.402,.033,.261,linen);
  });
  p.pot(-2.671,.086,4.638,.768);
  p.pot(-2.197,.086,4.492,.506,0xac763b);
 }
 function hamam(){
  const x=2.517;
  for(const s of sides){
   const sx=s*x;
   for(const [j,z,d,h,r,dh] of [[0,3.708,4.936,4.267,2.288,1.645],[1,-.486,3.423,3.607,1.64,1.238],[2,-3.891,3.343,3.319,1.563,1.074]]){
    block(sx,z,4.941,d,h,stone,[[.63],[1.526],[2.366],[h-.251,.162]]);
    cap(sx,h+.131,z,r,dh,lightStone,{n:j===0?24:16,m:5,seam:0xa99c8b,knob:baseStone});
    if(j){
     // Cam gözenekler kubbenin eğimine dik yerleştirilir.
     for(let i=0;i<8;i++){
      const theta=tau*i/8;
      const dx=sin(theta),dz=cos(theta),rho=r*.746;
      const pt=v=>[sx+dx*(rho+v*.742),h+.131+dh*.666+v*.67,z+dz*(rho+v*.742)];
      rod(pt(-.061),pt(.052),.146,baseStone,8);
      rod(pt(.052),pt(.093),.103,0x658899,8,.082);
     }
     sphere(sx,h+.253+dh,z,.104,.109,.104,0x5995a7);
    }
    at(s*(2*x-.046),0,z,s*pi/2,()=>{
     row(j?1:2,d-.332,dx=>opening(dx,1.669,0,.512,.779,{frame:brick,grill:true}));
    });
   }
   opening(s*3.667,.052,6.191,.988,1.956,{door:true,frame:brick,th:.101});
   opening(s*1.363,1.863,6.191,.774,1.234,{frame:brick,grill:true});
   at(s*1.615,0,-6.354,pi,()=>opening(0,.19,0,.827,1.323,{frame:brick,ironwork:true}));
   block(s*1.752,-5.976,3.088,.747,2.722,grey,[[2.37]]);
   p.chimney(s*1.763,2.583,-5.99,.742,2.616);
   sidesOf(s*1.763,0,-5.99,.744,.744,()=>row(2,.604,dx=>archFace(dx,4.189,.012,.149,.569,brick)));
  }
 }
 return {
  'iznik-yenisehir':yenisehir,'iznik-istanbul':istanbul,'iznik-yesil':yesil,
  'iznik-ozbek':ozbek,'iznik-suleyman':medrese,'izmit-hamam':hamam
 };
}
