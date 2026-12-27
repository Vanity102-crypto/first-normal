import sys
from PIL import Image, ImageDraw
# python3 sheet.py out.png prefix n
out, pre, n = sys.argv[1], sys.argv[2], int(sys.argv[3])
ims=[Image.open(f'/tmp/r5-wings/{pre}_{i}.png').convert('RGB') for i in range(n)]
w,h=ims[0].size; cols=3; rows=(n+cols-1)//cols
S=Image.new('RGB',(w*cols,h*rows),(0,0,0)); d=ImageDraw.Draw(S)
for i,im in enumerate(ims): S.paste(im,((i%cols)*w,(i//cols)*h)); d.text(((i%cols)*w+6,(i//cols)*h+4),f'{pre} {i}  +{i*0.13:.2f}s',fill=(255,255,255))
S.save(out); print(out, S.size)
