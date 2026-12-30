// Tek iş parçacığı. Aynı ağın farklı anatomik bölgeleri için gerçek kesişim çizgisi.
// Python dizileri C sıralı, metre, float64 ve int32. Ağacın yapısı bağ pozunda
// oluşturulur. Her yeni karede köşeler ve kutular baştan hesaplanır.
#include <algorithm>
#include <array>
#include <cmath>
#include <limits>
#include <numeric>
#include <vector>

struct V {
    double x,y,z;
    V operator+(V v)const{return {x+v.x,y+v.y,z+v.z};}
    V operator-(V v)const{return {x-v.x,y-v.y,z-v.z};}
    V operator*(double s)const{return {x*s,y*s,z*s};}
    double operator[](int i)const{return i==0?x:i==1?y:z;}
    double dot(V v)const{return x*v.x+y*v.y+z*v.z;}
    V cross(V v)const{return {y*v.z-z*v.y,z*v.x-x*v.z,x*v.y-y*v.x};}
    double norm2()const{return dot(*this);}
    double norm()const{return std::sqrt(norm2());}
};
struct Box {
    V lo={1e9,1e9,1e9}, hi={-1e9,-1e9,-1e9};
    void add(V v){
        lo={std::min(lo.x,v.x),std::min(lo.y,v.y),std::min(lo.z,v.z)};
        hi={std::max(hi.x,v.x),std::max(hi.y,v.y),std::max(hi.z,v.z)};
    }
    bool touches(const Box& b)const{
        return lo.x<=b.hi.x&&hi.x>=b.lo.x&&lo.y<=b.hi.y&&hi.y>=b.lo.y&&lo.z<=b.hi.z&&hi.z>=b.lo.z;
    }
    double gap2(V p)const{
        const V v={std::max({lo.x-p.x,0.,p.x-hi.x}),std::max({lo.y-p.y,0.,p.y-hi.y}),std::max({lo.z-p.z,0.,p.z-hi.z})};
        return v.norm2();
    }
    bool ray(V p,V inv)const{
        double t=0, end=1e6;
        for(int i=0;i<3;++i){
            double a=(lo[i]-p[i])*inv[i],b=(hi[i]-p[i])*inv[i];
            t=std::max(t,std::min(a,b));end=std::min(end,std::max(a,b));
        }
        return t<end+1e-10;
    }
};
using Face=std::array<int,3>;
using Points=std::array<V,3>;
struct Node {
    Box box;
    int lo,hi,left=-1,right=-1;
};
struct Tree {
    std::vector<int> faces;
    std::vector<Node> nodes;
    int make(int lo,int hi,const std::vector<V>& centers){
        int here=nodes.size();nodes.push_back({{},lo,hi});
        if(hi-lo>6){
            Box box;
            for(int i=lo;i<hi;++i)box.add(centers[faces[i]]);
            V s=box.hi-box.lo;
            int k=s.x>s.y?0:1;if(s.z>s[k])k=2;
            auto m=(lo+hi)/2;
            std::nth_element(faces.begin()+lo,faces.begin()+m,faces.begin()+hi,
                [&](int a,int b){return centers[a][k]<centers[b][k];});
            int l=make(lo,m,centers),r=make(m,hi,centers);
            nodes[here].left=l;nodes[here].right=r;
        }
        return here;
    }
    void update(const V* p,const Face* tri){
        for(int i=int(nodes.size())-1;i>=0;--i){
            auto& n=nodes[i]; Box b;
            if(n.left<0){
                for(int j=n.lo;j<n.hi;++j){
                    auto f=tri[faces[j]];
                    b.add(p[f[0]]);b.add(p[f[1]]);b.add(p[f[2]]);
                }
            }else{
                b=nodes[n.left].box;
                b.add(nodes[n.right].box.lo);b.add(nodes[n.right].box.hi);
            }
            n.box=b;
        }
    }
};
struct Part {
    V p[2], bind[2];
    double x[2];
    // İki köşe bir taraftayken üçgeni öbür düzlemle kes.
    void cut(const Points& a,const Points& b,const double* d,V axis){
        auto same=[](double x,double y){return (x<0)==(y<0);};
        int k=same(d[0],d[1])?2:same(d[0],d[2])?1:0;
        for(int i=0;i<2;++i){
            int j=(k+i+1)%3;
            double t=d[k]/(d[k]-d[j]);
            p[i]=a[k]+(a[j]-a[k])*t;bind[i]=b[k]+(b[j]-b[k])*t;
            x[i]=p[i].dot(axis);
        }
    }
    V at(double v,bool rest=false)const{
        auto a=rest?bind:p;
        return a[0]+(a[1]-a[0])*((v-x[0])/(x[1]-x[0]));
    }
};
struct Cut {
    double sum=0,count=0,local=0;
    Box box;
    V center{},target{};
    double highHead=-1;
};
constexpr int groups=12;
enum Role {Head,Torso,Waist,Skirt,LeftHand,LeftForearm,LeftElbow,LeftUpper,
           RightHand,RightForearm,RightElbow,RightUpper};
enum Group {BodyGroup, HeadGroup, ArmGroup, UpperGroup, NumGroups};
static bool straddles(const Points& a,V p,V normal,double* d){
    double eps=normal.norm()*1e-8;
    if(eps<1e-21)return false;
    for(int i=0;i<3;++i)d[i]=(a[i]-p).dot(normal);
    return std::min({d[0],d[1],d[2]}) < -eps && std::max({d[0],d[1],d[2]}) > eps;
}
struct Detector {
    const V* bind;
    const Face* tri;
    const int* role;
    std::vector<V> pos;
    Tree trees[NumGroups];
    std::array<Cut,groups*groups> report;
    const V* guides=nullptr;
    double* tips=nullptr;
    Detector(int nv,int nf,const V* b,const Face* f,const int* r):bind(b),tri(f),role(r),pos(nv){
        std::vector<V> centers(nf);
        for(int i=0;i<nf;++i){
            int a=role[i];
            auto& t=trees[a==Head?HeadGroup:a<LeftHand?BodyGroup:(a==LeftUpper||a==RightUpper)?UpperGroup:ArmGroup];
            auto v=tri[i];
            centers[i]=(b[v[0]]+b[v[1]]+b[v[2]])*(1./3.);
            t.faces.push_back(i);
        }
        for(auto& t:trees)t.make(0,t.faces.size(),centers);
    }
    Points pts(int i,bool rest=false)const{
        auto f=tri[i];auto p=rest?bind:pos.data();
        return {p[f[0]],p[f[1]],p[f[2]]};
    }
    void pair(int i,int j){
        const auto a=pts(i),b=pts(j);
        V n=(a[1]-a[0]).cross(a[2]-a[0]),m=(b[1]-b[0]).cross(b[2]-b[0]);
        double da[3],db[3];
        if(!straddles(a,b[0],m,da)||!straddles(b,a[0],n,db))return;
        V axis=n.cross(m);
        double length=axis.norm();if(length<1e-27)return;
        axis=axis*(1./length);
        Part s,t;s.cut(a,pts(i,true),da,axis);t.cut(b,pts(j,true),db,axis);
        double l=std::max(std::min(s.x[0],s.x[1]),std::min(t.x[0],t.x[1]));
        double h=std::min(std::max(s.x[0],s.x[1]),std::max(t.x[0],t.x[1]));
        if(h-l<1e-6)return; // tek köşe, kenar teması ve sayısal gürültü
        auto& out=report[role[i]*groups+role[j]];
        double v=(l+h)/2;
        // Aynı yüzeyin bitişik dikişleri ve yerel dirsek/boyun kıvrımları
        // bağ pozuna geri taşınan iki malzeme noktasının arasıyla elenir.
        if((s.at(v,true)-t.at(v,true)).norm2()<.02*.02){out.local+=h-l;return;}
        out.sum+=h-l;out.count+=1;
        out.box.add(s.at(l));out.box.add(s.at(h));
        out.center=out.center+s.at(v)*(h-l);
        out.target=out.target+t.at(v,true)*(h-l);
        // Bileğin ötesi ile manşeti, dirseğin arka ucu ile geniş kolu
        // ayırmak için kesitin orta noktasını bağ pozunda sınıflandır.
        if(tips && role[i]>=LeftHand && role[j]>=Torso && role[j]<=Skirt){
            int side=role[i]>=RightHand;
            int part=role[i]-LeftHand-4*side;
            V p=s.at(v,true);
            const V* g=guides+4*side; // bilek, önkol yönü, dirsek, kol yönü
            bool hand=part==0 && (p-g[0]).dot(g[1])>.025;
            bool elbow=part==2 && std::abs((p-g[2]).dot(g[3]))<.032 && p.z<g[2].z-.018;
            if(hand||elbow){
                int k=((side*2+int(elbow))*3+role[j]-Torso)*2;
                tips[k]+=h-l;
                tips[k+1]+=1;
            }
        }
        if(role[i]==Head || role[j]==Head){
            auto& head=role[i]==Head?s:t;
            out.highHead=std::max({out.highHead,head.at(l,true).y,head.at(h,true).y});
        }
    }
    void collide(const Tree& a,const Tree& b,int ia=0,int ib=0){
        auto& x=a.nodes[ia];auto& y=b.nodes[ib];
        if(!x.box.touches(y.box))return;
        if(x.left>=0 && (y.left<0 || x.hi-x.lo>=y.hi-y.lo)){
            collide(a,b,x.left,ib);collide(a,b,x.right,ib);
        }else if(y.left>=0){
            collide(a,b,ia,y.left);collide(a,b,ia,y.right);
        }else{
            for(int i=x.lo;i<x.hi;++i)for(int j=y.lo;j<y.hi;++j)pair(a.faces[i],b.faces[j]);
        }
    }
    void frame(const int* joints,const double* weights,const double* mats){
        for(int i=0;i<int(pos.size());++i){
            V b=bind[i],p{};
            for(int k=i*4;k<i*4+4;++k){
                double w=weights[k];if(w==0)continue;
                auto m=mats+joints[k]*12;
                p=p+V{m[0]*b.x+m[1]*b.y+m[2]*b.z+m[3],
                      m[4]*b.x+m[5]*b.y+m[6]*b.z+m[7],
                      m[8]*b.x+m[9]*b.y+m[10]*b.z+m[11]}*w;
            }
            pos[i]=p;
        }
        for(auto& t:trees)t.update(pos.data(),tri);
    }
    // Yüzeyin iç tarafı için iki bağımsız kanıt. En yakın üçgenin dış
    // normali ile beş farklı ışının tek/çift geçişi birlikte değerlendirilir.
    int hits(const Tree& tree,int ix,V p,V dir,V inv)const{
        auto& n=tree.nodes[ix];
        if(!n.box.ray(p,inv))return 0;
        if(n.left>=0)return hits(tree,n.left,p,dir,inv)+hits(tree,n.right,p,dir,inv);
        int count=0;
        for(int k=n.lo;k<n.hi;++k){
            auto f=pts(tree.faces[k]);
            V a=f[1]-f[0], b=f[2]-f[0],q=dir.cross(b),s=p-f[0];
            double det=q.dot(a);if(std::abs(det)<1e-15)continue;
            double u=q.dot(s)/det;if(u<0||u>1)continue;
            V r=s.cross(a);
            double v=r.dot(dir)/det;
            if(v>=0&&u+v<=1&&r.dot(b)/det>1e-8)++count;
        }
        return count;
    }
    struct Nearby {
        double dist2=1e9,cosine=0;
        int id=-1;
        V delta{};
    };
    static V closest(const Points& f,V p,V normal){
        // En yakın nokta üçgenin içinde veya üç kenardan birindedir.
        V e=f[1]-f[0], v=f[2]-f[0], w=p-f[0];
        double a=w.cross(v).dot(normal),b=e.cross(w).dot(normal);
        if(a>=0 && b>=0 && a+b<=normal.norm2())
            return normal*(-normal.dot(w)/normal.norm2());
        V delta{};double dist2=1e9;
        for(int j=0;j<3;++j){
            V u=f[(j+1)%3]-f[j], sag=f[j]-p;
            V dist=sag+u*std::clamp(-sag.dot(u)/u.norm2(),0.,1.);
            if(dist.norm2()<dist2){dist2=dist.norm2();delta=dist;}
        }
        return delta;
    }
    void nearest(const Tree& tree,int ix,V p,Nearby& best)const{
        auto& n=tree.nodes[ix];
        if(n.left<0){
            for(int i=n.lo;i<n.hi;++i){
                int id=tree.faces[i];auto f=pts(id);
                V normal=(f[1]-f[0]).cross(f[2]-f[0]);
                if(normal.norm2()<1e-26)continue;
                V delta=closest(f,p,normal);
                if(delta.norm2()<best.dist2){
                    best.dist2=delta.norm2();best.id=id;best.delta=delta;
                    best.cosine=delta.dot(normal)/std::max(1e-20,std::sqrt(normal.norm2()*best.dist2));
                }
            }
        }else{
            int a=n.left,b=n.right;
            double x=tree.nodes[a].box.gap2(p),y=tree.nodes[b].box.gap2(p);
            if(x>y){std::swap(x,y);std::swap(a,b);}
            if(x<best.dist2)nearest(tree,a,p,best);
            if(y<best.dist2)nearest(tree,b,p,best);
        }
    }
    void probe(int target,int count,const int* ids,double* out)const{
        // Baş-boyun ve koltuk altı kesiklerinin yanılgısını azaltmak için
        // yataya yakın, birbirinden farklı ışınlar. Kapalı hacim varsayılmaz.
        const V rays[5]={{.961,.059,.277},{-.19,-.021,.982},{-.994,.032,.106},
                         {-.486,-.078,-.875},{.713,.013,-.701}};
        const auto& tree=trees[target];
        for(int k=0;k<count;++k){
            V p=pos[ids[k]];Nearby best;nearest(tree,0,p,best);
            int vote=0;
            if(best.id>=0&&best.cosine>.2){
                for(auto d:rays)vote+=hits(tree,0,p,d,{1./d.x,1./d.y,1./d.z})%2;
            }
            *out++=std::sqrt(best.dist2);*out++=best.cosine;*out++=vote;
            *out++=best.id<0?-1:role[best.id];
            *out++=best.delta.x;*out++=best.delta.y;*out++=best.delta.z;
            *out++=p.x;*out++=p.y;*out++=p.z;
        }
    }
    void measure(double* out){
        report={};
        collide(trees[ArmGroup],trees[BodyGroup]);
        collide(trees[HeadGroup],trees[BodyGroup]);
        collide(trees[ArmGroup],trees[HeadGroup]);
        collide(trees[UpperGroup],trees[HeadGroup]);
        for(const auto& c:report){
            V s=c.sum>0?c.box.hi-c.box.lo:V{};
            V center=c.sum>0?c.center*(1./c.sum):V{};
            *out++=c.sum;*out++=c.count;*out++=c.local;
            *out++=std::max({s.x,s.y,s.z});
            *out++=center.x;*out++=center.y;*out++=center.z;
            V target=c.sum>0?c.target*(1./c.sum):V{};
            *out++=target.x;*out++=target.y;*out++=target.z;
            *out++=c.highHead;
        }
    }
};
extern "C" Detector* start(int nv,int nf,const V* p,const Face* t,const int* r){
    return new Detector(nv,nf,p,t,r);
}
extern "C" void finish(Detector* d){delete d;}
extern "C" void depth(Detector* d,const int* joints,const double* w,const double* mat,int target,int n,const int* ids,double* out){
    d->frame(joints,w,mat);
    d->probe(target,n,ids,out);
}
extern "C" void scan(Detector* d,int frames,int bones,const int* ids,const double* w,const double* mat,double* out){
    for(int i=0;i<frames;++i){
        d->frame(ids,w,mat+i*bones*12);
        d->measure(out+i*groups*groups*11);
    }
}
extern "C" void details(Detector* d,int frames,int bones,const int* ids,const double* w,const double* mat,double* out,const V* guides,double* tips){
    d->guides=guides;
    for(int i=0;i<frames;++i){
        d->tips=tips+i*4*3*2;
        d->frame(ids,w,mat+i*bones*12);
        d->measure(out+i*groups*groups*11);
    }
    d->guides=nullptr;d->tips=nullptr;
}
