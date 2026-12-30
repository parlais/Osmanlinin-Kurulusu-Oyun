"""Şüpheli anahtarı HD dosyada ve bellekteki açı denemelerinde yan yana gör."""
from dene import argparse, Path, sys, np, find_repo, model_path, timeline, rotate

def page(v,dest,rows,width=300,aa=2):
    sys.path.insert(0,str(v/'Ayse-Hatun/Uretim'))
    from sahne import Actor,Camera,show
    from PIL import Image, ImageDraw, ImageFont
    box=width
    h=box+27
    n=max(len(line[-1]) for line in rows)
    pic=Image.new('RGB',(box*n,h*len(rows)),'#202836')
    draw=ImageDraw.Draw(pic)
    try:font=ImageFont.truetype('DejaVuSans.ttf',13)
    except OSError:font=ImageFont.load_default()
    code=None
    for i,(k,name,t,side,bone,span,yaw,angles) in enumerate(rows):
        if k!=code:
            if code is not None:del a
            a=Actor(model_path(v,k))
            code=k
        tt,poses=timeline(a.d,name)
        j=int(np.argmin(abs(tt-t)))
        pose=poses[j]
        center=pose[a.ids[side+'_'+bone if side else bone],:3,3]
        cam=Camera(box,box,center,span,yaw,4,4.5)
        for c,deg in enumerate(angles):
            shift=rotate(a.d,pose,side,deg)
            view=show(a,shift,cam,aa=aa)
            pic.paste(view,(c*box,i*h))
            note=(f'HD {yaw}°' if not side else 'HD') if deg==0 else f'Deneme {deg}°'
            label=f"{code} · {name}  {tt[j]:.3f} s  {side}  {note}"
            draw.text((c*box+6,i*h+box+5),label,font=font,fill='#E0DFDA')
    pic.save(dest,quality=93,subsampling=0)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repo',type=Path)
    parser.add_argument('kod')
    parser.add_argument('klip')
    parser.add_argument('saniye',type=float)
    parser.add_argument('taraf',choices=['L','R'])
    parser.add_argument('hedef',type=Path)
    parser.add_argument('--acilar',type=float,nargs='*',default=[])
    parser.add_argument('--kamera',type=float,default=0)
    parser.add_argument('--bolge',choices=['Hand','Forearm','Upperarm'],default='Hand')
    parser.add_argument('--boy',type=float,default=.42)
    args=parser.parse_args()
    page(find_repo(args.repo),args.hedef,[(args.kod,args.klip,args.saniye,args.taraf,
        args.bolge,args.boy,args.kamera,[0]+args.acilar)],width=420)

if __name__=='__main__':main()
