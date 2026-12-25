import os,sys;sys.path.insert(0,'/fnw/con');from data import *;from PIL import Image
os.makedirs(R+'games/wide',exist_ok=True);os.makedirs(R+'posters/wide',exist_ok=True);t=0
for f in sorted(os.listdir('/fnw/po/wide')):
    k=f[:-4];a=Image.open('/fnw/po/wide/'+f).convert('RGB');a.save(R+f'posters/wide/{k}.jpg',quality=88,subsampling=0);b=a;b.save(R+f'games/wide/{k}.webp',quality=86,method=5);t+=os.path.getsize(R+f'games/wide/{k}.webp')
for f in sorted(os.listdir('/fnw/po/out2')):
    k=f[:-4];a=Image.open('/fnw/po/out2/'+f).convert('RGB');a.save(R+f'posters/img/{k}-2.jpg',quality=88);a.resize((800,1200),1).save(R+f'posters/img/{k}-2.webp',quality=84,method=5)
for f in sorted(os.listdir('/fnw/po/out')):
    k=f[:-4]
    if 1: a=Image.open('/fnw/po/out/'+f).convert('RGB');a.save(R+f'posters/img/{k}.jpg',quality=88);a.resize((800,1200),1).save(R+f'posters/img/{k}.webp',quality=84,method=5)

print('wide',t//1024,'KB')
