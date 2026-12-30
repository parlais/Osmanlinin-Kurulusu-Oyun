"""Özgün Codex portresini Ayşe'nin Tripo modelindeki 3B yüze UV ile yerleştir."""
from yuzey import Data, ROOT, HERE, Builder, read_surface, Image, Path, np
from scipy.interpolate import RBFInterpolator
import argparse, subprocess, struct, hashlib

# İlk iki sütun 1,67 m boy ve ortalanmış X ile
# 800 birime 33,4 cm ön izdüşümdeki model noktaları. Son iki sütun
# Codex/Yuz.png üzerindeki eşler. Eksenler sırasıyla sağa ve aşağıya.
ANCHORS = [
 (400,195,638,205),(313,223,510,251),(487,223,764,251),
 (250,276,439,326),(548,276,840,326),(398,269,642,308),
 (262,332,448,409),(303,314,492,378),(341,319,553,383),(374,337,608,406),
 (425,337,680,406),(457,318,736,383),(500,313,783,378),(541,332,836,410),
 (275,368,480,451),(303,354,512,431),(322,351,539,427),(340,354,565,432),
 (362,369,598,454),(320,376,539,462),(321,364,537,444),
 (440,369,696,454),(458,354,719,431),(477,351,752,426),(494,355,778,431),
 (523,368,809,451),(477,376,752,462),(478,364,751,444),
 (265,388,470,477),(535,388,817,477),(400,365,643,448),
 (236,415,417,526),(563,415,862,526),(399,402,644,505),
 (350,460,583,580),(365,468,609,592),(397,453,648,568),(400,484,652,611),
 (432,466,692,590),(450,460,719,580),
 (315,524,544,671),(351,530,588,676),(378,532,621,678),
 (399,533,651,679),(423,531,679,677),(452,528,720,674),(476,523,747,669),
 (379,519,626,658),(403,519,653,660),(422,518,675,656),
 (400,551,647,706),(400,576,648,737),
 (254,525,442,673),(547,525,834,673),(400,634,640,831),
 (295,596,504,774),(505,596,785,774),
]
def bake(master,exe):
    d=Data(master)
    p,n,u,f=read_surface(d)
    p[:,0]=p[:,0]/.0004175+400
    p[:,1]=(1.67-p[:,1])/.0004175
    x,y,z=p.T
    near=(x>198)&(x<602)&(y>165)&(y<684)&(z>.035)
    f=f[near[f].any(1)]
    vertex,idx=np.unique(f.ravel(),return_inverse=True)
    pts=p[vertex]
    anchor=np.asarray(ANCHORS)
    chart=RBFInterpolator(anchor[:,:2],anchor[:,2:],smoothing=6.5)
    uv=chart(pts[:,:2])
    point=np.ascontiguousarray(np.column_stack([u[vertex]*8192,pts,uv]),dtype='<f4')
    base=d.doc['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']
    image=d.doc['textures'][base]['source']
    at=d.block(d.doc['images'][image]['bufferView']).tobytes()
    portrait=ROOT/'Codex'/'Yuz.png'
    with Image.open(portrait) as im:w,h=im.size
    assert w==1254 and h==1254
    cmd=['ffmpeg','-loglevel','error','-i',str(portrait),'-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','pipe:1']
    tex=subprocess.run(cmd,stdout=subprocess.PIPE,check=True).stdout
    assert len(tex)==3*w*h
    data=struct.pack('<IIIII',len(pts),len(f),w,h,len(at))+at+tex+point.tobytes()+idx.astype('<u4').tobytes()
    out=subprocess.run([str(exe.resolve())],input=data,stdout=subprocess.PIPE,check=True).stdout
    assert out[:2]==b'\xff\xd8' and out[-2:]==b'\xff\xd9'
    print('Portreli malzeme',len(out),hashlib.sha256(out).hexdigest())
    return out,image

def main():
    parse=argparse.ArgumentParser(description=__doc__)
    parse.add_argument('surface',type=Path)
    parse.add_argument('output',type=Path)
    parse.add_argument('--arac',type=Path,required=True)
    args=parse.parse_args()
    out,image=bake(ROOT/'Studio'/'ayse-hd.glb',args.arac)
    d=Data(args.surface)
    b=Builder('Ayşe Hatun')
    p,n,u,t=(d.attr(k) for k in ['POSITION','NORMAL','TEXCOORD_0','TANGENT'])
    f=d.acc(d.doc['meshes'][0]['primitives'][0]['indices']).reshape(-1,3)
    b.geometry(p,n,u,t,f)
    old=d.doc['images'][image]['bufferView']
    block=d.block
    d.block=lambda i:out if i==old else block(i)
    b.materials(d)
    b.write(args.output)
if __name__=='__main__':main()
