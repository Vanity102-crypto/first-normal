"""TERMINUS is called Mind the Owls now. Same folder, so old links and saves still work."""
import re,sys,zipfile,io
R='/fnw/fn/terminus/'
p=R+'play/index.html';s=open(p,encoding='utf8').read()
if 'Mind the Owls</title>' not in s:
    def r(a,b):
        global s
        assert a in s,a[:70];s=s.replace(a,b,1)
    r('<title>TERMINUS: The Menagerie</title>','<title>Mind the Owls</title>');r('<div class="big">TERMINUS</div><div class="sub">THE MENAGERIE, A PROMETHEUS SYSTEM STORY</div>','<div class="big">Mind the Owls</div>');r('Station nameboard: Terminus','Station nameboard: Mind the Owls')
    i=s.index('<p>It was 24 November 2026.');j=s.index('</div>',i)
    s=s[:i]+'''<p>When the doors opened, the map was the same and everybody on it was an animal. Owls run the post. Nobody has invented the electric train.</p>
    <p>You were holding a ticket, so a voice in your head gives you the file on trains. Build lines on real city maps. Buy the land your stations make expensive. Try to get rich enough to go home.</p>
    '''+s[j:]
    r('</style>','.board .big{font-size:clamp(46px,8.4vw,112px)!important;line-height:.9}@media(max-width:1180px){.board .mid{grid-template-columns:1fr 1fr!important;display:grid!important}.board .mid>div:nth-child(2){grid-column:1/3;grid-row:1}}</style>') if 0 else None
    k=s.rfind('</style>');s=s[:k]+'.board .big{font-size:clamp(46px,8.4vw,112px)!important;line-height:.9;padding-block:14px}.board .mid{display:grid!important;grid-template-columns:1fr 1fr!important}.board .mid>div:nth-child(2){grid-column:1/3;grid-row:1}'+s[k:]
    open(p,'w',encoding='utf8').write(s)
    off=re.sub(r'<link[^>]*rel="?(?:icon|apple-touch-icon|manifest)"?[^>]*>','',s);off=re.sub(r'<script>[^<]{0,80}serviceWorker.*?</script>','',off,flags=re.S)
    z=R+'download/terminus-offline.zip';a=zipfile.ZipFile(z);fs=[(n,a.read(n)) for n in a.namelist()];a.close()
    with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as o:
        for n,d in fs:
            n=n.replace('TERMINUS','Mind the Owls').replace('Terminus','Mind the Owls');o.writestr(n,off if n.endswith('.html') else d.decode().replace('TERMINUS','Mind the Owls') if n.endswith('.txt') else d)
    w=open(R+'sw.js').read();open(R+'sw.js','w').write(re.sub(r'const C="([\w-]+?)-(\d+)"',lambda m:f'const C="{m[1]}-{int(m[2])+1}"',w,count=1))
m=open(R+'manifest.webmanifest').read();open(R+'manifest.webmanifest','w').write(re.sub(r'TERMINUS[^"]*','Mind the Owls',m))
print('owls ok')
