import sys,os,subprocess,math;sys.path.insert(0,'/fnw/po');from W import *;import P
from playwright.sync_api import sync_playwright as S;from PIL import Image
O='/fnw/fn/copy-it-wrong/img/'
def slip(L,k,s): return [[[50+(x-50)*(1+math.sin(j+s)*k*.1)+math.sin(j*3.1+s)*k*3+math.sin(y*.09+s*2)*k*3.4,50+(y-50)*(1+math.cos(j*2+s)*k*.12)+math.cos(j*2.3+s)*k*2.4+math.sin(x*.08+s)*k*3.6] for x,y in l] for j,l in enumerate(L)]
HDL=None
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files','--disable-background-networking']);g=b.new_page(viewport={'width':512,'height':512},device_scale_factor=2)
    open('/tmp/i.html','w').write('<body style="margin:0">'+jw(CIJS+"put(-22,8,5.3,.4,.9,'#c8321f',26,true)",512,512)+'</body>');g.goto('file:///tmp/i.html');g.evaluate('window.go');g.screenshot(path='/tmp/i.png');Image.open('/tmp/i.png').convert('RGB').resize((512,512),1).save(O+'icon.png');g.close()
    g=b.new_page(viewport={'width':960,'height':600});g.goto('http://localhost:8201/copy-it-wrong/play/');g.wait_for_timeout(600);os.system('rm -rf /tmp/fr;mkdir -p /tmp/fr');n=[0]
    def snap(r=1):
        g.screenshot(path=f'/tmp/fr/{n[0]:04}.jpg',type='jpeg',quality=90);n[0]+=1
        for _ in range(r-1): os.link(f'/tmp/fr/{n[0]-1:04}.jpg',f'/tmp/fr/{n[0]:04}.jpg');n[0]+=1
    g.evaluate("()=>{const s=__ciw;s.set(.35);window.__force='sheep'}")
    # keep asking until it hands over the sheep
    for _ in range(40):
        g.click('#go') if g.locator('#ti').is_visible() else None
        g.wait_for_timeout(60)
        if g.evaluate('__ciw.s.what')=='sheep': break
        g.reload();g.wait_for_timeout(250);g.evaluate('__ciw.set(.35)')
    HDL=g.evaluate('d=>__ciw.samp(d)',HD_)
    for c in range(5):
        while g.evaluate('__ciw.s.mode')!='draw': snap()
        d=slip(g.evaluate('__ciw.s.src'),[1.5,1.3,1.6,.7,1.2][c],c*1.3+.6)+(HDL if c==3 else []);T_=sum(map(len,d));st=max(1,T_//(26 if c<2 else 12));cur=[];k=0
        for l in d:
            for i in range(0,len(l),st): g.evaluate('d=>__ciw.put(d)',cur+[l[:i+1]]);snap()
            cur.append(l)
        g.evaluate('d=>__ciw.put(d)',cur);snap();g.click('#bt .go')
        for _ in range(9): snap()
        g.wait_for_selector('#bt .go');snap(10);
        if c==0: Image.open(f'/tmp/fr/{n[0]-1:04}.jpg').save(O+'1.jpg',quality=88)
        if c==3: Image.open(f'/tmp/fr/{n[0]-1:04}.jpg').save(O+'2.jpg',quality=88)
        g.click('#bt .go')
    g.wait_for_timeout(200);g.fill('#nm','two sheep');snap(34);Image.open(f'/tmp/fr/{n[0]-1:04}.jpg').save(O+'3.jpg',quality=88)
    g.reload();g.wait_for_timeout(200);g.set_viewport_size({'width':1280,'height':800});g.wait_for_timeout(4200);g.screenshot(path='/tmp/c.png');Image.open('/tmp/c.png').convert('RGB').save(O+'cover.jpg',quality=88);b.close()
print(n[0]);subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','16','-i','/tmp/fr/%04d.jpg','-c:v','libx264','-crf','25','-pix_fmt','yuv420p','-movflags','+faststart',O+'play.mp4'],check=True)
w=Image.open('/fnw/po/wide/copy-it-wrong.png').convert('RGB').resize((1200,675),1).crop((0,22,1200,652));i=Image.open('/fnw/po/out/copy-it-wrong.png').convert('RGB').crop((60,2090,1140,2680));i.thumbnail((430,240));w.paste(i,(10,200));w.save(O+'share.jpg',quality=88)
