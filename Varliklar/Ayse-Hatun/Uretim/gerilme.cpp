// Bir önceki duruşa değil, her üçgenin dinlenme boylarına göre ölç.
#include <algorithm>
#include <cmath>
#include <cstdint>
#if defined(__GNUC__) && !defined(__clang__)
#pragma GCC optimize("fp-contract=off")
#endif
struct Vec{double x,y,z;
    Vec operator-(Vec b) const {return {x-b.x,y-b.y,z-b.z};}
    double dot(Vec b) const {return (x*b.x+z*b.z)+y*b.y;}
};
extern "C" void strain_step(int n,int count,const int32_t* f,const double* ref,
    const Vec* positions,double* peak,double* length,double* high,int32_t* at){
    for(int i=0;i<n;i++){
        const Vec* p=positions+count*f[3*i];
        const Vec* q=positions+count*f[3*i+1];
        const Vec* r=positions+count*f[3*i+2];
        const double* g=ref+7*i;
        const double a=g[0],b=g[1],c=g[2],det=g[3];
        auto mx=peak[i],len=length[i];
        for(int k=0;k<count;k++){
            auto u=q[k]-p[k],v=r[k]-p[k];
            double A=u.dot(u),B=u.dot(v),C=v.dot(v);
            double tr=(A*c-2*b*B+a*C)/det,dm=(A*C-B*B)/det;
            double fac=std::sqrt(std::max((tr+std::sqrt(std::max(tr*tr-4*dm,0.)))*.5,0.));
            double ext=std::max({std::sqrt(A)-g[4],std::sqrt(C)-g[5],
                                 std::sqrt(std::max(A+C-2*B,0.))-g[6]});
            mx=std::max(mx,fac);len=std::max(len,ext);
            if(ext>high[k]){high[k]=ext;at[k]=i;}
        }
        peak[i]=mx;length[i]=len;
    }
}
