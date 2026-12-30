"""Sağ önkolunda kumaş sergileyen K31 için ayrı, durağan bir sahne çıkarır."""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
import json
import sys

from tak import Data, np, Rotation, deepcopy, vector, attach, check, glb, source

# +Y yukarı, +Z ön. Sağ dirsek biraz yana açılır, önkol hafifçe yükselir.
DEFAULTS = {
    'R_Upperarm':[-.37,-.92,.18], 'R_Forearm':[.22,.12,.97],
    'L_Upperarm':[.28,-.95,-.06], 'L_Forearm':[.11,-.97,.22]
}


def unit(v):
    return v / np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-10)


def pose(body, directions, grip=None, spread=None):
    """Kemiğin yönünü dünya uzayında seçer. Eksen çevresinde gereksiz burgu eklemez."""
    channels, angles = {}, {}
    names = {**DEFAULTS, **directions}
    for side in ('R_', 'L_'):
        for b, tail in [('Upperarm','Forearm'),('Forearm','Hand'),('Hand','Mid1')]:
            name = side+b
            if name not in names:
                continue
            j, end = body.keys[name], body.keys[side+tail]
            prior = body.pose(channels)[0]
            parent = Rotation.from_matrix(prior[body.parents[j],:3,:3])
            start = prior[end,:3,3] - prior[j,:3,3]
            goal = vector(names[name])
            check(min(np.linalg.norm(start),np.linalg.norm(goal))>1e-4, 'Düzeltme yönü geçersiz.')
            u, v = unit(start), unit(goal)
            q = np.r_[np.cross(u,v),1+np.dot(u,v)]
            check(np.linalg.norm(q)>1e-6, 'Tam ters hareket için ara yön gerekli.')
            delta = Rotation.from_quat(q)
            new = parent.inv()*delta*Rotation.from_matrix(prior[j,:3,:3])
            channels[(j,'rotation')] = new.as_quat()[None]
            angles[name] = round(float(np.rad2deg(delta.magnitude())),2)
            if b=='Forearm' and side+'ElbowShareBone' in body.keys:
                share = body.keys[side+'ElbowShareBone']
                if body.parents[share] == j:
                    half = Rotation.from_rotvec(delta.as_rotvec()*.5)
                    rot = (parent*new).inv()*half*Rotation.from_matrix(prior[share,:3,:3])
                    channels[(share,'rotation')] = rot.as_quat()[None]
    for side,config in (grip or {}).items():
        check(side in ('L','R'),'El adı geçersiz.')
        hand=side+'_'
        start=body.pose(channels)[0]
        def base(label):
            return start[body.keys[hand+label],:3,3]
        axis=unit(base('Index1')-base('Pinky1'))
        if side=='L':
            axis=-axis
        for finger,values in config.items():
            check(finger in ('Index','Mid','Ring','Pinky','Thumb'),'Parmak adı geçersiz.')
            for part,value in enumerate(vector(values),1):
                if abs(value)<=1.e-6:continue
                name=hand+finger+str(part)
                j=body.keys[name]
                before=body.pose(channels)[0]
                parent=Rotation.from_matrix(before[body.parents[j],:3,:3])
                current=Rotation.from_matrix(before[j,:3,:3])
                # Başparmağın kavrama yönü, diğer parmaklarınkine karşıdır.
                line=axis if finger!='Thumb' else unit(np.cross(axis,base('Mid1')-base('Hand')))
                r=Rotation.from_rotvec(line*np.deg2rad(value))
                channels[(j,'rotation')]=(parent.inv()*r*current).as_quat()[None]
                angles[name]=float(value)
            # İlk boğumdan yelpaze gibi aç. Kıvrılmış parmakların arası korunur.
            split=float((spread or {}).get(side,{}).get(finger,0.))
            if split:
                name=hand+finger+'1'
                j=body.keys[name]
                before=body.pose(channels)[0]
                parent=Rotation.from_matrix(before[body.parents[j],:3,:3])
                current=Rotation.from_matrix(before[j,:3,:3])
                toward=before[body.keys[hand+finger+'2'],:3,3]-before[j,:3,3]
                line=unit(np.cross(toward,axis))
                r=Rotation.from_rotvec(line*np.deg2rad(split))
                channels[(j,'rotation')]=(parent.inv()*r*current).as_quat()[None]
                angles[name+'_spread']=split
    return body.pose(channels)[0], angles


def mul(a,b):
    """xyzw düzeninde kuaterniyon çarpımı."""
    xyz = a[...,:3]*b[...,3:] + b[...,:3]*a[...,3:] + np.cross(a[...,:3],b[...,:3])
    return np.concatenate([xyz,a[...,3:]*b[...,3:]-np.sum(a[...,:3]*b[...,:3],axis=-1,keepdims=True)],axis=-1)


def bend(body, posed):
    """Dirsek kesitini koruyan çift kuaterniyon karışımı. Diğer bölgeler birebir kalır."""
    rest = body.pose()[0, body.joints]
    transform = posed[body.joints] @ np.linalg.inv(rest)
    rot = Rotation.from_matrix(transform[:,:3,:3]).as_quat()
    dual = .5*mul(np.column_stack((transform[:,:3,3], np.zeros(len(transform)))),rot)
    ix = body.attr('JOINTS_0')
    w = body.attr('WEIGHTS_0')
    dominant = ix[np.arange(len(w)),np.argmax(w,axis=1)]
    signed = w*np.where(np.einsum('nci,ni->nc',rot[ix],rot[dominant])<0,-1.,1.)
    r = np.einsum('nci,nc->ni',rot[ix],signed)
    d = np.einsum('nci,nc->ni',dual[ix],signed)
    norm = np.linalg.norm(r,axis=1,keepdims=True)
    check(norm.min()>.25, 'Karışımda tekillik.')
    r,d = r/norm,d/norm
    # Gerçek kısmı birime getir. Skaler eksendeki dual bileşen ötelemeye girmez.
    shift = 2*mul(d,r*np.array([-1,-1,-1,1]))[:,:3]
    move = (np.linalg.norm(r[:,:3],axis=1)>1e-8)|(np.linalg.norm(shift,axis=1)>1e-8)
    out = {k:body.attr(k).copy() for k in ('POSITION','NORMAL','TANGENT','TEXCOORD_0')}
    if move.any():
        turn = Rotation.from_quat(r[move])
        out['POSITION'][move] = turn.apply(out['POSITION'][move])+shift[move]
        for name in ('NORMAL','TANGENT'):
            out[name][move,:3] = turn.apply(out[name][move,:3])
    return out


def arm_mask(body,side='R',hand=True,sleeve=False):
    """Baskın eklemi ele, parmaklara veya kola bağlı olan yüzler."""
    names=np.array([body.nodes[i]['name'] for i in body.joints])
    ix=body.attr('JOINTS_0')
    w=body.attr('WEIGHTS_0')
    main=names[ix[np.arange(len(ix)),w.argmax(1)]]
    fingers=('Thumb','Index','Mid','Ring','Pinky')
    labels=['Hand']+[x+str(v) for x in fingers for v in range(1,4)] if hand else []
    if sleeve:
        labels+=['Upperarm','Forearm','ElbowShareBone','UpperarmTwist01','UpperarmTwist02']
    use=np.isin(main,[side+'_'+x for x in labels])
    f=body.acc(body.doc['meshes'][0]['primitives'][0]['indices']).reshape(-1,3)
    return use[f].any(1)


def correct(body,attrs,factor,side='R',sleeve=False):
    """Eklemde ters katlanan çok küçük yüzleri, dikişleri açmadan düzelt."""
    check(0.<factor<=.5,'Düzeltme oranı geçersiz.')
    mask=arm_mask(body,side,hand=not sleeve,sleeve=sleeve)
    tris=body.acc(body.doc['meshes'][0]['primitives'][0]['indices']).reshape(-1,3)[mask]
    ids,index=np.unique(tris,return_inverse=True)
    index=index.reshape(-1,3)
    base=body.attr('POSITION')[ids].astype(float)
    p=attrs['POSITION'][ids].astype(float)
    norm=unit(attrs['NORMAL'][tris].astype(float).sum(1))
    before=unit(body.attr('NORMAL')[tris].astype(float).sum(1))
    def area(points,n):
        a,b,c=points[index].transpose(1,0,2)
        return (np.cross(b-a,c-a)*n).sum(1)
    target=area(base,before)*factor
    old=p.copy()
    unique,weld=np.unique(base.round(7),axis=0,return_inverse=True)
    weld=weld.reshape(-1)
    # Yüzün normal yönüne izdüşen alanı küçüldüğünde üç köşeye alanın
    # gradyanı oranında düzeltme dağıt. Komşu UV adaları aynı ötelemeyi alır.
    count,rate,limit=(72,.29,.006) if sleeve else (15,.85,.003)
    for _ in range(count):
        now=area(p,norm)
        use=(now<target)&(target>0)
        if not use.any():break
        f=index[use]
        grad=np.cross(np.roll(p[f],-1,axis=1)-np.roll(p[f],1,axis=1),norm[use,None])
        scale=(target[use]-now[use])/np.maximum(1.e-22,np.square(grad).sum((1,2)))
        delta=np.zeros_like(unique)
        np.add.at(delta,weld[f],rate*grad*scale[:,None,None])
        p+=delta[weld]
    shift=np.linalg.norm(p-old,axis=1)
    check(shift.max()<limit and not np.any((area(p,norm)<0)&(target>0)), 'Eklem katı düzeltilemedi.')
    attrs['POSITION'][ids]=p
    return dict(vertices=int((shift>1.e-8).sum()),max_mm=round(float(shift.max()*1000),4))


def static(body, attrs):
    """Yalnız kullanılan örgü ve malzemeleri alır. Doku verisini yeniden kodlamaz."""
    doc = {k:deepcopy(body.doc[k]) for k in ['images','materials','samplers','textures',
          'extensionsUsed','extensionsRequired'] if k in body.doc}
    doc.update(asset={'version':'2.0','generator':'Beylikten Cihana | K31'}, scene=0, scenes=[{'nodes':[0]}],
               nodes=[{'name':'K31_Sergi','children':[1]},{'name':'Ayse_Hatun','mesh':0}],
               accessors=[],bufferViews=[])
    blob = bytearray()
    def view(data, target=None):
        item = dict(buffer=0,byteOffset=len(blob),byteLength=len(data))
        if target is not None:
            item['target']=target
        doc['bufferViews'].append(item)
        blob.extend(data)
        blob.extend(b'\0'*(-len(blob)%4))
        return len(doc['bufferViews'])-1
    for img in doc['images']:
        img['bufferView'] = view(body.block(img['bufferView']))
    def accessor(data, kind, component, target):
        a = dict(bufferView=view(data.tobytes(),target),componentType=component,count=len(data),type=kind)
        if kind=='VEC3':
            a.update(min=data.min(0).tolist(),max=data.max(0).tolist())
        doc['accessors'].append(a)
        return len(doc['accessors'])-1
    base, = body.doc['meshes'][0]['primitives']
    attrs = {k:accessor(v.astype('<f4'),'VEC'+str(v.shape[1]),5126,34962) for k,v in attrs.items()}
    idx = body.acc(base['indices']).astype('<u4')
    prim = dict(attributes=attrs,indices=accessor(idx,'SCALAR',5125,34963),material=base['material'])
    doc['meshes'] = [dict(name='Ayşe Hatun',primitives=[prim])]
    return doc,blob


def build(body, recipe, folder):
    check(len(body.joints)>0 and len(body.doc['meshes'])==1, 'Tek gövdeli karakter bekleniyor.')
    check(np.max(np.abs(body.matrices(body.pose())[0]-np.eye(4)[:3]))<1e-5,
          'Örgü ve dinlenme konumu aynı koordinat sisteminde olmalı.')
    posed, angles = pose(body,recipe.get('pose',{}),recipe.get('grip'),recipe.get('spread'))
    attrs = bend(body,posed)
    hand=correct(body,attrs,recipe['hand_area']) if recipe.get('hand_area') else None
    sleeves={side:correct(body,attrs,factor,side,sleeve=True)
             for side,factor in recipe.get('sleeve_area',{}).items()}
    seams={}
    for label,seam in recipe.get('seams',{}).items():
        # K31'in yenilenen elinde eski orta parmak dikişi kaldırıldı.
        if label=='L_Mid3' and body.doc.get('extras',{}).get('handRevision')=='K31':
            continue
        # Kaynak omuz ve parmak yüzlerinde zaten var olan iki küçük kat.
        at,delta=vector(seam['at']),vector(seam['delta'])
        match=np.linalg.norm(body.attr('POSITION')-at,axis=1)<.00001
        check(match.any() and np.linalg.norm(delta)<.001,'Dikiş konumu değişmiş.')
        attrs['POSITION'][match]+=delta
        seams[label]=round(float(np.linalg.norm(delta)*1000),4)
    doc,blob = static(body,attrs)
    keys = ['R_Upperarm','R_Forearm','R_Hand','R_Mid1','Waist','L_Forearm','L_Hand']
    joints = {name:posed[body.keys[name],:3,3] for name in keys}
    extra = []
    for item in recipe.get('accessories', []):
        item = deepcopy(item)
        if 'forearm' in item:
            segment = joints['R_Hand']-joints['R_Forearm']
            item['at'] = (joints['R_Forearm']+segment*item['forearm']+vector(item.get('offset',[0,0,0]))).tolist()
        raw = source(item,folder)
        if item.get('fit'):
            from kat import fit
            raw=fit(raw,item,joints['R_Forearm'],joints['R_Hand'])
        extra.append(attach(body,doc,blob,item,raw,fixed_parent=0))
    data = glb(doc,bytes(blob))
    model = Data(data)
    check('skins' not in model.doc and 'animations' not in model.doc, 'Sergi sahnesi durağan olmalı.')
    for j,im in enumerate(body.doc['images']):
        check(body.block(im['bufferView'])==model.block(model.doc['images'][j]['bufferView']), 'Doku değişti.')
    check(np.array_equal(body.attr('TEXCOORD_0'),model.attr('TEXCOORD_0')),'Doku yerleşimi değişti.')
    tri = body.acc(body.doc['meshes'][0]['primitives'][0]['indices']).reshape(-1,3)
    a,b = tri.ravel(),np.roll(tri,1,axis=1).ravel()
    length = lambda xyz:np.linalg.norm(xyz[a]-xyz[b],axis=1)
    delta = length(attrs['POSITION'])-length(body.attr('POSITION'))
    info = dict(angles=angles,joints={k:v.round(6).tolist() for k,v in joints.items()},hand=hand,sleeves=sleeves,
                seam_mm=seams,accessories=extra,
                maxGrowthMM=round(float(delta.max()*1e3),3),
                maxShrinkMM=round(float(-delta.min()*1e3),3),
                bytes=len(data),sha256=sha256(data).hexdigest())
    return data,info


def main():
    cli = ArgumentParser(description=__doc__)
    cli.add_argument('govde',type=Path)
    cli.add_argument('ayar',type=Path)
    cli.add_argument('--cikti',type=Path, help='Yeni GLB. Verilmezse yalnızca sınar.')
    args = cli.parse_args()
    data,info = build(Data(args.govde),json.loads(args.ayar.read_bytes()),args.ayar.parent)
    if args.cikti:
        with args.cikti.open('xb') as f:
            f.write(data)
    print(json.dumps(info,ensure_ascii=False,indent=2))


if __name__=='__main__':
    try:
        main()
    except (OSError, ValueError, KeyError, IndexError) as exc:
        sys.exit('Sergi kurulamadı. '+str(exc))
