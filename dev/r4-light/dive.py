import sys; sys.path.insert(0,'/tmp/L')
from pw import *
# how many corals are drawn, frame by frame, as you dive and come back up
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':160,'height':90}); pg.add_init_script("window.__test=true;"); pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    pg.goto(f'http://127.0.0.1:{sys.argv[1]}/stillfall/play/'); pg.wait_for_selector('#boot.off',state='attached',timeout=80000)
    print(pg.evaluate("""()=>{ const sf=__sf,V=sf.V,D=V.deep; V.r.render=()=>{}; sf.begin(14,{at:900}); for(let i=0;i<80&&sf.s.mode!=='play';i++) sf.frame(.05); const o=[]; let last=''; const step=(n)=>{ for(let k=0;k<n;k++){ sf.frame(1/30); const c=sf.s.cam,l=(c.y-D.lv).toFixed(1)+'m sub'+D.sub.toFixed(2)+' corals '+D.cor.reduce((a,x)=>a+(x.m.visible?x.g.instanceCount:0),0); const g=l.split('corals')[1]; if(g!==last){ o.push(l); last=g; } } }; step(30); sf.keys[' ']=true; o.push('dive'); step(75); sf.keys[' ']=false; o.push('up'); step(120); return o.join(' | '); }""")); b.close()
