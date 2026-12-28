import sys; sys.path.insert(0,'/tmp/L')
from pw import *
# drives the real adapt() with made up frame times: fast, then slow
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':200,'height':120}); pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    pg.add_init_script("window.__test=true;"); pg.route('**/js/main.js*',lambda r:(lambda x:r.fulfill(response=x,body=x.text()+"\nwindow.__ad=(ms,now)=>adapt(ms,now);"))(r.fetch()))
    pg.goto('http://127.0.0.1:8301/stillfall/play/'); pg.wait_for_selector('#boot.off',state='attached',timeout=80000)
    print(pg.evaluate("""()=>{ const V=__sf.V,o=[]; V.r.render=()=>{}; V.resize=()=>{}; const st=(k)=>o.push(k+': shadows '+(V.shade.n>0)+' q'+V.q+' scale '+V.scale.toFixed(2)); st('start'); __sf.begin(6,{at:300}); for(let i=0;i<80&&__sf.s.mode!=='play';i++) __sf.frame(.05); let now=1e5; const run=(ms,s)=>{ for(let t=0;t<s*1000;t+=ms){ now+=ms; __ad(ms,now);} }; run(8,4); st('4s fast'); run(8,14); st('18s fast'); run(40,8); st('8s slow'); run(8,60); st('60s fast'); run(40,8); st('slow again'); run(8,120); st('120s fast'); return o.join('\\n'); }""")); b.close()
