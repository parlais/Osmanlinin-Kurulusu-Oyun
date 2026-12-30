// Üçgen rasterizasyonu, renk ve normal haritaları, metal/pürüz ve gölge.

#include <cstdint>
#include <vector>
#include <cmath>
#include <algorithm>
#include <cstring>
using std::min;using std::max;using std::vector;
using U=unsigned char;
struct V {
 float x,y,z;
 V operator+(V b) const {return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b) const {return {x-b.x,y-b.y,z-b.z};}
 V operator*(float b)const{return{x*b,y*b,z*b};}
 V operator*(V b)const{return{x*b.x,y*b.y,z*b.z};}
};
inline V vec(const float* z){return{z[0],z[1],z[2]};}
inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline V norm(V a){return a*(1.f/sqrtf(max(1.e-15f,dot(a,a))));}
inline float sat(float a){return min(1.f,max(0.f,a));}
inline float smooth(float a){a=sat(a);return a*a*(3.f-2.f*a);}
inline float sq(float a){return a*a;}
inline float fifth(float a){return a*sq(sq(a));}
inline U tone(float x){
 x=max(0.f,x);
 if(x>.74f)x=.74f+.26f*(x-.74f)/(x-.48f);
 return U(min(255.f,sqrtf(x)*255.f+.5f));
}
struct Tex{
 const U* image;int s;
 Tex level(float units) const{
  const U* p=image;int w=s;
  while(units*w>1.65f&&w>8){p+=3*w*w;w/=2;}
  return {p,w};
 }
 inline V texel(const U* a)const{return{float(a[0]),float(a[1]),float(a[2])};}
 inline V read(float u,float v)const{
  u=min(float(s)-1.001f,max(0.f,u*s-.5f));
  v=min(float(s)-1.001f,max(0.f,v*s-.5f));
  int x=int(u),y=int(v);u-=x;v-=y;
  auto p=image+3*(y*s+x);
  V a=texel(p)*(1-u)+texel(p+3)*u;
  p+=s*3;
  V b=texel(p)*(1-u)+texel(p+3)*u;
  return (a*(1-v)+b*v)*(.00392156863f);
 }
};
struct Camera{
 V origin,r,u,v,eye;
 float d,f,cx,cy;
 Camera(const float* q):origin(vec(q)),r(vec(q+3)),u(vec(q+6)),v(vec(q+9)),d(q[12]),f(q[13]),cx(q[14]),cy(q[15]){
  eye=origin+v*d;
 }
 V project(V p,float scale=1)const{
  p=p-origin;
  float iz=1.f/max(.02f,d-dot(v,p));
  return {(cx+f*iz*dot(r,p))*scale-.5f,(cy-f*iz*dot(u,p))*scale-.5f,iz};
 }
};
struct Vertex{
 V p,n,t,screen,sun,floor;
 float sign,x,y;
};
struct Face{
 int a,b,c;Tex color,normal,metal,coarse;float lod;
};
struct Hit{float depth;int face;float b,c;};
template<class Put> inline void triangle(V a,V b,V c,int w,int h,Put put){
 int x0=max(0,int(ceilf(min(a.x,min(b.x,c.x))))),x1=min(w-1,int(floorf(max(a.x,max(b.x,c.x)))));
 int y0=max(0,int(ceilf(min(a.y,min(b.y,c.y))))),y1=min(h-1,int(floorf(max(a.y,max(b.y,c.y)))));
 if(x1<x0||y1<y0)return;
 V e=b-a,f=c-a;
 float k=e.x*f.y-e.y*f.x;if(fabsf(k)<1.e-8f)return;
 k=1.f/k;
 float du=f.y*k,dv=-e.y*k;
 for(int j=y0;j<=y1;++j){
  float u=((x0-a.x)*f.y-(j-a.y)*f.x)*k;
  float v=((j-a.y)*e.x-(x0-a.x)*e.y)*k;
  for(int i=x0;i<=x1;++i,u+=du,v+=dv){
   if(u<-.00003f||v<-.00003f||u+v>1.00003f)continue;
   put(i+j*w,u,v,a.z+u*e.z+v*f.z);
  }
 }
}
constexpr int S=1280;
inline float shade(V p,const float* map,float bias){
 if(p.x<4||p.x>=S-4||p.y<4||p.y>=S-4)return 1.f;
 int ix=int(p.x),iy=int(p.y);
 float x=p.x-ix,y=p.y-iy,z=p.z+bias;
 const float* t=map+iy*S+ix;float v=0;
 for(int j=-1;j<=1;++j)for(int i=-1;i<=1;++i){
  auto q=t+j*S+i;
  float a=(z>=q[0])*(1.f-x)+(z>=q[1])*x;
  float b=(z>=q[S])*(1.f-x)+(z>=q[S+1])*x;
  v+=a*(1.f-y)+b*y;
 }
 return v*(1.f/9.f);
}
struct Surface{
 const Vertex* points;const Face* face;const float* shadow;
 V key,rim,eye;
 float rig;
 inline V eval(int id,float u,float v)const {
  const Face& m=face[id];
  const Vertex &a=points[m.a],&b=points[m.b],&c=points[m.c];
  float f=1-u-v;
  float tx=f*a.x+u*b.x+v*c.x,ty=f*a.y+u*b.y+v*c.y;
  V pos=a.p*f+b.p*u+c.p*v;
  V c0=m.color.read(tx,ty);
  if(m.lod>0)c0=c0*(1-m.lod)+m.coarse.read(tx,ty)*m.lod;
  c0=c0*c0;
  V mr=m.metal.read(tx,ty);float metal=mr.z,rough=max(.34f,mr.y);
  V N=norm(a.n*f+b.n*u+c.n*v);
  V T=a.t*f+b.t*u+c.t*v;
  T=norm(T-N*dot(N,T));
  V B=cross(N,T)*a.sign;
  V normal=m.normal.read(tx,ty);
  V n=norm(N+T*((normal.x-.5f)*1.1f)+B*((normal.y-.5f)*1.1f));
  V view=norm(eye-pos);
  float nv=sat(dot(n,view));
  float nl=sat((dot(n,key)+.115f)*.89686f);
  V sun=a.sun*f+b.sun*u+c.sun*v;
  float shadowValue=shade(sun,shadow,.0027f+.006f*(1.f-nl));
  float light=nl*(.38f+.62f*shadowValue);
  float hemi=sat(.48f+.52f*n.y);
  V ambient=V{.30f,.279f,.256f}*(1-hemi)+V{.61f,.655f,.68f}*hemi;
  V warmth={1.f,.899f,.748f};
  V fill=V{.052f,.089f,.088f}*nv;
  V diffuse=(ambient+warmth*(light*.93f)+fill)*(1.f-.68f*metal);
  V h=norm(view+key);
  float nh=sat(dot(n,h)),vh=sat(dot(view,h));
  float gg=sq(sq(rough)),D=gg/max(.00001f,3.14159f*sq(1.f+nh*nh*(gg-1.f)));
  float k=sq(1.f+rough)*.125f;
  float visibility=1.f/max(.08f,4*(nl*(1-k)+k)*(nv*(1-k)+k));
  float F=fifth(1-vh);
  V specColor=(V{.035f,.035f,.035f}*(1-metal)+c0*metal)*(1-F)+V{1,1,1}*F;
  V spec=specColor*warmth*(light*D*visibility*.71f);
  float r=sat(dot(n,rim));
  float edge=sq(1.f-nv)*r;
  float gloss=sq(sat(dot(norm(rim+view),n)));
  V accent=V{1.f,.745f,.424f}*(.37f*edge+.145f*r*r+(.22f+.28f*metal)*sq(sq(gloss))*r);
  V col=c0*diffuse+spec+accent*(.47f+.53f*sqrtf(c0.x));
  float a1=rig*.53f;
  float grey=dot(col,V{.238f,.619f,.143f});
  col=col*(1-a1)+V{.158f,.305f,.309f}*(grey*a1);
  return col;
 }
};
extern "C" void render(int W,int H,int Q,int n,int nf,const float* vtx,const int* idx,
 const U* albedo,const U* normal,const U* metal,const int* mapSize,const float* params,U* out,U* floor){
 Camera cam(params);
 const V key=norm(vec(params+16)),rim=norm(vec(params+19));
 const V kx=norm(cross(V{0,1,0},key)),ky=cross(key,kx);
 const float sc=S/2.36f;
 int sW=W/3,sH=H/3;
 const bool cast=params[23]>.5f;
 vector<Vertex> v(n);vector<Face> face(nf);
 vector<float> shadow(S*S,-999.f);
 float xmin=W,xmax=0,ymin=H,ymax=0;
 for(int i=0;i<n;++i){
  auto a=vtx+i*12;
  Vertex& t=v[i];t.p=vec(a);t.n=vec(a+3);t.t=vec(a+6);t.sign=a[9];t.x=a[10];t.y=a[11];
  V p=cam.project(t.p);
  xmin=min(xmin,p.x);xmax=max(xmax,p.x);ymin=min(ymin,p.y);ymax=max(ymax,p.y);
  V light=t.p-V{0,.96f,0};
  t.sun={S*.5f+sc*dot(light,kx),S*.5f+sc*dot(light,ky),dot(light,key)};
  t.floor=cam.project(t.p-key*(t.p.y/key.y),1.f/3);
 }
 int ox=max(0,int(xmin)-2),oy=max(0,int(ymin)-2);
 int rx=min(W,int(xmax)+4),ry=min(H,int(ymax)+4);
 if(rx<=ox||ry<=oy)return;
 int w=(rx-ox)*Q,h=(ry-oy)*Q;
 vector<Hit> hits(w*h);
 for(auto& t:v){t.screen=cam.project(t.p,float(Q));t.screen.x-=ox*Q;t.screen.y-=oy*Q;}
 const Tex colorTex{albedo,mapSize[0]},normalTex{normal,mapSize[1]},metalTex{metal,mapSize[2]};
 for(int i=0;i<nf;++i){
  int ai=idx[3*i],bi=idx[3*i+1],ci=idx[3*i+2];
  auto &a=v[ai],&b=v[bi],&c=v[ci];
  V u=b.screen-a.screen,z=c.screen-a.screen;
  float area=fabsf(u.x*z.y-u.y*z.x);
  float uv=fabsf((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x));
  float size=sqrtf(uv/max(.021f,area))*.97f;
  Tex fine=colorTex.level(size);
  float lod=fine.s>8?smooth((size*fine.s-1.f)/.65f):0.f;
  face[i]={ai,bi,ci,fine,normalTex.level(size),metalTex.level(size),fine.level(1.75f/fine.s),lod};
  triangle(a.sun,b.sun,c.sun,S,S,[&](int t,float,float,float depth){shadow[t]=max(shadow[t],depth);});
  if(cast)triangle(a.floor,b.floor,c.floor,sW,sH,[&](int t,float,float,float){floor[t]=255;});
  triangle(a.screen,b.screen,c.screen,w,h,[&](int t,float b1,float c1,float invz){
   if(invz>hits[t].depth)hits[t]={invz,i,b1*b.screen.z/invz,c1*c.screen.z/invz};
  });
 }
 Surface shader{v.data(),face.data(),shadow.data(),key,rim,cam.eye,params[22]};
 for(int j=oy;j<ry;++j)for(int i=ox;i<rx;++i){
  int count=0;V sum={0,0,0};
  for(int y=0;y<Q;++y){
   auto row=hits.data()+((j-oy)*Q+y)*w+(i-ox)*Q;
   for(int x=0;x<Q;++x){
    if(row[x].depth<=0)continue;
    sum=sum+shader.eval(row[x].face,row[x].b,row[x].c);++count;
   }
  }
  if(!count)continue;
  sum=sum*(1.f/count);
  U* q=out+4*(j*W+i);
  q[0]=tone(sum.x);q[1]=tone(sum.y);q[2]=tone(sum.z);q[3]=U((255*count)/(Q*Q));
 }
}
