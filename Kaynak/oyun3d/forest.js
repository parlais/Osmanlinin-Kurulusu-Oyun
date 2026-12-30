function conifer(b,x,y,z,s){
 const r=rndf(.85,1.15)*s;
 b.cyl(x,y+2.6*s,z,.23*r,5.7*s,0x654b34,.46,7);
 const shade=choose([0x91be9f,0x99bda6,0xbad2ad,0xcad9a8,0x86afa5,0xb5d4c2,0xb5d9b4]);
 let go=rndf(0,pi);
 b.cyl(x,y+5.18*s,z,1.926*s,7.52*s,shade,.011,11,'pine');
 coneBranches(b,x,y,z,s,r,go,shade);
}
function oakTree(b,x,y,z,s,shape=1){
 const w=.27*s;b.rod(V(x,y-.22,z),V(x-.25*s,y+3.9*s,z-.35*s),w,0x564127,7,.61);
 let c=choose([0xb3d89c,0xd1e9aa,0xedf8bd,0xffcf6d,0xf7e586,0x96ce9d,0xa4cb8e,0xf8ecac]);
 const cypress=shape===2;
 for(let i=0;i<(cypress?5:8);i++){
 let a=i*2.395,rad=cypress?.12*s:(i===7?.04:rndf(.64,2.2))*s,r=s*(cypress?.92-i*.112:rndf(1.32,2.18));
 let px=x+Math.cos(a)*rad,py=y+s*(cypress?2.25+i*1.24:(i===7?6.22:rndf(3.1,5.54))),pz=z+Math.sin(a)*rad;
 if(i<4&&!cypress)b.rod(V(x-.12*s,y+1.92*s,z),V(px,py,pz),.142*s,0x5b462b,5,.5);
 b.put(leafCloud(cypress?1:2),px,py,pz,r,r*(cypress?2.5:1),r*(cypress?1:.94),col(c,(py-y)/s*.119+.48),'leaf',[.1,a,.05],.46,1.15,.87);
 if(!cypress)for(let j=0;j<4;j++){let a1=j*1.593+.45;
 b.put(leafCloud(0),px+Math.cos(a1)*r*.72,py+.33*r+Math.sin(j*7.1)*r*.33,pz+Math.sin(a1)*r*.74,.548*r,.533*r,.552*r,col(c,rndf(.76,1.34)),'leaf',[rnd(),rnd()*pi,rnd()*.62],.29,.61,.46)}
 if(!cypress)b.put(leafCloud(0),px+.85*s,py+.55*s,pz+.46*s,.94*s,1.02*s,.95*s,col(c,1.12),'leaf',[rnd(),rnd()*pi,rnd()*.62],.33,.58,.51);
 }
}
function vegetation(){
 let b=new Batch(),trees=[],count=0;
 const plants=(x,y,s,kind)=>{
 if(Math.abs(y-river(x))<riverW(x)+10)return;
 const p=position(x,y,-.18);if(kind==='pine')conifer(b,p.x,p.y,p.z,s);
 else oakTree(b,p.x,p.y,p.z,s,kind==='pop'?2:1);
 trees.push([x,y,s]);if(++count%38===0)b.add(world);
 };
 for(let i=0;i<65;i++){
 let x=rndf(-140,1050),y=rndf(-109,20),s=rndf(.53,1.56),p=position(x,y);
 let c=choose([0x7b786a,0x7f796a,0x898576,0x60665a,0x787966,0x958774]);
 b.rock(p.x,p.y-1.32,p.z,4.16*s,rndf(4.37,8.1)*s,4.16*s,c,1)
 }
 for(let [x,y,w,h,n] of [[480,89,590,47,134],[458,46,600,62,85],[14,111,73,76,23],[848,228,84,65,19],[715,126,167,23,16],[72,331,76,38,12],[870,371,110,56,18],[303,298,72,66,10],[-11,548,71,211,41],[309,751,193,30,19],[851,660,96,98,31],[727,746,175,22,13],[85,744,81,38,9],[1016,304,103,430,26]]){
 for(let i=0;i<n;i++){
 let xx=x+rndf(-w,w),yy=y+rndf(-h,h),ss=rndf(.51,1.27);
 if([...plots,home,pass,siege,fort].some(([a,b])=>((a-xx)/(a===fort[0]?135:96))**2+((b-yy)/64)**2<1))continue;
 if(yy<135&&Math.abs(xx-189)<95&&yy>51)continue;
 if(yy>500&&xx<784&&xx>72)ss*=.69;
 if(yy>216&&yy<281&&xx>613&&xx<814)continue;
 if(yy>305&&yy<453&&xx>382&&xx<565)continue;
 plants(xx,yy,ss,rnd()<.72?'pine':'oak')
 }}
 for(let [x,y,s,k] of [[281,496,.54],[97,408,.94],[249,476,.54],[546,463,.8],[515,451,.43],[226,360,.6],[132,404,.74],[730,476,.54],[588,474,.78],[702,629,.96],[608,559,.62],[275,649,.73],[281,673,.47],[53,643,1.1],[384,189,.73],[447,217,.94],[545,111,.73],[486,292,.8],[778,252,.55],[831,152,.89],[328,199,.61],[808,445,.78],[804,468,.53],[474,701,.74],[67,492,.83],[247,530,.66],[562,617,.96],[304,604,.59]]){
 plants(x,y,s,'oak');
 if(s>.8)plants(x-21,y-6,s*.97,'pop')
 }
 for(let [x,y] of [[211,569],[218,575],[230,581],[93,575],[638,594],[554,193],[568,201],[414,176],[390,303],[620,432],[601,433],[100,115],[431,651],[443,659],[684,433]])plants(x,y,.68,'pop');
 b.add(world);
 let cx=fieldTex.image.getContext('2d');cx.save();cx.scale(2048/1500,2048/1200);cx.translate(302,222);
 let dot=(x,y,r,alpha)=>{let gr=cx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(45,35,12,'+alpha+')');gr.addColorStop(.6,'rgba(47,56,13,'+alpha*.53+')');gr.addColorStop(1,'#32361100');cx.fillStyle=gr;cx.fillRect(x-r,y-r,r*2,r*2)};
 for(let [x,y,s] of trees){dot(x,y,s*32,.55);dot(x+9*s,y-7*s,24*s,.32)}
 cx.restore();fieldTex.needsUpdate=true;
 for(let j=0;j<295;j++){
 let x=rndf(-65,988),y=river(x)+choose([-1,1])*rndf(18,31),p=position(x,y,-.06),s=rndf(.14,1.16);
 if(Math.abs(x-497)<31)continue;
 b.rock(p.x,p.y,p.z,s,.79*s,.9*s,choose([0x938773,0x7f826a,0xaba491,0x766d5c]),0,.33);
 if(j%3===0)for(let t=0;t<6;t++){
 let a=rndf(-.57,.56),z=rndf(-.57,.57),h=rndf(.7,1.78);
 b.face(V(p.x+a,p.y-.13,p.z+z),V(p.x+a+.115,p.y-.1,p.z+z),V(p.x+a*1.5,p.y+h,p.z+z*1.2),null,choose([0xa6a54e,0x6d833c,0x73934a]))
 }
 }
 for(let j=0;j<2500;j++){
 const x=rndf(-5,942),y=rndf(30,792);
 if(Math.abs(x-cargoStop[0])<67&&Math.abs(y-cargoStop[1])<26)continue;
 if(Math.abs(y-river(x))<28||[...plots,home,muster].some(([a,b])=>((x-a)/62)**2+((y-b)/32)**2<1))continue;
 let p=position(x,y,-.04);
 if(j%14===0)b.rock(p.x,p.y,p.z,.42,.33,.42,choose([0x81953b,0x608236,0x92924d,0x566c31]),0);
 for(let i=0;i<6;i++){
 let x1=p.x+rndf(-.45,.45),z=p.z+rndf(-.27,.32),h=rndf(.2,.56);
 b.face(V(x1,p.y,z),V(x1+.098,p.y,z),V(x1+rndf(-.21,.21),p.y+h,z+rndf(-.29,.21)),null,choose([0xb5b354,0x9ab13e,0x6b8d34,0x91a34e,0xcbad5e]),'both',1,1,.44);
 if(j%19===0)b.rock(x1,p.y+h*.84,z,.115,.11,.114,choose([0xf9df7b,0xffebc3,0xffae42,0xc14f38]))
 }}
 b.add(world,false)
}
vegetation();
function fence(b,x,z,x1,z1,segments=5,h=1.12){
 for(let j=0;j<=segments;j++)b.cyl(x+(x1-x)*j/segments,h*.47,z+(z1-z)*j/segments,.097,h*1.17,0x80522e,.81,6);
 for(let yd of [.4,.83])b.rod(V(x,h*yd,z),V(x1,h*yd,z1),.07,0x87522d,6)
}
function crop(x,y,w,d,a){
 const root=point(x,y,a),b=new Batch();
 b.block(0,.04,0,w,.26,d,0x9a7342,'wood');
 for(let i=0;i<w-.1;i+=.66){
 let clr=choose([0xc7a143,0xb89936,0xd2aa49,0xdbb651,0xe5bb49,0xae912c]);
 b.block(i-w/2+.34,.299,0,.632,.354,d,0xe3be7e,'wheat',0,.46,.31,d*.241);
 for(let j=-d/2;j<d/2;j+=.31){
 let xx=i-w/2+rndf(.14,.52),h=rndf(.59,.98);
 let tin=col(0xe8cf95,rndf(.97,1.43));
 for(let it=0;it<3;it++){
  let a=j+it*1.95,xm=xx+.16*Math.cos(a),zm=j+.159*Math.sin(a),v=.127*Math.cos(a),t=.133*Math.sin(a),hi=h+.099*Math.sin(a*6.11);
  b.face(V(xm-v,.24,zm-t),V(xm+v,.24,zm+t),V(xm+v+.14,hi,zm+t),V(xm-v+.091,hi+.028,zm-t),tin,'wheat',.13,.46,.42);
  if(it===1)b.rod(V(xm+.06,hi,zm),V(xm+.09,hi+.155,zm+.034),.033,col(clr,1.22),4,.45);
 }
 }
 }
 fence(b,-w*.5,-d*.5,w*.5,-d*.5,5,.93);fence(b,-w*.5,-d*.5,-w*.5,d*.5,3,.88);b.add(root);
}
for(let [x,y,w,d,a] of [[266,374,9,5,-.47],[227,400,7,4,-.4],[302,338,6,3,-.47],[750,623,10,6,-.44],[775,585,7.5,4,-.47],[92,521,7,5,.63],[737,452,8,5,.67],[422,711,11,5,.56],[446,159,9,5,-.48],[474,197,8,5,-.49],[619,316,8,4,.7],[722,309,10,6,.65]])crop(x,y,w,d,a);
