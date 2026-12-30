"""Tek dosyalık oynatıcı için küçük bir ayrıntı düzeyi. Kaynak GLB korunur."""
from hazirla import *
from yuzey import pack,clean,tangents
from canlandir import write
from types import SimpleNamespace
from copy import copy
from veri import mesh,glb
from math import ceil

def path(code):
    if code=='K31':
        return U.parent/'GLB'/'Ayse-Hatun.glb'
    return ROOT/code/(code+'.glb')
def stamp(code):
    if code=='K31':return U.parent/'GLB'/'denetim.json'
    return ROOT/code/'denetim.json'
def material(data,texsize):
    view=copy(data)
    albedo=data.doc['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']
    aid=data.doc['textures'][albedo]['source']
    raw={}
    for i,v in enumerate(data.doc['images']):
        n=v['bufferView']
        assert v['mimeType']=='image/jpeg'
        size=texsize if i==aid else 384
        q=3 if i==aid else 5
        cmd=['ffmpeg','-hide_banner','-loglevel','error','-threads','1','-i','pipe:0',
            '-frames:v','1','-filter_threads','1','-vf',f'scale={size}:{size}:flags=lanczos',
            '-pix_fmt','yuvj420p','-q:v',str(q),'-threads','1','-c:v','mjpeg','-f','image2pipe','pipe:1']
        raw[n]=subprocess.run(cmd,input=data.block(n),stdout=subprocess.PIPE,check=True).stdout
    view.block=lambda n:raw[n] if n in raw else data.block(n)
    return view

def mini(code,dest,goal=32000,size=2048):
    s=Data(path(code))
    p,n,u=(s.attr(k) for k in ('POSITION','NORMAL','TEXCOORD_0'))
    tri=s.acc(s.doc['meshes'][0]['primitives'][0]['indices']).reshape(-1,3)
    if code in ('K14','K20','K28') and goal==32000:
        # Kürkü azaltırken elleri, gözleri ve çizmeleri koru.
        # Adacıklar arasında kalan köşeler için HD yüzeyden UV seç.
        from kurk import reduce
        p,n,u,f,origin=reduce(p,n,u,tri,46000 if code=='K14' else 42000,code=code)
    else:
        f=pack(p,n,u,tri,goal)
        # Çok küçük yüzeylerde konumu değiştirmeden UV'yi 1/32768 aralığına çek.
        u=(np.rint(u*32768.)/32768.).astype('f4')
        p,n,u,f,origin=clean(p,n,u,f)
    p,n,u,t,f,points=tangents(p,n,u,f)
    idx=origin[points]
    j=s.attr('JOINTS_0')[idx];w=s.attr('WEIGHTS_0')[idx]
    arm=SimpleNamespace(joints=s.joints,nodes=s.nodes[:-1])
    inverse=s.acc(s.doc['skins'][0]['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
    assert len(arm.nodes)==len(s.joints)
    pace={};clips={}
    for clip in s.doc['animations']:
        name=clip['name'];times,ch=s.readclip(clip)
        clips[name]=times,ch,clip['extras']['sourceSpeedMps']
        pace[name]=clip['extras']['strideSpeedMps']
    a=SimpleNamespace(arm=arm,base=s.doc['skins'][0]['skeleton'],inverse=inverse,
      conf={'name':rol(code)['name']},key=s.nodes[-1]['name'].removeprefix('Model_'),surface=material(s,size),
      pos=p,norm=n,uv=u,tangent=t,faces=f,j=j,w=w,pace=pace)
    dest.parent.mkdir(parents=True,exist_ok=True)
    info=dict(unit='metre',character=rol(code)['id'],sheet=code,lod='preview',triangles=len(f),
       sourceSha256=hashlib.sha256(path(code).read_bytes()).hexdigest())
    write(a,clips,dest,True,info)
    assert np.max(abs(np.ptp(s.attr('POSITION'),axis=0)[1]-np.ptp(p,axis=0)[1]))<.0002
    return info

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('code');ap.add_argument('dest',type=Path)
    ap.add_argument('--hedef',type=int,default=32000)
    ap.add_argument('--doku',type=int,default=2048)
    a=ap.parse_args()
    mini(a.code,a.dest,a.hedef,a.doku)
if __name__=='__main__':main()
