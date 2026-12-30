"""HD el yüzeylerini kaynak anahtarlarda ve her aralığın ortasında denetle.

python3 -B el_kontrol.py /tmp/eklemler [--kod K31 K33] [--yenile]
Her kişi için temas.json anahtarları, ara.json ise orta zamanları içerir.
son_denetim.py, temas.json ile ilk ölçümün zamanlarını birebir eşler.
"""
import argparse, hashlib, json, os
from pathlib import Path
from coz import between
from el_temas import model_path, Data, Tarama, np, save, stats
from son_denetim import CODES, from_hands

def pathsig():
    h=hashlib.sha256()
    for name in ('el_temas.py','el_temas.cpp','kesit.cpp','coz.py','el_kontrol.py'):
        h.update(Path(__file__).with_name(name).read_bytes())
    return h.hexdigest()

def interval(a):
    out={s:{'klip':{}} for s in 'RL'}
    for clip in a.d.doc['animations']:
        if any(s.get('interpolation','LINEAR')!='LINEAR' for s in clip['samplers']):
            raise ValueError('Ara kare için doğrusal zamanlama gerekli')
        t,ch=a.d.readclip(clip)
        if len(t)<2 or np.min(np.diff(t))<=0:raise ValueError('Klip zamanı geçersiz')
        m=np.ascontiguousarray(a.d.matrices(a.d.pose(between(ch))),np.float64)
        if not np.isfinite(m).all() or m.shape!=(len(t)-1,len(a.d.joints),3,4):
            raise ValueError('Ara kare matrisi geçersiz')
        for side,hand in a.hands.items():
            cut=hand.scan(a.j,a.w,m,a.motor)
            out[side]['klip'][clip['name']]=stats(cut,.5*(t[:-1]+t[1:]),np.arange(len(t)-1),False)
    return out

def process(code,base,sign,refresh):
    p=model_path(code)
    blob=p.read_bytes()
    sha=hashlib.sha256(blob).hexdigest()
    if sha!=json.loads(p.with_name('denetim.json').read_bytes())['sha256']:
        raise ValueError(code+' GLB güncel kayıtla eşleşmiyor')
    a=Tarama(Data(blob))
    counts={c['name']:len(a.d.readclip(c)[0]) for c in a.d.doc['animations']}
    if len(counts)!=4:raise ValueError(code+' dört hareket gerekli')
    rows={}
    for kind,fn,expected in [('temas',lambda:a.denetle(ayrinti=False),dict(counts,bind=1)),
                             ('ara',lambda:interval(a),{k:v-1 for k,v in counts.items()})]:
        output=base/code/(kind+'.json')
        item=None
        if not refresh and output.is_file():
            b=json.loads(output.read_bytes())
            if b.get('sha256')==sha and b.get('kod')==code and b.get('yontem')==sign and b.get('tur')==kind:
                item=b
        if item is None:
            item=dict(kod=code,sha256=sha,yontem=sign,tur=kind,eller=fn())
            from_hands(item['eller'],expected)
            save(output,item)
        agg,_=from_hands(item['eller'],expected)
        rows[kind]=agg
    if sha!=hashlib.sha256(p.read_bytes()).hexdigest():raise ValueError(code+' ölçüm sırasında değişti')
    return dict(kod=code,sha256=sha,**rows)

def main():
    ap=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('hedef',type=Path)
    ap.add_argument('--kod',nargs='+',choices=CODES)
    ap.add_argument('--yenile',action='store_true')
    opt=ap.parse_args()
    codes=opt.kod or CODES
    if len(set(codes))!=len(codes):ap.error('Kodlar tekrarlanamaz')
    sign=pathsig()
    results=[]
    for key in codes:
        item=process(key,opt.hedef,sign,opt.yenile)
        results.append(item)
        print(key,'uzak kesit',item['temas']['uzakEl'],item['ara']['uzakEl'],
              'yerel',item['temas']['yalnizKucukEl'],item['ara']['yalnizKucukEl'],flush=True)
    totals={k:{f:sum(r[k][f] for r in results) for f in results[0][k]} for k in ('temas','ara')}
    name='Eklemler' if len(codes)==len(CODES) else 'Eklemler-'+codes[0]
    save(opt.hedef/(name+'.json'),dict(yontem=sign,toplam=totals,kadro=results))
    print(len(codes),'kişi',[(key,t['elKaresi'],t['uzakEl']) for key,t in totals.items()])
if __name__=='__main__':main()
