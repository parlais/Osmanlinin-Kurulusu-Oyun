// S11 · Messinia, 1500. Güney kapısının önünde sonraki Bourtzi ve köprü yok.
import {stone,baseStone,lightStone,brick,oak,boards,timber,tile,iron,black,brass} from '../../geometri.mjs';
import {limestone,ashlar,clay} from '../../Kiyi/ortak.mjs';
import {dockwork} from './deniz.mjs';
const {PI,sin,cos}=Math;
const honey={...stone,tint:0xffedcd,base:0xe0c293,size:1.66};
const chalk={...lightStone,tint:0xfff4de,base:0xf1dfb9,size:1.49};
const russet={...tile,tint:0xf4c6a6,base:0xb7552c,size:1.87};
const warm={...stone,tint:0xeadac8,base:0xc5ad93,size:1.19};
export function messinia(k,p,h,s,e,a){
 const {at,box,cyl,rod,beam,face,pick,sphere,rnd}=k;
 const {roof,lean,arch,door}=p;
 const {archWindow,gallery,steps,panes}=h;
 const d=dockwork(k,p,h,s,e,a);
 function gun(x,z,angle){
  at(x,3.973,z,angle,()=>{
   for(let q of [-1,1]){
    box(q*.267,.314,-.152,.154,.411,1.174,oak);
    for(let v of [-.431,.273]){
     rod([q*.341,.192,v],[q*.521,.192,v],.193,boards,9);
     rod([q*.383,.192,v],[q*.485,.192,v],.208,iron,9);
     rod([q*.443,.192,v],[q*.552,.192,v],.068,brass,7);
    }
   }
   rod([0,.523,-.85],[0,.742,1.056],.242,iron,12,.152);
   for(let t of [0,.23,.887,.958]){
    const r=.278-.076*t;
    rod([0,.523+.219*t,-.85+1.906*t],[0,.532+.219*t,-.772+1.906*t],r,0x493a2f,11);
   }
   rod([0,.739,1.052],[0,.748,1.083],.119,black,10);
   sphere(0,.515,-.897,.125,.121,.119,iron,7,4);
  });
 }
 function bembo(){
  const points=[[-1.94,3.78],[1.521,3.78],[3.87,1.86],[3.997,-1.48],[2.257,-3.575],[-1.91,-3.729],[-3.553,-2.093],[-3.956,1.712]];
  a.mass(points,0,3.718,honey,1.237,ashlar);
  a.mass(points,3.709,.265,limestone,1.014,warm);
  for(let i=0;i<points.length;i++)s.edge(points[i],points[(i+1)%8],L=>{
   const n=L>3?2:1;
   box(0,3.652,.036,L+.197,.134,.202,clay);
   box(0,3.451,.064,L+.162,.116,.219,brick);
   box(0,.877,.671,L*1.21,.111,.249,clay);
   box(0,4.153,-.19,L+.107,.399,.518,honey);
   for(let j=0;j<n;j++){
    const x=L*((j+.5)/n-.5);
    box(x,4.67,-.195,L/n*.623,.662,.593,honey);
    box(x,5.015,-.195,L/n*.662,.106,.664,chalk);
   }
  });
  // Açık döşemenin arkasında sura bağlı, altta eğik taş etekli top platformu.
  for(let q of [-1,1]){
   a.wing(q,2.894,-2.423,3.24,3.551,1.193,honey,.081);
   h.belt(4.471*q,-2.551,3.017,1.244,[.756,2.922],clay);
  }
  s.edge([5.49,4.823],[5.743,-2.167],L=>{
   box(0,.351,0,L,.702,.587,warm);
   for(let i=0;i<10;i++)box(L*((i+.5)/10-.5),.746,0,L/10-.017,.132,.648,honey);
  });
  gun(-2.451,1.045,-.946);gun(-.489,2.232,-.104);gun(2.469,.128,1.263);
  p.barrel(-1.545,3.979,-2.218,1.125);p.barrel(-.708,3.979,-2.331,1.087);
  for(let i=0;i<3;i++)for(let j=0;j<3-i;j++)
   sphere(.902+i*.261,4.111,1.127+j*.261,.132,.134,.132,iron,8,4);
  sphere(1.024,4.328,1.247,.131,.132,.132,iron,8,4);
 }
 function blindFrieze(x,z,w,D,H,slots){
  h.both(x,z,w,D,L=>{
   const n=slots||Math.max(3,Math.round(L/.715)),run=L/n;
   for(let j=0;j<n;j++){
    const u=run*(j+.5-n/2);
    arch(u,H-.537,.123,run-.121,.303,.112,.259,chalk,false,false,6);
    box(u-run/2,H-.642,.077,.138,.253,.201,ashlar);
    beam([u-run/2,H-.986,-.019],[u-run/2,H-.547,.204],.12,honey);
   }
  });
  e.fascia(x,z,w+.173,D+.173,H-.144);
 }
 function seagate(){
  const W=2.476,D=3.692,H=8.059;
  e.gate(0,-.278,3.685,2.619,3.161,2.213,5.698,6.259,true,honey);
  arch(0,3.159,1.209,4.349,2.533,.127,.185,chalk,false,true,14);
  a.notches(0,6.39,.831,5.345,4,.495,honey,.664);
  for(let q of [-1,1]){
   const X=q*3.446;
   box(X,H/2,0,W,H,D,honey);
   h.belt(X,0,W,D,[2.098,5.328],clay,.126);
   blindFrieze(X,0,W,D,H);
   roof(X,H-.074,0,W+.481,D+.478,1.043,.044,russet);
   h.both(X,0,W,D,(L,dir,side)=>{
    for(let y of [2.847,5.72])a.slit(0,y,.012,.243,.805,chalk,true);
   });
   a.wing(q,4.367,-1.044,2.24,5.071,1.127,honey,.15);
   for(let j=0;j<23;j++){
    const x=q*(2.92+3.498*rnd()),z=(rnd()-.351)*5.033,rx=.52+.482*rnd(),rz=.45+.31*rnd();
    const H=.577+1.011*rnd(),mat=pick([warm,ashlar,baseStone]);
    at(x,0,z,rnd(),()=>{
     const corner=(i,b)=>[rx*cos(i*PI/3)*(b?.484:1),b*H*(.618+.211*sin(i)),rz*sin(i*PI/3)*(b?.785:1)];
     for(let t=0;t<6;t++){
      face(corner(t,0),corner(t+1,0),corner(t+1,1),corner(t,1),mat);
      face(corner(t+1,1),corner(t,1),[.123,H,.057],null,mat);
     }
    });
   }
  }
  box(0,.064,.069,4.39,.128,6.057,ashlar);
  for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)box(i*.589,.138,1.832+.493*j,.573,.045,.477,pick([honey,ashlar,warm]));
 }
 function koroniGate(){
  const z=-1.195,D=4.721,W=6.05,H=7.876,f=z+D/2;
  e.gate(0,z,2.865,D,3.303,1.784,W,H,true,honey);
  blindFrieze(0,z,W,D,H,7);
  h.crenels(0,z,H+.083,W+.294,D+.29,6,5,.597);
  for(let i of [-1,0,1])a.slit(1.793*i,5.758,.019+f,.222,i?.703:1.063,chalk,!i);
  for(let q of [-1,1]){
   const x=1.743*q;
   cyl(x,1.724,f+.234,.203,3.191,chalk,9,.169);
   box(x,.304,f+.163,.698,.609,.677,ashlar);
   box(x,3.283,f+.208,.734,.209,.618,chalk);
   for(let i=-1;i<=1;i++)sphere(x+i*.204,3.087,f+.467,.109,.124,.103,honey,7,5);
   a.wing(q,2.768,-2.486,4.074,4.475,1.279,honey,.424);
   h.both(0,z,W,D,(L,dir,side)=>{
    if(side&&dir===q)for(let i=-1;i<=1;i++)a.slit(i*1.071,5.904,.014,.202,.805);
   });
  }
  arch(0,3.306,f+.245,3.277,2.107,.193,.383,chalk,false,true,14);
  box(0,.203,-.886,3.221,.406,5.496,ashlar);
  const path=[[0,1.207],[0,2.533],[-.837,3.969],[-.837,5.975]];
  for(let i=0;i<3;i++)s.edge(path[i],path[i+1],L=>{
   const H=.367-i*.121;
   box(0,H/2,0,L+.947,H,3.012,ashlar);
   for(let q of [-1,1]){
    const v=1.541*q;
    box(0,.414+H/2,v,L+.944,H+.85,.392,honey);
    const n=Math.ceil(L/.38);
    for(let j=0;j<n;j++)box((L+.942)*((j+.5)/n-.5),.86+H,v,(L+.942)/n-.012,.095,.424,chalk);
   }
  });
  for(let q of [-1,1])for(let j=1;j<3;j++){
   const [x,z]=path[j];
   box(x+q*1.417,.551,z+q*.389,.583,1.089,.621,honey);
   box(x+q*1.417,1.119,z+q*.389,.609,.134,.677,chalk);
  }
 }
 function bell(z,H){
  const W=1.251;
  for(let q of [-1,1]){
   box(q*.782,H+.624,z,.348,1.648,.667,honey);
   box(q*.782,H+.887,z,.455,.145,.74,chalk);
   beam([q*1.065,H+1.656,z+.347],[0,H+2.424,z+.347],.146,chalk);
  }
  p.spandrel(0,H+.897,z,W,.641,.667,honey);
  arch(0,H+.897,z+.312,W,.641,.157,.164,chalk,false,false,10);
  s.gable(0,H+1.678,z,1.906,.637,.741,honey,russet,.108);
  box(0,H+1.056,z,W,.092,.152,timber);
  cyl(0,H+.593,z,.343,.579,0x675139,10,.181,false);
  cyl(0,H+.305,z,.369,.091,brass,10);
  cyl(0,H+.914,z,.092,.267,iron,7);
  sphere(0,H+.174,z,.081,.12,.081,iron,8,5);
  e.crosses(0,H+2.458,z,.832);
 }
 // Sarnıç ve avluların tersine neflerin üst örtüsü kapalıdır.
 function basilica(john){
  const W=john?4.113:5.713,T=john?8.326:9.432;
  const D=john?11.451:8.664,H=john?7.14:5.12,Y=john?4.271:3.179;
  const z=john?.52:.14,front=z+D/2,rear=z-D/2;
  box(0,H/2,z,W,H,D,honey);
  h.belt(0,z,W,D,[.231,H-.25],lightStone,.223);
  if(john)s.gable(0,H,z,W,D,1.56,honey,russet);
  else at(0,H,z,PI/2,()=>roof(0,0,0,D+.498,W+.521,1.424,.217,russet));
  s.apse(0,rear+.026,W*.432,john?5.258:4.472,1.161,7,honey,russet,false);
  const run=(T-W)/2;
  for(let q of [-1,1]){
   const X=(T+W)*q/4;
   box(X,Y*.5,z,run,Y,D-.073,honey);
   h.belt(X,z,run,D-.073,[.911],clay);
   if(!john)s.apse(X,rear+.18,run*.465,2.496,.74,5,honey,russet,false);
   at(X,Y,z,q*PI/2,()=>{
    const l=D/2-.033;
    lean(0,0,0,D+.433,run+.369,.729,russet);
    for(let w of [-l,l])face([w,0,run/2],[w,0,-run/2],[w,.721,-run/2],null,honey);
    const count=john?5:4;
    for(let j=0;j<count;j++){
     const x=D*((j+.5)/count-.5);
     if(john){
      e.lancet(x,.654,-run*.5+.024,.642,1.383,false,chalk);
      s.pointed(x,-2.623,run*.5+.037,.864,1.891,false,chalk);
      if(j>0)at(x-.5*D/count,-Y,run*.5,0,()=>s.pier(0,0,Y*.947,.312,.411,honey));
     }else{
      archWindow(x,.588,-run*.5+.025,.639,1.155,clay,false,true);
      archWindow(x,-2.155,run*.5+.014,.749,1.426,chalk);
     }
    }
   });
   if(john){
    s.pier(q*(W/2-.081),front,H*.878,.383,.501,honey);
    s.pier(q*(T/2-.131),front-.053,Y*.888,.391,.451,honey);
    e.lancet(X,1.573,front-.002,.755,1.974,false,chalk);
   }
  }
  if(john){
   s.portal(0,.128,front+.018,1.753,3.373,false);
   steps(0,0,front+.071,2.363,.193,2,.263);
   s.pointed(0,4.397,front+.047,1.253,2.346,true,chalk);
   bell(front-.464,H+1.324);
  }else{
   panes(0,3.516,front+.036,3,1.321,.645,1.192,clay,false,true);
   door(0,.211,front+.028,1.573,1.973,false,true);
   box(0,.117,front+1.196,T+.289,.234,2.669,warm);
   for(let q of [-1,1]){
    box(q*(T/2-.162),Y*.49,front+1.167,.347,Y*.98,2.398,honey);
    archWindow(q*2.862,.866,front+.046,.723,1.353,chalk);
   }
   gallery(0,.218,front+2.317,T-.318,2.765,5,false,false);
   lean(0,3.014,front+1.288,T+.414,2.723,.524,russet);
  }
 }
 function house(x,z,w,D,H,tall){
  const y=3.625;
  const f=z+D*.5;
  box(x,H/2,z-.914,w,H,D-1.843,honey);
  box(x,(y+H)/2,z+.034,w,H-y,D+.069,honey);
  box(x,y,f-.866,w+.181,.178,1.964,chalk);
  s.arcade(x,.036,f,w-.463,y-.069,2,tall,honey);
  for(let q of [-1,1]){
   const u=x+q*(w/2-.225);
   at(u,0,f-.968,q*PI/2,()=>s.arcade(0,.018,0,1.894,y-.038,1,tall,honey));
   if(tall)for(let i=-1;i<=1;i++)at(x+q*w/2,0,z+(i-.17)*D*.267,q*PI/2,()=>{
    archWindow(0,4.828,.038,.741,1.353,chalk);
    if(i<1)door(0,.016,.045,1.116,2.118,true);
   });
  }
  h.belt(x,z+.027,w,D+.081,[y+.118,H-.694],clay,.147);
  at(x,H,z,PI/2,()=>roof(0,0,0,D+.539,w+.349,1.137,.191,russet));
  for(let j=0;j<(tall?3:2);j++){
   const u=x+w*((j+.5)/(tall?3:2)-.5);
   s.pointed(u,y+.701,f+.08,1.072,tall?2.226:1.598,true,chalk);
   box(u,y+.67,f+.116,1.352,.116,.227,chalk);
  }
  for(let i=0;i<8;i++){
   const u=x+w*((i+.5)/8-.5);
   beam([u,H-.361,f-.019],[u,H,f+.245],.121,timber);
  }
  if(tall){
   box(x+1.289,H+.89,z-1.462,.583,1.528,.57,honey);
   box(x+1.289,H+1.617,z-1.462,.707,.172,.712,russet);
   p.crate(x-1.743,0,f-.659,1.134); p.crate(x-1.017,0,f-.599,.79);
   d.bundle(x-1.511,1.018,f-.602,1.204,.843,.509);
   p.crate(x+1.186,0,f-.655,1.202);p.crate(x+1.118,1.046,f-.673,.875);
  }else{
   for(let i=-1;i<=1;i++)p.barrel(x-1.298+i*.721,.021,f-.662,.92);
   p.barrel(x-1.211,.923,f-.682,.783);
   d.jug(x+.867,.01,f-.519,1.452);d.jug(x+1.684,.016,f-.617,1.196);
  }
 }
 function borgo(){
  box(0,.493,0,13.278,.981,9.907,ashlar);
  for(let i=-8;i<=8;i++)box(i*.779,1.016,4.672,.771,.19,.704,pick([warm,honey,chalk]));
  at(0,1.035,0,0,()=>{
   house(-3.269,-.852,6.129,6.856,6.546,false);
   house(2.991,-.784,6.387,7.697,7.643,true);
  });
 }
 return {
  'methoni-bembo':bembo,'methoni-seagate':seagate,'methoni-john':()=>basilica(true),
  'koroni-gate':koroniGate,'koroni-mary':()=>basilica(false),'koroni-borgo':borgo
 };
}
