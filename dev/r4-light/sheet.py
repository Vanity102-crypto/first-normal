import sys
from PIL import Image
out,cols,*fs=sys.argv[1:]; cols=int(cols); ims=[Image.open(f).convert('RGB') for f in fs]; w,h=ims[0].size; r=-(-len(ims)//cols); S=Image.new('RGB',(w*cols,h*r))
for i,m in enumerate(ims): S.paste(m.resize((w,h)),((i%cols)*w,(i//cols)*h))
S.save(out,quality=88)
