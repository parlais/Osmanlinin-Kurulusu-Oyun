// K31 • glTF kaplamasına portreyi 3B köşe eşlemeleriyle işle.
// Etkilenmeyen JPEG blokları asıl Tripo katsayılarıyla bire bir aynıdır.
#include <cstdio>
#include <cstdint>
#include <cassert>
#include <cmath>
#include <vector>
#include <cstring>
#include <cstdlib>
#include <algorithm>
#include <jpeglib.h>
using namespace std;
using U=unsigned char;

struct Pt{float u,v,x,y,z,tx,ty;};
template<typename T> vector<T> readn(size_t n){
 vector<T> v(n); if(fread(v.data(),sizeof(T),n,stdin)!=n)abort();return v;
}
static float sat(float a){return max(0.f,min(1.f,a));}
static float smooth(float a){a=sat(a);return a*a*(3-2*a);}
static float sq(float a){return a*a;}
// Gövdeyi ve saçları korumak için 3B yüzün derinliğine, çene hattına,
// şakakların ve başörtüsünün sınırına göre ağırlık ver.
float fade(float x,float y,float z){
 const float w=1.f-0.27f*smooth((y-478)/167.f);
 float edge=(174.f*w-abs(x-400.f))/34.f;
 float blend=smooth((y-198.f)/68.f)*smooth((643.f-y)/63.f)*smooth(edge);
 blend*=smooth((z-.054f)/.038f);
 const float r=sq((x-399.f)/(185.f*w))+sq((y-412.f)/246.f);
 return blend*smooth((1.07f-r)/.32f);
}
struct Pigment{float t,c[3],hair;};
#include "bukle.h"
int main(int argc,char** argv){
 bool curled=false,grizzled=false,high=false;
 int lock=0;
 float edgeY=0.f;
 for(int i=1;i<argc;i++){
  if(!strcmp(argv[i],"--biyik"))curled=true;
  else if(!strcmp(argv[i],"--bukle14"))lock=14;
  else if(!strcmp(argv[i],"--bukle34"))lock=34;
  else if(!strcmp(argv[i],"--bukle40"))lock=40;
  else if(!strcmp(argv[i],"--boyun40"))lock=401;
  else if(!strcmp(argv[i],"--goz-renk"))lock=301;
  else if(!strcmp(argv[i],"--goz-normal"))lock=302;
  else if(!strcmp(argv[i],"--goz-puruz"))lock=303;
  else if(!strcmp(argv[i],"--kir-biyik")){curled=true;grizzled=true;}
  else if(!strcmp(argv[i],"--yuksek-biyik")){curled=true;grizzled=true;high=true;}
  else if(!strcmp(argv[i],"--alin")&&i+1<argc){
   char* end=nullptr;
   edgeY=strtof(argv[++i],&end);
   if(*end||!isfinite(edgeY)||edgeY<200.f||edgeY>328.f)return 2;
  }else return 2;
 }
 const int N=(lock==401 || lock==302 || lock==303) ? 4096 : 8192;
 auto spec=readn<uint32_t>(5);
 const unsigned count=spec[0],nf=spec[1],w=spec[2],h=spec[3];
 auto orig=readn<U>(spec[4]);auto photo=readn<U>(3*w*h);
 auto pts=readn<Pt>(count);auto idx=readn<uint32_t>(nf*3);
 auto sample=[&](float u,float v,int k){
  u=max(0.f,min(u-.5f,w-1.01f));v=max(0.f,min(v-.5f,h-1.01f));
  int x=int(u),y=int(v);u-=x;v-=y;
  U* p=photo.data()+3*(y*w+x)+k;
  float a=(1-u)*p[0]+u*p[3];p+=3*w;
  float b=(1-u)*p[0]+u*p[3];return (1-v)*a+v*b;
 };
 vector<int> ref(N*N,-1);vector<Pigment> pixels;pixels.reserve(1200000);
 vector<int> sites;sites.reserve(1200000);
 for(unsigned k=0;k<nf;k++){
  auto a=pts[idx[3*k]],b=pts[idx[3*k+1]],c=pts[idx[3*k+2]];
  float dx=b.u-a.u,dy=b.v-a.v,ex=c.u-a.u,ey=c.v-a.v;
  float det=dx*ey-dy*ex;
  if(abs(det)<1e-7)continue;
  int x0=max(0,(int)ceilf(min({a.u,b.u,c.u})-.5f)),x1=min(N-1,(int)floorf(max({a.u,b.u,c.u})-.5f));
  int y0=max(0,(int)ceilf(min({a.v,b.v,c.v})-.5f)),y1=min(N-1,(int)floorf(max({a.v,b.v,c.v})-.5f));
  for(int j=y0;j<=y1;j++)for(int i=x0;i<=x1;i++){
   const float du=i+.5f-a.u,dv=j+.5f-a.v;
   const float l=(du*ey-dv*ex)/det,m=(dv*dx-du*dy)/det,n=1-l-m;
   if(min({l,m,n})<-.00005f)continue;
   const int q=i+j*N;
   float x=n*a.x+l*b.x+m*c.x,y=n*a.y+l*b.y+m*c.y,z=n*a.z+l*b.z+m*c.z;
   if(lock>=301 && lock<=303){
    if(ref[q]>=0)continue;
    float u=n*a.tx+l*b.tx+m*c.tx,v=n*a.ty+l*b.ty+m*c.ty;
    Pigment color{1.f,{0,0,0},0.f};
    for(int k=0;k<3;k++)color.c[k]=sample(u,v,k);
    ref[q]=pixels.size();sites.push_back(q);pixels.push_back(color);
    continue;
   }
   if(lock){
    if(ref[q]>=0)continue;
    const Pigment v=accent(lock,x,y,z);
    if(v.t<.001f){ref[q]=-2;continue;}
    ref[q]=pixels.size();sites.push_back(q);pixels.push_back(v);continue;
   }
   float t=fade(x,y,z);
   // Kavisli miğfer kenarının üstünde özgün metal ve perçinler kalsın.
   if(edgeY>0.f)t*=smooth((y-edgeY-16.f*sq((x-400.f)/155.f))/24.f);
   if(t<.001f){if(ref[q]==-1)ref[q]=-2;continue;}
   if(ref[q]>=0)continue;
   float u=n*a.tx+l*b.tx+m*c.tx,v=n*a.ty+l*b.ty+m*c.ty;
   // Yüzün kendi gölgesini ve eksen dışı ışığı yüzey normalleri verir.
   float eye=smooth((38-abs(y-363))/21.f)*smooth((61-abs(abs(x-399)-77))/18.f);
   float add=(1.f-eye)*.065f;
   // Çok kabarık bıyığın iki ucu portredeki yanakla çakışabilir.
   // Yalnız dış kıvrımdaki koyu asıl malzemeyi koru.
   // K27'nin bıyık uçları burun kanatları hizasına kadar çıkıyor.
   const float raised=high?smooth((abs(x-400)-85)/23.f)*21.f:0.f;
   const float hair=curled?smooth((abs(x-400)-78)/18.f)*smooth((y-463+raised)/21.f)*smooth((550-y)/22.f):0.f;
   Pigment color{t,{0,0,0},hair};
   for(int k=0;k<3;k++){
     float p=sample(u,v,k);
     color.c[k]=p+(180.f-p)*add;
   }
   ref[q]=pixels.size();sites.push_back(q);pixels.push_back(color);
  }
 }
 fprintf(stderr,"Portre yüzeyi %zu örnek\n",sites.size());
 assert(sites.size()>(lock ? 250u : 120000u) && sites.size()<2500000);
 // UV adalarının kenarları. Karşı adayı örneklememek için 6 texel taşır.
 vector<int> front=sites;
 for(int ring=0;ring<6;ring++){
  vector<int> next;
  for(int q:front){
   for(int d:{1,-1,N,-N}){
    int n=q+d;
    if(n>=0&&n<N*N&&abs(n%N-q%N)<=1&&ref[n]==-1){ref[n]=ref[q];next.push_back(n);}
   }
  }
  front.swap(next);
 }
 jpeg_error_mgr errors[4];jpeg_decompress_struct a{},b{},dct{};
 auto start=[&](jpeg_decompress_struct& j,int no,U* p,unsigned long num){
  j.err=jpeg_std_error(errors+no);jpeg_create_decompress(&j);
  jpeg_mem_src(&j,p,num);jpeg_read_header(&j,TRUE);
  assert(j.image_width==N && j.image_height==N);
 };
 start(a,0,orig.data(),orig.size());
 const int tile=N/16;
 vector<U> touched(tile*tile,0);vector<U> line(3*N);
 jpeg_start_decompress(&a);
 jpeg_compress_struct bgr{};bgr.err=jpeg_std_error(errors+1);
 jpeg_create_compress(&bgr);
 U *temp=nullptr;unsigned long bytes=0;jpeg_mem_dest(&bgr,&temp,&bytes);
 bgr.image_width=N;bgr.image_height=N;bgr.input_components=3;bgr.in_color_space=JCS_RGB;
 jpeg_set_defaults(&bgr);jpeg_set_quality(&bgr,(lock==401||lock==302)?90:95,TRUE);
 for(int i=0;i<2;i++)assert(!memcmp(a.quant_tbl_ptrs[i]->quantval,bgr.quant_tbl_ptrs[i]->quantval,64*sizeof(UINT16)));
 jpeg_start_compress(&bgr,TRUE);
 for(int j=0;j<N;j++){
  auto p=line.data();jpeg_read_scanlines(&a,&p,1);
  for(int i=0;i<N;i++){
   int ix=ref[i+j*N];if(ix<0)continue;
   const Pigment &v=pixels[ix];
   float alpha=v.t;
   if(v.hair<0&&alpha<=.0001f)continue;
   if(v.hair==-1.f){
     fixlock(p+3*i,alpha,lock);
     touched[(j>>4)*tile+(i>>4)]=1;
     continue;
   }
   if(v.hair>0){
     const float a=p[3*i],b=p[3*i+1],c=p[3*i+2];
     const float dark=smooth((137.f-a)/47.f)*smooth((43.f-(a-c))/26.f);
     const float gain=smooth((v.c[0]-a-12.f)/49.f)*smooth((v.c[1]-b-5.f)/37.f);
     // Kır bıyığın gümüş uçları da kabartmanın parçası. Açık renkli
     // telin üzerine portredeki ten rengi düşmesin.
     const float silver=grizzled?smooth(((high?68.f:42.f)-abs(a-c))/22.f)*smooth((v.c[0]-v.c[2]-15.f)/29.f):0.f;
     alpha*=1.f-v.hair*max(dark*gain,silver);
   }
   for(int k=0;k<3;k++)p[3*i+k]=U(roundf((1-alpha)*p[3*i+k]+alpha*v.c[k]));
   touched[(j>>4)*tile+(i>>4)]=1;
  }
  jpeg_write_scanlines(&bgr,&p,1);
 }
 jpeg_finish_decompress(&a);jpeg_destroy_decompress(&a);
 jpeg_finish_compress(&bgr);jpeg_destroy_compress(&bgr);
 start(b,0,orig.data(),orig.size());start(dct,1,temp,bytes);
 jvirt_barray_ptr *source=jpeg_read_coefficients(&b),*face=jpeg_read_coefficients(&dct);
 for(int k=0;k<3;k++){
  auto c=b.comp_info[k],d=dct.comp_info[k];
  assert(d.width_in_blocks==c.width_in_blocks&&d.height_in_blocks==c.height_in_blocks);
  for(unsigned y=0;y<c.height_in_blocks;y++){
   auto z=b.mem->access_virt_barray((j_common_ptr)&b,source[k],y,1,TRUE)[0];
   auto v=dct.mem->access_virt_barray((j_common_ptr)&dct,face[k],y,1,FALSE)[0];
   for(unsigned x=0;x<c.width_in_blocks;x++)
    if(touched[(y/c.v_samp_factor)*tile+(x/c.h_samp_factor)])memcpy(z[x],v[x],sizeof(JBLOCK));
  }
 }
 jpeg_compress_struct out{};out.err=jpeg_std_error(errors+2);jpeg_create_compress(&out);
 jpeg_stdio_dest(&out,stdout);jpeg_copy_critical_parameters(&b,&out);
 jpeg_write_coefficients(&out,source);jpeg_finish_compress(&out);jpeg_destroy_compress(&out);
 jpeg_finish_decompress(&b);jpeg_finish_decompress(&dct);
 jpeg_destroy_decompress(&b);jpeg_destroy_decompress(&dct);free(temp);
 fprintf(stderr,"Renk atlasında portre katkılı 16×16 blok %i / %i\n",int(count_if(touched.begin(),touched.end(),[](U c){return c!=0;})),tile*tile);
}
