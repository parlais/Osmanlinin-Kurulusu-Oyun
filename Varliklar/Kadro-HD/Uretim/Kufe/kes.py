"""Özgün Tripo hamalından yalnız küfeyi çıkar, iç yüzeyi kapat."""
from temel import Ag,ATLAS,Data,KAYNAK,SHA,birim,kenarlar,kontrol,np,sha256
from dataclasses import dataclass

@dataclass(frozen=True)
class Konum:
    olcek:float=.817
    y:float=1.367
    z:float=-.208
    egim:float=0.
    def merkez(self):return np.array([0.,self.y,self.z])
    def don(self):
        r=np.deg2rad(self.egim)
        return np.array([[1,0,0],[0,np.cos(r),np.sin(r)],[0,-np.sin(r),np.cos(r)]],float)
    def eksen(self):return np.array([0.,1.320,self.z])
    def arka(self,y):return self.z-np.tan(np.deg2rad(self.egim))*(y-1.320)
    def eg(self,ag):
        if self.egim:
            a=self.don()
            ag.p=(ag.p-self.eksen())@a.T+self.eksen()
            ag.n=ag.n@a.T
            ag.t[:,:3]=ag.t[:,:3]@a.T

Z=-.100
KAPAK=(30,236,534,810)

def capraz(a,b):
    return a[...,0]*b[...,1]-a[...,1]*b[...,0]

def ucgenle(p):
    # Tek basit sınır boyunca kulağı kes. İç noktaları ve çok yassı kulakları ele.
    order=np.arange(len(p))
    if capraz(p,np.roll(p,-1,axis=0)).sum()<0:order=order[::-1]
    triangles=[]
    while len(order)>3:
        prev,nxt=np.roll(order,1),np.roll(order,-1)
        a,b,c=p[prev],p[order],p[nxt]
        area=capraz(b-a,c-a)
        good=area/np.maximum(1.e-14,((b-a)**2+(c-b)**2+(a-c)**2).sum(1))
        for k in np.argsort(-good):
            if area[k]<=1e-13:break
            x,y,z=a[k],b[k],c[k]
            test=(capraz(y-x,b-x)>=-1e-14)&(capraz(z-y,b-y)>=-1e-14)&(capraz(x-z,b-z)>=-1e-14)
            if test.sum()==3:
                triangles.append([prev[k],order[k],nxt[k]])
                order=np.delete(order,k)
                break
        else:
            raise ValueError('Kapak çizgisi kendi üstüne katlandı.')
        kontrol(area[k]>1.e-13,'Kapakta sıfır alanlı üçgen.')
    triangles.append(order)
    return np.array(triangles,dtype=np.int32)

def halka(edges):
    # Yüzün iki ayrı UV adasına bölündüğü kenarlarda aynı konuma geri dön.
    links={}
    for a,b in edges:
        links.setdefault(a,[]).append(b);links.setdefault(b,[]).append(a)
    kontrol(all(len(adj)==2 for adj in links.values()),'Küfe sınırı dallandı.')
    result=[min(links)]
    while True:
        u,v=links[result[-1]]
        nxt=u if len(result)==1 or u!=result[-2] else v
        if nxt==result[0]:break
        kontrol(nxt not in result,'Tekrarlı kapak köşesi.')
        result.append(nxt)
    kontrol(len(result)==len(links),'Birden fazla kapak çizgisi var.')
    return np.array(result)

def dis_yuz(d):
    pr,=d.doc['meshes'][0]['primitives']
    node,=[k for k,n in enumerate(d.nodes) if n.get('mesh')==0]
    a=d.pose()[0,node]
    get=lambda key:d.acc(pr['attributes'][key]).astype(float)
    p=get('POSITION')@a[:3,:3].T+a[:3,3]
    n=birim(get('NORMAL')@np.linalg.inv(a[:3,:3]))
    tang=get('TANGENT');tang[:,:3]=birim(tang[:,:3]@a[:3,:3].T)
    u=get('TEXCOORD_0')
    f=d.acc(pr['indices']).reshape(-1,3)
    # Ayrı UV adalarının her birini kendi köşeleri ile kes. Nokta önbelleği
    # fiziksel konumla değil, kaynak erişimcisindeki kenar numarasıyla kurulur.
    new=[];tris=[];rim=[];lut={}
    def point(i,j):
        key=tuple(sorted((int(i),int(j))))
        if key in lut:return lut[key]
        i,j=key
        h=0. if i==j else (Z-p[i,2])/(p[j,2]-p[i,2])
        def interp(x):return x[i]+h*(x[j]-x[i])
        pos=interp(p)
        if i!=j:pos[2]=Z
        normal=birim(interp(n))
        t=interp(tang)[:3]
        direction=birim(t-normal*np.dot(t,normal))
        kontrol(tang[i,3]==tang[j,3],'Üçgenin teğet yönü tutarsız.')
        lut[key]=len(new)
        new.append(np.r_[pos,normal,interp(u),direction,tang[i,3]])
        return lut[key]
    for vert in f[(p[f,2]<Z).any(1)]:
        poly=[];edge=[]
        for i,j in zip(vert,np.roll(vert,-1)):
            if p[i,2]<Z:poly.append(point(i,i))
            if (p[i,2]<Z)!=(p[j,2]<Z):
                idx=point(i,j)
                edge.append(tuple(new[idx][:3].round(10)))
                poly.append(idx)
        if edge:rim.append(edge)
        for q in range(1,len(poly)-1):tris.append([poly[0],poly[q],poly[q+1]])
    data=np.array(new)
    return Ag('govde',data[:,:3],data[:,3:6],data[:,6:8],data[:,8:],np.array(tris,np.int32)),halka(rim)

def hazirla(ayar=Konum(),kemik=None):
    raw=KAYNAK.read_bytes()
    kontrol(sha256(raw).hexdigest()==SHA,'Küfe kaynağı değişmiş.')
    d=Data(raw)
    ag,rim=dis_yuz(d)
    old=ag.p.copy()
    center=(old.min(0)+old.max(0))*.5
    center[2]=Z
    ag.p=(old-center)*ayar.olcek+ayar.merkez()
    # Kesim noktasını ve kenarını GLB'de birebir aynı 32 bit konumla yaz.
    anchors={tuple(q.round(10)):r for q,r in zip(old,ag.p) if q[2]==Z}
    rim=np.array([anchors[tuple(p)] for p in rim])
    f=ucgenle(rim[:,:2])
    lo=rim.min(0);hi=rim.max(0)
    u=(rim[:,:2]-lo[:2])/(hi[:2]-lo[:2])
    x,y,h,v=KAPAK
    uv=np.column_stack([x+u[:,0]*(h-x),v-u[:,1]*(v-y)])/ATLAS
    kapak=Ag('kapak',rim,np.tile([0.,0.,1.],(len(rim),1)),uv,np.tile([1.,0.,0.,-1.],(len(rim),1)),f)
    info=kenarlar(np.vstack([ag.p,rim]).astype('f4'),np.vstack([ag.f,f+len(ag.p)]))
    kontrol(not sum(info[k] for k in ['acik','fazla','dengesiz']),'Küfe kapanmadı. '+str(info))
    kontrol(len(ag.f)==3174 and len(f)==248,'Kesit yüzleri değişti.')
    info.update(dis=len(ag.f),ic=len(f),sinir=len(rim),
                boyutMm=np.round(1000*np.ptp(ag.p,axis=0),3).tolist(),
                altMm=np.round(ag.p.min(0)*1000,3).tolist(),
                ustMm=np.round(ag.p.max(0)*1000,3).tolist())
    for a in (ag,kapak):a.dogrula();a.sert(kemik)
    return d,[ag,kapak],info

if __name__=='__main__':
    print(hazirla()[-1])
