import sys,os; D=os.environ["D"]; sys.path.insert(0,'/tmp/L')
from pw import *
import re
W,AT=int(sys.argv[1]),int(sys.argv[2]); tests=sys.argv[3:]
JS=open('/tmp/L/tour.py').read(); SET=JS.split('SET="""')[1].split('"""')[0]
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':640,'height':360}); logs=[]; pg.on('console',lambda m:logs.append(m.text)); pg.add_init_script("window.__test=true;")
    pg.goto('http://127.0.0.1:8301/stillfall/play/',timeout=180000); pg.wait_for_selector('#boot.off',state='attached',timeout=150000)
    pg.evaluate("()=>{for(const e of document.body.children) if(e.id!=='c') e.style.setProperty('display','none','important')}")
    pg.evaluate(SET,[W,AT,False,False,2,2.0,0])
    for i,t in enumerate(tests):
        r=pg.evaluate("""async(t)=>{ const V=__sf.V; window.T=(a,b)=>{ let n=0; for(const m of new Set(V.scene.children.filter(o=>o.material).map(o=>o.material))) if(m.fragmentShader.includes(a)){ m.fragmentShader=m.fragmentShader.replace(a,b); m.needsUpdate=true; n++; } return n; }; window.B=(a,b)=>{ const m=V.bm; const n=m.fragmentShader.includes(a); m.fragmentShader=m.fragmentShader.replace(a,b); m.needsUpdate=true; V.maps.forEach(q=>q.x=null); return n; }; const r=eval(t); __sf.frame(0.0001); __sf.frame(0.0001); return r; }""",t); print(i,t[:60],r)
        pg.screenshot(path=f'{D}/exp{i}.png',timeout=900000)
    b.close()
