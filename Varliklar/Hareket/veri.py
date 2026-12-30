"""Studio GLB verisi, iskelet dönüşümleri ve ikili erişimciler."""
import json
import os
from pathlib import Path
import struct
import subprocess

os.environ['OPENBLAS_NUM_THREADS'] = '1'
import numpy as np
from scipy.spatial.transform import Rotation, Slerp

HERE = Path(__file__).resolve().parent
ART = HERE.parent
ROOT = ART.parent
TYPES = {5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}
WIDTH = {'SCALAR':1, 'VEC2':2, 'VEC3':3, 'VEC4':4, 'MAT4':16}
UP = np.array([0.,1.,0.])


def read(file):
    return json.loads(Path(file).read_bytes())


def mesh(data, compress=False):
    cmd = ['node', str(HERE/'mesh.mjs')]
    if compress:
        cmd.append('--paket')
    return subprocess.run(cmd, input=data, stdout=subprocess.PIPE, check=True).stdout


def pad(data, char=b'\0'):
    return data + char*(-len(data)%4)


def glb(doc, data):
    data = pad(data)
    doc['buffers'] = [{'byteLength':len(data)}]
    header = pad(json.dumps(doc, separators=(',',':'), allow_nan=False, ensure_ascii=False).encode(), b' ')
    return (struct.pack('<4sIII4s', b'glTF', 2, 28+len(header)+len(data), len(header), b'JSON')
            + header + struct.pack('<I4s', len(data), b'BIN\0') + data)


class Data:
    def __init__(self, src):
        data = src if isinstance(src,bytes) else Path(src).read_bytes()
        for turn in range(2):
            magic, ver, length, n, tag = struct.unpack_from('<4sIII4s',data)
            if (magic,ver,length,tag) != (b'glTF',2,len(data),b'JSON'):
                raise ValueError('Tek, gömülü GLB 2.0 gerekli')
            self.doc = doc = json.loads(data[20:20+n])
            if 'EXT_meshopt_compression' in doc.get('extensionsUsed',[]):
                data = mesh(data)
            else:
                break
        size, tag = struct.unpack_from('<I4s', data,20+n)
        if size + n + 28 != len(data) or tag != b'BIN\0' or len(doc['buffers']) != 1:
            raise ValueError('GLB ikili bölümü bekleniyor')
        self.buf = memoryview(data)[28+n:]
        self.nodes = doc['nodes']
        self.keys = {a['name']:i for i,a in enumerate(self.nodes) if a.get('name')}
        self.joints = doc.get('skins',[{}])[0].get('joints',[])
        self.parents = {j:i for i,a in enumerate(self.nodes) for j in a.get('children',[])}
        self.order = []
        def visit(idx):
            self.order.append(idx)
            for c in self.nodes[idx].get('children',[]):
                visit(c)
        for idx in doc['scenes'][doc.get('scene',0)]['nodes']:
            visit(idx)

    def block(self, idx):
        v = self.doc['bufferViews'][idx]
        start = v.get('byteOffset',0)
        return self.buf[start:start+v['byteLength']]

    def acc(self, i):
        a = self.doc['accessors'][i]
        v = self.doc['bufferViews'][a['bufferView']]
        cols = WIDTH[a['type']]
        dt = np.dtype(TYPES[a['componentType']])
        m = np.ndarray((a['count'],cols),dt,self.buf,v.get('byteOffset',0)+a.get('byteOffset',0),
                       strides=(v.get('byteStride',dt.itemsize*cols),dt.itemsize))
        if a.get('normalized'):
            return np.maximum(-1, m.astype(float)/np.iinfo(dt).max)
        return m

    def readclip(self, clip):
        times = max((self.acc(s['input'])[:,0] for s in clip['samplers']),key=len)
        channels = {}
        for c in clip['channels']:
            key = c['target']['node'],c['target']['path']
            s = clip['samplers'][c['sampler']]
            if s.get('interpolation','LINEAR') not in ('LINEAR','STEP'):
                raise ValueError('Doğrusal veya basamaklı klip gerekli')
            x,y = self.acc(s['input'])[:,0],self.acc(s['output']).astype(float)
            if len(x)==1:
                y = np.repeat(y,len(times),axis=0)
            elif s.get('interpolation') == 'STEP':
                y = y[np.maximum(0,np.searchsorted(x,times,side='right')-1)]
            elif not np.array_equal(x,times):
                if key[1]=='rotation':
                    y = Slerp(x,Rotation.from_quat(y))(np.clip(times,x[0],x[-1])).as_quat()
                else:
                    y = np.stack([np.interp(times,x,dim) for dim in y.T],axis=-1)
            channels[key] = y
        return times.astype(float),channels

    def pose(self, channels=None):
        channels = channels or {}
        frames = len(next(iter(channels.values()))) if channels else 1
        tr = np.array([n.get('translation',[0,0,0]) for n in self.nodes],float)
        rot = np.array([n.get('rotation',[0,0,0,1]) for n in self.nodes],float)
        scale = np.array([n.get('scale',[1,1,1]) for n in self.nodes],float)
        tr,rot,scale = [np.broadcast_to(x,(frames,)+x.shape).copy() for x in (tr,rot,scale)]
        for (n,typ),values in channels.items():
            {'translation':tr,'rotation':rot,'scale':scale}[typ][:,n] = values
        out = np.zeros((frames,len(self.nodes),4,4),float)
        out[:,:,:3,:3] = Rotation.from_quat(rot.reshape(-1,4)).as_matrix().reshape(frames,-1,3,3)*scale[:,:,None,:]
        out[:,:,:3,3] = tr
        out[:,:,3,3] = 1
        for i in self.order:
            node = self.nodes[i]
            if 'matrix' in node:
                out[:,i] = np.array(node['matrix']).reshape(4,4).T
            if i in self.parents:
                out[:,i] = out[:,self.parents[i]] @ out[:,i]
        return out

    def direction(self, pose):
        """+Z ön yönü için iki omuz ve iki kalçanın orta ekseni."""
        def axis(tag):
            v = pose[:,self.keys['L_'+tag],:3,3] - pose[:,self.keys['R_'+tag],:3,3]
            return v/np.linalg.norm(v,axis=1,keepdims=True)
        v = axis('Upperarm')+axis('Thigh')
        return np.degrees(np.arctan2(v[:,2],v[:,0]))

    def attr(self, key):
        return self.acc(self.doc['meshes'][0]['primitives'][0]['attributes'][key])

    def matrices(self, pose):
        invbind = self.acc(self.doc['skins'][0]['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
        return (pose[:,self.joints] @ invbind)[:,:,:3,:]

    def positions(self, pose, idx=None):
        pos = self.attr('POSITION')
        joint = self.attr('JOINTS_0')
        weights = self.attr('WEIGHTS_0')
        if idx is not None:
            pos = pos[idx]; joint = joint[idx]; weights = weights[idx]
        mat = self.matrices(pose)
        return skin(pos,joint,weights,mat)


def skin(pos,joints,weights,mat):
    result = np.zeros((len(mat),len(pos),3))
    homo = np.column_stack((pos,np.ones(len(pos))))
    for j in range(joints.shape[1]):
        active = np.flatnonzero(weights[:,j]>0)
        if not active.size:
            continue
        pts = homo[active]*weights[active,j,None]
        result[:,active] += np.einsum('fnij,nj->fni',mat[:,joints[active,j]],pts)
    return result
