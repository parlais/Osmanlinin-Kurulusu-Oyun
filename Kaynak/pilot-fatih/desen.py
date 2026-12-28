# Kumaş: çizimdeki damask motifinden keskin, dikişsiz karo; altın şerit kendi çizimimiz
import numpy as np;from ortak import *;from scipy.ndimage import gaussian_filter,zoom
def kaydet(f,a,srgb_=True):Image.fromarray((np.clip(srgb(np.clip(a,0,1)) if srgb_ else a,0,1)*255).astype('u1')).save(f)
def nrm(h,m):gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2/m;gy=(np.roll(h,-1,0)-np.roll(h,1,0))/2/m;n=np.stack([-gx,gy,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=2,keepdims=True);return n*.5+.5
def damask(W=1024,HH=2560,seed=1):
    rng=np.random.default_rng(seed);im=load('Kiyafet-Fatih.png');cx=558.7;hw=55.;y0,y1=522.,828.;ov=34.
    # panel etek boyunca genişliyor: ekseni düz tut, yarı eni satıra göre ölçekle
    yy=np.linspace(0,1,HH,endpoint=False);xx=(np.arange(W//2)+.5)/(W//2);Y,X=np.meshgrid(y0+yy*(y1-y0-ov),xx,indexing='ij');sc=1+.22*((Y-y0)/(y1-y0)-.5)
    def al(Y):
        g=0
        for s in(-1,1):c=samp(im,cx+s*X*hw*sc,Y,3);g=np.maximum(g,c[...,0]) if 0 else g+c[...,0]*.5
        return g
    r0=samp(im,cx+X*hw*sc,Y,3)[...,0];r1=samp(im,cx+X*hw*sc,Y+(y1-y0-ov),3)[...,0];w=sm(0,ov/(y1-y0-ov),yy)[:,None];r=r0*w+r1*(1-w)
    r=np.log(np.clip(r,.002,1));half=np.concatenate([r[:,::-1],r],1);half=gaussian_filter(half,3.6,mode='wrap');bg=gaussian_filter(half,46,mode='wrap');sd=np.sqrt(gaussian_filter((half-bg)**2,120,mode='wrap'));m=sm(.12,.62,(half-bg)/sd);m=gaussian_filter(m,1.2,mode='wrap')
    n1=gaussian_filter(rng.normal(size=m.shape),(1.2,.6),mode='wrap');n1/=n1.std();n2=gaussian_filter(rng.normal(size=m.shape),60,mode='wrap');n2/=n2.std()
    zemin=lin(np.array([.172,.040,.055]));mot=lin(np.array([.318,.066,.088]));c=zemin*(1-m[...,None])+mot*m[...,None];c=c*(1+.16*n1[...,None]*(1-.4*m[...,None])+.05*n2[...,None])
    tw=np.sin((np.arange(W)[None]+np.arange(HH)[:,None])*2*np.pi/8);h=.00030*gaussian_filter(m,2,mode='wrap')+.000022*tw*m+.00002*n1
    kaydet('damask.png',c);kaydet('damaskn.png',nrm(h,.216/W),False);orm=np.stack([np.ones_like(m),.95-.22*m,np.zeros_like(m)],-1);kaydet('damasko.png',orm,False)
def serit(ad,zemin,W=1024,H=256,altin=(.66,.47,.205)):
    """kıvrık dallı işleme şeridi; yatayda dikişsiz"""
    y,x=np.mgrid[0:H,0:W].astype('f8');x=x/W*4;y=(y/H-.5)*1.0  # birim: şerit eni
    D=np.full((H,W),9.)
    def cap(px,py,qx,qy,r0_,r1_):
        nonlocal D
        for o in(-4,0,4):
            dx,dy=qx-px,qy-py;t=np.clip(((x-px-o)*dx+(y-py)*dy)/(dx*dx+dy*dy+1e-12),0,1);D=np.minimum(D,np.hypot(x-px-o-t*dx,y-py-t*dy)-(r0_+(r1_-r0_)*t))
    f=lambda t:.20*np.sin(t*np.pi)
    ts=np.linspace(0,4,97)
    for a,b in zip(ts[:-1],ts[1:]):cap(a,f(a),b,f(b),.026,.026)
    for i in range(4):
        s=1 if i%2==0 else -1;cx=i+.5;cy=-s*.10
        # içe dönen kıvrım
        th=np.linspace(0,1,34);an=np.pi*(1.0 if s>0 else 1.0)+s*-1*th*2.35*np.pi*-1;R=.255*(1-th)+.04;px=cx-.02+R*np.cos(an);py=cy+R*np.sin(an)*.92
        for k in range(33):cap(px[k],py[k],px[k+1],py[k+1],.027*(1-.35*th[k]),.027*(1-.35*th[k+1]))
        cap(px[-1],py[-1],px[-1]+.001,py[-1],.062,.062)
        # yapraklar
        for (ax_,ay_,an_,L) in((i+.03,0,1.15*s,.33),(i+.97,0,np.pi-1.15*s,.33),(i+.5,s*.20,s*.75,.20),(i+.5,s*.20,np.pi-s*.75,.20),(i+.5,s*.20,s*1.57,.17),(i+.22,s*.13,s*2.3,.20),(i+.80,s*.13,s*.8,.20),(i+.10,0,-s*.5,.2),(i+.90,0,np.pi+s*.5,.2)):
            mx,my=ax_+np.cos(an_)*L*.5,ay_+np.sin(an_)*L*.5;cap(ax_,ay_,mx,my,.012,.046);cap(mx,my,ax_+np.cos(an_)*L,ay_+np.sin(an_)*L,.046,.004)
    m=sm(.008,-.006,D);ed=sm(.018,.010,np.abs(np.abs(y)-.415))+sm(.016,.008,np.abs(np.abs(y)-.475));kor=np.clip(ed,0,1);rope=.5+.5*np.sin((x*46+np.sign(y)*y*20)*np.pi);M=np.clip(m*(np.abs(y)<.385)+kor,0,1)
    rng=np.random.default_rng(3);n1=gaussian_filter(rng.normal(size=M.shape),1,mode='wrap');n1/=n1.std();thr=.5+.5*np.sin((x*70+y*55)*np.pi)
    g=lin(np.array(altin));z=lin(np.array(zemin));c=z*(1+.14*n1[...,None])*(1-M[...,None])+g*(.72+.36*thr[...,None]*(1-kor[...,None])+.36*rope[...,None]*kor[...,None])*M[...,None]
    sh=gaussian_filter(M,5,mode='wrap')*(1-M);c*=(1-.55*sh)[...,None]
    dome=np.clip(-D/.03,0,1)**.5*m*(np.abs(y)<.385);h=.0007*np.maximum(gaussian_filter(dome,1.5,mode='wrap'),gaussian_filter(kor,2,mode='wrap')*(.75+.25*rope))+.00006*thr*M+.00002*n1
    kaydet(ad+'.png',c);kaydet(ad+'n.png',nrm(h,.034/H),False);kaydet(ad+'o.png',np.stack([np.ones_like(M),.92-.50*M,.85*M],-1),False)
if __name__=='__main__':
    damask();serit('serit',(.235,.110,.055),altin=(.78,.57,.27));serit('kemer',(.060,.082,.135),altin=(.70,.51,.24))
    a=Image.open('damask.png').resize((512,1280));o=Image.new('RGB',(1560,1280));o.paste(a,(0,0));o.paste(a,(512,0));o.paste(Image.open('serit.png').resize((520,130)),(1035,0));o.paste(Image.open('kemer.png').resize((520,130)),(1035,140));o.paste(Image.open('damaskn.png').resize((512,1280)).crop((0,0,512,500)),(1035,300));o.paste(Image.open('seritn.png').resize((520,130)),(1035,820));o.save('desen1.png')
