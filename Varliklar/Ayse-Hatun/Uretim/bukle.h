// Kulak çevresindeki saçlara taşan rengi yalnız gerçek 3B
// yüzeylerde gider. X,Y,Z, boyun 1/4000'i.
static float band(float x,float low,float high,float width){
 return smooth((x-low)/width)*smooth((high-x)/width);
}
static Pigment accent(int mode,float x,float y,float z){
 if(mode==14){
  const float t=band(abs(x-400),161,233,18)*band(y,479,618,21)*band(z,29,143,23);
  return {t,{x,y,z},-1};
 }
 if(mode==34){
  const float t=band(x,609,673,13)*band(y,372,478,19)*band(z,-66,83,18);
  return {t,{x,y,z},-1};
 }
 if(mode==40){
  const float t=band(abs(x-400),148,220,14)*band(y,427,521,21)*band(z,-103,3,18);
  return {t,{x,y,z},-1};
 }
 // K40'ın boynundaki çizgi renk dokusundan değil, karşılıklı UV'deki
 // uyumsuz teğet uzayı normallerinden kaynaklanıyor. Dar bir alanda
 // mikro kabartmayı azaltırken boynun kendi geometrisi görünür kalır.
 const float t=band(x,359,431,25)*band(y,565,876,38)*band(z,29,228,23);
 return {t,{128.f,128.f,255.f},0};
}
static void fixlock(U* p,float alpha,int mode){
 float r=p[0],g=p[1],b=p[2];
 const float l=.25f*r+.65f*g+.10f*b;
 if(mode==14){
  // Favorilerdeki mavi dökümü kır saçın sıcak grisine çek.
  alpha*=smooth((b-r+17.f)/19.f);
  const float target[3]={l+6.f,l+1.f,l-6.f};
  for(int k=0;k<3;k++)p[k]=U(roundf(clamp((1-alpha)*p[k]+alpha*target[k],0.f,255.f)));
  return;
 }
 alpha*=smooth((r-b-16.f)/26.f)*smooth((r-56.f)/54.f);
 // Gölgeleri ve malzemenin kabartmasını koru.
 const float target[3]={14.f+.337f*l,9.f+.275f*l,7.f+.212f*l};
 for(int k=0;k<3;k++)p[k]=U(roundf((1-alpha)*p[k]+alpha*target[k]));
}
