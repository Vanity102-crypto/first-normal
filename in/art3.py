# real pictures out of the games, big, with nothing on top
from playwright.sync_api import sync_playwright as S
from PIL import Image
src=open('/fnw/in/kem.html').read();a="  Art.sky(cv, 0, 130);\n  self$10.G.sun(290, 30, 1);";assert a in src
src=src.replace(a,"""  if (window.POSTER) { const X0 = window.POSTER; Art.sky(cv, 0, 130); if (X0 === 1) { Art.pyramid(cv, 176, 130, 40, 52, C.STONE, C.STONE2); Art.gildedTower(cv, 128, 130, 62); cv.circle(cv, 128, 47, 13, C.OUT); cv.circle(cv, 128, 47, 11, C.GOLD); cv.rect(cv, 122, 46, 13, 3, C.OUT); } else { Art.pyramid(cv, 90, 130, 56, 50, C.STONE, C.STONE2); Art.pyramid(cv, 160, 130, 36, 32, C.STONE3, C.STONE); Art.obelisk(cv, 224, 130, 4, 44, C.STONE, C.STONE2); Art.gildedTower(cv, 280, 130, 84); cv.circle(cv, 280, 24, 13, C.OUT); cv.circle(cv, 280, 24, 11, C.GOLD); cv.rect(cv, 274, 23, 13, 3, C.OUT); } cv.rect(cv, 0, 130, 320, 50, C.SAND); cv.rect(cv, 0, 130, 320, 2, C.SAND2); if (X0 === 1) { Art.palm(cv, 182, 138, 1, 1); Art.kep(cv, 128, 150, 1, 1, false); Art.sunBall(cv, 147, 141, 9, 1); } else { Art.palm(cv, 26, 136, 1, 1); Art.kep(cv, 180, 150, 1, 1, false); Art.sunBall(cv, 199, 141, 9, 1); } window.OUT = new Uint8Array(cv.buf.u32.slice().buffer); return; }
"""+a,1)
open('/fnw/in/s/kemposter.html','w').write(src)
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    g=b.new_page(viewport={'width':640,'height':360});g.goto('http://localhost:8209/kemposter.html');g.wait_for_timeout(1500)
    for k,n in((1,'kem-tall'),(2,'kem-wide')):
        d=g.evaluate("k=>{window.KEMET_HOLD=1;window.POSTER=k;KEMET.G.go('Title');KEMET.step(3);return Array.from(window.OUT)}",k);im=Image.frombytes('RGBA',(320,180),bytes(d)).convert('RGB')
        im=im.crop((100,0,220,180)).resize((1200,1800),0) if k==1 else im.resize((1920,1080),0);im.save(f'ka/p/bg-{n}.png')
    g.close()
