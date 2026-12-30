function archery(b,x,z,s=1){
 for(let f of [-1,1])b.rod(V(x+f*.85*s,.04,z-.41),V(x,2.65*s,z),.102,beam);
 b.rod(V(x,1.95*s,z),V(x,.03,z-1.22*s),.086,beam);
 for(let i=0;i<6;i++)b.cyl(x,1.9*s,z+i*.052,(1.19-i*.199)*s,.108,[0x86522d,0xe6c981,red,cream,red,0xd7ab44][i],1,22,'plain',[pi/2,0,0]);
 b.rod(V(x,1.9*s,z+.3),V(x+.15*s,2.24*s,z+1.41*s),.023,beam,5)
}
function fire(b,x,z,h){
 b.block(x,.73,z,2.44,1.72,2.03,0x989186,'stone');
 b.block(x,1.6,z,1.91,.14,1.72,0x201f1f);
 for(let j=0;j<22;j++){
 let xx=x+rndf(-.83,.83),zz=z+rndf(-.61,.66);b.rock(xx,1.71,zz,.22,.21,.24,choose([0x311a0b,0xff681c,0xf9a821,0xf24507]));
 b.cyl(xx,1.83+rnd()*.49,zz,.181,rndf(.27,h),0xfe8022,.02,6,'glass',[0,.15,rndf(-.34,.34)])
 }
}
function forge(b,lv){
 b.block(-1.64,1.75,-1.23,6.12,3.6,4.61,0xd4c8b2,'stone');door(b,-2.18,.02,1.15,1.65,2.48);
 win(b,-.18,1.75,1.12,1.12);gable(b,-1.64,3.65,-1.23,7.52,5.89,2.03);
 b.block(1.21,3.77,-.86,1.69,7.52+lv*.37,1.75,0x9f9785,'stone');
 b.block(1.21,7.6+lv*.18,-.86,1.96,.28,1.98,0xac7153);b.block(1.21,7.78+lv*.18,-.86,1.16,.18,1.21,0x413629);
 b.block(2.44,1.01,.36,3.56,2.16,2.85,0xbbad99,'stone');
 fire(b,2.56,1.85,1.22);
 b.block(2.56,2.97,.99,2.93,2.71,.82,0xc09278,'stone');
 b.block(2.56,2.48,1.45,2.13,1.69,.24,0x421f0b);
 arch(b,2.56,1.57,1.89,2.11,.905,.68,0x995836);
 for(let j=0;j<3;j++){
 let xx=-.888-.46*j;
 b.rod(V(xx,2.59,1.46),V(xx-.045,1.803,1.46),.056,0x373737,5);
 b.ring(xx-.044,1.71,1.46,.118,.023,0x55504a,[0,0,0],11)}
 b.block(-1.39,2.62,1.48,2.41,.093,.1,0x473d36);
 barrel(b,-4.26,2.65,1.27);
 b.cyl(-1.78,.41,3.41,.73,.91,oak,1,9,'wood');b.block(-1.78,1.08,3.41,1.02,.39,.77,0x424347);b.block(-1.78,1.42,3.41,1.48,.35,.76,0x454949);b.cyl(-.86,1.37,3.41,.25,.76,0x414142,.12,8,'plain',[0,0,-pi/2]);
 for(let t of [-1,1])b.rod(V(-1.91+t*.32,1.57,3.29),V(-1.44+t*.3,1.64,3.61),.066,0x744125);
 if(lv>1){for(let x of [-4.45,.28])b.cyl(x,1.73,4.4,.147,3.47,beam);
 b.block(-1.98,3.79,2.91,5.76,.16,3.94,0xfff1dc,'roof',[.266,0,0],.06,.88,.726);
 barrel(b,4,3.3,.88)}
 if(lv>2){pennant(b,-3.71,4.7,-1.31,3.84,.98);arch(b,2.74,.2,1.63,2.8,2.5,.43,0xc1aa85)}
}
function lot(g,k,lv=0){
 let b=new Batch();
 if(!k){
 const w=5.83,d=4.43;
 b.block(0,.03,0,11.8,.225,8.88,0xbf9c6b,'plaster');
 b.block(0,.162,0,11.5,.08,8.62,0xdfbc83,'plaster');
 for(let i of [-1,1])for(let j of [-1,1]){
 b.cyl(w*i,.44,d*j,.143,.97,0x6e4425,.84,7);
 b.rod(V(w*i,.34,d*j),V(w*i,.34,d*j-j*2.52),.053,0xf8dab0);
 b.rod(V(w*i,.34,d*j),V(w*i-i*3.47,.34,d*j),.053,0xf8dab0)
 }
 for(let j=0;j<4;j++)b.cyl(-4.46,.41+(j%2)*.28,(j-2)*.3,.17,2.49,0x926640,.96,7,'wood',[pi/2,0,.13]);
 b.add(g);return
 }
 shade(g,0,0,18,15);
 b.block(0,.031,0,12.15,.19,9.26,0xe3c698,'stone',0,.24,1.69,1.48);
 for(let t=0;t<47;t++){let a=t*.162;
 b.rock(6.17*Math.max(-1,Math.min(1,Math.cos(a)*1.19)),.054,4.8*Math.max(-1,Math.min(1,Math.sin(a)*1.26)),.31,rndf(.058,.179),.28,choose([0xaa854b,0xae9764,0x91804a,0xc0a76d]),0)
 }
 // Galeri ile oynanabilir şehir aynı üç aşamalı yapıları kullanır.
 // Yeni doku çözülemezse önceki gömülü yapı kullanılabilir.
 if(textures.building&&Object.hasOwn(buildingSizes,k)){
  b.add(g);
  const site=createBuilding(T,k,lv),[w,d]=buildingSizes[k];
  site.scale.setScalar(Math.min(11.91/w,8.97/d));
  site.position.y=.131;
  site.traverse(m=>{if(m.isMesh)m.material.userData.parsel=true});
  if(parcels.includes(g))populateFront(site,k);
  g.add(site);return
 }
 if(k==='market'){
 if(lv===3)house(b,-.58,-2.31,6.63,3.73,2,0xf7d9af,0,true);
 marketStall(b,-2.15,lv===3?2:0,6.28,red);
 if(lv>1)marketStall(b,3.75,-.9,3.77,0x17605b);
 else marketStall(b,2.94,-2.22,3.8,0xb97126);
 sacks(b,1.84,2.53,4);barrel(b,-4.43,2.61,1.48);
 rug(b,-1.39,.193,3.12,3.14,2.31);basket(b,1.16,.22,3.53,1.31,0x61303a);
 for(let s of [-1,1])b.block(-1.39,.226,3.12+s*.81,2.96,.036,.123,amber);
 for(let j=0;j<3;j++)b.cyl(4.7,.4+j*.39,2.6,.218,1.79,[0x298684,0xa9392b,0xdaa146][j],1,8,'plain',[pi/2,0,0]);
 if(lv>1)pennant(b,4.93,0,-3.38,5.93,1)
 }else if(k==='barn'){
 b.block(-1.05,.45,-.62,7.75,.93,5.91,stone,'stone');
 b.block(-1.05,2.64,-.62,7.59,3.7,5.82,0xba8052,'wood');
 for(let x of [-4.75,-2.95,.78,2.59])b.block(x,2.59,2.36,.24,3.94,.31,0x6f4321);
 b.block(-1.07,4.27,-.65,7.86,.27,6.04,0x694529);door(b,-.91,.37,2.44,2.45,3.21);
 for(let j=0;j<2;j++)b.block(-.88,.113+j*.19,3.17-j*.4,3,.28,1.11,0x957657,'wood');
 gable(b,-1.07,4.35,-.62,8.95,6.95,2.11,0xd8b28d);
 hay(b,-5.09,2.83,1.35);hay(b,-4.62,3.86,1.33);sacks(b,-4.07,3.38,3);sacks(b,1.73,3.81,3);
 for(let j=0;j<3;j++)b.cyl(4.1,.56+j*.84,1.95,1.04,.92,0xc3993e,1,13,'wood');
 if(lv>1){b.cyl(4.24,2.2,-1.63,1.71,4.35,0xe6bf85,1,12,'wood');b.cyl(4.24,5.29,-1.63,2.025,1.98,0xc88932,.06,12);
 for(let y of [.83,2.4,3.91])b.ring(4.24,y,-1.63,1.706,.096,0x856139);
 for(let j=0;j<22;j++)b.rod(V(4.24+2.015*Math.sin(j*tau/22),4.285,-1.63+2.015*Math.cos(j*tau/22)),V(4.24,6.32,-1.63),.038,0xd7a744,4)
 }
 if(lv>2){pennant(b,-3.29,5,-.85,4.01,1.06);for(let a of [-1,1])b.block(-1.05,3.42,0,8.62,.19,1.89,beam,'plain',[0,.54*a,0])}
 }else if(k==='drill'){
 fence(b,-5.82,-4.4,5.82,-4.4,9,1.42);fence(b,-5.82,-4.4,-5.82,3.95,6,1.46);fence(b,5.82,-4.4,5.82,3.95,6);
 for(let i=-1;i<=1;i++)archery(b,3.15*i,-1.58,1.13);
 pennant(b,-5.63,0,-2.96,5.94,1.13);pennant(b,5.64,0,-2.81,5.86,1.05);
 for(let j=0;j<6;j++){
 let x=2.49+j*.45;b.cyl(x,1.54,2.5,.053,3.33,0x5b3b21);b.cyl(x,3.26,2.5,.129,.52,0x9c9c90,0,6)
 }
 b.block(3.64,1.1,2.49,3.36,.31,.65,beam);
 if(lv>1){b.cyl(-3.63,1.32,2.77,.147,2.69,beam);b.cyl(-3.63,1.74,2.77,.64,1.33,0xb07939,1.19,10,'linen');b.egg(-3.63,2.69,2.77,.39,.49,.41,0xdaa769);b.rod(V(-4.92,2.13,2.75),V(-2.42,2.13,2.75),.18,0x874d27)}
 if(lv===3){for(let x of [-5.28,5.28])b.cyl(x,2.01,-2.09,.151,4.03,umber);gable(b,0,4.12,-2.1,11.84,4.71,1.44)}
 }else if(k==='forge')forge(b,lv);
 else if(k==='inn')guesthouse(b,lv);
 b.add(g)
}
const parcels=plots.map(([x,y],i)=>point(x,y,[-.53,.49,.58,-.48,.57][i],1));
const tiny=makeGroup(world);function setPlots(st){
 let change=false;
 for(let i=0;i<5;i++){
 let item=st.plots[i],n=(item?.type||'bare')+(item?.lv||0),g=parcels[i];
 if(g.name===n)continue;g.name=n;clear(g);lot(g,item?.type,item?.lv);change=true
 }
 if(change)render.shadowMap.needsUpdate=true;
 return change
}
