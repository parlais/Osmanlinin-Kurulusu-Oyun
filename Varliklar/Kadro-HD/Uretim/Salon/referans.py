"""Oyuncunun başvuru sayfasına tam boy ve yakın plan Codex kaynaklarını göm."""
from pathlib import Path
import sys,subprocess,hashlib,json
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent))
from portreler import asset
from hazirla import rol
LAYOUT=('On','Sol','Arka','Sag','Yuz-Capraz','Yuz-Profil')
def media(k,w):
    cache=w/k/'yonler'
    cache.mkdir(exist_ok=True,parents=True)
    log=cache/'kayit.json'
    data=json.loads(log.read_bytes()) if log.exists() else {}
    folder=asset(k).parent
    for label in LAYOUT:
        f=folder/(label+'.png')
        raw=hashlib.sha256(f.read_bytes()).hexdigest()
        target=cache/(label+'.webp')
        if data.get(label)==raw and target.exists() and target.stat().st_size>1800:continue
        size=660 if label.startswith('Yuz-') else 820
        args=['ffmpeg','-loglevel','error','-threads','1','-i',str(f),'-frames:v','1',
              '-filter_threads','1','-vf',f'scale=-2:{size}:flags=lanczos',
              '-q:v','81','-threads','1','-c:v','libwebp','-f','webp','pipe:1']
        b=subprocess.run(args,stdout=subprocess.PIPE,check=True).stdout
        assert b[:4]==b'RIFF' and len(b)>1800
        target.write_bytes(b);data[label]=raw
    log.write_text(json.dumps(data,indent=2))
    print(k,'Çizim önizlemeleri',sum(f.stat().st_size for f in cache.glob('*.webp')),flush=True)
    return cache
if __name__=='__main__':
    for key in sys.argv[2:]:
        rol(key)
        media(key,Path(sys.argv[1]))
