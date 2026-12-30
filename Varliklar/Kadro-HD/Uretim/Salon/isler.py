"""Karakter makbuzlarından çevrimdışı üretim raporu oluştur.

python3 isler.py <depo> <teslim-kadro-hd> <çıktı-dizini>
"""
from argparse import ArgumentParser
from datetime import datetime, timedelta, timezone
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import os
import re

TR = timezone(timedelta(hours=3))
CODES = [f'K{i:02d}' for i in range(1, 43)]
ANGLES = ('On', 'Sol', 'Arka', 'Sag', 'Yuz', 'Yuz-Capraz', 'Yuz-Profil')
MOTION = dict(idle='Bekleme', walk='Yürüme', run='Koşma', greet_01='Selam', greet_02='Selam',
              greet_03='Selam', greet_04='Selam', agree='Onay', bow='Eğilme', wait='Bekleyiş',
              look_around='Bakınma', standing_relax='Dinlenme', wave_goodbye_01='El sallama',
              wave_goodbye_02='Veda')
OK, WAIT, CHECK = 'Hazır', 'Bekliyor', 'İncele'
OPEN = {'Gönderildi', 'Sırada', 'İşleniyor'}
LABELS = {
    'success': OK,
    **dict.fromkeys(('submit', 'submitted', 'created', 'admitting', 'accept'), 'Gönderildi'),
    **dict.fromkeys(('waiting', 'queued', 'queue', 'pending'), 'Sırada'),
    **dict.fromkeys(('running', 'working', 'processing', 'in_progress'), 'İşleniyor'),
    **dict.fromkeys(('failed', 'fail', 'error', 'expired', 'expire', 'timeout', 'banned'), 'Başarısız'),
    **dict.fromkeys(('cancel', 'canceled', 'cancelled'), 'İptal'),
}


def read(path):
    try:
        return json.loads(path.read_bytes())
    except FileNotFoundError:
        return None


def instant(text):
    """Saat dilimsiz veya geçersiz bir kaydı zaman çizelgesine katma."""
    if not isinstance(text, str):
        return None
    try:
        value = datetime.fromisoformat(text.removesuffix('Z') + ('+00:00' if text.endswith('Z') else ''))
        if value.tzinfo is not None:
            return value.astimezone(TR).isoformat(timespec='milliseconds')
    except (ValueError, OverflowError):
        pass
    return None


def receipt(doc, op):
    if doc is None:
        return WAIT
    if not isinstance(doc, dict) or not doc or any(doc.get(i, op) != op for i in ('op', 'task_type')):
        return CHECK
    return LABELS.get(str(doc.get('status')).lower(), CHECK)


def exported(doc, proof):
    state = receipt(doc, 'export_model')
    if state != OK:
        return state
    if proof is None:
        return 'İndirilecek'
    if not isinstance(proof, dict) or not isinstance(proof.get('bytes'), int) or proof['bytes'] <= 0:
        return CHECK
    # Makbuzdaki kimlik ve doğrulama bilgileri rapora aktarılmaz.
    if not re.fullmatch('[0-9a-f]{64}', str(proof.get('sha256'))):
        return CHECK
    for key in ('task_id', 'export_id'):
        if not doc.get(key) or doc[key] != proof.get(key):
            return CHECK
    return OK


def person(role, base, shipped, gallery, drawings):
    k, name, clips = role['code'], role['name'], role['clips']
    if not re.fullmatch(r"[^\W\d_]+(?:[ '’.-][^\W\d_]+)*", name) or len(name) > 75:
        raise ValueError(k + ' karakter adı geçersiz')
    if len(set(clips)) != 4 or len(clips) != 4 or not set(clips) <= MOTION.keys():
        raise ValueError(k + ' için dört hareket gerekli')
    pilot = k == 'K31'
    folder = base/'Ayse-Hatun' if pilot else base/'Kadro-HD'/k
    studio = folder/'Studio'

    def path(tag, suffix='.is.json'):
        return studio/(('ayse-' if pilot else '') + tag + suffix)

    def doc(tag):
        return read(path(tag))

    # Yalnız beklenen dokuz işlemi oku. Eşya ve deneme makbuzları sayılmaz.
    model = doc('ana')
    raw = 'hd' if pilot else 'ham'
    hd, rig = doc(raw), doc('rig')
    main = receipt(model, 'multiview_to_model')
    imported = receipt(doc('girdi'), 'import_model')
    skeleton = receipt(doc('iskelet'), 'rig_model')
    moves = {MOTION[c]: receipt(doc(('' if pilot else 'anim-') + c.replace('_', '-')), 'retarget_model')
             for c in clips}
    first = exported(hd, read(path(raw, '.json')))
    last = exported(rig, read(path('rig', '.json')))
    stages = [main, first, imported, skeleton, *moves.values(), last]
    active = sum(stage in OPEN for stage in stages)
    failed = any(stage in (CHECK, 'Başarısız', 'İptal') for stage in stages)
    if failed:
        phase = 'Kayıt kontrolü'
    elif main != OK:
        phase = 'Ana model' if main != WAIT else 'Başlamadı'
    elif first != OK:
        phase = 'HD aktarımı'
    elif imported != OK:
        phase = 'İskelet hazırlığı'
    elif skeleton != OK:
        phase = 'İskelet'
    elif any(m != OK for m in moves.values()):
        phase = 'Hareketler'
    elif last != OK:
        phase = 'Hareketli GLB'
    else:
        phase = 'Galeride' if k in shipped else 'Galeriye aktarım'
    begin = instant(model.get('create_time')) if isinstance(model, dict) else None
    end = instant(model.get('finish_time')) if main == OK else None
    count = sum((folder/'Codex'/(n+'.png')).is_file() for n in ANGLES)
    return dict(kod=k, ad=name, cizim=count, cizimBaglantisi=drawings and count == 7,
                anaHD=main, baslangic=begin, bitis=end, iskeletGirdisi=imported,
                iskelet=skeleton, hareketler=moves, hareketSayisi=list(moves.values()).count(OK),
                govdeGLB=first, hareketliGLB=last, aktarimSayisi=[first, last].count(OK),
                galeride=k in shipped, galeriBaglantisi=gallery and k in shipped,
                asama=phase, acikIslem=active, incele=failed)


def collect(repo, delivery):
    base = repo/'Varliklar'
    roles = read(base/'Kadro-HD/kadro.json')
    if not roles or sorted(r['code'] for r in roles) != CODES:
        raise ValueError('K01–K42 kadrosu gerekli')
    index = read(delivery/'dizin.json')
    if index is None:
        raise ValueError('Teslim dizininde dizin.json gerekli')
    shipped = [r['kod'] for r in index['kadro']]
    if len(shipped) != len(set(shipped)) or not set(shipped) <= set(CODES):
        raise ValueError('Teslim kadrosu tutarsız')
    gallery, drawings = (delivery/'Kadro.html').is_file(), (delivery/'Cizimler.html').is_file()
    return [person(role, base, set(shipped), gallery, drawings)
            for role in sorted(roles, key=lambda r: r['code'])]


def timeline(rows):
    # [başlangıç, bitiş) aralıkları. Aynı andaki bitişleri önce çıkart.
    events = {}
    measured = 0
    for r in rows:
        a, b = r['baslangic'], r['bitis']
        if r['anaHD'] != OK or not (a and b and a < b):
            continue
        events.setdefault(a, [set(), set()])[1].add(r['kod'])
        events.setdefault(b, [set(), set()])[0].add(r['kod'])
        measured += 1
    active, intervals = set(), []
    times = sorted(events)
    for a, b in zip(times, times[1:]):
        stop, start = events[a]
        active.difference_update(stop)
        active.update(start)
        intervals.append(dict(baslangic=a, bitis=b, kodlar=sorted(active)))
    peak = max((len(i['kodlar']) for i in intervals), default=0)
    return dict(olculen=measured, enCok=peak, araliklar=intervals)


def report(rows):
    totals = dict(kisi=len(rows), cizim=sum(r['cizim'] for r in rows),
                  anaHD=sum(r['anaHD'] == OK for r in rows),
                  iskelet=sum(r['iskelet'] == OK for r in rows),
                  hareket=sum(r['hareketSayisi'] for r in rows),
                  glb=sum(r['aktarimSayisi'] == 2 for r in rows),
                  galeride=sum(r['galeride'] for r in rows),
                  acikIslem=sum(r['acikIslem'] for r in rows),
                  aktifKisi=sum(bool(r['acikIslem']) for r in rows),
                  bekleyen=sum(not r['galeride'] and not r['acikIslem'] for r in rows),
                  incele=sum(r['incele'] for r in rows))
    return dict(kayitZamani=datetime.now(TR).isoformat(timespec='seconds'),
                ozet=totals, esZamanlilik=timeline(rows), kadro=rows)


def publish(folder, files):
    folder.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=folder, prefix='.uretim-') as tmp:
        work = Path(tmp)
        for name, raw in files.items():
            target = folder/name
            if target.is_symlink() or (target.exists() and not target.is_file()):
                raise ValueError('Beklenmeyen çıktı yolu ' + name)
            with (work/name).open('xb') as f:
                f.write(raw)
                f.flush()
                os.fsync(f.fileno())
            if target.exists():
                os.link(target, work/(name+'.once'))
        done = []
        try:
            for name in files:
                os.replace(work/name, folder/name)
                done.append(name)
            if any((folder/name).read_bytes() != raw for name, raw in files.items()):
                raise ValueError('Rapor denetimi')
        except BaseException:
            for name in reversed(done):
                old = work/(name+'.once')
                if old.exists():
                    os.replace(old, folder/name)
                else:
                    os.replace(folder/name, work/name)
            raise


def main():
    p = ArgumentParser(description=__doc__)
    p.add_argument('repo', type=Path)
    p.add_argument('teslim', type=Path)
    p.add_argument('cikti', type=Path)
    opt = p.parse_args()
    for _ in range(4):
        try:
            rows = collect(opt.repo, opt.teslim)
            if rows == collect(opt.repo, opt.teslim):
                break
        except json.JSONDecodeError:
            continue
    else:
        raise ValueError('Kayıtlar değişti. Rapor yeniden oluşturulmalı.')
    data = report(rows)
    raw = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
    template = Path(__file__).with_name('isler.html').read_text('utf-8')
    if template.count('@@VERI@@') != 1:
        raise ValueError('Şablon veri yuvası bulunamadı')
    page = template.replace('@@VERI@@', raw.replace('<', r'\u003c'))
    publish(opt.cikti, {'Uretim.json': (raw+'\n').encode(), 'Uretim.html': page.encode()})
    print(len(rows), 'kişi,', data['ozet']['acikIslem'], 'açık işlem,',
          data['ozet']['galeride'], 'galeride, aynı anda en çok',
          data['esZamanlilik']['enCok'], 'ana model')


if __name__ == '__main__':
    main()
