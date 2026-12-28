# shoretest.py PORT OLDPORT : an old #level= link still opens, and the game starts, lists its own levels and flies one with the levels server unreachable
import sys,time,json; sys.path.insert(0,'/tmp/L')
from pw import *
port,old=sys.argv[1:3]
with sync_playwright() as p:
    b=browser(p); E=[]
    def page(url,block):
        x=b.new_context(viewport={'width':640,'height':360}); pg=x.new_page(); pg.set_default_timeout(200000); pg.on('pageerror',lambda e:E.append(str(e)[:200])); H=[]
        def r(route):
            H.append(route.request.url); route.abort()
        pg.route('**/*supabase*/**',r)
        pg.add_init_script("window.__test=true;"); pg.goto(url); pg.wait_for_selector('#boot.off',state='attached'); return pg,H
    pg,_=page(f'http://127.0.0.1:{old}/stillfall/play/',1)
    L=pg.evaluate("async()=>{ const l=await import('/stillfall/play/js/levels.js'); return [await l.toLink(l.LEVELS[0]),l.LEVELS[0].name,await l.toLink({...l.STARTS[2],name:'My old one'})]; }"); pg.context.close(); print('links made by the old version',[len(q) for q in L])
    for q,n in ((L[0],L[1]),(L[2],'My old one')):
        pg,_=page(f'http://127.0.0.1:{port}/stillfall/play/#level={q}',1); pg.wait_for_timeout(800); print('old link:',n,'|',pg.evaluate("(n)=>[__sf.s.screen,document.body.innerText.includes(n),location.hash.length]",n),flush=True); pg.context.close()
    pg,H=page(f'http://127.0.0.1:{port}/stillfall/play/',1)
    print('menu buttons',pg.evaluate("()=>[...document.querySelectorAll('.scr.on button')].map(b=>b.textContent.trim()).filter(Boolean).slice(0,30)"))
    pg.evaluate("()=>{ [...document.querySelectorAll('button')].find(b=>/Player levels/i.test(b.textContent)).click(); }"); pg.wait_for_timeout(1500)
    print('server asked',len(H),'and blocked; page says:',pg.evaluate("()=>{ const f=document.querySelector('#far'); return f? f.innerText.replace(/\\n+/g,' / ').slice(0,420):'no page' }"))
    print('fly:',pg.evaluate("""async()=>{ const c=[...document.querySelectorAll('#far button')].find(b=>/^Fly /.test(b.getAttribute('aria-label')||'')); if(!c) return 'no card'; c.click(); const sf=__sf,R=sf.V.render; for(let i=0;i<40;i++){ await new Promise(y=>setTimeout(y,20)); } sf.V.render=function(){}; for(let i=0;i<200;i++) sf.frame(1/20); sf.V.render=R; sf.frame(1/30); return [sf.s.mode,sf.s.world,Math.round(sf.s.p.s-sf.s.s0)]; }"""),flush=True)
    print('errors',E[:5]); b.close()
