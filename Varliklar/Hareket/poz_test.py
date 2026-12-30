"""Tam ve hafif GLB'lerde kemik, poz, taban ve dikişleri sayısal olarak denetle."""
import argparse
from types import SimpleNamespace
from bakis import eyes
from dogrula import check, package
from veri import Data, HERE, np, read


def keyframes(model, clip):
    t,channels = model.readclip(clip)
    for (_node,kind),q in channels.items():
        check(np.isfinite(q).all(),'Sonlu olmayan anahtar')
        if kind=='rotation':
            check(abs(np.linalg.norm(q,axis=1)-1).max()<.0001,'Birim olmayan dönüş')
            check(np.min((q[1:]*q[:-1]).sum(1))>=-1e-5,'Uzun yönde dönen ara anahtar')
    pose = model.pose(channels)
    check(abs(pose[0]-pose[-1]).max()<.0002,'Klip döngüsü açık')
    check(np.isfinite(pose).all(),'Sonlu olmayan poz')
    return t,pose


def inspect(key,info):
    model = Data(HERE/'GLB'/(key+'.glb'))
    compact = Data(package(key))
    p = model.attr('POSITION')
    h = float(np.ptp(p[:,1]))
    check(abs(h-info['height'])<.0002,'Ölçek')
    check(abs(p[:,1].min())<.001,'Duruş zemini')
    for source in (model,compact):
        check(len(source.joints)==78,'Eklem sayısı')
        check(abs(source.matrices(source.pose())-np.eye(4)[:3]).max()<1e-5,'Bağlama matrisi')
        w,j = source.attr('WEIGHTS_0'),source.attr('JOINTS_0')
        check(j.max()<len(source.joints) and w.min()>=0 and abs(w.sum(1)-1).max()<1e-6,
              'Kemik ağırlıkları')
    for attr in ('POSITION','NORMAL','TANGENT','JOINTS_0','WEIGHTS_0','TEXCOORD_0'):
        check(np.array_equal(model.attr(attr),compact.attr(attr)),'Paket farkı '+attr)
    _,first,ix = np.unique(p.round(6),axis=0,return_index=True,return_inverse=True)
    ix = ix.ravel()
    for attr in ('WEIGHTS_0','JOINTS_0'):
        values = model.attr(attr)
        # Tek bir uzamsal köşede UV dikişinin iki tarafı beraber hareket etmeli.
        check(np.array_equal(values,values[first[ix]]),'Dikiş ayrılabilir')
    faces = model.acc(model.doc['meshes'][0]['primitives'][0]['indices']).reshape(-1,3)
    f = ix[faces]
    edges = np.unique(np.sort(np.stack((f.ravel(),np.roll(f,1,axis=1).ravel()),axis=1),axis=1),axis=0)
    i,j = edges.T
    original = np.linalg.norm(p[first[i]]-p[first[j]],axis=1)
    rest = model.pose()[0]
    keys = model.keys
    ankle = [keys[k+'_Foot'] for k in ('R','L')]
    check(np.all((rest[ankle,1,3]>.012*h)&(rest[ankle,1,3]<.125*h)),'Bilek konumu')
    check(.71*h<rest[keys['Head'],1,3]<.99*h,'Baş konumu')
    pupils = eyes(SimpleNamespace(pos=p.astype(float),faces=faces,key=key,height=h))
    target = rest[[keys['R_Eye'],keys['L_Eye']],:3,3]
    check(abs(pupils-target).max()<.0001,'Bakış konumu')
    stats = []
    for clip,small in zip(model.doc['animations'],compact.doc['animations'],strict=True):
        name = clip['name']
        t,g = keyframes(model,clip)
        ts,gs = keyframes(compact,small)
        check(name==small['name'] and np.array_equal(t,ts),'Klip veya zaman farkı')
        diff = abs(g-gs).max()
        check(diff<.0015,'Paket ve tam sürüm farklı pozlarda')
        hip = g[:,keys['Hip'],:3,3]
        check(np.max(np.ptp(hip[:,[0,2]],axis=0))<.28*h,'Yerinde hareket sınırı')
        if name in ('walk','run'):
            feet = g[:,:,:3,3][:,ankle]-g[:,:,:3,3][:,[keys['R_Thigh'],keys['L_Thigh']]]
            extent = np.ptp(feet,axis=0)
            check(extent[:,2].min()>.15*h and np.corrcoef(feet[:,:,2].T)[0,1]<-.6,
                  'Sağ ve sol adım sırası')
            check(abs(extent[0,1]-extent[1,1])<.075*h,'Baldır hareketi eşleşmiyor')
        # Yere yakın bütün köşeleri her anahtar zamanında incele.
        low = model.positions(g,p[:,1]<.20*h)[:,:,1].min(1)
        check(low.min()>-.0005 and low.max()<.065*h,'Yere basış')
        check(np.any(low<.002),'Tüm klip havada')
        # Tüm ağı kırk kareye kadar örnekleyerek aşırı uzamayı ara.
        moments = np.unique(np.linspace(0,len(t)-1,40,dtype=int))
        vertices = model.positions(g[moments],first)
        check(np.isfinite(vertices).all() and vertices[:,:,1].min()>-.001,'Yüzey konumu')
        check(np.ptp(vertices,axis=0).max()>.002,'Sabit yüzey')
        change = vertices[:,i]-vertices[:,j]
        elongation = (np.sqrt(np.einsum('ijk,ijk->ij',change,change).max(0))-original).max()
        check(elongation<.1,'10 cm üzerinde kenar uzaması '+name)
        stats.append([len(t),len(moments),diff,low.min(),low.max(),elongation])
    return np.asarray(stats)


def run(keys):
    roster = read(HERE/'dizin.json')
    rows,errors = [],[]
    for key in (keys or roster):
        try:
            stats = inspect(key,roster[key])
            rows.append(stats)
            print(f'{key:16} {int(stats[:,0].sum()):4} zaman · en büyük kenar uzaması {stats[:,5].max()*1000:4.1f} mm',flush=True)
        except (ValueError,KeyError,IndexError,OSError) as err:
            errors.append(key+' · '+str(err))
            print('HATA',errors[-1],flush=True)
    if errors:
        raise SystemExit('\n'.join(errors))
    a = np.concatenate(rows)
    print(f'{len(rows)} karakter · {len(a)} klip · {int(a[:,0].sum())} anahtar zamanı · '
          f'{int(a[:,1].sum())} tam ağ örneği · en büyük kenar uzaması {a[:,5].max()*1000:.1f} mm')


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('kimlik',nargs='*',help='İsteğe bağlı kadro kimlikleri')
    run(parser.parse_args().kimlik)
