"""Bağ, gövde eğimi ve tüm hareket anahtarlarında iki ayrı yüzeyi tara."""
import sys
from temel import V,KEMIK,birlestir,kontrol,dizi,np,norm
from yakinlik import check_pair
from veri import Rotation,skin

T=V/'Kadro-HD/Uretim/Temas'
sys.path.insert(0,str(T))
import temas
kontrol(temas.Path(temas.__file__).resolve().parent==T.resolve(),'Kadro-HD Temas klasörü gerekli.')
from kusak import measure,ranges

BOLGE={0:'bas',1:'govde',2:'kol',3:'el'}
KISIM={4:'kufe',5:'destek',6:'solAski',8:'sagAski',9:'solToka',10:'sagToka'}

def etiket(ag):
    isim=ag.isim
    if isim in ('govde','kapak'):return 4
    if isim.startswith('L_'):return 9 if 'toka' in isim else 6
    if isim.startswith('R_'):return 10 if 'toka' in isim else 8
    return 5

def baglar(ags,ayar):
    report={}
    for taraf in ('L','R'):
        aski=birlestir([a for a in ags if a.isim.startswith(taraf+'_') and 'toka' not in a.isim])
        # İki uç sırt plakasına girmeli. Askı ve küfeye ait bu bağlantı
        # bölgeleri, giysiyle oluşabilecek istenmeyen kesişimlerden ayrıdır.
        cap=next(a for a in ags if a.isim=='kapak')
        for ust,h in ((True,1.448),(False,1.157)):
            chosen=birlestir([a for a in ags if a.isim=='baglanti'
                    and (a.p[:,0].mean()>0)==(taraf=='L') and (a.p[:,1].mean()>1.3)==ust])
            tag=taraf+('_ust' if ust else '_alt')
            local=aski.f[(np.abs(aski.p[aski.f,1]-h).min(1)<.044)&(aski.p[aski.f,2].min(1)<-.15)]
            rows=[check_pair((m.p,m.f),(aski.p,local),.0001) for m in [chosen,cap]]
            uc=next(a for a in ags if a.isim==taraf+'_uc' and (a.p[:,1].mean()>1.3)==ust)
            yerel=(uc.p-ayar.eksen())@ayar.don()+ayar.eksen()
            derinlik=(ayar.z-yerel[:,2])*1000
            kontrol(derinlik.min()>0,tag+' uç kenarı dışarıda.')
            report[tag]=dict(plakaCifti=rows[0]['pairs'],kapakCifti=rows[1]['pairs'],
                             gomuluMm=np.round([derinlik.min(),derinlik.max()],3).tolist())
            kontrol(all(q['pairs']>0 for q in rows),tag+' bağlantısı ayrılmış.')
    return report

def bind(body,ags):
    p,f=dizi(body)
    sl=f[(p[f,1].max(1)>1.04)&(p[f,1].min(1)<1.565)]
    info={}
    for side in ('L','R','destek'):
        parts=[a for a in ags if (etiket(a)==5 if side=='destek' else a.isim.startswith(side+'_'))]
        m=birlestir(parts)
        r=check_pair((p,sl),(m.p,m.f),.004,True)
        info[side]=r
    return info

def one_way(d,p,key,degrees):
    # Yalnız teşhis pozu. Asıl klibe ve dosyaya tek kanal eklenmez.
    branch=[d.keys[key]]
    pt=p[branch[0],:3,3]
    rot=Rotation.from_euler('x',degrees,degrees=True).as_matrix()
    out=p.copy()
    for n in branch:
        out[n,:3,:3]=rot@p[n,:3,:3]
        out[n,:3,3]=pt+rot@(p[n,:3,3]-pt)
        branch.extend(d.nodes[n].get('children',[]))
    return out

def egil(d,base,theta):
    pose=one_way(d,base,'Waist',theta*.60)
    pose=one_way(d,pose,'Spine01',theta*.25)
    return one_way(d,pose,'Spine02',theta*.15)

def hatlar(ags):
    # Verilen köşe numaraları doğrudan GLB erişimcisinden okunur. Her askının
    # dış ve iç deri yüzleri arasında ortalanan 118 enkesit kullanılır.
    pieces={}
    start=0
    for ag in ags:
        if ag.isim.endswith(('_dis','_ic')):
            cols=13 if ag.isim.endswith('_dis') else 15
            pieces[ag.isim]=start+np.arange(cols//2,len(ag.p),cols)
        start+=len(ag.p)
    return {side:np.stack([pieces[side+'_dis'],pieces[side+'_ic']],axis=1)
            for side in ('R','L')}

def esneme(hat,p,j,w,mat,t,k):
    # Önce yay uzunluğunu ölç. Tek kesitteki en büyük yerel uzama veya
    # büzülme, tüm askıdaki değişimin ortalamada kaybolmasını önler.
    rapor={}
    for side,idx in hat.items():
        v=idx.ravel()
        q=p[idx].mean(axis=1)
        bind=norm(np.diff(q,axis=0))
        move=skin(p[v],j[v],w[v],mat).reshape(len(t),len(q),2,3).mean(2)
        length=norm(np.diff(move,axis=1))
        rel=(length.sum(1)/bind.sum()-1)*100
        ratio=(length/bind[None,:]-1)*100
        f,i=np.unravel_index(abs(ratio).argmax(),ratio.shape)
        anchor=q[[0,-1]]
        rigid=anchor@mat[:,k,:,:3].transpose(0,2,1)+mat[:,k,None,:,3]
        diff=float(norm(move[:,[0,-1]]-rigid).max())*1000
        kontrol(diff<.001,side+' askısı omurgadan ayrıldı.')
        rapor[side]=dict(boyMm=round(float(bind.sum()*1000),2),
                         degisimYuzde=np.round([rel.min(),rel.max()],4).tolist(),
                         kesitYuzde=np.round([ratio.min(),ratio.max()],4).tolist(),
                         kesitZirve=int(i),kesitZirveSn=round(float(t[f]),5),
                         ucKaymaMm=round(diff,5))
    return rapor

def tara(d,ags,ayar,kaynak,kusak=False,gorus=False):
    kontrol(len(temas.ROLES)==12,'Kesişim motoru farklı bir sürüm.')
    rapor={'baglanti':baglar(ags,ayar),'bagAciklik':bind(kaynak,ags),'klipler':{}}
    if gorus:
        from gorus import motor,izle,rapor as gorus_raporu,ACILAR
        lib=motor()
        rapor['kameralar']=ACILAR
        tek=not any(m.get('doubleSided',False) for m in d.doc['materials'])
        rapor['tekTarafli']=tek
    else:lib=temas.engine()
    p,f=dizi(d)
    pp,ff=dizi(d,1)
    count=max(len(d.joints),1)
    if d.joints:
        def attr(i,k):
            q,=d.doc['meshes'][i]['primitives']
            return d.acc(q['attributes'][k])
        j=attr(0,'JOINTS_0').astype(np.int32)
        w=attr(0,'WEIGHTS_0').astype(float)
        jj=attr(1,'JOINTS_0').astype(np.int32)
        ww=attr(1,'WEIGHTS_0').astype(float)
        _,tag=temas.roles(d,p,f,j,w)
        target=np.where(tag==0,0,np.where(tag<4,1,np.where((tag==4)|(tag==8),3,2)))
    else:
        target=np.ones(len(f),np.int32)
        j=np.zeros((len(p),4),np.int32);w=np.tile([1.,0.,0.,0.],(len(p),1))
        jj=np.zeros((len(pp),4),np.int32);ww=np.tile([1.,0.,0.,0.],(len(pp),1))
    # İki ayrı örgü arasında ortak dikiş yok. Kesişim motorunun yerel
    # kıvrım elemesini, dünya konumu değişmeden yalnız bu ölçümde kaldır.
    off=np.array([0.,-2.,0.])
    pts=np.ascontiguousarray(np.vstack([p,pp+off]),np.float64)
    faces=np.ascontiguousarray(np.vstack([f,ff+len(p)]),np.int32)
    ids=np.ascontiguousarray(np.vstack([j,jj+count]),np.int32)
    weights=np.ascontiguousarray(np.vstack([w,ww]),np.float64)
    role=np.ascontiguousarray(np.r_[target,np.repeat([etiket(m) for m in ags],[len(m.f) for m in ags])],np.int32)
    kontrol(pts.shape==(len(ids),3) and weights.shape==ids.shape==(len(pts),4)
            and len(role)==len(faces) and len(ff)==sum(len(m.f) for m in ags)
            and np.isfinite(pts).all() and np.isfinite(weights).all()
            and np.min(weights)>=0 and np.max(abs(weights.sum(1)-1))<1.e-5
            and ids.min()>=0 and ids.max()<2*count and faces.min()>=0
            and faces.max()<len(pts),'Geçersiz gövde veya ek parça dizisi.')
    hat=hatlar(ags)
    k=d.joints.index(d.keys[KEMIK]) if d.joints else 0
    handle=lib.start(len(pts),len(faces),pts.ctypes.data,faces.ctypes.data,role.ctypes.data)
    def olc(poses,time):
        m=d.matrices(poses) if d.joints else np.eye(4)[None,:3,:]
        if not d.joints:m=m[:,None]
        copy=m.copy();copy[:,:,:,3]-=copy[:,:,:,:3]@off
        mat=np.ascontiguousarray(np.concatenate([m,copy],axis=1),np.float64)
        kontrol(mat.shape==(len(time),count*2,3,4) and np.isfinite(mat).all(),'Geçersiz anahtar dizisi.')
        b=np.zeros((len(time),12,12,11),np.float64)
        if gorus:
            visible=izle(lib,handle,count,ids,weights,mat,b,tek)
        else:
            lib.scan(handle,len(time),2*count,ids.ctypes.data,weights.ctypes.data,
                     mat.ctypes.data,b.ctypes.data)
        # Motor ayrıca baş ve bedenin kendi aralarındaki kıvrımları hesaplar.
        # Sadece ilave ağ (satır 4 ve üstü) ile beden arasındaki çiftleri al.
        sec=b[:,4:,:4]
        kontrol(not np.any(sec[:,:,:,2]),'Kesişimler dikiş olarak yorumlandı.')
        item=dict(anahtar=len(time),kesitliAnahtar=int((sec[:,:,:,1].sum((1,2))>0).sum()),
                  eldeKesit=int((sec[:,:,3,1].sum(1)>0).sum()) if d.joints else None,
                  aski=esneme(hat,pp,jj,ww,m,time,k),parcalar={})
        if d.joints:
            item['yukBoslukAltSinirMm']=yuk_payi(hat,pp,jj,ww,m,k,ags,ayar)
        if gorus:
            item['gorus']=gorus_raporu(time,visible.sum((1,2)),sec[:,:,:,0].sum((1,2)))
        for x,name in KISIM.items():
            for y,target in BOLGE.items():
                v=b[:,x,y]
                if not np.any(v[:,1]):continue
                peak=int(np.argmax(v[:,0]));row=v[peak]
                r=dict(anahtar=int((v[:,1]>0).sum()),zirveSn=round(float(time[peak]),5),
                       aralikSn=ranges(time,v[:,1]),
                       kesitMm=round(float(row[0])*1000,3),cift=int(row[1]),
                       merkezMm=(row[4:7]*1000).round(1).tolist())
                if gorus:r['gorus']=gorus_raporu(time,visible[:,x,y],v[:,0])
                item['parcalar'][name+'_'+target]=r
        return item

    try:
        rapor['bag']=olc(d.pose(),np.zeros(1))
        if d.joints:
            base=d.pose()[0]
            for name,theta in [('one',18),('geriye',-12)]:
                pose=egil(d,base,theta)
                rapor[name]=dict(derece=theta,**olc(pose[None],np.zeros(1)))
            for c in d.doc['animations']:
                t,ch=d.readclip(c)
                allt=np.unique(np.concatenate([d.acc(s['input'])[:,0] for s in c['samplers']]))
                kontrol(np.array_equal(t,allt),'Farklı zamanlı kanallar var.')
                poses=d.pose(ch)
                item=olc(poses,t)
                if c['name']=='wait' and kusak:
                    with temas.Detector(kaynak) as hands:
                        detail={}
                        item['eldeBel']=measure(hands,poses[:,:len(kaynak.nodes)],t,detail)
                        item['eldeBelZaman']=detail
                rapor['klipler'][c['name']]=item
    finally:lib.finish(handle)
    return rapor



def yuk_payi(hat,p,j,w,mat,k,ags,ayar):
    """Kayışların bağlantılar arasındaki serbest kısmı ile yükün en az açıklığı.

    Her iki komşu kesitteki tüm köşeleri kapsayan kutu, aradaki tüm yüzleri
    de içerir. Sabit yük parçalarının kutularıyla ayrıklığı yük eksenlerinde
    sınanır. Ölçü, gerçek en kısa mesafenin güvenli bir alt sınırıdır.
    """
    boxes={'orgu':[],'ped':[],'metal':[]}
    start=0
    for obj in ags:
        vertices=p[start:start+len(obj.p)]
        start+=len(obj.p)
        if obj.isim.startswith(('L_','R_')):continue
        name='orgu' if obj.isim in ('govde','kapak') else 'ped' if obj.isim=='ped' else 'metal'
        q=(vertices-ayar.eksen())@ayar.don()
        boxes[name].append((q.min(0),q.max(0)))
    kontrol(all(boxes.values()),'Yük parçalarından biri bulunamadı.')
    rows=np.arange(2,116)
    result={}
    for side,ids in hat.items():
        # 0–1 ile 116–117 numaralı uçlar plakalara ve kapağa oturur.
        indices=np.column_stack([ids[rows,0,None]+np.arange(-6,7),
                                 ids[rows,1,None]+np.arange(-7,8)]).ravel()
        minimum={key:np.inf for key in boxes}
        for start in range(0,len(mat),32):
            m=mat[start:start+32]
            q=skin(p[indices],j[indices],w[indices],m)
            q=(q-m[:,k,None,:,3])@np.linalg.inv(m[:,k,:,:3].transpose(0,2,1))
            q=(q-ayar.eksen())@ayar.don()
            q=q.reshape(len(m),len(rows),28,3)
            lo,hi=q.min(2),q.max(2)
            lo=np.minimum(lo[:,1:],lo[:,:-1])
            hi=np.maximum(hi[:,1:],hi[:,:-1])
            for key,parts in boxes.items():
                for low,high in parts:
                    minimum[key]=min(minimum[key],np.maximum(lo-high,low-hi).max(2).min())
        result[side]={key:round(float(v)*1000.,4) for key,v in minimum.items()}
    return result
