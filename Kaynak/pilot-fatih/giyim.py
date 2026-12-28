# Kaftanın üstü ya da eteği: Blender kumaş benzetimi. python giyim.py ust|etek
import bpy,sys,numpy as np,time;from mathutils.bvhtree import BVHTree;from mathutils import Vector
from ortak import sm
which=sys.argv[1];t0=time.time();bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
d=np.load('durus.npz');V=d['V'];ls,lt,lv,fs=d['ls'],d['lt'],d['lv'],d['fs'];polys=[lv[a:a+n].tolist() for a,n in zip(ls,lt)]
B=lambda v:np.c_[v[:,0],-v[:,2],v[:,1]] # y yukarı -> z yukarı
Bi=lambda v:np.c_[v[:,0],v[:,2],-v[:,1]]
def obj(n,v,f):m=bpy.data.meshes.new(n);m.from_pydata(B(v).tolist(),[],f);m.update();o=bpy.data.objects.new(n,m);sc.collection.objects.link(o);return o
def smooth(v,edges,it,lam=.5,fix=None):
    n=len(v);deg=np.bincount(edges.ravel(),minlength=n)[:,None]
    for _ in range(it):
        s=np.zeros_like(v);np.add.at(s,edges[:,0],v[edges[:,1]]);np.add.at(s,edges[:,1],v[edges[:,0]]);q=v+(s/np.maximum(deg,1)-v)*lam
        if fix is not None:q[fix]=v[fix]
        v=q
    return v
def edges(f):
    e=np.concatenate([np.sort(np.stack([np.array(p),np.roll(p,-1)],1),1) for p in f]);return np.unique(e,axis=0)
# çarpışma bedeni: düzleştirilmiş, elsiz
hand=np.isin(fs,[9,10])|(fs>=64);f=[p for p,h in zip(polys,hand) if not h];E=edges(f);bv=V.copy();arm=np.zeros(len(V),bool)
for p,q in zip(polys,fs):
    if q in(11,12,20,21) or q in(9,10) or q>=64:arm[p]=True
bs=smooth(bv.copy(),E,14);bs=np.where((bv[:,1]>.9)[:,None]&(bv[:,1]<1.44)[:,None],bs,bv)
body=obj('beden',bs,f);bvh=BVHTree.FromPolygons([Vector(x) for x in B(bs)],f)
def push(v,mn):
    q=B(v)
    for i in range(len(q)):
        co,n,_,dist=bvh.find_nearest(Vector(q[i]),.08)
        if co is None:continue
        s=(Vector(q[i])-co).dot(n)
        if s<mn:q[i]=np.array(co+n*mn)
    return Bi(q)
body.modifiers.new('c','COLLISION');body.collision.thickness_outer=.004;body.collision.cloth_friction=6
if which=='ust':
    from yaka import ybot;cen=np.array([V[p].mean(0) for p in polys]);keep=(np.isin(fs,[1,17,20,21,11,12])|(fs==19))&(cen[:,1]>1.028)|np.isin(fs,[11,12])
    keep&=cen[:,1]<ybot(cen)+.006
    pf=[p for p,k in zip(polys,keep) if k];kfs=fs[keep];u,inv=np.unique(np.concatenate(pf),return_inverse=True);o=0;nf=[]
    for p in pf:nf.append(inv[o:o+len(p)].tolist());o+=len(p)
    v=V[u];e=edges(nf);ec=np.concatenate([np.sort(np.stack([np.array(p),np.roll(p,-1)],1),1) for p in nf]);ue,cnt=np.unique(ec,axis=0,return_counts=True);bd=np.zeros(len(v),bool);bd[ue[cnt==1].ravel()]=True
    tmp=obj('t',v,nf);nr=np.empty(len(v)*3,'f');tmp.data.vertices.foreach_get('normal',nr);nr=Bi(nr.reshape(-1,3));bpy.data.objects.remove(tmp)
    isarm=arm[u];off=np.where(isarm,.012,.011);v=v+nr*off[:,None];v=smooth(v,e,30,.5,bd);v=push(v,.0085);v=smooth(v,e,4,.5,bd);v=push(v,.008)
    nk=np.nonzero(bd&(v[:,1]>1.33))[0];raw=BVHTree.FromPolygons([Vector(x) for x in V],polys);from yaka import aci,ytop,YH,merkez
    halka=np.load('yaka_alt.npy');ha=aci(halka);hr=np.hypot(halka[:,0],halka[:,2]-merkez(halka[:,1]))
    for i in nk:
        p=aci(v[i]);yy=float(ytop(p)-YH*.9);c0=np.array([0,yy,float(merkez(yy))]);v[i]=c0+np.array([np.sin(p),0,np.cos(p)])*np.interp(p,ha,hr,period=2*np.pi)
    v=smooth(v,e,10,.5,bd);v=push(v,.0065);v=smooth(v,e,2,.4,bd);v=push(v,.0060)
    top=obj('ust',v,nf);g=top.vertex_groups.new(name='pin');neck=bd&(v[:,1]>1.30);bel=(v[:,1]<1.075)&~isarm;cuff=bd&isarm&(v[:,1]<1.0)
    nd=np.min(np.stack([np.linalg.norm(v-q,axis=1) for q in v[neck][::3]]),0) if neck.any() else np.ones(len(v))
    w=np.maximum(np.where(bel,1,0),sm(.035,.008,nd));cd=np.array([np.min(np.linalg.norm(v[cuff]-q,axis=1)) if a else 1 for q,a in zip(v,isarm)]);w=np.maximum(w,sm(.050,.030,cd))
    ob=top;faces=nf;extra=dict(fs=kfs,arm=isarm);frames=32;shrink=-.055
else:
    NU,NV=216,84;ph=np.linspace(0,2*np.pi,NU,endpoint=False);v=[];Y0,Y1=1.062,.315;rng=np.random.default_rng(7);jit=np.cumsum(rng.normal(size=18));pl=np.interp(ph,np.linspace(0,2*np.pi,19),np.r_[0,np.cumsum(rng.uniform(.75,1.3,18))]);pl=pl/pl.max()*18*2*np.pi if 0 else (np.interp(ph/(2*np.pi),np.linspace(0,1,19),np.r_[0,np.cumsum(rng.uniform(.75,1.3,18))/np.cumsum(rng.uniform(.75,1.3,18))[-1]]))*18*2*np.pi
    for j in range(NV+1):
        t=j/NV;y=Y0+(Y1-Y0)*t;a=.150+(.226-.150)*sm(0,1,t**.72)*1.0+.013*sm(0,.22,t);b=.110+(.192-.110)*t**.8+.014*sm(0,.22,t);zc=.034*(1-t)+.004*t;am=.0275*sm(.0,.55,t)+.0020
        r=1+am*np.cos(pl)/.17*(.95+.20*np.cos(ph*3+1));v.append(np.c_[a*np.sin(ph)*r,y+.0045*np.cos(pl+.6)*t,zc+b*np.cos(ph)*r])
    v=np.concatenate(v);faces=[[j*NU+i,(j+1)*NU+i,(j+1)*NU+(i+1)%NU,j*NU+(i+1)%NU] for j in range(NV) for i in range(NU)]
    v2=push(v,.012);ob=obj('etek',v2,faces);w=np.where(v[:,1]>1.022,1,.10*sm(.85,.35,v[:,1]));g=ob.vertex_groups.new(name='pin');extra=dict(NU=NU,NV=NV);frames=30;shrink=0.0
wq=np.round(w,2)
for lev in np.unique(wq):
    if lev>0:g.add(np.nonzero(wq==lev)[0].tolist(),float(lev),'REPLACE')
m=ob.modifiers.new('k','CLOTH');s=m.settings;s.quality=6;s.mass=.35;s.vertex_group_mass='pin';s.tension_stiffness=s.compression_stiffness=18;s.shear_stiffness=8;s.bending_stiffness=.9 if which=='ust' else 5.;s.air_damping=2.;s.shrink_min=shrink;s.tension_damping=s.compression_damping=8
c=m.collision_settings;c.collision_quality=3;c.distance_min=.004;c.use_self_collision=False;m.point_cache.frame_start=1;m.point_cache.frame_end=frames
for fr in range(1,frames+1):
    sc.frame_set(fr)
    if fr%10==0:print(which,fr,round(time.time()-t0,1),flush=True)
dg=bpy.context.evaluated_depsgraph_get();me=ob.evaluated_get(dg).to_mesh();q=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',q);q=Bi(q.reshape(-1,3).astype('f8'))
assert np.abs(q).max()<2,'benzetim patladı'
E=edges(faces);q=smooth(q,E,2,.35);np.savez(which+'.npz',v=q,v0=v,f=np.array(faces) if all(len(p)==4 for p in faces) else np.array([p if len(p)==4 else p+[p[-1]] for p in faces]),**extra)
from glb import write
F=np.array([p if len(p)==4 else p+[p[-1]] for p in faces]);T=np.r_[F[:,[0,1,2]],F[:,[0,2,3]]];write(which+'.glb',[dict(name=which,v=q,t=T)]);print('bitti',which,len(q),q.min(0),q.max(0),round(time.time()-t0,1))
