"""Tripo'nun iskeletini, düzeltilmiş oyun yüzeyine bağla. Ham dosyaları korur."""
from copy import copy, deepcopy
from uyum import pose_limit, weights
from onar import repair
from bakis import place

from veri import Data, Rotation, Slerp, ART, HERE, np, skin
from scipy.spatial import cKDTree
from adim import ground

# Nilüfer'in Studio iskeletinde ayaklar başlığa oturuyor. Aynı dört
# Tripo klibini taşıyan, aynı kesimdeki 1,66 m boylu Zehra'yı kılavuz al.
# Vücut ve doku kaynakları her zaman oyuncunun kendi statik modelidir.
FIT = {'nilufer':('zehra',[.010,0,.031])}


def unit(v):
    return v / np.maximum(1e-12,np.linalg.norm(v,axis=-1,keepdims=True))


def quat(q):
    """Ardışık yönelimlerde kısa yay boyunca ara değer alınmasını sağlar."""
    q = unit(q.copy())
    flip = np.einsum('ij,ij->i',q[1:],q[:-1]) < 0
    q[1:] *= np.cumprod(np.where(flip,-1,1))[:,None]
    return q


def opposite_leg(a,name,t,ch):
    """K22'de kısa çıkan sağ baldırın açısını kendi sol bacağından al."""
    rest = a.arm.pose()[0,:,:3,:3]
    mirror = np.diag([-1,1,1])
    # Bu iki Tripo klibinde ikişer tam sağ-sol adım döngüsü var.
    sample = (t+.25*t[-1])%t[-1] if name in ('walk','run') else t
    for part in ('Thigh','Calf','Foot','ToeBase','ThighTwist01','ThighTwist02',
                 'CalfTwist01','CalfTwist02','KneeShareBone'):
        left,right = (a.arm.keys[side+part] for side in ('L_','R_'))
        if (left,'rotation') not in ch:
            continue
        # Yerel sistemler aynı eksenleri kullanmaz. Önce dinlenme
        # yönelimini ayır, üst kemiğin koordinatlarında yansıt.
        l0 = Rotation.from_quat(a.arm.nodes[left]['rotation'])
        r0 = Rotation.from_quat(a.arm.nodes[right]['rotation'])
        frame = rest[a.arm.parents[right]].T@mirror@rest[a.arm.parents[left]]
        curve = Slerp(t,Rotation.from_quat(ch[left,'rotation']))(sample)
        angles = frame @ (curve*l0.inv()).as_matrix() @ frame.T
        ch[right,'rotation'] = (Rotation.from_matrix(angles)*r0).as_quat()


def close_loop(ch, t):
    # Tripo koşusu küçük bir yükseklik ve açı farkıyla bitiyor. Uçtaki
    # farkı iki yana paylaştır, ara ayak basışlarının zamanını değiştirme.
    for (_,path),v in ch.items():
        if path=='rotation':
            v[:] = quat(v)
            end = v[-1] * (1 if v[0]@v[-1]>=0 else -1)
            target = unit(end+v[0])
            width = np.clip(2*np.arccos(np.clip(v[0]@end,-1,1))*.3,.14,.52)
        else:
            target = (v[-1]+v[0])*.5
            width = .18
        for side,times in ((v,t-t[0]),(v[::-1],t[-1]-t[::-1])):
            active = times<width
            blend = (.5+.5*np.cos(np.pi*times[active]/width))[:,None]
            if path=='rotation':
                delta = (Rotation.from_quat(side[0]).inv()*Rotation.from_quat(target)).as_rotvec()
                side[active] = (Rotation.from_quat(side[active])*Rotation.from_rotvec(blend*delta)).as_quat()
            else:
                side[active] += blend*(target-side[0])
        if path=='rotation':
            v[:] = quat(v)


class Actor:
    def __init__(self,key):
        self.key = key
        self.template,shift = FIT.get(key,(key,[0,0,0]))
        self.src = src = Data(HERE/'Studio'/(self.template+'.glb'))
        self.surface = surface = Data(ART/'GLB/Cesit'/(key+'-tripo.glb'))
        i = next(i for i,n in enumerate(surface.nodes) if 'mesh' in n)
        a = surface.pose()[0,i]
        assert np.linalg.det(a[:3,:3])>0
        self.pos = surface.attr('POSITION')@a[:3,:3].T + a[:3,3]
        self.height = h = float(np.ptp(self.pos[:,1]))
        self.norm = unit(surface.attr('NORMAL')@np.linalg.inv(a[:3,:3]))
        tg = surface.attr('TANGENT').astype(float)
        tg[:,:3] = tg[:,:3]@a[:3,:3].T
        self.tangent = np.column_stack([unit(tg[:,:3]-self.norm*(tg[:,:3]*self.norm).sum(1,keepdims=True)), np.sign(tg[:,3])])
        self.uv = surface.attr('TEXCOORD_0')
        self.faces = surface.acc(surface.doc['meshes'][0]['primitives'][0]['indices']).reshape(-1,3)
        # Kaynak ağın tepe sırası ve dikiş kopyaları dışa aktarımda değişebiliyor.
        # Eşlemeyi UV tablosuyla değil metrik konum ve ortak eksenlerle yap.
        u = src.attr('POSITION')
        self.scale = float(np.linalg.norm(a[:3,1]))
        yaw = src.direction(src.pose())[0]
        # Statik modeldeki düşey eksen düzeltmesini iskelete de uygula.
        self.turn = turn = Rotation.from_matrix(a[:3,:3]/self.scale)
        if self.template!=key:
            self.scale = h/np.ptp(u[:,1])
            turn = self.turn = Rotation.from_euler('y',round(yaw/90)*90,degrees=True)
        v = turn.apply(u)*self.scale
        offset = (self.pos.min(0)+self.pos.max(0)-v.min(0)-v.max(0))*.5
        offset += np.asarray(shift)*h
        dist,idx = cKDTree(v+offset).query(self.pos)
        self.error = np.percentile(dist,[50,95,100])
        if self.error[1]>(.12 if self.template!=key else .002):
            raise ValueError(f'{key} yüzey eşleşmedi. Yön {yaw:.1f}°, uzaklıklar {self.error}')
        self.j = src.attr('JOINTS_0')[idx].astype('u1')
        self.w = src.attr('WEIGHTS_0')[idx].astype(float)
        if self.template!=key:
            # Dikiş kopyalarının örneklem ağırlığını artırmasına izin verme.
            p,ix = np.unique(v.round(5),axis=0,return_index=True)
            d,k = cKDTree(p+offset).query(self.pos,k=8)
            weight = 1/np.maximum(.005,d)**2
            dense = np.zeros((len(self.pos),len(src.joints)))
            raw_j,raw_w = src.attr('JOINTS_0')[ix[k]],src.attr('WEIGHTS_0')[ix[k]]
            np.add.at(dense,(np.arange(len(dense))[:,None,None],raw_j),raw_w*weight[:,:,None])
            self.j = np.argsort(-dense,axis=1)[:,:4].astype('u1')
            self.w = np.take_along_axis(dense,self.j,axis=1)
            self.w /= self.w.sum(axis=1,keepdims=True)
        self.j[self.w==0] = 0
        assert np.allclose(self.w.sum(1),1)
        self.arm = arm = copy(src)
        arm.nodes = deepcopy(src.nodes)
        arm.parents = dict(src.parents)
        self.base = base = src.keys['BoneRoot']
        self.hip = src.keys['Hip']
        assert set(src.joints)==set(range(len(src.joints))) and src.parents[self.hip]==base
        # Studio bazen ana iskeletten bağımsız, animasyonsuz bir neutral_bone
        # ekliyor. Oraya bağlanan tekil noktaları komşu yüzeye geri bağla.
        arm.joints = [i for i in src.joints if src.nodes[i]['name']!='neutral_bone']
        if len(arm.joints)<len(src.joints):
            assert arm.joints==src.joints[:len(arm.joints)]
            mask = np.any((self.j>=len(arm.joints))&(self.w>0),axis=1)
            if np.any(mask):
                _,ii = cKDTree(self.pos[~mask]).query(self.pos[mask])
                self.j[mask],self.w[mask] = self.j[~mask][ii],self.w[~mask][ii]
        assert set(arm.joints)==set(range(len(arm.joints)))
        arm.nodes = arm.nodes[:len(arm.joints)]
        arm.order = [i for i in src.order if i in arm.joints]
        arm.parents.pop(base)
        for i,n in enumerate(arm.nodes):
            assert np.allclose(n.pop('scale',[1.,1.,1.]),1,atol=.0001)
            r = Rotation.from_quat(n.get('rotation',[0,0,0,1]))
            p = np.array(n.get('translation',[0,0,0]))*self.scale
            if i==base:
                r,p = turn*r,turn.apply(p)+offset
            n['rotation'] = r.as_quat().tolist()
            n['translation'] = p.tolist()
        place(self)
        self.inverse = np.linalg.inv(arm.pose()[0,arm.joints])
        self.bindhip = arm.pose()[0,self.hip,:3,3]
        rest = arm.pose()[0]
        if not (.7*h<rest[arm.keys['Head'],1,3]<1.03*h and
                all(0<rest[arm.keys[side+'_Foot'],1,3]<.21*h for side in ('R','L'))):
            raise ValueError('İskeletin baş ve ayak yönünü denetle. '+key)
        repair(self)
        self.motion = {clip['name']:self.tracks(clip) for clip in self.src.doc['animations']}
        self.pace = {}
        weights(self)

    def positions(self,pose,mask):
        mats = (pose[:,self.arm.joints]@self.inverse)[:,:,:3,:]
        return skin(self.pos[mask],self.j[mask],self.w[mask],mats)

    def tracks(self,clip):
        name = clip['name']
        t,ch = self.src.readclip(clip)
        t = t-t[0]
        for (i,kind),v in ch.items():
            if kind=='rotation':
                if i==self.base:
                    v[:] = (self.turn*Rotation.from_quat(v)).as_quat()
            elif kind=='translation' and i==self.hip:
                v *= self.scale
            else:
                raise ValueError('Beklenmedik kanal '+str((name,i,kind)))
        pose = self.arm.pose(ch)
        parent = pose[:,self.base,:3,:3]
        h = pose[:,self.hip,:3,3]
        delta = (h[-1]-h[0])*[1,0,1]
        xy = h - self.bindhip
        length = np.linalg.norm(delta)
        if length > .35:
            # Selamlama gibi yürüyen jestlerde de klibin ileri hızını ayır.
            drift = np.outer(t/t[-1],delta)
            drift += np.mean(xy-drift,axis=0)*[1,0,1]
        else:
            drift = np.outer(t/t[-1],delta)
        # El sallayan veya selam verip dönen karakterler aynı noktaya
        # geri dönse bile klibin ortasında sahnenin dışına yürüyebiliyor.
        if name in ('wave_goodbye_01','wave_goodbye_02','greet_03'):
            delta_xz = (xy-drift)*[1,0,1]
            radius = np.linalg.norm(delta_xz,axis=1).max()
            drift += delta_xz*(1-min(1,.087*self.height/max(.001,radius)))
        local = ch[(self.hip,'translation')]
        local -= np.einsum('fji,fj->fi',parent,drift)
        pose_limit(self,name,ch)
        if self.key=='ali-kuscu':
            opposite_leg(self,name,t,ch)
        close_loop(ch,t)
        return t,ch,round(float(length/t[-1]),3) if length>.35 else 0

    def convert(self,clip):
        name = clip['name']
        t,keys,speed = self.motion[name]
        ch = {k:v.copy() for k,v in keys.items()}
        local = ch[(self.hip,'translation')]
        pose = self.arm.pose(ch)
        correction,self.pace[name] = ground(self,name,t,pose,speed)
        local += correction
        return t,ch,speed
