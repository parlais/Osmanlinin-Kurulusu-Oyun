"""Üç durakta Ayşe'nin gerçek GLB yüzeylerini aynı ışıkla çiz."""
import argparse, os
from sahne import *
from yuzey import ROOT
from PIL import ImageFont,ImageDraw

SERIF=os.getenv('KADRO_SERIF','/usr/share/fonts/opentype/urw-base35/P052-Roman.otf')
BOLD=os.getenv('KADRO_BOLD','/usr/share/fonts/truetype/open-sans/OpenSans-Semibold.ttf')
PLAIN=os.getenv('KADRO_PLAIN','/usr/share/fonts/truetype/open-sans/OpenSans-Regular.ttf')
def font(path,size):
    return ImageFont.truetype(path,size)
def crest(draw,x,y,r,ink):
    for turn in (0,math.pi*.25):
        draw.line([(x+r*math.cos(t*math.pi*.5+turn),y+r*math.sin(t*math.pi*.5+turn)) for t in range(5)],fill=ink,width=2,joint='curve')
    draw.ellipse((x-r*.24,y-r*.24,x+r*.24,y+r*.24),outline=ink,width=2)
def studio(w,h):
    y,x=np.mgrid[0:h,0:w].astype('f4')
    wash=np.exp(-2.5*(((x/w)-.48)**2+((y/h)-.39)**2))
    c=np.array([180,180,168])+wash[:,:,None]*np.array([66,62,58])
    return Image.fromarray(c.astype('uint8'))

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('ham',type=Path,help="Renk dokusunu veren Tripo GLB dosyası")
    ap.add_argument('yeni',type=Path)
    ap.add_argument('output',type=Path)
    ap.add_argument('--aci',type=float,default=0)
    args=ap.parse_args()
    W,H=1704,834
    paper='#faf7ef';dk='#113f37';gold='#e7b16e';muted='#455c55'
    sheet=Image.new('RGB',(W,H),paper)
    dr=ImageDraw.Draw(sheet);dr.rectangle((0,0,W,103),fill=dk)
    dr.rectangle((0,102,W,104),fill=gold);crest(dr,61,52,28,gold)
    dr.text((110,25),'B E Y L İ K T E N   C İ H A N A',font=font(BOLD,14),fill=gold,anchor='lm')
    dr.text((109,66),'Ayşe Hatun',font=font(SERIF,48),fill=paper,anchor='lm')
    dr.text((W-32,49),'Yüz karşılaştırması',font=font(SERIF,35),fill=paper,anchor='rm')
    entries=[
        (ROOT.parent/'Hareket'/'GLB'/'ayse.glb','Eski model','Tek görünüş  ·  2K renk dokusu',(.04342,1.536,.136)),
        (args.yeni,'Yeni model, Tripo dokusu','Dört görünüş  ·  {tri} üçgen  ·  8K renk dokusu',(-.0003,1.518,.094)),
        (args.yeni,'Yeni model, portre uygulandı','Aynı yüzey  ·  Codex portresi ve 8K renk dokusu',(-.0003,1.518,.094))]
    w,h=544,540
    for i,(path,name,info,eye) in enumerate(entries):
        a=Actor(path);left=24+i*556
        if i==1:
            # İki yeni görüntüde de aynı geometri, UV ve malzeme kanalları.
            # Yalnız ilk renk dokusunu Studio'nun özgün modelinden al.
            src=Data(args.ham)
            mat=src.doc['materials'][src.doc['meshes'][0]['primitives'][0]['material']]
            index=mat['pbrMetallicRoughness']['baseColorTexture']['index']
            tex=src.doc['images'][src.doc['textures'][index]['source']]
            size,a.maps[0]=texture(src.block(tex['bufferView']))
            if size!=a.sizes[0]:raise ValueError('Renk dokusu boyutu')
            info=info.format(tri=format(len(a.idx),',').replace(',','.'))
            del src
        cam=Camera(w,h,np.array(eye)+[0,-.02,-.062],.37,args.aci,0,2.8)
        data,_=a.render(a.rest,cam,aa=3)
        img=Image.fromarray(data)
        layer=studio(w,h);layer.paste(img,(0,0),img)
        sheet.paste(layer,(left,128));dr.rectangle((left,668,left+w-1,671),fill=dk if i<2 else '#bf752d')
        dr.text((left,710),name,font=font(SERIF,33),fill=dk,anchor='lm')
        dr.text((left,749),info,font=font(PLAIN,19),fill=muted,anchor='lm')
        del a
    dr.line((24,784,W-24,784),fill='#d3c9b7',width=1)
    dr.text((24,808),'Bağlama pozu   /   Aynı ışık, mesafe ve ölçek   /   Bakış noktası her modelin göz hizasına göre ortalandı.',font=font(PLAIN,17),fill=muted,anchor='lm')
    dr.text((W-24,808),'K31     •     TÜCCAR',font=font(BOLD,15),fill=dk,anchor='rm')
    sheet.save(args.output)

if __name__=='__main__':main()
