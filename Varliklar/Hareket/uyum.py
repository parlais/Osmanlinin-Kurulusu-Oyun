"""Tek parça modellenmiş kaftan, el ve aksesuarlar için hareket sınırları."""
from veri import np, Rotation
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from gerinim import relax

# R ve L taşıyan kişinin kendi sağ ve soludur. Gövdeye kaynamış kolların
# hareketini tutuşa yakın tut. Elde serbestçe salınan nesneleri ayır.
HOLD = {
    'guard':'RL','archer':'RL','farmer':'R','ayse':'R','student':'L','sinan':'L',
    'mihal':'R','akca':'L','konur':'RL','nilufer':'RL','davud':'L','suleyman-pasa':'L',
    'lala-sahin':'L','evrenos':'RL','timurtas':'L','candarli-ali':'L',
    'bayezid-pasa':'RL','haci-ivaz':'RL','turahan':'L','candarli-halil':'R',
    'zaganos':'L','ali-kuscu':'RL','gedik-ahmed':'L','kemal-reis':'R','piri-reis':'RL',
    'hadim-sinan':'L','idris':'R','barbaros':'RL','hurrem':'R','mimar-sinan':'RL',
    'selma':'L','eleni':'RL','zehra':'L','ester':'R','meryem':'RL','hasan':'L'}
LONG = set('ayse farmer student nilufer davud candarli-ali bayezid-pasa candarli-halil ali-kuscu idris hurrem selma eleni zehra ester meryem'.split())
FREE = {'ali':(.62,.62),'archer':(0,.62),'ayse':(.56,0),'eleni':(.62,0),
        'hasan':(.62,.62),'niko':(.62,.62),'mihal':(0,.62),
        'suleyman-pasa':(.62,0),'lala-sahin':(0,.56),'turahan':(.62,.62),
        'piri-reis':(.56,0),'hadim-sinan':(.62,.62),'hurrem':(.62,0),
        'farmer':(.56,0),'guard':(.54,0),'marko':(0,.62),'porter':(.62,.62),
        'sailor':(.62,.56),'sinan':(.62,0),'yusuf':(.62,.62),'zehra':(.56,0)}


def ease(x):
    f = np.clip(x,0,1)
    return f*f*(3-2*f)


def weights(a):
    # Aynı konumdaki dikiş kopyalarının kemik etkileri eşit olmalı.
    pos,uni,idx = np.unique(a.pos.round(6),axis=0,return_index=True,return_inverse=True)
    idx = idx.ravel()
    edges = idx[a.faces[:,[0,1,2,1,2,0]]].reshape(-1,6)
    i,j = edges[:,:3].ravel(),edges[:,3:].ravel()
    d = np.maximum(.007,np.linalg.norm(pos[i]-pos[j],axis=1))
    links = csr_matrix((1/d,(i,j)),shape=(len(pos),len(pos)))
    links = links+links.T
    links = links.multiply((1/np.maximum(1,links.sum(1).A1))[:,None]).tocsr()
    names = [a.arm.nodes[i]['name'] for i in a.arm.joints]
    w = np.zeros((len(uni),len(names)))
    x,y,z = pos.T
    hip = a.bindhip
    key = a.key
    center = hip[0]
    for n in range(4):
        np.add.at(w,(np.arange(len(w)),a.j[uni,n]),a.w[uni,n])
    # Birbirine kaynamış parmakları eldeki nesne ile beraber tut. Elin
    # bağımsız dönmesi defter ve yayı iki ayrı eksende katlayabiliyordu.
    def move(i,dst):
        j = names.index(dst)
        if j!=i:
            w[:,j] += w[:,i]
            w[:,i] = 0
    for k,name in enumerate(names):
        if name.startswith(('L_','R_')):
            end = name[2:]
            if end.startswith(('Thumb','Mid','Index','Ring','Pinky','Hand','ForearmTwist')):
                move(k,name[:2]+'Forearm')
            if end.startswith(('ThighTwist','CalfTwist','UpperarmTwist')):
                move(k,name[:2]+end.split('Twist')[0])
    # Dökümlü kumaşta iki bacağın etkisi kalçadan ayak ucuna doğru artar.
    # Paça ve çizmede tek ayağın bağını koru.
    def blend(mask,items):
        sel = np.flatnonzero(mask>1e-6)
        t = np.clip(mask[sel],0,1)
        w[sel] *= 1-t[:,None]
        for joint,amount in items.items():
            w[sel,names.index(joint)] += t*(amount if np.isscalar(amount) else amount[sel])
    if key in LONG:
        h = y/a.height
        side = ease(.5+(x-center)/(.33*a.height))
        down = ease((.51-h)/.24)
        knee = ease((.37-h)/.29)
        hem = np.clip(np.percentile(h[abs(x-center)>.113*a.height],.35),.02,.112)
        cloth = ease((.56-h)/.12)*ease((h-hem+.024)/.067)
        if key=='nilufer':
            cloth = ease((.6-h)/.105)*np.maximum(ease((h-.01)/.052),ease((abs(x-center)/a.height-.062)/.041))
        blend(cloth,{'Pelvis':1-down,'L_Thigh':down*(1-knee)*side,'R_Thigh':down*(1-knee)*(1-side),
                     'L_Calf':down*knee*side,'R_Calf':down*knee*(1-side)})
    # Kenar uzunluğuna göre ağırlıklı yayma. Çok kısa üçgenlerde el ve
    # kemer arasında bir anda değişen ağırlıklar geniş yarıklar üretiyor.
    for _ in range(3):
        w = .54*w+.46*(links@w)
    if key=='porter':
        blend(ease((-.025-z)/.13)*ease((y-.85)/.25),{'Spine02':1})
    if key=='guard':
        # Mızrak, kalkan ve parmak boğumları farklı ağırlıklarla bükülmemeli.
        shaft = np.hypot(x+.27,z-(.164+.023*y))
        grip = ease((.099-shaft)/.048)*ease((y-.97)/.056)
        blend(grip,{'R_Forearm':1})
        blend(ease((x-.13)/.12)*ease((y-.52)/.19)*ease((1.18-y)/.11)*ease((z-.01)/.12),{'L_Forearm':1})
    if key=='archer':
        bow = ease((x-.195)/.064)*ease((1.26-y)/.16)*ease((z+.084)/.08)*ease((y-.98)/.065)
        blend(bow,{'L_Forearm':1})
    if key=='farmer':
        wheat = ease((z-.063)/.068)*ease((.043-x)/.084)*ease((y-.676)/.11)*ease((1.39-y)/.07)
        blend(wheat,{'R_Forearm':1})
    if key=='nilufer':
        px,py,pz = pos.T/a.height
        bag = ease((pz-.093)/.046)*ease((-.051-px)/.030)*ease((py-.269)/.045)*ease((.56-py)/.059)
        blend(bag,{'R_Forearm':1})
    if key in ('akca','timurtas'):
        px,py,pz = pos.T/a.height
        shield = ease((px-.037)/.067)*ease((py-.30)/.070)*ease((.60-py)/.06)*ease((pz-.015)/.061)
        blend(shield,{'L_Forearm':1})
    if key=='evrenos':
        px,py,pz = pos.T/a.height
        bow = ease((-.105-px)/.048)*ease((.688-py)/.084)*ease((pz-.026)/.043)*ease((py-.12)/.07)
        blend(bow,{'R_Forearm':1})
    if key=='mimar-sinan':
        px,py,pz = pos.T/a.height
        paper = ease((px-.086)/.032)*ease((py-.235)/.041)*ease((.56-py)/.065)
        paper *= ease((pz+.53*py-.214)/.031)
        blend(paper,{'L_Forearm':1})
        rule = ease((-.051-px)/.048)*ease((py-.296)/.053)*ease((.56-py)/.064)
        rule *= ease((pz-.047)/.036)
        blend(rule,{'R_Forearm':1})
    if key=='kemal-reis':
        # Sarılı halatın alt yarısı sağ baldıra, kılıcın ucu sol bileğe
        # bağlanmış. Halat tutan elde, kın kuşak hizasında kalır.
        px,py,pz = pos.T/a.height
        rope = ease((.58*pz-.132-px)/.028)*ease((pz+.040)/.023)*ease((py-.147)/.032)*ease((.59-py)/.07)
        blend(rope,{'R_Forearm':1})
        blade = np.hypot(px-(.35-.49*py),pz-(-.056+.27*py))
        mask = ease((.062-blade)/.033)*ease((py-.276)/.047)*ease((.64-py)/.08)
        mask *= 1-ease((px-.16)/.024)*ease((py-.394)/.038)
        blend(mask,{'Pelvis':1})
    # Yüzey bağlantısını izle. Kemiklere yakınlık tek başına yeterli
    # değil. Çizme ve yayın ucu aynı yerden geçebiliyor.
    for side,limit in zip(('R','L'),FREE.get(key,())):
        if not limit:
            continue
        top = a.height*limit
        below_ids = np.flatnonzero(y<top)
        _,parts = connected_components(links[below_ids][:,below_ids],directed=False)
        hand = np.zeros(len(x),bool)
        for k in np.unique(parts):
            ids = below_ids[parts==k]
            if len(ids)>8 and y[ids].min()>.05 and ((x[ids].mean()<center)==(side=='R')):
                hand[ids] = True
        if not np.any(hand):
            raise ValueError('Kol bağlantısı değişmiş. '+key+'/'+side)
        fade = ease((top-y)/(.087*a.height))
        if key=='guard':
            fade = (y<top).astype(float)
        blend(hand*fade,{side+'_Forearm':1})
        influence = np.array([n.startswith(side+'_') and n[2:] in ('Clavicle','Forearm','Upperarm','ElbowShareBone')
                              for n in names])
        other = (~hand)&(y<top)
        bad = other & (w[:,influence].sum(1)>.01)
        if np.any(bad):
            anchors = other & (w[:,influence].sum(1)<.002)
            _,near = cKDTree(pos[anchors]).query(pos[bad])
            w[bad] += (w[anchors][near]-w[bad])*fade[bad,None]
    for _ in range(3):
        w = .55*w+.45*(links@w)
    # Gözlerin ayrı ayrı çekilmesini ve burun çevresinin esnemesini önle.
    focus = a.focus
    skull = ease(((y-focus[1])/a.height+.084)/.043)
    skull *= ease((.10-abs(x-focus[0])/a.height)/.041)
    skull *= ease(((z-focus[2])/a.height+.133)/.058)
    blend(skull,{'Head':1})
    w = relax(a,w,pos,idx)
    # Paket ve tam çözünürlük aynı 4 etkiyi taşır. Toplamı bire tam eşitle.
    j = np.argsort(-w,axis=1,kind='stable')[:,:4]
    top = np.take_along_axis(w,j,axis=1)
    top = np.rint(top/np.maximum(1e-9,top.sum(1,keepdims=True))*255)
    top[:,0] += 255-top.sum(1)
    j[top==0] = 0
    a.j,a.w = j[idx].astype('u1'),top[idx]/255


def pose_limit(a,name,ch):
    run = name=='run'
    walk = name=='walk'
    carry = HOLD.get(a.key,'')
    robe = a.key in LONG
    for (i,kind),v in ch.items():
        if kind!='rotation':
            continue
        node = a.arm.nodes[i]
        joint = node['name']
        part = joint[2:] if joint[:2] in ('R_','L_') else joint
        scale = 1.
        if part.startswith(('Thumb','Mid','Index','Ring','Pinky','Hand')):
            scale = 0
        elif part in ('Clavicle','Upperarm','Forearm'):
            if joint[0] in carry:
                scale = .025 if part!='Clavicle' else .078
            else:
                scale = .49 if run else .74 if walk else .85
                if robe:
                    scale *= .65
        elif joint in ('Hip','Waist','Spine01','Spine02','NeckTwist01','Head'):
            if run:
                scale = .39 if robe or carry else .57
            elif joint=='Hip':
                scale = .86
        elif part in ('Thigh','Calf','Foot','ToeBase'):
            if run:
                scale = .57 if robe else .65 if a.key in ('barbaros','mimar-sinan','kemal-reis') else .79
            elif walk:
                scale = .8 if robe else .98
        if name in ('wait','agree') and robe:
            if part in ('Hip','Thigh','Calf','Foot','ToeBase'):
                scale *= .36
            elif joint not in ('Head','NeckTwist01'):
                scale *= .72
        if a.key=='zaganos' and joint.startswith('R_') and part in ('Upperarm','Forearm','Clavicle'):
            # Sağ kolun içi pelerine bitişik. Selamda omzu kaldırmak
            # yerine dirseğin bükülmesini ve baş hareketini öne çıkar.
            scale *= .31 if part=='Forearm' and name=='greet_04' else .16
        if name.startswith('wave_goodbye'):
            if part in ('Hip','Thigh','Calf','Foot','ToeBase','Waist','Spine01','Spine02'):
                scale = .16
            elif joint.startswith('R_'):
                scale *= .18
            elif joint in ('L_Upperarm','L_Forearm','L_Clavicle'):
                scale = .58
        if scale!=1.:
            q0 = Rotation.from_quat(node['rotation'])
            diff = (q0.inv()*Rotation.from_quat(v)).as_rotvec()
            v[:] = (q0*Rotation.from_rotvec(scale*diff)).as_quat()
    # Parmaklar ve bilekler tutuş pozunda. Yerel sabit kanalları taşımaya gerek yok.
    for i,k in list(ch):
        if k=='rotation' and np.max(abs(ch[i,k]-a.arm.nodes[i]['rotation']))<1e-7:
            ch.pop((i,k))
