"""Hareketli oyun GLB'leri, Studio asılları ve çevrimdışı izleyici için ZIP üret."""
import argparse
import csv
from hashlib import sha256
from io import StringIO
from pathlib import Path
import subprocess
import tempfile
import zipfile
from dogrula import HERE, check, read, run

HELP = """Beylikten Cihana · Karakter hareketleri

Önce ZIP'i bir klasöre çıkar. Hareketler.html dosyasını tarayıcıda aç.
Birini seç, hareketi değiştir ve yüzü ya da iskeleti aç. Zaman çizgisini
sürükleyerek belirli bir pozda durabilirsin. Sayfanın yanındaki GLB
klasörünü yerinde tut. İzleme ve indirme internet bağlantısı gerektirmez.

Oyun veya Blender için GLB klasörünü kullan. Her GLB tek bir karakteri,
78 eklemli Tripo iskeletini, gömülü dokuları ve dört hareketi içerir.
Bir model yükledikten sonra Blender'da Dope Sheet > Action Editor
bölümünden hareketleri değiştirebilirsin. Ölçek metredir ve yukarı yön +Y.
Yürüyüş ve koşu yerindedir. Kökün sahnedeki ilerleyişini oyun belirler.
Hareketler.csv süreleri ve önerilen hızları, dizin.json model özetlerini verir.

Studio klasörü arşiv amaçlıdır. İlk indirmedeki yön, ölçek, ağırlık ve
kök hareketlerini korur. Bu dosyaların açılması için Meshopt desteği gerekebilir.
Nilüfer Hatun'un Studio aslında iskelet ters yerleşmiştir. GLB/nilufer.glb
kendi geometrisini ve dokularını, Zehra'nın aynı dört Tripo hareketiyle
birlikte Nilüfer'in boyuna ve şekline uyarlanmış iskeletini kullanır.

41 karakterin özgün renk atlası 2048 × 2048, arşivdeki Ali Usta'nınki
1024 × 1024 pikseldir. Atlas bütün yüzeyleri kapsar. Yüzde kaynak
çizimden farklılıklar ve hızlı hareketlerde kıyafet esnemesi görülebilir.
Eller ve eşyalar çoğunlukla aynı yüzeyde olduğu için tutuşlar sınırlıdır.
Klipler beden hareketidir. Mimik ve dudak hareketleri içermez.
Kadro, dönemden esinlenen sanatsal yorumlardan oluşur. Hükümdarlar ayrı tutulur.
"""


def table(roster):
    buf = StringIO(newline='')
    out = csv.writer(buf,delimiter=';')
    out.writerow(['Karakter','Kod','Kimlik','Model','Klip','Hareket','Süre (s)',
                  'Studio hızı (m/s)','Önerilen hız (m/s)','Eklem','Boy (m)',
                  'Renk boyutu (px)','İskelet kaynağı','GLB SHA-256'])
    for key,entry in sorted(roster.items(),key=lambda row:row[1]['code']):
        for clip in entry['clips']:
            out.writerow([entry['name'],entry['code'],key,'GLB/'+key+'.glb',clip['id'],
                          clip['name'],str(clip['duration']).replace('.',','),
                          str(clip['speed']).replace('.',','),str(clip['pace']).replace('.',','),
                          entry['joints'],str(entry['height']).replace('.',','),entry['colorSize'],
                          entry.get('fittedFrom',key),entry['sha256']])
    return buf.getvalue().encode('utf-8-sig')


def archive(target):
    run()
    target = target.resolve()
    check(target.suffix.lower()=='.zip','Çıkış adı .zip ile bitmeli')
    target.parent.mkdir(exist_ok=True,parents=True)
    roster = read(HERE/'dizin.json')
    with tempfile.TemporaryDirectory(dir=target.parent) as temp:
        path = Path(temp)/'Hareketler.zip'
        html = Path(temp)/'Hareketler.html'
        subprocess.run(['node',str(HERE/'Salon/paket.mjs'),'--arsiv','--cikti',str(html)],check=True)
        sums = {}
        with zipfile.ZipFile(path,'w') as z:
            def add(name,raw):
                check(name not in sums,'Yinelenen ad '+name)
                item = zipfile.ZipInfo(name)
                item.external_attr = 0o100644 << 16
                z.writestr(item,raw,compress_type=zipfile.ZIP_DEFLATED,compresslevel=3)
                sums[name] = sha256(raw).hexdigest()
            add('OKU.txt',HELP.encode('utf8'))
            add('Hareketler.html',html.read_bytes())
            add('dizin.json',(HERE/'dizin.json').read_bytes())
            add('Hareketler.csv',table(roster))
            for key,entry in roster.items():
                for fragment in ('GLB/'+key+'.glb','Studio/'+key+'.glb',
                                 'Studio/'+key+'.json','Studio/'+key+'.is.json'):
                    add(fragment,(HERE/fragment).read_bytes())
                check(sums['GLB/'+key+'.glb']==entry['sha256'],'Oyun özeti '+key)
                check(sums['Studio/'+key+'.glb']==read(HERE/'Studio'/(key+'.json'))['sha256'],
                      'Studio özeti '+key)
                check(entry.get('fittedFrom',key) in roster,'Kılavuz iskelet '+key)
            add('three-LICENSE.txt',(HERE.parents[1]/'Kaynak/oyun3d/three-LICENSE.txt').read_bytes())
            add('SHA256SUMS.txt',''.join(h+'  '+k+'\n' for k,h in sums.items()).encode())
        with zipfile.ZipFile(path) as z:
            check(len(z.namelist())==len(sums)==6+4*len(roster),'Arşiv kapsamı')
            for name,digest in sums.items():
                check(sha256(z.read(name)).hexdigest()==digest,'Arşiv okuma '+name)
        path.replace(target)
    print(f'{target} · {len(roster)} oyun GLB, {len(roster)} Studio aslı, {len(sums)} dosya')


if __name__=='__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('hedef',type=Path)
    archive(cli.parse_args().hedef)
