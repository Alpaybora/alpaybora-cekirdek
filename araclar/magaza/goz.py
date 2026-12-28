# Kareleri tek görselde yan yana koyar. Kullanım: goz.py <çıktı.jpg> '<kalıp>' …
import sys,glob
from PIL import Image
o=sys.argv[1]; f=[]
for a in sys.argv[2:]: f+=sorted(glob.glob(a))
w=300; h=max(int(Image.open(x).height*w/Image.open(x).width) for x in f); n=8; r=(len(f)+n-1)//n
O=Image.new('RGB',(w*min(n,len(f)),h*r))
for i,x in enumerate(f):
    m=Image.open(x).convert('RGB'); O.paste(m.resize((w-4,int(m.height*(w-4)/m.width))),(i%n*w,i//n*h))
O.save(o,quality=85)
