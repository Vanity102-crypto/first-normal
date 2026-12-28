# places.py PORT : are the landmarks made by the workers the same as those made on the page?
import sys; sys.path.insert(0,'/tmp/L')
from pw import *
J="""async()=>{ const sf=__sf,V=sf.V,L=await import('/stillfall/play/js/landmarks.js'); const out=[]; for(let w=0;w<11;w++) V.prep(w); for(let i=0;i<400&&V.placeG.size<33;i++) await new Promise(y=>setTimeout(y,100)); let bad=0; for(const [k,g] of V.placeG){ if(k>=33) continue; const p=g.attributes.position; let n=0; for(let i=0;i<p.array.length;i++) if(!isFinite(p.array[i])) n++; g.computeBoundingBox(); const b=g.boundingBox; if(n||!p.count||!g.attributes.normal||b.max.y-b.min.y<2) { bad++; out.push(k+' bad'); } } return 'made '+V.placeG.size+' bad '+bad+' workers '+V.hands.length+' '+out.join(','); }"""
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':320,'height':180}); pg.set_default_timeout(100000); pg.on('pageerror',lambda e:print('ERR',e)); pg.add_init_script("window.__test=true;"); pg.goto(f'http://127.0.0.1:{sys.argv[1]}/stillfall/play/'); pg.wait_for_selector('#boot.off',state='attached'); print(pg.evaluate(J)); b.close()
