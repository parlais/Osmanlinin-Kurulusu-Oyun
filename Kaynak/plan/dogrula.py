"""Python 3.10+. İçerik dosyaları, iş bağımlılıkları ve paket tutarlılığı."""
import base64
import json
import re
from collections import Counter, defaultdict
from graphlib import TopologicalSorter, CycleError
from pathlib import Path

home = Path(__file__).resolve().parent
project = home.parent.parent
errors = []

def check(ok, message):
    if not ok:
        errors.append(message)

def rows(name, expected, fields):
    data = (home / name).read_text(encoding='utf-8').splitlines()
    result = [line.split('|') for line in data]
    check(len(data) == expected, f'{name} için {expected} kayıt bekleniyor. Bulunan {len(data)}.')
    for index, r in enumerate(result, start=1):
        if not all(s.strip() for s in r) or (len(r) != fields if fields else len(r) < 7):
            raise SystemExit(f'{name} dosyasının {index}. satırında başlık ya da alan eksik.')
    return result

eras = rows('donemler.txt', 11, None)
missions = rows('bolumler.txt', 120, 6)
characters = rows('kadro.txt', 36, 6)
buildings = rows('yapilar.txt', 18, 8)
jobs = rows('tasks.txt', 58, 6)
check([a[0] for a in eras] == '1 2 3 4 F 5 6 7 8 9 10'.split(), 'Hükümdar sırası veya Fetret aralığı hatalı.')
check([a[0] for a in missions] == [f'{e[0]}.{i:02}' for e, n in zip(eras, [12,12,12,10,3,8,12,15,10,8,18]) for i in range(1, n+1)], 'Alt seviye kodu, sayısı ya da sırası hatalı.')
check(len(set(c[0] for c in characters)) == len(characters), 'Aynı isimde birden fazla görevli var.')
check(sum(c[-1]=='Kurgu' for c in characters) == 12, 'Kaynak kaydını veya kurgu sayısını kontrol et.')
check(len(set(c[0] for c in buildings)) == len(buildings), 'Yinelenen bina var.')
check(all(1 <= int(c[2]) <= 10 for c in buildings), 'Bir yapının dönem numarası aralık dışında.')
expected = [dict(id=e[0], name=e[1], dates=e[2], idea=e[3], heroes=e[4], feature=e[5], sources=e[6:],
                 list=[m for m in missions if m[0].split('.')[0] == e[0]]) for e in eras]
check(expected == json.loads((home / 'eras.json').read_text(encoding='utf-8')), 'eras.json güncel değil. make_site.py komutunu çalıştır.')

deneme = ['1.01', '1.09', '1.12', '2.01']
check(set(deneme) <= {m[0] for m in missions}, 'Android denemesi için seçilen dört alt seviye eksik.')
weeks = dict(zip('ABCDEFG', (3, 6, 5, 6, 4, 5, 3)))
byRole, counters, byStage, edges = Counter(), Counter(), defaultdict(Counter), {}
for stage, role, days, name, end, prerequisites in jobs:
    counters[stage] += 1
    code = stage + str(counters[stage])
    check(stage in weeks and int(days) > 0, f'{code} için aşamayı ve süreyi kontrol et.')
    byRole[role] += int(days)
    byStage[stage][role] += int(days)
    edges[code] = {item.strip() for item in prerequisites.split(',')} - {'—'}
for code, prerequisites in edges.items():
    for before in prerequisites:
        check(before in edges and before[0] <= code[0], f'{code} bilinmeyen ya da sonraki bir işe bağlı. {before}')
try:
    list(TopologicalSorter(edges).static_order())
except CycleError as c:
    errors.append('Döngü oluşturan işler ' + ' → '.join(c.args[1]))
for stage, roles in byStage.items():
    for role, days in roles.items():
        check(days <= weeks[stage] * 5, f'{stage} aşamasında {role} için kişi başına süre aşılıyor.')
check(sum(byRole.values()) == 351, 'İş yükü değişmiş. Takvimi ve bütçeyi birlikte gözden geçir.')

art = project / 'Gorsel-Referanslar'
pictures = sorted(art.glob('*.webp'))
ledger = (project / 'Referanslar.md').read_text(encoding='utf-8')
check(len(pictures) == 25, '25 görsel referans bekleniyor.')
scene = home.parent / 'oyun3d'
dynasty = (scene / 'hanedan.js').read_text(encoding='utf-8')
rulers = re.findall(r"\bname:\s*'([^']+)'", dynasty)
check(rulers == [e[1] for e in eras if e[0] != 'F'], 'Hanedan modelleri ile seferdeki hükümdar sırası uyuşmuyor.')
chronology = (scene / 'vakit.js').read_text(encoding='utf-8')
plates = (scene / 'nisan.js').read_text(encoding='utf-8')
records = json.loads((scene / 'cizimler.json').read_text(encoding='utf-8'))
artworks = [p['base']+'.webp' for p in records.values()]
check(len(artworks)==17 and set(artworks).issubset({p.name for p in pictures}), 'Hanedanın çizimlerinden biri eksik.')
studies = Counter(re.findall(r"\{art:'([^']+-yas)'", plates))
check({k:(4 if k in ('fatih-yas','kanuni-yas') else 3) for k in records if k.endswith('-yas')} == studies and sum(studies.values()) == 32, 'Dönem portreleri eksik.')
check(len(re.findall(r'\bt:\[', plates)) == 32, 'Padişahlardan birinin sarık ölçüleri eksik.')
transitions = re.findall(r"^\s*\['([^']+)','([^']+)','(\d+\.\d+)'(?:,\d+)?\]", chronology, re.M)
check(len(transitions) == 32 and len({t[2] for t in transitions}) == 32 and all(t[2] in {m[0] for m in missions} for t in transitions), 'Bir portre eksik ya da alt seviye hatalı.')
check('sarik · katlanmış beyaz tülbent' in (scene/'suret.js').read_text(encoding='utf-8'), 'Sarık modeli eksik.')
for im in pictures:
    check(f'(Gorsel-Referanslar/{im.name})' in ledger, f'{im.name} için referans kaydı eksik.')
for location, name in ((home, 'Beylikten-Cihana.html'), (home.parent / 'oyun3d', 'Sogut-ve-Bursa.html')):
    f = location / name
    if not f.exists():
        f = project / name
    if not f.exists():
        print(f'{name} henüz derlenmemiş. Dosya içeriği atlanıyor.')
        continue
    data = f.read_text(encoding='utf-8')
    check(not re.search(r'<script\s+[^>]*\bsrc=', data, re.I), f'{name} harici betik gerektiriyor.')
    check(chronology in data and plates in data and dynasty in data, f'{name} içindeki hanedan sırası, yüz ölçüleri veya tarihler eski.')
    if f.name == 'Beylikten-Cihana.html':
        for k, rec in records.items():
            if k.endswith('-yas'):
                pic = (art/(rec['base'] + '.webp')).read_bytes()
                check(base64.b64encode(pic).decode('ascii') in data, f'{k} plan görünümüne gömülmemiş.')
        check(json.dumps(expected, ensure_ascii=False) in data, 'Dönem planı güncel değil.')
    else:
        check(dynasty in data, 'Oyundaki hanedan çizim ve model kayıtları güncel değil.')
        for picture in pictures:
            image = base64.b64encode(picture.read_bytes()).decode('ascii')
            check(image in data, f'{picture.name} oyuna gömülmemiş. Oyunu yeniden derle.')
        check('id="modelShelf"' in data and 'id="land3d"' in data, '3B atölye ya da harita eksik.')

viewer = scene / 'Hanedanin-Yillari.html'
if not viewer.is_file():
    viewer = project / viewer.name
if viewer.is_file():
    data = viewer.read_text(encoding='utf-8')
    check('id="pair"' in data and 'id="roster"' in data, 'Karşılaştırma ekranı eksik.')
    for name in artworks:
        image = base64.b64encode((art / name).read_bytes()).decode('ascii')
        check(image in data, f'{name} karşılaştırma ekranına gömülmemiş.')
else:
    print('Hanedanın Yılları henüz derlenmemiş. Karşılaştırma ekranı atlanıyor.')

if errors:
    raise SystemExit('\n'.join(errors))
print(f'{len(missions)} alt seviye, {sum(len(row)-2 for row in missions)} görev, {len(buildings)} yapı, {len(characters)} görevli.')
print(f'{len(jobs)} iş, {sum(byRole.values())} kişi-gün, {sum(weeks.values())} hafta, {len(pictures)} görsel referans.')
print(f'{len(rulers)} padişah, {len(transitions)} dönem görünümü.')
print('İçerik ve görev bağımlılıkları tutarlı. Oynanış ve tarih incelemesi ayrıca gerekir.')
