// Seçilmiş pozlarda fazla açılan kumaş dikişleri için dört kemikli
// kısıt çözümü. Aynı konumdaki UV kopyaları tek örnek olarak gelir.
#include <cstdio>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cassert>
#include <cstdint>
#include <array>
using namespace std;
template<class T> vector<T> get(unsigned n){vector<T> v(n);assert(fread(v.data(),sizeof(T),n,stdin)==n);return v;}
struct V{
 float x,y,z;
 V operator+(V b) const {return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b) const {return {x-b.x,y-b.y,z-b.z};}
 V operator*(float k)const{return {x*k,y*k,z*k};}
 float sq()const{return x*x+y*y+z*z;}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
};
struct Basis{float x[3][4]; V map(V a)const{
 V b;float* p=&b.x;
 for(int i=0;i<3;i++)p[i]=a.x*x[i][0]+a.y*x[i][1]+a.z*x[i][2]+x[i][3];return b;
}};
struct Edge{unsigned a,b;};
using J=array<uint8_t,4>;using W=array<float,4>;
int main(){
 auto config=get<unsigned>(6);unsigned n=config[0],m=config[1],nf=config[2],nj=config[3],loops=config[4],seed=config[5];
 auto p=get<V>(n);auto edges=get<Edge>(m);auto pose=get<Basis>(nf*nj);auto j=get<J>(n);
 auto w=get<W>(n),ref=w;
 vector<V> pred(nf*n);
 vector<bool> same(n);
 vector<float> bound(m);
 for(unsigned i=0;i<m;i++){
   auto e=edges[i];float len=sqrtf((p[e.a]-p[e.b]).sq());
   bound[i]=min(1.32f*len+.0018f,len+.013f);
 }
 auto project=[&](unsigned i,unsigned f){
    auto a=w[i];auto s=j[i];auto b=pose.data()+f*nj;
    V v=b[s[0]].map(p[i])*a[0];
    for(int k=1;k<4;k++)if(a[k]>0)v=v+b[s[k]].map(p[i])*a[k];
    return v;
 };
 auto update=[&](unsigned i){for(unsigned f=0;f<nf;f++)pred[nf*i+f]=project(i,f);};
 for(unsigned i=0;i<n;i++)update(i);
 vector<int> set;
 int changes=0;
 for(unsigned t=0;t<loops;t++){
    if(t%10==0)set.clear();
    bool full=t%10==0;
    unsigned num=full?m:set.size();
    changes=0;float mx=0;
    for(unsigned l=0;l<num;l++){
     unsigned a=(t%2?num-1-l:l);
     unsigned q=full?a:set[a];
     auto e=edges[q];unsigned x=e.a,y=e.b;
     V *pa=&pred[nf*x],*pb=&pred[nf*y];
     int f=0;float len=0;
     for(unsigned k=0;k<nf;k++){float sq=(pa[k]-pb[k]).sq();if(sq>len){len=sq;f=k;}}
     if(full&&len>bound[q]*bound[q]*.71f)set.push_back(q);
     if(len<=bound[q]*bound[q])continue;
     len=sqrtf(len);float excess=len-bound[q];mx=max(mx,excess);
     if(excess<.00012f)continue;
     V normal=(pa[f]-pb[f])*(1.f/len);
     auto gradient=[&](unsigned i,float sign){
       W g{};array<bool,4> use;
       for(int k=0;k<4;k++){
         g[k]=sign*normal.dot(pose[nj*f+j[i][k]].map(p[i])-pred[nf*i+f]);
         use[k]=(ref[i][k]>0);
       }
       for(int r=0;r<4;r++){
         int count=0;float sum=0;
         for(int k=0;k<4;k++)if(use[k]){count++;sum+=g[k];}
         if(!count)return W{};
         bool stop=true;
         for(int k=0;k<4;k++){
            if(!use[k]){g[k]=0;continue;}
            g[k]-=sum/count;
            if(w[i][k]<.00005f&&g[k]>0){use[k]=false;g[k]=0;stop=false;}
         }
         if(stop)break;
       }
       return g;
     };
     W u=gradient(x,1),v=gradient(y,-1);
     float scale=0;
     for(int k=0;k<4;k++)scale+=u[k]*u[k]+v[k]*v[k];
     if(scale<.0000005f)continue;
     float step=.71f*excess/(scale+.0005f);
     auto shift=[&](unsigned i,W grad){
       float sum=0;
       for(int k=0;k<4;k++){
         w[i][k]=clamp(w[i][k]-grad[k]*step,max(0.f,ref[i][k]-.27f),min(1.f,ref[i][k]+.27f));
         sum+=w[i][k];
       }
       if(sum<.01f)w[i]=ref[i];
       else for(auto& value:w[i])value/=sum;
       update(i);
     };
     ++changes;shift(x,u);shift(y,v);
    }
    if(t==0||t==loops-1)fprintf(stderr,"Dikiş %d, dağıtılan %d, sınır fazlası %.2f mm\n",int(t),changes,mx*1000);
    if(changes==0&&full)break;
 }
 fwrite(w.data(),sizeof(W),n,stdout);
}
