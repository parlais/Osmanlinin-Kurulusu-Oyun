"""Gövdeyi, keseyi ve işlemeli kumaşı gerçek koordinatları ve UV ile çizer."""
import ctypes as ct
from argparse import ArgumentParser
from pathlib import Path
import json
import subprocess
from functools import lru_cache
from tempfile import TemporaryDirectory
from tak import Data, np, check, source, build as moving
from sergi import build as tableau
from sahne import Actor, Camera, Image
import sahne

P=ct.c_void_p
I=ct.c_int
class Mesh(ct.Structure):
    _fields_=[('nv',I),('nf',I),('vtx',P),('idx',P),('c',P),('n',P),('m',P),('dims',P)]

@lru_cache()
def shader():
    with TemporaryDirectory() as tmp:
        out=Path(tmp)/'coklu.so'
        subprocess.run(['g++','-O3','-fPIC','-shared','-std=c++17','-I',str(sahne.HERE),
                        str(Path(__file__).with_name('coklu.cpp')),'-o',str(out)],check=True)
        lib=ct.CDLL(str(out))
    lib.batch.argtypes=[I,I,I,I,ct.POINTER(Mesh),P,P,P]
    lib.batch.restype=None
    return lib

def ptr(a):
    check(a.flags.c_contiguous,'Bitişik tampon gerekli.')
    return a.ctypes.data

class Stage:
    def __init__(self,src,parts=None):
        a=src if isinstance(src,Data) else Data(src)
        self.parts=[Actor(a,i) for i in range(len(a.doc['meshes']))] if parts is None else parts
        self.body=self.parts[0]
        self.data=a
        self.bind=a.pose()[0]

    def show(self,cam,pose=None,aa=2):
        state=self.bind if pose is None else pose
        m=(Mesh*len(self.parts))()
        for i,a in enumerate(self.parts):
            v=a.skin(state)
            m[i]=Mesh(len(v),len(a.idx),ptr(v),ptr(a.idx),*(ptr(k) for k in a.maps),ptr(a.sizes))
        image=np.zeros((cam.h,cam.w,3),np.uint8)
        soles=np.zeros((2,6),dtype='f4')
        for j,sign in enumerate([-1,1]):
            foot=self.body.vtx[(self.body.base[:,1]<.044)&(sign*self.body.base[:,0]>0),:3]
            if not len(foot):continue
            h=float(foot[:,1].min())
            xz=foot[:,[0,2]]
            weight=np.exp(-(foot[:,1]-h)/.018)
            center=np.average(xz,axis=0,weights=weight)
            sig=np.cov(xz.T,aweights=weight)*2.6+np.eye(2)*(.033+.5*h)**2
            inv=np.linalg.inv(sig)
            soles[j]=[*center,h,inv[0,0],inv[0,1],inv[1,1]]
        shader().batch(cam.w,cam.h,aa,len(m),m,ptr(cam.params),ptr(soles),ptr(image))
        return Image.fromarray(image)

def scene(body,config):
    cfg=json.loads(config.read_bytes())
    if isinstance(cfg,list):
        return moving(body,[(item,source(item,config.parent)) for item in cfg])
    return tableau(body,cfg,config.parent)

def view(stage,views,width=480,height=770,center=(0,.85,0),span=1.84,pose=None,aa=2,dist=6):
    sheet=Image.new('RGB',(width*len(views),height))
    for i,(angle,tilt) in enumerate(views):
        cam=Camera(width,height,center,span,angle,tilt,dist,True)
        sheet.paste(stage.show(cam,pose,aa),(i*width,0))
    return sheet

def render(file,cfg,goal,aa=2,width=720,detail=False):
    if cfg:
        raw,info=scene(Data(file),cfg)
        print(json.dumps(info,ensure_ascii=False))
        data=Data(raw)
    else:
        data=Data(file)
    stage=Stage(data)
    if detail:
        check(not stage.body.skinned, 'Ayrıntı kamerası tezgâh pozuna göre ayarlı.')
        image=view(stage,[(-22,4),(21,2)],width,round(width*.98),(-.057,.984,.145),.784,None,aa,2.55)
    elif stage.body.skinned:
        pics=[]
        for clip,t,yaw in [('idle',.83,7),('walk',.2,-31),('run',.32,45),('greet_01',1.66,-14)]:
            pose=stage.body.sample(clip,t)[0]
            pic=view(stage,[(yaw,4)],width,int(width*1.68),(0,.91,.04),2.08,pose,aa)
            pics.append(pic)
        image=Image.new('RGB',(pics[0].width*len(pics),pics[0].height))
        for i,pic in enumerate(pics):
            image.paste(pic,(i*pic.width,0))
    else:
        image=view(stage,[(-21,3),(0,2),(38,5)],width,int(width*1.67),(-.038,.827,0),1.826,None,aa)
    with goal.open('xb') as out:
        image.save(out,format='JPEG',quality=95,subsampling=0)

if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('file',type=Path)
    parser.add_argument('dest',type=Path)
    parser.add_argument('--ayar',type=Path)
    parser.add_argument('--aa',choices=range(1,4),type=int,default=2)
    parser.add_argument('--en',type=int,default=720)
    parser.add_argument('--detay',action='store_true', help='Kuşağı ve sağ kolu yakından çiz.')
    args=parser.parse_args()
    check(80<=args.en<=1440,'Genişlik 80–1440 piksel olmalı.')
    render(args.file,args.ayar,args.dest,args.aa,args.en,args.detay)
