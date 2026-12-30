"""NumPy işlemlerini değiştirmeden birden çok pozun üçgen ölçümünü topluca yürüt."""
from pathlib import Path
import ctypes as ct
import importlib.util
import numpy as np

def prepare(vertices,indices,values):
    base=Path(__file__).resolve().parent
    src=base.parents[1]/'Kadro-HD'/'Uretim'/'Temas'/'derleyici.py'
    spec=importlib.util.spec_from_file_location('kadro_derleyici',src)
    compiler=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(compiler)
    points=len(vertices)
    f=np.ascontiguousarray(indices,np.int32)
    if (f.ndim!=2 or f.shape[1]!=3 or not len(f) or f.min()<0 or f.max()>=points or
        len(f)>2**30 or not np.array_equal(f,indices)):
        raise ValueError('Yüzey indisleri')
    ref=np.ascontiguousarray(np.column_stack(values),np.float64)
    if ref.shape!=(len(f),7):raise ValueError('Başlangıç yüzeyinin ölçüleri')
    fn=compiler.library(base/'gerilme.cpp').strain_step
    fn.argtypes=[ct.c_int,ct.c_int]+[ct.c_void_p]*7
    fn.restype=None
    def batch(pts,peak,length):
        count=len(pts)
        pos=np.ascontiguousarray(pts.transpose(1,0,2),np.float64)
        if pos.shape!=(points,count,3) or count<1 or count>32 or points*count>2**30:
            raise ValueError('Poz dizisi')
        for result in (peak,length):
            if not (result.shape==(len(f),) and result.dtype==np.float64 and
                    result.flags.c_contiguous and result.flags.writeable):
                raise ValueError('Ölçüm çıktı dizisi')
        high=np.full(count,-np.inf)
        at=np.zeros(count,np.int32)
        fn(len(f),count,*(a.ctypes.data for a in (f,ref,pos,peak,length,high,at)))
        return high,at
    return batch
