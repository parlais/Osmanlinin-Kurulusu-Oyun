# Depodaki çizimlerden çalışma kırpımları: python hazir.py ../../Gorsel-Referanslar
import sys,os;from PIL import Image
d=sys.argv[1];y=Image.open(os.path.join(d,'Yas-07-Fatih.webp')).convert('RGB');Image.open(os.path.join(d,'Kiyafet-Fatih.webp')).convert('RGB').save('Kiyafet-Fatih.png')
for f,b in(('on.png',(379,0,755,508)),('yan.png',(379,512,755,1020))):y.crop(b).resize((1128,1524),Image.LANCZOS).save(f)
