import sys,os
from PIL import Image
out,cols=sys.argv[1],int(sys.argv[2]); f=[x for x in sys.argv[3:] if os.path.exists(f'/tmp/w/{x}.png')]
ims=[Image.open(f'/tmp/w/{x}.png') for x in f]; w,h=ims[0].size
W=Image.new('RGB',(w*cols,h*((len(ims)+cols-1)//cols)))
for i,m in enumerate(ims): W.paste(m,(w*(i%cols),h*(i//cols)))
W.save(out)
