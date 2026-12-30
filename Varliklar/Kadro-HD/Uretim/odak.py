"""Kullanıcı projesinin çizim ve yüzeyindeki 468 anatomik konumu yerelde ölç."""
from hazirla import *
from scipy.ndimage import map_coordinates
from ai_edge_litert.interpreter import Interpreter
from PIL import Image
from functools import lru_cache

@lru_cache()
def detector():
    path=Path(os.environ.get('KADRO_LANDMARK','face_landmark.tflite'))
    assert hashlib.sha256(path.read_bytes()).hexdigest()=='1055cb9d4a9ca8b8c688902a3a5194311138ba256bcc94e336d8373a5f30c814'
    net=Interpreter(model_path=str(path),num_threads=2)
    net.allocate_tensors()
    return net
def landmarks(arr,center,span):
    net=detector()
    # Kare alanı yalnız sinir ağı girdisi olarak örnekle. Kaynak çizimler değişmez.
    offsets=((np.arange(192)+.5)/192.-.5)*span
    y,x=np.meshgrid(center[1]+offsets,center[0]+offsets,indexing='ij')
    sample=np.empty((1,192,192,3),'f4')
    for c in range(3):
        sample[0,:,:,c]=map_coordinates(arr[:,:,c],(y,x),order=1,mode='nearest')/255.
    net.set_tensor(net.get_input_details()[0]['index'],sample)
    net.invoke()
    data,qual=[net.get_tensor(t['index']) for t in net.get_output_details()]
    return data.reshape(-1,3)[:,:2]*span/192.-span*.5+center,float(qual.flat[0])
def pair(p):
    return np.array([p[[33,133,159,145]].mean(0),p[[362,263,386,374]].mean(0)])
