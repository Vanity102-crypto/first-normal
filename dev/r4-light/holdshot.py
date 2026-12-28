import sys; sys.path.insert(0,'/tmp/L')
from pw import *
port,w,at,out=sys.argv[1:5]
SET=open('/tmp/L/tour.py').read().split('SET="""')[1].split('"""')[0]
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':480,'height':270}); pg.set_default_timeout(900000); er=[]
    pg.on('console',lambda m: er.append(m.text[:200]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
    pg.add_init_script("window.__test=true;window.__hold=true;"); pg.goto(f'http://127.0.0.1:{port}/stillfall/play/',timeout=180000); pg.wait_for_selector('#boot.off',state='attached',timeout=150000)
    print(pg.evaluate(SET,[int(w),int(at),False,False,2,2,0]),flush=True)
    print(pg.evaluate("async()=>{ const o=[]; for(let i=0;i<5;i++){ __sf.frame(1/60); o.push(__sf.V.held.length+'/'+__sf.V.shade.list.filter(x=>!(x.layers.mask&2)).length); await new Promise(y=>setTimeout(y,300)); } return o.join(' '); }")); pg.screenshot(path=out); print(er[:5]); b.close()
