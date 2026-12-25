import sys;from playwright.sync_api import sync_playwright as S
sys.path.insert(0,'/fnw/con')
P=sys.argv[1].split(',')
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    for w,h,d in((1440,900,1.5),(390,844,3)):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=d);g=c.new_page()
        for u in P:
            g.goto('http://localhost:8201/'+u);g.wait_for_timeout(900);g.evaluate("(async()=>{for(let y=0;y<document.body.scrollHeight;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}})()");g.wait_for_timeout(500)
            for r in g.evaluate("""d=>[...document.querySelectorAll('img')].filter(i=>i.complete&&i.naturalWidth&&i.offsetWidth>30&&!/svg/.test(i.src)).map(i=>{const r=i.getBoundingClientRect(),f=getComputedStyle(i).objectFit,s=f==='cover'?Math.max(r.width/i.naturalWidth,r.height/i.naturalHeight):r.width/i.naturalWidth;return[(s*d).toFixed(2),i.src.replace(/^.*8201/,''),i.naturalWidth,Math.round(r.width)]}).concat([...document.querySelectorAll('*')].map(e=>[e,getComputedStyle(e).backgroundImage]).filter(x=>/url\\("http/.test(x[1])&&!/svg/.test(x[1])).map(([e,b])=>['bg',b.slice(0,120).replace(/^.*8201/,''),0,e.offsetWidth])).filter(x=>x[0]==='bg'||x[0]>1.35)""",d):print(w,u or '/',r)
