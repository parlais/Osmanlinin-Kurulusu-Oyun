"""Codex PNG referanslarını değişiklik yapmadan tek bir sayfaya yerleştir."""
from pathlib import Path
import argparse, base64, json
from hashlib import sha256
from struct import unpack
root=Path(__file__).resolve().parents[1]
cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument('hedef',type=Path)
a=cli.parse_args()
groups=[('Dört yönden','Studio’ya gönderilen dört tam boy çizim.',[
    ('On','Ön'),('Sol','Sol profil'),('Arka','Arka'),('Sag','Sağ profil')]),
    ('Yüz çalışması','Yüzün önden görünümü, tam boy çizimlere kimlik referansı oldu.',[
    ('Yuz','Ön'),('Yuz-Capraz','Çapraz'),('Yuz-Profil','Profil')]),
    ('Tüccarın eşyaları','Kese ve kumaş, gövdeden ayrı modellenmek üzere çizildi.',[
    ('Kese','Deri kese'),('Kumas','Yün dokuma')])]
cards=[]
records=json.loads((root/'Studio/ayse-ana.is.json').read_bytes())['inputs']
for j,(t,cap,items) in enumerate(groups):
    block=[]
    for i,(name,desc) in enumerate(items):
        d=(root/'Codex'/(name+'.png')).read_bytes()
        w,h=unpack('>II',d[16:24]);image=base64.b64encode(d).decode('ascii')
        if j==0:
            slot=['front','left','back','right'][i]
            assert records[slot]['sha256']==sha256(d).hexdigest()
        block.append(f'''<figure><button class="open" data-name="{name}" aria-label="{desc} çizimini büyüt"><img width="{w}" height="{h}" alt="Ayşe Hatun · {desc}" src="data:image/png;base64,{image}"></button>
        <figcaption><b>{desc}</b><span>{w} × {h}</span><a download="{name}.png" aria-label="{desc} çizimini indir" title="PNG indir"><svg viewBox="0 0 24 24"><path d="M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"/></svg></a></figcaption></figure>''')
    cards.append(f'<section class="s{j}"><div class="title"><h2>{t}</h2><p>{cap}</p></div><div class="grid">'+''.join(block)+'</div></section>')
s='''<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ayşe Hatun · Çizimler</title><link rel="icon" href="data:,"><style>
*{box-sizing:border-box}
body{margin:0;background:#faf7ee;color:#123d35;font:15px/1.5 "DejaVu Sans",sans-serif}
header{background:#103e36;color:#fff8e9;border-bottom:3px solid #d3a362}
header>div,main{margin:auto;width:min(1360px,93%)}
header>div,.title,figcaption,button,a,.bar{display:flex;align-items:center}
header>div{padding:24px 0;gap:20px}
header svg{width:54px;color:#dfb06b}
header b{font-size:12px;letter-spacing:.2em;color:#f0cb87}
header p{margin-left:auto;text-align:right;color:#f4dec0}
h1,h2,p,figure{margin:0}h1{font:normal 42px/1.07 Georgia,serif;letter-spacing:-.04em;margin-top:3px}
h2{font:normal 30px/1.2 Georgia,serif;letter-spacing:-.025em}
.title{justify-content:space-between;gap:18px;flex-wrap:wrap;padding:26px 0 16px}
.title p{font-size:14px;color:#495a50}
.grid{display:grid;gap:15px;grid-template-columns:repeat(4,minmax(0,1fr))}
.s1 .grid{grid-template-columns:repeat(3,minmax(0,1fr))}
.s2 .grid{grid-template-columns:1fr 1fr}
.s2 figure{display:grid;grid-template-columns:55% 1fr;align-items:center}
.s2 figcaption{flex-direction:column;align-items:center;gap:12px}
.s2 figcaption a{margin:0}
figure{background:#fffdf8;border:1px solid #d9cdb7;border-radius:12px;overflow:hidden}
figcaption{padding:10px 13px;gap:13px}
figcaption b{font:600 19px Georgia,serif}
figcaption span{font-size:12px;color:#6c685e}
figcaption a{margin-left:auto}
button,a{cursor:pointer;justify-content:center;font:inherit;padding:0;border:none;background:transparent;color:inherit}
button:focus-visible,a:focus-visible{outline:3px solid #b67526;outline-offset:-4px}
img{display:block;max-width:100%;height:auto}
svg{stroke:currentColor;fill:none;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}
a,.bar button{width:35px;height:35px;border-radius:50%;background:#eaf0e8}
a svg{width:20px;height:20px}a:hover,.bar button:hover{background:#d8e7d8}.open{cursor:zoom-in;width:100%;background:#e6e5e2}
footer{padding:26px 0 35px;color:#43564e;font-size:14px}
dialog{background:#fffdf8;border:none;padding:0;max-width:96vw;max-height:98dvh;color:inherit;border-radius:13px}
dialog::backdrop{background:#0b231de3}
dialog img{object-fit:contain;max-height:calc(96dvh - 68px);width:auto;max-width:96vw;margin:auto}
.bar{justify-content:space-between;gap:14px;padding:10px 14px}.bar button{font-size:22px}.bar b{font:600 18px Georgia,serif;margin-right:auto}
@media(max-width:1080px){figcaption{gap:6px;padding:10px}figcaption b{font-size:17px}.grid{gap:10px}}
@media(max-width:930px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.s1 .grid{grid-template-columns:repeat(3,minmax(0,1fr))}.s2 figure{display:block}.s2 figcaption{flex-direction:row}.s2 figcaption a{margin-left:auto}header p{font-size:13px}.title{align-items:start;gap:5px;flex-direction:column}}
@media(max-width:740px){.s1 .grid{grid-template-columns:1fr 1fr}.s1 figure:first-child{grid-column:1/-1}header p,figcaption span{display:none}header>div{gap:12px;padding:16px 0}header b{font-size:10px}h1{font-size:34px}h2{font-size:25px}header svg{width:40px}figcaption,.s2 figcaption{gap:3px;padding:7px 8px}figcaption b{font-size:16px}.title p,footer{font-size:13px}.grid{gap:8px}.bar{gap:7px}a,.bar button{width:31px;height:31px}}
@media(max-width:383px){figcaption b{font-size:14px}.bar b{font-size:15px}.bar{padding:10px}h1{font-size:30px}.s2 figcaption{gap:2px}}
</style></head><body><header><div><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2 30.4 8.4 39.6 8.4 39.6 17.6 46 24 39.6 30.4 39.6 39.6 30.4 39.6 24 46 17.6 39.6 8.4 39.6 8.4 30.4 2 24 8.4 17.6 8.4 8.4 17.6 8.4 Z"/><path d="M24 8 28 20 40 24 28 28 24 40 20 28 8 24 20 20Z M13 13 24 18 35 13 30 24 35 35 24 30 13 35 18 24Z"/></svg><div><b>BEYLİKTEN CİHANA</b><h1>Ayşe Hatun</h1></div><p>K31 &nbsp;·&nbsp; Tüccar<br>Codex çizimleri</p></div></header><main>'''+''.join(cards)+'''
<footer>Çizimlere dokunarak büyütebilir, oklarla gezinebilir ve özgün PNG dosyalarını indirebilirsin. Yönler Ayşe’nin kendi sağına ve soluna göre adlandırıldı.</footer></main>
<dialog id="box"><div class="bar"><b id="title"></b><button id="prev" aria-label="Önceki">‹</button><button id="next" aria-label="Sonraki">›</button><button id="close" aria-label="Kapat">×</button></div><img id="photo" alt=""></dialog>
<script>
const find=i=>document.getElementById(i),all=[...document.querySelectorAll('figure')],box=find('box');let current=0
function view(i){current=(i+all.length)%all.length;const row=all[current],src=row.querySelector('img');find('photo').src=src.src;find('photo').alt=src.alt;find('title').textContent=row.querySelector('b').textContent+' · '+(current+1)+'/'+all.length;if(!box.open)box.showModal()}
all.forEach((row,i)=>{row.querySelector('button').onclick=()=>view(i);row.querySelector('a').href=row.querySelector('img').src})
find('prev').onclick=()=>view(current-1);find('next').onclick=()=>view(current+1);find('close').onclick=()=>box.close()
box.onkeydown=e=>{if(e.key==='ArrowLeft')view(current-1);if(e.key==='ArrowRight')view(current+1)}
box.onclick=e=>{if(e.target===box)box.close()}
</script></body></html>'''
a.hedef.write_text(s)
print(a.hedef,a.hedef.stat().st_size)
