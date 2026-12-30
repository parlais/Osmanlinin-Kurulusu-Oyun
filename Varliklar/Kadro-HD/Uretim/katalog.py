"""Çizimden dört hareketli teslim dosyasına kadar kimlik ve bütünlük denetimi.

Ana dizin, kaynak kodu girdi olarak kullanır. İnternete çıkmaz. Çalışma
bittiğinde teslim için taşınabilir dizin ile CSV özeti de yazılabilir.
"""
import argparse, csv, hashlib, io, json, os, struct, tempfile, sys
from pathlib import Path
from statistics import median
from kaynak import meta, unpacked, sha, insist, ROOT
from gomulu import preview
BASE=ROOT.parent
PILOT=BASE/'Ayse-Hatun'
ROLES=meta(ROOT/'kadro.json')
OLD=meta(BASE/'Hareket/dizin.json')
VIEWS={'front':'On','left':'Sol','back':'Arka','right':'Sag'}
SHEETS=['Yuz','Yuz-Capraz','Yuz-Profil',*VIEWS.values()]
QUALITY=dict(family='hd',model_version='v3.5-20261108',geometry_quality='detailed',
             face_limit=5000000,texture=True,pbr=True,texture_quality='extreme',
             texture_mode='traditional',delight=True)
def digest(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def png(path):
    with path.open('rb') as f:hdr=f.read(24)
    w,h=struct.unpack_from('>II',hdr,16)
    insist(hdr[:8]==b'\x89PNG\r\n\x1a\n' and hdr[12:16]==b'IHDR' and min(w,h)>=768,path.name)
    return dict(genislik=w,yukseklik=h,bayt=path.stat().st_size,sha256=digest(path))
def sheet(code,folder):
    prompts=meta(folder/'istemler.json')
    out={}
    for label in SHEETS:
        p=folder/'Codex'/(label+'.png')
        item=png(p)
        insist(prompts[label]['sha256']==item['sha256'] and len(prompts[label]['prompt'])>32,'Çizim uyuşmuyor '+str(p))
        out[label]=dict(dosya=f'Cizimler/{code}/{p.name}',**item)
    insist(len({i['sha256'] for i in out.values()})==len(out),'Yinelenen çizim')
    return out
def stage(folder,role,images,full):
    pilot=folder==PILOT
    prefix='ayse-' if pilot else ''
    key='hd' if pilot else 'ham'
    folder=folder/'Studio'
    def receipt(label,op):
        item=meta(folder/(prefix+label+'.is.json'))
        insist(item['op']==op and item['status']=='success',label+' tamamlanmamış')
        return item
    model=receipt('ana','multiview_to_model')
    insist(model['args']==QUALITY,'Tripo ayarları')
    for k,v in VIEWS.items():
        src=model['inputs'][k]
        insist(images[v]['sha256']==src['sha256'] and images[v]['bayt']==src['size'],'Studio girdisi '+v)
    source=receipt(key,'export_model')
    raw=meta(folder/(prefix+key+'.json'))
    insist(source['args']['source_model_id']==model['model_ids'][0]==raw['source_model_id'] and
           source['args']['texture_size']==8192 and source['task_id']==raw['task_id'],'HD dışa aktarımı')
    proxy=receipt('girdi','import_model')
    rig=receipt('iskelet','rig_model')
    insist(rig['args']==dict(source_model_id=proxy['model_ids'][0],spec='tripo',topology='biped'),'İskelet')
    skel=rig['model_ids'][0]
    moves=[]
    for clip in role['clips']:
        log=receipt(('' if pilot else 'anim-')+clip.replace('_','-'),'retarget_model')
        insist(log['args']==dict(source_model_id=skel,motion_source='preset',motion_id='preset:biped:'+clip),'Hareket '+clip)
        moves.append(log['task_id'])
    result=receipt('rig','export_model')
    info=meta(folder/(prefix+'rig.json'))
    insist(result['args']['source_model_id']==skel and result['args']['animations']==moves and
       result['task_id']==info['task_id'] and info['sha256']==digest(folder/(prefix+'rig.glb')),'Hareket aktarımı')
    archive=None
    if pilot:
        insist(raw['sha256']==digest(folder/'ayse-hd.glb') and proxy['inputs']['model']['sha256']==digest(folder/'iskelet-girdisi.glb'),'Pilot girdiler')
    else:
        archive=digest(folder/'kaynak.zst')
        if full:
            body,body_proxy=unpacked(folder.parent)
            insist(raw['sha256']==sha(body) and proxy['inputs']['model']['sha256']==sha(body_proxy),'Arşivi geri açma')
    return dict(ucgen=raw['triangles'],sha256=raw['sha256'],hareket=info['sha256'],arsiv=archive)
def model_stats(v,role,actual=None):
    insist(not (v['gltf']['numErrors'] or v['gltf']['numWarnings']),'glTF hatası veya uyarısı')
    if actual is not None:
        insist(actual.stat().st_size==v['bytes'] and digest(actual)==v['sha256'],f'{actual} ile denetim uymuyor')
    insist(abs(v['height']-role['height'])<.001 and v['joints']>=70,'Boy veya kemik sayısı')
    insist([k['name'] for k in v['clips']]==role['clips'] and max(i['loopDeviation'] for i in v['clips'])<1e-4,'Döngü')
    return dict(sha256=v['sha256'],bayt=v['bytes'],ucgen=v['triangles'],eklem=v['joints'],renk=max(v['images']))
def metrics(row):
    face=row['yuz']
    out=dict(yuzUcgen=face['merkez_ucgen'],gozHattiPiksel=round(face['goz_hatti_doku_pikseli'],3),hareket={})
    for name,c in row['klipler'].items():
        v=c['yuzey'];tot=v['alanlar']['tum'];s=c['kayma_ortanca_cm_sn']
        insist(v['ag_ornek_sayisi']==c['anahtar_sayisi'],'Eksik poz ölçümü')
        out['hareket'][name]=dict(anahtar=c['anahtar_sayisi'],sn=c['sure_sn'],hiz=c['uygulanan_ileri_hiz_m_sn'],
            kayma=None if s is None else round(s,4),yuzMm=c['yuz_en_buyuk_sapma_mm'],zeminMm=v['zemin_min_mm'],
            donguMm=v['dongu_kose_farki_mm'],uzayanAlanYuzde=tot['yuzde50_ustu_alan_yuzde'],
            enFazlaKenarUzamasiMm=tot['en_cok_kenar_uzamasi_mm'])
    return out
def record(role,cache,full=True,out=None):
    k=role['code'];pilot=k=='K31'
    folder=PILOT if pilot else ROOT/k
    hd=folder/'GLB'/'Ayse-Hatun.glb' if pilot else folder/(k+'.glb')
    images=sheet(k,folder)
    history=stage(folder,role,images,full)
    checked=meta(hd.parent/'denetim.json')
    v=model_stats(checked,role,hd)
    insist(v['renk']==8192 and v['ucgen']>250000,'HD yüzey')
    if not pilot:insist(v['sha256']==meta(folder/'kayit.json')['sha256'],'Hareket kaydı')
    old=OLD[role['id']]
    measure=meta(folder/'olcum.json')
    # Ali Usta tekil K32 çizimlerinden önceki arşivden geldi. Oyun
    # kimliği, klipleri ve özgün dosya özeti iki dizinde de sabittir.
    valid_code=old['code']==k or (k,role['id'],old['code'])==('K32','ali','Arşiv')
    insist(valid_code and old['id']==role['id'] and [i['id'] for i in old['clips']]==role['clips'],'Önceki hareket kaydı')
    insist(measure['eski']['sha256']==old['sha256']==digest(BASE/'Hareket'/'GLB'/(role['id']+'.glb')),'Önceki GLB')
    insist(measure['yeni']['sha256']==v['sha256'] and v['ucgen']==measure['yeni']['ucgen'],'Hareket ölçümü güncel değil')
    dense=meta(folder/'Ayrinti'/'denetim.json' if pilot else folder/'ayrinti.json')
    d=model_stats(dense,role,folder/'Ayrinti'/'Ayse-Hatun-Tam.glb' if pilot else None)
    if not pilot:insist(dense['animatedSource']==v['sha256'] and dense['studioSource']==history['sha256'],'Ana ağ kaynağı')
    insist(d['renk']==8192 and 0<=history['ucgen']-d['ucgen']<history['ucgen']*.005,'Yoğun ağ')
    variants=[dense]
    small=None
    if cache:
        light=meta(cache/k/'cep.json')
        preview(cache/k,k,light,out/'Kadro.html' if out else None)
        small=model_stats(light,role)
        limits={'K14':(45000,46500),'K20':(41000,42500),'K28':(41000,42500)}.get(k,(27500,33000))
        insist(small['renk']==2048 and limits[0]<small['ucgen']<=limits[1],'Hafif ağ')
        variants.append(light)
    for variant in variants:
        insist(variant['joints']==checked['joints'],'Eklem sayısı')
        for a,b in zip(variant['clips'],checked['clips'],strict=True):
            insist(all(a[prop]==b[prop] for prop in ('keys','name','speed','duration')),'Hareket eşleşmesi')
    earlier=metrics(measure['eski']);later=metrics(measure['yeni'])
    for clip in checked['clips']:
        c=later['hareket'][clip['name']]
        insist(c['anahtar']==clip['keys'] and abs(c['zeminMm'])<.25 and c['donguMm']<.25,'Zemin veya döngü '+clip['name'])
    key=f'Modeller/{k}.glb'
    if out:
        insist(digest(out/key)==v['sha256'],'Teslim GLB')
        for pic in images.values():insist(digest(out/pic['dosya'])==pic['sha256'],'Teslim PNG')
    return dict(kod=k,ad=role['name'],oyun=role['id'],boy=role['height'],klipler=role['clips'],cizimler=images,studio=history,
        once=dict(ucgen=old['triangles'],renk=old['colorSize'],eklem=old['joints'],sha256=old['sha256'],**earlier),
        hd=dict(dosya=key,**v,**later),tam=d,hafif=small)

def collect(entries,cache=None,full=True,out=None):
    insist(len(ROLES)==42 and len(set(x['id'] for x in ROLES))==42 and
        {i['code'] for i in ROLES}=={f'K{i:02}' for i in range(1,43)},'Kadro kodları')
    seen=set();rows=[]
    for r in entries:
        k=r['code']
        try:
            d=record(r,cache,full,out)
            for field in [d['studio']['sha256'],d['studio']['hareket'],d['hd']['sha256'],d['tam']['sha256'],*(i['sha256'] for i in d['cizimler'].values())]:
                insist(field not in seen,'Farklı karakterlerde aynı kaynak')
                seen.add(field)
        except Exception as err:raise ValueError(k+' · '+str(err)) from err
        rows.append(d)
        print(k,d['ad'],d['hd']['ucgen'],d['tam']['ucgen'],d['hd']['eklem'],'eklem',flush=True)
    return rows
def summary(rows):
    totals=dict(karakter=len(rows),klip=sum(len(i['klipler']) for i in rows),cizim=sum(len(i['cizimler']) for i in rows),
        anahtar=sum(c['anahtar'] for i in rows for c in i['hd']['hareket'].values()),
        hdBayt=sum(i['hd']['bayt'] for i in rows),tamBayt=sum(i['tam']['bayt'] for i in rows))
    stats={}
    for kind in ['once','hd']:
        persons=[r[kind] for r in rows]
        vals=lambda k:[p[k] for p in persons]
        speed=lambda clip:[p['hareket'][clip]['kayma'] for p in persons if p['hareket'][clip]['kayma'] is not None]
        stats[kind]=dict(ucgenAraligi=[min(vals('ucgen')),max(vals('ucgen'))],
           yuzUcgenOrtanca=median(vals('yuzUcgen')),gozHattiPikselOrtanca=round(median(vals('gozHattiPiksel')),2),
           yurumeKaymaOrtanca=round(median(speed('walk')),3),kosmaKaymaOrtanca=round(median(speed('run')),3))
    for c in ['walk','run']:
        cases=[(r['kod'],r['once']['hareket'][c]['kayma'],r['hd']['hareket'][c]['kayma']) for r in rows]
        stats[c]=dict(iyilesen=sum(1 for _,a,b in cases if a is not None and b is not None and b<a),
          artan=[k for k,a,b in cases if a is not None and b is not None and b>a],
          eksik=[k for k,a,b in cases if a is None or b is None])
    return {**totals,**stats}
def csv_text(rows):
    buf=io.StringIO(newline='')
    w=csv.writer(buf,delimiter=';')
    tr=lambda f:str(f).replace('.',',') if f is not None else ''
    w.writerow(['Kod','Ad','Oyundaki kimlik','Boy (m)','HD eklem','Önceki üçgen','HD üçgen','Ana ağ üçgen',
       'Önceki yüz üçgeni','HD yüz üçgeni','Önceki göz hattı (piksel)','HD göz hattı (piksel)',
       'Hareket','Süre (sn)','Anahtar','İleri hız (m/sn)','Önceki taban kayması (cm/sn)','HD taban kayması (cm/sn)',
       'Önceki uzayan alan (%)','HD uzayan alan (%)','Yüz sapması (mm)','Zemin (mm)','Döngü farkı (mm)','HD dosya','SHA-256'])
    for r in rows:
        a,b=r['once'],r['hd']
        for name in r['klipler']:
            x,y=a['hareket'][name],b['hareket'][name]
            w.writerow([r['kod'],r['ad'],r['oyun'],tr(r['boy']),b['eklem'],a['ucgen'],b['ucgen'],r['tam']['ucgen'],
               a['yuzUcgen'],b['yuzUcgen'],tr(a['gozHattiPiksel']),tr(b['gozHattiPiksel']),
               name,tr(y['sn']),y['anahtar'],tr(y['hiz']),tr(x['kayma']),tr(y['kayma']),
               tr(x['uzayanAlanYuzde']),tr(y['uzayanAlanYuzde']),tr(y['yuzMm']),tr(y['zeminMm']),tr(y['donguMm']),b['dosya'],b['sha256']])
    return '\ufeff'+buf.getvalue()
def write(path,s):
    with tempfile.NamedTemporaryFile('wb',dir=path.parent,delete=False) as f:
        f.write(s.encode('utf-8'));temp=Path(f.name)
    temp.replace(path)
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--kod',nargs='+',help='Seçilen karakterleri denetle')
    p.add_argument('--teslim',type=Path,help='HD GLB ve özgün PNG kopyalarının dizini')
    p.add_argument('--onbellek',type=Path,help='Gömülü modeller için derleme dizini')
    p.add_argument('--yaz',type=Path,help='dizin.json ve Olcumler.csv hedefi')
    p.add_argument('--hizli',action='store_true',help='Kayıpsız Studio arşivlerini yeniden açmadan tara')
    a=p.parse_args()
    selection=[r for r in ROLES if not a.kod or r['code'] in a.kod]
    if a.kod and len(selection)!=len(a.kod):p.error('Eksik veya yinelenen kod')
    data=collect(selection,a.onbellek,not a.hizli,a.teslim)
    stat=summary(data)
    print(json.dumps(stat,ensure_ascii=False))
    if a.yaz:
        a.yaz.mkdir(exist_ok=True,parents=True)
        info=dict(surum=1,tripo=QUALITY,birim='metre',yukari='+Y',ileri='+Z',
            aciklama=meta(PILOT/'olcum.json')['yontem'],ozet=stat,kadro=data)
        write(a.yaz/'dizin.json',json.dumps(info,ensure_ascii=False,allow_nan=False,indent=2)+'\n')
        write(a.yaz/'Olcumler.csv',csv_text(data))
if __name__=='__main__':main()
