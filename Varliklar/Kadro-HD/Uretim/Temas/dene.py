"""Seçili karede omuz açılımı denemesi. İskeleti yalnız bellekte döndürür."""
from rapor import np, sys, argparse, Path, json, Detector, find_repo, model_path
from scipy.spatial.transform import Rotation

def rotate(d,pose,side,angle):
    """kol.widen ile aynı dünya Z ekseni ve yön. Alt dalları koru."""
    if not angle:return pose
    source=d.keys[side+'_Upperarm']
    pivot=pose[source,:3,3]
    rot=Rotation.from_euler('z',(1 if side=='L' else -1)*angle,degrees=True).as_matrix()
    result=pose.copy()
    stack=[source]
    while stack:
        j=stack.pop()
        result[j,:3,:3]=rot@pose[j,:3,:3]
        result[j,:3,3]=pivot+rot@(pose[j,:3,3]-pivot)
        stack.extend(d.nodes[j].get('children',[]))
    return result

def timeline(d,name):
    clip=next(c for c in d.doc['animations'] if c['name']==name)
    t,ch=d.readclip(clip)
    return t,d.pose(ch)

def compare(a,name,seconds,side,angles):
    t,poses=timeline(a.d,name)
    k=int(np.argmin(abs(t-seconds)))
    base=poses[k]
    edited=np.stack([rotate(a.d,base,side,q) for q in angles])
    cuts=a.scan(a.d.matrices(edited))
    start=4 if side=='L' else 8
    wrist=a.d.keys[side+'_Hand']
    shifted=np.linalg.norm(edited[:,wrist,:3,3]-base[wrist,:3,3],axis=1)
    data=[]
    for angle,shift,b in zip(angles,shifted,cuts):
        lengths=b[start:start+3,1:4,0].sum(1)*1000
        head=b[start:start+4,0,0].sum()*1000
        data.append(dict(derece=angle,bilekFarkiMm=round(float(shift)*1000,2),
            elMm=round(float(lengths[0]),2),onkolMm=round(float(lengths[1]),2),
            dirsekMm=round(float(lengths[2]),2),basMm=round(float(head),2)))
    return dict(klip=name,saniye=round(float(t[k]),5),taraf=side,kesitler=data)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repo',type=Path)
    parser.add_argument('kod')
    parser.add_argument('klip')
    parser.add_argument('saniye',type=float)
    parser.add_argument('taraf',choices=['L','R'])
    parser.add_argument('--acilar',nargs='+',type=float,default=[1,2,3,4,5,6,7,8,9,10])
    args=parser.parse_args()
    v=find_repo(args.repo)
    from veri import Data
    with Detector(Data(model_path(v,args.kod))) as a:
        values=compare(a,args.klip,args.saniye,args.taraf,[0]+args.acilar)
    print(json.dumps(values,ensure_ascii=False,indent=2,allow_nan=False))

if __name__=='__main__':main()
