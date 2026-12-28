import sys; sys.path.insert(0,'/tmp/L')
from pw import *
port,out=sys.argv[1:3]
J="""async([up,pit])=>{ const sf=__sf,V=sf.V; const T=await import('/stillfall/play/js/tide.js'), C=await import('/stillfall/play/js/course.js'); if(!window.R0) window.R0=V.render; V.render=function(){}; V.setQuality(2); sf.begin(1,{at:1500}); for(let i=0;i<60&&sf.s.mode!=='play';i++) sf.frame(.05);
 const p=sf.s.p, o=T.KITW.v(p.x+20,p.s+230,1,0,1); const it=sf.s.items; let i=it.findIndex(q=>q.s>o.s); it.splice(i,0,o); o.on=true;
 for(let k=0;k<20;k++) sf.frame(1/30); V.render=R0; V.panFull=true; p.y+=up; const c=sf.s.cam; c.y=p.y+6; sf.frame(1/60); p.y+=2; sf.frame(1/60); return [sf.s.mode, Object.keys(sf.s).join()].join(' '); }"""
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':640,'height':360}); logs=[]; pg.on('console',lambda m:logs.append(m.text)); pg.on('pageerror',lambda e:logs.append('ERR '+str(e)))
    pg.add_init_script("window.__test=true;"); pg.goto(f'http://127.0.0.1:{port}/stillfall/play/',timeout=180000); pg.wait_for_selector('#boot.off',state='attached',timeout=150000)
    try: print(pg.evaluate(J,[60,0]))
    except Exception as e: print(str(e)[:500])
    pg.screenshot(path=out,timeout=900000)
    for l in dict.fromkeys(logs):
        if 'Audio' not in l and 'KHR' not in l and 'GPU stall' not in l: print(l[:600])
    b.close()
