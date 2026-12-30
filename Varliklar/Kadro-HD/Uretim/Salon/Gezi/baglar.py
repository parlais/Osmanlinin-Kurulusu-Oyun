"""Sahne, bölüm ve tarihî maket bağlantıları. Yalnız yerel dosyaları okur.

nice -n 14 python3 -B baglar.py <depo> <Teslim> [--glb] [--ozet]
Python 3.10+, Node.js. --glb ile GLB başlıkları ve kök kayıtları da incelenir.
Çıktı UTF-8 JSON dizisidir. Özet yalnız stderr'e gider.

ad=yerleşimdeki sahne adı, gorev=bölüm başlığı, yil=plan dönemi, kesit=atlas yılı.
oynanir=ana seferin tourPoint() ile açtığı ve sahne kartı bulunan durak.
konum=[WGS84 enlem, boylam] tarihî odağa aittir. Oyun x/z konumu değildir.
maket ve sefer başına yalnız Sehirler.html# getirilir. İki odaklı görevlerde
ikinci, o görevin diğer doğrudan bağlantısıdır. Boş alan kanıtsızdır.
"""
import argparse
from collections import Counter
import json
import os
from pathlib import Path
import struct
import subprocess
import sys
from urllib.parse import urlencode


# Oyunun kendi bağlama yordamlarını kullan. Dönem adından, portre yılından,
# bölüm numarasının büyüklüğünden veya şehir dosyasındaki ters sahne atfından
# bir konum ya da oynanabilirlik çıkarma.
JS = r"""
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {historyFor,validAt} from './Varliklar/Tarih/takvim.mjs';
import {campaigns,missionRoute} from './Varliklar/Tarih/Seferler/menzil.mjs';
const read=p=>fs.readFileSync(p,'utf8'), json=p=>JSON.parse(read(p));
const plan=json('Varliklar/Plan/plan.json'), loc='Varliklar/Tarih/Sehirler/';
const cities=Object.fromEntries(fs.readdirSync(loc).filter(n=>n.endsWith('.json')).map(n=>{
 const c=json(loc+n);assert.equal(n,c.id+'.json');return [c.id,c]
}));
const book=campaigns(cities,plan);
const live=new Map(), game='Kaynak/oyun3d/';
const sefer=read(game+'sefer.js');
const tour=sefer.match(/^function tourPoint\(\)\{[\s\S]*?^\}/m)[0];
const view=sefer.match(/^function viewedCity\(\)\{[\s\S]*?^\}/m)[0];
const c=vm.createContext({}, {codeGeneration:{strings:false,wasm:false}});
const run=s=>vm.runInContext(s,c,{timeout:2000});
run(read(game+'orhan.js')+'\n'+view+'\n'+tour);
function visit(section,state,market=0,person=''){
 Object.assign(c,{section,S:state,person,market});
 const p=run("tourPoint()");
 const target=[p.city,p.year];
 if(live.has(p.scene))assert.deepEqual(live.get(p.scene),target);
 live.set(p.scene,target);
}
run("const lvl=key=>key==='market'?market:0");
for(const m of [0,1])visit('town',{},m);
for(const era of [1,2])for(const pass of [true,false])visit('campaign',{era,pass});
for(let n=0;n<=run('Orhan.last');n++)visit('campaign',{done:true,orhan:{orders:Array(n)}});
const pack=read(game+'pack.mjs').match(/const stops=\{([\s\S]*?)\n\};/)[1];
const cards=[...pack.matchAll(/^\s*'?([\w-]+)'?:\[/gm)].map(m=>m[1]);
assert.deepEqual([...live.keys()].sort(),cards.sort(),'tourPoint ve sahne kartları farklı');
const direct=new Set(Object.values(plan.mapLinks.strategyMap.nodeScenes));
for(const m of plan.missions)if(plan.mapLinks.orhan.regions[m.id])direct.add(m.scene);
for(const id of direct)assert(live.has(id),id);
// historyFor en son önceki yılı da kabul edebilir. Maket için planlanan
// yılın bizzat kayıtlı olduğunu kontrol et. Yuvarlama veya yakın yıl seçme.
const requested=new Map([...historyFor.toString().matchAll(/'?([\w-]+)'?\s*:\s*\[\s*'([\w-]+)'\s*,\s*([\d.]+)\s*\]/g)]
 .map(([,id,h,y])=>[id,[h,+y]]));
const out={};
for(const m of plan.missions){
 const scene=m.scene;
 const main=missionRoute(book,plan.missions,m.id,'harita');
 const reg=missionRoute(book,plan.missions,m.id,'sefer');
 const primary=historyFor(cities,scene);
 assert.equal(primary.city.id,main.h);assert.equal(primary.epoch.year,main.y);
 assert.equal(missionRoute(book,plan.missions,m.id,'sahne').s,scene);
 if(live.has(scene))assert.deepEqual(live.get(scene),[main.h,main.y],scene);
 const links=book.links[scene].map(({spot,year},i)=>{
  const p=book.volumes[year].places.find(p=>p.id===spot);
  const r=p.chapters.filter(r=>r.scene===scene&&r.number===m.id);
  assert.equal(r.length,1,scene);
  const {city:h,year:y,spot:focus}=r[0];
  if(!i){
   assert.deepEqual(main,{h,y,spot:focus});
   assert.deepEqual(reg,{h:'seferler',y:year,spot});
  }
  const city=cities[h], epoch=city.epochs.find(e=>e.year===y);
  const place=city.places.find(p=>p.id===focus&&validAt(p,y));
  const [target,yr]=requested.get(scene)||[];
  const exact=epoch&&place&&(i>0||target===h&&yr===y);
  return {harita:h,kent:city.name,kesit:exact?y:'',odak:exact?focus:'',
   yer:exact?place.name:'',konum:exact?place.point:[],dogruluk:exact?place.accuracy:'',
   merkez:city.center,bolge:{h:'seferler',y:year,spot}};
 });
 assert(links.length===1||links.length===2,scene);
 out[scene]={links,oynanir:live.has(scene)};
}
process.stdout.write(JSON.stringify(out));
"""


def kontrol(ok, msg):
    if not ok:
        raise ValueError(msg)


def oku(f):
    return json.loads(f.read_bytes())


def glb_kok(f):
    with f.open('rb') as s:
        kip, surum, toplam, n, tur = struct.unpack('<4sIII4s', s.read(20))
        kontrol((kip,surum,toplam,tur) == (b'glTF',2,f.stat().st_size,b'JSON')
                and 0 < n <= toplam-20, str(f))
        d = json.loads(s.read(n))
    k, = d['scenes'][d.get('scene',0)]['nodes']
    return d['nodes'][k]


def baglar(depo, teslim, glb=False):
    v = depo/'Varliklar'
    plan = oku(v/'Plan/plan.json')
    sahne = oku(v/'Plan/yerlesim.json')['scenes']
    donem = {d['id']:d['dates'] for d in plan['periods']}
    kontrol((teslim/'Sehirler.html').is_file(), 'Teslim/Sehirler.html bulunamadı')
    esleme = json.loads(subprocess.check_output(
        ['node','--input-type=module','-e',JS],cwd=depo,
        env={**os.environ, 'NODE_DISABLE_COMPILE_CACHE':'1'}))
    kontrol(len(plan['missions']) == len(sahne) == len(esleme) == 120
            and sahne.keys() == esleme.keys(), 'Sahne kümesi değişmiş')
    gorulen = set()
    def odak(r):
        h, y = r['harita'], r['kesit']
        merkez = r.pop('merkez')
        r['sefer'] = urlencode(r.pop('bolge'))
        r['maket'] = ''
        if not h or y == '' or not r['odak']:
            return r
        # Atolye/sahne.mjs save(): ana görünümü seç, yakın plan (-ic)
        # veya yalnız izleri içeren dosyayı ana görünümün yerine geçirme.
        baz = f'maket-{h}-{y}'
        sec = [(teslim/'Maketler'/(baz+son),semt)
               for son,semt in (('.glb',False),('-semt.glb',True))
               if (teslim/'Maketler'/(baz+son)).is_file()]
        if len(sec) != 1:
            return r
        f,semt = sec[0]
        if glb and f not in gorulen:
            kok = glb_kok(f)
            ek = kok['extras']
            kontrol(ek['origin'] == merkez and ek['year'] == y and ek['unitMeters'] == 1
                    and ek['axes'] == 'X east, Y up, Z south'
                    and kok['name'] == f"{r['kent']} · {y} · maket", str(f))
            gorulen.add(f)
        q = dict(h=h,y=y,maket=1)
        if semt:
            q['semt'] = 1
        q['spot'] = r['odak']
        r['maket'] = urlencode(q)
        return r

    rows = []
    for m in plan['missions']:
        id, no = m['scene'], m['id']
        s, b = sahne[id], esleme[id]
        kontrol(s['missions'] == [no] and s['name'] == m['area'] and s['title'] == m['name'],id)
        if glb:
            f = teslim/'Sahneler'/f'sahne-{id}.glb'
            kontrol(glb_kok(f)['extras']['sceneId'] == id, str(f))
        ilk, *diger = map(odak,b['links'])
        rows.append(dict(id=id,ad=s['name'],bolum=no,yil=donem[m['period']],gorev=m['name'],
                         oynanir=b['oynanir'],**ilk,ikinci=diger[0] if diger else None))
    kontrol(len(set(r['bolum'] for r in rows)) == 120, 'Tekrarlı bölüm')
    return rows


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('depo',type=Path)
    parser.add_argument('teslim',type=Path)
    parser.add_argument('--glb',action='store_true')
    parser.add_argument('--ozet',action='store_true')
    a=parser.parse_args()
    rows=baglar(a.depo.resolve(),a.teslim.resolve(),a.glb)
    if a.ozet:
        hepsi = rows+[x['ikinci'] for x in rows if x['ikinci']]
        print(json.dumps(dict(sahne=len(rows), oynanir=[x['bolum'] for x in rows if x['oynanir']],
            bag=len(hepsi), anaHarita=len({x['harita'] for x in rows}),
            harita=len({x['harita'] for x in hepsi}), kesit=len({(x['harita'],x['kesit']) for x in hepsi}),
            odak=Counter(x['dogruluk'] for x in hepsi), eksik=[x['harita'] for x in hepsi if not x['maket']]),
            ensure_ascii=False),file=sys.stderr)
    print(json.dumps(rows,ensure_ascii=False,allow_nan=False,indent=2))


if __name__ == '__main__':
    main()
