"""Tripo hareketini ayrıntılı yüzeye aktar, giysiyi ve ayak basışını denetle."""
from yuzey import Builder, Data, np, ROOT, Rotation, unit, glb, Path
import argparse, json, time, hashlib
from copy import copy, deepcopy
from scipy.spatial import cKDTree
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import connected_components
from scipy.ndimage import gaussian_filter1d
from bagla import close_loop, quat
from adim import ground
from veri import skin, mesh
import bakis

def ease(x):
    t=np.clip(x,0,1)
    return t*t*(3-2*t)

def wrist_guard(arm,points,indices,weights,sides):
    """Bileğe taşan parmak ağırlığını, avuç kökünde yumuşatarak el eklemine aktar."""
    if not isinstance(sides,list) or set(sides)-{'L','R'} or len(set(sides))!=len(sides):
        raise ValueError('Bilek tarafı hatalı')
    pose=arm.pose()[0]
    for side in sides:
        prefix=side+'_'
        hand=arm.keys[prefix+'Hand']
        index=list(arm.joints).index(hand)
        origin=pose[hand,:3,3]
        axis=pose[arm.keys[prefix+'Mid1'],:3,3]-origin
        dist=(points-origin)@(axis/np.linalg.norm(axis))
        radius=np.linalg.norm(points-origin,axis=1)
        ids=np.flatnonzero((dist<.016)&(radius<.077)&
                           ((weights*(indices==index)).sum(1)>0))
        j=indices[ids]
        w=weights[ids].copy()
        digits=tuple(prefix+n for n in ('Thumb','Index','Mid','Ring','Pinky'))
        fingers=np.array([arm.nodes[n]['name'].startswith(digits) for n in arm.joints])
        fade=(1.-ease(dist[ids]/.016))*ease((.077-radius[ids])/.019)
        freed=w*fingers[j]*fade[:,None]
        w-=freed
        w+=freed.sum(1)[:,None]*(j==index)
        affected=np.flatnonzero(np.max(abs(w-weights[ids]),axis=1)>1.e-7)
        changed=w[affected].copy()
        if not len(changed) or not np.isfinite(changed).all() or np.min(changed)<-1.e-6:
            raise ValueError('Bilek ağırlığı aktarılamadı')
        changed[changed<1.e-6]=0.
        changed/=changed.sum(1,keepdims=True)
        order=np.argsort(-changed,axis=1,kind='stable')
        indices[ids[affected]]=np.take_along_axis(j[affected],order,axis=1)
        weights[ids[affected]]=np.take_along_axis(changed,order,axis=1)
        print('Bilek ve avuç',side,len(changed),flush=True)

def wrist_blend(arm,points,indices,weights,sides):
    """Önkol ve elin paylaştığı bilek şeridini yumuşat, diğer eklemleri koru."""
    if not isinstance(sides,list) or set(sides)-{'L','R'} or len(sides)!=len(set(sides)):
        raise ValueError('Bilek geçişinin tarafı hatalı')
    pose=arm.pose()[0]
    for side in sides:
        hand=arm.keys[side+'_Hand']
        hi=list(arm.joints).index(hand)
        fi=list(arm.joints).index(arm.keys[side+'_Forearm'])
        origin=pose[hand,:3,3]
        axis=pose[arm.keys[side+'_Mid1'],:3,3]-origin
        radius=np.linalg.norm(points-origin,axis=1)
        mask=(indices==hi).any(1)&(indices==fi).any(1)&(radius<.072)
        ids=np.flatnonzero(mask)
        j=indices[ids]
        w=weights[ids].copy()
        palm=j==hi
        fore=j==fi
        u=(palm*w).sum(1)
        v=(fore*w).sum(1)
        dist=(points[ids]-origin)@(axis/np.linalg.norm(axis))
        blend=.65*ease((.030-abs(dist))/.017)*ease((.072-radius[ids])/.022)*(u>0)*(v>0)
        change=((u+v)*ease((dist+.040)/.065)-u)*blend
        w+=change[:,None]*(palm.astype(int)-fore)
        if not len(ids) or np.min(w)<-1.e-6 or np.max(abs(w.sum(1)-1.))>1.e-5:
            raise ValueError('Avuç ağırlıkları geçersiz')
        sel=np.flatnonzero(abs(change)>1.e-7)
        order=np.argsort(-w[sel],axis=1,kind='stable')
        indices[ids[sel]]=np.take_along_axis(j[sel],order,axis=1)
        weights[ids[sel]]=np.take_along_axis(w[sel],order,axis=1)
        print('Bilek geçişi',side,len(sel),flush=True)

def surface(a,d):
    a.surface=d
    a.pos=d.attr('POSITION')
    a.height=float(np.ptp(a.pos[:,1]))
    a.uv=d.attr('TEXCOORD_0')
    a.norm=d.attr('NORMAL')
    a.tangent=d.attr('TANGENT')
    a.faces=d.acc(d.doc['meshes'][0]['primitives'][0]['indices']).reshape(-1,3)

class Actor:
    def __init__(self,body,rig,config):
        surface(self,Data(body))
        self.src=src=Data(rig)
        self.conf=config
        self.key=config.get('id','ayse-hd')
        self.scale=self.height/float(np.ptp(src.attr('POSITION')[:,1]))
        self.turn=turn=Rotation.from_euler('y',round(src.direction(src.pose())[0]/90.)*90,degrees=True)
        u=turn.apply(src.attr('POSITION'))*self.scale
        delta=(self.pos.min(0)+self.pos.max(0)-u.min(0)-u.max(0))*.5
        tree=cKDTree(self.pos)
        for _ in range(3):
            dist,idx=tree.query(u+delta,workers=2)
            delta=np.median(self.pos[idx]-u,axis=0)
        self.proto=u+delta
        self.error=err=np.percentile(dist,[50,95,100])
        print('İskelet noktalarının ana yüzeyden uzaklıkları, mm',np.round(err*1000,3),flush=True)
        if err[1]>.0025:raise ValueError('Studio girdisinin yönünü ve ölçeğini denetle.')
        self.arm=arm=copy(src)
        self.base=src.keys['BoneRoot']
        self.hip=src.keys['Hip']
        arm.joints=[i for i in src.joints if src.nodes[i]['name']!='neutral_bone']
        assert src.joints[:len(arm.joints)]==arm.joints
        assert set(arm.joints)==set(range(len(arm.joints)))
        arm.nodes=deepcopy(src.nodes[:len(arm.joints)])
        arm.order=[i for i in src.order if i in arm.joints]
        arm.parents={i:p for i,p in src.parents.items() if i in arm.joints and i!=self.base}
        for i,n in enumerate(arm.nodes):
            assert np.allclose(n.pop('scale',[1,1,1]),1,atol=.0001)
            r=Rotation.from_quat(n.get('rotation',[0,0,0,1]))
            p=np.array(n.get('translation',[0,0,0]))*self.scale
            if i==self.base:r,p=turn*r,turn.apply(p)+delta
            n['rotation']=r.as_quat().tolist()
            n['translation']=p.tolist()
        if 'eyes' in self.conf:
            bakis.EYES[self.key]=self.conf['eyes']
            bakis.place(self)
        else:
            self.focus=np.average(arm.pose()[0,[arm.keys['R_Eye'],arm.keys['L_Eye']],:3,3],axis=0)
        rest=arm.pose()[0]
        self.inverse=np.linalg.inv(rest[arm.joints])
        self.bindhip=rest[self.hip,:3,3]
        self.names=[src.nodes[i]['name'] for i in arm.joints]
        self.pace={}
        self.motion={clip['name']:self.tracks(clip) for clip in src.doc['animations']}
        if self.conf.get('drape',False):
            from etek import prepare
            prepare(self)
        self.weights()

    def tracks(self,clip):
        t,ch=self.src.readclip(clip)
        t=t-t[0]
        name=clip['name']
        for (i,kind),values in ch.items():
            if kind=='rotation':
                if i==self.base:values[:]=(self.turn*Rotation.from_quat(values)).as_quat()
            elif kind=='translation' and i==self.hip:values*=self.scale
            else:raise ValueError((name,i,kind))
        pose=self.arm.pose(ch)
        h=pose[:,self.hip,:3,3]
        delta=(h[-1]-h[0])*[1,0,1]
        length=np.linalg.norm(delta)
        travel=np.outer(t/t[-1],delta)
        if length>.35:travel+=np.mean(h-self.bindhip-travel,axis=0)*[1,0,1]
        if name in ('wave_goodbye_01','wave_goodbye_02','greet_03'):
            drift=(h-self.bindhip-travel)*[1,0,1]
            radius=np.linalg.norm(drift,axis=1).max()
            # Sağa dönerek adım atan karakterin öne doğru ilerleyişini
            # koru. Oturma ve dar alandaki el sallama için sınır ayrı.
            extent=self.conf.get('travel',{}).get(name,.084)
            travel+=drift*(1-min(1,extent*self.height/max(.001,radius)))
        ch[self.hip,'translation']-=np.einsum('fji,fj->fi',pose[:,self.base,:3,:3],travel)
        self.fit(ch,name)
        close_loop(ch,t)
        return t,ch,round(float(length/t[-1]),3) if length>.35 else 0

    def fit(self,ch,name):
        robe=self.conf.get('robe',True)
        for (i,kind),values in ch.items():
            if kind!='rotation':continue
            node=self.arm.nodes[i]
            joint=node['name']
            part=joint[2:] if joint.startswith(('L_','R_')) else joint
            scale=1.
            if part.startswith(('Mid','Pinky','Index','Ring','Thumb')):
                scale=self.conf.get('finger',.6)
            if part in ('Thigh','Calf','Foot','ToeBase'):
                scale=self.conf.get('leg',{}).get(name, (.64 if robe else .91) if name=='run' else (.85 if robe else 1.) if name in ('walk','greet_01') else 1.)
            if part in ('Hip','Waist','Spine01','Spine02') and name=='run':
                scale=.78 if robe else .94
            if part in ('Upperarm','Forearm','Clavicle') and name=='run':
                scale=.90
            if scale!=1.:
                home=Rotation.from_quat(node['rotation'])
                diff=(home.inv()*Rotation.from_quat(values)).as_rotvec()
                values[:]=(home*Rotation.from_rotvec(scale*diff)).as_quat()
        # Tripo selamının eli yüzü kapatmasın. Yükselmiş kolu, gövdeye
        # göre omuzdan dışa doğru döndür, bileğin hareketini sakla.
        pose=self.arm.pose(ch)
        for s,sign in [('R_',-1),('L_',1)]:
            i=self.arm.keys[s+'Upperarm']
            hand=self.arm.keys[s+'Hand']
            m=pose[:,i,:3,3]
            w=pose[:,hand,:3,3]
            raise_hand=ease(((w[:,1]-m[:,1])/self.height+.17)/.24) if name=='greet_01' and s=='R_' else np.zeros(len(w))
            parent=pose[:,self.arm.parents[i],:3,:3]
            swing=self.conf.get('swing',-49)*raise_hand
            spread=-sign*(self.conf.get('spread',1.35)*(1-raise_hand)+self.conf.get('wave',3.)*raise_hand)
            turn=Rotation.from_euler('yz',np.column_stack([swing,spread]),degrees=True).as_matrix()
            new=parent.transpose(0,2,1)@turn@pose[:,i,:3,:3]
            ch[i,'rotation']=Rotation.from_matrix(new).as_quat()

    def positions(self,pose,mask):
        mats=(pose[:,self.arm.joints]@self.inverse)[:,:,:3,:]
        return skin(self.pos[mask],self.j[mask],self.w[mask],mats)

    def convert(self):
        clips={}
        for name,(t,keys,speed) in self.motion.items():
            ch={k:v.copy() for k,v in keys.items()}
            # Yalnız zemin denetiminde her iki tabanın ve etek ucunun
            # eş aralıklı alt kümesini kullan. Ayrı tam ağ doğrulaması yapılır.
            actor=copy(self)
            low=np.where(self.pos[:,1]<.145*self.height)[0]
            if len(low)>4400:
                idx=np.union1d(low[np.linspace(0,len(low)-1,3700,dtype=int)],np.flatnonzero(self.pos[:,1]<.006))
                actor.pos,actor.j,actor.w=self.pos[idx],self.j[idx],self.w[idx]
            pose=self.arm.pose(ch)
            correction,pace=ground(actor,name if name!='greet_01' else 'walk',t,pose,speed)
            ch[self.hip,'translation']+=correction
            if self.conf.get('plant',True):
                from temasli import apply
                pace=apply(self,name,t,ch,pace)
            self.pace[name]=pace
            clips[name]=t,ch,speed
            print('Hareket',name,len(t),round(t[-1],3),'sn',self.pace[name],'m/s',flush=True)
        return clips


    def weights(self):
        # UV dikişindeki örtüşen köşeler aynı etkilere sahip olmalı. Studio'ya
        # verilen alt ağa ait köşeler hedefte mevcut. Bunları sabit tutarak
        # komşu üçgenler boyunca yay. Yakın ama ayrı parmakları karıştırma.
        src=self.src
        points,rev=np.unique(self.pos,axis=0,return_inverse=True)
        rev=rev.ravel()
        tri=rev[self.faces]
        i,j=tri.ravel(),np.roll(tri,-1,axis=1).ravel()
        dist=np.linalg.norm(points[i]-points[j],axis=1)
        neighbor=csr_matrix((1/np.maximum(.0018,dist),(i,j)),shape=(len(points),len(points)))
        neighbor=neighbor+neighbor.T
        adjacency=neighbor.multiply((1/np.maximum(neighbor.sum(1).A1,1))[:,None]).tocsr()
        size=len(points)
        w=np.zeros((size,len(self.names)),dtype='f4')
        d,k=cKDTree(points).query(self.proto)
        jj=src.attr('JOINTS_0')
        ww=src.attr('WEIGHTS_0')
        for t in range(4):
            ok=(jj[:,t]<w.shape[1])&(d<.0015)
            np.add.at(w,(k[ok],jj[ok,t]),ww[ok,t])
        total=w.sum(1)
        fixed=total>.00001
        w[fixed]/=total[fixed,None]
        for _ in range(16):
            active=~fixed
            if not active.any():break
            w[active]=adjacency[active]@w
            den=w[active].sum(1)
            w[active]/=np.maximum(den[:,None],.000001)
            fixed[active]=den>.00001
        if not fixed.all():
            anchor=np.where(fixed)[0]
            w[~fixed]=w[anchor[cKDTree(points[anchor]).query(points[~fixed])[1]]]
        # Oldukça küçük önkol ve parmak üçgenlerinin üyeliklerini koru.
        x,y,z=(points/self.height).T
        cutoff=self.conf.get('sleeve',.632)
        sub=np.flatnonzero(y<cutoff)
        _,idx=connected_components(neighbor[sub][:,sub],directed=False)
        torso=np.zeros(len(y),bool)
        torso[sub]=np.isin(idx,np.unique(idx[y[sub]<.22]))
        upper=np.array([n.startswith(('R_','L_')) and n[2:].startswith(('Thumb','Index','Mid','Ring','Pinky','Hand','Forearm','Upperarm','Clavicle')) for n in self.names])
        arm=(~torso)&(y<cutoff)&(abs(x)>.126)
        def blend(alpha,items):
            group=np.flatnonzero(alpha>1.e-6)
            t=np.clip(alpha[group],0,1)
            w[group]*=1-t[:,None]
            for name,v in items.items():
                w[group,self.names.index(name)]+=t*(v if np.isscalar(v) else v[group])
        # Bağımsız çizme bağlantısını komşulukla seç. Etek paçasına çok
        # yaklaşan ayakkabıyı diğer bacaktan ve giysiden ayır.
        if self.conf.get('robe',True):
            floor=self.conf.get('boot',.1115)
            sub=np.flatnonzero(y<floor)
            cnt,idx=connected_components(neighbor[sub][:,sub],directed=False)
            foot=np.zeros(len(y),bool)
            for lab in np.unique(idx[y[sub]<.025]):
                part=sub[idx==lab]
                if y[part].max()>.04:foot[part]=True
            if foot.sum()>.99*len(sub) or not foot.any():
                foot=(y<self.conf.get('ankle',.09))
            # Eller bekleme duruşunda uyluk hizasındadır, kumaşa eklenmesin.
            robe=ease((.575-y)/.10)*ease((self.conf.get('width',.198)-abs(x))/.055)
            side=ease(.5+x/self.conf.get('hip_width',.28))
            calf=ease((.342-y)/.172)
            leg=ease((.524-y)/.217)
            robe*=np.where(foot,ease((y-floor+.009)/.03),np.maximum(ease((y-floor+.013)/.027),ease((abs(x)-.105)/.033)))
            if self.conf.get('boot',.1115)>.1:
                # Ağın yeni alt ucundan yukarıya doğru bota ait köşeleri bul.
                loose=np.where((~foot)&(y<floor))[0]
                lab=np.zeros(len(y),'f4')
                lab[loose]=1.
                for _ in range(11):
                    lab=np.maximum(lab,np.minimum(1,2.8*(adjacency@lab)))
                    lab[foot]=0
                robe=np.maximum(robe,lab)
            if self.conf.get('apron'):
                # Önlük önde tek panel. Arkadaki ayrı paçalar uyluk ve
                # dizin özgün ağırlıklarını izlesin. Yan dikişlerde karıştır.
                near,far=self.conf['apron']
                robe=ease((.56-y)/.092)*ease((self.conf.get('width',.207)-abs(x))/.044)
                robe*=ease((y-floor+.032)/.053)*ease((z-near)/(far-near))
                foot=(y<self.conf.get('ankle',.105))
            if self.conf.get('keep_fingers',False):
                # Geniş kaftan eli bağ pozunda örtebilir. Giysi maskesi
                # bağımsız el bileşenindeki Studio ağırlıklarını ezmesin.
                hands=np.array([n[2:].startswith(('Thumb','Index','Mid','Ring','Pinky','Hand'))
                                and n[:2] in ('R_','L_') for n in self.names])
                hand=w[:,hands].sum(1)>.5
                if self.conf.get('protect_arm',False):
                    # Bağımsız ve neredeyse bütünüyle kola bağlı köşeler
                    # komşu avuç tarafından bilekten aşağı çekilmesin.
                    hand|=w[:,upper].sum(1)>.999
                robe[arm&hand]=0.
            if self.conf.get('drape',False):
                from etek import add_weights
                add_weights(self,blend,robe,x,y)
            else:
                blend(robe,{'Pelvis':1-leg,'L_Thigh':leg*(1-calf)*side,'R_Thigh':leg*(1-calf)*(1-side),
                            'L_Calf':leg*calf*side,'R_Calf':leg*calf*(1-side)})
            for tag,sign in [('R_',-1),('L_',1)]:
                footmask=foot*(sign*x>0)*ease((floor-y)/.035)
                toe=ease((z-.038)/.039)*ease((.059-y)/.036)
                boot=ease((.086-y)/.041)
                blend(footmask,{tag+'Calf':1-boot,tag+'Foot':boot*(1-toe),tag+'ToeBase':boot*toe})
            print('Çizme ve etek',int(foot.sum()),int((robe>.5).sum()),flush=True)
        # Koltuk altı ile uzun kıyafetin parmaklara uzanan rastgele etkilerini sil.
        # Kıyafet ve ayrı kol parçalarının çoğunluk etkisini koru.
        for mask,remove in [(torso,upper),(arm,~upper)]:
            z0=w[:,remove].sum(1)
            bad=mask&(z0>.001)
            anchor=mask&(z0<.001)
            if bad.any() and anchor.any():
                closest=cKDTree(points[anchor]).query(points[bad])[1]
                t=ease((cutoff-y[bad])/.064)
                w[bad]+=(w[anchor][closest]-w[bad])*t[:,None]
        # Ten, saç ve başlık tek kafa hareketi izler. Omuzdaki örtüye
        # yaklaşınca göğüs ve boyun ağırlıkları kademeli geri gelir.
        tight=ease((y-self.focus[1]/self.height+.084)/.045)*ease((.118-abs(x-self.focus[0]/self.height))/.047)
        blend(tight,{'Head':1.})
        if self.conf.get('belt'):
            lo,hi=self.conf['belt']
            belt=ease((hi+.048-y)/.048)*ease((y-lo+.043)/.043)*ease((.145-abs(x))/.028)
            blend(belt*torso,{'Waist':1.})
        factor=ease((y-.069)/.056)*ease((.855-y)/.051)
        fingers=(abs(x)>.21)&(y<.54)
        iters=self.conf.get('smooth',14)
        for it in range(iters):
            b=(.52 if it<4 else .51*factor) if it>=2 else .58
            b=np.where(fingers,b*(1 if it<3 else .08),b)
            w+=(adjacency@w-w)*b[:,None]
        blend(tight,{'Head':1.})
        if self.conf.get('refine',False):
            from gerinim import relax
            w=relax(self,w,points,rev,steps=8)
        idx=np.argpartition(-w,3,axis=1)[:,:4]
        v=np.take_along_axis(w,idx,axis=1)
        order=np.argsort(-v,axis=1)
        val=np.take_along_axis(v,order,axis=1)
        ix=np.take_along_axis(idx,order,axis=1)
        val=np.where(val>1e-5,val,0)
        val/=val.sum(1,keepdims=True)
        assert np.all(np.isfinite(val))
        if self.conf.get('balance',True):
            from denge import adjust
            val=adjust(self,points,rev,ix,val)
            val[val<.000001]=0.
            val/=val.sum(1,keepdims=True)
        if self.conf.get('wrist_guard'):
            wrist_guard(self.arm,points,ix,val,self.conf['wrist_guard'])
        if self.conf.get('wrist_blend'):
            wrist_blend(self.arm,points,ix,val,self.conf['wrist_blend'])
        ix[val==0]=0
        self.j=ix[rev].astype('u1')
        self.w=val[rev].astype('f4')

def write(a,clips,output,compress=False,info=None):
    # Yoğun ağın doğrulamasında GLB'yi diske yazmadan bellekte döndür.
    # Bu aşamada taban ve omuz kanalları HD sürümden hazır gelir.
    if output is None and (not compress or a.conf.get('full_sole') or a.conf.get('arm_space')):
        raise ValueError('Bellek çıktısı için hareketleri hazırlanmış sıkıştırılmış bir ağ gerekli')
    b=Builder(a.conf.get('name','Ayşe Hatun'))
    b.geometry(a.pos,a.norm,a.uv,a.tangent,a.faces)
    attrs=b.prim['attributes']
    attrs['JOINTS_0']=b.acc(a.j,5121,34962)
    attrs['WEIGHTS_0']=b.acc(a.w,5126,34962)
    b.materials(a.surface)
    doc=b.doc
    doc['asset']['generator']='Beylikten Cihana · Tripo Studio / Codex'
    doc['nodes']=a.arm.nodes+[dict(name='Model_'+a.key,mesh=0,skin=0)]
    doc['scenes'][0]['nodes']=[a.base,len(a.arm.nodes)]
    doc['skins']=[dict(name='Tripo',skeleton=a.base,joints=a.arm.joints,
        inverseBindMatrices=b.acc(a.inverse.transpose(0,2,1).reshape(-1,16)))]
    doc['animations']=[]
    for name,(times,ch,speed) in clips.items():
        samplers,tracks=[],[]
        ti=b.acc(times[:,None],bounds=True)
        single=None
        for (node,path),v in ch.items():
            if path=='rotation':v=quat(v)
            if np.ptp(v,axis=0).max()<1.e-7:
                if single is None:single=b.acc(np.zeros((1,1)),bounds=True)
                ipt=single
                v=v[:1]
            else:ipt=ti
            tracks.append(dict(sampler=len(samplers),target=dict(node=node,path=path)))
            samplers.append(dict(input=ipt,output=b.acc(v),interpolation='LINEAR'))
        doc['animations'].append(dict(name=name,channels=tracks,samplers=samplers,
             extras=dict(inPlace=True,sourceSpeedMps=speed,strideSpeedMps=a.pace[name])))
    if info:doc['extras']=info
    if compress:
        out=mesh(glb(doc,bytes(b.data)),True)
        if output is not None:
            output.parent.mkdir(exist_ok=True,parents=True)
            tmp=output.with_suffix('.glb.tmp')
            tmp.write_bytes(out)
            tmp.replace(output)
        print(output.name if output is not None else 'Bellekte GLB',len(out),hashlib.sha256(out).hexdigest(),flush=True)
    else:
        b.write(output)
    if a.conf.get('full_sole'):
        from temasli import level_soles
        updated=level_soles(output.read_bytes())
        temp=output.with_suffix('.taban.tmp')
        temp.write_bytes(updated)
        temp.replace(output)
    if a.conf.get('arm_space'):
        from kol import arm_space
        updated=arm_space(output.read_bytes(),a.conf['arm_space'])
        temp=output.with_suffix('.kol.tmp')
        temp.write_bytes(updated)
        temp.replace(output)
        print('Omuz konumu',output.name,len(updated),hashlib.sha256(updated).hexdigest(),flush=True)
    count=len(a.faces)
    if a.conf.get('hand_revision'):
        from eller import model
        updated,count=model(output,a.conf['hand_revision'],compress)
        temp=output.with_suffix('.el.tmp')
        temp.write_bytes(updated)
        temp.replace(output)
        print('El yüzeyi',output.name,count,hashlib.sha256(updated).hexdigest(),flush=True)
    if a.conf.get('hand_space'):
        # Yeni avuç geometrisi ile elbise arasında kalan hareket payı.
        from kol import arm_space
        updated=arm_space(output.read_bytes(),a.conf['hand_space'])
        temp=output.with_suffix('.elk.tmp')
        temp.write_bytes(updated)
        temp.replace(output)
        print('El açıklığı',output.name,len(updated),hashlib.sha256(updated).hexdigest(),flush=True)
    if a.conf.get('finger_bend'):
        from bogum import apply
        updated=apply(output.read_bytes(),a.conf['finger_bend'])
        temp=output.with_suffix('.bogum.tmp')
        temp.write_bytes(updated)
        temp.replace(output)
        print('Parmak hareketi',output.name,len(updated),hashlib.sha256(updated).hexdigest(),flush=True)
    if a.conf.get('palm_space'):
        from kol import arm_space
        updated=arm_space(output.read_bytes(),a.conf['palm_space'])
        temp=output.with_suffix('.avuç.tmp')
        temp.write_bytes(updated)
        temp.replace(output)
    d=Data(output if output is not None else out)
    err=np.max(abs(d.matrices(d.pose())-np.eye(4)[:3]))
    assert err<1.e-5 and np.allclose(d.attr('WEIGHTS_0').sum(1),1,atol=1.e-6)
    assert len(d.doc['animations'])==4 and count==len(d.acc(d.doc['meshes'][0]['primitives'][0]['indices']))//3
    if output is None:return out
    return count

def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('body',type=Path)
    cli.add_argument('output',type=Path)
    cli.add_argument('--rig',default=ROOT/'Studio'/'ayse-rig.glb',type=Path)
    cli.add_argument('--config',type=Path)
    cli.add_argument('--sikistir',action='store_true')
    args=cli.parse_args()
    config=json.loads(args.config.read_text()) if args.config else {'eyes':[80.25,91.,119.5,91.]}
    a=Actor(args.body,args.rig,config)
    clips=a.convert()
    write(a,clips,args.output,args.sikistir)

if __name__=='__main__':main()
