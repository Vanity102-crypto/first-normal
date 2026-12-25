"""one offline zip for every game, made fresh from the page itself. python3 con/zips.py [games]
everything is folded into one html file, and the posters and the gold badge sit next to it"""
import html,sys,re,os,glob,base64,zipfile,subprocess,json,mimetypes;sys.path.insert(0,'/fnw/con');from data import *
MT={'.woff2':'font/woff2','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp3':'audio/mpeg'}
b64=lambda p:'data:%s;base64,%s'%(MT[os.path.splitext(p)[1]],base64.b64encode(open(p,'rb').read()).decode())
def css(t,d):
    def f(m):
        u=m[1].strip('\'"')
        if u.startswith(('data:','#','http','../../games/ads')): return m[0]
        p=os.path.normpath(os.path.join(d,u.split('?')[0].split('#')[0]));return f'url({b64(p)})' if os.path.exists(p) else m[0]
    return re.sub(r'url\(([^)]{1,200})\)',f,t)
def bundle(entry,d,im):
    al=[f'--alias:{a}={os.path.normpath(os.path.join(d,b))}' for a,b in im.items() if not a.endswith('/')]
    r=subprocess.run(['/fnw/eb/node_modules/.bin/esbuild',entry,'--bundle','--format=esm','--minify','--legal-comments=none','--log-level=error']+al,capture_output=True,text=True);assert r.returncode==0,r.stderr[:900];return r.stdout
def one(k):
    d=R+f'{k}/play/';h=open(d+'index.html',encoding='utf8').read();n=NAME[k]
    h=re.sub(r'<link rel="?(?:manifest|icon|apple-touch-icon|modulepreload|preload|canonical)"?[^>]*>','',h);h=re.sub(r'<meta property="og:image"[^>]*>','',h);h=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>','',h,flags=re.I)
    im={}
    m=re.search(r'<script type="?importmap"?>(.*?)</script>',h,re.S)
    if m: im=json.loads(m[1])['imports'];h=h.replace(m[0],'')
    h=re.sub(r'<link[^>]*rel="?stylesheet"?[^>]*href="([^"]+)"[^>]*>|<link[^>]*href="([^"]+)"[^>]*rel="?stylesheet"?[^>]*>',lambda m:'<style>'+css(open(os.path.join(d,(m[1] or m[2]).split('?')[0]),encoding='utf8').read(),os.path.dirname(os.path.join(d,m[1] or m[2])))+'</style>',h)
    h=re.sub(r'<style([^>]*)>(.*?)</style>',lambda m:f'<style{m[1]}>'+css(m[2],d)+'</style>',h,flags=re.S)
    def sc(m):
        a=m[1];s=re.search(r'\bsrc="?([^"\s>]+)"?',a);mod='module' in a
        if not s and not mod: return m[0]
        if mod:
            p=os.path.join(d,s[1].split('?')[0]) if s else d+'_t.js'
            if not s: open(p,'w',encoding='utf8').write(m[2])
            j=bundle(p,d,im)
            if not s: os.remove(p)
            ld.append('<script type="module">'+j.replace('</script','<\\/script')+'</script>');return ''
        if s[1].startswith('http'): return m[0]
        p=os.path.normpath(os.path.join(d,s[1].split('?')[0]));j=open(p,encoding='utf8').read().replace('</script','<\\/script');t='<script>'+j+'</script>'
        if 'defer' in a: ld.append(t);return ''
        return t
    ld=[];h=re.sub(r'<script([^>]*)>(.*?)</script>',sc,h,flags=re.S)
    if ld: i=h.rindex('</body>');h=h[:i]+''.join(ld)+h[i:]
    h=re.sub(r"(['\"])serviceWorker\1\s*in navigator",'0',h)
    ads=glob.glob(R+'games/ads/*.webp');use=[a for a in ads if '../../games/ads' in h or 'BS+' in h]
    h=h.replace('../../games/','stuff/games/');i=h.index('<head')+h[h.index('<head'):].index('>')+1;h=h[:i]+'<script>window.FNOFF=1</script>'+h[i:]
    os.makedirs(R+f'{k}/download',exist_ok=True)
    for f in glob.glob(R+f'{k}/download/*.zip'): os.remove(f)
    fn_=re.sub(r"[’']",'',n);f=R+f'{k}/download/{k}-offline.zip';z=zipfile.ZipFile(f,'w',zipfile.ZIP_DEFLATED,compresslevel=9);z.writestr(f'{fn_}/{fn_}.html',h)
    for a in use: z.write(a,f'{fn_}/stuff/games/ads/{os.path.basename(a)}',zipfile.ZIP_STORED)
    b=R+f'games/badge/{k}.webp'
    if os.path.exists(b): z.write(b,f'{fn_}/stuff/games/badge/{k}.webp',zipfile.ZIP_STORED)
    z.writestr(f'{fn_}/READ ME.txt',f'{n}\n\n{html.unescape(D[k][1])}\n\nUnzip this folder first, then open "{fn_}.html" in Chrome, Edge, Firefox or Safari.\nIt works with no internet. Your progress is saved in that browser.\n\nThe newest version is always at {U}{k}/\nA first normal game, by Callum.\n');z.close();return os.path.getsize(f)
if __name__=='__main__':
    T=0
    for k in sys.argv[1:] or [k for k in ORDER if os.path.exists(R+f'{k}/play/index.html')]:
        s=one(k);T+=s;print(k,round(s/1e6,2),end='  ',flush=True)
    print('\nzips',round(T/1e6,1),'MB')
