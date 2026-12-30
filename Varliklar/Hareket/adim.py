"""İleri gidişi ayırırken ayak temasını ve gerçek havalanma süresini koru."""
from veri import np
from scipy.ndimage import gaussian_filter1d


def ground(a,name,t,pose,velocity):
    h = a.height
    mask = a.pos[:,1]<.145*h
    points = a.positions(pose,mask)
    low = points[:,:,1].min(1)
    off = np.zeros((len(t),3))
    # Mızrak ve uzun giysi gibi yere değebilen diğer parçaları ağırlık
    # ölçüsünden çıkar. Zeminden taşma denetiminde bunlar yeniden dahil.
    names = [a.arm.nodes[i]['name'] for i in a.arm.joints]
    foot = np.array([n[2:] in ('ToeBase','Calf','Foot') for n in names])
    shoes = (foot[a.j[mask]]*a.w[mask]).sum(1)>.6
    shoes &= a.pos[mask,1] < .062*h
    if not np.any(shoes):
        raise ValueError('Yere basan kenar bulunamadı. '+a.key)
    sole = points[:,shoes]
    flight = np.zeros(len(t))
    if name=='run':
        # Yalın koşunun uzun kıyafete uyarlanması diz bükümünü azaltır.
        # Orijinalde iki ayağın aynı anda havada olduğu kareleri geri getir.
        clip = next(c for c in a.src.doc['animations'] if c['name']==name)
        _,keys = a.src.readclip(clip)
        sample = a.src.attr('POSITION')[:,1]<.085
        reference = a.src.positions(a.src.pose(keys),sample)[:,:,1].min(1)
        flight = h*np.clip(reference-.002,0,.038)
        flight[0] = flight[-1] = (flight[0]+flight[-1])*.5
    pace = velocity
    if name in ('walk','run'):
        # Aynı taban köşelerinin iki komşu kare arasındaki dünya hareketi.
        # Basılı tabandaki yakın köşeleri ağırlıklandır, havada kalan
        # aralıkları önceki ve sonraki basış hızlarıyla tamamla.
        mid = (sole[:-1,:,1]+sole[1:,:,1])*.5
        w = np.exp(-(mid-mid.min(1,keepdims=True))/.006)
        w /= w.sum(axis=1,keepdims=True)
        delta = np.einsum('ij,ijc->ic',w,np.diff(sole,axis=0))
        delta[:,1] = 0
        support = np.maximum(flight[:-1],flight[1:])<.011
        if 4<=support.sum()<len(support):
            for axis in (0,2):
                delta[:,axis] = np.interp(np.arange(len(support)),np.flatnonzero(support),
                                         delta[support,axis],period=len(support))
        pace = round(float(-delta[:,2].sum()/t[-1]),3)
        # Ucu yere gelen kaftan tabana karışırsa etek hızı sıfıra yaklaşır.
        # Adım için alt sınırı kalçaya göre sağ ve sol bilekten ölç.
        ankles = [a.arm.keys[side+'_Foot'] for side in ('L','R')]
        swing = pose[:,:,2,3][:,ankles] - pose[:,a.hip,2,3][:,None]
        stride = np.abs(np.diff(swing,axis=0)).sum(0).mean()/t[-1]
        pace = max(pace,round(float((.71 if name=='walk' else .83)*stride),3))
        cycle = np.vstack((np.zeros((1,3)),np.cumsum(delta.mean(0)-delta,axis=0)))[:-1]
        cycle -= cycle.mean(0)
        curve = gaussian_filter1d(cycle,1.05,axis=0,mode='wrap')
        curve *= min(1,.057*h/max(.0001,np.linalg.norm(curve,axis=1).max()))
        off[:-1] = curve
        off[-1] = off[0]
    correction = flight-low
    smoothed = gaussian_filter1d(correction[:-1],.68,mode='wrap')
    off[:,1] = np.maximum(np.r_[smoothed,smoothed[0]],correction)
    off[0,1] = off[-1,1] = max(off[0,1],off[-1,1])
    return np.einsum('fji,fj->fi',pose[:,a.base,:3,:3],off),pace
