"""Çözülmüş glTF, sahne, iskelet ve hareket denetimi. Harici iletişim yok."""
from hazirla import *
from veri import glb,mesh,skin
from yuzey import picture_info
from scipy.spatial.transform import Rotation
def validate(path,full=False,*,payload=None):
    raw=path.read_bytes() if payload is None else payload
    d=Data(raw)
    doc=d.doc
    validator=subprocess.run(['node',str(here/'gltf.cjs')],input=glb(doc,d.buf.tobytes()),stdout=subprocess.PIPE)
    report=json.loads(validator.stdout.decode())
    if validator.returncode:raise ValueError(report)
    assert len(d.joints)>=1 and len(d.doc['animations'])==4
    assert np.max(abs(d.matrices(d.pose())-np.eye(4)[:3]))<1e-5
    assert not any('uri' in i for i in doc.get('images',[])+doc['buffers'])
    p=d.attr('POSITION');weights=d.attr('WEIGHTS_0');bones=d.attr('JOINTS_0')
    assert weights.min()>=0 and abs(weights.sum(1)-1).max()<1.e-5
    assert bones.max()<len(d.joints) and np.isfinite(p).all()
    idx=d.acc(doc['meshes'][0]['primitives'][0]['indices']).ravel()
    assert idx.max()<len(p) and idx.size%3==0
    height=float(np.ptp(p[:,1]))
    rest=d.pose()[0]
    focus=rest[[d.keys[i] for i in ('L_Eye','R_Eye')],:3,3].mean(0)
    face=(abs(p[:,0]-focus[0])<.043*height)&(abs(p[:,1]-focus[1])<.053*height)&(p[:,2]>focus[2]-.025*height)
    selected=np.flatnonzero(face)
    assert len(selected)>=20
    tri=len(idx)//3
    surfaces=picture_info(d)
    stats=dict(file=path.name,bytes=len(raw),sha256=hashlib.sha256(raw).hexdigest(),gltf=report,
        height=round(height,4),triangles=tri,joints=len(d.joints),eyes=focus.tolist(),
        images=[i['size'][0] for i in surfaces],clips=[])
    low=np.flatnonzero(p[:,1]<height*.074)
    # Baş ve taban tüm anahtar anlarında, vücut ayrıca yayılmış noktalarda.
    face_pts=selected[::max(1,len(selected)//360)]
    low_pts=low[::max(1,len(low)//840)]
    for clip in doc['animations']:
        name=clip['name'];tt,ch=d.readclip(clip)
        pose=d.pose(ch)
        assert np.isfinite(pose).all()
        drift=np.max(abs(pose[-1]-pose[0]))
        if drift>1.e-4:raise ValueError((name,drift))
        head=d.keys['Head']
        points=d.positions(pose,face_pts)
        local=np.einsum('fji,fnj->fni',pose[:,head,:3,:3],points-pose[:,None,head,:3,3])
        face_dev=np.linalg.norm(local-local[:1],axis=-1).max()
        soles=d.positions(pose,low_pts)
        ground=soles[:,:,1].min(1)
        frame=np.linspace(0,len(tt)-1,17 if not full else 41,dtype=int)
        # Normal kadroda tüm köşeleri, yoğun ana ağda eş aralıklı örnekleri tara.
        mask=slice(None,None,max(1,len(p)//200000))
        body=d.positions(pose[frame],mask)
        if not np.isfinite(body).all():raise ValueError(name)
        speed=float(clip.get('extras',{}).get('strideSpeedMps',0))
        stats['clips'].append(dict(name=name,keys=len(tt),duration=round(float(tt[-1]),5),loopDeviation=round(float(drift),8),
               faceMm=round(float(face_dev*1000),2),groundMinMm=round(float(ground.min()*1000),3),
               groundMaxMm=round(float(ground.max()*1000),2),poseMaxM=round(float(body[:,:,1].max()),4),speed=speed))
    print(path,tri,'üçgen',len(d.joints),'eklem',stats['images'],report['numErrors'],report['numWarnings'],flush=True)
    return stats
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('path',type=Path);ap.add_argument('dest',type=Path);ap.add_argument('--full',action='store_true')
    args=ap.parse_args()
    r=validate(args.path,args.full)
    t=args.dest.with_suffix('.json.tmp');t.write_text(json.dumps(r,ensure_ascii=False,indent=2));t.replace(args.dest)
if __name__=='__main__':main()
