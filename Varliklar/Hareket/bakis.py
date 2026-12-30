"""Doku üzerindeki göz çizgisini modelin gerçek ön yüzeyine taşı."""
from veri import np

# Önden ortografik görünüm. Sırasıyla karakterin sağ ve sol gözü.
# Koordinatlar binde bir boy cinsinden. Üst orta nokta (100, 0).
EYES = {
    'mihal':(92,89,130,89), 'akca':(76,113,114,113), 'konur':(78,98,114,97),
    'nilufer':(88,70,124,70), 'davud':(87,97,125,97),
    'suleyman-pasa':(75,81,114,81), 'lala-sahin':(88,126,122,126),
    'evrenos':(92,103,132,103), 'timurtas':(79,116,117,117), 'candarli-ali':(82,104,120,104),
    'bayezid-pasa':(83,100,122,100), 'haci-ivaz':(80,107,116,107),
    'turahan':(87,112,123,112), 'candarli-halil':(91,104,125,104),
    'zaganos':(81,109,116,109), 'ali-kuscu':(87,99,122,99), 'gedik-ahmed':(81,140,117,140),
    'kemal-reis':(81,90,117,90), 'piri-reis':(90,94,125,93),
    'hadim-sinan':(80,109,118,109), 'idris':(86,118,122,117),
    'barbaros':(81,109,116,109), 'hurrem':(83,83,115,83), 'mimar-sinan':(79,100,115,99),
    'ayse':(108,81,144,80), 'ali':(102,84,139,84), 'selma':(82,85,119,76),
    'sinan':(78,84,116,84), 'eleni':(69,82,107,80), 'yusuf':(77,72,114,72),
    'marko':(97,81,131,81), 'zehra':(85,81,119,81), 'ester':(85,87,121,87),
    'niko':(85,70,122,69), 'meryem':(94,78,131,77), 'hasan':(63,81,98,81),
    'archer':(79,105,116,105), 'guard':(73,111,110,111), 'porter':(69,73,105,73),
    'student':(74,88,112,88), 'farmer':(105,78,142,79), 'sailor':(98,88,135,88),
}


def eyes(a):
    """Üçgen üzerindeki göz konumu. Kamera yönünde en öndeki kesişimi seç."""
    pts = a.pos[a.faces]
    u,v = pts[:,1]-pts[:,0],pts[:,2]-pts[:,0]
    det = u[:,0]*v[:,1]-u[:,1]*v[:,0]
    candidate = np.flatnonzero(abs(det)>1e-11)
    out = []
    for x,y in np.array(EYES[a.key]).reshape(-1,2):
        xy = np.array([x-100,1000-y])*a.height/1000
        diff = xy-pts[candidate,0,:2]
        U,V,D = u[candidate],v[candidate],det[candidate]
        b = (diff[:,0]*V[:,1]-diff[:,1]*V[:,0])/D
        c = (diff[:,1]*U[:,0]-diff[:,0]*U[:,1])/D
        ok = (b>=-1e-7)&(c>=-1e-7)&(b+c<=1.0000001)
        if not np.any(ok):
            raise ValueError('Göz yüzey dışına çıktı. '+a.key)
        z = (pts[candidate,0,2]+U[:,2]*b+V[:,2]*c)[ok].max()
        out.append([xy[0],xy[1],z-.005*a.height])
    return np.asarray(out)


def place(a):
    arm = a.arm
    pose = arm.pose()[0]
    h = a.height
    right,left = eyes(a)
    focus = a.focus = (left+right)*.5
    # Uzun başlık veya örtüyü kafa sanan otomatik bağlamayı düzelt.
    # Dönüş yönleri korunur. Gözler yüzeyin hemen gerisinde yer alır.
    skull = focus + np.array([0,-.043,-.053])*h
    neck = skull + np.array([0,-.04,-.012])*h
    target = {'Head':skull, 'NeckTwist01':neck, 'NeckTwist02':(neck+skull)*.5,
              'FacialBone':focus+np.array([0,-.006,-.017])*h,'R_Eye':right,'L_Eye':left}
    # Bazı uzun giysilerde iki ayak bileği de yerden boyun %16'sı
    # yükseğe oturmuş. Baldır ve büküm yardımcılarını birlikte yerleştir.
    for side in ('R_','L_'):
        point = lambda part: pose[arm.keys[side+part],:3,3].copy()
        foot = point('Foot')
        if foot[1] < .125*h:
            continue
        thigh,knee,toe = point('Thigh'),point('Calf'),point('ToeBase')
        foot[1] = .068*h
        knee[1] = .505*thigh[1]+.495*foot[1]
        toe[1] = .019*h
        for name,value in {
            'Calf':knee,'KneeShareBone':knee,'Foot':foot,'ToeBase':toe,
            'ThighTwist01':(thigh+knee)*.5,'ThighTwist02':knee,
            'CalfTwist01':(knee+foot)*.5,'CalfTwist02':foot,
        }.items():
            target[side+name] = value
    for name,value in target.items():
        pose[arm.keys[name],:3,3] = value
    for name in target:
        i = arm.keys[name]
        parent = pose[arm.parents[i]]
        point = parent[:3,:3].T @ (pose[i,:3,3]-parent[:3,3])
        arm.nodes[i]['translation'] = point.tolist()
