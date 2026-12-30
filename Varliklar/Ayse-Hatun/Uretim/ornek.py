"""Gerçek GLB'lerin farklı kliplerinden kısa geometri kontrolü."""
from sahne import *
from PIL import ImageDraw
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source',type=Path);parser.add_argument('dest',type=Path)
    parser.add_argument('--plan',default='idle:0,6;walk:.12,.40,.61;run:.13,.27,.41;greet_01:1.38,1.85,2.2')
    parser.add_argument('--angle',default='0,90')
    parser.add_argument('--size',type=int,default=380)
    args=parser.parse_args()
    a=Actor(args.source)
    h=args.size;w=int(h*.56);rows=list(map(float,args.angle.split(',')))
    shots=[(chunk.split(':')[0],float(s)) for chunk in args.plan.split(';') for s in chunk.split(':')[1].split(',')]
    poses=[a.sample(c,t)[0] for c,t in shots]
    # Bazı selamlarda işaret eli omuzdan bir kol boyu uzağa çıkar.
    # Her sütunda aynı ölçeği koru, yalnız yatay kırpmayı kaydır.
    goal=[0,a.base[:,1].max()*.55,0];span=a.base[:,1].max()*1.26
    bounds={}
    for i,pose in enumerate(poses):
        p=a.skin(pose)[:,:3]
        for angle in rows:
            cam=Camera(w,h,goal,span,angle,1.,6.)
            u=cam.project(p)[:,0]-cam.cx
            bounds[i,angle]=(u.min(),u.max())
            w=max(w,int(np.ceil(np.ptp(u)))+18)
    canvas=Image.new('RGB',(w*len(shots),h*len(rows)),'#dad6ca')
    d=ImageDraw.Draw(canvas)
    for i,(clip,t) in enumerate(shots):
        pose=poses[i]
        for j,angle in enumerate(rows):
            cam=Camera(w,h,goal,span,angle,1.,6.)
            left,right=bounds[i,angle]
            cam.params[14]=cam.cx=np.clip(cam.cx,8-left,w-8-right)
            img=show(a,pose,cam,1);canvas.paste(img,(i*w,j*h))
            d.text((i*w+6,j*h+4),clip+' '+str(t),fill='#12362c')
        print(i,clip,t,flush=True)
    canvas.save(args.dest,quality=94,subsampling=0)
if __name__=='__main__':main()
