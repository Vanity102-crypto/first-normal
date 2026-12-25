import subprocess,shutil,os
from PIL import Image
R='/fnw/fn/'
def fr(v,t,o='/tmp/pf.png'): # exact frame from the full quality film frames
    L=open(f'/tmp/fr_{v}/l.txt').read().split('\n');c=0;f=None
    for i in range(0,len(L)-1,2):
        if not L[i].startswith('file') or not L[i+1].startswith('dur'): break
        f=L[i][6:-1];c+=float(L[i+1][9:])
        if c>=t: break
    return f
def sv(src,k,names):
    im=Image.open(src).convert('RGB')
    for n in names: im.resize((560,350) if n=='thumb' else (1280,800),1).save(R+f'{k}/img/{n}.jpg',quality=86)
sv(fr('old-blood',6.5),'old-blood',['cover','thumb']);sv('/tmp/o12801.png','old-blood',['1'])
sv(fr('proper-conduct',7.6),'proper-conduct',['cover','thumb'])
sv(fr('terminus',6.3),'terminus',['cover','thumb']);sv('/tmp/t12800.png','terminus',['1'])
sv('/tmp/q_novares_1280_1.png','novares',['cover','thumb']);sv('/tmp/q_novares_1280_3.png','novares',['1'])
sv(fr('cartographers-table',9),'cartographers-table',['cover','thumb','1'])
sv(fr('the-draw',.4),'the-draw',['cover','thumb']);sv('/tmp/q_the-draw_1280_1.png','the-draw',['1'])
for v in os.listdir('/fnw/vid'):
    k=v[:-4];os.makedirs(R+k+'/img',exist_ok=True);shutil.copy('/fnw/vid/'+v,R+k+'/img/play.mp4')

for k,t in(('fractal',4.2),('waterlogged',6)):
    Image.open(fr(k,t)).convert('RGB').resize((1280,800),1).save(R+f'games/img/{k}.jpg',quality=86)
