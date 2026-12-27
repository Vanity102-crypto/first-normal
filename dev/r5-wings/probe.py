import sys, time; sys.path.insert(0,'/tmp/t')
from pw import *
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':320,'height':180})
    pg.on('console', lambda m: print('LOG', m.text[:300], flush=True)); pg.on('pageerror', lambda e: print('ERR', str(e)[:500], flush=True))
    pg.add_init_script("window.__test=true;")
    t=time.time(); pg.goto('http://127.0.0.1:8516/stillfall/play/', timeout=600000); print('loaded', round(time.time()-t), flush=True)
    for i in range(40):
        c=pg.evaluate("()=>{const e=document.getElementById('boot'); return (e&&e.className)+' | '+(document.getElementById('bootT')||{}).textContent + ' | sf '+(!!window.__sf)}")
        print(round(time.time()-t), c, flush=True)
        if 'off' in c: break
        time.sleep(10)
    b.close()
