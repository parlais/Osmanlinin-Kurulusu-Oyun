#!/usr/bin/env python3
"""İskeletli oyun GLB'leri ve çevrimdışı sahne kopyalarını yerel olarak derle."""
import argparse
from base64 import b64encode
import hashlib
import json
from pathlib import Path
import subprocess

from bagla import Actor
from dogrula import color, glb as parse_glb
from veri import ART, HERE, Data, TYPES, glb, mesh, np, pad, read

LABELS = dict(idle='Bekleme', walk='Yürüme', run='Koşma', look_around='Etrafa bakma',
              standing_relax='Dinlenme', agree='Onaylama', wait='Sabırla bekleme',
              greet_01='Yürürken selam', greet_02='Selamlama', greet_03='Selamlama',
              greet_04='Selamlama', wave_goodbye_01='El sallama', wave_goodbye_02='Veda',
              bow='Eğilerek selam', fold_arms='Kolları kavuşturma', clap='Alkışlama',
              cheer='Sevinme', scratch='Başını kaşıma', laugh_01='Gülme',
              laugh_02='Gülümseme', victory_celebration='Zafer sevinci')
CAT = {a['id']:a for a in read(ART/'Plan/katalog.json')['collection'] if a['category']=='kadro'}
SIZE = read(ART/'Tripo/olcekler.json')


def atomic(path, contents):
    path.parent.mkdir(parents=True,exist_ok=True)
    tmp = path.with_suffix(path.suffix+'.part')
    tmp.write_bytes(contents)
    tmp.replace(path)


def resize(data,size):
    cmd = ['ffmpeg','-hide_banner','-loglevel','error','-threads','1','-i','pipe:0',
           '-frames:v','1','-filter_threads','1','-vf',f'scale={size}:{size}:flags=lanczos',
           '-pix_fmt','yuvj444p','-q:v','3','-threads','1','-c:v','mjpeg','-f','image2pipe','pipe:1']
    return subprocess.run(cmd,input=data,stdout=subprocess.PIPE,check=True).stdout


class Model:
    def __init__(self,actor,clips,small):
        a = actor
        self.buf = bytearray()
        doc = self.doc = {
            'asset':{'version':'2.0','generator':'Beylikten Cihana / Tripo Studio'},
            'scene':0,'scenes':[{'nodes':[a.base,len(a.arm.nodes)]}],
            'nodes':a.arm.nodes+[{'name':'Model_'+a.key,'mesh':0,'skin':0}],
            'accessors':[],'bufferViews':[],'animations':[], 'images':[]}
        primitive = {'attributes':{},'indices':self.add(a.faces.reshape(-1,1),5123,target=34963),'material':0}
        for key,data,typ in [('POSITION',a.pos,5126),('NORMAL',a.norm,5126),('TEXCOORD_0',a.uv,5126),
                             ('TANGENT',a.tangent,5126),('JOINTS_0',a.j,5121),('WEIGHTS_0',a.w,5121)]:
            primitive['attributes'][key] = self.add(data,typ,target=34962,bounds=key=='POSITION',norm=key=='WEIGHTS_0')
        doc['meshes'] = [{'name':CAT[a.key]['name'],'primitives':[primitive]}]
        doc['skins'] = [{'name':'Tripo','skeleton':a.base,'joints':a.arm.joints,
                         'inverseBindMatrices':self.add(a.inverse.transpose(0,2,1).reshape(-1,16))}]
        s = a.surface
        for k in ('materials','textures','samplers'):
            if k in s.doc:
                doc[k] = s.doc[k]
        mat = s.doc['materials'][0]
        color = s.doc['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']
        normal = s.doc['textures'][mat['normalTexture']['index']]['source']
        # Yüzde kaş, göz ve kumaş desenini koru. Sahne paketinde de renk
        # atlası özgün JPEG ile bayt bayt aynı. Yalnız yardımcı haritalar küçülür.
        for imgi,img in enumerate(s.doc['images']):
            data = bytes(s.block(img['bufferView']))
            mime = img['mimeType']
            if small and imgi!=color:
                data = resize(data,1024 if imgi==normal else 512)
                mime = 'image/jpeg'
            doc['images'].append({'mimeType':mime,'bufferView':self.view(data)})
        for name,(times,ch,speed) in clips.items():
            samplers,tracks = [],[]
            ti = self.add(times[:,None],bounds=True)
            once = None
            for (n,path),values in ch.items():
                if np.ptp(values,axis=0).max()<1e-7:
                    if once is None:
                        once = self.add(np.zeros((1,1)),bounds=True)
                    ipt,values = once,values[:1]
                else:
                    ipt = ti
                compress = small and path=='rotation'
                out = self.add(values,5122 if compress else 5126,norm=compress)
                tracks.append({'sampler':len(samplers),'target':{'node':n,'path':path}})
                samplers.append({'input':ipt,'output':out})
            doc['animations'].append({'name':name,'channels':tracks,'samplers':samplers,
                                      'extras':{'sourceSpeedMps':speed,'strideSpeedMps':a.pace[name],'inPlace':True}})
        self.data = glb(doc,bytes(self.buf))

    def view(self,block,target=None):
        out = {'buffer':0,'byteOffset':len(self.buf),'byteLength':len(block)}
        if target:
            out['target'] = target
        self.buf.extend(pad(block))
        self.doc['bufferViews'].append(out)
        return len(self.doc['bufferViews'])-1

    def add(self,x,dtype=5126,target=None,bounds=False,norm=False):
        w = x.shape[1]
        kind = 'SCALAR' if w==1 else 'MAT4' if w==16 else 'VEC'+str(w)
        if norm:
            x = np.rint(x*np.iinfo(TYPES[dtype]).max)
        assert np.all(np.isfinite(x))
        x = x.astype(TYPES[dtype])
        out = {'componentType':dtype,'count':len(x),'type':kind,'bufferView':self.view(x.tobytes(),target)}
        if norm:
            out['normalized'] = True
        if bounds:
            out.update(min=x.min(0).tolist(),max=x.max(0).tolist())
        self.doc['accessors'].append(out)
        return len(self.doc['accessors'])-1


def build(key):
    meta = read(HERE/'Studio'/(key+'.is.json'))
    if hashlib.sha256((HERE/'Studio'/(key+'.glb')).read_bytes()).hexdigest()!=meta['sha256']:
        raise ValueError('Studio dosyası değişmiş. '+key)
    a = Actor(key)
    clips = {c['name']:a.convert(c) for c in a.src.doc['animations']}
    if list(clips)!=[r['name'] for r in meta['clips']]:
        raise ValueError('Klip sırası uyuşmadı. '+key)
    large = Model(a,clips,False).data
    small = mesh(Model(a,clips,True).data,True)
    for data in (large,small):
        check = Data(data)
        assert len(check.joints)==len(a.arm.joints)
        assert np.max(abs(check.matrices(check.pose())-np.eye(4)[:3]))<1e-5
        assert np.allclose(check.attr('WEIGHTS_0').sum(1),1)
    tags = 'window.bcHareket("'+key+'","'+b64encode(small).decode()+'");\n'
    entry = dict(id=key,name=CAT[key]['name'],code=SIZE.get(key,{}).get('sheet','Arşiv'),
                 height=round(a.height,4),joints=len(a.arm.joints),triangles=len(a.faces),
                 colorSize=color(parse_glb(large))[1],sha256=hashlib.sha256(large).hexdigest(),
                 packageSha256=hashlib.sha256(small).hexdigest(),
                 clips=[dict(id=name,name=LABELS[name],duration=round(float(t[-1]),6),speed=speed,pace=a.pace[name])
                        for name,(t,_,speed) in clips.items()])
    if a.template!=key:
        entry['fittedFrom'] = a.template
    atomic(HERE/'GLB'/(key+'.glb'),large)
    atomic(HERE/'Paket'/(key+'.js'),tags.encode())
    index = read(HERE/'dizin.json')
    index[key] = entry
    ordered = {i:index[i] for i in CAT if i in index}
    atomic(HERE/'dizin.json',(json.dumps(ordered,ensure_ascii=False,indent=2)+'\n').encode())
    print(key,entry['name'],entry['height'],len(large),len(small),a.error.round(5),flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('ids',nargs='*',metavar='kimlik')
    parser.add_argument('--eksik',action='store_true',help='Yalnız yeni gelen Studio kayıtları')
    opts = parser.parse_args()
    ready = read(HERE/'dizin.json')
    keys = opts.ids or sorted(p.name.split('.')[0] for p in (HERE/'Studio').glob('*.is.json'))
    for key in keys:
        if key not in CAT:
            raise ValueError('Kadro dışı kimlik '+key)
        if not opts.eksik or key not in ready:
            build(key)


if __name__=='__main__':
    main()
