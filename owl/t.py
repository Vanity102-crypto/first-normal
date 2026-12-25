from playwright.sync_api import sync_playwright as S
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);g=b.new_page(viewport={'width':1500,'height':760})
    g.on('pageerror',lambda e:print(e));g.set_content('<body style="margin:0"><canvas id=c width=1500 height=760></canvas></body>');g.add_script_tag(path='art.js')
    g.evaluate("""()=>{const g=c.getContext('2d');Scr.night(g,1500,760);for(let i=0;i<14;i++)Scr.pine(g,40+i*110,760,150+Scr.R()*90,Scr.DIM);for(let i=0;i<6;i++){g.save();g.translate(140+i*245,560);g.scale(1.25,1.25);const m=Scr.owl(g,i);Scr.eyes(g,i,m,.5,-.4,i==4?.95:0,i==1?1:0);Scr.stamp(g,i,0,60,24);g.restore()}}""")
    g.screenshot(path='/tmp/o.png')
