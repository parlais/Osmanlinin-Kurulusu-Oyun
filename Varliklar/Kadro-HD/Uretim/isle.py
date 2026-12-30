"""Gövde ve ayrı portreyi aynı yüzey konumlarında eşle, 8K malzemeyi oluştur."""
from hazirla import *
from yuzbul import measure,pair
from sahne import Actor, Camera, show
from yuzey import Builder,read_surface,Image
from scipy.interpolate import RBFInterpolator
import struct, math
import bakis
from types import SimpleNamespace

N=800
def front(path,dest,yaw=0):
    a=Actor(path)
    h=float(np.ptp(a.base[:,1]))
    img=show(a,a.rest,Camera(N,N,[0,.9*h,0],.20*h,yaw,0,250 if not yaw else 2.55),2)
    img.save(dest)
    del a
def uv_chart(master,height,face,portrait,eyes,exe,texture,config):
    d=Data(master)
    p,n,u,f=read_surface(d,height=height,yaw=config.get('yaw',-90))
    if config.get('eye_chart'):
        from goz_adasi import ac,aktar
        once=u
        u,ada=ac(p,u,f,height)
        adalar=f
    ref=pair(face)
    eye0,eye1=ref
    line=eye1-eye0
    gap=float(np.linalg.norm(line))
    center=ref.mean(0)
    ex=line/gap;ey=np.array([-ex[1],ex[0]])
    assert 84<gap<220 and abs(ex[1])<.17
    print('Göz aralığı',round(gap*height*.25,2),'mm.')
    coords=np.column_stack((N*.5+p[:,0]*(4000./height),(height-p[:,1])*(4000./height)))
    X=coords-center
    r=158./gap
    z0=np.mean(eyes[:,2])+.005*height
    p[:,0]=400+(X@ex)*r
    p[:,1]=364+(X@ey)*r
    p[:,2]=.103+(p[:,2]-z0)*(.065/(gap*height/4000))
    x,y,z=p.T
    near=(x>198)&(x<602)&(y>165)&(y<685)&(z>.033)
    f=f[near[f].any(1)]
    iv,idx=np.unique(f.ravel(),return_inverse=True)
    points=p[iv]
    # Göz ve dudak çevresinde açıklığı ve simetriyi koru. Saç ve kaftan
    # sınırları profillerde farklı olabildiği için şakakları yavaşça bırak.
    anchors=[10,9,8,151,338,109,297,67,332,103,284,54,293,63,
        33,133,159,145,160,158,144,153,263,362,386,374,385,387,373,380,
        70,105,107,66,300,334,336,296,168,6,197,195,5,4,1,2,98,327,49,279,
        205,425,234,454,50,280,116,345,61,291,13,14,17,0,84,314,37,267,
        152,199,172,397,148,377,176,400,136,365,123,352,93,323,58,288]
    a=face[anchors];b=portrait[anchors]
    if config.get('points'):
        ex1,ex2=np.split(np.array(config['points']),2,axis=1)
        a=np.vstack([a,ex1]);b=np.vstack([b,ex2])
    chart=RBFInterpolator(a,b,smoothing=config.get('smoothing',58.))
    mapped=chart(coords[iv].astype('f8'))
    pt=np.ascontiguousarray(np.column_stack([u[iv]*8192,points,mapped]),dtype='<f4')
    base=d.doc['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']
    image=d.doc['textures'][base]['source']
    at=d.block(d.doc['images'][image]['bufferView']).tobytes()
    if config.get('eye_chart'):
        at=aktar(once,u,adalar,ada,at,exe,'renk')
    with Image.open(texture) as im:w,h=im.size
    cmd=['ffmpeg','-loglevel','error','-i',str(texture),'-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','pipe:1']
    tex=subprocess.run(cmd,stdout=subprocess.PIPE,check=True).stdout
    assert len(tex)==3*w*h
    data=struct.pack('<IIIII',len(points),len(f),w,h,len(at))+at+tex+pt.tobytes()+idx.astype('<u4').tobytes()
    args=[str(exe.resolve())]
    if config.get('high_curls'):args.append('--yuksek-biyik')
    elif config.get('grizzled'):args.append('--kir-biyik')
    elif config.get('curled'):args.append('--biyik')
    if config.get('forehead') is not None:args+=['--alin',str(config['forehead'])]
    out=subprocess.run(args,input=data,stdout=subprocess.PIPE,check=True).stdout
    assert out[:2]==b'\xff\xd8' and out[-2:]==b'\xff\xd9'
    return out,image

def draw(code,work,exe):
    d=ROOT/code;role=rol(code)
    here=work/code
    before=here/'ham-yuz.png';mesh=here/'yuzey.glb'
    portrait=d/'Codex'/'Yuz.png'
    if not before.is_file():front(mesh,before)
    opts=d/'ayar.json'
    config=json.loads(opts.read_text()) if opts.is_file() else {}
    hint=d/'noktalar.json'
    guide=json.loads(hint.read_text()) if hint.is_file() else None
    source,gap,q=measure(portrait,guide)
    target,scale,q2=measure(before,config.get('hint'))
    if min(q,q2)<-2 and not config.get('hint'):raise ValueError('Portre konumları elle doğrulanmalı')
    a=Data(mesh)
    pos=a.attr('POSITION')
    faces=a.acc(a.doc['meshes'][0]['primitives'][0]['indices']).reshape(-1,3)
    coords=pair(target).reshape(-1)/4
    bakis.EYES[code]=coords
    model=SimpleNamespace(pos=pos,faces=faces,height=role['height'],key=code)
    eyes=bakis.eyes(model)
    from kaynak import path_for
    raw=path_for(d)
    out,image=uv_chart(raw,role['height'],target,source,eyes,exe,portrait,config)
    changes={}
    if config.get('hair'):
        from bukle import adapt
        assert config['hair']==code
        original=read_surface(Data(raw),height=role['height'],yaw=config.get('yaw',-90))
        out=adapt(code,original[0],original[2],original[3],out,exe,role['height'])
        if code=='K40':
            tex=a.doc['materials'][0]['normalTexture']['index']
            i=a.doc['images'][a.doc['textures'][tex]['source']]['bufferView']
            changes[i]=adapt('N40',original[0],original[2],original[3],a.block(i).tobytes(),exe,role['height'])
        del original
    assert len(out)>1000000
    b=Builder(role['name'])
    uv,t,n=a.attr('TEXCOORD_0'),a.attr('TANGENT'),a.attr('NORMAL')
    if config.get('eye_chart'):
        if code!='K30':raise ValueError('Göz ayarı yalnız K30 için')
        from goz_adasi import ac,aktar,teget
        once=uv
        uv,ada=ac(pos,once,faces,role['height'])
        t=teget(t,n,ada)
        mat=a.doc['materials'][0]
        for channel,spec in [('normal',mat['normalTexture']),('puruz',mat['pbrMetallicRoughness']['metallicRoughnessTexture'])]:
            ix=a.doc['textures'][spec['index']]['source']
            i=a.doc['images'][ix]['bufferView']
            changes[i]=aktar(once,uv,faces,ada,a.block(i).tobytes(),exe,channel)
    b.geometry(pos,n,uv,t,faces)
    old=a.doc['images'][image]['bufferView'];block=a.block
    changes[old]=out
    a.block=lambda i:changes[i] if i in changes else block(i)
    b.materials(a)
    dest=here/'portre.glb'
    b.write(dest)
    (here/'gozler.json').write_text(json.dumps({'eyes':coords.round(4).tolist(),'uv':hashlib.sha256(out).hexdigest()},indent=2))
    front(dest,here/'yeni-yuz.png')
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('code');ap.add_argument('work',type=Path);ap.add_argument('--arac',type=Path,required=True)
    args=ap.parse_args()
    draw(args.code,args.work,args.arac)
if __name__=='__main__':main()
