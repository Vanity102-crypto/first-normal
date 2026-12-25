"""Puts a stamp on every icon address, so a phone that saved an old one has to go and get the new one."""
import re,os,glob,hashlib,sys;sys.path.insert(0,'/fnw/con');from data import R
F=sorted(glob.glob(R+'*/img/icon.png')+glob.glob(R+'fractal/icons/*.png'));H=hashlib.md5(b''.join(open(f,'rb').read() for f in F)).hexdigest()[:6]
VF=sorted(glob.glob(R+'*/img/*.mp4'));V=hashlib.md5(''.join(f'{f}{os.path.getsize(f)}'+hashlib.md5(open(f,'rb').read(400000)).hexdigest() for f in VF).encode()).hexdigest()[:6]
n=0
for d,_,fs in os.walk(R):
    if '.git' in d: continue
    for f in fs:
        if f.endswith(('.html','.js','.json')) and f!='sw.js':
            p=os.path.join(d,f);s=open(p,encoding='utf8',errors='surrogateescape').read()
            t=re.sub(r'((?:img/icon|icons/icon-\d+)\.png)(\?v=\w+)?(?=["\'`)])',lambda m:m[1]+'?v='+H,s)
            if f.endswith('.html'): t=re.sub(r'((?:img/)(?:play|loop)(?:-\w)?\.mp4)(\?v=\w+)?(?=["\'])',lambda m:m[1]+'?v='+V,t)
            if f=='vid.js': t=re.sub(r"VS='\w*'",f"VS='{V}'",t)
            if t!=s: open(p,'w',encoding='utf8',errors='surrogateescape').write(t);n+=1
print('icons',H,'films',V,n)
# the day there is a real address, put it in con/DOMAIN (just firstnormal.com) and rebuild
import pathlib;q=pathlib.Path('/fnw/con/DOMAIN')
if q.exists():
    D_=q.read_text().strip();open(R+'CNAME','w').write(D_+'\n');k=0
    for d,_,fs in os.walk(R):
        if '.git' in d: continue
        for f in fs:
            if f.endswith(('.html','.js','.json','.xml','.txt','.md','.webmanifest','.svg','.ics')):
                p=os.path.join(d,f);s=open(p,encoding='utf8',errors='surrogateescape').read();t=s.replace('https://vanity102-crypto.github.io/first-normal',f'https://{D_}').replace('vanity102-crypto.github.io/first-normal',D_)
                if t!=s: open(p,'w',encoding='utf8',errors='surrogateescape').write(t);k+=1
    print('address',D_,k)
