import sys; sys.path.insert(0,'/tmp/L')
from pw import *
port,pre=sys.argv[1:3]; js=open('/home/claude/floor/stillfall/tools/groundcheck.js').read()
js=js.replace("if (r.wet) { P.wet++;","if (r.wet) { if (r.gap>0.4) P.list.push(`WETLIST ${r.key} s=${r.s.toFixed(0)} x=${r.x.toFixed(0)} gap ${r.gap.toFixed(1)} size ${r.size.toFixed(1)}`); P.wet++;")
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':320,'height':180}); pg.set_default_timeout(280000)
    pg.add_init_script("window.__test=true;"); pg.goto(f'http://127.0.0.1:{port}/stillfall/play/',timeout=180000); pg.wait_for_selector('#boot.off',state='attached',timeout=150000)
    pg.evaluate(pre); r=pg.evaluate("async()=>{ const L=[]; const lg=console.log; console.log=(...a)=>{L.push(a.join(' '));}; const AF=Object.getPrototypeOf(async function(){}).constructor; let R; try{ R=await (new AF("+repr(js).replace("\\'","'") .join(['','']) +"))(); }catch(e){ R='ERR '+e.stack; } return L.join('\\n')+'\\n=> '+(typeof R==='string'?R:JSON.stringify(R)); }") if False else None
    import json
    r=pg.evaluate("async(js)=>{ const L=[]; console.log=(...a)=>{L.push(a.join(' '));}; const AF=Object.getPrototypeOf(async function(){}).constructor; let R; try{ R=await (new AF(js.replace(/import\\('\\.\\/js\\//g,\"import('/stillfall/play/js/\")))(); }catch(e){ R='ERR '+e.stack; } return L.join('\\n')+'\\n=> '+(typeof R==='string'?R:JSON.stringify(R)); }",js)
    print(r); b.close()
