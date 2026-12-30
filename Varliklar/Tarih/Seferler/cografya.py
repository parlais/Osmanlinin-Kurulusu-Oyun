"""Seferlerin bölgesel altlığı. Hazır TopoJSON ve sayısal GeoTIFF girdi ister.

Kıyılar Natural Earth 1:10m (4.1.0, world-atlas 2.0.2). Girdi siyasi sınır,
modern yol veya kent katmanı içermez. Yükseklikler Mapzen Terrain Tiles.
Bilinen bir kentin yakın planında bu sadeleştirme kullanılmaz.
"""
from argparse import ArgumentParser
from base64 import b64encode
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen
from time import sleep
import json
import subprocess
import numpy as np
import tifffile
from shapely import box, get_parts, make_valid
from shapely.geometry import shape

ROOT=Path(__file__).resolve().parent
W,S,E,N=-5,15,70,60
STEP=20  # 1/20 derece
SOURCE='https://elevation-tiles-prod.s3.amazonaws.com/geotiff/{}/{}/{}.tif'


def coasts(cache):
    # TopoJSON sayısal noktalarını aç. Masaüstü katmanında npm gerekmez.
    land=cache/'kara.json'
    if not land.exists():
        code="""const t=require('topojson-client'),a=require('world-atlas/land-10m.json');
        process.stdout.write(JSON.stringify(t.feature(a,a.objects.land)))"""
        result=subprocess.run(['node','-e',code],cwd=cache,stdout=subprocess.PIPE,check=True)
        land.write_bytes(result.stdout)
    data=json.loads(land.read_text())
    polys=shape(data['features'][0]['geometry'])
    whole=box(W,S,E,N)
    land=make_valid(polys).intersection(whole)
    sea=whole.difference(land).simplify(.007,preserve_topology=True)
    raw=[]
    def points(line):
        return [[round(y,5),round(x,5)] for x,y in list(line.coords)[:-1]]
    for lat in range(S,N,5):
        for lon in range(W,E,5):
            cell=box(lon,lat,lon+5,lat+5)
            rings=[]
            for p in get_parts(sea.intersection(cell)):
                if p.geom_type!='Polygon' or p.area<.00005:
                    continue
                rings.append([points(p.exterior)]+[points(h) for h in p.interiors if abs(h.envelope.area)>.00005])
            if rings:
                raw.append([lat,lon,rings])
    print(len(raw),'kıyı paftası',flush=True)
    return raw


def heights(cache):
    level=5
    side=2**level
    folder=cache/'dem'
    folder.mkdir(exist_ok=True)
    phi=np.radians(np.linspace(N,S,(N-S)*STEP+1))
    lon=np.linspace(W,E,(E-W)*STEP+1)
    xx=(lon/360+.5)*side
    yy=(.5-np.arcsinh(np.tan(phi))/(2*np.pi))*side
    numbers=np.full((len(yy),len(xx)),np.nan)
    def tile(cell):
        x,y=cell
        dest=folder/f'{level}-{x}-{y}.tif'
        if not dest.exists():
            for attempt in range(3):
                try:
                    req=Request(SOURCE.format(level,x,y),headers={'User-Agent':'BeyliktenCihana/1.0 (topography)'})
                    with urlopen(req,timeout=45) as r:
                        data=r.read(4_000_001)
                    if len(data)>4_000_000 or not data.startswith((b'II',b'MM')):
                        raise ValueError(dest)
                    dest.write_bytes(data)
                    break
                except OSError:
                    if attempt==2:
                        raise
                    sleep(attempt+1)
        with tifffile.TiffFile(dest) as reader:
            assert reader.geotiff_metadata['ProjectedCSTypeGeoKey']==3857
            arr=reader.asarray()
            assert arr.shape==(512,512)
        i=np.where((xx>=x)&(xx<x+1))[0]
        j=np.where((yy>=y)&(yy<y+1))[0]
        a=np.minimum(511,np.rint((xx[i]-x)*512).astype(int))
        b=np.minimum(511,np.rint((yy[j]-y)*512).astype(int))
        numbers[np.ix_(j,i)]=arr[np.ix_(b,a)]
        return dest.name
    cells=[(x,y) for y in range(int(yy.min()),int(yy.max())+1) for x in range(int(xx.min()),int(xx.max())+1)]
    with ThreadPoolExecutor(max_workers=4) as workers:
        ids=list(workers.map(tile,cells))
    assert np.isfinite(numbers).all()
    # Bölgesel gölgelendirme için 24 m kademeli, negatifler deniz seviyesinde.
    values=np.clip(np.rint(numbers/24),0,255).astype('uint8')
    print(len(ids),'yükseklik paftası,',values.shape,flush=True)
    return {'west':W,'north':N,'step':STEP,'w':len(xx),'h':len(yy),'quantum':24,'tiles':ids,'data':b64encode(values.tobytes()).decode()}


if __name__=='__main__':
    cli=ArgumentParser(description=__doc__)
    cli.add_argument('cache',type=Path)
    opts=cli.parse_args()
    data={'elevation':heights(opts.cache),'sheets':coasts(opts.cache)}
    out=ROOT/'bolge.json'
    out.write_text(json.dumps(data,separators=(',',':'))+'\n')
    print(out.stat().st_size,'bayt')
