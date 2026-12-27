import sys; from PIL import Image
o,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); L=[Image.open(f'/home/claude/bk/shots/{n}.jpg') for n in sys.argv[4:]]
h=int(L[0].height*w/L[0].width); r=(len(L)+cols-1)//cols; S=Image.new('RGB',(cols*w,r*h))
for i,m in enumerate(L): S.paste(m.resize((w,h)),((i%cols)*w,(i//cols)*h))
S.save(f'/home/claude/bk/shots/{o}.jpg',quality=88)
