from playwright.sync_api import sync_playwright as P
from PIL import Image
import json
A=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=A)
    g=b.new_page(viewport={'width':1280,'height':800});g.goto('http://localhost:8201/flop-trot/play/');g.wait_for_timeout(2500);g.get_by_role('button',name='Play').first.click();g.wait_for_timeout(5000);g.screenshot(path='br/fl1.png')
    g.wait_for_timeout(9000);g.screenshot(path='br/fl2.png');g.close()
    c=b.new_context(viewport={'width':1280,'height':800});c.add_init_script("try{localStorage.setItem('stillfall1',JSON.stringify({open:5,cip:{},echo:{},best:0,fin:0,runs:1,set:{music:0,fx:0,q:2,sway:1},taught:true}))}catch(e){}")
    g=c.new_page();g.goto('http://localhost:8201/_st/index.html');g.wait_for_timeout(12000)
    for i in range(6):
        g.evaluate(f"document.querySelectorAll('#worlds button')[{i}].click()");g.wait_for_timeout(9000)
        g.add_style_tag(content='.scr{visibility:hidden!important}');g.wait_for_timeout(4000);g.screenshot(path=f'br/sw{i}.png',timeout=120000)
        g.evaluate("document.head.lastElementChild.remove()")
    b.close()
im=Image.new('RGB',(1280,1068));
for i in range(6): im.paste(Image.open(f'br/sw{i}.png').convert('RGB').resize((426,266)),((i%3)*427,(i//3)*267))
for i in (1,2): im.paste(Image.open(f'br/fl{i}.png').convert('RGB').resize((640,400)),((i-1)*640,540))
im.save('br/sheet.png')
