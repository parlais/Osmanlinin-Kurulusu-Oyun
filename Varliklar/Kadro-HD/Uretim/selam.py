"""Tripo selamını aynı kişinin ayakta bekleme hareketiyle birleştir."""
from scipy.spatial.transform import Rotation,Slerp
import numpy as np
from bagla import close_loop,quat
from canlandir import ease
def standing(actor,options):
    name=options['clip']
    tx,idle,_=actor.motion['idle']
    t,source,_=actor.motion[name]
    time=np.clip((t-t[0])*min(1,tx[-1]/t[-1]),tx[0],tx[-1])
    def sample(pair,data):
        if pair[1]=='rotation':
            return Slerp(tx,Rotation.from_quat(data))(time).as_quat()
        return np.stack([np.interp(time,tx,x) for x in data.T],axis=1)
    body={pair:sample(pair,data) for pair,data in idle.items()}
    close_loop(body,t)
    side=options.get('side','L_')
    arm=actor.arm
    start,full,end,release=options['seconds']
    blend=ease((t-start)/(full-start))*ease((release-t)/(release-end))
    # Kemal Reis önce bir elini kaldırıp diğer eliyle veda ederken yürümeye
    # başlıyor. Yerinde gösterim için dönüşü, iki eli ve başı birlikte taşı.
    # Kalça ve bacaklar aynı kişinin beklemesinden gelir.
    torso=options.get('torso',False)
    # Kaynak omuz, dirsek, bilek ve parmak hareketlerini koru. Pelvis,
    # bacak, gövde ve karşı kol aynı Tripo iskeletinin ayakta duruşundan.
    upper=arm.keys['Waist' if torso else side+'Upperarm']
    parent=arm.parents[upper]
    if torso:
        children={upper}
        for j in arm.order:
            if arm.parents.get(j) in children:children.add(j)
    a=arm.pose(source)
    b=arm.pose(body)
    correction=Rotation.from_euler('yz',options.get('turn',[0,0]),degrees=True).as_matrix()
    for pair,local in source.items():
        j,field=pair
        tag=arm.nodes[j]['name']
        if field!='rotation':continue
        if torso:
            if j not in children:continue
        elif not tag.startswith(side) or not tag[len(side):].startswith(('Upperarm','Forearm','Hand','Index','Mid','Pinky','Thumb','Ring','Elbow')):
            continue
        target=Rotation.from_matrix(b[:,parent,:3,:3].transpose(0,2,1)@correction@a[:,upper,:3,:3]) if j==upper else Rotation.from_quat(local)
        home=Rotation.from_quat(body[pair])
        relative=quat((home.inv()*target).as_quat())
        if np.mean(relative[:,3])<0:relative=-relative
        length=np.linalg.norm(relative[:,:3],axis=1)
        theta=2*np.arctan2(length,relative[:,3])
        axis=relative[:,:3]/np.maximum(length[:,None],1e-8)
        body[pair]=quat((home*Rotation.from_rotvec(axis*(theta*blend)[:,None])).as_quat())
    close_loop(body,t)
    actor.motion[name]=t,body,0.
