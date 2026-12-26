const outfits={
 ayse:{wear:0x224e4f,trim:0xd3a259,inside:0xa33e2b,hat:'wrap',hair:0x3d291f,female:true,tool:'ledger',skin:0xde9f72},
 ali:{wear:0x852d21,trim:0xe5a349,inside:0x443735,hat:'cap',hair:0x463027,tool:'hammer',skin:0xc8845b,broad:1.16},
 selma:{wear:0x894437,trim:0xe7c183,inside:0xc88245,hat:'white',hair:0xa39a8b,female:true,tool:'wheat',skin:0xc78960},
 sinan:{wear:0x925d2c,trim:0xf1c271,inside:0x3e695f,hat:'cloth',hair:0x3d2a20,tool:'stick',skin:0xc6885c},
 mihal:{wear:0x3a505b,trim:0xd9aa59,inside:0x945539,hat:'fur',hair:0x554437,tool:'scroll',skin:0xd09874},
 akca:{wear:0x873a2e,trim:0xdfb566,inside:0x605544,hat:'helmet',hair:0xd4cab0,tool:'guard',skin:0xcb906c,broad:1.09},
 konur:{wear:0x385039,trim:0xe8b467,inside:0x9d5437,hat:'fur',hair:0x342820,tool:'bow',skin:0xbd7c53,broad:1.04},
 guard:{wear:0xa83623,inside:0x53585e,trim:0xe8b753,hat:'helmet',hair:0x493426,tool:'guard',skin:0xbf7855},
 bow:{wear:0x962d26,inside:0x5b5150,trim:0xdeaa4f,hat:'fur',hair:0x4b392d,tool:'bow',skin:0xc1885d}
};
const metal=0x8e938d,shoe=0x443125;
function personMesh(name,hi=false,onHorse=false){
 const o=outfits[name]||outfits.bow;
 const {skin,female,wear,inside,trim,tool,hat,hair}=o,t=hi?15:7,heavy=o.broad||1;
 const root=makeGroup(),body=makeGroup(root);let b=new Batch();
 const obj=(p,x,y,z,scale=1)=>makeGroup(p,x,y,z,0,scale);
 function eh(x,y,z,rx,ry,rz,c,r=null,n=t){b.egg(x,y,z,rx,ry,rz,c,r,n)}
 function ell(x,y,z,w,h,d,c,ratio=.89){
 b.put(tube(ratio,hi?24:9),x,y,z,w,h,d,c,'plain',null,.25)
 }
 function coat(y,w,h,c,ratio=.82){ell(0,y,0,w*heavy,h,w*.69,c,ratio)}
 function fabric(points,c,num=18,crease=.024,angle=0){
 const n=hi?num:12,pts=points.map(([y,rx,rz,off=0,dx=0],row)=>
 Array.from({length:n},(_,i)=>{let a=i/n*tau+angle;
 let cr=1+crease*(Math.sin(a*7+row*.29)+.53*Math.sin(a*11-row*.25));
 return V(dx+rx*Math.sin(a)*cr,y+(row===0?.006*Math.cos(a*5):0),off+rz*Math.cos(a)*cr)
 }));
 for(let j=0;j<pts.length-1;j++)for(let i=0;i<n;i++){
 let k=(i+1)%n;
 b.face(pts[j][i],pts[j][k],pts[j+1][k],pts[j+1][i],col(c,.92+.08*j/(pts.length-1)),'both',.5,.5,.036);
 }
 }
 const chestY=1.84,shoulder=2.027;
 fabric([[1.413,.322*heavy,.21],[1.568,.305*heavy,.203],[1.65,.33*heavy,.223],[1.893,.373*heavy,.246],[2.022,.392*heavy,.231],[2.08,.366*heavy,.195],[2.13,.24*heavy,.15],[2.16,.129,.127]],wear,32,.007);
 eh(0,2.001,0,.413*heavy,.114,.193,wear);
 for(let sign of [-1,1])eh(.389*sign*heavy,1.995,.006,.145,.152,.144,wear);
 if(!onHorse){
 let len=female?1.28:(name==='mihal'?.94:.67),wid=female?.468:.407;
 let bot=1.54-len;
 fabric([[bot,wid*heavy,wid*.729],[bot+.084,wid*.975*heavy,wid*.717],[1.197,.365*heavy,.246],[1.368,.348*heavy,.231],[1.541,.293*heavy,.202]],wear,46,.035);
 fabric([[bot+.013,wid*heavy+.01,wid*.729+.01],[bot+.055,wid*heavy+.014,wid*.717+.01]],trim,46,.034);
 fabric([[bot+.066,wid*heavy+.006,wid*.716+.006],[bot+.079,wid*heavy+.008,wid*.711+.006]],inside,46,.034);
 b.face(V(-.044,bot,wid*.76+.01),V(.032,bot,wid*.76+.01),V(.032,1.524,.229),V(-.021,1.524,.229),inside);
 }
 coat(1.518,.359,.172,inside,.98);coat(1.54,.371,.084,0x4d321a);coat(1.586,.355,.018,trim,.99);
 b.block(0,1.545,.275,.15,.115,.046,trim);b.block(0,1.542,.303,.069,.053,.013,0x785a31);
 if(hi){
 const edging=(v,c,r=.015)=>{for(let i=1;i<v.length;i++)b.rod(V(...v[i-1]),V(...v[i]),r,c,7)};
 edging([[.121,2.15,.143],[.099,2.06,.216],[.024,1.941,.253],[-.125,1.781,.241],[-.191,1.59,.198]],inside,.045);
 edging([[.137,2.154,.148],[.119,2.056,.235],[.058,1.951,.261],[-.092,1.768,.261],[-.174,1.606,.224]],trim,.015);
 edging([[-.184,2.123,.145],[-.135,2.048,.216],[.005,1.931,.262]],trim,.019);
 for(let i=0;i<4;i++)eh(.036-.05*i,1.923-i*.075,.253-i*.004,.019,.019,.019,trim,null,7);
 for(let sign of [-1,1]){
 for(let i=0;i<3;i++)edging([[.302*sign,1.746+i*.107,.113],[.223*sign,1.688+i*.114,.182],[.163*sign,1.661+i*.123,.213]],col(wear,1.07+i*.05),.011);
 }
 b.block(.285,1.406,.141,.196,.213,.103,0x684425,'plain',[0,.59,0]);
 b.block(.302,1.458,.185,.189,.104,.09,0x9c6742,'plain',[0,.59,0]);
 eh(.334,1.438,.224,.02,.022,.02,trim,null,6)
 }
 if(tool==='hammer'){
 b.block(0,1.529,.297,.548,.88,.048,0x935a36,'plain',[.044,0,0]);
 for(let i of [-1,1])b.rod(V(.15*i,2.149,.134),V(.216*i,1.92,.279),.032,0x83532d);
 b.block(0,1.361,.34,.413,.257,.036,0x734425);
 b.block(0,1.551,.353,.616,.118,.048,0x523523);b.block(0,1.551,.382,.159,.136,.017,0xc38842);
 b.block(0,1.551,.399,.116,.097,.016,0x613723);
 for(let i of [-1,1]){
 b.ring(.205*i,1.965,.28,.052,.011,0xe0a356,[0,0,0],14);
 b.rod(V(.13+.02*i,1.628,.354),V(.132-.021*i,1.832,.354),.012,metal,6);
 b.rod(V(.132-.021*i,1.832,.354),V(.134-.031*i,1.872,.354),.014,0x4f4c42,5);
 }
 b.block(.132,1.767,.366,.119,.039,.021,0x794827);
 }
 if(tool==='guard'||tool==='bow'){
 for(let s of [-1,1])eh(.32*s,2.055,0,.188,.135,.224,0x626865);
 b.rod(V(-.304,2.142,.16),V(-.023,1.88,.293),.049,0x623e2b);
 b.rod(V(-.023,1.88,.293),V(.262,1.57,.203),.049,0x623e2b);
 for(let i of [-1,1]){
 eh(i*.373,2.061,.013,.196,.101,.203,0x434a4a);
 if(hi)for(let j=0;j<6;j++)eh(i*(.24+.047*j),2.048,.191,.013,.013,.012,amber,null,6)
 }
 
 }
 b.cyl(0,2.203,0,.127,.292,skin,.95,t);eh(0,2.174,0,.223,.082,.174,inside);
 if(hat==='fur')eh(0,2.137,-.027,.392,.117,.259,0x68503e);
 if(hi&&name==='mihal')for(let i=0;i<36;i++){
 const a=i/36*tau;
 eh(Math.sin(a)*.324,2.064+.043*Math.cos(a*6),Math.cos(a)*.232,.092,.17,.068,i%2?0x634735:0x7c5834,[.15*Math.cos(a),0,.75*Math.sin(a)],7)}
 if(hi&&name==='selma')b.block(0,1.16,.286,.379,.656,.019,0xffe4bc,'kilim',[.137,0,0],.1,.33,.58);
 if(hi&&name==='sinan'){b.block(.356,1.35,.065,.338,.439,.243,0xb77f53,'wood',-.454);
 b.rod(V(-.285,2.138,.184),V(.024,1.909,.294),.039,0x623f2b);b.rod(V(.024,1.909,.294),V(.373,1.551,.141),.04,0x623f2b)}
 
 // The head is modelled in local coordinates with separate brows, lids and headwear.
 if(female||tool==='scroll'||tool==='guard'||tool==='bow'||tool==='stick'){
  const capCol=tool==='guard'?0x632523:female?(hat==='wrap'?0xa84727:0xab8b5d):tool==='scroll'?0x23424d:tool==='bow'?0x244934:0x325754;
  let l=female?.91:tool==='scroll'?.68:.93;
  for(let q=0;q<20;q++){
  let a=q/20,b1=(q+1)/20;
  let P=(a,y,w)=>V(w*(a-.5),y+.075*Math.cos(a*5),-.227-.085*(2.13-y)-.036*Math.sin(a*35));
  b.face(P(a,l,1.015),P(b1,l,1.015),P(b1,2.08,.747),P(a,2.08,.747),col(capCol,.83+.17*Math.cos(a*28)),'both');
  }
  eh(0,2.108,-.066,.427,.125,.246,capCol);
  eh(-.201,2.09,.069,.226,.085,.154,capCol,[0,-.629,.104]);
  eh(.209,2.093,.068,.221,.081,.153,capCol,[0,.629,-.104]);
  eh(.237,2.084,.204,.049,.049,.023,amber);
 }
 const head=obj(body,0,2.444,0,hi?1:1.052);
 b.add(body,hi);b=new Batch();
 const w=female?.176:.188;
 eh(0,.027,0,w,.247,.19,skin,null,hi?24:8);
 eh(0,-.087,.022,w*.854,.145,.164,skin,null,hi?18:7);
 for(let sign of [-1,1])eh(sign*w*.955,-.021,0,.041,.064,.03,skin);
 eh(0,.081,-.053,w*1.041,.215,.182,hair);
 if(hi){
 for(let sign of [-1,1]){
 eh(sign*.091,-.049,.117,.068,.067,.047,col(skin,1.013),null,12);
 eh(sign*.072,.001,.174,.035,.0135,.012,0xfcdfb1,null,11);
 eh(sign*.068,.003,.183,.015,.015,.011,0x322118,null,9);
 eh(sign*.064,.009,.192,.0045,.0045,.0045,0xffffdc,null,6);
 b.rod(V(sign*.024,.043,.18),V(sign*.092,.052,.165),.0112,hair,6);
 b.rod(V(sign*.092,.052,.165),V(sign*.128,.034,.144),.011,hair,6,.39);
 }
 eh(0,-.029,.177,.022,.061,.025,col(skin,1.04),[-.14,0,0],12);
 eh(0,-.066,.199,.034,.024,.03,skin,null,11);
 eh(0,-.129,.179,.056,.011,.012,female?0x9e482f:0x683e2e,null,10)
 }
 if(!female){
 const size=tool==='scroll'?.122:tool==='bow'?.128:.162;
 eh(0,-.143,.039,.173,size,.149,hair,[-.21,0,0],t);
 for(let s of [-1,1]){
 eh(s*.061,-.109,.189,.075,.026,.024,hair,[0,s*.25,-s*.29],t);
 eh(s*.151,-.075,.071,.034,.101,.047,hair,[.13,0,.19*s],t)
 }
 if(hi)for(let i=-6;i<=6;i++){
 let x=.021*i,z=.164-.04*(i/6)**2;
 b.rod(V(x,-.147,z),V(x*.69,-.144-size*.9+.034*Math.abs(i/6),z-.039),.015,col(hair,i%2?1.15:.86),5,.71)
 }
 }else{
 const scarf=hat==='white'?0xd7bc99:0xc9913b;
 eh(0,.062,-.069,.229,.267,.198,scarf);
 for(let s of [-1,1]){
 eh(.181*s,-.108,-.043,.069,.258,.168,scarf,[-.21,0,s*.12]);
 if(hi){b.ring(s*.197,-.113,.111,.039,.007,amber,[0,0,0],12);eh(.197*s,-.164,.11,.014,.023,.014,amber)}
 }
 eh(0,-.279,-.032,.32,.109,.209,scarf);eh(.075,-.417,.13,.091,.22,.044,scarf,[.35,0,-.14]);
 eh(0,.169,.015,.207,.115,.201,scarf,[.16,0,0]);
 if(hi)for(let j=-6;j<=6;j++){
 let a=j*.19;eh(Math.sin(a)*.191,.102+Math.abs(j)*.003,.184*Math.cos(a)+.016,.017,.025,.022,trim,null,7)
 }}
 if(hat==='helmet'){
 eh(0,.115,0,.206,.19,.205,0x7f898a);
 b.cyl(0,.268,0,.159,.255,metal,.12,hi?16:9);b.cyl(0,.101,0,.217,.049,0xb99353,1,t);
 if(hi){b.block(0,.045,.194,.03,.163,.023,metal);b.ring(0,.136,0,.207,.012,0x484b4d);for(let i=0;i<14;i++)eh(Math.sin(i*.449)*.213,.11,Math.cos(i*.449)*.213,.012,.012,.012,amber,null,6)}
 }else if(hat==='fur'||hat==='cap'){
 eh(0,.209,0,.208,.158,.211,hat==='cap'?0x8e2920:0x4b3222);if(hi&&hat==='cap')for(let j=0;j<4;j++)b.ring(0,.114+.034*j,0,.227,.014,j===1?0xb57539:0x814623);
 b.cyl(0,.167,0,.228,.151,hat==='cap'?0x68301d:0x62442e,1.03,hi?26:10);
 if(hi&&hat==='fur')for(let j=0;j<36;j++){
 let a=j*tau/36;eh(.216*Math.sin(a),.161,.216*Math.cos(a),.033,.077+.017*Math.sin(j*1.78),.025,j%3?0x59412c:0x63452e,[0,a,.137],7)
 }
 if(hat!=='cap')b.block(0,.17,.247,.052,.053,.022,trim,'plain',[0,0,.77]);
 }else if(hat==='cloth'||hat==='wrap'){
 eh(0,.203,0,.211,.142,.213,inside);
 for(let j=0;j<3;j++)eh(0,.157+j*.038,0,.232-j*.007,.071,.238-j*.007,hat==='wrap'?wear:0xe6cfa4,[0,0,.1*(j%2===0?1:-1)])
 }
 b.add(head,hi);b=new Batch();
 const legs=[],arms=[],knees=[];
 for(let s of [-1,1]){
 let leg=obj(root,.156*s,1.268,0),knee=obj(leg,0,-.558,0);
 legs.push(leg);knees.push(knee);
 b.cyl(0,-.265,0,.151,.603,inside,.91,t);eh(0,-.501,0,.142,.164,.151,inside);
 b.add(leg,hi);b=new Batch();
 b.cyl(0,-.322,0,.102,.578,shoe,1.18,t);b.cyl(0,-.121,0,.132,.107,0x70442d,1,t);
 eh(0,-.61,.058,.125,.111,.208,shoe);eh(0,-.671,.068,.126,.041,.208,0x2c2720);
 b.add(knee,hi);b=new Batch();
 if(!onHorse){
 leg.rotation.z=s*.089;leg.rotation.x=s*.057;knee.rotation.x=s>0?.09:.042;knee.rotation.y=s*.163
 }
 if(onHorse){leg.rotation.x=-1.08;leg.rotation.z=s*.59;knee.rotation.x=.99}
 let arm=obj(body,s*.402*heavy,shoulder,0);arms.push(arm);
 let sleeve=name==='selma'?0xd0ab76:wear;
 fabric([[-.457,.099,.105,.027],[-.394,.129,.134,.012],[-.354,.123,.127],[-.298,.142,.137],[-.188,.13,.135],[-.073,.149,.144],[.038,.119,.124],[.082,.071,.092]],sleeve,25,.025);
 eh(0,-.04,0,.139,.143,.133,sleeve);
 eh(0,-.39,.028,.115,.131,.137,sleeve);
 
 b.cyl(0,-.355,0,.136,.046,trim,1,t);
 const joint=V(0,-.419,.011),wrist=V(-.044*s,-.627,.303);
 b.rod(joint,wrist,.109,tool==='hammer'?skin:sleeve,t,.783);
 b.rod(V(-.033*s,-.572,.228),wrist,.092,tool==='hammer'?0x5b3825:trim,t,.96);
 eh(-.048*s,-.65,.346,.093,.113,.097,skin);
 if(hi)eh(-.081*s,-.592,.376,.054,.049,.059,skin);
 b.add(arm,hi);b=new Batch();
 if(female||tool==='ledger')arm.rotation.z=-s*.247;
 if(hi){
 arm.rotation.x=tool==='hammer'&&s===1?-.077:(s===1?-.025:.023);
 arm.rotation.z+=s*.028;
 body.rotation.y=.017;head.rotation.y=-.091;
 }
 }
 if(tool==='guard'){
 const sx=-.498,sy=1.58,sz=.433;
 for(let i=0;i<4;i++)b.cyl(sx,sy,sz+.042*i,[.466,.432,.369,.166][i],.086,[0x574b3b,trim,wear,0x6b7471][i],1,hi?26:11,'plain',[pi/2,0,0]);
 eh(sx,sy,sz+.16,.117,.121,.065,trim);
 b.rod(V(.364,.24,.347),V(.364,3.38,.347),.038,beam);b.cyl(.364,3.51,.347,.088,.386,metal,.04,7)
 }else if(tool==='hammer'){
 let v=V(.379,1.41,.34),e=V(.491,1.956,.476);
 b.rod(v.clone().lerp(e,-.42),e,.049,0x86613f);
 b.block(e.x,e.y,e.z,.52,.196,.196,0x48494a,'plain',[0,.25,-.21]);
 b.block(e.x+.228,e.y-.052,e.z-.061,.078,.221,.231,metal,'plain',[0,.25,-.21])
 }else if(tool==='stick'){
 b.rod(V(.4,.013,.32),V(.337,2.57,.349),.044,0x72421f);
 eh(.337,2.56,.349,.083,.092,.078,trim);
 b.block(-.25,1.66,-.214,.41,.76,.314,0x885a34,'wood')
 }else if(tool==='bow'){
 let a=V(-.517,.59,.312);const w=a;
 for(let i=1;i<=9;i++){
 let t=i/9,x=-.52+.16*Math.sin(t*pi);let q=V(x,.59+t*1.73,.312+.09*Math.sin(t*pi));
 b.rod(a,q,.025,0xc48d53,5);a=q
 }
 b.rod(a,w,.009,0xe3d5b2,4);
 b.rod(V(.19,1.61,-.189),V(.364,2.21,-.276),.124,0x9a5629,8);
 for(let i=0;i<4;i++)b.rod(V(.315+i*.03,2.13,-.272),V(.318+i*.077,2.526-.026*i,-.369),.019,0xe2cba2,5)
 }else if(tool==='ledger'){
 b.block(0,1.462,.359,.482,.61,.098,0x6a3b27,'plain',[-.43,0,0]);
 b.block(0,1.462,.374,.466,.543,.103,cream,'plain',[-.43,0,0]);
 b.block(0,1.465,.427,.493,.596,.031,0x874f27,'plain',[-.43,0,0]);
 b.block(.006,1.46,.452,.146,.147,.018,amber,'plain',[-.43,0,.78]);
 for(let s of [-1,1]){eh(.203*s,1.469,.438,.068,.103,.071,skin);
 if(hi)for(let j=0;j<4;j++)eh(.178*s,1.412+.028*j,.486-.011*j,.056,.015,.022,skin,null,7)}
 
 }else if(tool==='wheat'){
 for(let j=0;j<14;j++){
 let x=.18*Math.cos(j*1.31);
 const a=V(x-.035,1.18,.353),end=V(x*1.58,1.91+Math.sin(j)*.082,.421);
 b.rod(a,end,.013,0xc18f3b,4);eh(end.x,end.y,end.z,.035,.109,.042,0xe1ab46,[0,0,-x],6)
 }
 }else if(tool==='scroll'){
 b.cyl(.371,1.458,.353,.09,.695,0xe5c894,1,9,'plain',[.16,0,-.19]);
 b.cyl(.366,1.483,.362,.107,.094,red,1,9,'plain',[.16,0,-.19])
 }
 b.add(body,hi);
 return {root,head,body,legs,knees,arms}
}
const rideBrown=[0x7a4125,0x5b3324,0x713e27,0xa6673d];
function horseMesh(id){
 const r=makeGroup(),b=new Batch(),hide=rideBrown[id%4],pale=0xbda587;
 // Forward direction in the model is positive z.
 b.egg(0,1.26,-.08,.521,.575,1.18,hide);b.egg(0,1.25,-.76,.546,.549,.567,hide);
 b.egg(0,1.38,.741,.474,.64,.497,hide);
 b.rod(V(0,1.51,.611),V(0,2.28,1.112),.486,hide,9,.54);
 b.rod(V(0,1.73,.29),V(0,2.381,1.046),.2,0x30211c,8,.61);
 b.egg(0,2.214,1.34,.263,.308,.51,hide,[.52,0,0]);
 b.egg(0,1.994,1.743,.21,.192,.22,0x644130);
 b.rod(V(0,1.49,-1.13),V(-.08,.543,-1.49),.183,0x331f15,7,.63);
 for(let t of [-1,1]){
 b.cyl(.146*t,2.533,1.147,.103,.349,hide,.08,7,'plain',[-.324,0,-.2*t]);
 b.egg(.218*t,2.301,1.448,.038,.045,.057,0x21180e,null,7);
 b.rod(V(.179*t,2.037,1.568),V(.294*t,1.889,.511),.021,0x38251a,5);
 b.block(t*.473,1.455,-.3,.119,.675,.92,0xffebc6,'kilim',0,.16,.8,.6);
 b.block(t*.539,1.189,-.3,.041,.069,.959,amber)
 }
 b.block(0,1.763,-.13,1.14,.163,1.17,0x4d3220);
 b.add(r,false);
 const legs=[];
 for(let s of [-1,1])for(let t of [-1,1]){
 let leg=makeGroup(r,s*.287,1.164,t*.774);
 b.rod(V(),V(0,-.54,-t*.106),.151,hide,7,.63);
 b.rod(V(0,-.54,-t*.106),V(0,-1.068,.06),.087,0x432518,6,.94);
 b.egg(0,-1.086,.098,.13,.108,.161,0x291e17,null,7);b.cyl(0,-.932,.025,.091,.14,pale,1.01,7);
 b.add(leg,false);legs.push(leg)
 }
 return {root:r,legs}
}
