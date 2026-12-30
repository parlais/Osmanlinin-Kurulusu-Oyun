"""Dünya ekseninde verilen düzeltmenin doğru kolda ve istenen açıda olduğunu sına."""
from hazirla import np,rol
from cep import path
from veri import Data
from kol import arm_space,Rotation
import sys

def check(k):
    rol(k)
    raw=path(k).read_bytes()
    d=Data(raw)
    cfg={}
    for a in d.doc['animations']:
        t,_=d.readclip(a)
        cfg[a['name']]={'L':[6.0]*len(t),'R':[4.5]*len(t)}
    after=Data(arm_space(raw,cfg))
    for clip,updated in zip(d.doc['animations'],after.doc['animations'],strict=True):
        a=d.pose(d.readclip(clip)[1]);b=after.pose(after.readclip(updated)[1])
        for node in ['L_Foot','R_Foot','Head']:
            assert np.abs(a[:,d.keys[node]]-b[:,d.keys[node]]).max()<1.e-7
        for side,deg in [('L',6.),('R',-4.5)]:
            j=d.keys[side+'_Upperarm']
            r=Rotation.from_euler('z',deg,degrees=True).as_matrix()
            assert abs(r@a[:,j,:3,:3]-b[:,j,:3,:3]).max()<1.e-6
    print(k,'tüm hareketlerde dönüş açısı, baş ve taban konumu geçti')

if __name__=='__main__':
    for k in sys.argv[1:] or ('K31','K06','K38'):check(k)
