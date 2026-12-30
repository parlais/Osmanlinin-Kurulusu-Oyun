"""HD hareketin gövdeyle kesişen kol, el ve baş yüzeylerini aday karelerle özetle."""
from temas import (np, os, sys, Path, hashlib, argparse, json, Detector, ROLES, CODES,
                   find_repo, model_path, selected)

ARMS=(4,5,6,8,9,10)
HANDS=(4,8)
ELBOWS=(6,10)

def mm(p):
    return np.round(np.asarray(p)*1000,2).tolist()

def windows(t,valid,loop=True):
    """Yalnız ardışık olumlu iki anahtar arasını say. Uçları iki kez sayma."""
    edges=np.diff(np.r_[False,valid,False].astype(np.int32))
    a=np.flatnonzero(edges==1)
    b=np.flatnonzero(edges==-1)-1
    runs=[(float(t[i]),float(t[k])) for i,k in zip(a,b)]
    spans=np.array([e-s for s,e in runs])
    if not len(runs):
        return dict(anahtar=0,toplamSn=0,enUzunSn=0,araliklar=[])
    if loop and len(runs)>=2 and valid[0] and valid[-1]:
        spans[0]+=spans[-1];spans=spans[:-1]
    return dict(anahtar=int(valid.sum()),toplamSn=round(float(spans.sum()),4),
                enUzunSn=round(float(spans.max()),4),araliklar=np.round(runs,4).tolist())

def summary(t,body,loop):
    # body = zaman x hedef x ölçü. En az 3 yüz çifti ve toplam 10 mm
    # kesişim çizgisi süreye girer. Mesafe ya da derinlik eşiği değildir.
    length=body[:,:,0].sum(1)
    ok=(length>=.010)&(body[:,:,1].sum(1)>=3)
    peak=int(length.argmax())
    row=windows(t,ok,loop)
    row['herhangiKesitAnahtari']=int((length>0).sum())
    row['enUzunKesitMm']=round(float(length[peak])*1000,2)
    row['enUzunKesitSn']=round(float(t[peak]),5)
    return row,ok,peak

def anatomical(a,i):
    """Kolun yüzeydeki bölümü. Uç bölge dirseğin yaklaşık arka çıkıntısıdır."""
    p=a.p
    s=ROLES[i][:2]
    bind=a.d.pose()[0]
    w,e,u=(bind[a.d.keys[s+k],:3,3] for k in ('Hand','Forearm','Upperarm'))
    select=a.g==i
    if i in HANDS:
        # El ağındaki manşeti ayrıca dışarıda bırak. Önkol doğrultusunda
        # bilekten en az 25 mm ileride kalan noktaları kullan.
        select&=((p-w)@(w-e)>.025*np.linalg.norm(w-e))
    tip=np.zeros(len(p),bool)
    if i in ELBOWS:
        axis=w-u
        side=(p-e)@axis/np.linalg.norm(axis)
        tip=select&(abs(side)<.032)&(p[:,2]<e[2]-.018)
    return np.flatnonzero(select),np.flatnonzero(tip)

def stratified(a,ix,n=96):
    # Alan ağırlıklı ve tekrarlanabilir seyrek tarama. Dizilim UV
    # dikişleri ile büyük ve küçük üçgenleri aynı anda kapsar.
    area=np.cumsum(a.areas[ix])
    sample=(np.arange(n)+.5)*(area[-1]/n)
    return ix[np.searchsorted(area,sample)]

def inside(v):
    return (v[:,0]>.002)&(v[:,1]>.2)&(v[:,2]>=4)

def score(v):
    return float(np.mean(inside(v)*v[:,0])*1000)

def percentile95(depth,area):
    ix=np.argsort(depth)
    cs=np.cumsum(area[ix])
    return float(depth[ix[np.searchsorted(cs,cs[-1]*.95)]])

def quantify(a,ids,val):
    ok=inside(val)
    area=a.areas[ids]
    found=area[ok].sum()
    if not found>0:
        return dict(alanYuzde=0,alanCm2=0,p95Mm=0)
    dist=val[ok,0]
    w=area[ok]
    center=np.average(val[ok,7:10],axis=0,weights=w)
    parts=np.bincount(val[ok,3].astype(int),weights=w,minlength=len(ROLES))
    return dict(alanYuzde=round(float(100*found/area.sum()),2),alanCm2=round(float(found*1e4),2),
                p95Mm=round(percentile95(dist,w)*1000,2),
                merkezMm=mm(center),bolge=ROLES[np.argmax(parts)])

def frames(a,t,mat,cut,active,probe_step):
    # Aynı iskelet anında tüm şüpheli bölgeler için tek geçiş.
    sample={i:stratified(a,active[i][0]) for i in active}
    peaks={i:[-1.,int(active[i][3])] for i in active}
    scores={i:{} for i in active}
    def one(k,keys):
        if not keys:return
        values=a.depth(mat[k],np.concatenate([sample[i] for i in keys]))
        for i,v in zip(keys,np.split(values,len(keys))):
            rank=score(v)
            scores[i][k]=rank
            if rank>peaks[i][0]:peaks[i]=[rank,int(k)]
    use=set(selected(t,probe_step))
    use.update(active[i][3] for i in active)
    for k in sorted(use):
        keys=[i for i in active if active[i][2][k] or k==active[i][3]]
        one(k,keys)
    # Eller için kuvvetli adayın iki komşu örnek arasındaki yerini daralt.
    refine={}
    if probe_step>1:
        for i in active:
            rank,k=peaks[i]
            if i not in HANDS or rank<.08:continue
            for ix in range(max(0,k-probe_step+1),min(len(t),k+probe_step)):
                if ix not in scores[i] and active[i][2][ix]:
                    refine.setdefault(ix,[]).append(i)
    for k,keys in refine.items():one(k,keys)
    for i in active:
        rank,k=peaks[i]
        if rank<=0:k=int(active[i][3])
        ids,tip=active[i][:2]
        val=a.depth(mat[k],ids)
        row=quantify(a,ids,val)
        row.update(sn=round(float(t[k]),5),ornekAnahtar=len(scores[i]),
                   tarananKose=len(ids),kesitMm=round(float(cut[k,i,1:4,0].sum())*1000,2))
        if len(tip):
            tipval=val[np.searchsorted(ids,tip)]
            row['arkaUc']=quantify(a,tip,tipval)
        if row['alanYuzde']>0 and row['kesitMm']==0:
            row['komsuOnkolKesiti']=True
        yield i,row

def clip_report(a,clip,step=1,probe_step=6):
    name=clip['name']
    t,ch=a.d.readclip(clip)
    n=len(t)
    ix=selected(t,step)
    t=t[ix]
    pose=a.d.pose(ch)[ix]
    loop=bool(np.max(abs(pose[0]-pose[-1]))<1e-4)
    m=a.d.matrices(pose)
    cut,ends=a.details(m)
    eye_level=np.mean([a.d.pose()[0,a.d.keys[s+'_Eye'],1,3] for s in ('R','L')])
    record=dict(klip=name,anahtar=n,tarama=len(ix),sureSn=round(float(t[-1]-t[0]),5),dongu=loop,
                govde={},bas={})
    active={}
    for i in ARMS:
        c=cut[:,i,1:4,:]
        row,valid,k=summary(t,c,loop)
        if i in HANDS:
            # Manşetteki kesit, tamamen içeri girmiş bir eli saklayabilir.
            neighbor=cut[:,i+1,1:4,0].sum(1)
            valid|=neighbor>.010
            if not row['herhangiKesitAnahtari']:k=int(neighbor.argmax())
        if not (row['herhangiKesitAnahtari'] or valid.any()):continue
        if i in HANDS or i in ELBOWS:
            slot=(4,6,8,10).index(i)
            specific=ends[:,slot]
            narrow,_,_=summary(t,specific,loop)
            narrow['hedefler']=[ROLES[j] for j in (1,2,3) if np.any(specific[:,j-1,0]>0)]
            row['elYuzeyi' if i in HANDS else 'dirsekArkaUcu']=narrow
        row['hedefler']=[ROLES[j] for j in (1,2,3) if np.any(c[:,j-1,0]>0)]
        record['govde'][ROLES[i]]=row
        if valid.any():
            ids,tip=anatomical(a,i)
            if len(ids)>0:
                active[i]=(ids,tip,valid,k)
    for i,row in frames(a,t,m,cut,active,probe_step):
        entry=record['govde'][ROLES[i]]
        if not entry['herhangiKesitAnahtari'] and row['alanYuzde']<30:
            del record['govde'][ROLES[i]]
        else:
            entry['ornek']=row
    for i in (0,4,5,6,7,8,9,10,11):
        c=cut[:,i,1:4,:] if i==0 else cut[:,i,:1,:]
        summary_head,valid,peak=summary(t,c,loop)
        if not summary_head['herhangiKesitAnahtari']:continue
        # Tek bir baş etiketi beraberinde ense, sakal ve omuzdaki
        # başörtüsünü de içerebilir. Kesilen noktaları bağ pozuna taşı.
        high=c[:,:,10].max(1)-eye_level
        summary_head.update(enYuksekGozFarkiMm=round(float(high.max())*1000,2),
                            yuksekSn=round(float(t[int(high.argmax())]),5),
                            gozHizasiUstu=windows(t,valid&(high>0),loop))
        record['bas']['govde' if i==0 else ROLES[i]]=summary_head
    return record

def analyse(v,code,step=1,probe_step=6,path=None):
    from veri import Data
    source=model_path(v,code) if path is None else Path(path)
    raw=source.read_bytes()
    d=Data(raw)
    name=next((r['name'] for r in json.loads((v/'Kadro-HD/kadro.json').read_text()) if r['code']==code),code)
    stat=dict(kod=code,ad=name,dosya=source.name,sha256=hashlib.sha256(raw).hexdigest(),klipler=[])
    with Detector(d) as a:
        stat.update(ucgen=len(a.f),eklem=len(d.joints),yukseklikMm=round(float(np.ptp(a.p[:,1]))*1000,2))
        for clip in d.doc['animations']:
            stat['klipler'].append(clip_report(a,clip,step,probe_step))
            print(code,clip['name'],stat['klipler'][-1]['tarama'],'kare',file=sys.stderr,flush=True)
    return stat

def arguments():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repo',type=Path)
    parser.add_argument('--kod',nargs='+',default=CODES)
    parser.add_argument('--dosya',type=Path,help='Tek kod için özel bir HD GLB')
    parser.add_argument('--adim',type=int,default=1,help='Her N anahtar karesinde bir kesit bak')
    parser.add_argument('--sonda',type=int,default=6,help='Kesişme taramasında her N örnekte iç yüzü araştır')
    args=parser.parse_args()
    if args.adim<1 or args.sonda<1 or (args.dosya and len(args.kod)>1):
        parser.error('Pozitif adımlar, özel dosyada tek kod bekleniyor')
    return args

def main():
    args=arguments()
    v=find_repo(args.repo)
    result=dict(kesitAdimi=args.adim,sondaAdimi=args.sonda,
                karakterler=[analyse(v,code,args.adim,args.sonda,args.dosya) for code in args.kod])
    print(json.dumps(result,ensure_ascii=False,indent=2,allow_nan=False))

if __name__=='__main__':main()
