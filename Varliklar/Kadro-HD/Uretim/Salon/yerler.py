"""Oyundaki yerleşimlerle HD kadro arasında kimlik ve konum eşlemesi."""
from pathlib import Path
import argparse,json,sys,base64,hashlib,math,tempfile,subprocess
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent))
from katalog import BASE,ROLES,PILOT,ROOT,meta,insist,digest
from hazirla import U
from Izle.yap import safe_json
def render(cache,dest,codes):
    plan=meta(BASE/'Plan/plan.json')
    layout=meta(BASE/'Plan/yerlesim.json')
    adapted=json.loads(subprocess.check_output(['node',str(HERE/'uyarla.mjs'),str(BASE)]))
    varlik=adapted['varlik']
    entities={p['id']:p for p in plan['assets']}
    missions={m['id']:m for m in plan['missions']}
    eras={p['id']:p for p in plan['periods']}
    roles={r['id']:r for r in ROLES}
    available=set(codes or [r['code'] for r in ROLES])
    insist(layout['units']=='m' and layout['axes']['front']=='+z' and layout['axes']['yaw']=='rad','Koordinat sistemi')
    models={};scenes={}
    positions={};names={};records=[]
    for r in ROLES:
        ident=r['id'];code=r['code']
        obj=entities[ident]
        insist(r['name']==obj['name'] and obj['category']=='kadro','Görevli adı')
        names[ident]=code
        ch=obj.get('character',{})
        models[code]=dict(ad=r['name'],oyun=ident,rol=ch.get('role') or 'Çevre karakteri',
            islev=ch.get('effect'),oyku=ch.get('story'),donem=obj['periods'],boy=r['height'],yer=[])
        if code in available:
            p=PILOT/'GLB/Ayse-Hatun.glb' if code=='K31' else ROOT/code/(code+'.glb')
            current=meta(cache/code/'portre.json')['yeni']
            insist(current==digest(p)==digest(dest.parent/'Modeller'/(code+'.glb')),'Model doğrulaması '+code)
            card=(cache/code/'kart.webp').read_bytes()
            insist(card[:4]==b'RIFF','Portre')
            models[code]['kart']=base64.b64encode(card).decode()
    insist(available.issubset(models),'Bilinmeyen karakter')
    for key,scene in layout['scenes'].items():
        mid,=scene['missions'];mission=missions[mid];pid=mission['period']
        insist(mission['scene']==key and len(scene['roads'])==len(scene['roadWidths']),'Sahne '+key)
        placements=[];has=False
        for raw,item in zip(scene['placements'],adapted['sahne'][key],strict=True):
            insist(item['id']==raw['id'],'Sahne konumu '+key)
            if raw['layer']=='kadro':insist(raw==item,'Karakter konumu değişmiş '+raw['id'])
            oid=item['id'];eid=item['asset']
            x,z,yaw,scale=(item[k] for k in ('x','z','yaw','scale'))
            insist(all(math.isfinite(v) for v in (x,z,yaw,scale)) and scale>0,'Sonlu dönüşüm')
            layer=item['layer']
            insist(eid in varlik,'Ölçü bulunamadı '+eid)
            placements.append([eid,x,z,yaw,scale,layer,item['group'],oid])
            if layer!='kadro':continue
            code=names[eid];person=models[code];has=True
            insist(pid in person['donem'],f'{code} dönem {pid}')
            insist(abs(x)<=scene['size'][0]/2 and abs(z)<=scene['size'][1]/2,'Sahne sınırı')
            insist(oid not in positions,'Yinelenen kimlik '+oid)
            positions[oid]=code
            if key not in person['yer']:person['yer'].append(key)
            records.append(dict(kod=code,oyun=eid,sahne=key,konum=oid,
                gorev=mid,donem=pid,x=x,z=z,yaw=yaw,olcek=scale,grup=item['group']))
        if has:
            scenes[key]=dict(ad=scene['name'],baslik=scene['title'],boyut=scene['size'],gorev=mid,
               hikaye=mission['name'],donem=pid,su=scene['water'],yol=scene['roads'],en=scene['roadWidths'],
               iklim=scene['biome'],konum=placements)
    insist(all(i['yer'] for i in models.values()),'Yerleşimsiz karakter')
    for record in records:
        rows=scenes[record['sahne']]['konum']
        near=[(math.hypot(r[1]-record['x'],r[2]-record['z']),r) for r in rows if r[5] in ('mekan','esya')]
        seen=set();record['yakin']=[]
        for dist,r in sorted(near,key=lambda i:round(i[0]*1_000_000)):
            title=varlik[r[0]][0]
            if title in seen:continue
            record['yakin'].append(dict(ad=title,oyun=r[0],konum=r[7],metre=round(dist,5)))
            seen.add(title)
            if len(seen)==3:break
    payload=dict(kadro=models,sahne=scenes,donem={p:[e['name'],e['dates']] for p,e in eras.items()},
       toplam=len(records),varlik=varlik,ucBoyut=(dest.parent/'Sahne.js').is_file())
    output=dict(birim=layout['units'],eksen=layout['axes'],kaynak='Varliklar/Plan/yerlesim.json',
           kaynakSha256=digest(BASE/'Plan/yerlesim.json'),planSha256=digest(BASE/'Plan/plan.json'),
           donemUyarlamasi='Varliklar/Plan/anitsahneleri.mjs',donemSha256=digest(BASE/'Plan/anitsahneleri.mjs'),
           anitSha256=digest(BASE/'Mekan/tarih.mjs'),
           hd=sorted(available),sahne=len(scenes),yerlesim=records)
    doc=(HERE/'yerler.html').read_text().replace('@@CSS@@',(HERE/'liste.css').read_text()+(HERE/'yerler.css').read_text())
    doc=doc.replace('@@DATA@@',safe_json(payload)).replace('@@JS@@',(HERE/'yerler.js').read_text())
    for name,body in [(dest,doc),(dest.parent/'Yerlesim.json',json.dumps(output,indent=2,ensure_ascii=False)+'\n')]:
        with tempfile.NamedTemporaryFile('wb',dir=name.parent,delete=False) as f:
            f.write(body.encode('utf-8'));tmp=Path(f.name)
        tmp.replace(name)
    print(len(available),'HD model',len(models),'kişi',len(scenes),'sahne',len(positions),'yerleşim',dest.stat().st_size,'bayt')
if __name__=='__main__':
    a=argparse.ArgumentParser(description=__doc__)
    a.add_argument('cache',type=Path);a.add_argument('cikti',type=Path)
    a.add_argument('--kod',nargs='+')
    opt=a.parse_args()
    render(opt.cache,opt.cikti,opt.kod)
