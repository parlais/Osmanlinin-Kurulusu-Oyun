"""Mapzen Terrain Tiles arşivinden WGS84 arazi verisini örnekler.

Gösterimde ağ çağrısı yapılmaz. Veri paketini yenilemek için Python ve NumPy
gereklidir. 1 yay saniyelik Skadi HGT sayılarını eşit aralıklı yerel metre
ızgarasına taşır. Görüntü ya da güncel sokak altlığı kullanılmaz.
"""
from argparse import ArgumentParser
from functools import lru_cache
import gzip
import json
from math import cos, pi, sin, sqrt
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.request import Request, urlopen
import numpy as np

HOME=Path(__file__).resolve().parent
CREDIT='Mapzen · Global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. Global ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration.'
URL='https://elevation-tiles-prod.s3.amazonaws.com/skadi/'
EXTENT=89
N=221


def generate(cache, targets):
    @lru_cache(maxsize=5)
    def tile(n,e):
        stem=f'N{n:02d}E{e:03d}.hgt.gz'
        path=cache/stem
        if not path.exists():
            url=URL+stem[:3]+'/'+stem
            print(stem,flush=True)
            source=Request(url,headers={'User-Agent':'BeyliktenCihana/1.0 (cartography)'})
            with urlopen(source,timeout=100) as response:
                data=response.read(28_000_001)
            if len(gzip.decompress(data))!=3601*3601*2:
                raise ValueError(stem+' beklenen HGT boyutunda değil')
            path.write_bytes(data)
        with gzip.open(path,'rb') as inp:
            return np.frombuffer(inp.read(),dtype='>i2').reshape((3601,3601))

    def field(obj, *, window=None):
        lat,lon=obj['center']
        rad=pi/180
        ratio=1-.0066943799901413165*sin(lat*rad)**2
        east=6378137*rad*cos(lat*rad)/sqrt(ratio)
        north=6378137*rad*(1-.0066943799901413165)/ratio**1.5
        max_m=max(350,max(max(abs((p['point'][1]-lon)*east),abs((p['point'][0]-lat)*north)) for p in obj['places']))
        limit=max_m*EXTENT/31
        step=2*limit/(N-1)
        if window:
            _,ll,cells,segments=window
            # İnce parçanın kenarları ana ızgaranın düğümlerine oturur.
            col0=round(((ll[1]-lon)*east+limit)/step-cells*.5)
            row0=round(((lat-ll[0])*north+limit)/step-cells*.5)
            assert 0<col0<col0+cells<N-1 and 0<row0<row0+cells<N-1
            ngrid=cells*segments+1
            x=np.linspace(col0,col0+cells,ngrid)*step-limit
            z=np.linspace(row0,row0+cells,ngrid)*step-limit
        else:
            ngrid=N
            x=z=np.linspace(-limit,limit,N)
        longitude,latitude=np.meshgrid(lon+x/east,lat-z/north)
        heights=np.full_like(latitude,np.nan)
        tiles=[]
        for n in range(int(latitude.min()),int(latitude.max())+1):
            for e in range(int(longitude.min()),int(longitude.max())+1):
                keep=(latitude>=n)&(latitude<n+1)&(longitude>=e)&(longitude<e+1)
                if not keep.any():continue
                xy=(longitude[keep]-e)*3600
                yy=(n+1-latitude[keep])*3600
                col=np.minimum(xy.astype(int),3599)
                row=np.minimum(yy.astype(int),3599)
                xf,yf=xy-col,yy-row
                clip=tile(n,e)
                tiles.append(f'N{n:02d}E{e:03d}')
                a=clip[row,col]*(1-xf)+clip[row,col+1]*xf
                b=clip[row+1,col]*(1-xf)+clip[row+1,col+1]*xf
                heights[keep]=a*(1-yf)+b*yf
        if not np.isfinite(heights).all() or heights.min() < -2000:
            raise ValueError(city.name+' geçersiz rakım')
        # Marmara çukurlarında veri deniz tabanına kadar iner. Şehir
        # haritası batimetri göstermediğinden deniz seviyesinde kes.
        np.maximum(heights,0,out=heights)
        # Yakın geçişleri yumuşat. Kaynak bir bina yüksekliği envanteri değildir.
        for _ in range(1 if window else 2):
            inset=np.pad(heights,1,mode='edge')
            heights=sum(inset[i:i+ngrid,j:j+ngrid]*a*b for i,a in enumerate([1,2,1]) for j,b in enumerate([1,2,1]))/16
        if window:
            print(window[0],round(step/segments,1),'m adım',col0,row0,cells)
            return {'name':window[0],'col':col0,'row':row0,'cells':cells,'steps':segments,
                    'rows':np.rint(heights*10).astype(int).tolist()}
        result={'city':obj['id'],'center':obj['center'],'radius':round(limit,2),
                'grid':N,'tiles':tiles,'credit':CREDIT,'rows':np.rint(heights).astype(int).tolist()}
        print(obj['name'],round(2*limit/(N-1),1),'m adım',round(heights.min()),'–',round(heights.max()),'m',flush=True)
        return result

    for city in targets:
        obj=json.loads(city.read_text(encoding='utf-8'))
        result=field(obj)
        if obj['id']=='istanbul':
            # Sabit kilometrelerce mesafedeki Boğaz ile suriçi paftanın tamamında
            # aynı konuma bağlı. Çözünürlüğü yalnızca yoğun parçalarda artır.
            result['near']=[field(obj,window=w) for w in [
                ('Boğaz', (41.0837,29.0615), 14, 9),
                ('Suriçi', (41.0116,28.9663), 24, 5),
                ('Galata', (41.0377,28.9713), 10, 4)]]
        if inset:=obj.get('inset'):
            parts=[p for p in obj['places'] if p['id'] in inset['places']]
            result['inset']=field(dict(obj,name=inset['label'],center=inset['center'],places=parts))
        path=HOME/'Yukseklik'/(obj['id']+'.json')
        path.parent.mkdir(exist_ok=True)
        path.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')).replace('],[','],\n[')+'\n',encoding='utf8')


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('--cache',type=Path)
    parser.add_argument('ids',nargs='*')
    args=parser.parse_args()
    files=sorted((HOME/'Sehirler').glob('*.json'))
    if args.ids:files=[p for p in files if p.stem in args.ids]
    if args.cache:
        args.cache.mkdir(parents=True,exist_ok=True)
        generate(args.cache,files)
    else:
        with TemporaryDirectory() as tmp:
            generate(Path(tmp),files)
