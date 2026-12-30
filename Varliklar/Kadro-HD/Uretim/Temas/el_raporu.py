"""Temas.json sonuçlarını çevrimdışı, Türkçe el denetimi sayfasına çevir.
python3 -B el_raporu.py Temas.json Denetim/Eller.html
Üst dizinde Kadro.html ve isteğe bağlı aynı dizinde K29-Karsilastirma.jpg bulunabilir.
"""
import argparse
import json
import os
import re
import tempfile
from html import escape
from itertools import combinations_with_replacement
from pathlib import Path

STAGES=('ilk','son')
NAMES={'Hand':'Avuç','Thumb':'Başparmak','Index':'İşaret','Mid':'Orta','Ring':'Yüzük','Pinky':'Serçe'}
PAIRS={'-'.join(p):p for p in combinations_with_replacement(NAMES,2)}
CATEGORIES={'Farkli':'Farklı parmaklar','Ayni':'Aynı parmak','AvucParmak':'Avuç ve parmak','AvucIci':'Avuç içi'}
CHART=(('uzakEl','Uzak','far'),('yalnizKucukEl','Yalnız yerel','local'),('temizEl','Temassız','clear'))
LINK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>'
ARROW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>'
DOWN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
BADGE='<svg aria-hidden="true" viewBox="0 0 48 48"><path d="M24 2 30.4 8.4H39.6V17.6L46 24 39.6 30.4V39.6H30.4L24 46 17.6 39.6H8.4V30.4L2 24 8.4 17.6V8.4H17.6Z"/><path d="m24 8 4 12 12 4-12 4-4 12-4-12-12-4 12-4z"/><path d="M15 15 24 19 33 15 29 24 33 33 24 29 15 33 19 24Z"/></svg>'

def fmt(n):return f'{n:,}'.replace(',','.')

def check(ok,msg):
    if not ok:raise ValueError(msg)

def validate(data):
    rows=data['kadro']
    codes={r['kod'] for r in rows}
    n=len(rows)
    check(0<n<=42 and data['kisi']==n==len(codes) and codes<={f'K{i:02}' for i in range(1,43)},'Kadro sayısı veya kodlar tutarsız')
    check(data['kapsam']==('tam' if n==42 else 'kısmi') and data['esikMm']==5,'Kapsam veya eşik hatalı')
    for r in rows:
        k=r['kod']
        check(type(r['ad']) is str and r['ad'].strip(),k+' adı eksik')
        check(r['ilk']['elKaresi']==r['son']['elKaresi']>0,k+' süreleri uyuşmuyor')
        for stage in STAGES:
            check(re.fullmatch('[0-9a-f]{64}',r[stage+'Sha256']),k+' model özeti eksik')
            v=r[stage]
            check(all(type(x) is int and x>=0 for x in v.values()),k+' sayı geçersiz')
            check(sum(v[x] for x,_,_ in CHART)==v['elKaresi'] and v['temasliEl']==v['uzakEl']+v['yalnizKucukEl'],k+' el kareleri tutarsız')
            by={p+c:0 for p in ('uzak','kucuk') for c in CATEGORIES}
            adjacent=0
            for pair,d in r[stage+'Cift'].items():
                a,b=PAIRS[pair]
                far=d['uzak'];num=d['kare']
                check(type(far) is int and type(num) is int and 0<=far<=num<=v['temasliEl'] and far<=v['uzakEl'],k+' bölge sayımı hatalı')
                group=('AvucIci' if b=='Hand' else 'AvucParmak' if a=='Hand' else 'Ayni' if a==b else 'Farkli')
                by['uzak'+group]+=far;by['kucuk'+group]+=num-far
                if group=='Farkli' and list(NAMES).index(b)==list(NAMES).index(a)+1:adjacent+=num-far
            check(adjacent==v['kucukKomsu'] and all(v[q]==x for q,x in by.items()),k+' çiftler tutarsız')
    for stage in STAGES:
        for q,v in data['toplam'][stage].items():
            check(sum(r[stage][q] for r in rows)==v and type(v) is int,'Genel toplam tutarsız')

def chart(total):
    cells=[]
    for stage,caption in zip(STAGES,('Önce','Sonra')):
        v=total[stage]
        track=''.join(f'<span class="{color}" style="flex-grow:{v[name]}"></span>' for name,_,color in CHART if v[name])
        counts=''.join(f'<div class="count"><dt><i class="disc {color}"></i>{title}</dt><dd>{fmt(v[name])}</dd></div>' for name,title,color in CHART)
        cells.append(f'<div class="stage"><div class="bars"><strong>{caption}</strong><div class="track" aria-hidden="true">{track}</div></div><dl>{counts}</dl></div>')
    return ''.join(cells)

def pair_title(pair):
    a,b=PAIRS[pair]
    if a==b:return ('Avuç içi' if a=='Hand' else NAMES[a]+' kıvrımı')
    return NAMES[a]+' – '+NAMES[b]

def pair_table(row,detail=False):
    rows=[]
    if detail:
        for pair in PAIRS:
            a,b=(row[q+'Cift'].get(pair,{}) for q in STAGES)
            if not a and not b:continue
            f=a.get('uzak',0);g=b.get('uzak',0)
            rows.append((pair_title(pair),[f,g,a.get('kare',0)-f,b.get('kare',0)-g]))
        title=escape(row['ad'])+' için bölge çiftleri'
    else:
        rows=[(label,[row[q][prefix+c] for prefix in ('uzak','kucuk') for q in STAGES]) for c,label in CATEGORIES.items()]
        title='Kadro genelinde bölge çiftleri'
    if not rows:return '<p>Her iki ölçümde de kesişim görülmedi.</p>'
    body=''.join('<tr><th scope="row">'+label+'</th>'+''.join(f'<td>{fmt(x)}</td>' for x in values)+'</tr>' for label,values in rows)
    return (f'<table aria-label="{title}"><thead><tr><th scope="col" rowspan="2">Bölge</th>'
            '<th scope="colgroup" colspan="2" class="amber">Uzak</th>'
            '<th scope="colgroup" colspan="2" class="ochre">Yerel</th></tr>'
            '<tr><th scope="col">Önce</th><th scope="col">Sonra</th>'
            '<th scope="col">Önce</th><th scope="col">Sonra</th></tr></thead>'
            '<tbody>'+body+'</tbody></table>')

def person(r,example):
    k=r['kod'];name=escape(r['ad']);a,b=r['ilk'],r['son']
    target='../Kadro.html#'+k+'/move'
    stats=''.join(f'<div class="stat"><span class="mini">{label}</span>'
                  f'<span class="value"><span class="old">{fmt(a[key])}</span>'
                  f'{ARROW}<b class="{"alert" if key=="uzakEl" and b[key] else ""}">{fmt(b[key])}</b></span></div>'
                  for key,label,_ in CHART)
    example_link=('<a class="sample" href="K29-Karsilastirma.jpg">Yakın planda karşılaştır '+LINK+'</a>'
                  if k=='K29' and example else '')
    return f'''<article id="{k}" data-away="{b['uzakEl']}" data-local="{b['yalnizKucukEl']}" data-next="{b['kucukKomsu']}">
<div class="core grid"><div class="person"><a class="model" href="{target}" aria-label="{k} {name} modelini galeride aç"><span class="code">{k}</span><span class="actor">{name} {LINK}</span></a><span class="amt">{fmt(a['elKaresi'])} el karesi</span></div>{stats}</div>
<details class="detail"><summary aria-label="{name} için bölge çiftleri"><span>Çiftler</span>{DOWN}</summary>
<div class="breakdown"><div><h3>{name}</h3><p>Önce ve sonra aynı hareketlerdeki bölge çiftleri sayıldı. Bir el karesi birkaç satırda yer alabilir.</p>{example_link}</div>
{pair_table(r,True)}</div></details></article>'''

def make(data,example):
    validate(data)
    n=data['kisi']
    total=data['toplam']
    status='KADRO DENETİMİ' if n==42 else 'KISMİ DENETİM'
    scope='42 karakter' if n==42 else f'{n} / 42 karakter'
    keys=fmt(total['son']['elKaresi'])
    caption=('<a class="sample" href="K29-Karsilastirma.jpg">Hürrem Sultan’ı karşılaştır '+LINK+'</a>'
             if example and any(r['kod']=='K29' for r in data['kadro']) else '')
    actors=''.join(person(r,example) for r in sorted(data['kadro'],key=lambda r:r['kod']))
    titles=''.join(f'<span><i class="disc {color}"></i>{label}</span>' for _,label,color in CHART)
    return f'''<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#103f37">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>El hareketleri · Beylikten Cihana</title><style>{CSS}</style></head>
<body><header><div class="wrap"><div class="brand">{BADGE}Beylikten Cihana</div>
<a class="gallery" href="../Kadro.html">Kadro {ARROW}</a></div></header>
<main><div class="intro"><div><div class="tag">{status}</div><h1>El hareketleri</h1></div>
<p class="scope"><b>{scope}</b><span>4 hareket</span><span>{keys} el karesi</span></p></div>
<div class="overview"><section class="summary">
<h2>El kareleri</h2><p class="lede">İki el ayrı sayılır. Her el bir karede yalnız bir gruba girer.</p>
{chart(total)}</section>
<section class="pairs"><h2>Bölge çiftleri</h2><p class="lede">Bir karede birden fazla çift kesişebilir.</p>
{pair_table(total)}<p class="adj">Komşu parmaklardaki yerel temaslar <strong>{fmt(total['ilk']['kucukKomsu'])} {ARROW} {fmt(total['son']['kucukKomsu'])}</strong></p></section></div>
<section class="method"><details><summary>{DOWN} <span><b>5 mm ölçütü</b> <span class="hint">Başlangıçta en az 5 mm ayrık noktalar uzak sayılır</span></span></summary>
<div class="explain"><p><b>Uzak</b> grubunda, başlangıçta birbirinden en az 5 mm ayrı olan iki yüzey noktası hareket sırasında kesişir. Bu mesafe kesişmenin derinliğini göstermez.</p>
<p><b>Yalnız yerel</b> grubunda kesişen tüm noktalar başlangıçta 5 mm’den daha yakındır. Küçük yüzey kıvrımları bu gruba girebilir. <b>Temassız</b> karelerde kesişim saptanmadı.</p>
<p><b>Bölge çiftlerinde</b> aynı çift bir el karesinde bir kez sayılır. Uzak kesişim varsa öncelik bu gruptadır. Komşu parmaklar başparmak–işaret, işaret–orta, orta–yüzük ve yüzük–serçedir.</p>
</div></details>{caption}</section>
<section class="list"><div class="tools"><h2>Karakterler <span id="count" aria-live="polite">{n}</span></h2>
<div class="fields" hidden><label class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.7"/><path d="m15 15 6 6"/></svg><input type="search" id="q" aria-label="Ad veya kod ara" placeholder="Ad ya da kod" autocomplete="off" spellcheck="false"></label>
<select aria-label="Son ölçümdeki temaslara göre süz" id="filter"><option value="all">Son ölçüm · Tümü</option><option value="away">Uzak kesişim</option><option value="local">Yalnız yerel</option><option value="next">Yerel · komşu</option><option value="clean">Tümü temassız</option></select></div></div>
<div class="people"><div class="head grid"><span>Model</span>{titles}<span>Önce {ARROW} Sonra</span></div>
<div id="rows">{actors}</div><div id="empty" hidden><p>Eşleşme bulunamadı.</p><button type="button" id="clear">Tümünü göster</button></div></div></section>
<footer>İlk ve güncel HD modellerin aynı hareket kareleri karşılaştırıldı. Sabit başlangıç duruşu toplamlara katılmadı.</footer>
</main><script>{JS}</script></body></html>
'''

def write(source,target):
    check(target.suffix.lower()=='.html','Çıktı bir HTML dosyası olmalı')
    data=json.loads(source.read_bytes())
    text=make(data,(target.parent/'K29-Karsilastirma.jpg').is_file())
    target.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=target.parent,delete=False) as f:
        f.write(text.encode('utf-8'))
    os.replace(f.name,target)
    print(data['kisi'],'karakter.',target)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('temas',type=Path)
    p.add_argument('cikti',type=Path)
    args=p.parse_args()
    try:write(args.temas,args.cikti)
    except (OSError,TypeError,KeyError,ValueError) as exc:p.exit(1,'Rapor oluşturulamadı. '+str(exc)+'\n')

CSS=r"""
*{box-sizing:border-box}
:root{--paper:#faf7f0;--sheet:#fffdf8;--ink:#103f37;--forest:#092f29;--muted:#526660;--brass:#dca45b;--line:#dcd4c3;--rule:#e9e4d8;--rust:#954125;--serif:Georgia,"P052",serif}
body{margin:0;background:var(--paper);color:var(--ink);font:14px/1.45 system-ui,"Segoe UI",sans-serif;font-variant-numeric:tabular-nums}
[hidden]{display:none!important}
h1,h2,h3,p,dl,dt,dd{margin:0}
a,input,button,select{color:inherit;font:inherit}
a,summary,button,select{touch-action:manipulation;cursor:pointer}
summary{list-style:none}summary::-webkit-details-marker{display:none}
a{color:inherit;text-decoration:none}
a:hover,summary:hover,button:hover{color:var(--rust)}
:focus-visible,.search:focus-within{outline:3px solid #be6b2c;outline-offset:3px}
svg{height:18px;width:18px;stroke:currentColor;stroke-width:1.7;fill:none;stroke-linejoin:round;stroke-linecap:round;flex-shrink:0}
header{background:linear-gradient(111deg,#0a352e,#154d41);color:var(--paper);border-bottom:3px solid var(--brass)}
.wrap,main{margin:auto;width:min(1190px,92%)}
.wrap,.brand,.gallery,.intro,.tag,.scope,.bars,dl,dt,.adj,.adj strong,.method,.method summary,.tools,.fields,.search,.head span,.value,.model,.sample,.detail summary{display:flex;align-items:center}
.wrap,.intro,.adj,.method,.tools{justify-content:space-between}
.wrap{min-height:67px}
.brand{font:27px var(--serif);letter-spacing:-.035em;gap:13px}
.brand svg{color:#f6c572;stroke-width:1.5;height:39px;width:39px}
.gallery{gap:9px;padding:0 15px;min-height:38px;border:1px solid #f5ebd364;border-radius:8px;font-weight:550}
.gallery:hover{background:#ffffff10;color:#ffdb9b}
.intro{align-items:flex-end;gap:10px;margin:26px 0 18px}
.tag{color:var(--rust);font-size:11px;letter-spacing:.16em;font-weight:750;gap:10px}
.tag:before{content:"";background:#b77c46;width:28px;height:1px}
h1,h2,h3{font-family:var(--serif);font-weight:normal;letter-spacing:-.035em;line-height:1.13}
h1{font-size:clamp(40px,4.1vw,56px);margin-top:3px}
h2{font-size:27px}h3{font-size:23px}
.scope{gap:9px;color:var(--muted);padding-bottom:4px}
.scope b{color:var(--ink);font-weight:620}
.scope span:before{content:"";display:inline-block;width:4px;height:4px;background:#b58551;margin:0 9px 3px 0;border-radius:50%}
.overview{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);gap:16px}
.summary,.pairs,.people{border:1px solid var(--line);background:var(--sheet);border-radius:13px}
.summary,.pairs{padding:19px clamp(16px,2.1vw,26px) 18px}
.lede,footer,.hint,.breakdown p{color:var(--muted);font-size:13px}
.lede{margin:5px 0 13px}
.summary{display:flex;flex-direction:column}
.stage{display:flex;flex-direction:column;justify-content:center;flex:1;padding:10px 0}
.stage+.stage{border-top:1px solid var(--rule);padding-bottom:0;margin-top:5px}
.bars{gap:15px}
.bars strong{font-size:14px;width:45px;font-weight:640}
.track{display:flex;flex:1;height:13px;border-radius:5px;overflow:hidden}
.far{background:#af5237}.local{background:#cf9637}.clear{background:#267060}
.disc{width:8px;height:8px;display:inline-block;flex:none;border-radius:50%}
dl{margin:8px 0 0 60px;gap:9px}
.count{flex:1}
dt,.mini{font-size:12px;color:var(--muted);font-weight:540}
dt,.head span{gap:6px}
dd{font-size:27px;letter-spacing:-.04em;font-weight:600;line-height:1.2;margin-top:2px}
.pairs{display:flex;flex-direction:column}
table{width:100%;border-collapse:collapse;text-align:right;font-size:14px}
thead{font-weight:550;color:var(--muted)}
th,td{font-weight:inherit;padding:5px 7px;line-height:1.22}
thead th{font-size:12px;padding:4px 7px}
thead tr:first-child th{padding-top:1px;font-size:13px;font-weight:600}
thead tr:first-child th:first-child,tbody th{text-align:left;padding-left:0}
thead tr:first-child th+th{text-align:center}
thead tr:first-child th+th,thead tr:nth-child(2) th:nth-child(odd),tbody td:nth-child(even){border-left:1px solid var(--rule)}
thead tr:nth-child(2) th,tbody td{width:15.8%}
tbody th{font-size:13px;font-weight:500}
tbody tr{border-top:1px solid var(--rule)}
tbody td:nth-child(even){color:var(--muted)}tbody td:nth-child(odd){font-weight:650}
.amber{color:var(--rust)}.ochre{color:#875708}
.adj{font-size:13px;color:var(--muted);gap:10px;border-top:1px solid var(--rule);padding-top:9px;margin-top:auto}
.adj strong{color:var(--ink);gap:7px;white-space:nowrap;font-weight:650}
.adj svg,.head svg,.value svg{width:15px;color:#867d67}
.method{align-items:flex-start;gap:14px;margin:5px 2px 17px}
.method details{min-width:0}
.method summary,.sample{min-height:42px;gap:7px;font-size:13px;width:fit-content}
.method b{font-weight:640}
.hint{margin-left:7px}
.explain{max-width:73ch;padding:3px 0 13px 25px;font-size:14px}
.explain p+p{margin-top:7px}
.sample{color:var(--rust);font-weight:600;flex-shrink:0}
.sample svg{width:16px}
.sample:hover{text-decoration:underline;text-underline-offset:4px}
details[open]>summary svg{transform:rotate(180deg)}
.tools{margin:5px 0 10px;gap:10px}
#count{display:inline-block;min-width:25px;padding:2px 6px;background:#ebe4d4;font:600 13px/1.4 system-ui,sans-serif;color:#596251;border-radius:4px;text-align:center;vertical-align:middle;letter-spacing:0}
.fields{gap:10px}
.search,select{min-height:41px;background:var(--sheet);border-radius:9px;border:1px solid #cfc3aa;padding:0 12px;font-size:14px}
.search{gap:9px;color:var(--muted);min-width:0;width:227px}
input{background:none;border:0;outline:none!important;min-width:0;width:100%;height:39px;color:var(--ink)}
input::placeholder{color:var(--muted)}
select{font-weight:520;max-width:100%;padding:0 8px}
.grid{display:grid;grid-template-columns:minmax(0,2.1fr) repeat(3,minmax(0,1fr)) 100px;align-items:center;gap:8px;padding:0 20px}
.head{font-size:12px;font-weight:580;color:var(--muted);background:#f1ecdf;min-height:43px;border-radius:12px 12px 0 0}
.head span:not(:first-child),.value{justify-content:center}
.head span:last-child{font-size:11px;gap:4px;justify-content:flex-end}
article{position:relative;border-top:1px solid var(--rule)}
article:target{outline:2px solid #ac7544;outline-offset:1px}
article:has(details[open]){background:#fffaee}
.core{min-height:75px;padding-top:11px;padding-bottom:11px}
.model{gap:10px;width:fit-content}
.model:hover .actor{text-decoration:underline;text-underline-offset:4px}
.actor{font:normal 20px/1.14 var(--serif);letter-spacing:-.025em;overflow-wrap:anywhere}
.actor svg{width:14px;height:14px;color:#986a35;vertical-align:-1px}
.code{font-size:12px;font-weight:650;letter-spacing:.025em;display:inline-block;flex:none;text-align:center;min-width:40px;padding:3px 5px;color:#296353;background:#e5eee7;border-radius:5px}
.amt{display:block;font-size:12px;color:var(--muted);margin-left:50px;margin-top:3px}
.mini{display:none}
.value{gap:9px;font-size:15px}
.old{color:var(--muted)}
.value b{font-weight:670}.value b.alert{color:var(--rust)}
.detail summary{position:absolute;right:18px;top:16px;min-height:43px;font-size:13px;font-weight:580;gap:3px;justify-content:center;padding:0 6px}
.breakdown{display:grid;grid-template-columns:minmax(0,.62fr) minmax(0,1fr);gap:36px;padding:17px 24px 23px;border-top:1px solid var(--rule)}
.breakdown p{margin-top:7px}
.breakdown table{align-self:start}
#empty{text-align:center;padding:30px}
#empty button{background:none;border:0;text-decoration:underline;text-underline-offset:4px;font-weight:600;margin-top:10px}
footer{margin:19px 0 30px}
@media(max-width:1050px){
 .overview{gap:11px}.scope{font-size:13px}
 .summary,.pairs{padding:17px 16px}
 dl{margin-left:0}.grid{padding-left:14px;padding-right:14px;grid-template-columns:minmax(0,1.8fr) repeat(3,minmax(0,1fr)) 89px}
 .value{gap:6px;font-size:14px}.detail summary{right:11px}
 .actor{font-size:18px}.adj{font-size:12px}
 th,td,thead th{padding:5px}
}
@media(max-width:930px){
 .overview{grid-template-columns:1fr}
 .stage{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:24px;padding:7px 0}
 dl{margin:0}.count{text-align:right}dt{justify-content:flex-end}dd{font-size:23px}
 .pairs table,.breakdown table{max-width:none}
 .adj{margin-top:3px;font-size:13px}
 .grid{grid-template-columns:minmax(0,1.65fr) repeat(3,minmax(0,1fr)) 78px}
 .head span:last-child{font-size:10px;gap:2px}
 .value{gap:4px}.value svg{width:12px}
 .breakdown{gap:22px;grid-template-columns:minmax(0,.56fr) minmax(0,1fr)}
}
@media(max-width:810px){
 .intro{align-items:flex-start;flex-direction:column;margin:21px 0 12px;gap:6px}
 .stage{display:flex;gap:8px}.stage+.stage{padding-top:13px}
 .count{text-align:left}dt{justify-content:flex-start}.scope{font-size:14px}
 .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:13px 16px}
 .person{grid-column:1/-1;padding-right:72px}
 .value{justify-content:flex-start;gap:7px}.value svg{width:15px}
 .head{display:flex;min-height:35px;padding-top:8px;padding-bottom:8px;justify-content:space-between}
 .head span:not(:last-child):not(:first-child){display:none}
 .head span:last-child{font-size:11px;gap:4px}
 .head span:first-child{font-size:0}.head span:first-child:before{content:"El kareleri";font-size:12px}
 .mini{display:block;margin-bottom:2px}
 .detail summary{top:10px}
 .actor{font-size:20px}
 .breakdown{grid-template-columns:1fr;padding:15px;gap:13px}
 .breakdown h3{display:none}.breakdown p{margin:0}
 .hint{display:block;margin:2px 0 0}
 .method{margin:11px 1px 15px}
 .method summary{align-items:flex-start}
}
@media(max-width:630px){
 .wrap{min-height:56px}.brand{font-size:22px;gap:8px}.brand svg{width:32px;height:32px}
 .gallery{font-size:13px;min-height:35px;padding:0 10px;gap:6px}
 h1{font-size:39px}h2{font-size:24px}
 .intro{margin-top:18px}.tag{font-size:10px}
 .scope{font-size:12px;gap:7px;flex-wrap:wrap}.scope span:before{margin-right:7px}
 .summary,.pairs{padding:15px}
 .method,.tools{flex-direction:column;align-items:stretch;gap:6px}
 .method .sample{min-height:29px;margin-left:25px}
 .tools{gap:10px}.fields{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:7px}
 .search{width:auto;padding:0 9px;gap:6px}
 .search svg{width:16px}
 input,select{font-size:13px}select{width:100%}
 .lede{margin:5px 0 10px}
 .adj{font-size:12px;gap:7px}
 .grid{padding-left:13px;padding-right:13px;gap:8px}
 .actor{font-size:18px}.model{gap:7px}.amt{margin-left:47px}
 .value{gap:5px}.mini{font-size:11px}
 .value svg{width:13px}
 .detail summary{right:7px;top:7px}
 .breakdown{padding:13px}
 table{font-size:13px}
 thead th,th,td{padding:5px 3px}
 tbody th,thead tr:first-child th{font-size:12px}
 thead th{font-size:11px}
 .bars{gap:10px}dt{font-size:11px}
}
@media(max-width:385px){
 .wrap,main{width:94%}.brand{font-size:20px}.brand svg{width:29px;height:29px}
 .gallery{padding:0 8px}.gallery svg{width:15px}
 .scope{font-size:11px;gap:6px}.scope span:before{margin-right:6px}
 .summary,.pairs{padding:13px 11px}.lede{font-size:12px}
 dd{font-size:21px}dt{gap:4px}.disc{width:7px;height:7px}
 .grid{gap:5px;padding:12px 10px}
 .value{gap:4px;font-size:13px}.value svg{width:11px}
 .actor{font-size:17px}
 .code{min-width:35px;font-size:11px}.amt{margin-left:42px}
 th,td,thead th{padding:5px 2px;font-size:11px}
 tbody th,thead tr:first-child th{font-size:11px}
 .fields{grid-template-columns:1fr}
 input,select{font-size:14px}
}
@media(max-width:480px){input,select{font-size:16px}}
@media print{
 .fields,.gallery,.sample,.detail summary,#empty,#count{display:none!important}
 body{background:white;font-size:10pt}
 .overview{grid-template-columns:1fr}article{break-inside:avoid}
 .people,.pairs,.summary{border:1px solid #888}
 .disc,.track,header{print-color-adjust:exact}
}
"""

JS=r"""
'use strict';
(()=>{
const $=s=>document.querySelector(s);
const q=$('#q'),pick=$('#filter'),box=$('#empty'),count=$('#count');
const words=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ı','i').split(/[\s'’‐‑–—-]+/).filter(Boolean);
const rows=[...document.querySelectorAll('article')].map(el=>({
 el,keys:words([el.id,el.id.slice(1),el.querySelector('.actor').textContent].join(' ')),
 away:+el.dataset.away>0,local:+el.dataset.local>0,next:+el.dataset.next>0,
 clean:+el.dataset.away===0&&+el.dataset.local===0
}));
function show(){
 const find=words(q.value);let n=0;
 for(const row of rows){
  const visible=(pick.value==='all'||row[pick.value])&&find.every(term=>row.keys.some(w=>w.startsWith(term)));
  row.el.hidden=!visible;
  if(visible)n++;
 }
 count.textContent=n===rows.length?String(n):n+' / '+rows.length;
 box.hidden=n!==0;
}
function reset(){q.value='';pick.value='all';show();q.focus()}
q.addEventListener('input',show);
q.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();reset()}});
pick.addEventListener('change',show);
$('#clear').addEventListener('click',reset);
$('.fields').hidden=false;
show();
})();
"""

if __name__=='__main__':main()
