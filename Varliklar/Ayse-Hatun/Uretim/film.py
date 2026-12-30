"""Eski ve yeni GLB'yi aynı klip evresi, ışık ve kamerada karşılaştır."""
from sahne import *
from pafta3b import font,SERIF,BOLD,PLAIN,crest
from yuzey import ROOT
from PIL import ImageDraw,ImageFilter
import multiprocessing as mp, time,os
from scipy.ndimage import gaussian_filter1d
F=30
W,H=1920,1080
PW,PH=921,830
lefts=[30,W-30-PW]
Y=160
ivory='#faf7ef';ink='#103f37';sage='#405f55';gold='#e6ac60';bronze='#9b562d'
def ease(s):
    a=max(0.,min(1.,s));return a*a*(3.-2.*a)

# Süre, klip, görüntü etiketi, ilk saniye, hız, açı, çekim, yükseklik.
SHOTS=[
 (120,'idle','Yüz',3.2,1.,(-16,25),'face',(.444,.38)),
 (90,'idle','Bekleme',4.3,1.,(-14,11),'body',(1.915,1.84)),
 (140,'walk','Yürüme',.14,1.,(8,85),'body',(1.875,1.985)),
 (114,'run','Koşma',.03,1.,(73,9),'body',(1.983,1.951)),
 (105,'greet_01','Selam',0,1.,(7,-10),'body',(2.1,2.065)),
 (112,'greet_01','Selam  ·  Yavaş çekim',1.05,.42,(-17,9),'portrait',(1.274,1.153)),
]
LENGTH=sum(k[0] for k in SHOTS)
def scene(index):
    start=0
    for j,shot in enumerate(SHOTS):
        if start+shot[0]>index:
            return j,index-start,shot
        start+=shot[0]
    raise ValueError(index)

@lru_cache()
def mat(floor):
    h,w=PH,PW
    y,x=np.mgrid[:h,:w].astype('f4');x=x/w;y=y/h
    v=np.exp(-1.91*((x-.49)**2+(y-.43)**2))
    base=np.array([175,180,164])+v[:,:,None]*np.array([75,66,64])
    if floor:
        z=np.clip((y-.59)/.4,0.,1.)
        base-=((3*z*z-2*z**3)*18)[:,:,None]
    return Image.fromarray(base.astype('uint8'))
@lru_cache()
def layout(j):
    frame=Image.new('RGB',(W,H),ivory);d=ImageDraw.Draw(frame)
    d.rectangle((0,0,W,88),fill=ink);d.rectangle((0,88,W,91),fill=gold)
    crest(d,60,45,30,gold)
    d.text((112,24),'B E Y L İ K T E N   C İ H A N A',font=font(BOLD,15),anchor='lm',fill=gold)
    d.text((109,60),'Ayşe Hatun',font=font(SERIF,42),anchor='lm',fill=ivory)
    title=SHOTS[j][2]
    d.text((W-38,46),title,font=font(SERIF,42),anchor='rm',fill=ivory)
    for i,left in enumerate(lefts):
        col=ink if i else bronze
        d.polygon([(left+8,125),(left+16,133),(left+24,125),(left+16,117)],fill=col)
        d.text((left+41,127),['Eski model','Yeni model'][i],font=font(SERIF,36),anchor='lm',fill=col)
        count=format(len(actors[i].idx),',').replace(',','.')
        size=int(actors[i].sizes[0])//1024
        d.text((left+PW-7,126),f'{count} üçgen   ·   {size}K renk',font=font(BOLD,23),anchor='rm',fill=sage)
    d.text((35,1030),'K31     /     TÜCCAR',font=font(BOLD,19),anchor='lm',fill=sage)
    d.text((W-35,1030),'Aynı ışık, ölçek ve hareket evresi',font=font(PLAIN,21),anchor='rm',fill=sage)
    return frame
def plan(a,pose,t,shot):
    frames,clip,title,start,rate,yaws,kind,spans=shot
    p=t/max(frames-1,1);q=.29*p+.71*ease(p)
    yaw=yaws[0]*(1-q)+yaws[1]*q
    span=spans[0]*(1-q)+spans[1]*q
    if kind=='face':
        eye=(a.world(pose,'L_Eye')+a.world(pose,'R_Eye'))*.5
        return Camera(PW,PH,eye+[0,-.027,-.068],span,yaw,1.6,2.34)
    if kind=='portrait':
        focus=a.world(pose,'Head')
        return Camera(PW,PH,[.4*focus[0]-.04,1.38,.04],span,yaw,1.,3.5)
    center=.921 if clip=='greet_01' else .833 if clip!='run' else .792
    return Camera(PW,PH,[.01,center,.015],span,yaw,4.4,6.0,True)
def contact(pic,shadow,actor,pose,camera):
    d=ImageDraw.Draw(pic,'RGBA')
    for r,color in [(.636,(119,91,54,59)),(.632,(255,255,240,135)),(.578,(119,91,54,41))]:
        t=np.linspace(0,2*np.pi,200)
        loc=camera.project(np.column_stack([r*np.sin(t),np.zeros_like(t),r*np.cos(t)]))
        d.line(list(map(tuple,loc)),fill=color,width=2)
    # Zemine düşen gövde gölgesi ve iki ayrı taban teması.
    shadow=Image.fromarray(shadow).filter(ImageFilter.GaussianBlur(6.4)).resize(pic.size)
    pic.paste('#62513d',(0,0,PW,PH),shadow.point([int(i*.27) for i in range(256)]))
    for s in (-1,1):
        ids=np.where((actor.base[:,1]<.051)&(actor.base[:,0]*s>0))[0]
        if not len(ids):continue
        points=actor.vtx[ids,:3].copy()
        height=max(0.,float(points[:,1].min()))
        points[:,1]=0
        pix=camera.project(points)
        lo=pix.min(0);hi=pix.max(0)
        shadow=Image.new('L',(PW,PH),0)
        pen=ImageDraw.Draw(shadow)
        pen.ellipse((*lo-[10,2],*hi+[10,2]),fill=int(166*np.exp(-height*12.)))
        shadow=shadow.filter(ImageFilter.GaussianBlur(6.+height*55))
        pic.paste('#392f24',(0,0,PW,PH),shadow)
    return pic

def render(index):
    j,t,shot=scene(index)
    count,name,_,start,rate,_,kind,_=shot
    frame=layout(j).copy()
    d=ImageDraw.Draw(frame)
    for a,left in zip(actors,lefts):
        pose=a.sample(name,start+t/F*rate)[0]
        cam=plan(a,pose,t,shot)
        raw,shadow=a.render(pose,cam,aa=2)
        stage=mat(kind=='body').copy()
        if kind=='body':stage=contact(stage,shadow,a,pose,cam)
        pic=Image.fromarray(raw)
        stage.paste(pic,(0,0),pic)
        frame.paste(stage,(left,Y))
    x=280
    for k,shot in enumerate(SHOTS):
        width=round(1170*shot[0]/LENGTH)
        d.rounded_rectangle((x,1026,x+width,1033),radius=3,fill='#dad4c5')
        if k<=j:
            q=1 if k<j else (t+1)/count
            d.rounded_rectangle((x,1026,x+max(4,q*width),1033),radius=3,fill=ink if k<j else '#c87e37')
        x+=width+9
    return frame
def frame_bytes(i):
    return render(i).tobytes()

def main():
    global actors
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('file',type=Path)
    ap.add_argument('--yeni',type=Path,default=ROOT/'GLB'/'Ayse-Hatun.glb')
    ap.add_argument('--ornek')
    ap.add_argument('--workers',type=int,default=2)
    args=ap.parse_args()
    actors=[Actor(ROOT.parent/'Hareket'/'GLB'/'ayse.glb'),Actor(args.yeni)]
    for a in actors:
        for clip in ('idle','walk','run','greet_01'):a.sample(clip,0)
    if args.ornek:
        for i in map(int,args.ornek.split(',')):
            pic=render(i)
            pic.save(args.file.with_name(args.file.stem+'-%d.jpg'%i),quality=95,subsampling=0)
        return
    target=args.file.with_suffix('.raw.mp4')
    cmd=['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}',
         '-r',str(F),'-i','pipe:0','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709',
         '-color_trc','bt709','-color_primaries','bt709','-c:v','libx264','-crf','15','-preset','medium','-threads','2',
         '-an','-movflags','+faststart',str(target)]
    with mp.get_context('fork').Pool(args.workers) as pool:
        proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
        start=time.time()
        try:
            for i,frame in enumerate(pool.imap(frame_bytes,range(LENGTH),chunksize=1)):
                proc.stdin.write(frame)
                if i%30==0:print(i+1,LENGTH,'kare',round(time.time()-start,1),'sn',flush=True)
        finally:
            proc.stdin.close();result=proc.wait()
        if result:raise RuntimeError('Kodlama durdu')
    target.replace(args.file)
    print('Tamam',args.file,LENGTH,LENGTH/F)
if __name__=='__main__':main()
