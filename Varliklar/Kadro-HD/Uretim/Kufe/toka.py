"""Bronz tokalar, perçinler ve omurga kanalını açık bırakan iki sırt yastığı."""
from temel import ATLAS, birim, np, yuzey, kontrol
from aski import ag_izgara, iz_koordinat
from doku import TOKA, PED, KOPRU

def duzelt(m):
    a,b,c=m.p[m.f].transpose(1,0,2)
    volume=np.einsum('ij,ij->',np.cross(a,b),c)/6
    kontrol(abs(volume)>1.e-12,'Donanım hacmi sıfır.')
    if volume<0:
        m.f=m.f[:,::-1].copy()
        m.n*=-1.
        m.t[:,3]*=-1.
    return m

def yuvarlak(x,y,r,n=5):
    # Dört düz kenar ve dört gerçek daire yayı.
    p=[];normal=[]
    for k,(s,t) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
        for angle in np.linspace(k*np.pi/2,(k+1)*np.pi/2,n):
            a,b=np.cos(angle),np.sin(angle)
            p.append([(x-r)*s+r*a,(y-r)*t+r*b])
            normal.append([a,b])
    return np.array(p),np.array(normal)

def kutu(name,o,u,v,n,size,uv,steps=4):
    # Bombeli kenarları olan, altı da kapalı deri dil veya metal parça.
    x,y,h=np.array(size)*.5
    radius=.6*min(x,y)
    curve,_=yuvarlak(x,y,radius,steps)
    edge=min(.72*h,.54*radius)
    bands=np.array([(edge,-h),(.24*edge,-h+.25*edge),(0,-h+edge),
                    (0,h-edge),(.24*edge,h-.25*edge),(edge,h)])
    xy=curve[None]*(1-bands[:,None,:1]/[x,y])
    pos=o+xy[:,:,0,None]*u+xy[:,:,1,None]*v+bands[:,None,1,None]*n
    # Her dış ve iç düzlemsel kapak için ayrı UV ve dik normal.
    circ=np.concatenate([pos,pos[:,:1]],axis=1)
    us=np.linspace(0,1,len(curve)+1)
    vs=np.linspace(0,.09,len(bands))
    tube=ag_izgara(name,circ,iz_koordinat(vs,us,uv))
    vertices=[tube.p];tex=[tube.u];faces=[tube.f]
    a,b,c,d=uv
    for side in (0,-1):
        offset=sum(map(len,vertices))
        q=np.vstack([pos[side],pos[side].mean(0)])
        edgeUV=np.vstack([curve,[0,0]])/[2*x,2*y]+.5
        edgeUV=(edgeUV*[c-a,-(d-b)]+[a,d])/ATLAS
        j=np.arange(len(curve),dtype=np.int32)
        f=np.column_stack([j,(j+1)%len(j),np.full_like(j,len(j))])
        vertices.append(q);tex.append(edgeUV)
        faces.append(offset+(f if side==0 else f[:,::-1]))
    return duzelt(yuzey(name,np.vstack(vertices),np.vstack(faces),np.vstack(tex)))

def tokalar(ask):
    step=ask.step
    i=np.argmin(abs(step-ask.anchor))
    # Dik açı göğüste hafif eğimli, tokayı askının merkezine yerleştir.
    u=ask.lateral[i]*ask.signs
    v=ask.along[i]*ask.signs
    n=ask.outer[i]*ask.signs
    def center(i):return ask.mid[i,4]*ask.signs
    origin=center(i)+.0056*n
    label=ask.tag+'_toka'
    path,radial=yuvarlak(.024,.019,.006,7)
    cent=origin+path[:,:1]*u+path[:,1:]*v
    side=radial[:,:1]*u+radial[:,1:]*v
    theta=np.linspace(0,2*np.pi,11)
    grid=cent[:,None]+.0027*np.cos(theta)[None,:,None]*side[:,None]+.00255*np.sin(theta)[None,:,None]*n
    grid=np.concatenate([grid,grid[:1]])
    uv=iz_koordinat(np.linspace(0,1,len(grid)),np.linspace(0,1,len(theta)),TOKA)
    parts=[duzelt(ag_izgara(label,grid,uv))]
    parts.append(kutu(label+'_mil',origin,u,v,n,(.050,.0046,.005),TOKA))
    parts.append(kutu(label+'_dil',origin+.009*v+.0025*n,u,v,n,(.0038,.023,.003),TOKA))
    for obj in parts:ask.bag.uygula(obj,np.full(len(obj.p),ask.t[i]))
    k=i+5
    u,v,n=(a[k]*ask.signs for a in (ask.lateral,ask.along,ask.outer))
    o=center(k)+.0043*n
    bridge=[kutu(label+'_kopru',o,u,v,n,(.044,.011,.0045),KOPRU)]
    for ds in (-1,1):
        bridge.append(kutu(label+'_pim',o+ds*.014*u+.0027*n,u,v,n,(.0043,.0043,.0025),TOKA))
    # Tokanın altındaki ince deri köprüyü düz bir levha gibi bırakma.
    # Altındaki kayışa enine yatır ve iki kenara ayrı ağırlık ver.
    profile=(ask.mid[k]*ask.signs-center(k))@n
    for obj in bridge:
        lateral=np.clip((obj.p-center(k))@u*2/ask.w[k],-1.,1.)
        points=obj.p+np.interp(lateral,ask.cross,profile)[:,None]*n
        warped=yuzey(obj.isim,points,obj.f,obj.u)
        parts.append(ask.bag.uygula(warped,np.full(len(obj.p),ask.t[k]),lateral))
    return parts

def pedler(konum,k):
    items=[]
    u,v,n=np.eye(3)
    for s in (-1,1):
        c=np.array([.063*s,1.320,konum.z+.021])
        items.append(kutu('ped',c,u,v,n,(.077,.226,.048),PED,7).sert(k))
        for x,y in ((.127,1.448),(.126,1.157)):
            plate=np.array([x*s,y,konum.z+.0019])
            items.append(kutu('baglanti',plate,u,v,n,(.062,.071,.007),PED,5).sert(k))
            for dx in (-.014,.014):
                stud=plate+[dx,.026,.0033]
                items.append(kutu('baglanti_pim',stud,u,v,n,(.008,.008,.0046),TOKA,4).sert(k))
    return items
