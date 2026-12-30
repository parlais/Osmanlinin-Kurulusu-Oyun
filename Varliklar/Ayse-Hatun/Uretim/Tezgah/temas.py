"""K31 • eklenen aksesuarın kemerle bağlantısını ve gövdeyle kesişmesini ölç."""
from argparse import ArgumentParser
from pathlib import Path
import json

from tak import Data, np, check, attach, deepcopy, nearest, source


def triangles(asset, keep, transform):
    """Seçili ağacın üçgenlerini verilen koordinat sistemine taşır."""
    pose, arrays = asset.pose()[0], []
    for i in keep:
        node = asset.nodes[i]
        if 'mesh' not in node:
            continue
        m = transform @ pose[i]
        for p in asset.doc['meshes'][node['mesh']]['primitives']:
            check(p.get('mode',4) == 4, 'Üçgen ağı gerekli.')
            xyz = asset.acc(p['attributes']['POSITION']) @ m[:3,:3].T + m[:3,3]
            if 'indices' in p:
                xyz = xyz[asset.acc(p['indices']).ravel()]
            arrays.append(xyz.reshape(-1,3,3))
    return np.vstack(arrays)


def intervals(tri, origin, step, nx, ny):
    """Kamera gerektirmeyen paralel ışınlarla katı aralıklarını örnekle."""
    def empty():
        return np.array([],int),np.array([],float),np.array([],float),0
    p = tri[:,:,:2]
    lo = np.ceil((p.min(1)-origin[:2])/step).clip(min=0).astype(int)
    hi = np.floor((p.max(1)-origin[:2])/step).clip(max=[nx-1,ny-1]).astype(int)
    mask = np.all(hi>=lo,axis=1)
    if not np.any(mask):
        return empty()
    lo,hi,t = lo[mask],hi[mask],tri[mask]
    dims = hi-lo+1
    n = dims[:,0]*dims[:,1]
    ids = np.repeat(np.arange(len(n)),n)
    cell = np.arange(len(ids)) - (n.cumsum()-n)[ids]
    x = lo[ids,0] + cell%dims[ids,0]
    y = lo[ids,1] + cell//dims[ids,0]
    A,B,C = t[ids].transpose(1,0,2)
    U,V = B-A,C-A
    dx = x*step+origin[0]-A[:,0]
    dy = y*step+origin[1]-A[:,1]
    det = U[:,0]*V[:,1]-U[:,1]*V[:,0]
    ok = np.abs(det)>1e-14
    div = np.where(ok,det,1)
    r = (V[:,1]*dx-V[:,0]*dy)/div
    s = (U[:,0]*dy-U[:,1]*dx)/div
    m = ok&(r>=-1e-7)&(s>=-1e-7)&(r+s<=1.0000001)
    if not m.any():
        return empty()
    z = (A[:,2]+r*U[:,2]+s*V[:,2])[m]
    labels = (x+nx*y)[m]
    order = np.lexsort((z,labels))
    labels,z = labels[order],z[order]
    distinct = np.r_[True,(np.diff(labels)!=0)|(np.diff(z)>1e-7)]
    labels,z = labels[distinct],z[distinct]
    unique,start,counts = np.unique(labels,return_index=True,return_counts=True)
    valid = np.repeat(counts%2==0,counts)
    pairs = valid&((np.arange(len(labels))-np.repeat(start,counts))%2==0)
    sel = np.flatnonzero(pairs)
    return labels[sel],z[sel],z[sel+1],int(np.sum(counts%2))


def attach_frames(body, index, subpose, accessory, steps=15, step=.004, key=.75):
    rest = body.pose()[0]
    pos = body.positions(rest[None])[0]
    parent = subpose['parent']
    pivot = subpose['matrix']
    moved, which = subpose['merged'], subpose['index']
    vtx,weight = nearest(pos,index,pivot[:3,3])
    begin = np.linalg.inv(pivot) @ np.r_[weight @ pos[vtx],1.]
    low,high = accessory.min((0,1)), accessory.max((0,1))
    origin = low + np.array([.391,.717,0])*step
    nx,ny = (np.ceil((high-low)/step)[:2]).astype(int)
    a,lo,hi,bad = intervals(accessory,origin,step,nx,ny)
    check(a.size,'Kapatılmış katı örgü bulunamadı.')
    counts = np.bincount(a,minlength=nx*ny)
    start = counts.cumsum()-counts
    neck = (np.arange(nx*ny)//nx)*step+origin[1] > low[1]+key*(high[1]-low[1])
    main = (counts>0)&~neck
    covered = int(main.sum())
    check(covered,'Gövde örnekleri bulunamadı.')
    yy = (np.arange(nx*ny)//nx)*step+origin[1]

    def calc(frame, trs):
        # Gövde yüzeylerini eşyanın bağlama ekseninde hesapla.
        q = frame @ trs[:3,:3].T + trs[:3,3]
        bboxlo,bboxhi = low[:2],high[:2]
        # Aynı dış yarım düzlemdeki üç köşeyi hızla ele.
        mask = ((q[:,0]<bboxlo[0])*1 + (q[:,0]>bboxhi[0])*2
                + (q[:,1]<bboxlo[1])*4 + (q[:,1]>bboxhi[1])*8).astype('u1')
        tri = index[(mask[index[:,0]] & mask[index[:,1]] & mask[index[:,2]])==0]
        if not len(tri):
            return 0.,0.,0.,0.,0.,0.,0
        b,bl,bh,odd = intervals(q[tri],origin,step,nx,ny)
        cnt = counts[b]
        j = np.repeat(np.arange(len(b)),cnt)
        i = start[b[j]]+np.arange(len(j))-(cnt.cumsum()-cnt)[j]
        raw = np.minimum(hi[i]-bl[j],bh[j]-lo[i])
        pen = np.zeros(nx*ny)
        np.maximum.at(pen,a[i],raw)
        area = np.count_nonzero((pen>.002)&main)/covered
        mount = np.count_nonzero((pen>.002)&neck)/max(1,np.count_nonzero((counts>0)&neck))
        maxpos = np.argmax(pen*main)
        return (100*area, 1000*pen[main].max(initial=0), 100*mount, 1000*pen[neck].max(initial=0),
                1000*(origin[0]+maxpos%nx*step),1000*yy[maxpos],odd)
    summary = {}
    for clip in [None,*moved.doc['animations']]:
        if clip is not None:
            title = clip['name']
            times,channels = moved.readclip(clip)
            poses = moved.pose(channels)
        else:
            title,times,poses = 'bind',np.array([0]),moved.pose()
        tr = np.linalg.inv(poses[:,which])
        active = body.positions(poses,vtx)
        link = np.einsum('j,kji->ki',weight,active)
        now = np.einsum('kij,kj->ki',tr[:,:3,:3],link)+tr[:,:3,3]
        drift = np.linalg.norm(now-begin[:3],axis=1)
        gap = np.linalg.norm(now,axis=1)
        ids = np.unique(np.r_[np.linspace(0,len(times)-1,min(steps,len(times)),dtype=int),drift.argmax(),gap.argmax()])
        samples = []
        for t in ids:
            frame = body.positions(poses[t:t+1])[0]
            samples.append(calc(frame,tr[t]))
        m = np.array(samples)
        extreme = int(m[:,1].argmax())
        summary[title] = {
            'keys': len(times), 'max_gap_mm': round(float(gap.max()*1e3),2),
            'max_slide_mm': round(float(drift.max()*1e3),2), 'samples':len(ids),
            'deep_area_pct': round(float(m[:,0].max()),3),
            'depth_mm':round(float(m[:,1].max()),2), 'hook_depth_mm':round(float(m[:,3].max()),2),
            'deepest_xy_mm':m[extreme,4:6].round(2).tolist() if m[extreme,1] else None,
            'max_odd_rays':int(m[:,6].max()),
            'deepest_t':round(float(times[ids[extreme]]),3) if m[extreme,1] else None}
    return dict(beam_spacing_mm=round(step*1000,2),beam_count=covered,bad_prop=bad,
                dimensions_mm=((high-low)*1000).round(1).tolist(),trim_top_pct=100*(1-key),
                anchor_mm=(pivot[:3,3]*1000).round(2).tolist(),clips=summary)


def probe(body,cfg,raw,steps=13,step=.004,key=.75):
    from veri import glb
    doc, blob = deepcopy(body.doc),bytearray(body.buf)
    info = attach(body,doc,blob,cfg,raw)
    joint = body.keys[cfg['bone']]
    merged = Data(glb(doc,bytes(blob)))
    pin = merged.pose()[0,info['index']]
    nodes = [i for i in merged.order if i>=len(body.nodes)]
    accessory = triangles(merged,nodes,np.linalg.inv(pin))
    part = body.doc['meshes'][0]['primitives'][0]
    index = body.acc(part['indices']).reshape(-1,3)
    return attach_frames(body,index,dict(parent=joint,matrix=pin,merged=merged,index=info['index']),accessory,steps,step,key)


def main():
    cli = ArgumentParser(description=__doc__)
    cli.add_argument('govde',type=Path)
    cli.add_argument('ayar',type=Path)
    cli.add_argument('--adim-mm',type=float,default=4.)
    cli.add_argument('--ornek',type=int,default=13)
    cli.add_argument('--sinir',type=float,default=.75)
    args=cli.parse_args()
    check(1<=args.adim_mm<=30 and 1<=args.ornek and 0<args.sinir<=1,'Geçersiz örnekleme ayarı.')
    body=Data(args.govde)
    for item in json.loads(args.ayar.read_bytes()):
        prop=source(item,args.ayar.parent)
        print(json.dumps({item['name']:probe(body,item,prop,args.ornek,args.adim_mm/1000,args.sinir)},ensure_ascii=False,indent=2),flush=True)


if __name__=='__main__':
    main()
