"""Karakter kayıtlarını doğrula ve okunabilir tabloya dönüştür. Yalnızca standart kütüphane."""
from collections import Counter
from pathlib import Path
from statistics import median, mean
from decimal import Decimal, ROUND_HALF_UP
import argparse
import csv
import json
import os
import re
from kiyas import page

HERE=Path(__file__).resolve().parent
CODES=['K%02d'%n for n in range(1,43)]
AREAS={'yuz':'Yüz','bas':'Başparmak','uc':'Diğer parmak uçları'}
VIEWS={'on':'Önden','capraz':'Çapraz','R':'Sağ el','L':'Sol el'}
NUMBERS=('p50','p95','p99')
SHA=re.compile('[a-f0-9]{64}')


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def tr(x):
    if isinstance(x,int):
        return format(x,',d').replace(',','.')
    val=Decimal(str(round(x,6))).quantize(Decimal('.001'),rounding=ROUND_HALF_UP)
    return format(val,'.3f').replace('.',',')


def avg(d,views):
    return mean(d['goruntu'][i]['ortalama'] for i in views)


def peak(d,views):
    return max(d['goruntu'][i]['siluetYuzde'] for i in views)


def row_values(d):
    return [d[a]['p95'] for a in AREAS]+[avg(d,('on','capraz')),avg(d,'RL'),peak(d,'RL')]


def validate(d,code):
    hd=d.get('hdSha256','')
    ok=(d['kod']==code and d['surum']==2 and d['kaynakEslesiyor'] is True and
        SHA.fullmatch(hd) and d['ucgen']>0 and d['vertex']>0)
    if d['kaynak']=='bellek':
        ok=ok and d['sha256'] is None
    else:
        ok=ok and d['kaynak'] in ('galeri','önbellek') and SHA.fullmatch(d['sha256'])
    for area in AREAS:
        r=d[area]
        ok=ok and r and 0<r['ornek']<=1300 and r['ucgen']>0 and 0<=r['p50']<=r['p95']<=r['p99']<1000
    for v in VIEWS:
        r=d['goruntu'][v]
        ok=ok and 0<=r['ortalama']<=255 and 0<=r['p98']<=255 and 0<=r['siluetYuzde']<=100
    if not ok:
        raise ValueError('Geçersiz ölçüm '+code)


def matches(d,record):
    return (record is not None and d['hdSha256']==record['hd']['sha256'] and
            d['sha256']==record['hafif']['sha256'] and d['ucgen']==record['hafif']['ucgen'])


def write_csv(path,rows):
    header=['Kod','Ad','Kaynak','Üçgen','Köşe','HD SHA-256','Hafif SHA-256']
    for name in AREAS.values():
        header+=[name+' '+item for item in ('üçgen','örnek','P50 mm','P95 mm','P99 mm')]
    for name in VIEWS.values():
        header+=[name+' '+item for item in ('RGB ortalama','RGB P98','Silüet farkı %')]
    with path.open('w',encoding='utf-8-sig',newline='') as out:
        writer=csv.writer(out,delimiter=';')
        writer.writerow(header)
        for d in rows:
            values=[d[k] for k in ('kod','ad','kaynak','ucgen','vertex','hdSha256','sha256')]
            for area in AREAS:
                r=d[area]
                values+=[r['ucgen'],r['ornek']]+[tr(r[k]) for k in NUMBERS]
            for v in VIEWS:
                values+=[tr(d['goruntu'][v][k]) for k in ('ortalama','p98','siluetYuzde')]
            writer.writerow(values)


def summary(rows,missing,opts):
    total=len(rows)
    sources=Counter(d['kaynak'] for d in rows)
    counts=', '.join(f'{count} {name}' for name,count in sorted(sources.items()))
    text=['# HD ve hafif karakterlerin görüntü karşılaştırması','',
          f'**{total} karakter** için üç yüzey bölgesi ve dört sabit açı karşılaştırıldı. '
          f'Önizleme kaynaklarının dağılımı {counts}.','']
    if total<len(CODES) and not missing:
        text+=['Bu rapor yalnızca seçilen kodları kapsar. Sayısal özet, bu grubun kendi dağılımını gösterir.','']
    if missing:
        text+=['Bu ara ölçümde '+', '.join(missing)+' bekleniyor.','']
    if opts.dizin:
        archive={r['kod']:r for r in read(opts.dizin)['kadro']}
        different=[d['kod'] for d in rows if not matches(d,archive.get(d['kod']))]
        if different:
            if opts.kesin:
                raise ValueError('Teslimle uyuşmayan kayıtlar '+', '.join(different))
            text+=['Mevcut teslim dizinindeki HD ve hafif model özetlerinin ikisi birden '
                   f'{total-len(different)} kayıtta aynı. '+', '.join(different)+
                   ' için aşağıdaki ölçüm ayrı tutulmuştur.','']
        else:
            text+=['Tüm satırların iki SHA-256 özeti ve hafif üçgen sayısı teslim diziniyle eşleşiyor.','']
    if sources['bellek']:
        codes=', '.join(d['kod'] for d in rows if d['kaynak']=='bellek')
        text+=[f'{codes} hafif geometrisi bu ölçüm için güncel üretim koduyla bellekte hesaplandı. '
               'Bu satırlar paket doğrulamasının dışında kalır.','']
    text+=['## Geometri farkı','',
           'P95 değeri, bölgedeki HD örneklerinin %95’inin hafif yüzeye yaklaşık uzaklığının üst sınırıdır. '
           'Ölçü milimetredir. Küçük değer daha yakın bir yüzeyi gösterir.','',
           '| Bölge | Kadro ortancası | En yüksek P95 | Karakter |',
           '|---|---:|---:|---|']
    for a,name in AREAS.items():
        worst=max(rows,key=lambda d:d[a]['p95'])
        med=median(r[a]['p95'] for r in rows)
        text.append(f"| {name} | {tr(med)} | {tr(worst[a]['p95'])} | {worst['kod']} · {worst['ad']} |")
    text+=['','## Görüntü farkı','',
           'Sabit ışıkta iki yüz açısının ve iki elin RGB farkı ayrı ayrı ortalandı. '
           'Her kanal 0–255 aralığındadır. El silüeti sütunu iki eldeki daha büyük farkı gösterir. '
           'Bu yüzdeler yalnızca görünür alanın dış hattıyla ilgilidir.','']
    for a,name in ((3,'Baş'),(4,'Eller'),(5,'El silüeti')):
        worst=max(rows,key=lambda r:row_values(r)[a])
        med=median(row_values(r)[a] for r in rows)
        units='%' if a==5 else ''
        text.append(f"- {name} için ortanca {units}{tr(med)}. En yüksek fark {worst['kod']} üzerinde {units}{tr(row_values(worst)[a])}.")
    text+=['','Önden ve çapraz çekimler başlık, saç, sakal ve zırhı da kapsar. '
           'Özellikle miğferlerin zincir örgüsü RGB farkını artırabilir. '
           'Yakın plandaki parmak uçlarında hafif ağın düz kenarları daha belirgindir. '
           'Sabit pozdan alınan bu sayılar animasyon veya anatomiyi doğrulamaz.']
    by_code={d['kod']:d for d in rows}
    history=read(HERE/'Onceki.json')
    changed=[code for code,b in history.items() if code in by_code and by_code[code]['ucgen']!=b['ucgen']]
    if changed:
        text+=['','## Kürklü giysilerde önceki ve güncel sadeleştirme','',
               'Aynı ölçüm alanlarında, önceki sürümün kayıtlarıyla güncel değerler eşleştirildi. '
               'Okun solunda eski, sağında güncel değer yer alıyor.','',
               '| Kod | Üçgen | Yüz P95 | Başparmak P95 | Diğer uçlar P95 |',
               '|---|---:|---:|---:|---:|']
        for code in changed:
            old,new=history[code],by_code[code]
            def values(d):
                return [d['ucgen']]+[d[k]['p95'] for k in AREAS]
            pairs=[tr(a)+' → '+tr(b) for a,b in zip(values(old),values(new))]
            text.append('| '+code+' | '+' | '.join(pairs)+' |')
    text+=['','## Karakterler','',
           'Sıra, üç bölgedeki en yüksek P95 değerine göre azalandır. '
           'Bağlantılı karakter kodları ikili karşılaştırma görselini açar. '
           'Üst sırada HD ağ, alt sırada hafif ağ vardır. '
           'İkisinde de aynı küçük doku kullanılmıştır. Soldan sağa yüz, çapraz yüz, sağ el ve sol el görünür.','',
           '| Kod | Karakter | Kaynak | Üçgen | Yüz mm | Başparmak mm | Diğer uçlar mm | Baş RGB | El RGB | El silüeti % |',
           '|---|---|---|---:|---:|---:|---:|---:|---:|---:|']
    for d in sorted(rows,key=lambda r:-max(row_values(r)[:3])):
        code=d['kod']
        image=opts.olcum/(code+'.jpg')
        if image.exists():
            url=Path(os.path.relpath(image,opts.cikti)).as_posix().replace(' ','%20')
            code=f'[{code}]({url})'
        cells=[code,d['ad'],d['kaynak'],tr(d['ucgen'])]+list(map(tr,row_values(d)))
        text.append('| '+' | '.join(cells)+' |')
    text+=['','Tam sayısal döküm [Olcumler.csv](Olcumler.csv) içindedir. '
           'Her bölgenin örnek sayısı, P50, P95, P99, görüntü farkı ve dosya özetleri buradan denetlenebilir.','']
    return '\n'.join(text)


def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--olcum',type=Path,default=HERE/'Olcum')
    cli.add_argument('--cikti',type=Path,default=HERE)
    cli.add_argument('--dizin',type=Path,help='Teslimin dizin.json dosyası')
    cli.add_argument('--kod',nargs='+',choices=CODES,default=CODES,help='Yalnız istenen satırları raporla.')
    cli.add_argument('--kesin',action='store_true',help='Teslimdeki iki özeti ve üçgen sayılarını zorunlu tut.')
    cli.add_argument('--taslak',action='store_true',help='Eksik kodları açıkça belirterek ara rapor ver.')
    opts=cli.parse_args()
    if opts.kesin and (opts.taslak or not opts.dizin):
        cli.error('--kesin için --dizin ile tam ölçüm gerekli.')
    rows=[]
    missing=[]
    for code in sorted(set(opts.kod)):
        path=opts.olcum/(code+'.json')
        if not path.is_file():
            missing.append(code)
            continue
        data=read(path)
        validate(data,code)
        rows.append(data)
    if not rows or (missing and not opts.taslak):
        raise SystemExit('Eksik kayıtlar '+', '.join(missing))
    opts.cikti.mkdir(exist_ok=True,parents=True)
    body=summary(rows,missing,opts)
    write_csv(opts.cikti/'Olcumler.csv',rows)
    (opts.cikti/'Rapor.md').write_text(body,encoding='utf-8')
    page(rows,opts.olcum,opts.cikti)
    print(len(rows),'karakter',dict(Counter(d['kaynak'] for d in rows)),opts.cikti)


if __name__=='__main__':
    main()
