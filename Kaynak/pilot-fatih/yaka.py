import numpy as np
def merkez(y):return np.clip((np.asarray(y)-1.40)*.45,-.02,.05)+.018  # boyun ekseninin z'si
def aci(P):return np.arctan2(P[...,0],P[...,2]-merkez(P[...,1]))
def ytop(ph):c=np.cos(ph);return np.interp(c,[-1,0,.6,1],[1.470,1.462,1.444,1.424])
YH=.036
def ybot(P):return ytop(aci(P))-YH
