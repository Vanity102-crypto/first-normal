# the front page with every game picked, to check that each name can be read
from playwright.sync_api import sync_playwright as S;from PIL import Image
import sys
W,H=(390,780) if len(sys.argv)>1 else (1366,768)
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);g=b.new_page(viewport={'width':W,'height':H});g.goto('http://localhost:8201/');g.wait_for_timeout(900);n=g.locator('#rl button').count();cw=380 if W>500 else 186;ch=int(cw*H/W);cols=1900//(cw)
    c=Image.new('RGB',(1910,-(-n//cols)*(ch+4)),'#808')
    for i in range(n):
        (g.keyboard.press('ArrowRight') if i else None);g.wait_for_timeout(700);g.screenshot(path='/tmp/a.png');c.paste(Image.open('/tmp/a.png').convert('RGB').resize((cw-4,ch),1),(i%cols*cw,i//cols*(ch+4)))
    c.save('/tmp/hall.png');print(n,c.size)
