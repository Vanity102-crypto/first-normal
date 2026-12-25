import cv2,numpy as np,sys,glob
K=sys.argv[1:];w,h=272,170;L=[f for k in K for f in sorted(glob.glob(f'/fnw/tr/c/{k}*.mp4') if not k.endswith('.mp4') else [k])];S=np.zeros((len(L)*(h+4),7*(w+4),3),np.uint8)
for r,f in enumerate(L):
    c=cv2.VideoCapture(f);n=int(c.get(7))
    for i in range(7):
        c.set(1,int((i+.4)*n/7));ok,x=c.read()
        if ok:S[r*(h+4):r*(h+4)+h,i*(w+4):i*(w+4)+w]=cv2.resize(x,(w,h),interpolation=3)
    cv2.putText(S,f.split('/')[-1][:-4],(4,r*(h+4)+14),0,.45,(255,255,255),2);cv2.putText(S,f.split('/')[-1][:-4],(4,r*(h+4)+14),0,.45,(0,0,0),1)
cv2.imwrite('/tmp/f.jpg',S)
