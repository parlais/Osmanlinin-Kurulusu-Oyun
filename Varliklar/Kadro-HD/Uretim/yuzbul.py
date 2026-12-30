from odak import *
@lru_cache()
def first():
    src=Path(os.environ['KADRO_LANDMARK']).with_name('face_detection_short_range.tflite')
    assert hashlib.sha256(src.read_bytes()).hexdigest()=='bbff11cebd1eb27a1e004cae0b0e63ec8c551cbf34a4451148b4908b8db3eca8'
    net=Interpreter(model_path=str(src),num_threads=1)
    net.allocate_tensors()
    return net

def find(arr):
    net=first()
    width=len(arr)
    assert arr.shape[1]==width
    offsets=((np.arange(128)+.5)/128.)*width
    y,x=np.meshgrid(offsets,offsets,indexing='ij')
    sample=np.empty((1,128,128,3),'f4')
    for c in range(3):
        sample[0,:,:,c]=map_coordinates(arr[:,:,c],(y,x),order=1,mode='nearest')/127.5-1.
    net.set_tensor(net.get_input_details()[0]['index'],sample)
    net.invoke()
    xy,score=[net.get_tensor(t['index'])[0] for t in net.get_output_details()]
    anchors=np.array([[(x+.5)/s,(y+.5)/s] for s,k in ((16,2),(8,6)) for y in range(s) for x in range(s) for _ in range(k)])
    top=np.argsort(-score[:,0])[:6]
    q=score[top,0]
    scale=np.exp(q-q.max())
    zz=xy[top].reshape(-1,8,2)*width/128
    zz+=anchors[top,None,:]*width
    zz[:,1]-=anchors[top]*width
    box,extent,eye1,eye2,nose,lip,left,right=np.average(zz,axis=0,weights=scale)
    return box,extent,np.r_[eye1,eye2],nose,lip,float(np.max(q))

def measure(path,manual=None):
    arr=np.array(Image.open(path).convert('RGB'))
    box,size,eyes,no,mouth,score=find(arr)
    if manual:eyes=np.asarray(manual['eyes'])
    eyes=eyes.reshape(2,2)
    width=np.linalg.norm(eyes[1]-eyes[0])
    center=eyes.mean(0)
    test=[]
    for h,c in ((3.78,.37),(4.16,.37),(4.20,.27),(3.65,.31),(3.98,.46),(4.32,.4)):
        p,q=landmarks(arr,center+[0,c*width],h*width)
        err=np.max(np.linalg.norm(pair(p)-eyes,axis=1))/width
        if err>.189:continue
        test.append(p)
    if not test:raise ValueError('Göz konumları için elle denetim gerek')
    out=np.median(test,axis=0)
    gap=np.linalg.norm(np.diff(pair(out),axis=0)[0])
    print(path.name,'ilk tarama',np.round(eyes.ravel(),1).tolist(),round(score,1),'gözler',np.round(pair(out).ravel(),1).tolist(),'burun, dudak, çene',out[[2,13,152]].round().astype(int).tolist())
    return out,gap,score
if __name__=='__main__':
    for src in sys.argv[1:]:
        p=Path(src)
        h=p.parent.parent/'noktalar.json'
        measure(p,json.loads(h.read_text()) if h.is_file() else None)
