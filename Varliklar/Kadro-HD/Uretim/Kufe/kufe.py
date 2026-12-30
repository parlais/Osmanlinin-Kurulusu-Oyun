"""K02 özgün GLB'sini okumakla yetinir. İstenirse ayrı bir küfeli kopya verir."""
from copy import copy
import argparse, json, struct, subprocess
from temel import (Data,ETIKET,KAYNAK,KEMIK,SHA,TEZGAH,YENI,Path,
                   birlestir,dizi,kenarlar,kontrol,mesh,np,sha256,secenekler)
from aski import Aski,Gogus
from kes import Konum,hazirla
from doku import atlas
from toka import tokalar,pedler
from yuzey import Builder
from veri import pad

def bol(raw):
    magic,version,total,size,tag=struct.unpack_from('<4sIII4s',raw,0)
    kontrol((magic,version,total,tag)==(b'glTF',2,len(raw),b'JSON'),'GLB 2.0 gerekli.')
    doc=json.loads(raw[20:20+size])
    length,kind=struct.unpack_from('<I4s',raw,20+size)
    kontrol(kind==b'BIN\0' and length+size+28==total,'Geçersiz GLB ikili verisi.')
    return doc,raw[28+size:]

def paket(doc,data):
    # İskeletin özgün Meshopt blokları ve varsa sanal tamponu yerinde kalır.
    data=pad(data)
    doc['buffers'][0]['byteLength']=len(data)
    text=pad(json.dumps(doc,separators=(',',':'),ensure_ascii=False,allow_nan=False).encode(),b' ')
    return (struct.pack('<4sIII4s',b'glTF',2,len(text)+len(data)+28,len(text),b'JSON')+
            text+struct.pack('<I4s',len(data),b'BIN\0')+data)

def ekle(raw,ag,images,alone=False):
    b=Builder(ETIKET)
    b.doc['buffers']=[{}]
    b.doc['asset']['generator']='Beylikten Cihana / K02'
    b.doc['meshes']=[]
    if not alone:
        doc,binpart=bol(raw)
        b.doc=doc
        b.data=bytearray(binpart)
        kontrol(ETIKET not in [o.get('name') for o in doc['nodes']],'Bu modelde küfe zaten var.')
        root=len(doc['nodes'])
        doc['scenes'][doc.get('scene',0)]['nodes'].append(root)
        doc['nodes'].append(dict(name=ETIKET,mesh=len(doc['meshes'])))
    else:
        doc=b.doc;root=0
    saved=doc['meshes']
    b.geometry(ag.p,ag.n,ag.u,ag.t,ag.f)
    extra=doc['meshes'][0];extra['name']=ETIKET
    doc['meshes']=saved+[extra]
    props=b.prim['attributes']
    movable=ag.j is not None and not alone
    if movable:
        doc['nodes'][root]['skin']=0
        props['JOINTS_0']=b.acc(ag.j,5121 if ag.j.max()<256 else 5123,34962)
        props['WEIGHTS_0']=b.acc(ag.w,5126,34962)
    doc['nodes'][root]['extras']=dict(detachable=True,parentJoint=KEMIK if movable else None,
            sourceSHA256=SHA,attachment='skin' if movable else 'rest')
    sid=len(doc.setdefault('samplers',[]))
    doc['samplers'].append(dict(magFilter=9729,minFilter=9987,wrapS=10497,wrapT=10497))
    texture=[]
    for label,buf in zip(('ORM','Renk','Normal'),images,strict=True):
        i=len(doc.setdefault('images',[]))
        doc['images'].append(dict(mimeType='image/png',bufferView=b.block(buf)))
        texture.append(dict(index=len(doc.setdefault('textures',[]))))
        doc['textures'].append(dict(sampler=sid,source=i,name=ETIKET+'_'+label))
    b.prim['material']=len(doc.setdefault('materials',[]))
    doc['materials'].append(dict(name='Küfe ve deri askılar',
        pbrMetallicRoughness=dict(baseColorTexture=texture[1],metallicRoughnessTexture=texture[0]),
        normalTexture=texture[2]))
    return paket(doc,bytes(b.data))

def dogrula(raw):
    doc,_=bol(raw)
    if 'EXT_meshopt_compression' in doc.get('extensionsUsed',[]): raw=mesh(raw)
    run=subprocess.run(['node',str(TEZGAH/'dogrula.cjs')],input=raw,stdout=subprocess.PIPE)
    kontrol(run.returncode==0,'GLB doğrulaması başarısız. '+run.stdout.decode())
    return json.loads(run.stdout)

def tasarla(d,ayar):
    body=Gogus(d)
    old,ags,kesim=hazirla(ayar,body.k)
    ags+=pedler(ayar,body.k)
    for parca in ags:ayar.eg(parca)
    sema=[]
    for sign in (-1,1):
        ask=Aski(body,ayar,sign)
        ags.extend(ask.ana())
        ags.extend(tokalar(ask))
        sema.append(dict(taraf=ask.tag,genislikMm=np.round([ask.w.min()*1000,ask.w.max()*1000],2).tolist(),
                         ortaHatMm=round(float(np.sum(np.linalg.norm(np.diff(ask.mid[:,4],axis=0),axis=1))*1000),2)))
    return body,old,ags,dict(kesim=kesim,aski=sema)

def kur(raw,ayar=Konum(),sabit=False,validator=True):
    d=Data(raw)
    kontrol(len(d.doc['meshes'])==1 and len(d.doc['meshes'][0]['primitives'])==1,
            'Tek yüzeyli K02 gerekli.')
    kontrol(bool(d.joints) or sabit,'Hareketli K02 GLB gerekli. Yalnız prova için --sabit kullanın.')
    if d.joints:
        kontrol(len(d.doc['skins'])==1 and KEMIK in d.keys,'Tripo Spine02 bulunamadı.')
        kontrol([c['name'] for c in d.doc['animations']]==['idle','walk','run','wait'],'K02 klipleri eksik.')
    body,old,ags,rapor=tasarla(d,ayar)
    ag=birlestir(ags)
    shell=ags[0].p
    rapor['bagKonumu']=dict(olcek=ayar.olcek,merkezMm=np.round(ayar.merkez()*1000,3).tolist(),
        yonDerece=ayar.egim,altMm=np.round(shell.min(0)*1000,3).tolist(),
        ustMm=np.round(shell.max(0)*1000,3).tolist())
    info=kenarlar(ag.p.astype('f4'),ag.f)
    kontrol(not sum(info[k] for k in ('acik','fazla','dengesiz')),'Küfe dikişi açık. '+str(info))
    dokuma=copy(ags[0])
    if ayar.egim:
        dokuma.p=(dokuma.p-ayar.eksen())@ayar.don()+ayar.eksen()
        dokuma.n=dokuma.n@ayar.don()
        dokuma.t=dokuma.t.copy()
        dokuma.t[:,:3]=dokuma.t[:,:3]@ayar.don()
    images,uv=atlas(old,dokuma)
    new=ekle(raw,ag,images)
    once,bin0=bol(raw);sonra,bin1=bol(new)
    kontrol(bin1.startswith(bin0),'Önceki ikili veri değişti.')
    kontrol(all(once.get(k)==sonra.get(k) for k in ('animations','skins','asset')),
            'İskelet veya klip değişti.')
    for key in ('nodes','meshes','materials','accessors','bufferViews','images','textures','samplers'):
        vals=once.get(key,[])
        kontrol(vals==sonra[key][:len(vals)],key+' değişti.')
    hd=Data(new)
    ek=hd.doc['meshes'][1]['primitives'][0]
    for key,a in [('POSITION',ag.p),('TEXCOORD_0',ag.u),('NORMAL',ag.n),('TANGENT',ag.t)]:
        kontrol(np.array_equal(hd.acc(ek['attributes'][key]),a.astype('f4')),key+' değişti.')
    if body.k is not None:
        kontrol(np.array_equal(hd.acc(ek['attributes']['JOINTS_0']),ag.j),'Askı bağlantısı değişti.')
        w=hd.acc(ek['attributes']['WEIGHTS_0'])
        kontrol(np.max(abs(w.sum(1)-1))<1.e-6 and np.array_equal(w,ag.w.astype('f4')),
                'Küfe ağırlıkları hatalı.')
        count=sum(len(k.p) for k in ags if not k.isim.startswith(('R_','L_')))
        kontrol((ag.j[:count,0]==body.k).all() and (w[:count,0]==1.).all(),'Sert küfe omurgadan ayrıldı.')
        # GLB, UV kesiklerini eş konumlu ayrı köşelerle tutar. Aynı
        # konumdaki bütün kopyaların iskeletle de aynı hareketi yapması şart.
        _,first,inv=np.unique(ag.p.astype('f4'),axis=0,return_index=True,return_inverse=True)
        original=first[inv.reshape(-1)]
        kontrol(np.array_equal(ag.j[original],ag.j) and np.max(abs(w[original]-w))<1.e-7,
                'Bir UV dikişinin ağırlıkları ayrışıyor.')
        rapor['ayniKonumVeAgirlik']=len(ag.p)-len(first)
        rapor['sertKose']=count
        rapor['eklemSayisi']=len(d.joints)
    rapor.update(kod='K02',kaynakSHA256=SHA,govdeSHA256=sha256(raw).hexdigest(),
                 sonucSHA256=sha256(new).hexdigest(),anaVeriKorundu=True,
                 dugum=ETIKET,kemik=KEMIK if body.k is not None else None,
                 doku=uv,kose=len(ag.p),ucgen=len(ag.f),topoloji=info,egimDerece=ayar.egim,
                 ekBayt=len(new)-len(raw),bayt=len(new))
    if validator:rapor['validator']=dogrula(new)
    return new,rapor,ags,images

def main():
    p=secenekler(argparse.ArgumentParser(description=__doc__,allow_abbrev=False))
    p.add_argument('glb',nargs='?',type=Path,default=YENI)
    p.add_argument('--sabit',action='store_true',help='Hareketsiz portre.glb ile de provaya izin ver.')
    p.add_argument('--cikti',type=Path,help='Ayrı, küfeli karakter GLB adı.')
    p.add_argument('--tek',type=Path,help='Bağ pozunda duran tek başına küfe GLB adı.')
    p.add_argument('--tek-yokla',action='store_true',help='Tekil GLB dosyasını da bellekte denetle.')
    p.add_argument('--gorsel',type=Path)
    p.add_argument('--detay',type=Path)
    p.add_argument('--baglanti',type=Path,help='Takılı gövdeyi gizle ve askıların oturuşunu göster.')
    p.add_argument('--hareket',type=Path,help='Bekleme elleri, öne ve geriye eğilme provasını göster.')
    p.add_argument('--rapor',type=Path,help='Aynı denetim özetini yeni bir JSON dosyasına yaz.')
    p.add_argument('--tara',action='store_true',help='Anahtarlarda gerçek üçgen kesişimlerini de denetle.')
    p.add_argument('--kusak',action='store_true',help='Beklemede el ve kuşak temasını da ölç.')
    p.add_argument('--gorus',action='store_true',help='Kesitlerden 36 kamera yönüne ışın izle.')
    p.add_argument('--sinama',action='store_true',help='Görünüm ölçümünü bilinen 80 mm çizgiyle denetle.')
    p.add_argument('--acilar',type=Path,help='Her klipte tepe temas anlarını iki açıdan çiz.')
    p.add_argument('--egim',type=float,default=0.,help='Derece olarak küfe eğimi. Artı değer tabanı öne taşır.')
    args=p.parse_args()
    if args.calisma:
        for key in ('glb','cikti','tek','gorsel','detay','baglanti','hareket','acilar','rapor'):
            path=getattr(args,key)
            if path is not None:setattr(args,key,args.calisma.resolve()/path)
    if args.acilar:args.gorus=True
    pics=(args.gorsel,args.detay,args.baglanti,args.hareket,args.acilar)
    dest=[f for f in (args.cikti,args.tek,args.rapor,*pics) if f]
    kontrol(len(set(map(Path.resolve,dest)))==len(dest) and all(not f.exists() for f in dest),
            'Yeni ve birbirinden farklı hedef adları gerekli.')
    raw=args.glb.read_bytes()
    kontrol(-5<=args.egim<=5,'Eğim provaları −5 ile +5 derece aralığı için hazırlandı.')
    ayar=Konum(egim=args.egim)
    new,rapor,ags,images=kur(raw,ayar=ayar,sabit=args.sabit)
    outputs={}
    if args.cikti:outputs[args.cikti]=new
    if args.tek or args.tek_yokla:
        one=ekle(raw,birlestir(ags),images,True)
        rapor['tek']=dict(sha256=sha256(one).hexdigest(),bayt=len(one),validator=dogrula(one))
        if args.tek:outputs[args.tek]=one
    if args.sinama:
        from sinama import sinama
        rapor['sinama']=sinama()
    if args.tara or args.kusak or args.gorus:
        from olc import tara
        rapor['temas']=tara(Data(new),ags,ayar,Data(raw),kusak=args.kusak,gorus=args.gorus)
    if any(pics):
        from gor import prova
        outputs.update(prova(Data(new),*pics,rapor))
    metin=json.dumps(rapor,ensure_ascii=False,indent=2,allow_nan=False)
    if args.rapor:outputs[args.rapor]=(metin+'\n').encode('utf-8')
    for dest,buf in outputs.items():
        with dest.open('xb') as file:file.write(buf)
    print(metin)

if __name__=='__main__':main()
