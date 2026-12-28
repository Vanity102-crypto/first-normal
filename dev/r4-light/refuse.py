import sys; sys.path.insert(0,'/tmp/L')
from pw import *
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':480,'height':270}); pg.on('console',lambda m:print(m.type,m.text[:200]) if m.type=='error' else 0); pg.on('pageerror',lambda e:print('PAGEERR',str(e)[:300]))
    pg.add_init_script("""window.__test=true; { let n=0; const g=HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext=function(t,o){ if(this.id==='c'&&/webgl/.test(t)&&!window.__ref){ window.__ref=this; } if(this===window.__ref&&/webgl/.test(t)){ return null; } return g.call(this,t,o); }; }""")
    pg.goto('http://127.0.0.1:8301/stillfall/play/'); pg.wait_for_selector('#boot.off',state='attached',timeout=80000)
    print(pg.evaluate("()=>{const V=__sf.V; for(let i=0;i<3;i++) __sf.frame(1/60); return JSON.stringify({q:V.q,saveq:__sf.save.set.q,never:V.shade.never,off:V.shade.off,n:V.shade.n,mode:__sf.s.mode}); }")); pg.screenshot(path='/tmp/L/s3.png'); b.close()
