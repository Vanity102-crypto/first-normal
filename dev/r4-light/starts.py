# starts.py PORT cases : starts the game the way a player's browser does (nothing switched off), with a new save, old saves, and after lost graphics. Prints how long the start took, what the save became and any error
import sys,time,json; sys.path.insert(0,'/tmp/L')
from pw import *
port=sys.argv[1]; C={ 'new':{}, 'old':{'stillfall1':{'open':4,'far':3,'runs':9,'best':1200,'set':{'music':0.5,'q':2},'wb':{'0':500,'3':900},'echo':{'0':[1,0,1]},'cip':{},'taught':True}}, 'ow11':{'stillfall1':{'open':6,'far':8,'ow':11,'runs':0,'end':{'w':[3,10],'mix':0},'echo':{'10':[1]},'cip':{'10':[1]},'wb':{'10':5}}}, 'won':{'stillfall1':{'open':10,'far':10,'ow':12,'runs':40,'won':{'warden':1},'end':{'w':[0,1,2,3],'mix':0}}}, 'lost':{'sf-gl':{'cap':0,'lost':1}}, 'broken':{'stillfall1':'{not json'}, 'kill':{} }
with sync_playwright() as p:
    b=browser(p)
    for c in sys.argv[2].split(','):
        x=b.new_context(viewport={'width':320,'height':180}); pg=x.new_page(); pg.set_default_timeout(200000); E=[]; pg.on('pageerror',lambda e:E.append(str(e)[:200])); pg.on('console',lambda m:E.append(m.text[:160]) if m.type=='error' else None); pg.on('requestfailed',lambda r:E.append('failed '+r.url[-60:]))
        S={k:(v if isinstance(v,str) else json.dumps(v)) for k,v in C[c].items()}; pg.add_init_script("if(!sessionStorage.z){ sessionStorage.z=1; const S=%s; for(const k in S) localStorage.setItem(k,S[k]); }"%json.dumps(S))
        u=f'http://127.0.0.1:{port}/stillfall/play/'; t=time.time(); pg.goto(u); pg.wait_for_selector('#boot.off',state='attached'); t1=time.time()-t; s=pg.evaluate("()=>({far:JSON.parse(localStorage.stillfall1||'{}').far,screen:__sf.s.screen,world:__sf.s.world,gl:localStorage['sf-gl']||'',q:__sf.V.q})"); print(c,'start',round(t1,1),'s',s,flush=True)
        if c=='kill':
            pg.evaluate("()=>{ __sf.V.r.getContext().getExtension('WEBGL_lose_context').loseContext(); }"); time.sleep(3); print('  after losing the graphics:',pg.evaluate("()=>[document.getElementById('boot').className,document.getElementById('boot').innerText.slice(0,150),localStorage['sf-gl']]"),flush=True)
            t=time.time(); pg.goto(u); pg.wait_for_selector('#boot.off',state='attached'); print('  starts again in',round(time.time()-t,1),'s',pg.evaluate("()=>({screen:__sf.s.screen,q:__sf.V.q,gl:localStorage['sf-gl']})"),flush=True)
        else: pg.wait_for_timeout(2500); print('  runs on:',pg.evaluate("()=>[__sf.s.screen,__sf.s.mode]"),flush=True)
        print('  errors',[e for e in E if 'AudioContext' not in e][:4],flush=True); x.close()
    b.close()
