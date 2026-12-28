# film.py PORT NAME 'st' rung t0 dt n [cols] : a sheet of n pictures dt seconds apart
import sys,urllib.request
from PIL import Image
port,name,st,rung,t0,dt,n=sys.argv[1:8]; n=int(n); cols=int(sys.argv[8]) if len(sys.argv)>8 else 3
bot=open('/home/claude/tool/bot.js').read(); extra=sys.argv[9] if len(sys.argv)>9 else ''
def js(c):
    r=urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{port}/',data=c.encode()),timeout=115).read().decode(); return r
print(js(bot+f"fromSt({'null' if st=='-' else repr(st)},{rung}); fly({t0}); {extra}; return [k.st,+k.T.toFixed(1)];"))
for i in range(n):
    print(js(bot+f"{'' if i==0 else f'fly({dt});'} await snap('{name}_{i}',0.9); const p=f.s.p; return [k.st,+k.T.toFixed(1),'rung '+k.rung,'hits '+k.hits, k.blade?'lance '+(k.blade.t/k.blade.tell).toFixed(2):k.glare?'glare '+(k.glare.t/k.glare.tell).toFixed(2):k.vol.length?'harp':'', 'vs '+p.vs.toFixed(0),'h '+(p.y-floor(p.x,p.s)).toFixed(0)].join(' ');").strip()[:600])
ims=[Image.open(f'/home/claude/bk/shots/{name}_{i}.jpg') for i in range(n)]; w,h=ims[0].size; k=min(1,1900/cols/w); w2,h2=int(w*k),int(h*k); rows=(n+cols-1)//cols; o=Image.new('RGB',(w2*cols,h2*rows))
for i,m in enumerate(ims): o.paste(m.resize((w2,h2)),(i%cols*w2,i//cols*h2))
o.save(f'/home/claude/bk/shots/{name}.jpg',quality=88)
