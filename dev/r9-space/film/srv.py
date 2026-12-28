# srv.py PORT : keeps the game open. POST / code -> runs it in the page
import sys,json,base64,threading,http.server,os,functools,asyncio
from playwright.sync_api import sync_playwright
PORT=int(sys.argv[1]); W=int(sys.argv[2]); H=int(sys.argv[3]); Q=int(sys.argv[4]); ROOT='/home/claude/first-normal/stillfall/play'
class S(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def log_message(s,*a): pass
    def end_headers(s): s.send_header('cache-control','no-store'); super().end_headers()
fs=http.server.ThreadingHTTPServer(('127.0.0.1',0),S); threading.Thread(target=fs.serve_forever,daemon=True).start(); fp=fs.server_address[1]
pw=sync_playwright().start(); br=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--headless=shell','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
pg=br.new_page(viewport={'width':W,'height':H}); errs=[]
def con(m):
    if m.type in('error','warning'):
        t=m.text
        if any(x in t for x in('GPU stall','wiftShader','swiftshader','GL Driver')): return
        if 'Shader Error' in t: t='SHADER '+' | '.join([l[:400] for l in t.split('\n') if l.startswith('ERROR') or l.startswith('> ')][:6])
        errs.append(t[:900])
pg.on('console',con); pg.on('pageerror',lambda e: errs.append('PAGE '+str(e.stack or e)[:900]))
def save(n,d): open(f'/home/claude/bk/shots/{n}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
pg.expose_function('__save',save)
pg.add_init_script("window.__test=true; localStorage.setItem('stillfall1', JSON.stringify({ far: 10, open: 10, runs: 1, ow: 12, taught: 2, soul: 1, set: { q: %d, music: 0.7, fx: 0.8, sway: 1, cine: 0, chill: 0 } })); localStorage.setItem('sf-gl', JSON.stringify({cap:%d}));"%(Q,Q))
def boot():
    pg.goto(f'http://127.0.0.1:{fp}/'); 
    try: pg.wait_for_function("window.__sf && document.querySelector('#boot')?.classList.contains('off')",timeout=110000)
    except Exception as e: errs.append('BOOT '+str(e)[:300])
    pg.evaluate("()=>{ window.snap=async(n,q=0.9)=>{const c=document.getElementById('c'); __sf.V.r.getContext().finish(); await __save(n,c.toDataURL('image/jpeg',q));}; window.run=(n,dt=1/60,f)=>{for(let i=0;i<n;i++){f?.(i); __sf.frame(dt);}}; window.quiet=(n,dt=1/60,f)=>{const V=__sf.V,r=V.render; V.render=()=>{}; for(let i=0;i<n;i++){f?.(i); __sf.frame(dt);} V.render=r;}; }")
boot(); print('ready',errs,flush=True)
class A(http.server.BaseHTTPRequestHandler):
    def log_message(s,*a): pass
    def do_POST(s):
        b=s.rfile.read(int(s.headers['content-length'])).decode(); errs.clear()
        try:
            if s.path=='/reload': boot(); r='ok'
            else: r=json.dumps(pg.evaluate('(async()=>{'+b+'\n})()'))
        except Exception as e: r='FAIL '+str(e)[:1500]
        o=(r+('\nERR '+'\n'.join(dict.fromkeys(errs)) if errs else '')).encode(); s.send_response(200); s.send_header('content-length',str(len(o))); s.end_headers(); s.wfile.write(o)
http.server.HTTPServer(('127.0.0.1',PORT),A).serve_forever()
