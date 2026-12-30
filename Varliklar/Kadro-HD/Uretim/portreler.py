"""Kadro sayfası için gerçek yüzeylerden portre, önden HD karşılaştırma ve çizim önizlemesi."""
from hazirla import *
from cep import path,stamp
from sahne import Actor,Camera,texture
from kaynak import path_for,pictures,sha
from PIL import Image

def asset(code):
    return (U.parent if code=='K31' else ROOT/code)/'Codex'/'Yuz.png'
def old(code):
    return ROOT.parent/'Hareket/GLB'/(rol(code)['id']+'.glb')
def snap(a,goal,span,wh,angle,dest):
    cam=Camera(*wh,goal,span,angle,.75,3 if angle else 100)
    rgba,shadow=a.render(a.rest,cam,aa=2)
    # Ortak kameranın saydam zemini web sayfasındaki iki aydınlatma tonuyla birleşir.
    img=Image.fromarray(rgba)
    img.save(dest,quality=92,method=5)
    assert rgba[:,:,3].max()==255 and rgba[-1,:,3].max()>120

def face(code,cache):
    cache.mkdir(parents=True,exist_ok=True)
    height=rol(code)['height']
    angle=[-16,11,-24,17,0,-10,21][int(code[1:])%7]
    for k,body in [('eski',old(code)),('yeni',path(code))]:
        actor=Actor(body)
        eye=np.mean([actor.world(actor.rest,s+'_Eye') for s in ('L','R')],axis=0)
        h=actor.base[:,1].max()
        # Tepenin kesilmemesi için tek kamera ile iki modelin yüksekliğini eşle.
        center=np.r_[eye[0],h-.111*height,eye[2]-.036*height]
        snap(actor,center,.245*height,(760,800),0,cache/(k+'.webp'))
        if k=='yeni':
            snap(actor,center-[0,.023*height,0],.315*height,(520,522),angle,cache/'kart.webp')
            # Aynı gövde, ışık, normal dokusu ve UV üzerinde iki renk dokusu.
            src=(U.parent/'Studio'/'ayse-hd.glb' if code=='K31' else path_for(ROOT/code))
            data=src.read_bytes() if isinstance(src,Path) else src
            source=sha(data)
            maps=list(pictures(data))
            assert len(maps)==3
            size,raw=texture(maps[1][1])
            assert size==actor.sizes[0]==8192
            actor.maps[0]=raw
            snap(actor,center,.245*height,(760,800),0,cache/'studio.webp')
            del raw,data,maps,src
        del actor
    # Çizimin tarayıcıda gösterime uygun boyutu. Özgün Codex PNG ayrı saklıdır.
    raw=asset(code)
    cmd=['ffmpeg','-hide_banner','-loglevel','error','-threads','1','-i',str(raw),
        '-frames:v','1','-filter_threads','1','-vf','scale=800:800:flags=lanczos',
        '-q:v','88','-threads','1','-c:v','libwebp','-f','webp','pipe:1']
    with (cache/'kaynak.webp').open('wb') as fp:subprocess.run(cmd,stdout=fp,check=True)
    data={k:hashlib.sha256(p.read_bytes()).hexdigest() for k,p in [('kaynak',raw),('yeni',path(code)),('eski',old(code))]}
    data['studio']=source
    (cache/'portre.json').write_text(json.dumps(data,indent=2))
    print(code,'portreler',sum(p.stat().st_size for p in cache.glob('*.webp')),flush=True)

def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('temp',type=Path)
    cli.add_argument('kod',nargs='+')
    a=cli.parse_args()
    for c in a.kod:face(c,a.temp/c)
if __name__=='__main__': main()
