function gable(b,x,y,z,w,d,h,clr=0xffffff){
 const a=x-w/2,f=x+w/2,l=z+d/2,k=z-d/2;
 b.face(V(a,y,l),V(f,y,l),V(f,y+h,z),V(a,y+h,z),clr,'roof',w/6.9,Math.hypot(d/2,h)/5.3,.08);
 b.face(V(f,y,k),V(a,y,k),V(a,y+h,z),V(f,y+h,z),clr,'roof',w/6.9,Math.hypot(d/2,h)/5.3,.08);
 for(let t of [-1,1]){
 b.block(x,y-.048,z+t*d/2,w+.03,.16,.14,umber);
 b.rod(V(a,y,z+t*d/2),V(a,y+h,z),.082,dark);
 b.rod(V(f,y,z+t*d/2),V(f,y+h,z),.082,dark);
 let xx=x+t*(w/2-.23);
 b.face(V(xx,y-.06,l),V(xx,y-.06,k),V(xx,y+h-.06,z),null,0xcfae79,'both');
 }
 for(let i=0;i<14;i++){let xx=a+.045+(f-a-.09)*i/13;
 for(let s of [-1,1])b.rod(V(xx,y+.045,z+s*d*.5),V(xx,y+h+.035,z),.068,0xb45d32,5)}
 b.rod(V(a-.13,y+h+.025,z),V(f+.13,y+h+.025,z),.117,0xbc653a);
}
function hipRoof(b,x,y,z,w,d,h,cap=.26,clr=0xffffff){
 const a=x-w/2,f=x+w/2,l=z+d/2,k=z-d/2,r=w*cap;
 let c=[V(a,y,l),V(f,y,l),V(f,y,k),V(a,y,k)];
 let u=V(x-r,y+h,z),v=V(x+r,y+h,z);
 b.face(c[0],c[1],v,u,clr,'roof',w/6.2,d/7);
 b.face(c[1],c[2],v,null,clr,'roof',d/6,d/7);b.face(c[2],c[3],u,v,clr,'roof',w/6.2,d/7);
 b.face(c[3],c[0],u,null,clr,'roof',d/6,d/7);
 for(let i=0;i<4;i++){b.rod(c[i],c[(i+1)%4],.105,0x583621);b.rod(c[i],i===0||i===3?u:v,.095,0xb35631)}
 if(cap)b.rod(u,v,.125,0xb95731)
}
function door(b,x,y,z,w,h,clr=0x824c28){
 b.block(x,y+h/2,z,w,h,.16,dark);
 b.block(x,y+h*.481,z+.087,w*.89,h*.96,.13,clr,'wood',0,.36);
 for(let a of [-.27,0,.27])b.block(x+w*a,y+h*.48,z+.16,.034,h*.952,.034,0x4b2d1d);
 for(let a of [.16,.8])b.block(x,y+h*a,z+.191,w*.92,.081,.071,0x473622);
 b.block(x,y+h+.081,z,w+.31,.18,.32,beam);
 if(w>2.2){for(let s of [-1,1]){
 b.rod(V(x+w*.047*s,y+.81*h,z+.227),V(x+w*.4*s,y+.187*h,z+.227),.055,0xa67442,5);
 b.ring(x+.14*w*s,y+h*.46,z+.263,.125,.026,0x45392c,[0,0,0],12);
 }}
 b.egg(x+w*.29,y+h*.46,z+.22,.057,.06,.044,amber,null,6)
}
function win(b,x,y,z,sz=1,side=0,on=false){
 let d=side?.1:0,h=1.02*sz;
 b.block(x,y,z,.83*sz,h,.105,0x4a3022,'plain',side);
 b.block(x+d,y,z+(side?0:.061),.65*sz,h*.82,.078,on?0xe9a247:0x302f26,on?'glass':'plain',side);
 b.block(x+2*d,y,z+(side?0:.13),.07*sz,h,.08,beam,'plain',side);
 b.block(x+.9*d,y-.59*sz,z+(side?0:.085),1.1*sz,.135,.32,0x6a3a25,'plain',side);
 b.block(x+d*1.74,y+.04,z+(side?0:.119),.83*sz,.07,.09,0x9d7043,'plain',side)
}
function house(b,x,z,w,d,floors=1,clr=0xf3dfb9,raised=0,hip=false){
 const wallH=2.57,y=raised+2.57*floors;
 b.block(x,raised+.24,z,w+.24,.86,d+.22,0xd8d1b8,'stone');
 for(let n=0;n<floors;n++){
 let hh=raised+wallH*n+.12,v=w+(n?.49:0),u=d+(n?.46:0);
 b.block(x,hh+1.28,z,v,2.53,u,n?0xffefcd:clr,'plaster',0,.25);
 for(let q of [0,2.34])b.block(x,hh+q,z,v+.22,.17,u+.19,beam,'wood');
 for(let s of [-1,1]){
 for(let t of [-1,1])b.block(x+s*(v/2-.045),hh+1.26,z+t*(u/2-.03),.238,2.46,.246,beam,'wood');
 for(let dx of [-.27,.27])win(b,x+s*v*.499,hh+1.28,z+dx*u,.96,pi/2,n===0&&dx>0);
 if(n>0)b.rod(V(x+s*(v*.49),hh+.02,z+u*.51),V(x+s*v*.22,hh+2.33,z+u*.51),.076,beam,5);
 }
 for(let frac of [-.318,.318])win(b,x+frac*v,hh+1.34,z+u/2,1.07,0,frac>0);
 if(!n)door(b,x,raised+.05,z+u/2,1.44,2.14);
 else win(b,x,hh+1.35,z+u/2,1.18,0,true);
 for(let f of [-.156,.156])b.block(x+v*f,hh+1.24,z+u/2,.15,2.46,.15,umber)
 }
 if(hip)hipRoof(b,x,y+.18,z,w+1.36,d+1.47,1.91,.18);
 else gable(b,x,y+.18,z,w+1.16,d+1.12,1.76);
 b.block(x+w*.3,y+1.29,z-.68,.72,2.79,.77,0xf4e1c2,'stone');
 b.block(x+w*.3,y+2.72,z-.68,.83,.17,.91,0x875336);
 b.block(x+w*.3,y+2.82,z-.68,.58,.13,.59,0x494131)
}
function pennant(b,x,y,z,h=4,big=1,c=red){
 b.cyl(x,y+h/2,z,.056*big,h,0x80512b,1,7);
 b.egg(x,y+h+.08,z,.111*big,.151*big,.111*big,amber,null,6);
 const flap=(u,v)=>V(x+big*u,y+h-big*(.19+v+.17*Math.sin(u*2.15)),z+.36*big*Math.sin(3.43*u));
 for(let i=0;i<9;i++){
 let a=i*.24,t=a+.24;b.face(flap(a,1.26),flap(t,1.26),flap(t,0),flap(a,0),c,'linen',1,1);
 b.face(flap(a,1.26),flap(t,1.26),flap(t,1.206),flap(a,1.206),amber,'both')
 }
 const gem=(u,v)=>flap(u,v).add(V(0,0,.03));
 b.face(gem(.73,1.01),gem(1.08,.65),gem(.73,.25),gem(.41,.65),0xfce5ab,'both')
}
function barrel(b,x,z,s=1,y=0){
 b.cyl(x,y+.25*s,z,.36*s,.5*s,0xb47c41,1.21,11,'wood');
 b.cyl(x,y+.75*s,z,.435*s,.5*s,0xab753a,.83,11,'wood');
 for(let v of [.17,.82])b.cyl(x,y+v*s,z,.4*s,.1*s,0x4b4233,1,12);
 b.cyl(x,y+.995*s,z,.314*s,.03*s,0x976238)
}
function sacks(b,x,z,n=3,colr=0xe7c68b){
 for(let i=0;i<n;i++){
 let xx=x+i*.69,yy=rndf(.41,.55);b.egg(xx,yy,z,.39,yy*1.12,.42,col(colr,rndf(.84,1.14)),null,8);
 b.cyl(xx,yy*2,z,.12,.19,colr,1.52,6)
 }}
function tent(b,x,z,r,clr=red,ornate=false){
 const h=r*.75,n=20,peak=h+r*.57;
 b.cyl(x,h*.48,z,r,h,0xffedcf,.94,n,'linen');if(ornate){
 b.cyl(x,.26,z,r*1.013,.27,0x356d6c,.995,n);
 b.cyl(x,.485,z,r*1.012,.087,0x914433,.993,n);
 b.ring(x,.581,z,r,.036,amber,null,24);
 }
 for(let i=0;i<n;i++){
 let a=i/n*tau,u=(i+1)/n*tau;
 const v=(alpha,rr,yy)=>V(x+Math.sin(alpha)*rr,yy,z+Math.cos(alpha)*rr);
 b.face(v(a,r*1.05,h),v(u,r*1.05,h),v(u,.22*r,peak),v(a,.22*r,peak),i%4===1?clr:0xffe8c0,'linen',.8,.86,.04);
 b.face(v(a,r*1.04,h-.41),v(u,r*1.04,h-.41),v(u,r*1.04,h),v(a,r*1.04,h),ornate?0xffffff:clr,ornate?'kilim':'both',.25,.123);
 b.rod(v(a,r*1.05,h),v(a,.22*r,peak),.04,0xbd965a);
 if(i%2===0&&i!==0){b.rod(v(a,r,h),v(a,r*1.31,.08),ornate?.045:.024,0xb4966c,5);b.cyl(x+Math.sin(a)*r*.99,h*.49,z+Math.cos(a)*r*.99,.078,h,beam)}
 }
 b.cyl(x,peak+.035,z,.24*r,.14*r,0x804b27,.85,16);
 b.cyl(x,peak+.12*r,z,.19*r,.04*r,0x493526,.85,16);
 let w=r*.75;
 b.block(x,h*.404,z+r*.98,w,h*.83,.125,0x3b231a);
 for(let t of [-1,1]){
 let xx=x+w*.54*t;
 b.block(xx,h*.42,z+r,.23,h*.93,.25,0x965529);
 b.face(V(xx,h*.07,z+r+.26),V(xx,h*.89,z+r+.16),V(x,h*.89,z+r+.16),null,clr,'linen')
 }
 b.block(x,h*.869,z+r,w+.59,.23,.36,0x9f6937);
 if(ornate){
 rug(b,x,.174,z+r+1.063,w+.33,3.35);for(let t of [-1,1])b.block(x+t*w*.49,.118,z+r+.94,.089,.02,2.48,amber);
 pennant(b,x,peak,z,3.37,1.25);pennant(b,x-r*1.21,0,z+r*.82,5,.97)
 }
}
function marketStall(b,x,z,w,c,goods=true){
 for(let t of [-1,1])for(let s of [-1,1])b.block(x+t*w*.47,1.53,z+s*1.24,.15,3.06,.15,0x755332);
 b.block(x,.59,z+.67,w,1.15,1.21,0xaa7751,'wood');b.block(x,.69,z+1.39,w*.61,.9,.05,0xffffef,'kilim',0,.1,.58,.451);
 b.block(x,1.18,z+.64,w+.29,.16,1.48,0xc48f55,'wood');
 const n=9,part=w/n;
 for(let j=0;j<n;j++){
 let xx=x-w/2+(j+.5)*part;
 let cc=j%2?c:0xffefcb;
 b.block(xx,3.02,z,part+.008,.102,3.47,cc,'linen',[.147,0,0]);
 if(j%2)b.block(xx+.33*part,3.085,z,.047,.028,3.49,0xdeaf61,'plain',[.147,0,0]);
 b.block(xx,2.58,z+1.67,part+.005,.4,.12,cc,'linen');
 b.face(V(xx-part/2,2.4,z+1.72),V(xx+part/2,2.4,z+1.72),V(xx,2.14,z+1.72),null,cc,'both')
 }
 if(goods)for(let h=-1;h<=1;h++){
 let xx=x+h*w*.32;
 basket(b,xx,1.234,z+.77,1.056,h===-1?0x5e3142:h===0?0xb45d2c:0x91ac35);
 for(let f=0;f<11;f++)b.rock(xx+rndf(-.37,.37),rndf(1.48,1.67),z+rndf(.36,1.01),.159,.159,.169,choose([[0xd77727,0xffc54b],[0xb82a1c,0xdb4f1e],[0x6a963c,0xaac052]][h+1]))
 }
}
function arch(b,x,y,z,w,h,d,c){
 const r=w/2;for(let i=0;i<15;i++){
 let a=(i+.5)*pi/15;
 b.block(x+Math.cos(a)*r,y+h+Math.sin(a)*r,z,.35,r*pi/15*.975,d,c,'plain',[0,0,a])
 }
 for(let t of [-1,1])b.block(x+t*r,y+h/2,z,.39,h,d,c,'stone')
}
function tower(b,x,z,r,h,roofed=true){
 let c=col(stone,rndf(.91,1.08));
 b.cyl(x,h*.49,z,r,h+.58,c,.91,12,'stone',null,.31);
 b.cyl(x,.6,z,r*1.13,1.94,0xbab7ad,.9,12,'stone');
 for(let q of [h*.46,h*.93])b.cyl(x,q,z,r*1.008,.25,0xbab199,.99,12,'stone');
 b.cyl(x,h-.1,z,r*1.1,.73,0xc8bfae,.99,12,'stone');b.cyl(x,h+.28,z,r*.91,.15,0x746452,1,12);
 for(let j=0;j<10;j++){
 let a=j*tau/10;
 b.block(x+Math.sin(a)*r*.947,h+.68,z+Math.cos(a)*r*.947,r*.38,1.02,.55,stone,'stone',a);
 for(let q of [.38,.74])b.block(x+Math.sin(a)*r*(1-q*.05),h*q,z+Math.cos(a)*r*(1-q*.05),.235,.84,.17,0x463d35,'plain',a)
 }
 if(roofed){
 b.cyl(x,h+1.25,z,r*.87,2.08,0xe0c799,.96,12,'plaster');
 b.cyl(x,h+2.19,z,r*1.11,.25,0x5f3822,.99,12);
 b.put(tube(.042,24),x,h+3.641,z,r*1.18,2.91,r*1.18,0xf1c8ac,'roof',null,.25,1.58,.73);
 b.cyl(x,h+5.116,z,.152,.247,0x98633d,.67,9);
 for(let j=0;j<12;j++){
 let a=j*tau/12;b.rod(V(x+Math.sin(a)*r*1.17,h+2.21,z+Math.cos(a)*r*1.17),V(x,h+5.087,z),.047,0x8b3f23,5);
 if(!(j%2))b.block(x+Math.sin(a)*r*.853,h+1.68,z+Math.cos(a)*r*.853,.51,.78,.094,0x483e31,'plain',a)
 }}
}
function rampart(b,x,z,w,d,h){
 b.block(x,h/2-.31,z,w,h+.51,d,stone,'stone',0,.3);
 b.block(x,h-.17,z,w+.24,.45,d+.2,0xd5cbb5,'stone');
 let n=Math.round(Math.max(w,d)/1.52);
 for(let i=0;i<n;i++){let o=(i+.5-n/2)*Math.max(w,d)/n;
 b.block(x+(w>d?o:0),h+.55,z+(w>d?0:o),w>d?.94:w*.79,1.14,w>d?d*.79:.94,stone,'stone')}
}
function city(b){
 for(let u of [-1,1]){
 rampart(b,u*8.2,0,1.62,11,5.92);rampart(b,u*4.9,5.46,6.75,1.8,5.62);
 tower(b,u*8.31,5.49,2.02,7.15,u<0);tower(b,u*8.31,-5.5,1.88,8.7,u>0);
 b.block(u*2.85,3.88,5.98,2.34,8.34,2.9,0xddd4ba,'stone');
 for(let i=-1;i<=1;i++)b.block(u*2.85+.77*i,8.42,6.51,.52,.79,1.7,stone,'stone');
 b.block(u*2.85,6.27,7.46,.36,1.24,.13,0x463523);
 }
 rampart(b,0,-5.5,16,1.7,6.87);
 house(b,1.1,-1.35,7.72,5.08,2,0xe5d8c6,3.43,true);
 b.block(1,1.75,-1.4,8.03,3.5,5,stone,'stone');
 b.block(0,5.9,5.8,4.92,2.41,2.98,0xf6edda,'stone');
 for(let j=-2;j<=2;j++)b.block(j*.94,7.51,6.35,.56,.89,1.81,stone,'stone');
 b.block(0,2.2,6.42,3.42,4.53,.24,0x3c2c20);
 door(b,0,.064,6.69,3.21,4.29,0x75452c);arch(b,0,.12,7.33,3.22,3.32,.51,0xdbc698);
 for(let j=-2;j<=2;j++)house(b,-5.65+2.65*j,-2.57,2.75,2.31,1,0xe6d1aa,1.93);
}
function outlying(){
 const castle=point(...fort,-.47,1.015);shade(castle,0,0,29,21);let b=new Batch();city(b);b.add(castle);
 let gate=point(...pass,-.51,.9);shade(gate,0,1,22,16);b=new Batch();
 for(let q of [-1,1]){
 tower(b,q*4.2,0,2.07,5.3,true);rampart(b,q*7.49,.23,4.16,1.65,3.7);
 fence(b,q*6.28,1.2,q*8.4,3.7,4);
 }
 rampart(b,0,0,6.5,1.9,5.2);door(b,0,.01,1.01,3.31,3.76);arch(b,0,.01,1.52,3.31,2.51,.52,0xd4c6a6);
 b.add(gate);
 let ota=point(...home,-.49,1);b=new Batch();shade(ota,0,0,17,15);tent(b,0,0,4.76,red,true);
 barrel(b,5.5,1);barrel(b,5.79,2.04,.81);sacks(b,-4.26,3.97,3);
 b.add(ota);
 let post=point(...siege,-.48,.825);b=new Batch();shade(post,0,0,13,11);
 tent(b,-1.38,0,3.05,0xb19869);tent(b,3.6,-1.7,2.25,0xa59072);tent(b,-5.1,-2.45,1.81,0x8b7956);
 fence(b,-6.13,-4.2,5.21,-4.2,7);sacks(b,-5.27,2.49,4);barrel(b,3.44,2.82,1.17);b.add(post);
 for(let [x,y,s,r,h] of [[332,139,.7,-.55,2],[372,124,.66,-.55,1],[390,161,.65,-.55,2],[567,151,.64,.57,1],[725,562,.72,-.54,2],[760,546,.68,-.48,1],[719,533,.56,-.56,1],[116,599,.72,.62,2],[97,565,.61,.52,1],[148,559,.6,.67,1],[778,270,.61,-.55,2],[823,281,.6,-.48,1],[319,681,.64,.56,1],[358,701,.62,.57,1],[277,189,.54,-.52,1],[576,251,.54,.57,1],[545,214,.51,.52,2],[889,587,.6,-.51,1]]){
 let root=point(x,y,r,s);b=new Batch();shade(root,0,0,13,10);house(b,0,0,rndf(5.1,7.9),rndf(3.89,5.1),h,choose([0xebdfc7,0xf2dbba,0xf2e4c1]),0,rnd()>.35);
 if(rnd()>.5)barrel(b,2.67,3.11);else fence(b,-4.05,3.56,-4.05,-3.63,4);
 b.add(root)
 }
 return {castle,gate,post,ota}
}
const fixed=outlying();
const colors=makeGroup(world);
function flags(key){
 clear(colors);
 let b=new Batch();
 for(let [x,y,h,n,c,w] of [[...fort,11.08,-.53,key.done?red:0x395883,1.17],[...pass,7.06,-.54,key.pass?red:0x395883,1.04],[...siege,4.22,-.47,key.camp?red:0xbda87b,.81]]){
 let g=makeGroup(colors,X(x),h+roofland(x,y),Z(y),n,w);
 pennant(b,0,0,0,4.4,1.24,c);
 if(x===fort[0]||x===pass[0])for(let sign of [-1,1]){
 let u=x===pass[0]?2.82:2.51,v=x===pass[0]?1.82:6.61,top=x===pass[0]?-1.9:-3.34;
 b.block(sign*u,top-1.26,v,.797,2.57,.059,c);
 b.block(sign*u,top-2.47,v+.032,.791,.066,.045,amber);
 b.block(sign*u,top-.831,v+.044,.264,.267,.027,0xe7c484,'plain',[0,0,.76])
 }
 b.add(g,false)
 }
}
