import sys; sys.path.insert(0,'/tmp/L')
from pw import *
port,ws=sys.argv[1],sys.argv[2]
J="""async([w,at])=>{ const sf=__sf,V=sf.V; const T=await import('/stillfall/play/js/terrain.js'); if(!window.R0) window.R0=V.render; V.render=function(){}; V.setQuality(0); sf.begin(w,{at}); for(let i=0;i<60&&sf.s.mode!=='play';i++) sf.frame(.05);
 V.render=R0; V.panFull=false; for(const m of V.maps) m.x=null; sf.frame(1/60); const out=[]; for(const m of V.maps){ const n=m.n; let mx=0,sm=0,c=0,worst=null; const half=m.rt.texture.type; for(let k=0;k<70;k++){ const X=m.x+Math.floor(Math.random()*n), S=m.s+Math.floor(Math.random()*n), i=((X%n)+n)%n, j=((S%n)+n)%n; const b=half===1016?new Uint16Array(4):new Float32Array(4); V.r.readRenderTargetPixels(m.rt,i,j,1,1,b); let h=b[0]; if(half===1016){ const s=(h&0x8000)?-1:1,e=(h>>10)&31,f=h&1023; h=e?s*Math.pow(2,e-15)*(1+f/1024):s*f*Math.pow(2,-24); } const x=(X+.5)*m.tx, s=(S+.5)*m.tx, sec=T.amp.sec, sea=T.water(s)*T.swell(x,s), d=Math.abs(h-(T.height(x,s)-sea)); if(d>mx){mx=d;worst=[x.toFixed(1),s.toFixed(1),h.toFixed(2),(T.height(x,s)-sea).toFixed(2)];} sm+=d;c++; } out.push([m.tx,'mean',(sm/c).toFixed(3),'max',mx.toFixed(3),...worst].join(' ')); } return sf.s.mode+' '+out.join(' | '); }"""
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':320,'height':180}); logs=[]; pg.on('console',lambda m:logs.append(m.text)); pg.on('pageerror',lambda e:logs.append('ERR '+str(e)))
    pg.add_init_script("window.__test=true;"); pg.goto(f'http://127.0.0.1:{port}/stillfall/play/',timeout=180000); pg.wait_for_selector('#boot.off',state='attached',timeout=150000)
    for w in ws.split(','):
        w,at=(w.split('@')+['1500'])[:2]
        try: print(w,at,pg.evaluate(J,[int(w),int(at)]),flush=True)
        except Exception as e: print(w,'EXC',str(e)[:300],flush=True)
    for l in dict.fromkeys(logs):
        if 'Audio' not in l and 'KHR' not in l and 'GPU stall' not in l: print(l[:900])
    b.close()
