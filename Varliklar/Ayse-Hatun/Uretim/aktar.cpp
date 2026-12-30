// Ayrıntılı Tripo yüzeyinde her köşeyi hareketli yüzeyin en yakın
// üçgenine izdüşür. Dört kemik sınırını, aynı köşedeki UV dikişlerini ve
// tüm bağlantıları korumak için pozisyon üzerinden eşleştir.
#include <cmath>
#include <cstdio>
#include <vector>
#include <algorithm>
#include <array>
#include <cstdint>
#include <cassert>
using namespace std;
struct P{
 float x,y,z;
 float operator[](int i) const{return i==0?x:i==1?y:z;}
 P operator+(P v)const{return {x+v.x,y+v.y,z+v.z};}
 P operator-(P v)const{return {x-v.x,y-v.y,z-v.z};}
 P operator*(float v)const{return {x*v,y*v,z*v};}
 float dot(P v)const{return x*v.x+y*v.y+z*v.z;}
 float mag2()const{return x*x+y*y+z*z;}
};
using F=array<unsigned,3>;using W=array<float,4>;using J=array<uint8_t,4>;
struct Box{
 P lo={999,999,999},hi={-999,-999,-999};
 int first=0,last=0,left=0,right=0;
 void add(P p){lo={min(lo.x,p.x),min(lo.y,p.y),min(lo.z,p.z)};hi={max(hi.x,p.x),max(hi.y,p.y),max(hi.z,p.z)};}
 float dist(P p)const{
  P d={max(0.f,max(lo.x-p.x,p.x-hi.x)),max(0.f,max(lo.y-p.y,p.y-hi.y)),max(0.f,max(lo.z-p.z,p.z-hi.z))};return d.mag2();
 }
};
vector<P> pos;vector<F> faces;vector<Box> tree;
int build(int first,int end){
 int i=int(tree.size());tree.emplace_back();
 Box b;b.first=first;b.last=end;
 for(int j=first;j<end;j++)for(auto v:faces[j])b.add(pos[v]);
 if(end-first>10){
   P r=b.hi-b.lo;int k=r.x>=r.y&&r.x>=r.z?0:r.y>=r.z?1:2;
   auto center=[&](F const &t){return pos[t[0]][k]+pos[t[1]][k]+pos[t[2]][k];};
   int sep=(first+end)/2;
   nth_element(faces.begin()+first,faces.begin()+sep,faces.begin()+end,[&](F a,F b){return center(a)<center(b);});
   b.left=build(first,sep);b.right=build(sep,end);
 }
 tree[i]=b;return i;
}
struct Hit{
 P p;float best=1e10f;F tri;float weights[3];
 void test(F f){
   P a=pos[f[0]],b=pos[f[1]],c=pos[f[2]],e=b-a,h=c-a;
   P v=p-a;
   float ee=e.dot(e),eh=e.dot(h),hh=h.dot(h),ve=v.dot(e),vh=v.dot(h);
   float d=ee*hh-eh*eh;
   auto check=[&](float j,float k){
     float r=(v-e*j-h*k).mag2();
     if(r<best){best=r;tri=f;weights[0]=1-j-k;weights[1]=j;weights[2]=k;}
   };
   if(d>1e-23f){
    float j=(ve*hh-vh*eh)/d,k=(vh*ee-ve*eh)/d;
    if(j>=0&&k>=0&&j+k<=1){check(j,k);return;}
   }
   check(clamp(ve/max(ee,1e-25f),0.f,1.f),0);check(0,clamp(vh/max(hh,1e-25f),0.f,1.f));
   P line=h-e;float k=clamp((p-b).dot(line)/max(line.mag2(),1e-25f),0.f,1.f);check(1.f-k,k);
 }
 void visit(int i){
   auto& n=tree[i];
   if(n.left==0){for(int j=n.first;j<n.last;j++)test(faces[j]);return;}
   int a=n.left,b=n.right;float x=tree[a].dist(p),y=tree[b].dist(p);
   if(x>y){swap(a,b);swap(x,y);}
   if(x<=best)visit(a);
   if(y<=best)visit(b);
 }
};
template<class T>vector<T> read(unsigned n){
 vector<T> v(n);assert(fread(v.data(),sizeof(T),n,stdin)==n);return v;
}
int main(){
 auto cfg=read<unsigned>(3);unsigned old=cfg[0],nf=cfg[1],n=cfg[2];
 pos=read<P>(old);faces=read<F>(nf);auto j=read<J>(old);auto w=read<W>(old);auto query=read<P>(n);
 build(0,nf);
 vector<J> oj(n);vector<W> ow(n);vector<float> dist(n);
 #pragma omp parallel for num_threads(2) schedule(static)
 for(unsigned i=0;i<n;i++){
    Hit best;best.p=query[i];best.visit(0);dist[i]=sqrtf(best.best);
    unsigned char keys[12];float v[12]={};int m=0;
    for(int c=0;c<3;c++){
      int k=best.tri[c];
      for(int x=0;x<4;x++){
        float s=best.weights[c]*w[k][x];if(s<=0)continue;
        int h=0;while(h<m&&keys[h]!=j[k][x])h++;
        if(h==m)keys[m++]=j[k][x];
        v[h]+=s;
      }
    }
    float sum=0;
    for(int r=0;r<4&&r<m;r++){
       int top=r;for(int a=r+1;a<m;a++)if(v[a]>v[top])top=a;
       swap(v[r],v[top]);swap(keys[r],keys[top]);
       if(v[r]>1e-6f){oj[i][r]=keys[r];ow[i][r]=v[r];sum+=v[r];}
    }
    for(int r=0;r<4;r++)ow[i][r]/=sum;
 }
 fwrite(oj.data(),sizeof(J),n,stdout);fwrite(ow.data(),sizeof(W),n,stdout);fwrite(dist.data(),sizeof(float),n,stdout);
}
