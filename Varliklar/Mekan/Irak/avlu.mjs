import {details,pi,sides,row,honey,baked,pale} from './bezeme.mjs';

// B01 avlularında iki kat da açıktır. Revakların arkasındaki odaların
// açıklıkları ile derin eyvanlar ve saçak hizaları ayrı kurulur.
function courtyard(k,p,school){
 const {at,box,cyl,panel}=k;
 const {arch,blind,fret,sidesOf,iwan,sheet}=details(k,p);
 const W=school?17.52:13.76,D=school?11.963:11.74;
 const courtW=school?12.819:8.858,courtD=school?7.421:7.203;
 const h=school?1.784:1.895,roof=2*h+.215;
 box(0,.067,0,W,.134,D,pale);
 // Basamak ve çevre döşemesi.
 sheetFloor(courtW+.371,courtD+.297,.139,honey);
 sheetFloor(courtW-.433,courtD-.433,.144,pale);
 function sheetFloor(w,d,y,mat){
  panel([-w/2,y,d/2],[w/2,y,d/2],[w/2,y,-d/2],[-w/2,y,-d/2],mat);
 }
 function gallery(x,z,len,n){
  const sp=len/n,span=sp-.139,high=h-.18;
  const reach=Math.min(span*.552,.769);
  at(x,0,z,0,()=>{
   for(let level=0;level<2;level++){
    const bottom=.143+h*level;
    // Duvar içindeki revak döşemesi.
    if(level)box(0,bottom-.031,-.497,len,.117,1.341,pale);
    for(let i=0;i<=n;i++){
     const u=sp*(i-n*.5);
     const height=high-reach;
     if(school)box(u,bottom+height/2,-.082,.148,height,.216,honey);
     else cyl(u,bottom+height/2,-.082,.091,height,pale,7,.076);
     if(!school)box(u,bottom+height-.067,-.086,.221,.134,.274,baked);
     else sheet(u,bottom+height-.059,.034,.197,.121,baked);
    }
    row(n,len,(u,i)=>{
     at(u,bottom,.021,0,()=>arch(span,high,reach,.228,school?4:6,.066));
     // Hücre açıklıkları revak ağzından yaklaşık bir metre geride.
     blind(u,bottom+.022,-1.059,Math.min(span*.721,.58),high*.771,true);
    });
    box(0,bottom+high+.123,-.077,len+.109,.111,.299,pale);
   }
  });
 }
 // Sokak cephesi, hücreler ve parapetler.
 sidesOf(0,0,0,W,D,(idx,span)=>{
  const hor=idx%2===0;
  const w=hor?courtW:courtD;
  const d=hor?(D-courtD)/2:(W-courtW)/2;
  const core=d-1.039;
  const real=hor?span:span-(D-courtD)+2.074;
  box(0,roof*.5,-core/2,real,roof,core,idx===2?baked:honey);
  const ledge=hor?span:span-(D-courtD);
  box(0,roof,-d*.5,ledge,.172,d+.154,pale);
  box(0,roof+.205,-.056,span,.285,.162,honey);
  box(0,roof+.358,-.056,span+.038,.061,.203,pale);
  box(0,.167,.044,span,.317,.121,baked);
  box(0,roof-.546,.026,span,.148,.104,pale);
  fret(0,roof-.273,.037,span,.311,Math.round(span*.94));
  const num=Math.floor(span/(school?1.16:1.523));
  row(num,span,(x,i)=>{
   if(!idx&&((school&&Math.abs(x)<2.501)||(!school&&Math.abs(x+W*.339)<1.725)))return;
   if(school){
    blind(x,.439,0,.67,1.064);
    blind(x,1.803,0,.646,1.255,i%3!==0);
   }else blind(x,.634,0,.941,2.317);
   if(school)sheet(x+span/num*.451,1.733,.021,.108,2.916,pale);
   else box(x+span/num*.451,1.733,.041,.1,2.916,.089,honey);
  });
  // Değişik planlar. Mustansıriyye iki karşılıklı yüksek eyvanlıdır.
  // Sarayın tek büyük eyvanı doğu kanadında, küçük girişi karşıdadır.
  const portal=school?(!hor?3.061:idx===0?3.462:0):idx===2?4.22:0;
  at(0,0,-d,pi,()=>{
   if(!portal)gallery(0,0,w,Math.round(w/(school?1.119:1.345)));
   else {
    const len=(w-portal)*.5;
    for(const s of sides)gallery(s*(portal+len)*.5,0,len,!hor&&school?3:school?4:2);
    const max=school?(!hor?5.08:4.547):5.943;
    iwan(0,.16,.264,portal,max,1.204,{n:school?2:4,door:false});
   }
  });
 });
 if(school){
  iwan(0,.13,D/2+.726,4.52,5.288,.665,{n:3});
  box(0,.106,D/2+.766,3.039,.21,.477,pale);
 }else{
  const x=-W*.339;
  box(x,1.906,D/2+.194,3.084,3.812,.441,honey);
  box(x,3.828,D/2+.207,3.234,.153,.497,pale);
  iwan(x,.146,D/2+.737,2.544,3.497,.308,{n:0,door:true});
  box(x,.072,D/2+.744,2.159,.144,.378,pale);
 }
}
export const school=(k,p)=>courtyard(k,p,true);
export const palace=(k,p)=>courtyard(k,p,false);
