"""Kadronun gerçek hareketli GLB dosyalarından kısa, bölümlü karşılaştırma filmi.

Bir kişi için önce --ornek ile anahtar kareleri incele. --cek ile istenen
bölümleri işle. --birlestir mevcut bölümleri yeniden kodlamadan birleştirir.
"""
from pathlib import Path
import os,sys,json,math,re,subprocess,hashlib,argparse,time,tempfile
import multiprocessing as mp
from functools import lru_cache
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent))
from hazirla import np,ROOT,U,rol
from cep import path,stamp
from portreler import old
from sahne import Actor,Camera
from pafta3b import font,PLAIN,BOLD,SERIF,crest
from PIL import Image,ImageDraw,ImageFilter
from katalog import OLD,ROLES,meta,digest,insist
# Yerel film.py ile karışmaması için ortak çizimi dosya yolundan aç.
import importlib.util
spec=importlib.util.spec_from_file_location('ayse_film',U/'film.py')
studio=importlib.util.module_from_spec(spec)
spec.loader.exec_module(studio)
W,H=1440,810
F,L=24,144
PORTRAIT=60
X,Y=24,123
GW,GH=(W-3*X)//2,616
studio.PW,studio.PH=GW,GH
INK='#103f37';SAGE='#46625b';BRASS='#dca45b';BROWN='#974624';PAPER='#fbf8ef'
NAMES={'walk':'Yürüme','run':'Koşma','idle':'Bekleme','wave_goodbye_01':'El sallama',
       'wave_goodbye_02':'Veda','greet_01':'Selam','greet_02':'Selam','greet_03':'Selam',
       'greet_04':'Selam','look_around':'Bakınma','agree':'Onay','wait':'Bekleyiş','bow':'Eğilme',
       'standing_relax':'Dinlenme'}
# Gösterilen tam boy bölümünün ilk saniyesi ve kamera açıları.
CUTS={'wave_goodbye_01':(1.63,-8,10),'wave_goodbye_02':(1.15,-10,18),
      'greet_01':(0,-4,18),'greet_02':(1.05,-18,12),'greet_03':(1.05,-19,10),
      'greet_04':(0,-6,18),'bow':(1.2,0,38),'agree':(.24,20,-15),
      'look_around':(1.8,-14,11),'standing_relax':(2.1,8,38),'wait':(1.,-18,18),
      'walk':(.06,11,68),'run':(.14,66,16)}
ACTIONS={'K01':'walk','K02':'walk','K03':'run','K05':'walk','K07':'walk',
         'K09':'run','K11':'walk','K14':'walk','K15':'run','K18':'walk','K19':'run',
         'K23':'run','K25':'walk','K28':'walk','K30':'walk','K32':'walk','K35':'walk',
         'K37':'walk','K39':'walk','K42':'run'}
def plan(code):
    role=rol(code)
    stage=meta(stamp(code))
    oldmeta=OLD[role['id']]
    action=ACTIONS.get(code,role['clips'][-1])
    insist(stage['sha256']==digest(path(code)) and oldmeta['sha256']==digest(old(code)),'GLB denetimi '+code)
    return dict(code=code,name=role['name'],height=role['height'],clip=action,
       earlier=oldmeta['sha256'],newer=stage['sha256'],details=[oldmeta['triangles'],stage['triangles']],
       frames=L,rate=F,cut=CUTS[action],title=NAMES[action],wide=W,tall=H)
def number(x):return f'{x:,}'.replace(',','.')
def scene(code):
    global model,players,action,sequence,limits
    model=plan(code)
    players=(Actor(old(code)),Actor(path(code)))
    action=model['clip'];start,y0,y1=model['cut']
    sequence=[]
    for a in players:
        t=np.asarray([start+i/F for i in range(L-PORTRAIT)])
        # Kısa selamlarda hareketin tümünü tek sefer, daha yavaş göster.
        if action=='greet_04':t*=.8
        sequence.append(np.concatenate([a.sample('idle',3.46+np.arange(PORTRAIT)/F),a.sample(action,t)]))
    limits=body_framing()
    layout.cache_clear()
def curve(v):return v*(.36+.64*v*(3-2*v))
def body_yaw(index):
    w=curve((index-PORTRAIT)/(L-PORTRAIT-1))
    return model['cut'][1]*(1-w)+model['cut'][2]*w
def body_framing():
    # İki modele de tek bir çekim hacmi. El ya da başlık kadrajdan çıkmasın.
    h=model['height']
    peak=h;lo=-.025;half=.395*h
    for a,poses in zip(players,sequence):
        step=max(1,len(a.base)//4200)
        points=a.d.positions(poses[PORTRAIT:],slice(None,None,step))
        peak=max(peak,points[:,:,1].max())
        theta=np.radians([body_yaw(i) for i in range(PORTRAIT,L)])
        horizontal=points[:,:,0]*np.cos(theta)[:,None]-points[:,:,2]*np.sin(theta)[:,None]
        half=max(half,np.abs(horizontal).max())
    return [0,(peak+lo)*.5,.012],max((peak-lo)*1.123,half*2.22*GH/GW)
def camera(a,pose,index):
    h=model['height']
    if index<PORTRAIT:
        t=curve(index/(PORTRAIT-1))
        eye=(a.world(pose,'L_Eye')+a.world(pose,'R_Eye'))*.5
        return Camera(GW,GH,eye+[0,-h*.015,-h*.035],h*(.275-.025*t),-17+35*t,1.5,h*1.55)
    goal,span=limits
    return Camera(GW,GH,goal,span,body_yaw(index),4.,h*4,True)
@lru_cache()
def layout(close):
    pic=Image.new('RGB',(W,H),PAPER);d=ImageDraw.Draw(pic)
    d.rectangle((0,0,W,67),fill=INK);d.rectangle((0,67,W,69),fill=BRASS)
    crest(d,42,34,23,BRASS)
    d.text((81,20),'B E Y L İ K T E N   C İ H A N A',font=font(BOLD,12),anchor='lm',fill='#efc37a')
    d.text((80,46),model['name'],font=font(SERIF,34),anchor='lm',fill=PAPER)
    d.text((W-26,36),'Yüz' if close else model['title'],font=font(SERIF,33),anchor='rm',fill=PAPER)
    for i,x in enumerate((X,W-X-GW)):
        col=(BROWN,INK)[i]
        d.polygon([(x+7,96),(x+13,102),(x+19,96),(x+13,90)],fill=col)
        d.text((x+31,98),['Eski model','Yeni model'][i],font=font(SERIF,28),anchor='lm',fill=col)
        size=OLD[rol(model['code'])['id']]['colorSize'] if i==0 else max(meta(stamp(model['code']))['images'])
        tex=f'{size//1024}K' if size%1024==0 else f'{size} px'
        d.text((x+GW-5,97),number(model['details'][i])+' üçgen   ·   '+tex+' renk',font=font(BOLD,18),anchor='rm',fill=SAGE)
    d.text((X+6,H-35),model['code'],font=font(BOLD,20),anchor='lm',fill=INK)
    d.text((W-X-5,H-35),'Aynı ışık, ölçek ve hareket evresi',font=font(PLAIN,17),anchor='rm',fill=SAGE)
    return pic
def frame(i):
    close=i<PORTRAIT
    base=layout(close).copy()
    for a,frames,x in zip(players,sequence,(X,W-X-GW)):
        pose=frames[i];cam=camera(a,pose,i)
        rgb,shadow=a.render(pose,cam,aa=2)
        stage=studio.mat(not close).copy()
        if not close:
            if max(rgb[0,:,3].max(),rgb[-1,:,3].max(),rgb[:,0,3].max(),rgb[:,-1,3].max())>32:
                raise ValueError((model['code'],i,'Kadraj'))
            studio.contact(stage,shadow,a,pose,cam)
        img=Image.fromarray(rgb);stage.paste(img,(0,0),img);base.paste(stage,(x,Y))
    d=ImageDraw.Draw(base)
    for k0,k1 in ((0,PORTRAIT),(PORTRAIT,L)):
        x=103+round(950*k0/L);width=round(950*(k1-k0)/L)-10
        y=H-38
        d.rounded_rectangle((x,y,x+width,y+6),3,fill='#dfd8ca')
        if i>=k0:
            fraction=min(1,(i-k0+1)/(k1-k0))
            d.rounded_rectangle((x,y,x+max(6,round(width*fraction)),y+6),3,fill=INK if i>=k1 else '#bd692f')
    return base
def rgb(i):return frame(i).tobytes()

def verify(path,frames,chapters=0):
    info=json.loads(subprocess.check_output(['ffprobe','-loglevel','error','-print_format','json',
      '-show_streams','-show_chapters',str(path)]))
    s=next(i for i in info['streams'] if i['codec_type']=='video')
    insist((s['width'],s['height'],s['pix_fmt'])==(W,H,'yuv420p') and int(s['nb_frames'])==frames and
      abs(float(s['duration'])-frames/F)<.01 and len(info['chapters'])==chapters,'Süre veya bölüm')
    subprocess.run(['ffmpeg','-loglevel','error','-xerror','-threads','2','-i',str(path),'-map','0:v:0','-f','null','-'],check=True)
def clip(code,cache,n):
    output=cache/(code+'.mp4');stamp=cache/(code+'.json')
    now=plan(code)
    if output.exists() and stamp.exists():
        last=meta(stamp)
        if last['sha256']==digest(output) and last['plan']==json.loads(json.dumps(now)) and last['renderer']==digest(Path(__file__)):
            print('Geçerli',output,flush=True);return
    scene(code)
    with tempfile.TemporaryDirectory(dir=cache) as tmp:
        target=Path(tmp)/(code+'.mp4')
        cmd=['ffmpeg','-loglevel','error','-threads','1','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(F),'-i','pipe:0',
             '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_trc','bt709',
             '-color_primaries','bt709','-c:v','libx264','-crf','18','-preset','medium','-g',str(PORTRAIT),'-threads','2',
             '-an','-movflags','+faststart',str(target)]
        with mp.get_context('fork').Pool(n) as pool:
            proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
            start=time.time()
            try:
                for i,b in enumerate(pool.imap(rgb,range(L),chunksize=1)):
                    proc.stdin.write(b)
                    if i%48==0:print(code,i+1,L,round(time.time()-start,1),'sn',flush=True)
            finally:
                proc.stdin.close();result=proc.wait()
            if result:raise RuntimeError('Kodlama durdu')
        verify(target,L)
        target.replace(output)
        receipt=Path(tmp)/(code+'.json')
        receipt.write_text(json.dumps(dict(plan=model,sha256=digest(output),renderer=digest(Path(__file__))),ensure_ascii=False,indent=2))
        receipt.replace(stamp)
        print('Doğrulandı',output,output.stat().st_size,round(time.time()-start,1),'sn',flush=True)
def join(codes,cache,path):
    path.parent.mkdir(exist_ok=True,parents=True)
    with tempfile.TemporaryDirectory(dir=path.parent) as temp:
        tmp=Path(temp)
        lst=tmp/'parts.txt';chapters=tmp/'chapters.txt'
        lines=[];notes=[';FFMETADATA1','title=Beylikten Cihana · Kadro karşılaştırması']
        for i,k in enumerate(codes):
            record=meta(cache/(k+'.json'));part=cache/(k+'.mp4')
            insist(record['plan']==json.loads(json.dumps(plan(k))) and digest(part)==record['sha256'],k+' eski')
            # concat listesinde yalnız güvenilir, sayısal dosya adı kullan.
            os.link(part,tmp/f'{i}.mp4')
            lines.append(f"file '{i}.mp4'")
            notes+=['[CHAPTER]',f'TIMEBASE=1/{F}',f'START={i*L}',f'END={(i+1)*L}','title='+k+' · '+rol(k)['name']]
        lst.write_text('\n'.join(lines)+'\n')
        chapters.write_text('\n'.join(notes)+'\n')
        target=tmp/'kadro.mp4'
        subprocess.run(['ffmpeg','-loglevel','error','-f','concat','-safe','1','-i',str(lst),'-f','ffmetadata','-i',
            str(chapters),'-map','0:v:0','-map_metadata','1','-map_chapters','1','-c:v','copy','-movflags','+faststart',str(target)],check=True)
        verify(target,len(codes)*L,len(codes))
        target.replace(path)
        print(path,len(codes),'bölüm',len(codes)*L/F,'sn',path.stat().st_size,'bayt',flush=True)
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('cache',type=Path);p.add_argument('--kod',nargs='+')
    p.add_argument('--ornek',nargs='+',type=int);p.add_argument('--cek',action='store_true')
    p.add_argument('--islem',type=int,default=2);p.add_argument('--birlestir',type=Path)
    a=p.parse_args()
    a.cache.mkdir(parents=True,exist_ok=True)
    codes=a.kod or ['K31']+[j['code'] for j in ROLES if j['code']!='K31']
    insist(all(k in {r['code'] for r in ROLES} for k in codes) and len(set(codes))==len(codes),'Kod listesi')
    for k in codes:
        if a.ornek:
            scene(k)
            for i in a.ornek:frame(i).save(a.cache/(k+'-'+str(i)+'.jpg'),quality=95)
        if a.cek:clip(k,a.cache,a.islem)
    if a.birlestir:join(codes,a.cache,a.birlestir)
if __name__=='__main__':main()
