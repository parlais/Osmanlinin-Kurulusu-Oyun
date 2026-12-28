# Küçük GLB yazıcı: parçalar = [dict(name,v,n,uv,t,mat)]
import numpy as np,json,struct
def normals(v,t):
    n=np.zeros_like(v,dtype='f8');a=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    for i in range(3):np.add.at(n,t[:,i],a)
    l=np.linalg.norm(n,axis=1,keepdims=True);return n/np.maximum(l,1e-12)
def write(fn,parts,mats=None,images=None,textures=None):
    bin=bytearray();views=[];acc=[];meshes=[];nodes=[]
    def put(a,target=None):
        while len(bin)%4:bin.append(0)
        views.append(dict(buffer=0,byteOffset=len(bin),byteLength=len(a),**({'target':target} if target else {})));bin.extend(a);return len(views)-1
    for p in parts:
        v=np.asarray(p['v'],'<f4');t=np.asarray(p['t']);n=np.asarray(p['n'] if p.get('n') is not None else normals(v,t),'<f4')
        at={}
        def A(a,typ,mm=False):
            i=put(a.tobytes(),34962);d=dict(bufferView=i,componentType=5126,count=len(a),type=typ)
            if mm:d.update(min=a.min(0).tolist(),max=a.max(0).tolist())
            acc.append(d);return len(acc)-1
        at['POSITION']=A(v,'VEC3',True);at['NORMAL']=A(n,'VEC3')
        if p.get('uv') is not None:at['TEXCOORD_0']=A(np.asarray(p['uv'],'<f4'),'VEC2')
        if p.get('tan') is not None:at['TANGENT']=A(np.asarray(p['tan'],'<f4'),'VEC4')
        if p.get('c') is not None:at['COLOR_0']=A(np.asarray(p['c'],'<f4'),'VEC'+str(np.shape(p['c'])[1]))
        i=put(t.astype('<u4').tobytes(),34963);acc.append(dict(bufferView=i,componentType=5125,count=t.size,type='SCALAR'))
        meshes.append(dict(name=p['name'],primitives=[dict(attributes=at,indices=len(acc)-1,material=p.get('mat',0))]));nodes.append(dict(mesh=len(meshes)-1,name=p['name']))
    im=[]
    for mime,data in (images or []): im.append(dict(mimeType=mime,bufferView=put(data)))
    while len(bin)%4:bin.append(0)
    js=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=list(range(len(nodes))))],nodes=nodes,meshes=meshes,accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(bin))],materials=mats or [dict(name='kil',pbrMetallicRoughness=dict(baseColorFactor=[.75,.62,.52,1],metallicFactor=0,roughnessFactor=.6),doubleSided=True)])
    if im: js['images']=im;js['samplers']=[dict(magFilter=9729,minFilter=9987,wrapS=10497,wrapT=10497)];js['textures']=textures or [dict(source=i,sampler=0) for i in range(len(im))]
    ex=set()
    for m in js['materials']: ex|=set(m.get('extensions',{}))
    if ex: js['extensionsUsed']=sorted(ex)
    j=json.dumps(js).encode();j+=b' '*(-len(j)%4)
    open(fn,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(bin))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(bin),0x004E4942)+bytes(bin))
