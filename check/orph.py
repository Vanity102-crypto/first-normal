import os,re,glob
R='/fnw/fn/';txt=''
F=[os.path.join(d,f) for d,_,fs in os.walk(R) if '.git' not in d for f in fs]
for f in F:
    if f.endswith(('.html','.js','.css','.json','.webmanifest','.svg','.xml','.md','.ics')):txt+=open(f,encoding='utf8',errors='ignore').read()
S=0
for f in sorted(F):
    b=os.path.basename(f)
    if b in('index.html','README.md','robots.txt','sitemap.xml','CNAME','.nojekyll','404.html') or '/download/' in f: continue
    if b not in txt and not re.match(r'^[st]\d+\.webp$',b): S+=os.path.getsize(f);print(os.path.getsize(f)//1024,f[len(R):])
print(S//1024,'KB orphan')
