"""K02 hamalın kuşak askılı küfesini yeni bir klasörde oluştur ve doğrula."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import struct
import subprocess
import sys
import tempfile

sys.dont_write_bytecode=True
HERE=Path(__file__).resolve().parent
CLIPS={'idle':461,'walk':71,'run':39,'wait':181}
PHOTOS={'Genel':(1644,886),'Omuzlar':(1800,697),'Baglar':(1740,658),
        'Hareket':(1710,1260),'Acilar':(1912,1168)}
COPIES=('Genel','Hareket','Acilar')
ACTOR='Hamal-Kufeli.glb'
BASKET='Kufe.glb'


def require(ok,text):
    if not ok:raise ValueError(text)


def digest(path):
    with path.open('rb') as stream:
        h=hashlib.sha256()
        for block in iter(lambda:stream.read(1024*1024),b''):h.update(block)
    return h.hexdigest()


def read(path):
    def bad(k):raise ValueError('Geçersiz sayı '+k)
    return json.loads(path.read_text(encoding='utf-8'),parse_constant=bad)


def repository(root):
    paths=[root.resolve()] if root else [*HERE.parents,Path.cwd()]
    for p in paths:
        if (p/'Varliklar/Hareket/veri.py').is_file():return p
    raise ValueError('Oyun kökünü --repo ile belirtin.')


def sources(root):
    v=root/'Varliklar'
    return v/'Kadro-HD/K02/K02.glb',v/'GLB/Cesit/porter-tripo.glb'


def check_input(root):
    """Ortam ve bağımlılıklar. Önceki teslim ve denetim dosyaları okunmaz."""
    for key in ('OPENBLAS_NUM_THREADS','OMP_NUM_THREADS','MKL_NUM_THREADS','NUMEXPR_NUM_THREADS'):
        os.environ[key]='1'
    os.environ['PYTHONDONTWRITEBYTECODE']='1'
    os.environ.pop('KADRO_DERLEME',None)
    for exe in ('node','g++'):require(shutil.which(exe),exe+' bulunamadı.')
    dep=root/'Kaynak/oyun3d/node_modules'
    require((dep/'meshoptimizer/index.js').is_file(),'Kaynak/oyun3d bağımlılıklarını kurun.')
    paths=[str(HERE/'node_modules'),str(dep),os.environ.get('NODE_PATH','')]
    os.environ['NODE_PATH']=os.pathsep.join(p for p in paths if p)
    for obj in sources(root):
        require(obj.is_file(),'Girdi yok '+str(obj))
        with obj.open('rb') as stream:
            head=stream.read(12)
            require(len(head)==12 and struct.unpack('<4sII',head)==(b'glTF',2,obj.stat().st_size),
                    'Eksiksiz GLB 2.0 gerekli '+str(obj))
    from temel import Data,V,KAYNAK,SHA
    require(V==root/'Varliklar','Farklı oyun kökü yüklendi.')
    # Ana kaynak kabuğun kimliği mevcut üretim kodunda tanımlıdır.
    require(digest(KAYNAK)==SHA,'Kaynak Tripo küfesi bu sürümle uyuşmuyor.')
    validator=root/'Varliklar/Ayse-Hatun/Uretim/Tezgah/dogrula.cjs'
    require(validator.is_file(),'Khronos köprü dosyası eksik.')
    sub=subprocess.run(['node','-e',
        "require('node:module').createRequire(process.argv[1])('gltf-validator')",
        str(validator)],cwd=root,stderr=subprocess.PIPE)
    require(sub.returncode==0,'gltf-validator bulunamadı. KURULUM.md içindeki Node adımlarını uygulayın.')
    from aski import bel_yolu
    import kufe
    from sinama import sinama
    from olc import yuk_payi
    from gor import prova
    require(all(callable(x) for x in (bel_yolu,kufe.kur,sinama,yuk_payi,prova)),
            'Kuşak askısı için güncel üretim kodu gerekli.')
    d=Data(sources(root)[0])
    require(d.doc.get('extras',{}).get('sheet')=='K02' and len(d.joints)==78 and len(d.doc['meshes'])==1,
            'Küfesiz HD K02 gerekli.')
    require([c['name'] for c in d.doc['animations']]==list(CLIPS) and
            all(len(d.readclip(c)[0])==CLIPS[c['name']] for c in d.doc['animations']),'K02 klipleri eksik.')


def inspect_report(r,angle,source_sha):
    require(r['egimDerece']==angle and r['govdeSHA256']==source_sha and r['anaVeriKorundu'],
            'Gövde veya konum uyuşmuyor.')
    require(all(r[k][n]==0 for k in ('topoloji','kesim') for n in ('acik','fazla','dengesiz')),
            'Küfe dikişi hatalı.')
    require(r['doku']['korunanPiksel']==499433 and r['ayniKonumVeAgirlik']==2183,'Doku veya UV dikişi hatalı.')
    checks=[r['validator']]
    t=r['temas']
    clips=t['klipler']
    require({k:v['anahtar'] for k,v in clips.items()}==CLIPS,'752 anahtarın tümü gerekli.')
    require(set(t['baglanti'])=={'L_ust','R_ust','L_alt','R_alt'} and
            all(min(a['plakaCifti'],a['kapakCifti'],*a['gomuluMm'])>0 for a in t['baglanti'].values()),
            'Yükün bağlantıları eksik.')
    require(all(x['pairs']==0 for x in t['bagAciklik'].values()),'Bağ pozunda temas var.')
    if not angle:
        checks.append(r['tek']['validator'])
        require(len(t['kameralar'])==36 and r['sinama']==dict(yon=36,acikMm=80.,gizliMm=80.,tekTarafKontrol=True),
                '36 yöndeki sınama eksik.')
        require(set(r['aciGorseli'])==set(CLIPS) and set(clips['wait']['eldeBel'])==set('LR'),
                'Kamera veya el denetimi eksik.')
    require(all(q['numErrors']==q['numWarnings']==0 for q in checks),'Khronos doğrulama hatası.')
    require(t['one']['derece']==18 and t['geriye']['derece']==-12,'Eğilme sınaması eksik.')
    for key,item in [*clips.items(),*((k,t[k]) for k in ('bag','one','geriye'))]:
        require(item['eldeKesit']==item['kesitliAnahtar']==0 and not item['parcalar'],key+' yüzey kesişimi')
        require(set(item['aski'])==set('LR') and all(x['ucKaymaMm']<.001 for x in item['aski'].values()),
                key+' askı kayması')
        gap=item['yukBoslukAltSinirMm']
        require(set(gap)==set('LR') and all(set(v)=={'orgu','ped','metal'} and min(v.values())>0.
                    for v in gap.values()),key+' yük ve kayış ayrılığı doğrulanamadı')
        if not angle:require(item['gorus']['gorunenAnahtar']==0,key+' görünür kesişim')


def audit(root,out):
    import numpy as np
    from PIL import Image
    from veri import Data
    from olc import esneme
    from kufe import bol
    folder=out/'Kufe'
    side=out/'Yan-Modeller'
    source,origin=sources(root)
    signature=digest(source)
    main=read(folder/'Denetim.json')
    for angle,r in [(0,main),(3,read(folder/'Egim-3.json'))]:
        inspect_report(r,angle,signature)
        require(r['kaynakSHA256']==digest(origin),'Kaynak küfe değişmiş.')
    combined,single=side/ACTOR,side/BASKET
    for path,sha,n in ((combined,main['sonucSHA256'],main['bayt']),
                       (single,main['tek']['sha256'],main['tek']['bayt'])):
        require(path.stat().st_size==n and digest(path)==sha,'Model özeti farklı '+path.name)
    old,nb=bol(source.read_bytes())
    new,mb=bol(combined.read_bytes())
    require(mb.startswith(nb) and all(old[k]==new[k] for k in ('animations','skins','asset')),
            'Özgün hareket verisi değişti.')
    d,one=Data(combined),Data(single)
    require(len(d.joints)==78 and not one.joints and not one.doc.get('animations'),'İskelet sayısı')
    prim,=d.doc['meshes'][1]['primitives']
    get=lambda name:d.acc(prim['attributes'][name])
    for key in ('POSITION','NORMAL','TANGENT','TEXCOORD_0'):
        require(np.array_equal(one.attr(key),get(key)),'Bağımsız küfe farklı '+key)
    require(np.array_equal(d.acc(prim['indices']),one.acc(one.doc['meshes'][0]['primitives'][0]['indices'])),
            'Küfe yüz sırası farklı.')
    for x,y in zip(d.doc['images'][-3:],one.doc['images'],strict=True):
        require(d.block(x['bufferView'])==one.block(y['bufferView']),'Küfe dokusu farklı.')
    p=get('POSITION').astype(float)
    j=get('JOINTS_0').astype(int)
    w=get('WEIGHTS_0').astype(float)
    k=d.joints.index(d.keys['Spine02'])
    require(len(p)==13188 and (j[:4474,0]==k).all() and (w[:4474,0]==1.).all(),'Küfenin sert gövdesi')
    rows=np.arange(118)
    lines={s:np.c_[ix+13*rows+6,ix+118*13+15*rows+7] for s,ix in (('R',4474),('L',8831))}
    for c in d.doc['animations']:
        t,ch=d.readclip(c)
        name=c['name']
        actual=esneme(lines,p,j,w,d.matrices(d.pose(ch)),t,k)
        expected=main['temas']['klipler'][name]['aski']
        for s,a in actual.items():
            for key in ('boyMm','degisimYuzde','kesitYuzde','ucKaymaMm'):
                require(np.allclose(a[key],expected[s][key],rtol=0.,atol=.00011),
                        f'{name} {s} kayış ölçümü farklı {key}')
    for name,size in PHOTOS.items():
        f=folder/(name+'.jpg')
        with Image.open(f) as image:
            require(image.format=='JPEG' and image.size==size,'Görsel boyutu '+name)
            image.verify()
        if name in COPIES:require(digest(f)==digest(side/('Kufe-'+f.name)),'Kopya farklı '+name)
    return dict(govde=signature,hamal=main['sonucSHA256'],kufe=main['tek']['sha256'],
                anahtar=sum(CLIPS.values()),konumDerece=[0,3],kesisim=0)


def build(root,out):
    require(not out.exists() and not out.is_symlink(),'Yeni bir çıktı klasörü seçin.')
    folder=out.parent
    folder.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='.hamal-',dir=folder) as tmp:
        stage=Path(tmp)/'aday'
        for part in ('Kufe','Yan-Modeller'):(stage/part).mkdir(parents=True)
        cmd=[sys.executable,'-B',str(HERE/'kufe.py'),'--repo',str(root),'--calisma',str(stage)]
        args=['--cikti','Yan-Modeller/'+ACTOR,'--tek','Yan-Modeller/'+BASKET,
              '--tara','--kusak','--gorus','--sinama','--rapor','Kufe/Denetim.json']
        for flag,name in zip(('gorsel','detay','baglanti','hareket','acilar'),PHOTOS,strict=True):
            args+=['--'+flag,'Kufe/'+name+'.jpg']
        env=os.environ.copy()
        env.pop('PYTHONPATH',None)
        for label,options in [('0° ve 36 görüş yönü',args),
                              ('3° eğim',['--egim','3','--tara','--rapor','Kufe/Egim-3.json'])]:
            print(label,flush=True)
            subprocess.run(cmd+options,cwd=root,env=env,check=True,stdout=subprocess.DEVNULL)
        for name in COPIES:
            shutil.copyfile(stage/'Kufe'/(name+'.jpg'),stage/'Yan-Modeller'/('Kufe-'+name+'.jpg'))
        result=audit(root,stage)
        require(not out.exists() and not out.is_symlink(),'Çıktı yolu işlem sırasında değişti.')
        stage.rename(out)
    return result


def main():
    p=argparse.ArgumentParser(description=__doc__,allow_abbrev=False)
    p.add_argument('--repo',type=Path,help='Oyun deposunun kök dizini.')
    which=p.add_mutually_exclusive_group(required=True)
    which.add_argument('--kontrol',action='store_true',help='Bağımlılıkları ve gövdeyi sınar.')
    which.add_argument('--bel-aski',type=Path,metavar='DIZIN',help='Kuşak askılı türevi yeni bir klasörde oluşturur.')
    which.add_argument('--dogrula',type=Path,help='Var olan çıktının bütünlüğünü yeniden denetler.')
    args=p.parse_args()
    root=repository(args.repo)
    check_input(root)
    if args.kontrol:
        print('K02, kaynak küfe, üretim modülleri ve yerel bağımlılıklar bulundu.')
        return
    result=build(root,args.bel_aski.absolute()) if args.bel_aski else audit(root,args.dogrula.resolve())
    print(json.dumps(result,indent=2,ensure_ascii=False))


if __name__=='__main__':
    try:main()
    except (ImportError,ValueError,OSError,KeyError,TypeError,struct.error,subprocess.CalledProcessError) as e:
        raise SystemExit('Küfe işlemi tamamlanamadı. '+str(e)) from None
