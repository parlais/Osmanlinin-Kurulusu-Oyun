// Supply horse based on the harness in the campaign sheet.
// The croup, chest, withers, hocks and hooves are distinct volumes.
function draughtHorse(){
 const r=makeGroup(),b=new Batch(),hide=0x664331,legs=[];
 const leather=0x50301e,bright=0xaf8354,brass=0xd3a259,hair=0x312622;
 const ell=(x,y,z,w,h,d,c,angle=null,n=17)=>b.egg(x,y,z,w,h,d,c,angle,n,.27);
 function cord(points,rad,c,n=7,segments=12){
  let v=new T.CatmullRomCurve3(points.map(p=>V(...p)));
  const pipe=new T.TubeGeometry(v,segments,rad,n,false);
  b.put(pipe,0,0,0,1,1,1,c,'plain',null,.033);pipe.dispose()
 }
 const rows=[[-1.35,.026,1.33,.044],[-1.28,.252,1.354,.328],[-1.125,.397,1.357,.434],[-.864,.485,1.334,.518],[-.564,.438,1.31,.513],[-.383,.451,1.257,.498],[-.164,.483,1.251,.494],[.178,.466,1.287,.537],[.463,.457,1.347,.581],[.698,.437,1.334,.637],[.937,.395,1.343,.516],[1.114,.296,1.389,.382],[1.211,.185,1.457,.228],[1.265,.072,1.52,.068]];
 const ay=i=>{const [z,w,h,d]=rows[i];return a=>V(w*Math.sin(a),h+d*Math.cos(a),z)};
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<24;i++){
  const a=i*tau/24,k=a+tau/24,sh=.83+.24*Math.cos(a);
  b.face(ay(j)(a),ay(j+1)(a),ay(j+1)(k),ay(j)(k),col(hide,sh),'both',1,1,.04)
 }
 // Slope of the neck and head; contrasting muzzle, blaze and halter.
 ell(0,1.891,.872,.316,.686,.412,hide,[.529,0,0],22);
 ell(0,2.16,1.127,.223,.474,.327,hide,[.27,0,0],20);
 ell(0,2.276,1.307,.234,.316,.326,hide,[.51,0,0],18);
 ell(0,2.098,1.512,.181,.23,.416,hide,[.698,0,0],18);
 ell(0,1.863,1.792,.179,.137,.215,0x563f33,[.49,0,0],17);
 ell(0,1.807,1.792,.156,.08,.18,0x392e26,[.45,0,0],13);
 for(let s of [-1,1]){
  ell(.221*s,2.291,1.435,.032,.042,.053,0x271c16,null,11);
  ell(.246*s,2.299,1.454,.008,.012,.011,0xe7cb94,null,7);
  ell(.129*s,1.877,1.881,.034,.028,.06,0x211b17,[.51,s*.31,.28],10);
  ell(.124*s,2.542,1.197,.061,.179,.071,hide,[-.36,0,-.22*s],13);
  ell(.137*s,2.57,1.244,.043,.099,.022,leather,[-.36,0,-.22*s],11);
  cord([[.145*s,2.488,1.132],[.249*s,2.323,1.307],[.231*s,2.14,1.476],[.172*s,1.942,1.688]],.019,0xb18a5d);
  cord([[.169*s,1.892,1.689],[.204*s,1.994,1.752],[.136*s,2.059,1.79],[0,2.089,1.793]],.021,0x734528);
  b.ring(.188*s,1.927,1.702,.057,.009,brass,[0,pi/2,0],14);
  cord([[.185*s,1.947,1.689],[.38*s,1.636,1.42],[.438*s,1.685,.891],[.456*s,1.562,.131],[.616*s,1.475,-1.671]],.014,leather);
  ell(.256*s,2.302,1.32,.016,.033,.033,brass,null,9);
  // Leather breast collar and trace chains.
  const strap=[[0,2.046,.548],[.29*s,1.933,.567],[.435*s,1.712,.718],[.451*s,1.402,1.001],[.293*s,1.301,1.164],[0,1.286,1.183]];
  cord(strap,.085,0x53331f,10,19);
  cord(strap.map(([x,y,z])=>[x*1.153,y+.043,z+.049]),.021,bright,7,19);
  cord(strap.map(([x,y,z])=>[x*1.101,y-.04,z+.064]),.018,0x916643);
  ell(.52*s,1.497,.987,.022,.058,.057,brass,null,12);
  const girth=[[0,1.857,.284],[.341*s,1.694,.286],[.477*s,1.4,.27],[.434*s,1.016,.242],[.298*s,.856,.158],[0,.745,.132]];
  cord(girth,.034,leather,7,18);cord(girth.map(([x,y,z])=>[x*1.022,y,z-.029]),.0092,bright,6,18);
  b.rod(V(.436*s,1.31,.23),V(.716*s,1.21,.367),.044,0x53321c,7);
  // Shoulder and hindquarter muscles.
  ell(.231*s,1.159,.776,.206,.433,.337,hide,[.131,.054*s,.033*s]);
  ell(.238*s,1.193,-.829,.214,.486,.359,hide,[-.26,0,-.033*s]);
 }
 // A comb of shorter, overlapping locks follows the horse's neck.
 for(let i=0;i<14;i++){
  const p=i/13,delta=.02*Math.sin(i*4.36),v=i%3*.012,side=.20+v;
  cord([[.018,2.51-p*.526,1.112-.607*p],[side*.74,2.45-.54*p,.985-.55*p],[side,2.29-.478*p+delta,1.007-.574*p],[side+.006,2.168-.46*p,.928-.637*p]],.034,col(hair,.845+.19*p),5,10);
 }
 for(let i=-2;i<=2;i++){
  cord([[i*.019,2.54,1.192],[i*.023,2.58,1.376],[i*.031,2.453,1.563],[i*.034-.04,2.313+.032*Math.abs(i),1.657]],.025,0x39241b,5,11);
 }
 for(let i=0;i<11;i++){
  let t=i/10;
  cord([[.046*Math.cos(i),2.422,1.204],[.088*Math.sin(i),2.453,.988],[.128*Math.sin(i),2.219,.734],[.104*Math.cos(i),1.903,.401+t*.178]],.051,col(hair,.79+.41*t),6,9);
  cord([[.041*Math.cos(i),1.56,-1.19],[.089*Math.sin(i),1.339,-1.404],[.066*Math.cos(i),.804,-1.541],[.053*Math.sin(i),.333+t*.177,-1.642]],.042,col(hair,.66+t*.42),6,10)
 }
 b.add(r,false);
 for(let s of [-1,1])for(let end of [-1,1]){
  const near=end===1,z0=near?.811:-.882;
  let leg=makeGroup(r,s*.274,1.067,z0);
  const joint=near?V(0,-.444,-.034):V(0,-.481,-.153);
  const pastern=V(0,-.856,near?.028:-.091),hoof=V(0,-.968,near?.071:-.013);
  const top=near?V(0,.107,-.029):V(0,.122,.073);
  b.rod(top,joint,.138,hide,12,.603);ell(joint.x,joint.y,joint.z,.082,.124,.108,hide,null,10);
  b.rod(joint,pastern,.078,0x40271b,11,.793);
  ell(0,pastern.y,pastern.z,.084,.092,.081,0x473025,null,10);
  b.rod(pastern,hoof,.072,s<0?0xcbb58e:0x4e3528,10,1.04);
  b.cyl(0,-1.003,hoof.z,.103,.127,0x302a26,.86,11,'plain',[-.142,0,0]);
  ell(0,-1.03,hoof.z+.046,.097,.041,.118,0x302b25,null,10);
  b.add(leg,false);legs.push(leg);
 }
 return {root:r,legs}
}
