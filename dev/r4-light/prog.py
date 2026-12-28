import sys,time; sys.path.insert(0,'/tmp/L')
from pw import *
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':320,'height':180}); pg.add_init_script("window.__test=true;"); pg.on('console',lambda m:print(m.text[:300]) if m.type=='error' else 0)
    t=time.time(); pg.goto(f'http://127.0.0.1:{sys.argv[1]}/stillfall/play/'); pg.wait_for_selector('#boot.off',state='attached',timeout=90000); t1=time.time()-t
    n=pg.evaluate("__sf.V.r.info.programs.length"); w=0
    while w<2 and not pg.evaluate("!!__sf.V.warmed"): time.sleep(1); w+=1
    print('port',sys.argv[1],'boot s',round(t1,1),'programs at open',n,'later',pg.evaluate("__sf.V.r.info.programs.length"),'after',w,'s'); b.close()
