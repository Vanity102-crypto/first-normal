from playwright.sync_api import sync_playwright as S
from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=Image.new('RGB',(1290,800));er=[]
    for i,(u,w,h) in enumerate((('poems/#endless-bouquet',1280,800),('posters/#kemetropolis',1280,800),('poems/#drawn-asunder',390,800),('posters/#paradollia',390,800))):
        g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8201/'+u);g.wait_for_timeout(700);g.screenshot(path='/tmp/a.png');a=Image.open('/tmp/a.png').convert('RGB');a.thumbnail((640,395));c.paste(a,((i%2)*645,(i//2)*400))
    print(er);c.save('/tmp/z.png')
