from pathlib import Path
import json,base64
p=Path('.')
eras=[]
rows=[x.split('|') for x in Path('bolumler.txt').read_text(encoding='utf-8').splitlines()]
for line in Path('donemler.txt').read_text(encoding='utf-8').splitlines():
    id,name,dates,idea,heroes,feature,*sources=line.split('|')
    jobs=[q for q in rows if q[0].split('.')[0]==id]
    assert all(q[0]==f'{id}.{j+1:02}' and len(q)==6 and all(q) for j,q in enumerate(jobs))
    eras.append(dict(id=id,name=name,dates=dates,idea=idea,heroes=heroes,feature=feature,sources=sources,list=jobs))
assert [len(z['list']) for z in eras]==[12,12,12,10,3,8,12,15,10,8,18]
assert len(rows)==120
Path('eras.json').write_text(json.dumps(eras,ensure_ascii=False,indent=2), encoding='utf-8')
scene=Path('oyun3d') if Path('oyun3d').is_dir() else Path('../oyun3d')
art=Path('refs') if Path('refs').is_dir() else Path('../../Gorsel-Referanslar')
records=json.loads((scene/'cizimler.json').read_text(encoding='utf-8'))
portraits={k:v for k,v in records.items() if k.endswith('-yas')}
assert len(portraits)==10
variables=[]
for key,rec in portraits.items():
    src=base64.b64encode((art/(rec['base']+'.webp')).read_bytes()).decode('ascii')
    variables.append('--art-'+key+':url("data:image/webp;base64,'+src+'")')
css=':root{'+';'.join(variables)+'}\n'+Path('hukumdar.css').read_text(encoding='utf-8')
js='const royalSheets='+json.dumps(portraits,ensure_ascii=False)+';\n'
for file in ('nisan.js','vakit.js','hanedan.js'):
    js+=(scene/file).read_text(encoding='utf-8')+'\n'
js+=Path('hukumdar.js').read_text(encoding='utf-8')
page=Path('taslak.tpl').read_text(encoding='utf-8').replace('__ERAS__',json.dumps(eras,ensure_ascii=False))
page=page.replace('</style>',css+'\n</style>').replace('/*__PORTRAITS__*/',js)
(p/'Beylikten-Cihana.html').write_text(page,encoding='utf-8')
