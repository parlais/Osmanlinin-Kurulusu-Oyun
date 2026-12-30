// Kesit ölçeriyle her omuz için en küçük serbest açıyı ara.
// Karma ağırlıklarda dönmeyi yalnız ilgili eklemlerin payına uygula.
// Son denetim iki kol birden hareketliyken tam LBS ve Detector.scan kullanır.
#include "kesit.cpp"

struct Hand {
    Tree tree;
    std::vector<int> ids;
    std::vector<V> base, relative;
    std::vector<int> dirty;
    int group;
    void prepare(const Detector& d,int g,const int* joints,const double* weights,const int* branch) {
        group=g;
        std::vector<V> centers;
        for(int i:d.trees[ArmGroup].faces)if(d.role[i]==g) {
            auto f=d.tri[i];tree.faces.push_back(i);
            for(int id:f)ids.push_back(id);
            if(i>=int(centers.size()))centers.resize(i+1);
            centers[i]=(d.bind[f[0]]+d.bind[f[1]]+d.bind[f[2]])*(1./3.);
        }
        tree.make(0,tree.faces.size(),centers);
        // Omuzdan etkilenebilen giysi düğümlerini yapraklardan köke doğru sırala.
        const Tree& body=d.trees[BodyGroup];
        std::vector<bool> changes(d.pos.size(),false),moved(body.nodes.size(),false);
        for(int i=0;i<int(changes.size());++i)
            for(int k=4*i;k<4*i+4;++k)
                if(weights[k]>0 && branch[joints[k]])changes[i]=true;
        for(int i=int(body.nodes.size())-1;i>=0;--i){
            auto& x=body.nodes[i];
            if(x.left<0){
                for(int j=x.lo;j<x.hi;++j)
                    for(int id:d.tri[body.faces[j]])if(changes[id]){
                        ids.push_back(id);
                        moved[i]=true;
                    }
            }else moved[i]=moved[x.left]||moved[x.right];
            if(moved[i])dirty.push_back(i);
        }
        std::sort(ids.begin(),ids.end());
        ids.erase(std::unique(ids.begin(),ids.end()),ids.end());
        base.resize(ids.size());relative.resize(ids.size());
    }
    void update(Detector& d) const {
        Tree& body=d.trees[BodyGroup];
        for(int i:dirty){
            auto& x=body.nodes[i]; Box box;
            if(x.left<0){
                for(int j=x.lo;j<x.hi;++j)
                    for(int id:d.tri[body.faces[j]])box.add(d.pos[id]);
            }else{
                box=body.nodes[x.left].box;
                box.add(body.nodes[x.right].box.lo);box.add(body.nodes[x.right].box.hi);
            }
            x.box=box;
        }
    }
    void load(const Detector& d,V pivot,const int* joints,const double* weights,const double* mat,const int* branch){
        for(int k=0;k<int(ids.size());++k){
            int id=ids[k];
            base[k]=d.pos[id];
            V b=d.bind[id],p{};
            for(int j=id*4;j<id*4+4;++j)if(weights[j] && branch[joints[j]]){
                auto m=mat+joints[j]*12;
                p.x+=(m[0]*b.x+m[1]*b.y+m[2]*b.z+m[3]-pivot.x)*weights[j];
                p.y+=(m[4]*b.x+m[5]*b.y+m[6]*b.z+m[7]-pivot.y)*weights[j];
            }
            relative[k]=p;
        }
    }
    void restore(Detector& d){
        for(int k=0;k<int(ids.size());++k)d.pos[ids[k]]=base[k];
        update(d);
    }
    bool first(Detector& d,int ia=0,int ib=0) const {
        const Tree& body=d.trees[BodyGroup];
        auto& x=tree.nodes[ia];auto& y=body.nodes[ib];
        if(!x.box.touches(y.box))return false;
        if(x.left>=0 && (y.left<0 || x.hi-x.lo>=y.hi-y.lo))
            return first(d,x.left,ib)||first(d,x.right,ib);
        if(y.left>=0)return first(d,ia,y.left)||first(d,ia,y.right);
        for(int i=x.lo;i<x.hi;++i)for(int j=y.lo;j<y.hi;++j){
            const int f=body.faces[j];
            d.pair(tree.faces[i],f);
            auto& row=d.report[group*groups+d.role[f]];
            if(row.sum>0){row={};return true;}
        }
        return false;
    }
    bool touches(Detector& d,double degrees,const int* sample,int n) {
        double rad=degrees*(group==LeftHand?1:-1)*.017453292519943295;
        double c=std::cos(rad),s=std::sin(rad);
        for(int k=0;k<int(ids.size());++k){
            V p=relative[k];
            d.pos[ids[k]]=base[k]+V{(c-1)*p.x-s*p.y,s*p.x+(c-1)*p.y,0};
        }
        update(d);
        tree.update(d.pos.data(),d.tri);
        if(first(d))return true;
        // Örtünün altında tamamen kaybolan el, dış yüzeyi kesmeyebilir.
        // Beş farklı ışın ve en yakın üçgen normalini kesit çıkmadığında kullan.
        int inside=0;
        for(int k=0;k<n;++k){
            double v[10];d.probe(BodyGroup,1,sample+k,v);
            if(v[0]>.002 && v[1]>.2 && v[2]>=4)inside++;
        }
        return n>0 && inside*2>=n;
    }
    double bound(Detector& d,const int* sample,int n,double cap) {
        if(!touches(d,0,sample,n))return 0.;
        double lo=0,hi=.5;
        while(touches(d,hi,sample,n)) {
            if(hi>=cap)return -1.;
            lo=hi;hi=std::min(cap,hi+1.);
        }
        while(hi-lo>1./64.) {
            double mid=(lo+hi)*.5;
            if(touches(d,mid,sample,n))lo=mid;
            else hi=mid;
        }
        return hi;
    }
};
extern "C" void estimate(int nv,int nf,const V* vertices,const Face* faces,const int* roles,
                        int frames,int bones,const int* joints,const double* weights,
                        const double* mats,const V* pivots,const int* active,
                        const int* samples,const int* branches,int n,double cap,double* output) {
    Detector d(nv,nf,vertices,faces,roles);
    Hand hand[2];
    hand[0].prepare(d,LeftHand,joints,weights,branches);
    hand[1].prepare(d,RightHand,joints,weights,branches+bones);
    // Arama için yalnız giysi ağacını her anahtarda bir kez güncelle.
    for(int g=1;g<NumGroups;++g)d.trees[g]={};
    for(int k=0;k<frames;++k) {
        if(!active[2*k]&&!active[2*k+1])continue;
        d.frame(joints,weights,mats+k*bones*12);
        for(int i=0;i<2;i++){
            int q=2*k+i;
            if(!active[q])continue;
            hand[i].load(d,pivots[q],joints,weights,mats+k*bones*12,branches+i*bones);
            output[q]=hand[i].bound(d,samples+i*n,n,cap);
            if(i==0 && active[q+1])hand[i].restore(d);
        }
    }
}
