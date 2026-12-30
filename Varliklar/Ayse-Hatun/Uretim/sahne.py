"""İskeletli ve sabit GLB yüzeylerini gerçek konum, UV ve malzemeleri ile çiz."""
import argparse, ctypes, io, tempfile, math, subprocess
from pathlib import Path
from functools import lru_cache
from yuzey import Data, np, HERE, Image, unit, Rotation
from scipy.spatial.transform import Slerp

@lru_cache()
def engine():
    with tempfile.TemporaryDirectory() as tmp:
        out=Path(tmp)/'ciz.so'
        subprocess.run(['g++','-O3','-march=native','-std=c++17','-ffast-math','-fPIC','-shared',str(HERE/'ciz.cpp'),'-o',str(out)],check=True)
        lib=ctypes.CDLL(str(out))
    lib.render.restype=None
    lib.render.argtypes=[ctypes.c_int]*5+[ctypes.c_void_p]*9
    return lib

def ptr(a):
    assert a.flags.c_contiguous
    return a.ctypes.data

def texture(src):
    with Image.open(io.BytesIO(src)) as f: tex=f.convert('RGB')
    n=tex.width
    assert n==tex.height and n&(n-1)==0
    m=np.empty(4*n*n,np.uint8)
    # Kaplama düzeyleri yalnızca rasterizer içinde. Kaynak JPEG baytları korunur.
    i=0
    while tex.width>=8:
        ar=np.asarray(tex).reshape(-1);m[i:i+len(ar)]=ar;i+=len(ar)
        tex=tex.reduce(2)
    return n,m

class Actor:
    def __init__(self,file,slot=0):
        self.d=d=Data(file) if not isinstance(file,Data) else file
        self.rest=d.pose()[0]
        self.ids=d.keys
        self.slot=slot
        self.node=next(i for i,n in enumerate(d.nodes) if n.get('mesh')==slot)
        a=d.doc['meshes'][slot]['primitives'][0]
        attr=lambda key:d.acc(a['attributes'][key])
        self.base=np.column_stack([attr('POSITION'),np.ones(len(attr('POSITION')))]).astype('f4')
        self.norm=attr('NORMAL').astype('f4')
        self.tang=attr('TANGENT').astype('f4')
        self.vtx=np.empty((len(self.base),12),np.float32)
        self.vtx[:,9]=self.tang[:,3]
        self.vtx[:,10:]=attr('TEXCOORD_0')
        self.idx=np.ascontiguousarray(d.acc(a['indices']).reshape(-1,3),np.int32)
        self.skinned='JOINTS_0' in a['attributes']
        if self.skinned:
            self.indices=attr('JOINTS_0')
            self.weights=attr('WEIGHTS_0').astype('f4')
        mat=d.doc['materials'][a['material']];pbr=mat['pbrMetallicRoughness']
        def get_image(spec):
            image=d.doc['textures'][spec['index']]['source']
            return d.block(d.doc['images'][image]['bufferView'])
        self.maps=[];sizes=[]
        for spec in (pbr['baseColorTexture'],mat['normalTexture'],pbr['metallicRoughnessTexture']):
            size,tex=texture(get_image(spec))
            self.maps.append(tex);sizes.append(size)
        self.sizes=np.array(sizes,'i4')
        self.clips={c['name']:c for c in d.doc.get('animations',[])}
        self.cache={}
        self.lib=engine()
    def sample(self,name,t):
        if name not in self.cache:
            tt,cc=self.d.readclip(self.clips[name])
            self.cache[name]=(tt,{k:Slerp(tt,Rotation.from_quat(v)) if k[1]=='rotation' else v for k,v in cc.items()})
        tt,cc=self.cache[name]
        times=(np.atleast_1d(t)-tt[0])%(tt[-1]-tt[0])+tt[0]
        ch={k:v(times).as_quat() if k[1]=='rotation' else np.column_stack([np.interp(times,tt,row) for row in v.T]) for k,v in cc.items()}
        return self.d.pose(ch)
    def skin(self,pose):
        if self.skinned:
            skin=self.d.matrices(pose[None])[0].astype('f4')
            mat=np.zeros((len(self.base),3,4),'f4')
            for k in range(4):mat+=skin[self.indices[:,k]]*self.weights[:,k,None,None]
            self.vtx[:,:3]=np.einsum('ijk,ik->ij',mat,self.base)
            self.vtx[:,3:6]=np.einsum('ijk,ik->ij',mat[:,:,:3],self.norm)
            self.vtx[:,6:9]=np.einsum('ijk,ik->ij',mat[:,:,:3],self.tang[:,:3])
        else:
            a=pose[self.node].astype('f4')
            self.vtx[:,:3]=self.base@a[:3].T
            self.vtx[:,3:6]=unit(self.norm@np.linalg.inv(a[:3,:3]))
            self.vtx[:,6:9]=unit(self.tang[:,:3]@a[:3,:3].T)
        return self.vtx
    def world(self,pose,key):
        return pose[self.ids[key],:3,3]
    def render(self,pose,cam,aa=2):
        w,h=cam.w,cam.h
        sh=np.zeros((h//3,w//3),np.uint8)
        out=np.zeros((h,w,4),np.uint8)
        mesh=self.skin(pose)
        self.lib.render(w,h,aa,len(mesh),len(self.idx),ptr(mesh),ptr(self.idx),*(ptr(m) for m in self.maps),
                        ptr(self.sizes),ptr(cam.params),ptr(out),ptr(sh))
        return out,sh

class Camera:
    def __init__(self,w,h,goal,span,yaw=0,pitch=0,dist=6,floor=False):
        self.w,self.h=w,h
        yaw=math.radians(yaw);pitch=math.radians(pitch)
        self.view=np.array((math.sin(yaw)*math.cos(pitch),math.sin(pitch),math.cos(yaw)*math.cos(pitch)))
        self.r=np.array((math.cos(yaw),0,-math.sin(yaw)))
        self.u=np.cross(self.view,self.r)
        self.goal=np.array(goal,dtype=float)
        self.d=dist
        self.f=h/span*self.d
        self.cx=w*.5;self.cy=h*.5
        key=unit(-.79*self.r+1.08*np.array((0,1,0))+.99*self.view)
        rim=unit(.74*self.r+.49*np.array((0,1,0))-.86*self.view)
        self.params=np.asarray([*self.goal,*self.r,*self.u,*self.view,self.d,self.f,self.cx,self.cy,*key,*rim,0,float(floor)],dtype=np.float32)
    def project(self,p):
        v=np.asarray(p)-self.goal
        scale=self.f/(self.d-v@self.view)
        return np.stack([self.cx+scale*(v@self.r),self.cy-scale*(v@self.u)],axis=-1)

def show(a,pose,cam,aa=2):
    data,_=a.render(pose,cam,aa)
    pic=Image.new('RGB',(cam.w,cam.h),'#d8d5cc')
    img=Image.fromarray(data)
    pic.paste(img,(0,0),img)
    return pic

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('file',type=Path)
    ap.add_argument('destination',type=Path)
    ap.add_argument('--yuz',action='store_true')
    ap.add_argument('--klip')
    ap.add_argument('--acilar',default='0,65,180')
    ap.add_argument('--zaman',default='0')
    args=ap.parse_args()
    a=Actor(args.file)
    args.destination.mkdir(exist_ok=True,parents=True)
    for k,t in enumerate(map(float,args.zaman.split(','))):
        pose=a.sample(args.klip,t)[0] if args.klip else a.rest
        for yaw in map(int,args.acilar.split(',')):
            if args.yuz:
                cam=Camera(800,800,(0,1.503,0),.334,yaw,0,250 if yaw==0 else 2.4)
            else:
                cam=Camera(640,980,(0,.865,0),1.87,yaw,1.5,6)
            pic=show(a,pose,cam)
            pic.save(args.destination/('%s-%02d-%s.png'%(('yuz' if args.yuz else 'boy')+(args.klip or ''),k,yaw)))
if __name__=='__main__':main()
