# fast logic runs: tiny page, no shots. python3 tfast.py script.js
import sys, os; sys.path.insert(0,'/tmp/t'); from pw import *
js=open(sys.argv[1]).read(); url=os.environ.get('URL')
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':160,'height':90}); logs=[]; pg.on('console', lambda m: logs.append(m.text)); pg.on('pageerror', lambda e: logs.append('ERR '+str(e)))
    pg.add_init_script("window.__test=true; window.F=(n,dt=1/20)=>{for(let i=0;i<n;i++)__sf.frame(dt)};"+os.environ.get('PRE',''))
    pg.goto(url, timeout=240000); pg.wait_for_selector("#boot.off", state='attached', timeout=150000)
    print(pg.evaluate("async()=>{"+js+"\n}"))
    for l in logs:
        if 'stall' not in l and 'AudioContext' not in l: print(l[:300])
    b.close()
