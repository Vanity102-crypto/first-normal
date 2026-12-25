import subprocess,os,shutil
from playwright.sync_api import sync_playwright as P
d='/tmp/fr_sf';shutil.rmtree(d,1);os.makedirs(d)
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':960,'height':600});g.goto('http://localhost:8201/stillfall/play/');g.wait_for_timeout(5000)
    g.evaluate("window.__raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0");g.wait_for_timeout(600);n=0
    for w in (0,2,5,1):
        g.evaluate("w=>{document.querySelectorAll('#menu,.menu,#hud,#ui,#pz,.screen').forEach(e=>e.style.visibility='hidden');__sf.launch(w,{at:700});__sf.auto=true;for(let i=0;i<40;i++)__sf.frame(1/24)}",w)
        for i in range(54):
            g.evaluate("__sf.frame(1/24)");g.screenshot(path=f'{d}/{n:04}.jpg',type='jpeg',quality=90);n+=1
subprocess.run(['ffmpeg','-v','error','-y','-framerate','24','-i',d+'/%04d.jpg','-vf','format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','28','-movflags','+faststart','/fnw/vid/stillfall.mp4'],check=True);print(os.path.getsize('/fnw/vid/stillfall.mp4')//1024)
