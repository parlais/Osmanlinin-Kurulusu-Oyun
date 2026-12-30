"""HD beden ile hafif önizleme arasında sabit pozda yüzey ve görüntü farkını ölç."""
import os,sys,tempfile,argparse,hashlib,json
from pathlib import Path

for name in ('OPENBLAS_NUM_THREADS','OMP_NUM_THREADS','MKL_NUM_THREADS','NUMEXPR_NUM_THREADS'):
    os.environ[name]='1'
if hasattr(os,'nice'):
    os.nice(max(0,12-os.nice(0)))
sys.dont_write_bytecode=True

import numpy as np
from scipy.spatial import cKDTree
from PIL import Image
HERE=Path(__file__).resolve().parent
ROOT=next((d for d in (HERE,*HERE.parents) if (d/'Varliklar/Kadro-HD/Uretim/cep.py').is_file()),Path.cwd())

TARGETS=range(1,43)
CODES=[f'K{k:02}' for k in TARGETS]
GOALS={'K14':46000,'K20':42000,'K28':42000}


def dot(a,b):
    return np.einsum('...i,...i->...',a,b)


def dist(src,tri,tree):
    # Yalnız merkezi en yakın 20 üçgen, karşılaştırmada kullanılan üst sınır.
    if not len(tri):
        raise ValueError('Boş yüzey')
    near=tree.query(src,k=np.arange(1,min(len(tri),20)+1))[1]
    a,b,c=tri[near].astype(float).transpose(2,0,1,3)
    q=src[:,None,:]
    e=b-a
    f=c-a
    d=q-a
    n=np.cross(e,f)
    n2=dot(n,n)
    vals=np.divide(dot(n,d)**2,n2,out=np.full_like(n2,np.inf),where=n2>0.)
    outside=(dot(n,np.cross(e,d))<0)|(dot(n,np.cross(d,f))<0)|(dot(n,np.cross(c-b,q-b))<0)
    vals[outside]=np.inf
    for v,w in ((a,b),(b,c),(c,a)):
        t=w-v
        delta=q-v
        t2=dot(t,t)
        alpha=np.clip(np.divide(dot(delta,t),t2,out=np.zeros_like(t2),where=t2>0.),0.,1.)
        r=delta-alpha[:,:,None]*t
        vals=np.minimum(vals,dot(r,r))
    return np.sqrt(vals.min(1))*1000


def markers(d):
    pose=d.pose()[0]
    signs=('L','R')
    pos=lambda side,key:pose[d.keys[side+'_'+key],:3,3]
    eye=np.mean([pos(s,'Eye') for s in signs],axis=0)
    fingers=np.array([pos(s,q+'3') for s in signs for q in ('Pinky','Ring','Mid','Index')])
    thumbs=np.array([pos(s,'Thumb3') for s in signs])
    return eye,fingers,thumbs


def masks(v,eye,fingers,thumbs):
    h=float(np.ptp(v[:,1]))
    x,y,z=(v-eye).T/h
    pick=(np.abs(x)<.042)&(y<.018)&(y>-.048)&(z>-.021)
    tipmask=(np.abs(v[:,0])>.12*h)&(v[:,1]<.55*h)&(v[:,1]>.255*h)
    hand=np.flatnonzero(tipmask)
    def near(target,r):
        out=np.zeros(len(v),bool)
        out[hand]=cKDTree(target).query(v[hand])[0]<r
        return out
    thumb=near(thumbs,.035)
    other=near(fingers,.040)&~thumb
    return dict(yuz=pick,bas=thumb,uc=other)


def measure(d,p,f):
    src=d.attr('POSITION')
    marks=markers(d)
    ref=masks(src,*marks)
    now=masks(p,*marks)
    tri=p[f]
    tree=cKDTree(tri.mean(axis=1))
    out=dict(ucgen=len(f),vertex=len(p),goz=np.round(marks[0]*1000,1).tolist())
    for k,mask in ref.items():
        ids=np.flatnonzero(mask)
        if not len(ids):
            out[k]=None
            continue
        if len(ids)>1300:
            ids=ids[np.linspace(0,len(ids)-1,1300).astype(int)]
        err=dist(src[ids,:3],tri,tree)
        q=np.percentile(err,[50,95,99])
        out[k]=dict(ucgen=int((now[k][f].sum(1)>=2).sum()),ornek=len(ids),
                    p50=round(float(q[0]),3),p95=round(float(q[1]),3),p99=round(float(q[2]),3))
    return out


def fields(d):
    prim=d.doc['meshes'][0]['primitives'][0]
    names=[d.nodes[j].get('name','') for j in d.joints]
    parts=('Hand','Forearm','Thumb','Index','Mid','Pinky','Ring')
    joint=np.array([name[2:].startswith(parts) for name in names])
    arm=(joint[d.attr('JOINTS_0')]*d.attr('WEIGHTS_0')).sum(1)>.1
    return tuple(d.attr(key) for key in ('POSITION','NORMAL','TEXCOORD_0','TANGENT'))+(d.acc(prim['indices']).reshape(-1,3),arm)


def arrange(dims):
    p,n,u,t,f,arm=dims
    return np.ascontiguousarray(np.column_stack((p,n,t,u)),np.float32),np.ascontiguousarray(f,np.int32),arm


def reduce_in_memory(code,hd,small_maps):
    p,n,u,t,f,arm=fields(hd)
    if code in GOALS:
        from kurk import reduce
        p,n,u,f,origin=reduce(p,n,u,f,GOALS[code],code=code)
    else:
        f=pack(p,n,u,f,32000)
        p,n,u,f,origin=clean(p,n,(np.rint(u*32768.)/32768.).astype('f4'),f)
    p,n,u,t,f,dup=tangents(p,n,u,f)
    return (p,n,u,t,f,arm[origin[dup]]),small_maps if small_maps is not None else cep.material(hd,2048)


def archive(code,hd,opt,hd_sha):
    folder=opt.onbellek/code
    expected=folder/'cep.json'
    small=None
    try:
        if opt.hd_kok and not expected.is_file():
            raise FileNotFoundError(str(folder)+' içinde cep.json gerekli')
        if opt.paketteki or not expected.is_file():
            from gomulu import model
            book=json.loads(opt.sayfa.with_name('dizin.json').read_text())
            record=next((row for row in book['kadro'] if row['kod']==code),None)
            if not record:
                raise ValueError('Galeride henüz bulunmuyor')
            if record['hd']['sha256']!=hd_sha:
                raise ValueError('Galerinin kaynak özeti farklı '+code)
            h=record['hafif']
            info=dict(bytes=h['bayt'],sha256=h['sha256'],triangles=h['ucgen'])
            glb=model(opt.sayfa,code,info)
            origin='galeri'
        else:
            info=json.loads(expected.read_text())
            glb=preview(folder,code,info,opt.sayfa)
            origin='önbellek' if (folder/'cep.glb').is_file() else 'galeri'
        small=Data(glb)
        stamp=small.doc.get('extras',{}).get('sourceSha256',info.get('sourceHash'))
        same=(stamp==hd_sha if stamp is not None else None)
        current=code not in GOALS or GOALS[code]-2000<=info['triangles']<=GOALS[code]
        if (opt.paketteki or opt.hd_kok) and same is not True:
            raise ValueError('HD ve hafif sürüm kaynakları farklı '+code)
        if opt.paketteki or opt.hd_kok or (current and same is True):
            arrays=fields(small)
            if len(arrays[4])!=info['triangles']:
                raise ValueError('Paket üçgen sayısı uyuşmuyor '+code)
            return arrays,small,dict(kaynak=origin,sha256=info['sha256'],kaynakEslesiyor=same)
        if same is not True:
            small=None
    except (FileNotFoundError,EOFError,ValueError) as exc:
        if opt.paketteki or opt.hd_kok:
            raise
        small=None
        print(code,'güncel paket yok',str(exc)[:84])
    dims,small=reduce_in_memory(code,hd,small)
    return dims,small,dict(kaynak='bellek',sha256=None,kaynakEslesiyor=True)


def thumbtexture(raw):
    # Test çizicisi 2'nin kuvvetini gerektiriyor. Aynı haritaları iki ağda da kullan.
    import io
    with Image.open(io.BytesIO(raw)) as f:
        tex=f.convert('RGB')
    n=tex.width
    if n&(n-1):
        n=2**round(np.log2(n))
        tex=tex.resize((n,n),Image.Resampling.BILINEAR)
    buf=np.empty(4*n*n,np.uint8)
    start=0
    while tex.width>=8:
        arr=np.asarray(tex).reshape(-1)
        buf[start:start+len(arr)]=arr
        start+=len(arr)
        tex=tex.reduce(2)
    return n,buf


def angles(d):
    rest=d.pose()[0]
    h=float(np.ptp(d.attr('POSITION')[:,1]))
    eye=markers(d)[0]
    center=eye-h*np.array([0.,.012,.043])
    for key,angle in (('on',0),('capraz',55)):
        yield key,Camera(208,208,center,h*.22,angle,2.,4.),lambda p:p[:,1]>eye[1]-.21*h
    for sign in ('R','L'):
        wrist=rest[d.keys[sign+'_Hand'],:3,3]
        digits={k[2:]:rest[i,:3,3] for k,i in d.keys.items() if k.startswith(sign+'_') and k[2:].startswith(('Mid','Pinky','Ring','Index'))}
        center=wrist+.93*(np.mean(list(digits.values()),axis=0)-wrist)
        def hand(p):
            return (p[:,0]*center[0]>0)&np.all(abs(p-center)<h*np.array([.093,.104,.099]),axis=1)
        yield sign,Camera(208,208,center,h*.154,dorsal(sign,digits),0,5.),hand


def paint(actor,mp,cam,mask,name):
    mesh,f,arm=mp
    selected=mask(mesh[:,:3])
    if name in ('L','R'):
        selected&=arm
    faces=f[selected[f].any(1)]
    keep,indices=np.unique(faces,return_inverse=True)
    compact=np.ascontiguousarray(mesh[keep])
    actor.idx=np.ascontiguousarray(indices.reshape(-1,3),np.int32)
    actor.skin=lambda _:compact
    rgba,_=actor.render(None,cam,2)
    alpha=rgba[:,:,3:4].astype(np.float32)/255.
    rgb=rgba[:,:,:3]*alpha+np.array([216,213,204],np.float32)*(1.-alpha)
    return rgb,alpha[:,:,0]>.5


def compare(d,small,dims,opt,code):
    actor=Actor(small)
    src=arrange(fields(d))
    dst=arrange(dims)
    data={}
    columns=[]
    for name,cam,mask in angles(d):
        u,mu=paint(actor,src,cam,mask,name)
        v,mv=paint(actor,dst,cam,mask,name)
        ok=mu|mv
        if not ok.any():
            raise ValueError('Boş görüntü '+name)
        diff=np.mean(abs(u-v),axis=2)[ok]
        data[name]=dict(ortalama=round(float(diff.mean()),3),p98=round(float(np.percentile(diff,98)),2),
                        siluetYuzde=round(100.*float((mu^mv).sum())/ok.sum().item(),3))
        if code in opt.resim:
            columns.append(np.vstack([u,v]))
    if columns:
        Image.fromarray(np.hstack(columns).astype('u1')).save(opt.cikti/(code+'.jpg'),quality=87)
    return data


def evaluate(opt,code):
    if opt.hd_kok:
        hd_path=opt.hd_kok/code/(code+'.glb')
    elif opt.paketteki:
        hd_path=opt.sayfa.parent/'Modeller'/(code+'.glb')
    else:
        hd_path=cep.path(code)
    if not hd_path.is_file():
        raise FileNotFoundError(str(hd_path))
    blob=hd_path.read_bytes()
    hd_sha=hashlib.sha256(blob).hexdigest()
    hd=Data(blob)
    dims,small,record=archive(code,hd,opt,hd_sha)
    p,n,u,t,f,arm=dims
    geom=measure(hd,p,f)
    view=compare(hd,small,dims,opt,code)
    result=dict(surum=2,kod=code,ad=cep.rol(code)['name'],hdSha256=hd_sha,**record,**geom,goruntu=view)
    target=opt.cikti/(code+'.json')
    target.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(code,record['kaynak'],len(f),*[geom[k]['p95'] if geom[k] else None for k in ('yuz','bas','uc')],
          *[z['ortalama'] for z in view.values()],flush=True)


def main():
    global Actor,Camera,Data,cep,pack,clean,tangents,preview,dorsal
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--oyun',type=Path,default=ROOT)
    cli.add_argument('--onbellek',type=Path,default=Path.cwd()/'onbellek')
    cli.add_argument('--sayfa',type=Path,default=ROOT/'Teslim/Kadro-HD/Kadro.html')
    cli.add_argument('--cikti',type=Path,default=HERE/'Olcum')
    mode=cli.add_mutually_exclusive_group()
    mode.add_argument('--paketteki',action='store_true',help='Bellekte yeniden hesaplama, mevcut önizlemeyi kullan.')
    mode.add_argument('--hd-kok',type=Path,help='Kxx/Kxx.glb dizini. Önizleme --onbellek/cep.json ile eşleşmeli.')
    cli.add_argument('--resim',nargs='*',choices=CODES,default=['K01','K07','K09','K14','K15','K17','K19','K20','K21','K27','K28','K29','K30','K31'])
    cli.add_argument('--kod',nargs='+',choices=CODES,default=CODES)
    opt=cli.parse_args()
    opt.cikti.mkdir(exist_ok=True,parents=True)
    tempfile.tempdir=str(opt.cikti.resolve())
    sys.path[:0]=[str((opt.oyun/'Varliklar'/base/'Uretim').resolve()) for base in ('Kadro-HD','Ayse-Hatun')]
    import cep,sahne
    from yuzey import Data,pack,clean,tangents
    from sahne import Actor,Camera
    from gomulu import preview
    from yakin import dorsal
    sahne.texture=thumbtexture
    failures=[]
    for code in opt.kod:
        try:
            evaluate(opt,code)
        except Exception as exc:
            print(code,type(exc).__name__,str(exc)[:220],flush=True)
            failures.append(code)
    if failures:
        raise SystemExit('Eksik kayıt '+', '.join(failures))


if __name__=='__main__':
    main()
