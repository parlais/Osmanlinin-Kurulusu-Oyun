// Tek kamerada bütün üçgenleri ortak derinlik ve gölge tamponuna işler.
#include "ciz.cpp"

struct Mesh {
    int n, nf;
    const float *vtx;
    const int *idx;
    const U *color, *normal, *metal;
    const int *mapSize;
};

extern "C" void batch(int W,int H,int Q,int count,const Mesh* parts,
                      const float* params,const float* soles,U* out){
    Camera cam(params);
    V key=norm(vec(params+16)), rim=norm(vec(params+19));
    const V kx=norm(cross(V{0,1,0},key)),ky=cross(key,kx);
    const float sc=S/2.34f;
    auto sun=[&](V p){
        V q=p-V{0,.94f,0};
        return V{S*.5f+sc*dot(q,kx),S*.5f+sc*dot(q,ky),dot(q,key)};
    };
    int n=0,nf=0;
    for(int k=0;k<count;k++){n+=parts[k].n;nf+=parts[k].nf;}
    vector<Vertex> v(n);vector<Face> f(nf);
    vector<float> shadow(S*S,-999.f);
    int w=W*Q,h=H*Q,offset=0,face=0;
    vector<Hit> hits(w*h);
    for(int k=0;k<count;k++){
        const Mesh &m=parts[k];
        for(int i=0;i<m.n;i++){
            const float *p=m.vtx+12*i;
            Vertex &a=v[offset+i];
            a.p=vec(p);a.n=vec(p+3);a.t=vec(p+6);
            a.sign=p[9];a.x=p[10];a.y=p[11];
            a.screen=cam.project(a.p,float(Q));
            a.sun=sun(a.p);
        }
        const Tex color{m.color,m.mapSize[0]},normal{m.normal,m.mapSize[1]},metal{m.metal,m.mapSize[2]};
        for(int i=0;i<m.nf;i++,face++){
            int ai=m.idx[3*i]+offset,bi=m.idx[3*i+1]+offset,ci=m.idx[3*i+2]+offset;
            const auto &a=v[ai],&b=v[bi],&c=v[ci];
            V u=b.screen-a.screen,z=c.screen-a.screen;
            float area=fabsf(u.x*z.y-u.y*z.x);
            float uv=fabsf((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x));
            float unit=sqrtf(uv/max(.021f,area))*.97f;
            Tex fine=color.level(unit);
            float lod=fine.s>8?smooth((unit*fine.s-1.f)/.65f):0.f;
            f[face]={ai,bi,ci,fine,normal.level(unit),metal.level(unit),fine.level(1.75f/fine.s),lod};
            triangle(a.sun,b.sun,c.sun,S,S,[&](int t,float,float,float depth){shadow[t]=max(shadow[t],depth);});
            triangle(a.screen,b.screen,c.screen,w,h,[&](int t,float rb,float rc,float iz){
                if(iz>hits[t].depth)hits[t]={iz,face,rb*b.screen.z/iz,rc*c.screen.z/iz};
            });
        }
        offset+=m.n;
    }
    Surface surface{v.data(),f.data(),shadow.data(),key,rim,cam.eye,0.f};
    for(int y=0;y<H;y++)for(int x=0;x<W;x++){
        float u=(x+.5f)/W,vv=(y+.5f)/H;
        float fall=sat(1.05f-.48f*(sq(u-.47f)+sq(vv-.31f))-.2f*vv);
        V bg=V{.68f,.665f,.556f}*(1.f-fall)+V{.93f,.916f,.864f}*fall;
        V ray=(cam.r*(x+.5f-cam.cx)+cam.u*(cam.cy-y-.5f))*(1.f/cam.f)-cam.v;
        if(params[23]>.5f&&ray.y<-.00001f){
            V point=cam.eye-ray*(cam.eye.y/ray.y);
            float near=expf(-(sq(point.x/.49f)+sq(point.z/.27f)));
            float shadow=sat(.24f*near);
            for(int foot=0;foot<2;foot++){
                const float* f=soles+6*foot;
                float dx=point.x-f[0],dz=point.z-f[1],height=max(0.f,f[2]);
                float r=dx*dx*f[3]+2*dx*dz*f[4]+dz*dz*f[5];
                shadow+=.62f*expf(-r-13.f*height);
            }
            bg=bg*(1.f-min(.8f,shadow));
        }
        V result={0,0,0};
        for(int i=0;i<Q;i++)for(int j=0;j<Q;j++){
            const auto &p=hits[(y*Q+i)*w+(x*Q+j)];
            result=result+(p.depth>0?surface.eval(p.face,p.b,p.c):bg);
        }
        result=result*(1.f/float(Q*Q));
        U *px=out+3*(y*W+x);
        px[0]=tone(result.x);px[1]=tone(result.y);px[2]=tone(result.z);
    }
}
