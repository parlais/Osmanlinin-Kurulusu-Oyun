"""Tripo rig ve dört hareketi, kişinin 8K portreli yüzeyine bağla."""
from hazirla import *
from canlandir import Actor, write
import hashlib
import time

def mesh_conf(d):
    p=d.attr('POSITION');h=float(np.ptp(p[:,1]));x,y,z=(p/h).T
    # Tam etek, kaftan ve ayrı pantolon arasında karar vermek için önce
    # iki bacağı kapatan ilk yüzeyin yerden yüksekliğini ölç.
    marks=[]
    for lo in np.arange(.04,.45,.004):
        band=np.logical_and(y>=lo,y<lo+.012)
        if band.sum()<10:continue
        inner=(abs(x)<.022)&band
        if inner.sum()>.018*band.sum() and (z[inner].max()>.017 or z[inner].min()<-.019):
            marks.append(lo)
    hem=next((v for i,v in enumerate(marks[:-2]) if marks[i+2]-v<.011),.455)
    long=bool(hem<.168)
    opts={'robe':bool(hem<.36),'drape':long,'boot':round(float(np.clip(hem+.015,.074,.333)),4),
          'ankle':round(float(max(.04,hem-.008)),4),'smooth':28,'spread':3.1,'finger':.60}
    if long:
        opts['leg']={'walk':.93,'run':.68,'greet_01':.93,'greet_03':.91}
    elif opts['robe']:
        opts['leg']={'walk':.95,'run':.77}
    else:
        opts['leg']={'walk':1.,'run':.91}
    print('Kıyafet alt sınırı',hem,opts,flush=True)
    return opts

def make(code,work,expanded=False,target=None,surface_data=None):
    role=rol(code)
    folder=ROOT/code
    stage=folder/'Studio'
    base=work/code
    surface=base/'portre.glb' if surface_data is None else surface_data
    rig=stage/'rig.glb'
    check(rig)
    src=Data(rig)
    names=[c['name'] for c in src.doc['animations']]
    if names!=role['clips']:raise ValueError((names,role['clips']))
    eyes=json.loads((base/'gozler.json').read_text())
    cfg=dict(id=role['id']+'-hd',name=role['name'],eyes=eyes['eyes'],**mesh_conf(Data(surface)))
    if (folder/'ayar.json').is_file():cfg.update(json.loads((folder/'ayar.json').read_text()).get('motion',{}))
    actor=Actor(surface,rig,cfg)
    if cfg.get('stand'):
        from selam import standing
        standing(actor,cfg['stand'])
    if cfg.get('arm',True):
        from kol import widen
        widen(actor)
    clips=actor.convert()
    if cfg.get('hem_transition') or cfg.get('veil_transition'):
        if code not in ('K20','K27','K28','K29'):
            raise ValueError('Bu giysi ayarı için bir karakter profili gerekir')
        from k20_kenar import uygula
        uygula(actor,clips)
        # Etkisi tam olarak sıfırlanan bir yuvanın glTF eklem indisi 0 olmalı.
        actor.j[actor.w==0]=0
    dst=folder/(code+'.glb')
    info={'character':role['id'],'sheet':code,'model':'Tripo HD 3.5','motions':'Tripo Studio',
        'sourceSkeletonJoints':len(src.joints),'unit':'metre','height':role['height']}
    if code=='K30' and (folder/'ayar.json').exists() and json.loads((folder/'ayar.json').read_text()).get('eye_chart'):
        info['eyeChart']=code
    # Kaynak paketinin dayandığı üç dokuyu yanlışlıkla değiştirme.
    if (stage/'kaynak.zst').is_file():
        from kaynak import pictures,unpacked
        unpacked(folder)
        textures=lambda f:[b for _,b in pictures(f if isinstance(f,bytes) else f.read_bytes())]
        if textures(dst)!=textures(surface):
            raise ValueError('Önce kaynakları açıp yeni bir paket hazırla.')
    result=target or folder
    result.mkdir(parents=True,exist_ok=True)
    dst=result/(code+'.glb')
    face_count=write(actor,clips,dst,not expanded,info)
    record={'config':cfg,'body':role,'sha256':hashlib.sha256(dst.read_bytes()).hexdigest(),
       'triangles':face_count,'joints':len(actor.arm.joints),'speed':actor.pace,'material':eyes['uv'],
       'proxyMatchMm':np.round(actor.error*1000,4).tolist(),'bytes':dst.stat().st_size,
       'duration':{k:round(float(t[-1]),5) for k,(t,ch,s) in clips.items()}}
    (result/'kayit.json').write_text(json.dumps(record,ensure_ascii=False,indent=2))
    return dst

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('code');ap.add_argument('work',type=Path)
    ap.add_argument('--acik',action='store_true')
    ap.add_argument('--hedef',type=Path)
    args=ap.parse_args()
    make(args.code,args.work,args.acik,args.hedef)
