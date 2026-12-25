import io;from playwright.sync_api import sync_playwright as S;from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);L=[]
    for w,h in((960,600),(390,760)):
        g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.add_init_script("localStorage['fn.intro.flop-trot']=1");g.goto('http://localhost:8201/flop-trot/play/#debug');g.wait_for_timeout(2000);g.click('#btnPlay');g.wait_for_timeout(1500);g.click('#btnBed',force=True);g.wait_for_timeout(3500);L.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
        if w>500:
            print(g.evaluate("(()=>{const G=__ft.G,B=G.bed;const o=[B.n,B.from,B.at,B.T];for(let i=0;i<60*110&&G.bed;i++)__ft.simFrame(false);o.push(__ft.m().x,__ft.m().set,B.t,document.getElementById('toast').textContent,__ft.regs().slice(-4).map(r=>r.key+r.from+'-'+r.to));return o})()"))
            print(g.evaluate("(()=>{const G=__ft.G;document.getElementById('btnBed').click();const B=G.bed;__ft.go(B.at-6);for(let i=0;i<60*14&&G.bed;i++)__ft.simFrame(i%60==0);return [B.n,__ft.save.nights,__ft.m().set,document.getElementById('toast').textContent]})()"));g.wait_for_timeout(900);L.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
        g.close()
    o=Image.new('RGB',(1360,1210));o.paste(L[0],(0,0));o.paste(L[1],(0,605));o.paste(L[2],(965,0));o.save('/tmp/ft.png')
