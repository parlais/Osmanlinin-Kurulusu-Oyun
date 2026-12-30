"""Adım sırasında bir bütün olarak dönen, iki çizmenin üzerine dökülen etek."""
from yuzey import np, Rotation
from scipy.ndimage import gaussian_filter1d
from bagla import quat
LEVELS=(.455,.386,.329,.278,.222,.163,.107)
def prepare(a):
    arm=a.arm
    h=a.height
    pose=arm.pose()[0]
    parent=a.hip
    frame=pose[parent]
    # Bu yardımcılar yalnız kumaşın üstünde etkili. Tripo'nun iskeletinin
    # mevcut adları, hiyerarşisi ve gövde hareketi korunur.
    extra=[]
    for k,level in enumerate(LEVELS):
        for sign in (-1,1):
            name='Etek'+str(k)+('R' if sign<0 else 'L')
            p=np.array([.145*sign,level,.0])*h
            idx=len(arm.nodes)
            arm.nodes.append(dict(name=name,translation=(frame[:3,:3].T@(p-frame[:3,3])).tolist(),
                 rotation=Rotation.from_matrix(frame[:3,:3].T).as_quat().tolist()))
            arm.nodes[parent].setdefault('children',[]).append(idx)
            arm.parents[idx]=parent;arm.joints.append(idx);arm.order.append(idx)
            arm.keys[name]=idx;a.names.append(name)
            extra.append((idx,p))
    a.inverse=np.linalg.inv(arm.pose()[0,arm.joints])
    rest=arm.pose()[0]
    for clip,(t,ch,_) in a.motion.items():
        rig=arm.pose(ch)
        anchor=rig[:,parent,:3,:3].transpose(0,2,1)
        def part(tag):
            return rig[:,arm.keys[tag],:3,3],rest[arm.keys[tag],:3,3]
        def temporal(p):
            x=np.roll(p[:-1],1,axis=0)*.22+p[:-1]*.78
            y=gaussian_filter1d(x,.83,axis=0,mode='wrap')
            return np.concatenate((y,y[:1]))
        for k,level in enumerate(LEVELS):
            pair=[]
            for side in ('R_','L_'):
                # Diz ve ayak geçişi için yumuşak bükülme.
                top,h0=part(side+'Thigh')
                knee,k0=part(side+'Calf')
                bottom,b0=part(side+'Foot')
                low=np.clip((h0[1]-level*h)/(h0[1]-b0[1]),0,1)
                centerline=(1-low)*(top-h0)+low*(bottom-b0)
                peak=(h0[1]-k0[1])/(h0[1]-b0[1])
                flex=(knee-k0)-(1-peak)*(top-h0)-peak*(bottom-b0)
                bend=np.sin(np.pi*low)**1.38
                pair.append(centerline+flex*(.78*bend))
            center=(pair[1]+pair[0])*.5
            diff=(pair[1]-pair[0])*.5
            lead=np.interp(level,[.10,.26,.46],[.84,.59,.26])
            angle=-np.arctan2(diff[:,2],np.maximum(.058*h,.122*h+diff[:,0]*.32))*lead
            tilt=np.arctan2(diff[:,1],.155*h)*(.34 if k>=5 else .20)
            angle=temporal(angle)
            tilt=temporal(tilt)
            # Yedi yatay halkada dönüş ve uçuşma. Arka çizme kalktığında
            # ona yakın yarı etek daha çok yükselir.
            rot=Rotation.from_euler('yz',np.stack((angle,tilt),axis=-1))
            pc=temporal(center)
            forward=temporal(diff)
            for j,sign in enumerate((-1,1)):
                idx,p=extra[k*2+j]
                v=p+pc
                # Boyuna hareketi diz ile taban arasında pay et.
                v[:,0]+=sign*(.25*forward[:,0]-.017*h*np.abs(angle))
                v[:,1]+=sign*forward[:,1]*(.59 if k<5 else .71)
                v[:,2]+=sign*forward[:,2]*(.87 if k<5 else .95)
                ch[idx,'translation']=np.einsum('fij,fj->fi',anchor,v-rig[:,parent,:3,3])
                ch[idx,'rotation']=quat(Rotation.from_matrix(anchor@rot.as_matrix()).as_quat())

def add_weights(a,blend,robe,x,y):
    across=np.clip(.5+x/.29,0,1)
    v={}
    levels=np.array((.524,*LEVELS))
    for i,h in enumerate(levels):
        r=np.ones(len(y))
        if i>0:r=np.minimum(r,(levels[i-1]-y)/(levels[i-1]-h))
        if i<len(levels)-1:r=np.minimum(r,(y-levels[i+1])/(h-levels[i+1]))
        r=np.maximum(0,r)
        if i==0:v['Pelvis']=r
        else:
            v['Etek%dR'%(i-1)]=r*(1-across)
            v['Etek%dL'%(i-1)]=r*across
    blend(robe,v)
