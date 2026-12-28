# worlds.py PORT ids : opens each world as a player would (menu, start, a few drawn frames in two places) and prints every error. "old" as an id opens an old saved level
import sys,time; sys.path.insert(0,'/tmp/L')
from pw import *
port=sys.argv[1]; ids=sys.argv[2].split(',')
J="""async(w)=>{ const sf=__sf,V=sf.V,O=[]; const gl=V.r.getContext(); if(w==='old'){ const Lv=await import('/stillfall/play/js/levels.js'), W=await import('/stillfall/play/js/worlds.js'); const l={v:1,name:'Old one',line:'x',look:1,day:2,cloud:1,lay:1,rays:3,storm:0,sand:'',sky:'',sun:'',land:[8,18,0,0,0,45,0,0,0],len:3600,high:0,eye:0,seed:1,fill:{r:0,w:0,a:1,s:1,t:0},things:[['g',49,260,87,1,100],['K',76,1520,0,1.4,100],['G',96,1480,0,1.4,100]],kind:3,wat:14,dep:110,wcol:'',cl:.7,fish:7,cor:.9,wv:1,ch:0,grav:1,pl:0,rk:0,st:0}; const c=Lv.clean(l); Lv.apply(c); V.remake(); V.hatch(V.cast(W.MADE)); w=W.MADE; O.push('things '+c.things.length+' under '+c.under+' see '+c.see); }
 const R=V.render; for(const at of [200,2600]){ sf.begin(+w,{at}); V.render=function(){}; for(let i=0;i<90;i++) sf.frame(1/20); V.render=R; for(let i=0;i<2;i++) sf.frame(1/30); const e=gl.getError(); O.push(sf.s.mode+'@'+Math.round(sf.s.p.s-sf.s.s0)+' items '+sf.s.items.length+(e?' GL '+e:'')+(isFinite(sf.s.p.y)?'':' NaN')); } return O.join(' | '); }"""
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':256,'height':144}); pg.set_default_timeout(280000); logs=[]
    pg.on('console',lambda m:logs.append(m.type+' '+m.text) if m.type in('error','warning') else None); pg.on('pageerror',lambda e:logs.append('ERR '+str(e)))
    pg.add_init_script("window.__test=true;"); pg.goto(f'http://127.0.0.1:{port}/stillfall/play/',timeout=180000); pg.wait_for_selector('#boot.off',state='attached',timeout=150000)
    for w in ids:
        t=time.time(); n=len(logs)
        try: r=pg.evaluate(J,w)
        except Exception as e: r='EXC '+str(e)[:300]
        bad=[l for l in logs[n:] if not any(k in l for k in('AudioContext','KHR_parallel','GPU stall','swiftshader'))]; print('world',w,r,round(time.time()-t),'s',bad[:4],flush=True)
    b.close()
