// Aynı C++ kesişim çekirdeğini kullan. Bir kesit örneğinden kameraya
// uzanan ışın gövde, baş ya da yük yüzeylerinden geçiyorsa o nokta gizlidir.
#include "kesit.cpp"

struct Gorunus {
    Detector& d;
    int n;
    const V* rays;
    double* lens;
    bool tekTaraf;

    bool kapali(const Tree& tree,int ix,V p,V ray,V inv,int a0,int a1)const{
        const auto& node=tree.nodes[ix];
        if(!node.box.ray(p,inv))return false;
        if(node.left>=0)return kapali(tree,node.left,p,ray,inv,a0,a1)||kapali(tree,node.right,p,ray,inv,a0,a1);
        for(int k=node.lo;k<node.hi;++k){
            // Yüzeye çok yakın bir doğrultuda yuvarlama hatası ışının
            // başladığı üçgeni ikinci bir yüz gibi göstermesin.
            if(tree.faces[k]==a0||tree.faces[k]==a1)continue;
            const auto f=d.pts(tree.faces[k]);
            V a=f[1]-f[0], b=f[2]-f[0],q=ray.cross(b),s=p-f[0];
            double det=q.dot(a);
            if(std::abs(det)<1e-15)continue;
            double u=q.dot(s)/det;
            if(u<0||u>1)continue;
            V r=s.cross(a);
            double v=ray.dot(r)/det;
            if(v>=0&&u+v<=1&&r.dot(b)/det>1e-7)return true;
        }
        return false;
    }
    void ornek(int i,int j){
        const int slot=d.role[i]*groups+d.role[j];
        const auto& c=d.report[slot];
        const double before=c.sum;
        const V center=c.center;
        d.pair(i,j);
        if(c.sum==before)return;
        const double delta=c.sum-before;
        const V p=(c.center-center)*(1./delta);
        const auto a=d.pts(i),b=d.pts(j);
        const V normal=(a[1]-a[0]).cross(a[2]-a[0]);
        const V hedef=(b[1]-b[0]).cross(b[2]-b[0]);
        for(int k=0;k<n;++k){
            const V ray=rays[k];
            // Tek taraflı glTF malzemelerinde arka yüzden bakılan bir
            // üçgen kamerada görünmez. Alanı sıfıra yakın izdüşümleri eleme.
            if(tekTaraf&&(normal.dot(ray)<-1e-16||hedef.dot(ray)<-1e-16))continue;
            const V inv={1./ray.x,1./ray.y,1./ray.z};
            if(kapali(d.trees[BodyGroup],0,p,ray,inv,i,j))continue;
            if(kapali(d.trees[ArmGroup],0,p,ray,inv,i,j))continue;
            if(kapali(d.trees[HeadGroup],0,p,ray,inv,i,j))continue;
            lens[slot*n+k]+=delta;
        }
    }
    void tara(const Tree& a,const Tree& b,int i=0,int j=0){
        const auto& x=a.nodes[i];
        const auto& y=b.nodes[j];
        if(!x.box.touches(y.box))return;
        if(x.left>=0&&(y.left<0||x.hi-x.lo>=y.hi-y.lo)){
            tara(a,b,x.left,j);
            tara(a,b,x.right,j);
        }else if(y.left>=0){
            tara(a,b,i,y.left);
            tara(a,b,i,y.right);
        }else{
            for(int u=x.lo;u<x.hi;++u)
                for(int v=y.lo;v<y.hi;++v)ornek(a.faces[u],b.faces[v]);
        }
    }
    void olc(double* out){
        d.report={};
        tara(d.trees[ArmGroup],d.trees[BodyGroup]);
        tara(d.trees[ArmGroup],d.trees[HeadGroup]);
        for(const auto& c:d.report){
            const V size=c.sum>0?c.box.hi-c.box.lo:V{};
            const V mid=c.sum>0?c.center*(1./c.sum):V{};
            *out++=c.sum;*out++=c.count;*out++=c.local;
            *out++=std::max({size.x,size.y,size.z});
            *out++=mid.x;*out++=mid.y;*out++=mid.z;
            out+=4;
        }
    }
};
extern "C" void bak(Detector* d,int count,int joints,const int* ids,const double* weights,
                     const double* mats,double* results,int n,const V* rays,double* lens,int tekTaraf){
    constexpr int rows=groups*groups;
    for(int t=0;t<count;++t){
        d->frame(ids,weights,mats+12*joints*t);
        Gorunus{*d,n,rays,lens+rows*n*t,tekTaraf!=0}.olc(results+11*rows*t);
    }
}
