"""Yerleşim sayfasını gerçek görev GLB'leriyle karşılaştırır. Yalnız okur."""
import sys
sys.dont_write_bytecode=True
import argparse, base64, csv, hashlib, json, math, mmap, re, struct, subprocess, zipfile
from pathlib import Path
from collections import Counter
import numpy as np
from scipy.spatial.transform import Rotation
from taban import measure, check

HERE=Path(__file__).resolve().parent
def load(path):return json.loads(path.read_bytes())
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def turn(angle):return math.atan2(math.sin(angle),math.cos(angle))
def deg(angle):return round(math.degrees(turn(angle)),3)
def direction(yaw):
    compass=('Güney','Güneydoğu','Doğu','Kuzeydoğu','Kuzey','Kuzeybatı','Batı','Güneybatı')
    sector=math.floor(yaw*4/math.pi+.5)%8
    check(math.cos(yaw-sector*math.pi/4)+1.e-8>=math.cos(math.pi/8),'Yön dilimi')
    return compass[sector]
def header(f):
    magic,version,size,n,chunk=struct.unpack('<4sIII4s',f.read(20))
    check(magic==b'glTF' and version==2 and chunk==b'JSON','GLB 2.0 başlığı')
    return json.loads(f.read(n)),n+28

def readarray(f,head,index):
    doc,offset=head
    a=doc['accessors'][index]; v=doc['bufferViews'][a['bufferView']]
    check(not v.get('extensions') and v['buffer']==0,'Ham sahne verisi gerekli.')
    dtype=np.dtype({5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']])
    width={'VEC3':3,'VEC4':4,'SCALAR':1}[a['type']]
    stride=v.get('byteStride',width*dtype.itemsize)
    f.seek(offset+v.get('byteOffset',0))
    return np.ndarray((a['count'],width),dtype,buffer=f.read(v['byteLength']),
        offset=a.get('byteOffset',0),strides=(stride,dtype.itemsize))

def transform(n):
    if 'matrix' in n:return np.array(n['matrix'],dtype=float).reshape(4,4).T
    out=np.eye(4)
    out[:3,:3]=Rotation.from_quat(n.get('rotation',[0,0,0,1])).as_matrix()*n.get('scale',[1,1,1])
    out[:3,3]=n.get('translation',[0,0,0])
    return out
def world(doc):
    result={}
    def visit(i,parent):
        node=doc['nodes'][i]
        mat=parent@transform(node)
        result[i]=mat
        for j in node.get('children',[]):visit(j,mat)
    for i in doc['scenes'][doc.get('scene',0)]['nodes']:visit(i,np.eye(4))
    return result

def at(entry):
    x,z,scale,yaw=[entry[k] for k in ('x','z','olcek','yaw')]
    c,s=math.cos(yaw)*scale,math.sin(yaw)*scale
    return np.array([[c,0,s,x],[0,scale,0,0],[-s,0,c,z],[0,0,0,1.]])
def instances(f,head,ids,matrices):
    doc=head[0]; out={}
    for i,node in enumerate(doc['nodes']):
        keys=node.get('extras',{}).get('placementIds',[])
        if not any(key in ids for key in keys):continue
        attrs=node['extensions']['EXT_mesh_gpu_instancing']['attributes']
        arrays={k:readarray(f,head,idx) for k,idx in attrs.items()}
        for j,key in enumerate(keys):
            if key in ids:
                trs={k.lower():v[j] for k,v in arrays.items()}
                check(key not in out,'Tekil kişi ağı '+key)
                out[key]=matrices[i]@transform(trs)
    return out

def terrain(f,head,matrices):
    doc=head[0]
    i,n=next((i,n) for i,n in enumerate(doc['nodes']) if n.get('name')=='Arazi, yollar ve kıyı')
    tri=[]
    for part in doc['meshes'][n['mesh']]['primitives']:
        p=readarray(f,head,part['attributes']['POSITION'])@matrices[i][:3,:3].T+matrices[i][:3,3]
        tri.append(p[readarray(f,head,part['indices']).reshape(-1,3)])
    tri=np.vstack(tri)
    low,high=tri.min(1),tri.max(1)
    def gap(xyz):
        # Dünya X/Z koordinatından gerçek arazi üçgenlerinin yüzeyini örnekle.
        lo,hi=xyz.min(0)-1.e-6,xyz.max(0)+1.e-6
        use=(high[:,0]>=lo[0])&(low[:,0]<=hi[0])&(high[:,2]>=lo[2])&(low[:,2]<=hi[2])
        a,b,c=tri[use].transpose(1,0,2)
        ab,ac=b-a,c-a
        dx,dz=xyz[:,0,None]-a[:,0],xyz[:,2,None]-a[:,2]
        det=ab[:,0]*ac[:,2]-ab[:,2]*ac[:,0]
        det=np.where(abs(det)>1.e-10,det,np.nan)
        u=(dx*ac[:,2]-dz*ac[:,0])/det
        v=(dz*ab[:,0]-dx*ab[:,2])/det
        hit=(u>=-1.e-7)&(v>=-1.e-7)&(u+v<=1.+1.e-7)
        heights=np.where(hit,a[:,1]+u*ab[:,1]+v*ac[:,1],-np.inf).max(1)
        check(np.isfinite(heights).all(),'Düzlem dışında ayak')
        return float((xyz[:,1]-heights).min()*1000)
    return gap

def nearby(x,z,positions,names):
    rows=[(p[0],p[1],p[2],p[7]) for p in positions if p[5] in ('mekan','esya')]
    ranked=sorted(rows,key=lambda v:round(math.hypot(v[1]-x,v[2]-z)*1.e6))
    items=[];seen=set()
    for key,xx,zz,uid in ranked:
        name=names[key]
        if name in seen:continue
        seen.add(name);items.append([name,round(math.hypot(xx-x,zz-z),5),uid])
        if len(items)==3:break
    return items

def info_points(plan):
    return [[e['asset'],e['x'],e['z'],e['yaw'],e['scale'],e['layer'],e['group'],e['id']] for e in plan]

def clearance(x,z,p,dimensions):
    """Katalogdaki yatay dikdörtgenin en yakın kenarı. Fizik çarpışma testi değildir."""
    asset,px,pz,yaw,scale=p[:5]
    w,d=dimensions[asset][1:3]
    c,s=math.cos(yaw),math.sin(yaw)
    dx,dz=x-px,z-pz
    a,b=abs(c*dx-s*dz),abs(s*dx+c*dz)
    return math.hypot(max(0,a-w*scale*.5),max(0,b-d*scale*.5))

def game(path,legacy,models,canonical,places):
    """Çalıştırmadan, dosyaya gömülmüş GLB'leri ve sahne kartlarını sınar."""
    old=[];hd=[];other=[];links=[]
    pattern=rb'<script[^>]{0,140}data-motion="([a-z0-9-]+)"[^>]{0,90}>'
    with path.open('rb') as file,mmap.mmap(file.fileno(),0,access=mmap.ACCESS_READ) as mem:
        for m in re.finditer(pattern,mem):
            end=mem.find(b'</script>',m.end())
            check(end>m.end(),'Eksik hareket verisi')
            digest=hashlib.sha256(base64.b64decode(mem[m.end():end])).hexdigest()
            ident=m[1].decode('ascii');code=canonical[ident]
            if digest==legacy[ident]['packageSha256']:old.append(code)
            elif code in models and digest==models[code]['sha256']:hd.append(code)
            else:other.append(code)
        tag=b'<script id="sceneCards" type="application/json">'
        idx=mem.find(tag)
        if idx>=0:
            stops=json.loads(mem[idx+len(tag):mem.find(b'</script>',idx)])['stops']
            for key,entries in stops.items():
                for target in entries:
                    check(any(p['asset']==target for p in places[key]),key+' sahne kartı '+target)
                links.append(key)
    return dict(eski_paket=sorted(old),hd_birebir=sorted(hd),diger=sorted(other),sahne_kartlari=links)

def focus(r,items,asset_names):
    """Meslek bağlantılarını işaretle. Bu öneriler karakterin görev ataması sayılmaz."""
    if r['konum'].startswith('iznik-student-'):
        labels=['davud']
    else:
        labels={'K04':['dock','boat','galley','cog','anchor','gangway','rope','shipyard'],
                'K05':['wheat','cart','sacks','barn','mill','hay','haystack','stall','ox'],
                'K06':['desk','ledger','books','scroll','map'],'K11':['student'],
                'K31':['basket','stall','market'],'K32':['anvil'],'K33':['sacks','barn'],'K34':['wagon'],
                'K35':['loom-frame','cloth'],'K36':['gangway','dock'],'K37':['edirne-bridge']}.get(r['kod'],[])
    candidates=[]
    for p in items:
        if p.get('original',p['asset']) not in labels:continue
        dx,dz=p['matrix'][12]-r['x'],p['matrix'][14]-r['z']
        candidates.append((math.hypot(dx,dz),p['id'],asset_names[p['asset']],deg(math.atan2(dx,dz)-r['yaw'])))
    if not candidates:return None
    dist,key,title,angle=min(candidates)
    return dict(konum=key,ad=title,metre=round(dist,4),hedef_yon_farki_derece=angle)

def inspect(args):
    repo=args.repo.resolve(); v=repo/'Varliklar'
    delivery=args.teslim.resolve()
    folder=delivery/'Kadro-HD'
    y=load(folder/'Yerlesim.json')
    text=(folder/'Yerlesim.html').read_text(encoding='utf8')
    payload=json.loads(re.search(r'<script[^>]+id="positions"[^>]*>(.*?)</script>',text,re.S)[1])
    plan_path=v/'Plan/plan.json'; layout_path=v/'Plan/yerlesim.json'
    meta=load(plan_path); layout=load(layout_path); scenes=layout['scenes']
    check(y['kaynakSha256']==sha(layout_path) and y['planSha256']==sha(plan_path),'Kaynak özeti')
    check(y['eksen']==layout['axes'] and layout['units']==y['birim']=='m' and y['eksen']['front']=='+z' and
        y['eksen']['yaw']=='rad' and y['eksen']['z']=='güney' and y['eksen']['x']=='doğu','Sahne eksenleri')
    catalog=load(v/'Plan/katalog.json'); names={p['id']:p['name'] for p in catalog['collection']}
    roles={r['code']:r for r in load(v/'Kadro-HD/kadro.json')}
    old=load(v/'Hareket/dizin.json')
    missions={m['id']:m for m in meta['missions']}
    duty={m['scene']:m for m in meta['missions']}
    assets={p['id']:p for p in meta['assets']}
    active={p['kod'] for p in load(folder/'dizin.json')['kadro']}
    check(active==set(y['hd'])=={code for code,r in payload['kadro'].items() if r.get('kart')},'Yayınlanan HD kodları')
    canonical={r['id']:r['code'] for r in roles.values()}
    check(set(canonical)=={key for key,r in assets.items() if r['category']=='kadro'}==set(old),'Kimlik sözlüğü')
    legacy={}; aliases={}
    for code,r in roles.items():
        ident=r['id']; register=old[ident]
        check(names[ident]==assets[ident]['name']==r['name']==register['name'],'Karakter adı '+code)
        check(r['height']==register['height'] and r['clips']==[c['id'] for c in register['clips']],'Boy veya klip '+code)
        if code!=register['code']:aliases[code]=register['code']
        with (v/f'GLB/Cesit/{ident}-tripo.glb').open('rb') as f:
            doc=header(f)[0]
        mesh,=[i for i,n in enumerate(doc['nodes']) if 'mesh' in n]
        legacy[code]=world(doc)[mesh]
    models={};soles={};rest_warnings={}
    for code in sorted(active):
        result,feet=measure(v,roles[code],args.klip)
        check(abs(result['boy']-result['boy_hedef'])<.001 and abs(result['taban_mm'])<=.1,code+' ölçek ve taban')
        check(all(abs(value)<90 for value in result['yon_derece'].values()),code+' +Z yönü')
        # Başlangıçtaki iki ayağı ayrı denetle. Hareketli klip ve arazi sınamaları
        # rapor kipinde de zorunlu kalır.
        if max(map(abs,result['ayak_mm']))>1.:
            rest_warnings[code]=result['ayak_mm']
            check(args.taban_raporu,code+' dinlenme tabanı '+str(result['ayak_mm'])+' mm')
        if args.klip:check(not any(c['zemin_alti_6mm'] for c in result['klip'].values()),code+' klipte ayak kotu')
        if code in active:check(sha(folder/'Modeller'/(code+'.glb'))==result['sha256'],code+' yayımlanmış kopya')
        models[code]=result
        soles[code]=[p[p[:,1]<=p[:,1].min()+.012] for p in feet]
    adapted=json.loads(subprocess.check_output(['node',str(HERE.parent/'uyarla.mjs'),str(v)]))
    check(y.get('donemSha256')==sha(v/'Plan/anitsahneleri.mjs') and y.get('anitSha256')==sha(v/'Mekan/tarih.mjs'),
          'Dönem uyarlamasının özeti')
    check(all(payload['varlik'][k][0]==name for k,name in names.items() if k in payload['varlik']),'Model adları')
    assert_json={r['konum']:r for r in y['yerlesim']}
    csvrows=list(csv.DictReader((delivery/'Sahneler/sahne-konumlari.csv').open(encoding='utf-8-sig')))
    csvlist=[r for r in csvrows if r['Katman']=='kadro']
    csvmap={r['Konum']:r for r in csvlist}
    byid={p['id']:(k,p) for k,s in scenes.items() for p in s['placements'] if p['layer']=='kadro'}
    check(len(assert_json)==len(y['yerlesim'])==len(csvlist)==len(byid)==payload['toplam']==624,'Kişi kayıt sayısı')
    check(set(assert_json)==set(csvmap)==set(byid),'Kişi kayıt kimlikleri')
    locations={e['sahne'] for e in y['yerlesim']}
    check(set(payload['sahne'])==locations and len(locations)==y['sahne']==116,'Sahne sayısı')
    check(set(roles)==set(r['kod'] for r in y['yerlesim']) and len(roles)==42,'Kadro kapsamı')
    actor_tasks=[(m,t) for m in missions.values() for t in m['tasks'] if t['asset'] in canonical]
    for m,t in actor_tasks:
        row=assert_json[t['placementId']]
        check(row['oyun']==t['asset'] and row['gorev']==m['id'],t['id']+' kişi görevi')
    for k,e in assert_json.items():
        sid,p=byid[k]; m=duty[sid];stage=payload['sahne'][sid]; c=csvmap[k]
        oid=e['oyun'];code=e['kod']
        check(e['sahne']==sid==c['Sahne'] and oid==p['asset']==c['Varlık']==roles[code]['id'] and
            e['grup']==p['group']==c['Grup'] and e['gorev']==m['id']==c['Bölüm']==stage['gorev'] and
            e['donem']==m['period']==stage['donem'] and m['period'] in assets[oid]['periods'],k+' kimlik')
        check(e['x']==p['x']==float(c['X (m)']) and e['z']==p['z']==float(c['Z (m)']) and
            e['yaw']==p['yaw'] and abs(turn(e['yaw']-math.radians(float(c['Y dönüşü (°)']))))<1.e-7 and
            all(e['olcek']==float(c['Ölçek '+axis])==p['scale'] for axis in 'XYZ') and
            float(c['Y (m)'])==p.get('y',0)==e.get('y',0)==0,k+' CSV dönüşüm')
        check(next(row for row in stage['konum'] if row[7]==k)==info_points([p])[0],k+' HTML dönüşüm')
        check(sid in payload['kadro'][code]['yer'] and payload['kadro'][code]['oyun']==oid,k+' HTML karakter')
    records=[]; migrated=Counter(); zero=[]; overlays=Counter(); worst=0.
    archive=zipfile.ZipFile(delivery/'Sahneler.zip') if args.zip else None
    near_page=[];near_base=[];near_adapt=[];dir_counts=Counter()
    for scene,s in scenes.items():
        file='sahne-'+scene+'.glb'
        with (delivery/'Sahneler'/file).open('rb') as f:
            head=header(f);doc=head[0];matrices=world(doc)
            root,=[node['extras'] for node in doc['nodes'] if 'placements' in node.get('extras',{})]
            check(root['sceneId']==scene and root['unitMeters']==1,scene+' metre')
            finals=root['placements']
            cast={p['id']:p for p in finals if p['layer']=='kadro'}
            check(set(cast)=={p['id'] for p in s['placements'] if p['layer']=='kadro'},scene+' sahne kimliği')
            if not cast:zero.append(scene);continue
            draw=instances(f,head,cast,matrices)
            check(set(draw)==set(cast),scene+' örnekler')
            actual=[[p['asset'],p['matrix'][12],p['matrix'][14],p['yaw'],math.hypot(*p['matrix'][:3]),p['layer'],p['group'],p['id']] for p in finals]
            raw=info_points(s['placements'])
            page=payload['sahne'][scene]['konum']
            shaped=info_points(adapted['sahne'][scene])
            finalmap={p[7]:p for p in actual}
            for a,b in zip(raw,shaped):
                if a[0]!=b[0]:overlays[scene]+=1
                check(b[0]==finalmap[b[7]][0],b[7]+' Atölye uyarlaması')
            if archive:
                with archive.open(file) as z:
                    editable=header(z)[0]
                editm=world(editable)
                edit={n['extras']['placementId']:(i,n) for i,n in enumerate(editable['nodes']) if 'placementId' in n.get('extras',{})}
            floor=terrain(f,head,matrices)
            for key,entry in cast.items():
                r=assert_json[key]; code=r['kod']; x,z,yaw=r['x'],r['z'],r['yaw']
                check(entry['asset']==r['oyun'] and entry['group']==r['grup'] and entry['variant']=='tripo',key+' sahne verisi')
                anchor=at(r)
                check(np.allclose(transform(entry),anchor,atol=1.e-8,rtol=0),key+' yerleştirme matrisi')
                err=float(np.max(np.abs(draw[key]-anchor@legacy[code])))
                check(err<1.e-5,key+' gerçek örnek matrisi '+str(err))
                worst=max(worst,err)
                if archive:
                    idx,n=edit[key]
                    check(n['extras']['asset']==r['oyun'] and np.allclose(editm[idx],anchor,atol=1.e-6,rtol=0),key+' düzenlenebilir üst düğüm')
                    child,=n['children']
                    check(np.allclose(editm[child],draw[key],atol=1.e-5,rtol=0),key+' düzenlenebilir alt düğüm')
                heading=direction(yaw);dir_counts[heading]+=1
                ext=draw[key]
                offset=deg(math.atan2(ext[0,2],ext[2,2])-yaw)
                migrated[180 if abs(offset)>=179.999 else round(offset,1)]+=1
                gap=floor(np.array([[x,0.,z]]))
                distances=nearby(x,z,actual,names)
                expected=[dict(ad=name,konum=uid,metre=dist,oyun=finalmap[uid][0]) for name,dist,uid in distances]
                check(r.get('yakin')==expected,key+' en yakın üç kayıt')
                for seq,log in [(page,near_page),(raw,near_base),(shaped,near_adapt)]:
                    prev=nearby(x,z,seq,names)
                    if distances!=prev:log.append([key,scene,prev[0]!=distances[0]])
                row=dict(kod=code,konum=key,sahne=scene,yon=heading,
                    zemin_mm=round(gap,4),eski_aci_farki=offset,
                    eski_y=round(float(ext[1,3]),5),eski_olcek=round(float(np.linalg.norm(ext[:3,1])),5),
                    yakin=distances[0],grup=r['grup'],meslek_ornegi=focus(r,finals,names))
                if code in soles:
                    row['ayak_mm']=[round(floor(p@anchor[:3,:3].T+anchor[:3,3]),5) for p in soles[code]]
                    row['yanlis_boy']=round(row['eski_olcek']*models[code]['boy'],4)
                    margin=min(clearance(x,z,p,adapted['varlik']) for p in actual if p[5]!='kadro')
                    row['plan_payi_m']=round(margin-r['olcek']*models[code]['yatay_yaricap'],4)
                records.append(row)
    if archive:archive.close()
    stats=lambda log:dict(ilk=sum(e[2] for e in log),uc=len(log),sahne=len({e[1] for e in log}))
    check(not near_adapt,'Atölye uyarlaması eksik '+str(near_adapt[:3]))
    check(not near_page,'Yerleşim ekranında farklı yakınlıklar '+str(near_page[:3]))
    copies=[p for p in records if 'ayak_mm' in p]
    check(all(abs(gap)<=6 for p in copies for gap in p['ayak_mm']),'HD taban kotu')
    playable=[p for p in records if duty[p['sahne']]['id'].startswith(('1.','2.')) and duty[p['sahne']]['id']<='2.06']
    students=[r for r in records if r['sahne']=='iznik' and r['kod']=='K06']
    check(len(students)==4 and all(r['meslek_ornegi']['konum']=='iznik-davud-1' for r in students),'İznik dersi')
    report=dict(kadro=len(roles),dinlenmede_bir_mm_ustu=rest_warnings,konum=len(records),sahne=len(locations),kisi_olmayan_sahneler=sorted(zero),
        kisi_hedefli_gorev=len(actor_tasks),yakinlik_kaydi=sum(len(r['yakin']) for r in y['yerlesim']),
        klip_anahtari=sum(c['anahtar'] for m in models.values() for c in m.get('klip',{}).values()),
        eski_y_sifir_disi=sum(abs(r['eski_y'])>1.e-5 for r in records),
        eski_olcek_araligi=[min(p['eski_olcek'] for p in records),max(p['eski_olcek'] for p in records)],
        iznik_ogrenci_hoca_max_fark_derece=max(abs(r['meslek_ornegi']['hedef_yon_farki_derece']) for r in students),
        en_az_plan_payi_m=min(r['plan_payi_m'] for r in copies),
        yayin_hd=sorted(active),olculen_hd=sorted(models),olculen_konum=len(copies),eski_kod_istisna=aliases,
        eski_ornek_donus_farki_derece=migrated,ornek_matrisi_maks_fark=worst,
        duzenlenebilir_glb=args.zip,yon_sayilari=dir_counts,
        donem_model_sayisi=sum(overlays.values()),donem_model_sahne=len(overlays),
        en_yakin_uc_fark=dict(ilk_plan=stats(near_base),yerlesim_sayfasi=stats(near_page),atolye=stats(near_adapt)),
        en_buyuk_merkez_kotu_mm=max(abs(r['zemin_mm']) for r in records),
        en_buyuk_ayak_kotu_mm=max(abs(t) for r in copies for t in r['ayak_mm']),
        gorev_206_sonuna_kadar=dict(sahne=len(set(v['sahne'] for v in playable)),konum=len(playable)),
        modeller=models)
    if args.oyun:
        report['paketler']={file.name:game(file,old,models,canonical,adapted['sahne']) for file in
            (repo/'Kaynak/oyun3d/Sogut-ve-Bursa.html',delivery/'Sehirler.html')}
    if args.ayrinti:
        report['kayitlar']=records;report['sayfa_fark']=near_page;report['ilk_plan_fark']=near_base
    return report

if __name__=='__main__':
    cmd=argparse.ArgumentParser(description=__doc__)
    cmd.add_argument('repo',type=Path)
    cmd.add_argument('teslim',type=Path)
    cmd.add_argument('--zip',action='store_true',help='Düzenlenebilir Sahneler.zip içindeki üst düğümleri de denetle.')
    cmd.add_argument('--klip',action='store_true',help='Yayımlanan tüm HD modellerin her hareket anahtarında ayakkabı kotunu ölç.')
    cmd.add_argument('--taban-raporu',action='store_true',help='Başlangıç pozunda 1 mm üstündeki tekil ayakları listeleyip arazi ve klip ölçümlerine devam et.')
    cmd.add_argument('--oyun',action='store_true',help='Gömülü klip paketlerinin özetlerini ve görev bağlantılarını da doğrula.')
    cmd.add_argument('--ayrinti',action='store_true',help='Kişi kayıtlarını da göster.')
    print(json.dumps(inspect(cmd.parse_args()),ensure_ascii=False,allow_nan=False,indent=2))
