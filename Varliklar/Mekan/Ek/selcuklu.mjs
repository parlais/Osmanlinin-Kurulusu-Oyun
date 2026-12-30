// Konya ve Amasya. Taçkapı, eyvan, yıldız geçme ve avlu ortak ölçüleri.
import {stone,baseStone,lightStone,oak,timber,brick,brass,black,linen} from '../geometri.mjs';
import {architecture,grey,warm,sides,row,pi,tau,sin,cos} from './ortak.mjs';

const lapis=0x173d61, aqua=0x178c98;
export function seljuk(k,p){
 const {at,box,face,cyl}=k;
 const {block,polygon,diamond,portal,opening,archFace,gallery}=architecture(k,p);

 function star(x,y,z,r,edge,inlay){
  const point=(i,t)=>[x+t*sin(pi*i/8),y+t*cos(pi*i/8),z];
  for(let j=0;j<16;j++){
   const a=j%2?.563*r:r,b=j%2?r:.563*r;
   face(point(j,a),point(j+1,b),point(j+1,b*.633),point(j,a*.633),edge);
  }
  diamond(x,y,z+.002,r*.458,r*.458,inlay);
 }
 function crown(x,y,z){
  cyl(x,y+.132,z,.055,.343,brass,6,.029);
  k.sphere(x,y+.159,z,.099,.109,.099,brass,8,4);
  k.sphere(x,y+.327,z,.067,.076,.067,brass,8,4);
  k.ring(x,y+.476,z,.092,.022,brass,10,4,'xy');
 }
 // Mukarnas hücrelerinin ön ve iç yüzleri. Her sıra bir öncekinin boşluğuna oturur.
 function stalactites(base){
  for(let j=0;j<5;j++){
   const count=7-j,span=2.04-.213*j,y=base+.261*j,d=.251+.108*j;
   row(count,span,(x,i)=>{
    const w=span/count*.484;
    const a=[x-w,y+.244,d],b=[x+w,y+.244,d],c=[x,y-.053,d+.098];
    const v=[x,y+.351,d+.104],u=[x,y+.151,d-.083];
    face(a,c,u,null,0xac8960);face(u,c,b,null,0xc69f75);
    face(a,u,v,null,0xe1c8a2);face(u,b,v,null,0xf2d7b5);
    if((i+j)%2)cyl(x,y-.084,d+.087,.014,.128,lightStone,5,.044);
   });
  }
 }
 // Göreli genişlik 3,96, yükseklik 5,61. Arka duvar yerel z=0.
 function gate(x,y,z,size=1,style='carved'){
  const marble=style==='marble',tilework=style==='tile',zig=style==='interlace';
  const ink=marble?0x485868:tilework?lapis:zig?0x8a694a:0xa88768;
  const line=tilework?0xf0be73:0xffe9c0;
  const jamb=marble?grey:lightStone;
  at(x,y,z,0,()=>{
   portal(0,.492,3.952,.997,5.493,2.332,2.759,1.746,
     {pointed:true,crown:false,mat:marble?lightStone:stone,arch:jamb,th:.145});
   // Cephe duvarından biraz öndeki giriş iki kanatla sonlanır.
   box(0,2.297,.041,2.366,4.594,.123,baseStone);
   opening(0,.044,.117,1.326,2.184,{door:true,pointed:true,th:.116,frame:warm});
   box(0,2.436,.177,2.247,.145,.245,jamb);
   for(const a of sides){
    const x=a*1.612;
    box(x,2.79,1.011,.441,4.912,.076,ink);
    for(const dx of [-.266,.266])box(x+dx,2.789,1.06,.064,5.033,.141,jamb);
    for(let i=0;i<11;i++){
     const y=.571+i*.419;
     if(!zig&&i%2)star(x,y,1.061,.196,line,tilework?aqua:line);
     else{
      diamond(x,y,1.063,.411,.43,line);
      diamond(x,y,1.071,.292,.323,ink);
      diamond(x,y,1.082,.124,.146,marble?0x9daba9:line);
     }
     if(zig)for(const s of sides)diamond(x+s*.165,y+.202,1.082,.107,.21,line);
    }
    box(x,.166,.535,.855,.332,1.193,lightStone);
    box(x,.351,.552,.903,.098,1.225,jamb);
    cyl(a*1.129,1.364,.738,.104,2.727,jamb,8);
    for(const h of [.134,2.679])box(a*1.128,h,.741,.319,.247,.312,jamb);
    star(a*.964,4.337,1.029,.312,ink,line);
   }
   // İki taş renginin münavebesi Konya'daki mermer kapılara özgüdür.
   if(marble)for(let i=0;i<12;i+=2){
    const q=(j,t)=>[-(1.166+t)*cos(pi*j/12),2.759+(1.746+t)*sin(pi*j/12)*(1-.29*Math.abs(cos(pi*j/12))),1.151];
    face(q(i,0),q(i+1,0),q(i+1,.144),q(i,.144),0xebdfcd);
   }
   box(0,4.999,1.022,3.675,.453,.091,ink);
   row(9,3.608,x=>star(x,5,1.076,.193,line,tilework?aqua:line));
   box(0,4.739,1.063,3.224,.066,.123,jamb);
   box(0,5.277,1.067,3.819,.095,.131,jamb);
   box(0,5.501,.537,4.098,.206,1.178,lightStone);
   stalactites(2.598);
  },size);
 }
 function court(two){
  const width=11.45,depth=two?14.522:13.549,levels=two?2:1;
  const height=two?2.69:3.823,h=height*levels;
  const roomWidth=1.847,dx=(width-roomWidth)/2,wingDepth=depth-3.444;
  const front=depth/2,back=-front;
  const bands=two?[[1.617,.089],[2.169,.242],[2.622,.141],[3.087,.237],[4.366,.174],[4.897,.159]]:[];
  box(0,.076,0,width,.152,depth,lightStone);
  // Giriş eyvanı ve ana eyvan aynı eksendedir. İkisi de avluya açılır.
  for(const s of sides){
   const q=s*(front-.889);
   block(0,q,width,1.782,h,stone,bands);
   at(0,0,s*front,s>0?0:pi,()=>{
    if(s>0)gate(0,.012,0,two?1.103:1.064);
    else archFace(0,1.117,.057,.664,1.341,baseStone);
    for(const a of sides){
     const x=a*3.993;
     if(s>0)opening(x,.772,.052,two?.851:.788,two?1.25:2.054,{pointed:true,grill:true,th:.109,frame:two?brick:warm});
     else archFace(x,.871,.062,.622,1.127,baseStone);
     if(two){
      archFace(x,3.022,.041,1.286,1.836,brick);
      box(x,3.322,.087,1.314,.517,.083,oak);
      row(4,1.266,u=>diamond(x+u,3.325,.138,.254,.386,0xd19a53));
     }
    }
   });
   at(0,0,s*(front-1.78),s>0?pi:0,()=>{
    const raised=s<0,blue=raised&&two;
    const width=raised?4.907:3.646,depth=raised?1.161:.691;
    const rise=raised?2.071:1.304,top=h+(raised?1.107:.367);
    const spring=top-rise-.531;
    if(blue){
     box(0,h*.51,.076,width-.28,h,.115,lapis);
     for(let j=0;j<7;j++)row(6,4.232,(u,i)=>{
      const a=u+((j%2)*.176-.088),v=.575+j*.668;
      diamond(a,v,.151,.766,.689,0xca9d4d);
      diamond(a,v,.155,.636,.561,(i+j)%2?aqua:lapis);
      diamond(a,v,.161,.133,.164,0xe8c28c);
     });
    }
    opening(0,.146,.165,1.347,2.187,{door:true,pointed:true,th:.101,frame:warm});
    portal(0,depth*.5,width,depth,top,width-.886,spring,rise,
     {crown:false,mat:blue?lapis:stone,arch:blue?aqua:lightStone,pointed:true,th:.136});
    box(0,top+.039,depth*.5,width+.179,.145,depth+.129,lightStone);
    if(raised)box(0,h+.391,-.129,width+.035,1.399,.294,stone);
    if(blue){
     for(const a of sides){
      const x=a*(width*.5-.209);
      row(12,top,v=>diamond(x,top*.5+v,depth+.041,.239,.403,0xe8c28c));
     }
     row(10,width-.351,u=>diamond(u,top-.173,depth+.022,.407,.227,0xe8c28c));
    }
   });
  }
  for(const s of sides){
   block(s*dx,0,roomWidth,wingDepth,h,stone,bands);
   at(s*width*.5,0,0,s*pi/2,()=>{
    for(let j=0;j<levels;j++)row(5,wingDepth,(u,i)=>{
     archFace(u,height*j+.787,.042,.479,1.016,two?brick:baseStone);
     if(i<4)box(u+wingDepth*.099,h*.503,.074,.296,h-.109,.242,stone);
    });
   });
   at(s*(dx-roomWidth*.5),0,0,-s*pi/2,()=>{
    for(let j=0;j<levels;j++){
     const y=.145+j*height;
     row(5,wingDepth-.305,(x,i)=>{
      archFace(x,y+.036,.053,.798,1.837,warm,oak);
      if(j&&i%3===0){
       box(x,y+.885,.56,.831,1.122,.048,linen);
       box(x,y+.446,.561,.846,.095,.065,i===3?brick:aqua);
       box(x,y+1.489,.565,1.017,.065,.074,timber);
      }
     });
     gallery(0,y,1.263,wingDepth-.303,height-.206,5,'light');
     box(0,y+height-.069,.747,wingDepth,.153,1.534,lightStone);
     if(j){
      box(0,y+.533,1.222,wingDepth-.113,.092,.133,timber);
      row(21,wingDepth-.203,u=>box(u,y+.272,1.223,.062,.492,.067,oak));
     }
    }
   });
  }
  if(!two){
   polygon(0,.147,.245,.867,.238,8,stone);
   polygon(0,.382,.245,.929,.131,8,warm);
   polygon(0,.514,.245,.808,.017,8,0x52858b);
   cyl(0,.544,.245,.153,.123,lightStone,8);
  }
 }
 return {gate,star,crown,court};
}
