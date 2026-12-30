"""Bekleme sırasında el ile kuşak arasındaki konumu ölç. Dosyaya dokunma."""
from dene import rotate,timeline,Rotation
from rapor import anatomical,stratified,quantify
from temas import np,Detector,find_repo,model_path,Path,json,argparse,hashlib,CODES
from scipy.optimize import minimize

def posture(d,pose,side,degrees,wrist):
    source=rotate(d,pose,side,degrees)
    if not wrist:return source
    pivot=d.keys[side+'_Hand']
    center=source[pivot,:3,3]
    turn=Rotation.from_euler('y',wrist,degrees=True).as_matrix()
    out=source.copy()
    branch=[pivot]
    for i in branch:
        out[i,:3,:3]=turn@source[i,:3,:3]
        out[i,:3,3]=center+turn@(source[i,:3,3]-center)
        branch.extend(d.nodes[i].get('children',[]))
    return out

def select(a,side,n=None):
    ids=anatomical(a,4 if side=='L' else 8)[0]
    if n:ids=stratified(a,ids,n)
    names=np.array([a.d.nodes[b]['name'] for b in a.d.joints])
    keys=names[a.j[ids,a.w[ids].argmax(1)]]
    fingers=np.array([s[2:].startswith(('Index','Mid','Ring')) for s in keys])
    if fingers.sum()<5:
        base=a.d.pose()[0]
        hand=base[a.d.keys[side+'_Hand'],:3,3]
        dist=np.linalg.norm(a.p[ids]-hand,axis=1)
        fingers=dist>=np.quantile(dist,.7)
    return ids,fingers

def fit(a,poses,side):
    ids,finger=select(a,side,320)
    base=poses[np.rint(np.quantile(np.arange(len(poses)-1),[.1,.5,.855])).astype(int)]
    group=5 if side=='L' else 9
    def score(param,subset=base):
        z,y=param
        mats=a.d.matrices(np.asarray([posture(a.d,p,side,z,y) for p in subset]))
        values=[]
        for m in mats:
            probes=a.depth(m,ids)
            signed=probes[:,0]*1000
            signed[(probes[:,1]>.2)&(probes[:,2]>=4)]*=-1.
            # Parmak uçları kuşağa yaklaşırken avuç veya başparmağı gömme.
            hurt=np.maximum(-signed-1.,0.)
            loss=3.2*np.mean(hurt**2)+.13*hurt.max()**2
            palm=max(np.partition(signed,1)[1]-2.5,0.)
            tips=max(np.partition(signed[finger],1)[1]-4.5,0.)
            values.append(loss+.4*palm**2+.35*tips**2)
        cuts=a.scan(mats)[:,group,1:4,0].sum(1)
        return float(np.mean(values)+.6*max(values)+8.*np.mean(cuts)+.007*z*z+.0017*y*y)
    starts=[(z,y) for z in (-3,0,4,8,12,16,20) for y in (-22,-11,0,11,22)]
    coarse=sorted((score(p,base[1:2]),p) for p in starts)
    trials=[]
    for _,initial in coarse[:2]:
        simplex=[initial,(initial[0]+1.4,initial[1]),(initial[0],initial[1]+2.5)]
        fit=minimize(score,initial,method='Nelder-Mead',bounds=[(-8,23),(-25,25)],
                     options=dict(initial_simplex=simplex,maxiter=46,xatol=.12,fatol=.008))
        value=np.round(fit.x*4)/4.
        trials.append((score(value),value.tolist()))
    trials.append((score((0,0)),[0,0]))
    best=min(trials)
    return dict(omuz=best[1][0],bilek=best[1][1],kayip=round(best[0],4))

def ranges(times,values):
    """Gömülme görülen ardışık anahtarların ilk ve son zamanlarını ver."""
    found=np.flatnonzero(values>0)
    if not len(found):return []
    groups=np.split(found,np.flatnonzero(np.diff(found)>1)+1)
    return [[round(float(times[g[0]]),5),round(float(times[g[-1]]),5)] for g in groups]

def measure(a,poses,times=None,detail=None):
    if detail is not None and (times is None or len(times)!=len(poses)):
        raise ValueError('Her pozun karşılık gelen bir zamanı olmalı')
    parts=[select(a,side) for side in ('L','R')]
    ids=np.concatenate([p[0] for p in parts])
    records=[[],[]]
    peak=[None,None]
    matrices=a.d.matrices(poses)
    for m in matrices:
        probes=a.depth(m,ids)
        for i,p in enumerate(np.split(probes,[len(parts[0][0])])):
            indices,finger=parts[i]
            area=quantify(a,indices,p)
            if area['alanYuzde']>0 and (peak[i] is None or area['alanYuzde']>peak[i]['alanYuzde']):
                peak[i]=area
            records[i].append([area['alanYuzde'],area['p95Mm'],p[:,0].min()*1000,p[finger,0].min()*1000])
    result={}
    for i,side in enumerate(('L','R')):
        samples=np.asarray(records[i])
        bounds=np.round(np.percentile(samples,[0,50,100],axis=0).T,3).tolist()
        result[side]=dict(icAlanYuzde=bounds[0],icP95Mm=bounds[1],enYakinMm=bounds[2],parmakMm=bounds[3])
        if detail is not None:
            def at(ix):return round(float(times[ix]),5)
            area,depth,near,fingers=samples.T
            d=dict(icAnahtar=int((area>0).sum()),icAralikSn=ranges(times,area),
                   alanZirveSn=at(area.argmax()) if peak[i] else None,
                   derinlikZirveSn=at(depth.argmax()) if peak[i] else None,
                   enYakinSn=at(near.argmin()),parmakEnUzakSn=at(fingers.argmax()))
            if peak[i]:d['alanZirve']=peak[i]
            detail[side]=d
    return result

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('kod',choices=CODES)
    p.add_argument('--repo',type=Path)
    p.add_argument('--dosya',type=Path)
    p.add_argument('--dene',action='store_true',help='Omuz ve bilek açıları ara')
    p.add_argument('--acilar',type=float,nargs=4,help='Sol omuz ve bilek, sağ omuz ve bilek')
    p.add_argument('--adim',type=int,default=1)
    p.add_argument('--klip',default='wait',help='Hareketin GLB dosyasındaki adı')
    p.add_argument('--zaman',action='store_true',help='El ve kuşak temasları için zaman aralıklarını ve tepe anlarını ekle')
    opt=p.parse_args()
    if opt.adim<1:p.error('Adım pozitif olmalı')
    v=find_repo(opt.repo)
    from veri import Data
    raw=(opt.dosya or model_path(v,opt.kod)).read_bytes()
    with Detector(Data(raw)) as a:
        if opt.klip not in {c['name'] for c in a.d.doc['animations']}:p.error('Hareket bulunamadı')
        times,poses=timeline(a.d,opt.klip)
        config={}
        if opt.dene:
            pairs={side:fit(a,poses,side) for side in ('L','R')}
            for s,pair in pairs.items():
                config[s]=pair['omuz'];config[s+'_wrist']=pair['bilek']
        elif opt.acilar:
            config=dict(zip(('L','L_wrist','R','R_wrist'),opt.acilar))
        ix=np.unique(np.r_[np.arange(len(times),step=opt.adim),len(times)-1])
        poses=poses[ix]
        if config:
            for s in ('L','R'):
                poses=np.asarray([posture(a.d,x,s,config[s],config[s+'_wrist']) for x in poses])
        detail={} if opt.zaman else None
        report=dict(kod=opt.kod,sha256=hashlib.sha256(raw).hexdigest(),anahtar=len(ix),
                    ekDerece=config,taraf=measure(a,poses,times[ix],detail))
        if opt.zaman:
            report.update(klip=opt.klip,sureSn=round(float(times[-1]),5),adim=opt.adim,saniye=detail)
        print(json.dumps(report,ensure_ascii=False,allow_nan=False))
if __name__=='__main__':main()
