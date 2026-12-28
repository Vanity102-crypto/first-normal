import sys; sys.path.insert(0,'/tmp/L')
from pw import *
# tri.py PORT "w,at,dive,q,secs,h" ... : triangles in every visible mesh, biggest first
JS=open('/tmp/L/tour.py').read(); SET=JS.split('SET="""')[1].split('"""')[0].replace("V.render=R0; const T0=performance.now(); V.panFull=!(V.deep.sub>.9); for(let k=0;k<2;k++) sf.frame(1/60); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);","V.render=R0; const rr=V.r.render; V.r.render=()=>{}; for(let k=0;k<2;k++) sf.frame(1/60); V.r.render=rr;").replace("const p=sf.s.p; return","const T0=0,p=sf.s.p; return")
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':200,'height':120}); pg.add_init_script("window.__test=true;window.NOSH=1;"); pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    pg.goto(f'http://127.0.0.1:{sys.argv[1]}/stillfall/play/'); pg.wait_for_selector('#boot.off',state='attached',timeout=80000)
    for a in sys.argv[2:]:
        w,at,d,q,secs,h=a.split(','); print(a,pg.evaluate(SET,[int(w),int(at),d=='1',False,int(q),float(secs),int(h)]))
        print(pg.evaluate("""()=>{ const V=__sf.V,D=V.deep,nm=new Map(); D.cor.forEach((o,i)=>nm.set(o.m,'coral'+i)); nm.set(D.fish.m,'fish'); nm.set(D.sheet,'sheet'); for(const k in D.reefK.k||{}) nm.set(D.reefK.k[k].m,'reef '+k); const L=[]; let S=0; V.scene.traverse(o=>{ if(!o.isMesh||!o.visible) return; let q=o.parent; while(q){ if(!q.visible) return; q=q.parent; } const g=o.geometry,c=(g.index?g.index.count:g.attributes.position.count)/3,n=o.isInstancedMesh?o.count:g.isInstancedBufferGeometry?Math.min(g.instanceCount,1e6):1; S+=c*n; L.push([c*n,(nm.get(o)||o.name||'?')+' '+Math.round(c)+'x'+n+' fs'+(o.material.fragmentShader||'').length]); }); L.sort((a,b)=>b[0]-a[0]); return 'total '+Math.round(S)+'\\n'+L.slice(0,14).map(l=>'  '+Math.round(l[0])+'  '+l[1]).join('\\n'); }"""))
    b.close()
