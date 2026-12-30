from yuzey import *
from tempfile import TemporaryDirectory
def adjust(a,pos,rev,ids,weights):
    # Elin en yüksek noktası ve ayak uçları dahil, gerçek Tripo kliplerinden örnekler.
    series=[]
    for name,(t,ch,_) in a.motion.items():
        i=np.linspace(0,len(t)-2,{'idle':6,'walk':8,'run':11}.get(name,13),dtype=int)
        pose=a.arm.pose(ch)
        if 'greet' in name or 'wave' in name:
            wrist=pose[:,a.arm.keys['R_Hand'],1,3]
            i=np.unique(np.r_[i,np.argmax(wrist)])
        series.append((pose[i][:,a.arm.joints]@a.inverse)[:,:,:3,:])
    basis=np.concatenate(series)
    faces=rev[a.faces]
    edges=np.stack([faces.ravel(),np.roll(faces,1,axis=1).ravel()],axis=1)
    edges=edges[edges[:,0]<edges[:,1]]
    data=struct.pack('<IIIIII',len(pos),len(edges),len(basis),len(a.arm.joints),a.conf.get('steps',31),0)
    for v,dtype in ((pos,'f4'),(edges,'u4'),(basis,'f4'),(ids,'u1'),(weights,'f4')):
        data+=np.ascontiguousarray(v,dtype=dtype).tobytes()
    with TemporaryDirectory() as folder:
        exe=Path(folder)/'denge'
        subprocess.run(['g++','-std=c++17','-O3','-march=native','-ffast-math',str(HERE/'denge.cpp'),'-o',str(exe)],check=True)
        out=subprocess.run([str(exe)],input=data,stdout=subprocess.PIPE,check=True).stdout
    return np.frombuffer(out,dtype='f4').reshape(-1,4).copy()
