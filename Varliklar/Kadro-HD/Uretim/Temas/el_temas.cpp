// Bir elin bağ pozundaki anatomik bölgeleri sabit kalır.
// Aynı eşiği kullanan yüzeyler, ortak UV kenarı veya salt temas sayılmaz.
#include "kesit.cpp"
namespace fingertest {
constexpr int groups=33, fields=11;
using Values=std::array<double,fields>;
using Record=std::array<Values,groups>;
struct Hand {
    const int nv,nf;
    const V* bind;
    const Face* face;
    const int* flag;
    std::vector<V> pos,normal;
    std::vector<Box> boxes;
    std::vector<double> eps;
    Tree tree;
    Record* result;
    Hand(int n,int f,const V* p,const Face* g,const int* ids):
        nv(n),nf(f),bind(p),face(g),flag(ids),pos(n),normal(f),boxes(f),eps(f){
        std::vector<V> centers(nf);
        tree.faces.resize(nf);tree.nodes.reserve(nf);
        for(int i=0;i<nf;++i){
            const auto& t=face[i];
            centers[i]=(p[t[0]]+p[t[1]]+p[t[2]])*(1./3.);
            tree.faces[i]=i;
        }
        tree.make(0,nf,centers);
    }
    void update(const int* j,const double* w,const double* mat){
        for(int i=0;i<nv;++i){
            V q=bind[i],v{};
            for(int k=4*i;k<4*i+4;++k){
                double weight=w[k];if(weight==0.)continue;
                const double* a=mat+12*j[k];
                auto row=[&](int n){return a[n]*q.x+a[n+1]*q.y+a[n+2]*q.z+a[n+3];};
                v=v+V{row(0),row(4),row(8)}*weight;
            }
            pos[i]=v;
        }
        for(int i=0;i<nf;++i){
            const Face& t=face[i];const V a=pos[t[0]],b=pos[t[1]],c=pos[t[2]];
            Box box;box.add(a);box.add(b);box.add(c);
            boxes[i]=box;
            normal[i]=(b-a).cross(c-a);
            eps[i]=normal[i].norm()*1.e-8;
        }
        for(int i=int(tree.nodes.size())-1;i>=0;--i){
            Node& n=tree.nodes[i];
            Box b;
            if(n.left<0){
                for(int j=n.lo;j<n.hi;++j){
                    const auto& q=boxes[tree.faces[j]];
                    b.add(q.lo);b.add(q.hi);
                }
            }else{
                b=tree.nodes[n.left].box;
                b.add(tree.nodes[n.right].box.lo);b.add(tree.nodes[n.right].box.hi);
            }
            n.box=b;
        }
    }
    static bool cutcheck(const Points& t,V center,V n,double eps,double* d){
        if(eps<1.e-21)return false;
        d[0]=(t[0]-center).dot(n);d[1]=(t[1]-center).dot(n);d[2]=(t[2]-center).dot(n);
        return std::min({d[0],d[1],d[2]}) < -eps && std::max({d[0],d[1],d[2]}) > eps;
    }
    Points tri(int i,const V* p)const{
        const auto& q=face[i];
        return {p[q[0]],p[q[1]],p[q[2]]};
    }
    void inspect(int i,int j){
        const auto a=tri(i,pos.data()),b=tri(j,pos.data());
        V n=normal[i],m=normal[j];
        double da[3],db[3];
        if(!cutcheck(b,a[0],n,eps[i],db)||!cutcheck(a,b[0],m,eps[j],da))return;
        V axis=n.cross(m);
        double length=axis.norm();if(length<1.e-27)return;
        axis=axis*(1./length);
        Part s,t;
        s.cut(a,tri(i,bind),da,axis);
        t.cut(b,tri(j,bind),db,axis);
        double lo=std::max(std::min(s.x[0],s.x[1]),std::min(t.x[0],t.x[1]));
        double hi=std::min(std::max(s.x[0],s.x[1]),std::max(t.x[0],t.x[1]));
        if(hi-lo<1.e-7)return;
        const double len=(hi-lo)*1000.,center=.5*(lo+hi);
        V q=s.at(center,true)*1000.,r=t.at(center,true)*1000.;
        double gap=(q-r).norm();
        const int x=flag[i],y=flag[j];
        int p=x&7,h=y&7;
        if(p>h){std::swap(p,h);std::swap(q,r);}
        auto add=[&](int k){
            auto& z=(*result)[k];
            z[0]+=1.;z[1]+=len;z[2]=std::max(z[2],gap);
            if(len>z[3]){
                z[3]=len;z[4]=q.x;z[5]=q.y;z[6]=q.z;z[7]=r.x;z[8]=r.y;z[9]=r.z;
            }
            if(gap>=5.)z[10]+=len;
        };
        add(6*p-(p*(p-1))/2+h-p);
        for(int k=0;k<5;k++)if((x|y)&(8<<k))add(21+k);
        add(26+p);if(h!=p)add(26+h);
        add(32);
    }
    void walk(int a,int b){
        const auto& x=tree.nodes[a];const auto& y=tree.nodes[b];
        if(a!=b&&!x.box.touches(y.box))return;
        if(a==b&&x.left>=0){
            walk(x.left,x.left);walk(x.left,x.right);walk(x.right,x.right);return;
        }
        if(x.left<0&&y.left<0){
            for(int l=x.lo;l<x.hi;++l){
                int i=tree.faces[l];
                for(int h=a==b?l+1:y.lo;h<y.hi;++h){
                    int j=tree.faces[h];
                    if(boxes[i].touches(boxes[j]))inspect(i,j);
                }
            }
        }else if(x.left>=0&&(y.left<0||x.hi-x.lo>=y.hi-y.lo)){
            walk(x.left,b);walk(x.right,b);
        }else{
            walk(a,y.left);walk(a,y.right);
        }
    }
};
extern "C" void inspect_hand(int nv,int nf,const V* bind,const Face* f,const int* label,
    const int* j,const double* w,int joints,int frames,const double* mat,Record* out){
    Hand hand(nv,nf,bind,f,label);
    for(int i=0;i<frames;++i){
        hand.update(j,w,mat+i*joints*12);
        hand.result=out+i;
        hand.walk(0,0);
    }
}
}
