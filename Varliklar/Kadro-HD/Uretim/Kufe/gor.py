"""İki düğümü K31 çoklu ağ rasterleştiricisiyle tek derinlik tamponunda göster."""
from io import BytesIO
from temel import Image,kontrol,np
from cizim import Stage,view,Camera

def jpg(pic):
    data=BytesIO()
    pic.save(data,'JPEG',quality=93,subsampling=0)
    return data.getvalue()

def hareketler(s,rapor):
    from olc import egil
    d=s.data
    kontrol(bool(d.joints),'Hareket provası için iskeletli K02 gerekli.')
    w,h=570,630
    out=Image.new('RGB',(3*w,2*h))
    def goster(index,pose,angle,pitch,span,center):
        pic=view(s,[(angle,pitch)],w,h,center,span,pose,aa=2,dist=4)
        out.paste(pic,((index%3)*w,(index//3)*h))
    sec=rapor.get('temas',{}).get('klipler',{}).get('wait',{})
    data=sec.get('eldeBelZaman',{})
    c=next(c for c in d.doc['animations'] if c['name']=='wait')
    t,ch=d.readclip(c)
    poses=d.pose(ch)
    secilen={}
    for i,(side,yaw) in enumerate([('R',-39),('L',39)]):
        durum=data.get(side,{})
        saniye=durum.get('alanZirveSn')
        if saniye is None:saniye=durum.get('enYakinSn',t[round((len(t)-1)*(.25+.5*i))])
        ix=int(np.argmin(abs(t-saniye)))
        pose=poses[ix]
        secilen[side]=round(float(t[ix]),5)
        center=pose[d.keys[side+'_Hand'],:3,3]*.62+pose[d.keys['Spine01'],:3,3]*.38
        goster(i,pose,yaw,10,.65,center)
    goster(2,poses[len(t)//2],-7,5,1.34,(0,1.227,0))
    for i,theta in enumerate((18,0,-12)):
        goster(i+3,egil(d,s.bind,theta),-85,6,1.16,(0,1.296,-.066))
    rapor['elGorselSn']=secilen
    return out

def acilar(s,rapor):
    d=s.data
    kontrol(bool(d.joints),'Açı provası için iskeletli K02 gerekli.')
    clips=rapor['temas']['klipler']
    w,h=478,584
    out=Image.new('RGB',(4*w,2*h))
    snapshots={}
    for index,clip in enumerate(d.doc['animations']):
        name=clip['name']
        t,ch=d.readclip(clip)
        poses=d.pose(ch)
        g=clips[name]['gorus']
        alternate=(26,-24,33,-27)[index]
        first=(g['zirveSn'],g['yonDerece']) if g['zirveSn'] is not None else (g['kesitZirveSn'],(alternate,9))
        second=(g['kesitZirveSn'],((103,-104,115,-107)[index],8))
        if not clips[name]['kesitliAnahtar']:
            # Kesişim olmadığında en çok esneyen aralığı iki açıdan göster.
            peak=max(clips[name]['aski'].values(),key=lambda item:max(map(abs,item['kesitYuzde'])))
            first=(peak['kesitZirveSn'],first[1])
            second=(peak['kesitZirveSn'],second[1])
        snapshots[name]=[]
        for row,(time,(yaw,pitch)) in enumerate([first,second]):
            ix=int(np.argmin(abs(t-time)))
            pose=poses[ix]
            center=pose[d.keys['Spine01'],:3,3]+np.array([0.,.125,-.018])
            cam=Camera(w,h,center,1.13,yaw,pitch,180.,False)
            out.paste(s.show(cam,pose,2),(w*index,h*row))
            snapshots[name].append(dict(sn=round(float(t[ix]),5),yatay=yaw,dusey=pitch))
    rapor['aciGorseli']=snapshots
    return out

def prova(d,genel=None,detay=None,baglanti=None,hareket=None,aci=None,rapor=None):
    s=Stage(d)
    output={}
    if genel:
        out=view(s,[(-19,3),(-82,4),(147,6)],548,886,(0.,.88,-.052),1.945,aa=2,dist=6)
        output[genel]=jpg(out)
    if detay:
        out=view(s,[(20,7),(94,16),(-162,13)],600,697,(0.,1.34,-.092),.852,aa=2,dist=3.8)
        output[detay]=jpg(out)
    if baglanti:
        pack=Stage(d,parts=s.parts[1:])
        w,h=580,658
        out=Image.new('RGB',(3*w,h))
        for index,(a,b) in enumerate([(14,12),(-52,28),(157,7)]):
            cam=Camera(w,h,(0.,1.34,-.151),.75,a,b,2.55,False)
            out.paste(pack.show(cam,aa=2),(w*index,0))
        output[baglanti]=jpg(out)
    if hareket:
        output[hareket]=jpg(hareketler(s,rapor))
    if aci:
        output[aci]=jpg(acilar(s,rapor))
    return output
