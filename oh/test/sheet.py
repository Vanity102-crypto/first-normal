import glob,sys
from PIL import Image
size,out=sys.argv[1:3];w,h=map(int,sys.argv[3].split('x'));c=int(sys.argv[4]);fs=sorted(f for p in sys.argv[5:] for f in glob.glob(f'shots/{size}_{p}.jpg'))
o=Image.new('RGB',(w*c,h*((len(fs)+c-1)//c)))
for i,f in enumerate(fs):o.paste(Image.open(f).resize((w,h)),(i%c*w,i//c*h))
o.save('shots/'+out);print([f[6:].split(size+'_')[1][:-4] for f in fs])
