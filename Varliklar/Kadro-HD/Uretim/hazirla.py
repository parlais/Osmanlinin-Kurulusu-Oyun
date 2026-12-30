"""Dört yönlü Studio asıllarını proje ölçeğine getir ve iskelet kopyasını çıkar."""
from pathlib import Path
import os,sys,json,subprocess,hashlib,argparse
here=Path(__file__).resolve().parent
ROOT=here.parent
U=ROOT.parent/'Ayse-Hatun'/'Uretim'
sys.path.insert(0,str(U))
from yuzey import Data, picture_info, np
def rol(code):
    return next(i for i in json.loads((ROOT/'kadro.json').read_text()) if i['code']==code)
def run(body,*a):
    subprocess.run([sys.executable,'-Bu',str(U/'yuzey.py'),str(body),*map(str,a)],check=True)
def check(p):
    data=json.loads(p.with_suffix('.json').read_text())
    assert data['sha256']==hashlib.sha256(p.read_bytes()).hexdigest()
def main():
    pa=argparse.ArgumentParser(description=__doc__)
    pa.add_argument('code')
    pa.add_argument('work',type=Path)
    pa.add_argument('--yaw',type=int,default=-90)
    pa.add_argument('--target',type=int,default=265000)
    pa.add_argument('--rig',type=int,default=96000)
    args=pa.parse_args()
    a=rol(args.code)
    s=ROOT/args.code/'Studio'
    w=args.work/args.code;w.mkdir(parents=True,exist_ok=True)
    body=s/'ham.glb'
    out=w/'yuzey.glb';proxy=s/'iskelet-girdisi.glb'
    archive=(s/'kaynak.zst').is_file()
    if not archive:
        check(body)
    elif not body.is_file() or not proxy.is_file():
        from kaynak import save
        save(s.parent,w)
        body=w/'ham.glb';proxy=w/'iskelet-girdisi.glb'
    if not out.exists():
        run(body,'--yaw',args.yaw,'--boy',a['height'],'--ad',a['name'],'--hedef',args.target,'--cikti',out)
    d=Data(out);p=d.attr('POSITION')
    assert abs(np.ptp(p[:,1])-a['height'])<.0001
    foot=p[p[:,1]<.046*a['height']]
    record=dict(code=args.code,boy=a['height'],genislik=float(np.ptp(p[:,0])),derinlik=float(np.ptp(p[:,2])),
      doku=picture_info(d),kose=len(p),ucgen=len(d.acc(d.doc['meshes'][0]['primitives'][0]['indices']))//3,
      taban=[foot.min(0).tolist(),foot.max(0).tolist()])
    (w/'olcek.json').write_text(json.dumps(record,ensure_ascii=False,indent=2))
    print('Ayak sınırları',record['taban'])
    if record['genislik']<record['derinlik'] or np.ptp(p[:,0])<a['height']*.34:raise ValueError('Yön denetimi gerekli')
    if not proxy.exists():
        run(out,'--yaw',0,'--boy',a['height'],'--hedef',args.rig,'--girdi',proxy)
    r=Data(proxy)
    assert len(r.acc(r.doc['meshes'][0]['primitives'][0]['indices']))//3<100000
    print('İskelet girdisi doğrulandı',args.code,proxy.stat().st_size)
if __name__=='__main__':main()
