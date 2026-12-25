from PIL import Image;import numpy as np,cv2
L=lambda n:np.asarray(Image.open(f'/fnw/ic3/{n}.png').convert('RGB').rotate(180)).astype(np.float32)
a,b=L('i1'),L('i1h');d=np.abs(a-b).sum(2);m=(d>26).astype(np.uint8)*255
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));n,l,s,_=cv2.connectedComponentsWithStats(m);k=1+np.argmax(s[1:,4]);m=((l==k)*255).astype(np.uint8)
cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);m[:]=0;cv2.drawContours(m,cs,-1,255,-1);x,y,w,h=cv2.boundingRect(m);cx,cy=x+w/2,y+h/2-4;R=h*.52
M=cv2.getRotationMatrix2D((cx,cy),5,1);M[0,2]+=R-cx;M[1,2]+=R-cy;T=lambda i:cv2.resize(cv2.warpAffine(i,M,(int(2*R),int(2*R)),borderMode=cv2.BORDER_REFLECT),(1024,1024),interpolation=cv2.INTER_CUBIC)
a,b,m=T(a),T(b),T(m).astype(np.float32)/255;m=np.clip(cv2.GaussianBlur(m,(0,0),4)*2-1,0,1)[...,None]
Y,X=np.mgrid[0:1024,0:1024]/1024;r=np.hypot(X-.5,(Y-.55)*.92)
bg=cv2.GaussianBlur(b,(0,0),6);bg=np.array([10,62,84])*(1-Y[...,None])+np.array([6,34,58])*Y[...,None]
for q,c,p in((.62,(40,150,160),1.6),(.40,(150,226,214),1.8),(.2,(255,240,214),2)): g=np.clip(1-r/q,0,1)[...,None]**p;bg=255-(255-bg)*(1-g*np.array(c)/255*.9)
A=np.clip((a-14)*1.35,0,255);A=255*(A/255)**.86
sat=A.mean(2,keepdims=True);A=np.clip(sat+(A-sat)*1.18,0,255);o=bg*(1-m)+A*m
Image.fromarray(np.clip(o,0,255).astype(np.uint8)).resize((512,512),1).save('/fnw/ic3/drop.png')
