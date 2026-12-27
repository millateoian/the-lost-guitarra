import sys,os
from PIL import Image,ImageDraw,ImageFont
out=sys.argv[1]; cols=int(sys.argv[2]); W=int(sys.argv[3]); fs=sys.argv[4:]
f=ImageFont.truetype('arial.ttf',18); H=W
rows=-(-len(fs)//cols); sh=Image.new('RGB',(cols*W,rows*H),(120,190,170)); d=ImageDraw.Draw(sh)
for i,p in enumerate(fs):
    im=Image.open(p).convert('RGBA'); im.thumbnail((W-8,H-26)); x,y=i%cols*W,i//cols*H
    sh.paste(im,(x+4,y+22),im); d.text((x+4,y+2),os.path.basename(p),fill=(0,0,0),font=f)
sh.save(out)
