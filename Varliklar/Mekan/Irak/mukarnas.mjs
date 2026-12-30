import {details,pi,sides,row,honey,baked,pale,russet,dark,light} from './bezeme.mjs';
import {umber} from '../geometri.mjs';

export function minaret(k,p){
 const {box,face}=k;
 const {polygon,around,blind,fret,strip,cap}=details(k,p);
 const shaft=1.136;
 const band=(y,h,r,c)=>polygon(0,y,0,r,h,24,c);
 // On iki yüzlü pabuç ve alt tezyinat kuşağı.
 polygon(0,0,0,1.679,.278,12,baked);
 polygon(0,.278,0,1.584,2.109,12,honey);
 around(0,0,0,1.584,12,(i,w)=>{
  blind(0,.44,.013,w*.686,1.693,i===0);
  box(-w*.48,1.368,.043,.109,2.132,.114,pale);
 });
 polygon(0,2.357,0,1.656,.129,12,pale);
 polygon(0,2.486,0,1.631,.208,12,baked,shaft);
 // Kilitlenen tuğla şeritleri üzerine açılan galeriler.
 function weave(y,h,r,count){
  band(y,h,r,baked);
  band(y,.071,r+.057,pale);
  band(y+h-.095,.098,r+.05,pale);
  around(0,0,0,r,24,(i,w)=>{
   const top=y+h-.13,low=y+.103;
   const size=(top-low)/count;
   row(count,top-low,(t,j)=>{
    const x=(i+j)%2?-1:1;
    const u=y+h*.5+t;
    const a=[-w*.5,u-size*.5*x],b=[w*.5,u+size*.5*x];
    strip(a,b,.018,.067,pale);
    strip([-w*.5,b[1]],[w*.5,a[1]],.026,.041,dark);
   });
  });
 }
 function gallery(start,r,outer,tiers){
  const dy=.234,depth=(outer-r)/tiers;
  band(start-.098,.12,r+.086,baked);
  for(let j=0;j<tiers;j++){
   const y=start+j*dy;
   const rad=r+(j+1)*depth;
   polygon(0,y,0,rad-.145,dy+.012,24,russet,rad-.064);
   // Aşağı sarkan mukarnas gözleri dönüşümlü olarak ötelenir.
   around(0,y+dy,0,rad,20,(_,w)=>{
    const q=(x,h,z=0)=>[x*w,-dy*h,z];
    const ps=[q(-.5,0),q(-.425,.587),q(0,1.36),q(.425,.587),q(.5,0)];
    const tip=q(0,.413,-.22);
    for(let i=0;i<4;i++){
     face(ps[i],ps[i+1],tip,null,i%2?honey:pale);
     face(q(0,0),ps[i+1],ps[i],null,i%2?baked:honey);
    }
    face(ps[0],ps[4],tip,null,russet);
   },(j%2)*pi/20);
  }
  const y=start+dy*tiers;
  band(y,.116,outer+.076,pale);
  band(y+.11,.109,outer+.106,baked);
  band(y+.209,.122,outer+.056,pale);
  around(0,y+.325,0,outer+.015,12,(i,w)=>{
   box(0,.279,0,w,.546,.093,umber);
   fret(0,.273,.052,w*.913,.464,2,honey);
   box(w*.499,.269,.012,.077,.555,.112,pale);
   box(0,.574,0,w+.091,.072,.122,baked);
  });
  return y+.315;
 }
 band(2.679,4.31,shaft,honey);
 weave(3.13,.393,shaft+.012,1);
 weave(3.703,2.061,shaft+.006,4);
 weave(5.934,.382,shaft+.012,1);
 const first=gallery(6.424,shaft,1.71,4);
 band(first,3.798,.947,honey);
 around(0,first,0,.947,24,i=>{if(i%8===0)blind(0,.059,.031,.21,.982,true)});
 weave(first+1.269,.864,.956,2);
 weave(first+2.271,.299,.956,1);
 const second=gallery(first+2.75,.947,1.583,5);
 band(second,1.865,.769,honey);
 around(0,second+.419,0,.769,12,i=>{if(i%2===0)blind(0,.033,.023,.205,.912,true)});
 band(second+1.555,.094,.825,pale);
 band(second+1.644,.122,.809,baked);
 cap(0,second+1.754,0,.801,1.083);
}

export function tomb(k,p){
 const {box}=k;
 const {polygon,around,sheet,star,opening,fret,cell,cap}=details(k,p);
 const radius=3.729;
 polygon(0,0,0,radius+.159,.317,8,baked);
 polygon(0,.317,0,radius,5.754,8,honey);
 polygon(0,.309,0,radius+.047,.14,8,pale);
 polygon(0,2.865,0,radius+.026,.138,8,baked);
 around(0,0,0,radius,8,(i,w)=>{
  function plaque(y){
   const l=2.063;
   sheet(0,y,.026,l,l,russet);
   for(const s of sides){
    box(s*(l-.096)*.5,y,.074,.109,l,.112,pale);
    box(0,y+s*(l-.096)*.5,.074,l,.109,.113,pale);
    sheet(s*.83,y,.052,.072,1.674,light);
    sheet(0,y+s*.83,.052,1.684,.072,light);
   }
   sheet(0,y,.067,.082,1.701,light);
   sheet(0,y,.067,1.701,.082,light);
   for(const a of sides)for(const b of sides)star(a*.427,y+b*.427,.076,.366,pale);
  }
  if(i===0){
   box(0,1.433,.06,2.042,2.755,.122,baked);
   opening(0,.13,.117,1.45,2.378,{pointed:true,door:true,frame:pale,th:.121});
   fret(0,2.685,.154,1.873,.196,4);
   box(0,.068,.273,1.898,.136,.406,pale);
  }else plaque(1.652);
  plaque(4.146);
  box(-w*.481,2.923,.034,.219,5.151,.117,baked);
  box(-w*.481,2.923,.112,.113,5.111,.072,pale);
  fret(0,5.64,.02,w,.349,6);
 });
 polygon(0,5.927,0,radius+.045,.161,8,baked);
 polygon(0,6.088,0,radius+.166,.147,8,pale);
 polygon(0,6.235,0,radius+.086,.096,8,honey);
 // Dokuz ayrı basamak. Her gözün içi oyuk, sıralar birbirine göre yarım göz kayık.
 const levels=[24,24,24,20,20,16,16,12,8],rise=.659;
 for(const [j,n] of levels.entries()){
  const rad=3.457-j*.345,y=6.324+j*rise;
  polygon(0,y,0,rad-.23,rise+.022,n,russet,rad-.463);
  around(0,y,0,rad,n,(i,w)=>{
   cell(w*1.008,rise*1.252,.513,true);
   if((i+j)%3===0)sheet(0,.183,-.306,w*.184,.174,umber);
  },(j%2)*pi/n);
 }
 const y=6.32+levels.length*rise;
 polygon(0,y,0,.533,.165,12,baked);
 polygon(0,y+.158,0,.538,.112,12,pale);
 cap(0,y+.26,0,.499,.553);
}
