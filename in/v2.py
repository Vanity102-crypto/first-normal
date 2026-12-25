from playwright.sync_api import sync_playwright as S
from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);er=[];c=Image.new('RGB',(1950,1240),'#777');n=0
    def sh(g):
        global n
        g.screenshot(path='/tmp/a.png');a=Image.open('/tmp/a.png').convert('RGB');a.thumbnail((640,405));c.paste(a,((n%3)*650,(n//3)*412));n+=1
    g=b.new_page(viewport={'width':1280,'height':800});g.on('pageerror',lambda e:er.append(str(e)[:200]))
    def go(u,w=900): g.goto('http://localhost:8201/'+u);g.wait_for_timeout(w)
    go('proper-conduct/');sh(g);go('terminus/play/');sh(g)
    go('cartographers-table/play/',1500);
    for i in range(3): g.evaluate("document.getElementById('simulateBtn').click()");g.wait_for_timeout(600)
    sh(g)
    with g.expect_download(timeout=8000) as d: g.click('#picBtn')
    print('picture',d.value.suggested_filename);Image.open(d.value.path()).save('/tmp/map.png');print(Image.open('/tmp/map.png').size,g.evaluate("document.getElementById('lapBtn').hidden"))
    go('flop-trot/');g.evaluate("document.querySelector('.pics').scrollIntoView()");g.wait_for_timeout(700);sh(g);go('novares/');sh(g);go('old-blood/');sh(g);go('');g.evaluate("document.querySelector('.shelf2').scrollIntoView()");g.wait_for_timeout(700);sh(g);go('posters/#paradollia');sh(g);go('stillfall/');sh(g);print(er);c.save('/tmp/z.png')
