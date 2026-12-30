#!/usr/bin/env python3
"""Ayşe Hatun. İki yerinde hareket eden GLB'nin model ve klip ölçüleri.

python3 -B olc.py --yeni yeni.glb --cikti olcum.json
Yukarı +Y, ileri +Z. Ölçek metre. Yalnızca dosya okur ve istenirse tek JSON yazar.
"""
import argparse, io, sys, json, hashlib, math, os
from pathlib import Path
sys.dont_write_bytecode = True
os.environ["OPENBLAS_NUM_THREADS"] = "1"
HERE = Path(__file__).resolve().parent
def motionpath():
    candidates = [Path(os.environ.get("HAREKET", "Varliklar/Hareket")), HERE/"Hareket",
                  HERE.parent/"Hareket", HERE.parents[1]/"Hareket"]
    return next(p for p in candidates if (p/"veri.py").exists())
V = motionpath().resolve()
sys.path.insert(0,str(V))
from veri import Data, np, Rotation, Slerp
from scipy.sparse import csr_matrix
from PIL import Image
SIDES = ("R","L")
TAGS = {"R":"sag", "L":"sol"}
NORM = lambda x: np.sqrt(np.einsum("...j,...j->...",x,x))
UNIT = lambda x: x / np.maximum(NORM(x)[...,None],1e-12)
def sha(data): return hashlib.sha256(data).hexdigest()

def rounded(x):
    if isinstance(x,dict): return {k:rounded(v) for k,v in x.items()}
    if isinstance(x,(tuple,list,np.ndarray)): return [rounded(v) for v in x]
    if isinstance(x,(np.floating,float)): return round(float(x),6)
    return x.item() if isinstance(x,np.generic) else x

def pbr(model):
    out=[]
    for m in model.doc.get("materials",[]):
        maps={}
        p=m.get("pbrMetallicRoughness",{})
        for name,spec in (("renk",p.get("baseColorTexture")),("pürüz_metal",p.get("metallicRoughnessTexture")),
                          ("normal",m.get("normalTexture"))):
            if spec is None:continue
            tex=model.doc["textures"][spec["index"]]
            src=tex.get("source",tex.get("extensions",{}).get("EXT_texture_webp",{}).get("source"))
            if src is None: continue
            img=model.doc["images"][src]
            if "bufferView" not in img: continue
            b=model.block(img["bufferView"])
            with Image.open(io.BytesIO(b)) as im:
                maps[name]=dict(px=im.size,tip=img["mimeType"],sha256=sha(b))
            if name=="renk" and (spec.get("texCoord",0)!=0 or "KHR_texture_transform" in spec.get("extensions",{})):
                raise ValueError("Ölçüm için renk haritasını TEXCOORD_0 ile çıkarın.")
        out.append(maps)
    return out

def keyposes(model,clip):
    # Bütün kanallardaki zamanların birleşimine tam LINEAR/STEP değerlendirmesi.
    x=[model.acc(s["input"])[:,0].astype(float) for s in clip["samplers"]]
    t=np.unique(np.concatenate(x))
    if not np.isfinite(t).all() or len(t)<2: raise ValueError("Zamanlar geçersiz")
    ch={}
    for channel in clip["channels"]:
        k=channel["sampler"];s=clip["samplers"][k];u=x[k]
        i=channel["target"]["node"];kind=channel["target"]["path"]
        a=model.acc(s["output"]).astype(float)
        if kind not in ("translation","rotation","scale") or len(a)!=len(u) or np.any(np.diff(u)<=0):
            raise ValueError("Klip doğrusal iskelet hareketi gerektirir.")
        if len(u)==1: a=np.repeat(a,len(t),axis=0)
        elif s.get("interpolation")=="STEP": a=a[np.clip(u.searchsorted(t,"right")-1,0,len(u)-1)]
        elif s.get("interpolation","LINEAR")!="LINEAR":raise ValueError("Klip eğrisi desteklenmiyor")
        elif not np.array_equal(u,t):
            a=(Slerp(u,Rotation.from_quat(a))(np.clip(t,u[0],u[-1])).as_quat() if kind=="rotation" else
               np.array([np.interp(t,u,y) for y in a.T]).T)
        ch[i,kind]=a
    pose=model.pose(ch)
    if not np.isfinite(pose).all():raise ValueError("Geçersiz dönüşüm")
    return t-t[0],pose

def extract(m,meta):
    skin=int(meta.get("skin",0))
    sk=m.doc["skins"][skin];joints=np.array(sk["joints"])
    inv=m.acc(sk["inverseBindMatrices"]).reshape(-1,4,4).transpose(0,2,1)
    parts=[]
    count=0
    for n in m.order:
        node=m.nodes[n]
        if node.get("skin")!=skin: continue
        for p in m.doc["meshes"][node["mesh"]]["primitives"]:
            if p.get("mode",4)!=4 or "targets" in p:raise ValueError("Üçgenli, morph içermeyen GLB gereklidir.")
            attr=p["attributes"];get=lambda k:m.acc(attr[k])
            x=get("POSITION").astype(float)
            j=np.hstack([get(k) for k in sorted(attr) if k.startswith("JOINTS_")]).astype(np.int32)
            w=np.hstack([get(k) for k in sorted(attr) if k.startswith("WEIGHTS_")]).astype(float)
            if not (x.shape[1]==3 and j.shape==w.shape and j.min()>=0 and j.max()<len(joints) and
                    np.isfinite(x).all() and np.isfinite(w).all() and w.min()>=0 and abs(w.sum(1)-1).max()<.001):
                raise ValueError("Konum, eklem veya ağırlık hatası")
            uv=get("TEXCOORD_0") if "TEXCOORD_0" in attr else np.zeros((len(x),2))
            idx=(m.acc(p["indices"]).ravel() if "indices" in p else np.arange(len(x))).astype(np.int32)
            if idx.min()<0 or idx.max()>=len(x):raise ValueError("Ağ sınırını aşan indeks")
            f=idx.reshape(-1,3)+count
            parts.append((x,j,w,uv,f,np.full(len(f),p.get("material",-1))))
            count+=len(x)
    if not parts:raise ValueError("İskelete bağlı yüzey yok")
    if len({part[1].shape[1] for part in parts})!=1:raise ValueError("Düzensiz eklem sayısı")
    x,j,w,uv,f,material=[np.concatenate(v) for v in zip(*parts)]
    # Seyrek ağırlık matrisi. Bellek tüm zamanlar × tüm köşeler olarak büyümez.
    a,b=np.nonzero(w>0)
    rows=4*j[a,b,None]+np.arange(4)
    coef=np.c_[x,np.ones(len(x))][a]*w[a,b,None]
    mat=csr_matrix((coef.ravel(),(a.repeat(4),rows.ravel())),shape=(len(x),4*len(joints)))
    return joints,inv,j,w,uv.astype(float),f,material,mat

def xyz(mat,mats):
    q=np.ascontiguousarray(mats.transpose(1,3,0,2)).reshape(mat.shape[1],-1)
    return (mat@q).reshape(mat.shape[0],len(mats),3).transpose(1,0,2)

def bones(m,joints,meta):
    lookup=meta.get("bones",{})
    keys=dict(m.keys)
    for k,v in lookup.items():keys[k]=m.keys[v] if isinstance(v,str) else int(v)
    joint_names={v:k for k,v in keys.items()}
    names=[joint_names.get(i,"") for i in joints]
    if not all(k in keys for k in ("Head","Hip","Spine02",*(s+"_"+part for s in SIDES for part in
                                    ("Foot","Thigh","Upperarm","Forearm","Hand")))):
        raise ValueError("Kemik adlarını --meta bones ile eşleyin.")
    return keys,names

def face_area(p,rest,keys,meta,uv,faces,material,maps):
    if "pupils" in meta: e=np.asarray(meta["pupils"],float)
    else: e=rest[[keys["R_Eye"],keys["L_Eye"]],:3,3]
    d=NORM(e[1]-e[0]);right=UNIT(e[1]-e[0]);front=UNIT(np.cross(right,[0,1,0]))
    if not .025<d<.13 or front[2]<.65:raise ValueError("Göz konumlarını veya +Z yönünü denetleyin.")
    up=np.cross(front,right)
    centered=(p-e.mean(0))@np.array([right,up,front]).T/d
    x,y,z=centered.T
    mask=(abs(x)<.8)&(y>-.96)&(y<.45)&(z>-.52)&(z<.84)
    if not mask.any():raise ValueError("Yüz örnek alanı boş.")
    # Önden bakışta iki göz merkezini birleştiren çizginin 1000 aralığı.
    # Dikişe denk gelen boş UV aralığını uzunluktan çıkar.
    line=e[1,:2]-e[0,:2]
    a=p[faces,:2];lo=e[:,:2].min(0);hi=e[:,:2].max(0)
    keep=np.flatnonzero(((a.max(1)>=lo)&(a.min(1)<=hi)).all(1))
    v=faces[keep];m=p[v[:,1:],:2]-p[v[:,:1],:2]
    ok=abs(np.linalg.det(m))>1e-12
    keep,v=keep[ok],v[ok]
    out=dict(goz_merkezleri_m=e,goz_araligi_mm=d*1000,merkez_kose=mask.sum(),merkez_tekil_kose=len(np.unique(p[mask].round(6),axis=0)),
             merkez_ucgen=mask[faces].any(1).sum(),goz_hatti_kapsama_yuzde=0)
    if not len(keep):return mask,out
    inv=np.linalg.inv(m[ok])
    ray=e[0,:2]+(np.arange(1000)[:,None]+.5)*line/1000
    bc=np.einsum("tni,tij->tnj",ray[None]-p[v[:,:1],:2],inv)
    hit=(bc>=-1e-7).all(-1)&(bc.sum(-1)<=1.0000001)
    depth=p[v[:,:1],2]+np.einsum("tnj,tj->tn",bc,p[v[:,1:],2]-p[v[:,:1],2])
    chosen=np.where(hit,depth,-np.inf).argmax(0)
    valid=hit.any(0)
    out["goz_hatti_kapsama_yuzde"]=valid.mean()*100
    if valid.mean()<.90:return mask,out
    out["goz_hatti_ucgen"]=np.unique(chosen[valid]).size
    tex=np.array([maps[i].get("renk",{}).get("px",[0,0]) if 0<=i<len(maps) else [0,0] for i in material[keep]])
    if (tex[chosen[valid]]>0).all():
        velocity=np.einsum("i,tij,tjk->tk",line,inv,uv[v[:,1:]]-uv[v[:,:1]])
        out["goz_hatti_doku_pikseli"]=NORM(velocity*tex)[chosen[valid]].sum()/1000
    return mask,out
def influence(names,j,w,test):
    hit=np.asarray([test(s) for s in names])
    return np.sum(hit[j]*w,axis=1)

def strain(p,f,arm,h):
    u,v=p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]
    dot=lambda a,b:np.einsum("ij,ij->i",a,b)
    a,b,c=dot(u,u),dot(u,v),dot(v,v)
    det=a*c-b*b
    keep=det>1e-16
    f=f[keep];a,b,c,det=[t[keep] for t in (a,b,c,det)]
    area=np.sqrt(det)*.5
    d=np.sqrt(np.stack((a,c,np.maximum(a+c-2*b,0)),axis=1))
    y=p[f,1].mean(1)/h
    groups={"tum":np.ones(len(y),bool)}
    groups.update({TAGS[s]+"_kol":arm[s][f].mean(1)>.45 for s in SIDES})
    groups["etek"]=(y>.09)&(y<.55)&~(groups["sag_kol"]|groups["sol_kol"])
    batch=None
    if os.environ.get("KADRO_OLC_HIZLI")=="1" and len(f):
        from gerilme import prepare
        batch=prepare(p,f,(a,b,c,det,d))
    def each(mat,mats,samples,t):
        # Ölçüler olağan dinlenme yüzeyine göre. Temsilci üçgenler değil, tüm ağ seçilen zamanlarda.
        peak=np.ones(len(f));length=np.zeros(len(f));maximum=(-1,0,0)
        floor=math.inf;end=None;gap=0.;top=-math.inf
        for k in range(0,len(samples),6):
            ix=samples[k:k+6]
            pts=xyz(mat,mats[ix])
            floor=min(floor,pts[:,:,1].min());top=max(top,pts[:,:,1].max())
            if k==0:end=pts[0].copy()
            if k+len(ix)==len(samples):gap=NORM(pts[-1]-end).max()
            if batch is not None:
                high,at=batch(pts,peak,length)
                for m,e,r in zip(ix,high,at):
                    if e>maximum[0]:maximum=(e,m,r)
                continue
            for m,r in zip(ix,pts):
                u,v=r[f[:,1]]-r[f[:,0]],r[f[:,2]]-r[f[:,0]]
                A,B,C=dot(u,u),dot(u,v),dot(v,v)
                tr=(A*c-2*b*B+a*C)/det
                dm=(A*C-B*B)/det
                # G0^-1 Gt özdeğerlerinin karekökü, yüzeyin yerel asal uzaması.
                fac=np.sqrt(np.maximum((tr+np.sqrt(np.maximum(tr*tr-4*dm,0)))*.5,0))
                peak=np.maximum(peak,fac)
                ext=(np.sqrt(np.stack((A,C,np.maximum(A+C-2*B,0)),axis=1))-d).max(1)
                length=np.maximum(length,ext)
                i=ext.argmax()
                if ext[i]>maximum[0]:maximum=(ext[i],m,i)
        summary={}
        for k,mask in groups.items():
            if not mask.any():continue
            order=np.argsort(peak[mask]);values=peak[mask][order];z=area[mask][order]
            q=np.cumsum(z)/z.sum()
            pct=(values[np.searchsorted(q,[.95,.99])]-1)*100
            summary[k]=dict(ucgen=mask.sum(),alan_cm2=z.sum()*1e4,gerinim_p95_yuzde=pct[0],gerinim_p99_yuzde=pct[1],
                            yuzde50_ustu_alan_yuzde=100*z[values>1.5].sum()/z.sum(),en_cok_kenar_uzamasi_mm=length[mask].max()*1000)
        _,frame,tri=maximum
        return dict(ag_ornek_sayisi=len(samples),zemin_min_mm=floor*1000,tepe_max_m=top,
                    dongu_kose_farki_mm=gap*1000,tepe_kenar_zamani_sn=t[frame],tepe_kenar_ucgen_koseleri=f[tri],
                    tepe_kenar_ucgen_merkezi_m=p[f[tri]].mean(0),alanlar=summary)
    return each

def step_stats(keys,pose,t,s):
    other="L" if s=="R" else "R"
    v=lambda k:pose[:,keys[k],:3,3]
    feet=v(s+"_Foot")-v(s+"_Thigh")
    opp=v(other+"_Foot")-v(other+"_Thigh")
    q=feet[:,2];r=opp[:,2]
    # Normalize sign crossings with a 2 cm dead zone for the relative gait.
    lead=q-r
    signs=np.sign(lead[np.abs(lead)>.02])
    num=int(np.sum((signs<0)&(np.roll(signs,-1)>0))) if len(signs)>0 else 0
    active=np.ptp(q)>.04 and np.ptp(r)>.04
    chest=pose[:,keys["Spine02"]]
    shoulder,elbow,hand=(v(s+"_"+k) for k in ("Upperarm","Forearm","Hand"))
    local=np.einsum("nij,nj->ni",np.linalg.inv(chest[:,:3,:3]),hand-shoulder)
    rise=hand[:,1]-shoulder[:,1]
    high=int(np.argmax(rise))
    angle=np.degrees(np.arccos(np.clip((UNIT(elbow-shoulder)*UNIT(hand-elbow)).sum(1),-1,1)))
    return dict(ayak_ileri_geri_mm=np.ptp(q)*1000,ayak_dikey_anatomik_mm=np.ptp(feet[:,1])*1000,
                diger_ayakla_korelasyon=np.corrcoef(q,r)[0,1] if active else None,
                one_gecis_sayisi=num if active else 0,
                bilek_omza_gore_xyz_araligi_mm=np.ptp(local,axis=0)*1000,
                bilek_eksi_omuz_dunya_y_mm=[rise.min()*1000,rise.max()*1000],
                bilek_omza_gore_en_yuksek_an_sn=t[high],bilek_dunya_y_mm=[hand[:,1].min()*1000,hand[:,1].max()*1000],
                bilek_omuz_ustunde_sn=np.diff(t)[np.minimum(rise[:-1],rise[1:])>0].sum(),
                dirsek_bukumu_derece=[angle.min(),angle.max()])

def support(e,t,pace):
    dt=np.diff(t);floor=e[:,:,1].min(1)
    # Ayakkabı yuvarlandığında değişen en alt noktanın hareketini karıştırma.
    # Aynı taban köşesi iki komşu anda da en çok 12 mm yükseklikte olsun.
    mid=np.maximum(e[1:,:,1],e[:-1,:,1])
    hit=mid<=.012
    weight=hit*np.exp(-np.maximum(mid,0)/.004)
    valid=hit.any(1)
    stats=dict(taban_ornek_sayisi=e.shape[1],temas_sn=dt[valid].sum(),zemin_araligi_mm=np.array([floor.min(),floor.max()])*1000)
    if not valid.any():return stats,None
    weight/=np.maximum(1e-12,weight.sum(1,keepdims=True))
    delta=np.einsum("vn,vnj->vj",weight,np.diff(e,axis=0))[:,[0,2]]
    sec=dt[valid]
    fitted=-delta[valid,1].sum()/sec.sum()
    adj=delta.copy();adj[:,1]+=pace*dt
    slide=NORM(adj[valid])
    speed=slide/sec
    residual=delta[valid].copy();residual[:,1]+=fitted*sec
    stats.update(temas_araligi=valid.sum(),kayma_ortalama_cm_sn=100*slide.sum()/sec.sum(),
                 kayma_ortanca_cm_sn=100*np.median(speed),kayma_p95_cm_sn=100*np.percentile(speed,95),
                 kayma_ileri_isaretli_cm_sn=100*adj[valid,1].sum()/sec.sum(),
                 tabandan_ileri_hiz_m_sn=fitted,
                 kendi_tabaniyla_kayma_cm_sn=100*NORM(residual).sum()/sec.sum())
    # 4 mm eşikte iki uç da çok alçak olmalı. Geçişleri temastan ayırmak için
    # ortanca hız ve örnek sayısı verilir. İniş ve kalkış sırasında hız değişir.
    close=mid.min(1)<=.004
    if close.any():
        z=weight[close]*(mid[close]<=.004)
        z/=np.maximum(1e-12,z.sum(1,keepdims=True))
        xz=np.einsum("ij,ijc->ic",z,np.diff(e,axis=0)[close])[:,[0,2]]/dt[close,None]
        stats.update(yakin_temas_araligi=close.sum(),yakin_temas_ileri_hiz_ortanca_m_sn=-np.median(xz[:,1]))
        xz[:,1]+=pace
        stats["yakin_temas_kayma_ortanca_cm_sn"]=100*np.median(NORM(xz))
    # Yalnız tamamlanmış basışlar için net kayma, döngü ucundaki parçaları birleştir.
    if valid.all():
        starts=[0]
    else:
        starts=np.flatnonzero(valid&~np.roll(valid,1))
    events=[]
    for i in starts:
        span=(np.arange(len(valid))+i)%len(valid)
        stop=np.flatnonzero(~valid[span]);indices=span[:stop[0] if len(stop) else len(span)]
        if dt[indices].sum()<.08:continue
        events.append(dict(baslangic_sn=t[i],sure_sn=dt[indices].sum(),net_mm=NORM(adj[indices].sum(0))*1000,
                           yol_mm=NORM(adj[indices]).sum()*1000))
    stats["basilar"]=events
    return stats,(sec,delta[valid])

def focused(p,mat,mats,pose,t,eyes,shoe,low,keys,rest,pace):
    # Taban ve yüz bbox'u tüm anahtar zamanlarında, kısa dilimlerle.
    n=len(t)
    errors=np.zeros(n);floor=np.zeros(n)
    pos=np.flatnonzero(eyes|shoe["L"]|shoe["R"]|low)
    smat=mat[pos]
    footwear={s:np.empty((n,shoe[s].sum(),3)) for s in SIDES}
    head=keys["Head"]
    tr=pose[:,head]@np.linalg.inv(rest[head])
    step=max(1,min(24,400000//max(1,len(pos))))
    for k in range(0,n,step):
        sl=slice(k,k+step)
        local=xyz(smat,mats[sl])
        floor[sl]=local[:,low[pos],1].min(1)
        face=local[:,eyes[pos]]
        pred=p[eyes]@tr[sl,:3,:3].transpose(0,2,1)+tr[sl,None,:3,3]
        errors[sl]=NORM(face-pred).max(1)
        for s in SIDES:footwear[s][sl]=local[:,shoe[s][pos]]
    stats=dict(yuz_en_buyuk_sapma_mm=errors.max()*1000,alt_bolge_min_mm=floor.min()*1000,alt_bolge_max_mm=floor.max()*1000)
    values=[]
    ground=[]
    for s in SIDES:
        foot=footwear.pop(s);ground.append(foot[:,:,1].min(1))
        stats[TAGS[s]],pair=support(foot,t,pace)
        stats[TAGS[s]].update(step_stats(keys,pose,t,s))
        if pair:values.append(pair)
    ground=np.min(ground,axis=0)
    stats["ucus_sn"]=np.diff(t)[np.minimum(ground[1:],ground[:-1])>.012].sum()
    stats["taban_zemini_mm"]=[ground.min()*1000,ground.max()*1000]
    if values:
        sec,delta=[np.concatenate(v) for v in zip(*values)]
        best=-delta[:,1].sum()/sec.sum()
        def speed(v):
            e=delta.copy();e[:,1]+=v*sec
            return 100*NORM(e).sum()/sec.sum()
        uv=delta/sec[:,None]
        stats.update(kayma_ortalama_cm_sn=speed(pace),tabandan_hiz_m_sn=best,taban_hizinda_kayma_cm_sn=speed(best),
                     tabandan_hiz_ortanca_m_sn=-np.median(uv[:,1]),kayma_ortanca_cm_sn=100*np.median(NORM(uv+[0,pace])))
    return stats
def report(path,meta,sample_count):
    raw=path.read_bytes();digest=sha(raw)
    m=Data(raw);del raw
    mats=pbr(m)
    joints,inv,j,w,uv,f,mi,mat=extract(m,meta)
    keys,names=bones(m,joints,meta)
    rest=m.pose()[0]
    bind=(rest[joints]@inv)[None,:,:3,:]
    p=xyz(mat,bind)[0]
    h=np.ptp(p[:,1])
    if not .6<h<2.6:raise ValueError("Ölçeği metreye dönüştürün")
    eyes,face=face_area(p,rest,keys,meta,uv,f,mi,mats)
    low=p[:,1]<p[:,1].min()+.2*h
    arm={};shoe={}
    for s in SIDES:
        arm[s]=influence(names,j,w,lambda n:n.startswith(s+"_") and n[2:].startswith(
            ("Upperarm","Forearm","Hand","Thumb","Index","Mid","Pinky","Ring","Elbow")))
        foot=influence(names,j,w,lambda n:n.startswith(s+"_") and n[2:].startswith(("Foot","Calf","Toe")))
        shoe[s]=(foot>.6)&(p[:,1]<p[:,1].min()+.062*h)
        if not shoe[s].any():raise ValueError("Taban seçilemedi. "+s)
    strain_report=strain(p,f,arm,h)
    result=dict(dosya=path.name,sha256=digest,bayt=path.stat().st_size,boy_m=h,dinlenme_min_mm=1000*p[:,1].min(),
                kose=len(p),ucgen=len(f),eklem=len(joints),iskelet_yuzey_sayisi=len(m.doc.get("skins",[])),
                agirlik_toplam_sapma=abs(w.sum(1)-1).max(),malzemeler=mats,
                yuz=face,klipler={})
    for clip in m.doc["animations"]:
        name=clip["name"];t,pose=keyposes(m,clip)
        if name in result["klipler"]:raise ValueError("Aynı adlı klip")
        matrices=(pose[:,joints]@inv)[:,:,:3,:]
        extras=clip.get("extras",{})
        override=meta.get("pace",{}).get(name)
        pace=float(override if override is not None else extras.get("strideSpeedMps",0))
        item=dict(anahtar_sayisi=len(t),sure_sn=t[-1],uygulanan_ileri_hiz_m_sn=pace,
                  ham_ileri_hiz_m_sn=extras.get("sourceSpeedMps"),
                  hiz_kaynagi="meta" if override is not None else "strideSpeedMps" if "strideSpeedMps" in extras else "yok",
                  yerinde=extras.get("inPlace"))
        hip=keys["Hip"];root=keys.get("BoneRoot",hip)
        for tag,node in (("kok",root),("kalca",hip)):
            a=pose[:,node,:3,3]
            item[tag+"_son_eksi_ilk_mm"]=(a[-1]-a[0])*1000
            item[tag+"_aralik_mm"]=np.ptp(a,axis=0)*1000
        item.update(focused(p,mat,matrices,pose,t,eyes,shoe,low,keys,rest,pace))
        ix=np.arange(len(t)) if sample_count<=0 else np.unique(np.rint(np.linspace(0,len(t)-1,sample_count)).astype(int))
        item["yuzey"]=strain_report(mat,matrices,ix,t)
        result["klipler"][name]=item
        print(path.name,name,len(t),"anahtar",len(ix),"yüzey pozu",file=sys.stderr,flush=True)
    return rounded(result)

def main():
    pa=argparse.ArgumentParser(description=__doc__)
    pa.add_argument("--eski",type=Path,default=V/"GLB/ayse.glb")
    pa.add_argument("--yeni",type=Path)
    pa.add_argument("--meta",type=Path)
    pa.add_argument("--cikti",type=Path)
    pa.add_argument("--ornek",type=int,default=40,help="Gerinim için klip başına en çok kaç zaman, 0 tümü")
    args=pa.parse_args()
    if args.ornek<0 or args.ornek==1:pa.error("0 veya en az 2 örnek")
    if args.cikti and (args.cikti.suffix.lower()!=".json" or args.cikti.resolve()==(args.meta and args.meta.resolve())):
        pa.error("Çıktı için yeni bir JSON yolu belirtin")
    meta=json.loads(args.meta.read_bytes()) if args.meta else {}
    data={"yontem":[
        "Metre, +Y yukarı, +Z ileri. Sol ve sağ karakterin kendi yönleri.",
        "Göz çizgisi için önden bakışta görünen üçgenlerin UV doğrultusunda 1000 örnek. Renk dokusu pikseli keskinlik veya kişiye benzerlik puanı değildir.",
        "Yüz sapması merkez bölgedeki noktaların başla birlikte katı dönüşten farkıdır. Her klibin tüm anahtar zamanlarında ölçülür.",
        "Tabanlar dinlenme boyunun alttaki %6,2 kesiminde ayak, parmak ve baldır ağırlığı %60 üstünde kalan noktalardır.",
        "Kayma, iki komşu zamanda da yerden en çok 12 mm uzaktaki aynı noktaların ortalama yatay hız büyüklüğüdür. Zemine en yakınlar daha yüksek ağırlık alır. Her ayağın temas süresiyle ağırlıklandırılır.",
        "Yakın temasta 4 mm eşik kullanılır. Ortanca hız değeri, kalkış ve inişten ortalamaya göre daha az etkilenir. Örnek azsa dikkatli yorumlanmalıdır.",
        "Uygulanan hız klipteki strideSpeedMps, elle verilmiş hız veya bunlar yoksa sıfırdır. Tabandan tahmin, basan noktaların ortalama ileri hızını sıfırlayan +Z hızıdır. Uçuşta iki ayak da yüksektedir.",
        "Basılar, en az 80 ms süren temaslar. Döngü ucunda devam eden basış birleşir. Net ve birikimli yatay kayma milimetre cinsindendir.",
        "Öne geçiş, ayakların kendi uyluğuna göre ileri konum farkının -2 cm altından +2 cm üstüne çıkmasıdır. Bilek hareketinin XYZ aralığı göğüs kemiğinin yerel koordinatlarındadır. Dikey fark için aynı anda bilek ve omuz kemiklerinin dünyadaki Y değerleri kullanılır.",
        "Gerinim her üçgenin örnek zamanlardaki en büyük asal uzamasıdır. P95 ve p99 dinlenme alanıyla ağırlıklıdır. %50 üstü alan, boyu 1,5 katına çıkan üçgenlerin bölgesel alan yüzdesidir.",
        "Kol bölgesi en az %45 kol ve el ağırlığına göre tahmin edilir. Etek boyun %9 ile %55 arasındaki kollar dışındaki bölgedir, aksesuarlar veya bacakları da içerebilir. Ölçüm tüm pozlar için çakışmasızlık garantisi değildir."
    ]}
    for tag,path in (("eski",args.eski),("yeni",args.yeni)):
        if path:data[tag]=report(path,meta.get(tag,{}),args.ornek)
    output=json.dumps(data,ensure_ascii=False,allow_nan=False,indent=2)+"\n"
    if args.cikti:args.cikti.write_text(output,encoding="utf-8")
    else:sys.stdout.write(output)
if __name__=="__main__":main()
