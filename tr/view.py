import cv2,numpy as np,sys
K=sys.argv[1:];C=8;R=4;w,h=240,150;S=np.zeros((len(K)*R*(h+3),C*(w+3),3),np.uint8)
for q,k in enumerate(K):
    c=cv2.VideoCapture(f'/fnw/fn/{k}/img/play.mp4');n=int(c.get(7));i=0;want=[int((j+.5)*n/(C*R)) for j in range(C*R)];j=0
    while j<len(want):
        ok,f=c.read()
        if not ok:break
        if i==want[j]:
            y=(q*R+j//C)*(h+3);x=j%C*(w+3);S[y:y+h,x:x+w]=cv2.resize(f,(w,h),interpolation=3);j+=1
        i+=1
cv2.imwrite('/tmp/t.jpg',S)
