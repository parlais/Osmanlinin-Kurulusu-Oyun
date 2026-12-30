"""Küfeye ait özgün 2K UV parçalarını ve askıların deri malzemesini sakla."""
from io import BytesIO
from PIL import ImageDraw
from scipy.ndimage import distance_transform_edt, gaussian_filter, maximum_filter
from temel import ATLAS, Image, kontrol, np, sha256
from kes import KAPAK

KAYIS=(48,890,115,1638)
ASTAR=(172,890,239,1638)
TOKA=(292,920,403,1024)
PED=(298,1100,426,1590)
KOPRU=(297,1650,478,1692)

def tarama(a):
    img=Image.new('L',(ATLAS,ATLAS))
    draw=ImageDraw.Draw(img)
    for tri in (a.u[a.f]*ATLAS-.5):
        draw.polygon([tuple(s) for s in tri],fill=255)
    # Bir pikselin iki komşusu ve UV adasının karşı sınırı örneklemeye girebilir.
    # Kullanılmayan texelleri at, özgün UV koordinatlarını hiç taşımadan koru.
    return maximum_filter(np.asarray(img),size=5,mode='wrap')!=0

def kesit(im,doku):
    with Image.open(BytesIO(im.block(doku['bufferView']))) as pic:
        kontrol(pic.size==(ATLAS,ATLAS),'Kaynak atlas boyutu değişmiş.')
        return np.array(pic.convert('RGB'))

def rgb(v):
    return np.clip(np.rint(v),0,255).astype(np.uint8)

def kullan(img,alan,a,b,pay):
    x,y,s,t=alan
    px,py=pay,pay
    y1,x1=y-py,x-px
    h,w=b.shape[:2]
    kontrol(not np.any(a[y1:y1+h,x1:x1+w]),'Eski ve yeni UV adaları çakıştı.')
    img[y1:y1+h,x1:x1+w]=b

def deri(bolge,renk,isim,rand,pay=12):
    # Renkli deride ince çatlak ve kenar dikişi. Eski küfenin rengini değiştirme.
    x,y,w,h=bolge
    w,h=w-x,h-y
    yy,xx=np.mgrid[-pay:h+pay,-pay:w+pay]+.5
    def kum():
        return rand.normal(size=xx.shape)
    def doku(a):
        t=gaussian_filter(kum(),a)
        return t/max(.001,t.std())
    noise=kum()
    g=doku((1.3,.75));cloud=doku((17,8))
    grain=.075*noise+.12*g+.085*doku((.55,.47))
    shade=4*noise+3*g+4.8*cloud
    rough=176+10*g+7*noise
    metal=np.zeros_like(g)
    base=np.array(renk,dtype=float)
    color=base+shade[:,:,None]
    if isim=='toka':
        grain*=.45
        rough=110+12*g+16*cloud
        metal[:]=216
        color+=np.clip(cloud[:,:,None],-2,1)*10
    elif isim in ('kayis','kopru','ped'):
        rel=xx if isim!='kopru' else yy
        full=w if isim!='kopru' else h
        end=yy if isim!='kopru' else xx
        off=np.minimum(rel,full-rel)
        seam=np.exp(-((off-7.5)/1.7)**2)
        slot=np.minimum(abs(off-4.),abs(off-11.))
        slit=np.exp(-(slot/.82)**2)
        lip=np.exp(-((off-2.)/1.6)**2)
        thread=np.minimum(1.,np.maximum(0.,(np.cos(end*2*np.pi/11)-.02)*3+.8))*seam
        grain=grain-.24*slit-.22*seam+.44*thread+.21*lip
        color+=(-28*slit+19*lip-16*seam)[:,:,None]+np.array([74,76,56])*thread[:,:,None]
    else:
        # Koyu astarın üzerinde hafif, enine lifler.
        wave=np.sin(yy*1.7+doku(6)*.6)
        color+=2.3*wave[:,:,None]
        grain+=.048*wave
    gy,gx=np.gradient(grain)
    n=np.stack([-gx,-gy,np.ones_like(gx)],axis=2)
    n/=np.linalg.norm(n,axis=-1)[:,:,None]
    return [rgb(np.stack([np.full_like(metal,245),rough,metal],axis=2)),rgb(color),rgb((1+n)*127.5)]

def atlas(d,a):
    from orgu import oruntu
    kapak=oruntu(a)
    mask=tarama(a)
    kontrollu=mask.sum()
    # Mipmap taşmalarına karşı yalnız adanın kendisinden kenar üret.
    distance,coords=distance_transform_edt(~mask,return_indices=True)
    extend=(distance<=14)&~mask
    ok=extend|mask
    rand=np.random.default_rng(20482)
    pieces=[(KAYIS,(122,72,39),'kayis'),
            (ASTAR,(81,49,27),'astar'),(TOKA,(182,129,66),'toka'),
            (PED,(76,46,28),'ped'),(KOPRU,(101,58,33),'kopru')]
    maps=[deri(*p,rand) for p in pieces]
    blank=[(255,175,0),(117,79,50),(128,128,255)]
    result=[];counts=[]
    for i,label in enumerate(('ORM','Renk','Normal')):
        im=kesit(d,d.doc['images'][d.doc['textures'][i]['source']])
        out=np.empty_like(im);out[:]=blank[i]
        out[mask]=im[mask]
        out[extend]=im[coords[0,extend],coords[1,extend]]
        kullan(out,KAPAK,ok,kapak(im,i),12)
        for (area,_,_),patch in zip(pieces,maps):
            kullan(out,area,ok,patch[i],12)
        buf=BytesIO();Image.fromarray(out).save(buf,format='PNG',compress_level=6)
        raw=buf.getvalue()
        with Image.open(BytesIO(raw)) as png:
            kontrol(np.array_equal(np.asarray(png)[mask],im[mask]),'Özgün pikseller değişmiş.')
        counts.append(dict(harita=label,bayt=len(raw),ornekSHA256=sha256(im[mask].tobytes()).hexdigest()))
        result.append(raw)
    return result,dict(en=ATLAS,boy=ATLAS,korunanPiksel=int(kontrollu),haritalar=counts)

if __name__=='__main__':
    from kes import hazirla
    d,ags,_=hazirla()
    print(atlas(d,ags[0])[1])
