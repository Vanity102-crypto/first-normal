import sys
from PIL import Image
out,cols,*fs=sys.argv[1:]; cols=int(cols); im=[Image.open(f).convert('RGB') for f in fs]; w,h=im[0].size
W=Image.new('RGB',(w*cols,h*((len(im)+cols-1)//cols)))
for i,a in enumerate(im): W.paste(a,(i%cols*w,i//cols*h))
if W.width>1920: W=W.resize((1920,W.height*1920//W.width),Image.LANCZOS)
W.save(out,quality=90)
