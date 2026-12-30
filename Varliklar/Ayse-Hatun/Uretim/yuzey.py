"""Tripo'nun ilk GLB'sinden dokuyu koruyan yerel yüzey ve iskelet girdisi çıkar."""
import argparse, io, sys, struct, json, subprocess
from pathlib import Path
from copy import deepcopy
from hashlib import sha256
HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0,str(ROOT.parent/'Hareket'))
from veri import Data, np, Rotation, glb, pad, TYPES
from PIL import Image

def unit(x):
    return x / np.maximum(1e-12, np.linalg.norm(x, axis=-1, keepdims=True))

def pack(p,n,u,f,target=0,prop=False,*,max_error=None):
    cmd=['node',str(HERE/'indirge.mjs')]
    if prop:cmd.append('--nesne')
    if max_error is not None:cmd.append('--sapma='+str(max_error))
    blob=struct.pack('<III',len(p),len(f),target)+b''.join(np.ascontiguousarray(q,dtype='<f4').tobytes() for q in (p,n,u))+f.astype('<u4').tobytes()
    out=subprocess.run(cmd,input=blob,stdout=subprocess.PIPE,check=True).stdout
    return np.frombuffer(out,'<u4' if target else '<f4').reshape(-1,3 if target else 4)

def clean(p,n,u,f):
    # Aynı konumdaki tekrarlanmış indis veya sıfır alanlı yüzleri ayrı tut.
    ok=np.ones(len(f),dtype=bool)
    for start in range(0,len(f),250000):
        ix=slice(start,start+250000)
        a,b,c=p[f[ix]].transpose(1,0,2).astype(float)
        ok[ix]=np.sum(np.cross(b-a,c-a)**2,axis=1)>1.e-30
    if not ok.all():
        print('Sıfır alanlı üçgen',int((~ok).sum()),flush=True)
        f=f[ok]
    used=np.zeros(len(p),dtype=bool);used[f]=True
    ix=np.flatnonzero(used)
    if not used.all():
        f=(np.cumsum(used,dtype='<u4')-1)[f]
        p,n,u=p[ix],n[ix],u[ix]
    return p,n,u,f,ix

def tangents(p,n,u,f):
    t=pack(p,n,u,f)
    assert len(t)==f.size
    k=f.ravel()
    a=np.full(len(p),-1,np.int32);b=a.copy()
    sign=t[:,3]>0
    ix=np.arange(len(k),dtype=np.int32)
    a[k[sign]]=ix[sign];b[k[~sign]]=ix[~sign]
    # Aynı UV'nin sağ ve sol elli kullanıldığı köşelerde bir eş daha oluştur.
    shared=np.flatnonzero((a>=0)&(b>=0))
    pick=np.r_[np.where(a>=0,a,b),b[shared]]
    points=np.r_[np.arange(len(p)),shared]
    if len(shared):
        extra=np.arange(len(p),dtype=np.uint32)
        extra[shared]=len(p)+np.arange(len(shared))
        k=k.copy();k[~sign]=extra[k[~sign]];f=k.reshape(-1,3)
        p,n,u=p[points],n[points],u[points]
    t=t[pick].copy()
    t[:,:3]-=n*(n*t[:,:3]).sum(1,keepdims=True)
    bad=(np.linalg.norm(t[:,:3],axis=1)<.001)
    if np.any(bad):
        axis=np.eye(3)[np.abs(n[bad]).argmin(1)]
        t[bad,:3]=np.cross(n[bad],axis)
    t[:,:3]=unit(t[:,:3])
    t[:,3]=np.where(t[:,3]<0,-1.,1.)
    return p,n,u,t,f,points

def picture_info(d):
    out=[]
    for img in d.doc.get('images',[]):
        data=d.block(img['bufferView'])
        with Image.open(io.BytesIO(data)) as pic: size=list(pic.size)
        out.append(dict(type=img['mimeType'],size=size,bytes=len(data),sha256=sha256(data).hexdigest()))
    return out

class Builder:
    def __init__(self,name):
        self.data=bytearray()
        self.doc={'asset':{'version':'2.0','generator':'Beylikten Cihana / K31'},'buffers':[],
            'bufferViews':[],'accessors':[],'nodes':[{'mesh':0,'name':name}],'scene':0,'scenes':[{'nodes':[0]}]}
    def block(self,data,target=None):
        desc=dict(buffer=0,byteOffset=len(self.data),byteLength=len(data))
        if target:desc['target']=target
        self.doc['bufferViews'].append(desc)
        self.data.extend(data);self.data.extend(b'\x00'*(-len(data)%4))
        return len(self.doc['bufferViews'])-1
    def acc(self,x,typ=5126,usage=None,bounds=False,normalized=False):
        x=np.asarray(x,dtype=TYPES[typ]);assert np.isfinite(x).all()
        meta=dict(bufferView=self.block(x.tobytes(),usage),componentType=typ,count=len(x),
            type={1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4',16:'MAT4'}[x.shape[1]])
        if bounds:meta.update(min=x.min(0).tolist(),max=x.max(0).tolist())
        if normalized:meta['normalized']=True
        self.doc['accessors'].append(meta)
        return len(self.doc['accessors'])-1
    def geometry(self,p,n,u,t,f):
        assert int(f.max())<len(p)
        attrs={key:self.acc(ar,5126,34962,key=='POSITION') for key,ar in [('POSITION',p),('NORMAL',n),('TEXCOORD_0',u),('TANGENT',t)] if ar is not None}
        self.prim={'attributes':attrs,'indices':self.acc(f.reshape(-1,1),5125 if len(p)>=65535 else 5123,34963)}
        self.doc['meshes']=[dict(name=self.doc['nodes'][0]['name'],primitives=[self.prim])]
    def materials(self,d):
        self.prim['material']=0
        for k in ['materials','textures','samplers']:
            if k in d.doc:self.doc[k]=deepcopy(d.doc[k])
        self.doc['images']=[dict(mimeType=im['mimeType'],bufferView=self.block(d.block(im['bufferView']))) for im in d.doc['images']]
        for k in ['extensionsUsed','extensionsRequired']:
            ex=[x for x in d.doc.get(k,[]) if x not in ('EXT_meshopt_compression','KHR_mesh_quantization')]
            if ex:self.doc[k]=ex
    def write(self,p):
        path=Path(p);path.parent.mkdir(parents=True,exist_ok=True)
        temp=path.with_suffix('.glb.tmp')
        temp.write_bytes(glb(self.doc,bytes(self.data)))
        digest=sha256(temp.read_bytes()).hexdigest()
        temp.replace(path)
        print(path.name,path.stat().st_size,digest,flush=True)

def read_surface(d,height=1.67,yaw=-90):
    i,=[i for i,v in enumerate(d.nodes) if 'mesh' in v]
    a=d.pose()[0,i]
    r=Rotation.from_euler('y',yaw,degrees=True).as_matrix()@a[:3,:3]
    p=d.attr('POSITION')@r.T
    n=unit(d.attr('NORMAL')@np.linalg.inv(r))
    if np.linalg.norm(n,axis=1).min()<.5: raise ValueError('Normal denetimi')
    p-=(p.max(0)+p.min(0))*.5
    p[:,1]-=p[:,1].min()
    p*=height/np.ptp(p[:,1])
    u=d.attr('TEXCOORD_0')
    primitive,=d.doc['meshes'][0]['primitives']
    f=d.acc(primitive['indices']).reshape(-1,3)
    return p.astype('f4'),n.astype('f4'),u.astype('f4'),f.astype('u4')

def info(p,n,u,f,h):
    mask=(abs(p[:,0])<.064*h)&(p[:,1]>.85*h)&(p[:,1]<.964*h)&(p[:,2]>.024*h)
    print('Ölçüler',np.round(np.ptp(p,axis=0),5),'köşe',len(p),'üçgen',len(f),'yüz bölgesi köşeleri',int(mask.sum()),flush=True)
    for sign in (-1,1):
        z=p[(p[:,1]<.051*h)&(sign*p[:,0]>0)]
        if len(z):print('Taban',sign,np.round(z.min(0),6),np.round(z.max(0),6),flush=True)
    for lo,hi in [(.896,.945),(.115,.675),(.52,.64)]:
        a=p[(p[:,1]>lo*h)&(p[:,1]<hi*h)]
        if len(a):print(lo,hi,'baş, gövde veya bel',np.round(a.min(0),4),np.round(a.max(0),4),flush=True)

def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('source',type=Path)
    cli.add_argument('--yaw',type=float,default=-90)
    cli.add_argument('--boy',type=float,default=1.67)
    cli.add_argument('--hedef',type=int,default=0)
    cli.add_argument('--cikti',type=Path)
    cli.add_argument('--girdi',type=Path)
    cli.add_argument('--nesne',action='store_true')
    cli.add_argument('--ad',default='Ayşe Hatun')
    cli.add_argument('--iz',type=Path)
    args=cli.parse_args()
    d=Data(args.source)
    print('Haritalar',picture_info(d),flush=True)
    p,n,u,f=read_surface(d,args.boy,args.yaw)
    info(p,n,u,f,args.boy)
    if not (args.cikti or args.girdi):return
    if args.hedef and len(f)>args.hedef:f=pack(p,n,u,f,args.hedef,args.nesne)
    p,n,u,f,origin=clean(p,n,u,f)
    if args.girdi:
        # Geometrinin aynı duruşta, çıplak ve UV'siz kopyası. Asıl modelin
        # 8K dokuları iskelet işleminde ikinci kere örneklenmez.
        b=Builder('K31');b.geometry(p,n,None,None,f);b.write(args.girdi)
    if args.cikti:
        p,n,u,t,f,x=tangents(p,n,u,f)
        origin=origin[x]
        info(p,n,u,f,args.boy)
        b=Builder(args.ad);b.geometry(p,n,u,t,f);b.materials(d);b.write(args.cikti)
    if args.iz:np.save(args.iz,origin.astype(np.uint32))

if __name__=='__main__':main()
