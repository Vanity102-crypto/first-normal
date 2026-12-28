# film.py PORT OUT "w,at,dive,h" n step : n frames of real flight, step seconds apart, at 60 steps a second
import sys; sys.path.insert(0,'/tmp/L')
from pw import *
from PIL import Image
port,out,sc,n,step=sys.argv[1:6]; w,at,d,h=sc.split(','); n=int(n)
SET=open('/tmp/L/tour.py').read().split('SET="""')[1].split('"""')[0]
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':480,'height':270}); logs=[]; pg.on('console',lambda m:logs.append(m.text)); pg.on('pageerror',lambda e:logs.append('ERR '+str(e)))
    pg.add_init_script("window.__test=true;"); pg.goto(f'http://127.0.0.1:{port}/stillfall/play/',timeout=180000); pg.wait_for_selector('#boot.off',state='attached',timeout=150000)
    print(pg.evaluate(SET,[int(w),int(at),d=='1',False,2,5,int(h)])); pg.evaluate("()=>{for(const e of document.body.children) if(e.id!=='c') e.style.setProperty('display','none','important')}"); F=[]
    for k in range(n):
        f=f'/tmp/L/film_{w}_{k}.png'; pg.screenshot(path=f,timeout=900000); F.append(f); print(k,flush=True)
        pg.evaluate("(s)=>{ const sf=__sf,V=sf.V,R=V.render; V.render=function(st,dt){ this.time+=dt; this.camY=st.cam.y; this.rebase(st.cam.s); this.deep.frame(st,dt); }; const m=Math.round(s*60)-1; for(let i=0;i<m;i++) sf.frame(1/60); V.render=R; sf.frame(1/60); }",float(step))
        S=Image.new('RGB',(480*3,270*(-(-len(F)//3)))); [S.paste(Image.open(q).convert('RGB'),(i%3*480,i//3*270)) for i,q in enumerate(F)]; S.save(out)
    for l in dict.fromkeys(logs):
        if 'Audio' not in l and 'KHR' not in l and 'GPU stall' not in l: print(l[:500])
    b.close()
