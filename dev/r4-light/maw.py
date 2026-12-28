import sys; sys.path.insert(0,'/tmp/L')
from pw import *
port,out=sys.argv[1:3]
J="""async()=>{ const f=__sf,V=f.V,bak=f.bak; const EBB=(await import('/stillfall/play/js/worlds.js')).EBB; if(!window.R0) window.R0=V.render; V.setQuality(2); V.render=()=>{}; f.begin(EBB,{at:0}); for(let i=0;i<60;i++) f.frame(1/30); for(let i=0;i<60&&!(V.bak.body&&V.bak.body.ready);i++) await new Promise(y=>setTimeout(y,100)); bak.reset(); bak.resume({st:'maw',rung:6}); bak.slap=()=>{}; V.render=()=>{V.bak.sync?.();}; for(let i=0;i<8.2*60;i++) f.frame(1/60);
 V.render=function(st,d){ const p=st.p; st.cam.y=p.y+500; st.cam.s=p.s+900; st.cam.ts=p.s+3600; st.cam.tx=p.x*.4; st.cam.ty=p.y-120; R0.call(V,st,d); }; V.fresh(); f.frame(1/60); f.frame(1/60); return bak.st+' '+bak.T.toFixed(1)+' y '+f.s.p.y.toFixed(0)+' cam '+JSON.stringify(f.s.cam).slice(0,300); }"""
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':640,'height':360}); logs=[]; pg.on('console',lambda m:logs.append(m.text)); pg.on('pageerror',lambda e:logs.append('ERR '+str(e)))
    pg.add_init_script("window.__test=true;"); pg.goto(f'http://127.0.0.1:{port}/stillfall/play/',timeout=180000); pg.wait_for_selector('#boot.off',state='attached',timeout=150000)
    try: print(pg.evaluate(J))
    except Exception as e: print(str(e)[:500])
    pg.evaluate("()=>{for(const e of document.body.children) if(e.id!=='c') e.style.setProperty('display','none','important')}")
    pg.screenshot(path=out,timeout=900000)
    for l in dict.fromkeys(logs):
        if 'Audio' not in l and 'KHR' not in l and 'GPU stall' not in l: print(l[:600])
    b.close()
