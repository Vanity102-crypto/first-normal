import subprocess,base64,re
from playwright.sync_api import sync_playwright as S
src=open('/fnw/in/so2.py').read();exec("def op"+src.split("def op")[1].split("def shot")[0])
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=op(b,960,600);g.set_default_timeout(300000)
    def roll(nm,k,js='0'):
        P=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','24','-i','-','-c:v','libx264','-crf','14','-preset','veryfast','-pix_fmt','yuv420p',f'/fnw/tr/c/slightly-off_{nm}.mp4'],stdin=subprocess.PIPE)
        for i in range(k):
            d=g.evaluate("([js,n])=>{eval(js);__s(n);game.draw();return document.getElementById('c').toDataURL('image/jpeg',.93)}",[js,3 if i%2 else 2]);P.stdin.write(base64.b64decode(d.split(',')[1]))
        P.stdin.close();P.wait();print(nm,flush=True)
    g.evaluate("game.setMode('play');game.begin();__k(['KeyW'])");roll('walk',60);g.evaluate("game.becomeShadow();__k([]);__s(120)");roll('turn',70);g.evaluate("game.action&&game.action();__k(['KeyW'])");roll('shadow',80);g.evaluate("game.action&&game.action();__k(['KeyW','KeyD'])");roll('run',60);b.close()
