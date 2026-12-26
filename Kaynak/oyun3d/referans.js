// Atlas was generated for this project. Use a quarter per material without changing the reference artwork.
const srcAtlas=document.getElementById('dokular');
function tileMaterials(){
 if(!srcAtlas?.naturalWidth)return;
 let w=srcAtlas.naturalWidth*.5,h=srcAtlas.naturalHeight*.5;
 for(let [key,u,v] of [['stone',0,0],['wood',1,0],['roof',0,1],['kilim',1,1]]){
 const texmap=tex('used_'+key,512,512,ctx=>{ctx.drawImage(srcAtlas,w*u+2,h*v+2,w-4,h-4,0,0,512,512)});
 if(mats[key]){mats[key].map=texmap;mats[key].needsUpdate=true}
 else mat('kilim',texmap,{side:T.DoubleSide});
 }
 mats.wood.color.setRGB(1.64,1.63,1.5);
}
mat('kilim',textures.linen,{side:T.DoubleSide});
tileMaterials();
function rug(b,x,y,z,w,d){
 b.face(V(x-w/2,y,z+d/2),V(x+w/2,y,z+d/2),V(x+w/2,y,z-d/2),V(x-w/2,y,z-d/2),0xffffff,'kilim',.56,.78,.025);
 for(let t of [-1,1]){
 b.block(x+t*w*.481,y+.013,z,.066,.011,d,0xd8b571);
 for(let j=0;j<14;j++)b.rod(V(x-w*.49+j*w/14,y,z+t*d/2),V(x-w*.48+j*w/14,y,z+t*(d/2+.14)),.018,cream,4)
 }}
function basket(b,x,y,z,s,c){
 b.cyl(x,y+.231*s,z,.349*s,.435*s,0xc69958,1.27,10,'wood');
 for(let i=0;i<3;i++)b.ring(x,y+(.15+i*.135)*s,z,(.38+i*.032)*s,.032*s,0xb37a30,null,14);
 for(let j=0;j<12;j++)b.rock(x+rndf(-.28,.32)*s,y+.48*s,z+rndf(-.29,.3)*s,.13*s,.122*s,.11*s,col(c,rndf(.7,1.2)),0,.16);
 let last=V(x-.41*s,y+.42*s,z);
 for(let j=1;j<=8;j++){
 const v=V(x-.421*s*Math.cos(j*pi/8),y+.47*s+.54*s*Math.sin(j*pi/8),z);
 b.rod(last,v,.034*s,0xb28444,5);last=v
 }}
function hay(b,x,z,s){
 for(let j=0;j<13;j++){
 let a=j*tau/13,rad=rndf(.11,.33)*s;
 let v=V(x+Math.cos(a)*rad,.045,z+Math.sin(a)*rad),top=V(x+Math.cos(a)*rad*.54,rndf(1.04,1.45)*s,z+Math.sin(a)*rad*.54);
 b.rod(v,top,.07*s,choose([0xd99933,0xf2c75e,0xbb812e,0xe5ae48]),5,1.23)
 }
 b.ring(x,s*.67,z,.289*s,.047*s,0x8c652b,null,11)
}
function guesthouse(b,lv){
 // U-shaped courtyard around a sunken service area, cut-stone entrance and timber rooms.
 const floor=lv===1?2.24:3.26;
 b.block(0,.11,0,11.41,.326,8.94,0xe5d6bb,'stone');
 b.block(0,floor*.5,-2.96,11.05,floor,3.26,0xece0c8,'stone');
 for(let q of [-1,1]){
  b.block(q*4.57,floor*.5,.47,2.14,floor,6.18,0xe2d6bb,'stone');
  b.block(q*3.58,1.88,4.1,4.2,3.81,1.18,0xf8eddb,'stone');
  b.block(q*2.16,2.25,4.51,1.32,4.51,1.22,0xf3e3c6,'stone');
  b.block(q*3.57,3.71,4.11,4.39,.19,1.35,0xb28359,'wood');
  b.block(q*1.42,1.37,4.49,.116,2.87,.95,0x8e5732,'wood');
  for(let x of [-.92,.91])win(b,q*4.59,floor*.52,.68+x*1.78,.71,pi/2);
 }
 b.block(0,4.22,4.32,3.82,1.24,1.38,0xefe2cd,'stone');
 arch(b,0,.16,5.01,2.93,2.24,.41,0xdfc198);
 hipRoof(b,0,4.81,4.16,5.39,2.28,.72,.32);
 for(let i of [-1,0,1]){door(b,i*3.28,.194,-1.25,1.36,1.97);if(lv>1)arch(b,i*3.31,.16,-.76,2.25,1.36,.32,0xd2b28b)}
 let h=floor;
 if(lv>1){
 b.block(0,h+1.27,-2.85,11.71,2.57,3.6,0xf7e1b9,'plaster');
 b.block(0,h,-2.85,11.77,.32,3.76,0xac6639,'wood');
 for(let t of [-1,1]){
 b.block(t*4.62,h+1.24,.27,2.33,2.61,5.38,0xf2dbaf,'plaster');b.block(t*4.58,h,.28,2.61,.27,5.77,0x974a29,'wood');
 win(b,t*4.65,h+1.41,2.95,1.23,0,true);
 for(let x of [-1,1])win(b,t*5.79,h+1.4,.22+x*1.34,.91,pi/2);
 if(lv===3)for(let z of [-1.69,1.1,2.91])b.block(t*5.73,h+1.29,z,.17,2.53,.22,0x85532c,'wood')
 }
 for(let j=-1;j<=1;j++)win(b,j*2.13,h+1.32,-1,1.08,0,true);
 h+=2.57
 }
 hipRoof(b,0,h+.1,-2.71,12.77,4.93,1.63,.345);
 for(let t of [-1,1]){
 let group=new Batch();
 let x=t*4.57,a=V(x-1.66,h+.09,3.73),d=V(x+1.66,h+.09,3.73),
 u=V(x-1.66,h+.09,-2.61),v=V(x+1.66,h+.09,-2.61),roof0=V(x,h+1.38,2.71),roof1=V(x,h+1.38,-2.63);
 b.face(d,v,roof1,roof0,0xffffff,'roof',1.35,.38);
 b.face(u,a,roof0,roof1,0xffffff,'roof',1.35,.38);
 b.face(a,d,roof0,null,0xffefe1,'roof',.69,.34);
 b.rod(a,roof0,.086,0xb65b38);b.rod(d,roof0,.086,0xb65b38);b.rod(roof0,roof1,.11,0xae5427)
 }
 if(lv===3){
  b.block(3.98,2.64,4.77,.94,2.06,.09,0x256966);b.block(3.98,1.69,4.83,.93,.11,.07,amber);
  b.block(-.6,5.71,-.863,1.27,1.34,.1,0xffffff,'kilim');
  sacks(b,-4.76,5,3);barrel(b,-2.74,5.04,1.41)
 }
 rug(b,0,.323,1.02,2.5,3.04)
}
function referenceWagon(){
 let g=makeGroup(),b=new Batch();
 b.block(0,.972,0,2.28,.21,3.26,0xcc9265,'wood');
 for(let x of [-1.15,1.15]){
 for(let i=0;i<3;i++)b.block(x,1.166+i*.186,0,.13,.148,3.41,0xd3a878,'wood');
 for(let z of [-1.62,1.62])b.block(x,1.33,z,.19,1.04,.192,0xac804b,'wood');
 b.rod(V(.63*x,.882,1.42),V(.63*x,1.26,4.03),.082,0x834c21)
 }
 for(let z of [-1.61,1.61])b.block(0,1.33,z,2.22,.46,.138,0xe3ab71,'wood');
 for(let t of [-.76,0,.76]){
  barrel(b,t,-.85,.9,1.12);
  b.ring(t,1.57,-.85,.389,.021,0x514338,[pi/2,0,0],16);
 }
 for(let i of [-1,0,1]){
  let y=1.54+(i===0?.61:0),z=.55+i*.367;
  b.cyl(0,y,z,.339,1.89,0xfff4ce,.98,16,i===1?'linen':'kilim',[0,0,pi/2]);
  for(let x of [-.61,.61])b.ring(x,y,z,.34,.023,0xc39862,[0,pi/2,0],18);
 }
 for(let s of [-.61,.61])b.rod(V(s,1.91,-.29),V(s,2.47,.41),.032,0xc6914b,5);
 b.add(g,false);let wheels=[];
 for(let x of [-1.27,1.27]){
 let wheel=makeGroup(g,x,.872,0,pi/2);b.ring(0,0,0,.826,.09,0x694427,[0,0,0],23);
 b.ring(0,0,0,.898,.035,0x353332,[0,0,0],23);b.cyl(0,0,0,.163,.347,0x755036,1,11,'plain',[pi/2,0,0]);
 b.cyl(0,0,0,.12,.41,0x544635,1,13,'plain',[pi/2,0,0]);
 b.cyl(0,0,0,.067,.463,0x8d7752,1,9,'plain',[pi/2,0,0]);
 for(let i=0;i<12;i++)b.rod(V(),V(.801*Math.cos(i*tau/12),.801*Math.sin(i*tau/12),0),.047,0x916138,5);
 b.add(wheel,false);wheels.push(wheel)
 }
 const horse=draughtHorse();horse.root.position.z=3.37;g.add(horse.root);shade(g,0,0,3.83,5.27);return {root:g,wheels,horse}
}
