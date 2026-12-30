"""En yoğun Studio yüzeyine hareket aktar. Özgün Studio dosyasına dokunmaz."""
from yuzey import *
from canlandir import write
from veri import mesh
from tempfile import TemporaryDirectory
from types import SimpleNamespace

def apply_weights(old,full):
    s=old
    pos=s.attr('POSITION')
    tri=s.acc(s.doc['meshes'][0]['primitives'][0]['indices']).reshape(-1,3)
    data=struct.pack('<III',len(pos),len(tri),len(full))
    for ar,typ in [(pos,'f4'),(tri,'u4'),(s.attr('JOINTS_0'),'u1'),(s.attr('WEIGHTS_0'),'f4'),(full,'f4')]:
        data+=np.ascontiguousarray(ar,dtype=typ).tobytes()
    with TemporaryDirectory() as tmp:
        exe=Path(tmp)/'aktar'
        subprocess.run(['g++','-std=c++17','-O3','-march=native','-fopenmp',str(HERE/'aktar.cpp'),'-o',str(exe)],check=True)
        result=subprocess.run([str(exe)],input=data,stdout=subprocess.PIPE,check=True).stdout
    n=len(full)
    assert len(result)==24*n
    j=np.frombuffer(result,'u1',n*4,0).reshape(n,4)
    w=np.frombuffer(result,'f4',n*4,n*4).reshape(n,4)
    error=np.frombuffer(result,'f4',n,n*20)
    assert np.isfinite(w).all() and np.allclose(w.sum(1),1)
    err=np.percentile(error,[50,95,99.99,100])*1000
    print('Ana ağın hareket kopyasına uzaklığı (mm)',err.round(4),flush=True)
    if err[1]>1.4:raise ValueError('Yüzeyler uyuşmuyor')
    return j,w

def create(master,animated,dest,compress=True,yaw=-90):
    d=Data(master);s=Data(animated)
    tag=s.doc['meshes'][0]['name']
    height=float(np.ptp(s.attr('POSITION')[:,1]))
    p,n,u,f=read_surface(d,height,yaw)
    info(p,n,u,f,height)
    p,n,u,f,index=clean(p,n,u,f)
    if s.doc.get('extras',{}).get('eyeChart')=='K30':
        if s.doc['extras'].get('sheet')!='K30':
            raise ValueError('Göz adası yalnız K30 için')
        from goz_adasi import ac
        u,_=ac(p,u,f,height)
    revision=s.doc.get('extras',{}).get('handRevision')
    if revision:
        from eller import detail
        if s.doc['extras'].get('sheet','K31')!=revision:
            raise ValueError('El düzeltmesi bu kişiye ait değil')
        p,n,u,f=detail(revision,p,n,u,f)
    j,w=apply_weights(s,p)
    del d
    p,n,u,t,f,points=tangents(p,n,u,f)
    print('Ayrıntı',len(p),len(f),flush=True)
    # İskelet, portreli malzeme, hareketler ve adım hızları sadık biçimde kalır.
    arm=SimpleNamespace(joints=s.joints,nodes=s.nodes[:-1])
    inverse=s.acc(s.doc['skins'][0]['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
    assert list(arm.nodes)==s.nodes[:len(s.joints)]
    pace={};clips={}
    for clip in s.doc['animations']:
        name=clip['name'];times,ch=s.readclip(clip)
        clips[name]=times,ch,clip['extras']['sourceSpeedMps']
        pace[name]=clip['extras']['strideSpeedMps']
    a=SimpleNamespace(arm=arm,base=s.doc['skins'][0]['skeleton'],inverse=inverse,
         conf={'name':tag},key=s.nodes[-1]['name'].removeprefix('Model_'),surface=s,
         pos=p,norm=n,uv=u,tangent=t,faces=f,j=j[points],w=w[points],pace=pace)
    data=write(a,clips,dest,compress,dict(height=height,unit='metre',variant='Studio HD 3.5',triangles=len(f)))
    out=Data(dest if dest is not None else data)
    assert picture_info(out)==picture_info(s)
    print('Renk, normal, pürüz kanalları ve dört klip doğrulandı.',flush=True)
    return data

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('master',type=Path);ap.add_argument('animated',type=Path);ap.add_argument('dest',type=Path)
    ap.add_argument('--acik',action='store_true');ap.add_argument('--yaw',default=-90,type=int)
    opts=ap.parse_args()
    create(opts.master,opts.animated,opts.dest,not opts.acik,opts.yaw)
