"""Yedi Codex görünüşünü ayrı PNG olarak sun. Küçük resimler HTML içinde kalır."""
from derle import HERE,install,safe_json,group
from katalog import BASE,PILOT,ROOT,ROLES,meta,sheet,insist,digest
import base64,subprocess,json,argparse,tempfile
from pathlib import Path

def badge(path):
    data=subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(path),'-frames:v','1',
              '-filter_threads','1','-vf','scale=122:-2:flags=lanczos','-q:v','82','-threads','1',
              '-c:v','libwebp','-f','webp','pipe:1'])
    insist(data[:4]==b'RIFF','Simge')
    return base64.b64encode(data).decode()
def atomic(path,b):
    with tempfile.NamedTemporaryFile('wb',dir=path.parent,delete=False) as f:
        f.write(b);tmp=Path(f.name)
    tmp.replace(path)
def render(folder,codes=None):
    folder.mkdir(exist_ok=True,parents=True)
    known=set(codes or (r['code'] for r in ROLES))
    chars={e['id']:e for e in meta(BASE/'Plan/plan.json')['assets']}
    persons=[];keys=set();files={}
    previous=meta(folder/'Cizimler.json') if (folder/'Cizimler.json').is_file() else {}
    for r in ROLES:
        k=r['code']
        if k not in known:continue
        base=PILOT if k=='K31' else ROOT/k
        files[k]=sheet(k,base)
        for label,info in files[k].items():
            link=folder/info['dosya']
            current=base/'Codex'/(label+'.png')
            if link.is_file() and not link.samefile(current) and info['sha256']!=digest(link):
                old=previous.get(k,{}).get(label,{})
                insist(not link.is_symlink() and old.get('dosya')==info['dosya'] and
                     old.get('sha256')==digest(link),'Teslimde değiştirilmiş çizim '+str(link))
                # Yenileme öncesinde bağın hem kaynak hem eski teslim
                # kayıtlarıyla eşleştiğini denetle. Özgün denemeyi koru.
                with tempfile.TemporaryDirectory(dir=link.parent) as t:
                    item=Path(t)/link.name
                    install(current,item)
                    insist(digest(item)==info['sha256'],'Çizim güncelleniyor')
                    item.replace(link)
            else:
                install(current,link)
            insist(info['sha256'] not in keys,'Tekrarlanan çizim '+str(link))
            keys.add(info['sha256'])
        char=chars[r['id']].get('character',{})
        persons.append(dict(code=k,name=r['name'],tag=group(k),height=round(r['height']*100),
                   job=char.get('role'),note=char.get('effect'),badge=badge(base/'Codex/Yuz.png')))
    insist(len(persons)==len(known) and len(keys)==7*len(persons),'Arşiv')
    txt=(HERE/'defter.html').read_text()
    icons=(HERE/'kadro.html').read_text().split('<svg class="symbols"',1)[1].split('</svg>',1)[0]
    data=dict(records=persons,hd=sorted(meta(folder/'Yerlesim.json')['hd']))
    html=txt.replace('@@SYMBOLS@@','<svg class="symbols"'+icons+'</svg>').replace(
        '@@CSS@@',(HERE/'liste.css').read_text()+(HERE/'defter.css').read_text()).replace('@@JS@@',(HERE/'defter.js').read_text()).replace(
        '@@DATA@@',safe_json(data))
    insist('@@' not in html,'Şablon')
    atomic(folder/'Cizimler.json',(json.dumps(files,ensure_ascii=False,indent=2)+'\n').encode())
    atomic(folder/'Cizimler.html',html.encode())
    print(len(persons),'kişi',len(keys),'özgün PNG',len(html.encode()),'bayt')
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder',type=Path);p.add_argument('--kod',nargs='+')
    a=p.parse_args();render(a.folder,a.kod)
