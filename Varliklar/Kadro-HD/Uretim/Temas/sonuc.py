"""Dağıtılan HD modellerin her anahtarında ve aradaki yarım adımda kol ve giysi kesişimlerini say."""
from temas import Path, CODES, find_repo, model_path, Detector, np, argparse, json, hashlib
from coz import observe, hand_cuts, between, output

def contacts(a,ch):
    values=observe(a,a.d.pose(ch))
    by_side={}
    for j,side in enumerate(('L','R')):
        parts={}
        for pos,title in enumerate(('el','onkol','dirsek')):
            segment=hand_cuts(values,pos)[:,j]
            parts[title]=int((segment>0).sum())
        by_side[side]=parts
    return by_side

def check(code,path):
    from veri import Data
    data=path.read_bytes()
    hd=Data(data)
    sha=hashlib.sha256(data).hexdigest()
    stamp=json.loads(path.with_name('denetim.json').read_bytes())
    if stamp['sha256']!=sha:raise ValueError('Ölçüm başka bir dosyaya ait '+code)
    clips={}
    with Detector(hd) as a:
        for clip,row in zip(hd.doc['animations'],stamp['clips'],strict=True):
            t,ch=hd.readclip(clip)
            name=clip['name']
            if len(t)!=row['keys'] or row['name']!=name:raise ValueError('Zaman çizgisi '+name)
            if any(s['interpolation']!='LINEAR' for s in clip['samplers'] if 'interpolation' in s):
                raise ValueError('Ara karelerde doğrusal örnekleme gerekiyor')
            clips[name]=dict(anahtar=len(t),ara=len(t)-1,eldeBelTemasi=name=='wait',
                             anahtarda=contacts(a,ch),arada=contacts(a,between(ch)))
    return dict(kod=code,sha256=sha,klipler=clips)

def total(items):
    clips=[clip for item in items for clip in item['klipler'].values()]
    counts=dict(karakter=len(items),klip=len(clips),anahtar=sum(k['anahtar'] for k in clips),ara=sum(k['ara'] for k in clips))
    for section,belt in (('serbest',False),('belde',True)):
        select=[v for v in clips if v['eldeBelTemasi']==belt]
        result=dict(klip=len(select),anahtar=sum(c['anahtar'] for c in select),ara=sum(c['ara'] for c in select))
        for kind in ('anahtarda','arada'):
            result[kind]={part:sum(c[kind][s][part] for c in select for s in ('L','R')) for part in ('el','onkol','dirsek')}
        counts[section]=result
    return counts

def belt_report(path,row,cache):
    """Eller beldeyken derinliği ayrı ölç. K31'in serbest beklemesi karşılaştırma içindir."""
    clip='idle' if row['kod']=='K31' else 'wait'
    if clip not in row['klipler']:return None
    file=cache/(row['kod']+'.bel.json') if cache else None
    if file and file.is_file():
        r=json.loads(file.read_bytes())
        if (r['sha256']==row['sha256'] and r['kod']==row['kod'] and not r.get('ekDerece') and
            r.get('klip')==clip and r.get('adim')==1 and r.get('anahtar')==row['klipler'][clip]['anahtar']
            and set(r.get('saniye',{}))=={'L','R'}):return r
    from kusak import measure,timeline
    from veri import Data
    b=path.read_bytes()
    if hashlib.sha256(b).hexdigest()!=row['sha256']:raise ValueError('Ölçüm sırasında dosya değişti')
    with Detector(Data(b)) as a:
        t,p=timeline(a.d,clip)
        detail={}
        values=measure(a,p,t,detail)
        r=dict(kod=row['kod'],sha256=row['sha256'],anahtar=len(t),ekDerece={},taraf=values,
               klip=clip,sureSn=round(float(t[-1]),5),adim=1,saniye=detail)
    if file:output(file,r)
    return r

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--repo',type=Path)
    p.add_argument('--kod',nargs='+',choices=CODES)
    p.add_argument('--onbellek',type=Path,help='Yalnız SHA eşleşen kayıtları kullan')
    p.add_argument('--cikti',type=Path,required=True)
    p.add_argument('--kusak',action='store_true',help='Kuşak temasının görüldüğü saniyeleri de kaydet')
    args=p.parse_args()
    v=find_repo(args.repo)
    codes=args.kod or CODES
    if len(codes)!=len(set(codes)):p.error('Kodlar yineleniyor')
    if args.onbellek:args.onbellek.mkdir(parents=True,exist_ok=True)
    rows=[]
    for k in codes:
        target=model_path(v,k)
        saved=args.onbellek/(k+'.temas.json') if args.onbellek else None
        row=None
        if saved and saved.is_file():
            loaded=json.loads(saved.read_bytes())
            if loaded['kod']==k and loaded['sha256']==hashlib.sha256(target.read_bytes()).hexdigest():
                row=loaded
        if row is None:
            row=check(k,target)
            if saved:output(saved,row)
        if args.kusak:
            belt=belt_report(target,row,args.onbellek)
            if belt:row['elKonumu']=belt
        rows.append(row)
        report=total([row])
        print(k,report['anahtar'],report['ara'],'anahtar ve ara kare. El kesiti',
              [(key,report[key]['anahtarda']['el'],report[key]['arada']['el']) for key in ('serbest','belde')],flush=True)
    doc=dict(aciklama='Sayılar sol ve sağ taraf için ayrı bulunan gövde, bel veya etek kesiti olan pozların toplamıdır. El bölgesi manşeti de içerebilir. Kesişim derinliği ölçülmez.',
             ozet=total(rows),karakterler=rows)
    args.cikti.parent.mkdir(parents=True,exist_ok=True)
    output(args.cikti,doc)
    print(json.dumps(doc['ozet'],ensure_ascii=False))
if __name__=='__main__':main()
