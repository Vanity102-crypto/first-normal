# reefshot.py PORT out "w,at" n : finds corals of every kind near you and takes a close picture of each, straight at its foot
import sys; sys.path.insert(0,'/tmp/L')
from pw import *
from PIL import Image
port,out,sc=sys.argv[1:4]; w,at=sc.split(',')[:2]; kinds=[int(x) for x in (sys.argv[4] if len(sys.argv)>4 else '0,1,2,3,5,4').split(',')]
SET=open('/tmp/L/tour.py').read().split('SET="""')[1].split('"""')[0].replace('for(let k=0;k<2;k++) sf.frame(1/60)','')
with sync_playwright() as p:
    b=browser(p); pg=b.new_page(viewport={'width':480,'height':270}); pg.on('pageerror',lambda e:print('ERR',e)); pg.set_default_timeout(900000)
    pg.add_init_script("window.__test=true;"); pg.goto(f'http://127.0.0.1:{port}/stillfall/play/',timeout=180000); pg.wait_for_selector('#boot.off',state='attached',timeout=150000)
    print(pg.evaluate(SET,[int(w),int(at),True,False,2,4,0])); pg.evaluate("()=>{for(const e of document.body.children) if(e.id!=='c') e.style.setProperty('display','none','important')}")
    pg.evaluate("async()=>{ window.TT=await import('/stillfall/play/js/terrain.js'); window.FIX=%s; }" % (('['+sys.argv[5]+']') if len(sys.argv)>5 else 'null')); F=[]
    for k in kinds:
        r=pg.evaluate("""(k)=>{ const sf=__sf,V=sf.V,D=V.deep,O=V.O; if(!window.R1) window.R1=V.render; if(!D.cells) sf.frame(1/60); const n=D.cor[k].g.instanceCount, A=D.cor[k].A; let best=null; const P=sf.s.p; const L=[]; for(const c of D.cells.values()) for(const q of c) if(q[6]===k&&q[2]>P.s-60&&q[7]<60&&(window.FIX||Math.abs(q[0]-P.x)<170)) L.push(q); window.SK=window.SK||{}; const i=(SK[k]=(SK[k]??-1)+1); L.sort((a,b)=>a[2]-b[2]); 
          // the ones on bare sand first
          const FL=window.TT.floorAt; const sand=L.filter(q=>D.rockTop(q[0],q[2])<FL(q[0],q[2])+.1); D.cor[4].m.layers.mask=0; const near=(X,S)=>L.slice().sort((a,b)=>Math.hypot(a[0]-X,a[2]-S)-Math.hypot(b[0]-X,b[2]-S))[0]; const pick=window.FIX?near(...FIX):(sand[i]||L[i]||L[0]); if(!pick) return 'none'; const [x,y,s,,sc]=pick, d=(+window.DD||7)+sc*3; V.render=function(st,dt){ st.cam.x=x+d*.5; st.cam.s=s-d; st.cam.y=Math.max(y+2.2+sc*1.1,TT.floorAt(st.cam.x,st.cam.s)+1.6,D.rockTop(st.cam.x,st.cam.s)+1.6); st.cam.tx=x; st.cam.ty=y+sc*.7; st.cam.ts=s; st.cam.roll=0; st.hide=true; window.R1.call(this,st,dt); }; V.maps.forEach(m=>{m.x=null;}); V.fresh?.(); sf.frame(1/60); return JSON.stringify(pick.map(v=>+(+v).toFixed(2)))+' of '+L.length+' sand '+sand.length+'@@'+document.getElementById('c').toDataURL(); }""",k)
        r,im=(r.split('@@')+[''])[:2]; print(k,r,flush=True); f=f'/tmp/L/rf_{port}_{k}_{len(F)}.png'; import base64; open(f,'wb').write(base64.b64decode(im.split(',')[-1])); F.append(f)
        S=Image.new('RGB',(960,270*(-(-len(F)//2)))); [S.paste(Image.open(q).convert('RGB'),(i%2*480,i//2*270)) for i,q in enumerate(F)]; S.save(out)
    b.close()
