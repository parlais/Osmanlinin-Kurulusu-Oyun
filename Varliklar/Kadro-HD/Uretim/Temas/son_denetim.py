"""Kadro-HD ilk ölçümünü güncel, diske kurulmuş GLB dosyalarıyla karşılaştır.

python3 -B son_denetim.py <oyun-deposu> <eklem-dizini> <çıktı-dizini>
Gerektiğinde --ilk Karsilastirma.json veya --kod K20 K28 K30 eklenebilir.
Python 3.9+ standart kitaplığı yeterli. Çıktı tam ve kısmi çalışmalarda ayrıdır.
"""
import argparse
import csv
import hashlib
import io
import json
import math
import os
import struct
import tempfile
from collections import Counter
from itertools import combinations_with_replacement
from pathlib import Path

HERE=Path(__file__).resolve().parent
# ilk_denetim.py ile 42 GLB, 84 el ve 71.220 el karesi doğrulandıktan sonraki özet.
FIRST='27d842035de51b1c602008c7d6e39d4522ad10bcb3f4c588bcb4c5e208a3b81c'
CODES=tuple(f'K{i:02d}' for i in range(1,43))
FINGERS=('Thumb','Index','Mid','Ring','Pinky')
PARTS=('Hand',*FINGERS)
PAIRS={'-'.join(pair):pair for pair in combinations_with_replacement(PARTS,2)}
# İlk taramanın zaman çizelgesi. Kişinin dördüncü klibi kadro.json'daki adıyla eşleşmeli.
COMMON={'bind':1,'idle':461,'walk':71,'run':39}
FIELDS=('elKaresi','temasliEl','uzakEl','yalnizKucukEl','temizEl',
        'uzakFarkli','uzakAyni','uzakAvucParmak','uzakAvucIci',
        'kucukFarkli','kucukAyni','kucukAvucParmak','kucukAvucIci',
        'kucukKomsu','kucukUzunKomsu','uzakBasIsaret','uzakBasKivrimi')

def require(cond,msg):
    if not cond:raise ValueError(msg)

def count(v):
    require(type(v) is int and v>=0,'Geçersiz kare sayısı')
    return v

def stamp(s):
    return (s.st_dev,s.st_ino,s.st_size,s.st_mtime_ns,s.st_ctime_ns)

def check_glb(path,expected,watch):
    h=hashlib.sha256()
    with path.open('rb') as f:
        before=stamp(os.fstat(f.fileno()))
        head=f.read(12)
        require(len(head)==12 and struct.unpack('<4sII',head)==(b'glTF',2,before[2]),
                f'Geçersiz GLB başlığı ({path.name})')
        h.update(head)
        for block in iter(lambda:f.read(1024*1024),b''):h.update(block)
        require(before==stamp(os.fstat(f.fileno())),f'Okuma sırasında GLB değişti ({path.name})')
    require(h.hexdigest()==expected,f'Kurulu GLB ile temas ölçüsü SHA-256 uyuşmuyor ({path.name})')
    watch[path]=before

def read(path,watch):
    with path.open('rb') as f:
        before=stamp(os.fstat(f.fileno()))
        raw=f.read()
        require(before==stamp(os.fstat(f.fileno())),f'Okuma sırasında dosya değişti ({path.name})')
    watch[path]=before
    return raw

def baseline(path,watch):
    raw=read(path,watch)
    require(hashlib.sha256(raw).hexdigest()==FIRST,'Başlangıç özetinin SHA-256 değeri beklenenle uyuşmuyor')
    rows={q['kod']:q for q in json.loads(raw)['kadro']}
    require(set(rows)==set(CODES),'İlk kadro eksik')
    return rows

def paircheck(item,n):
    all_=count(item['kare']);far=count(item['uzakKare'])
    require(0<=far<=all_<=n and all_>0 and count(item['tepeKare'])<n,
            'Geçersiz temas aralığı')
    gap=item['bagUzakligiMm']
    require(math.isfinite(gap) and gap>=0 and (not far or gap>=4.9999) and (far or gap<=5.),
            'Mesafe eşiği ile temas sayısı uyuşmuyor')
    return all_,far

def clipcheck(c,n):
    require(count(c['anahtar'])==n,'Klip kare sayısı değişmiş')
    require(set(c['cift'])<=PAIRS.keys() and set(c['bolge'])<=set(PARTS),
            'Bilinmeyen el bölgesi')
    pairs={p:paircheck(item,n) for p,item in c['cift'].items()}
    bounds={'tümü':(count(c['temasliKare']),count(c['uzakKare']))}
    bounds.update({p:paircheck(item,n) for p,item in c['bolge'].items()})
    require(bounds['tümü'][1]<=bounds['tümü'][0]<=n,'Geçersiz toplam')
    for label in ('tümü',*PARTS):
        relevant=[v for pair,v in pairs.items() if label=='tümü' or label in PAIRS[pair]]
        for i,v in enumerate(bounds.get(label,(0,0))):
            require(max((p[i] for p in relevant),default=0)<=v<=sum(p[i] for p in relevant),
                    f'Bölge ile çift kayıtları uyuşmuyor ({label})')
    return pairs

def from_hands(hands,expected):
    require(set(hands)=={'R','L'},'Sağ ve sol el birlikte gerekli')
    total=contact=far=0
    pairs={}
    for side in 'RL':
        clips=hands[side]['klip']
        require(set(clips)==set(expected),f'{side} elinde klip listesi değişmiş')
        for name,n in expected.items():
            c=clips[name]
            vals=clipcheck(c,n)
            if name=='bind':continue
            total+=n;contact+=c['temasliKare'];far+=c['uzakKare']
            for key,(all_,f) in vals.items():
                p=pairs.setdefault(key,dict(kare=0,uzak=0))
                p['kare']+=all_;p['uzak']+=f
    return classify(total,contact,far,pairs),pairs

def classify(total,contact,far,pairs):
    q=Counter(dict.fromkeys(FIELDS,0))
    q.update(elKaresi=total,temasliEl=contact,uzakEl=far,
             yalnizKucukEl=contact-far,temizEl=total-contact)
    for name,v in pairs.items():
        a,b=PAIRS[name]
        f=v['uzak'];local=v['kare']-f
        kind=('AvucIci' if b=='Hand' else 'AvucParmak' if a=='Hand'
              else 'Ayni' if a==b else 'Farkli')
        q['uzak'+kind]+=f;q['kucuk'+kind]+=local
        if kind=='Farkli' and FINGERS.index(b)-FINGERS.index(a)==1:
            q['kucukKomsu']+=local
            if a!='Thumb':q['kucukUzunKomsu']+=local
        if name=='Thumb-Index':q['uzakBasIsaret']+=f
        if name=='Thumb-Thumb':q['uzakBasKivrimi']+=f
    return dict(q)

def compare(code,root,stage,initial,role,watch):
    cfg=json.loads(read(stage/code/'temas.json',watch))
    require(cfg['kod']==code,'Yanlış kişinin ölçümü')
    first=initial['ozet']
    expected=dict(COMMON)
    clips=set(role['clips'])
    other=clips-set(COMMON)
    require(len(other)==1 and clips=={'idle','walk','run',*other},'Kadro hareketleri geçersiz')
    expected[other.pop()]=first['anahtar']//2-(sum(COMMON.values())-1)
    old=classify(first['anahtar'],first['temas'],first['uzak'],initial['cift'])
    new,pairs=from_hands(cfg['eller'],expected)
    require(old['elKaresi']==new['elKaresi'],'Karşılaştırılan süreler farklı')
    path=root/('Ayse-Hatun/GLB/Ayse-Hatun.glb' if code=='K31' else f'Kadro-HD/{code}/{code}.glb')
    check_glb(path,cfg['sha256'],watch)
    return dict(kod=code,ad=role['name'],ilkSha256=initial['sha256'],sonSha256=cfg['sha256'],
                ilkFarkliKemik=len(initial['bagHatasi']),ilk=old,son=new,
                ilkCift=initial['cift'],sonCift=pairs)

def aggregate(rows):
    return {tag:{k:sum(row[tag][k] for row in rows) for k in FIELDS} for tag in ('ilk','son')}

def prepare(repo,stage,initial,codes):
    watch={}
    root=repo/'Varliklar'
    base=baseline(initial,watch)
    roles={q['code']:q for q in json.loads(read(root/'Kadro-HD/kadro.json',watch))}
    require(set(codes)<=set(CODES) and len(set(codes))==len(codes) and codes,'Hatalı veya yinelenen kod')
    absent=[k for k in codes if not (stage/k/'temas.json').is_file()]
    require(not absent,'Temas ölçümü eksik olanlar '+', '.join(absent))
    rows=[]
    for code in sorted(codes):
        try:rows.append(compare(code,root,stage,base[code],roles[code],watch))
        except (KeyError,TypeError,ValueError,OSError,OverflowError) as err:
            raise ValueError(f'{code} — {err}') from err
    for path,before in watch.items():
        require(before==stamp(path.stat()),'Ölçüm sırasında dosya değişti, tekrar çalıştırın ('+path.name+')')
    return dict(kapsam='tam' if len(rows)==42 else 'kısmi',kisi=len(rows),esikMm=5,
            ilkOzetSha256=FIRST,toplam=aggregate(rows),kadro=rows)

def fmt(n):return f'{n:,}'.replace(',','.')

def markdown(data):
    n=data['kisi']
    first,last=(data['toplam'][k] for k in ('ilk','son'))
    title='El hareketleri' if n==42 else 'El hareketleri • kısmi inceleme'
    lines=['# '+title,'',f"{n} karakterin dört hareketinde {fmt(last['elKaresi'])} el karesi incelendi. "
           'Her son ölçümün SHA-256 değeri kurulu modelle eşleşti. Sabit duruş toplamların dışında tutuldu.','',
           'Kesişen noktalar başlangıçta en az 5 mm ayrıysa temas uzak sayıldı. '
           'Her el bir karede yalnız bir kez sayılır.','',
           '| El karesi | İlk | Son |','|---|---:|---:|']
    def row(label,k):return f'| {label} | {fmt(first[k])} | {fmt(last[k])} |'
    lines += [row('Uzak temas','uzakEl'),row('Yalnız küçük temas','yalnizKucukEl'),row('Temas yok','temizEl'),'',
              'Aşağıda her bölge çifti el başına bir karede bir kez sayılır. '
              'Aynı karede birkaç çift kesişebilir.','',
              '| Bölge çiftleri | İlk | Son |','|---|---:|---:|',
              row('Farklı parmaklar, uzak','uzakFarkli'),
              row('Aynı parmak, uzak','uzakAyni'),
              row('Avuç ile parmak, uzak','uzakAvucParmak'),
              row('Avuç içinde, uzak','uzakAvucIci'),
              row('Komşu parmaklar, yalnız küçük','kucukKomsu'),'',
              'Komşular baş–işaret, işaret–orta, orta–yüzük ve yüzük–serçe çiftleridir. '
              'Küçük temas o çiftte 5 mm eşiğinin altında kalır.']
    remaining=sorted(((r['kod'],r['son']['uzakEl']) for r in data['kadro'] if r['son']['uzakEl']),
                     key=lambda v:(-v[1],v[0]))
    if remaining:
        lines+=['','Son ölçümde uzak temas görülen modeller '+', '.join(f'{k} ({fmt(f)})' for k,f in remaining)+'.']
    elif n!=42:lines+=['','Bu inceleme '+', '.join(r['kod'] for r in data['kadro'])+' ile sınırlı.']
    return '\n'.join(lines)+'\n'

def csv_text(data):
    fp=io.StringIO(newline='')
    w=csv.writer(fp)
    fixed=('kod','ad','ilkSha256','sonSha256','ilkFarkliKemik')
    w.writerow([*fixed,*[tag+'_'+k for k in FIELDS for tag in ('ilk','son')]])
    for row in data['kadro']:
        w.writerow([*(row[k] for k in fixed),*(row[tag][k] for k in FIELDS for tag in ('ilk','son'))])
    return fp.getvalue()

def write_report(data,out):
    stem='Temas' if data['kapsam']=='tam' else 'Temas-Kismi'
    files={'json':json.dumps(data,indent=2,ensure_ascii=False,allow_nan=False)+'\n',
           'csv':csv_text(data),'md':markdown(data)}
    out.mkdir(parents=True,exist_ok=True)
    for ext,text in files.items():
        with tempfile.NamedTemporaryFile(dir=out,delete=False) as f:
            f.write(text.encode('utf-8'))
        os.replace(f.name,out/(stem+'.'+ext))
    return out/(stem+'.md')

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('repo',type=Path)
    ap.add_argument('eklem',type=Path)
    ap.add_argument('cikti',type=Path)
    ap.add_argument('--ilk',type=Path,default=HERE/'Karsilastirma.json')
    ap.add_argument('--kod',nargs='+',choices=CODES,default=CODES)
    opts=ap.parse_args()
    try:
        data=prepare(opts.repo,opts.eklem,opts.ilk,opts.kod)
        file=write_report(data,opts.cikti)
        print(data['kisi'],'model doğrulandı.',file)
    except (ValueError,OSError,TypeError,KeyError) as e:ap.exit(1,'Denetim tamamlanamadı. '+str(e)+'\n')
if __name__=='__main__':main()
