import sys; sys.path.insert(0,'/tmp/L')
from pw import *
port,out=sys.argv[1:3]
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':640,'height':360}); logs=[]; pg.on('console',lambda m:logs.append(m.text)); pg.on('pageerror',lambda e:logs.append('ERR '+str(e))); pg.add_init_script("window.__test=true;")
    pg.goto(f'http://127.0.0.1:{port}/stillfall/play/',timeout=180000); pg.wait_for_selector('#boot.off',state='attached',timeout=150000)
    pg.evaluate("()=>{for(const e of document.body.children) if(e.id!=='c') e.style.setProperty('display','none','important')}")
    for i,at in [(2,300),(2,1500)]:
        r=pg.evaluate("""async([i,at])=>{ const L=await import('/stillfall/play/js/levels.js'),W=await import('/stillfall/play/js/worlds.js'),sf=__sf,V=sf.V; V.setQuality(2); const R=V.render; V.render=()=>{}; L.apply(L.clean(L.STARTS[i])); V.remake(); sf.begin(W.MADE,{at}); for(let k=0;k<40&&sf.s.mode!=='play';k++) sf.frame(.05); V.render=function(st,dt){ this.time+=dt; this.camY=st.cam.y; this.rebase(st.cam.s); this.deep.frame(st,dt); }; for(let k=0;k<60;k++) sf.frame(1/30); V.render=R; V.panFull=true; sf.frame(1/60); sf.frame(1/60); return [L.STARTS.map(x=>x.name).join(),V.deep.sub,sf.s.p.y].join(' ') }""",[i,at]); print(r)
        pg.screenshot(path=f'{out}/made{i}_{at}.png',timeout=900000)
    for l in dict.fromkeys(logs):
        if 'AudioContext' not in l and 'KHR_parallel' not in l and 'GPU stall' not in l: print(l[:700])
    b.close()
