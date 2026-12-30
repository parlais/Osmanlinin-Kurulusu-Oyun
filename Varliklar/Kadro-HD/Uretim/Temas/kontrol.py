#!/usr/bin/env python3
"""HD ellerin uç geometrisi ve baskın kemik aileleri. Hareket ve model salt okunur.

python3 -B kontrol.py /depo --kod K20 K28 --cikti eller.json
python3 -B kontrol.py /depo --cikti kadro.json
--dizin /hazirlik seçilirse model /hazirlik/Kxx/Kxx.glb yolundan alınır.
Geometrik tepe sayısı, baskın eklem ve beklenen aile birbirinden bağımsız ölçülür.
"""
from pathlib import Path
import argparse, hashlib, json, os, subprocess, sys, struct, tempfile
from functools import lru_cache

sys.dont_write_bytecode=True
for key in ('OPENBLAS_NUM_THREADS','OMP_NUM_THREADS','MKL_NUM_THREADS','NUMEXPR_NUM_THREADS'):
    os.environ[key]='1'
import numpy as np
from scipy.optimize import linear_sum_assignment
from scipy.spatial.transform import Rotation

CODES=tuple(f'K{i:02d}' for i in range(1,43))
FAMILY=('Pinky','Ring','Mid','Index','Thumb')
# Aynı Node sürecinde yalnız gerekli dört özniteliği ve üçgenleri aç.
# Dokular ve klipler görüntü veya geçici dosya olarak açılmaz.
NODE=r"""
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
const {MeshoptDecoder}=await import(pathToFileURL(process.argv[1]).href)
await MeshoptDecoder.ready
function emit(buf){
    const size=Buffer.alloc(4)
    size.writeUInt32LE(buf.length)
    fs.writeSync(1,size)
    let offset=0
    while(offset<buf.length)offset+=fs.writeSync(1,buf,offset,buf.length-offset)
}
for(const file of process.argv.slice(2)){
    const glb=fs.readFileSync(file)
    if(glb.toString('ascii',0,4)!=='glTF'||glb.readUInt32LE(4)!==2||
       glb.readUInt32LE(8)!==glb.length)throw Error(file+' geçersiz GLB')
    const n=glb.readUInt32LE(12)
    const doc=JSON.parse(glb.toString('utf8',20,20+n))
    const raw=glb.subarray(28+n)
    const prim=doc.meshes[0].primitives[0]
    if(doc.meshes.length!==1||doc.meshes[0].primitives.length!==1||
       (prim.mode??4)!==4||doc.skins.length!==1)throw Error('Tek HD vücut gerekli '+file)
    const attr={},arrays=[]
    for(const key of ['POSITION','JOINTS_0','WEIGHTS_0','indices']){
        const index=key==='indices'?prim.indices:prim.attributes[key]
        const a=doc.accessors[index],v=doc.bufferViews[a.bufferView]
        const ext=v.extensions?.EXT_meshopt_compression
        if(a.sparse)throw Error('Seyrek öznitelik '+file)
        let out
        if(ext){
            out=Buffer.alloc(ext.count*ext.byteStride)
            const start=ext.byteOffset||0
            MeshoptDecoder.decodeGltfBuffer(out,ext.count,ext.byteStride,
                raw.subarray(start,start+ext.byteLength),ext.mode,ext.filter||'NONE')
        }else{
            if(v.buffer!==0)throw Error('Gömülü GLB gerekli '+file)
            const start=v.byteOffset||0
            out=raw.subarray(start,start+v.byteLength)
        }
        attr[key]=[a.count,a.componentType,!!a.normalized,a.byteOffset||0,v.byteStride||0]
        arrays.push(out)
    }
    const sha256=createHash('sha256').update(glb).digest('hex')
    emit(Buffer.from(JSON.stringify({sha256,attr,nodes:doc.nodes,joints:doc.skins[0].joints,
        handRevision:doc.extras?.handRevision||null})))
    for(const a of arrays)emit(a)
}
"""
def block(pipe):
    size=pipe.read(4)
    if len(size)!=4:raise ValueError('HD çözme işlemi beklenmedik biçimde durdu')
    n,=struct.unpack('<I',size)
    data=pipe.read(n)
    if len(data)!=n:raise ValueError('GLB özniteliği eksik')
    return data

def decode(pipe):
    meta=json.loads(block(pipe))
    arrays={}
    for key,(count,kind,norm,offset,stride) in meta['attr'].items():
        cols={'POSITION':3,'indices':1}.get(key,4)
        dt=np.dtype({5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}[kind])
        raw=block(pipe)
        x=np.ndarray((count,cols),dt,raw,offset=offset,strides=(stride or cols*dt.itemsize,dt.itemsize))
        arrays[key]=np.maximum(-1,x.astype(float)/np.iinfo(dt).max) if norm else x
    p=arrays['POSITION'].astype(float)
    j=arrays['JOINTS_0'].astype(np.int32)
    w=arrays['WEIGHTS_0'].astype(float)
    tri=arrays['indices'].reshape(-1,3).astype(np.int32)
    if (len(j)!=len(p) or len(w)!=len(p) or j.min()<0 or j.max()>=len(meta['joints'])
            or tri.min()<0 or tri.max()>=len(p) or not np.isfinite(p).all()
            or not np.isfinite(w).all() or w.min()<0 or abs(w.sum(1)-1).max()>1e-4):
        raise ValueError('Yüzey, kemik veya ağırlık dizisi geçersiz')
    return meta,p,j,w,tri

def rest(nodes):
    parents={child:i for i,n in enumerate(nodes) for child in n.get('children',[])}
    @lru_cache(None)
    def matrix(i):
        n=nodes[i]
        if 'matrix' in n:local=np.asarray(n['matrix'],float).reshape(4,4).T
        else:
            local=np.eye(4)
            local[:3,:3]=Rotation.from_quat(n.get('rotation',[0,0,0,1])).as_matrix()*np.array(n.get('scale',[1,1,1]))
            local[:3,3]=n.get('translation',[0,0,0])
        return matrix(parents[i])@local if i in parents else local
    return {node['name']:matrix(i)[:3,3] for i,node in enumerate(nodes) if 'name' in node}

def branches(level,edges):
    """Yüzeyi uçtan bileğe tara. İki dal birleşince kısa dalın belirginliğini ölç."""
    order=np.argsort(-level,kind='stable')
    rank=np.empty_like(order);rank[order]=np.arange(len(order))
    prior=[[] for _ in order]
    for a,b in rank[edges].tolist():
        if a!=b:prior[max(a,b)].append(min(a,b))
    parent=list(range(len(order)))
    def root(i):
        while parent[i]!=i:
            parent[i]=parent[parent[i]];i=parent[i]
        return i
    for i,neighbors in enumerate(prior):
        for j in neighbors:
            a,b=root(i),root(j)
            if a==b:continue
            if a>b:a,b=b,a
            if b!=i:yield order[b],level[order[b]]-level[order[i]]
            parent[b]=a
    yield order[0],np.ptp(level)

def identify(points,tri,wrist,marks):
    # Dikiş kopyaları yalnız topoloji çözümünde kaynaklanır.
    _,first,rev=np.unique(np.rint(points*1e5).astype(np.int32),axis=0,return_index=True,return_inverse=True)
    xyz=points[first]*1000
    f=rev.ravel()[tri]
    edges=np.stack((f.ravel(),np.roll(f,-1,axis=1).ravel()),axis=1)
    def unit(x):return x/max(np.linalg.norm(x),1e-12)
    axis=unit(marks[:4,2].mean(0)-wrist)
    lateral=marks[3,0]-marks[0,0]+marks[3,2]-marks[0,2]
    lateral=unit(lateral-axis*(lateral@axis))
    p=xyz-wrist*1000
    y=p@axis;x=p@lateral
    min_length=max(10.,.066*y.max())
    def detect(level):
        found=[]
        for i,length in branches(level,edges):
            if y[i]<=54. or length<1.5:continue
            if (length>=min_length and y[i]>.38*y.max()) or y[i]>.62*y.max():
                found.append((int(i),float(length)))
        return sorted(found,key=lambda item:x[item[0]])
    raw=detect(y)
    rows=[(i,depth,'boyuna') for i,depth in raw]
    # Hiçbir aday ağırlığına bakılarak seçilmez. Beş tepe bulunmazsa
    # bilekten uzaklık ve iki eğik tarama yalnız yeni yüzey uçları sunar.
    if len(raw)<5:
        for method,level in [('radyal',np.linalg.norm(p,axis=1)),('eğik+',y+.34*x),('eğik-',y-.24*x)]:
            for i,depth in detect(level):
                if all(np.linalg.norm(xyz[i]-xyz[j])>10 for j,_,_ in rows):
                    rows.append((i,depth,method))
            if len(rows)>=5:break
    target=1000*(marks[:,2]+.92*(marks[:,2]-marks[:,1]))
    choices={};used=set()
    method='Boyuna dallar, serçeden başparmağa'
    if rows:
        coords=xyz[[i for i,_,_ in rows]]
        distances=np.linalg.norm(target[:,None]-coords[None,:],axis=2)
        # Beş aday varken olağan anatomik sırayı kullan. Aykırı durumları
        # terminal boğumların bağ konumlarıyla bire bir eşleştir.
        if len(raw)==5 and np.max(np.diag(distances))<=42:
            assignment=zip(range(5),range(5))
        else:
            method='Dallar ve son boğum uzantısına en yakın bire bir atama'
            assignment=zip(*linear_sum_assignment(distances))
        for a,b in assignment:
            if distances[a,b]>42:continue
            i,depth,label=rows[b]
            choices[FAMILY[a]]=(xyz[i],depth,label,float(distances[a,b]))
            used.add(int(b))
    extra=[xyz[i].round(2).tolist() for b,(i,_,_) in enumerate(rows) if b not in used]
    return choices,len(raw),method,extra

def support(center,p,j,w,names,reference,radius):
    near=np.flatnonzero(np.sum((p*1000.-center)**2,axis=1)<=radius**2)
    if not len(near):raise ValueError('Uca yakın köşe yok')
    total=np.bincount(j[near].ravel(),weights=w[near].ravel(),minlength=len(names))
    total/=total.sum()
    weights={}
    for index in np.flatnonzero(total>0):
        label=names[index]
        if label[2:-1] in FAMILY and label[-1:] in ('1','2','3'):label=label[:-1]
        weights[label]=weights.get(label,0.)+float(total[index])
    ranked=sorted(weights.items(),key=lambda x:-x[1])
    lead,ratio=ranked[0]
    return dict(kose=len(near),beklenen=reference,baskin=lead,oran=round(ratio,6),
        beklenenOran=round(weights.get(reference,0.),6),uygun=lead==reference,
        kemik=names[int(np.argmax(total))],kemikOran=round(float(total.max()),6),
        aileler={n:round(a,6) for n,a in ranked if a>=5e-7})

def measure(et,code,data,radius):
    meta,p,j,w,f=data
    nodes=meta['nodes'];bones=rest(nodes)
    labels=[nodes[i]['name'] for i in meta['joints']]
    record=dict(sha256=meta['sha256'],elDuzeltmesi=meta['handRevision'],uyari=[])
    for side in 'RL':
        wrist=bones[side+'_Hand']
        joints=np.stack([[bones[side+'_'+tag+str(i)] for i in (1,2,3)] for tag in FAMILY])
        # crop işlevi anatomik el bileşenini çıkarır. Hazır beş uç döndürse
        # bile uç sayısını bağımsız olarak yüzey dallarından tekrar belirle.
        ids,points,faces,_=et.crop(p,f,wrist,joints[::-1],side)
        selected,count,rule,extras=identify(points,faces,wrist,joints)
        missing=[tag for tag in FAMILY if tag not in selected]
        hand=record[side]=dict(boyunaAday=count,atanan=len(selected),yontem=rule,
            eksik=missing,fazlaMm=extras,uclar={})
        if count!=5 or missing or extras:record['uyari'].append(side+' elin uç geometrisini incele')
        for tag in FAMILY:
            if tag not in selected:continue
            center,depth,method,gap=selected[tag]
            field=support(center,points,j[ids],w[ids],labels,side+'_'+tag,radius)
            hand['uclar'][tag]=dict(dunyaMm=center.round(3).tolist(),ayriMm=round(depth,3),
                tespit=method,eklemUzantisiMm=round(gap,3),**field)
            if not field['uygun']:record['uyari'].append(side+'_'+tag+' → '+field['baskin'])
            elif field['oran']<.5:record['uyari'].append(side+'_'+tag+' düşük baskınlık')
    return record

def audit(repo,codes,folder=None,radius=11.):
    root=Path(repo).resolve()
    sys.path.insert(0,str(root/'Varliklar/Kadro-HD/Uretim/Temas'))
    import el_temas as et
    decoder=root/'Kaynak/oyun3d/node_modules/meshoptimizer/index.js'
    if not decoder.is_file():raise FileNotFoundError(decoder)
    paths=[]
    for code in codes:
        if folder:
            path=Path(folder)/code/(code+'.glb')
            if code=='K31' and not path.exists():path=path.with_name('Ayse-Hatun.glb')
        else:path=et.model_path(code)
        if not path.is_file():raise FileNotFoundError(path)
        paths.append(str(path.resolve()))
    info=dict(surum=1,yaricapMm=radius,
        tanima='Bağ pozu. Bilek yönündeki dallar, gerekirse radyal ve eğik dallar. En az 1,5 mm belirginlik. Beş adayda anatomik sıra, diğer durumlarda son boğum uzantılarına 42 mm içinde bire bir atama. Eksik ve fazla adaylar işaretlenir.',
        olcum='Elin seçili yüzeyinde belirtilen yarıçapa giren köşelerin normalize ortalaması. Aynı parmağın boğumları tek ailede toplanır.',
        kadro={})
    with subprocess.Popen(['node','--input-type=module','-e',NODE,str(decoder),*paths],stdout=subprocess.PIPE) as proc:
        try:
            for code in codes:
                info['kadro'][code]=measure(et,code,decode(proc.stdout),radius)
        except BaseException:
            proc.terminate()
            raise
        if proc.wait():raise RuntimeError('Meshopt çözümü tamamlanamadı')
    hands=[a[side] for a in info['kadro'].values() for side in 'RL']
    tips=[v for h in hands for v in h['uclar'].values()]
    info['ozet']=dict(kisi=len(codes),el=len(hands),besBoyunaAday=sum(h['boyunaAday']==5 for h in hands),
        atanan=len(tips),dogruAile=sum(v['uygun'] for v in tips),
        eksik=sum(len(h['eksik']) for h in hands),fazla=sum(len(h['fazlaMm']) for h in hands),
        incele=[k for k,v in info['kadro'].items() if v['uyari']])
    return info

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('repo',type=Path)
    ap.add_argument('--kod',nargs='+',choices=CODES,default=CODES)
    ap.add_argument('--dizin',type=Path)
    ap.add_argument('--yaricap',type=float,default=11.)
    ap.add_argument('--cikti',type=Path)
    args=ap.parse_args()
    if not (0<args.yaricap<100):ap.error('Yarıçap 0–100 mm arasında olmalı.')
    if args.cikti and args.cikti.suffix.lower()!='.json':ap.error('JSON uzantısı gerekli.')
    report=audit(args.repo,list(dict.fromkeys(args.kod)),args.dizin,args.yaricap)
    if not args.cikti:
        print(json.dumps(report,ensure_ascii=False,allow_nan=False))
        return
    args.cikti.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile('w',dir=args.cikti.parent,delete=False,encoding='utf-8') as out:
        json.dump(report,out,ensure_ascii=False,allow_nan=False,indent=2)
        out.write('\n')
    os.replace(out.name,args.cikti)
    print(json.dumps(report['ozet'],ensure_ascii=False))
if __name__=='__main__':main()
