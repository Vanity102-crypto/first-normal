from playwright.sync_api import sync_playwright as P
import glob,re,os
css=''.join(f"@font-face{{font-family:Jost;font-weight:{w};src:url(file:///fnw/node_modules/@fontsource/jost/files/jost-latin-{w}-normal.woff2)}}" for w in(400,600))+"@font-face{font-family:'Pixelify Sans';font-weight:700;src:url(file:///fnw/f1.woff2)}"
os.makedirs('sh',exist_ok=True)
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);g=b.new_page(viewport={'width':1760,'height':1010})
    for f in sorted(glob.glob('dz/project/*.dc.html')):
        t=re.sub(r'<link[^>]*>|<script src[^>]*></script>','',open(f).read()).replace('body{margin:0}',css+'body{margin:0}').replace('<helmet>','').replace('</helmet>','')
        open('sh/t.html','w').write(t);n=os.path.basename(f)[:-8]
        g.set_viewport_size({'width':1760,'height':1010} if n=='Main' else {'width':1200,'height':880});g.goto('file:///fnw/sh/t.html');g.wait_for_timeout(250)
        o=g.evaluate("()=>{const r=document.querySelector('x-dc>div');return [r.scrollHeight,r.clientHeight,r.scrollWidth,r.clientWidth]}");print(n,o)
        g.screenshot(path=f'sh/{n}.png')
