from playwright.sync_api import sync_playwright as S;from PIL import Image;import sys
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);g=b.new_page(viewport={'width':1280,'height':800});g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.add_init_script("try{localStorage['fn.intro.extinction-run']=1}catch(e){}");g.goto('http://localhost:8201/extinction-run/play/');g.wait_for_timeout(5500);o=Image.new('RGB',(1930,1620),'#444');k=0
    def sn():
        global k
        g.screenshot(path='/tmp/a.png');o.paste(Image.open('/tmp/a.png').convert('RGB').resize((640,400)),(k%3*644,k//3*404));k+=1
    sn()
    def cl(t,w=1300):
        try:g.locator(t).first.click(timeout=2500)
        except Exception as x:print('no',t)
        g.wait_for_timeout(w)
    cl('text=New assignment');cl('[data-act="plan:big5"], .plan >> nth=1');sn();cl('text=Next: pick your starter');sn();cl('[data-act^="pick:"]');cl('text=Start the assignment');sn()
    for i in range(20):
        if k>=12: break
        B=g.evaluate("[...document.querySelectorAll('button,[data-act]')].filter(b=>b.offsetParent&&!b.disabled).map(b=>[b.dataset.act||'',b.textContent.trim().slice(0,24)])")
        if i<3: print(B[:16])
        g.evaluate("""i=>{const B=[...document.querySelectorAll('[data-act]')].filter(b=>b.offsetParent&&!b.disabled&&!/snd|mute|home|quit|back|abandon|tip|frz|freeze|sell|menu/.test(b.dataset.act));const p=B.find(b=>/^(next|door|go|test|start|fight|buy|quizgo|take)/.test(b.dataset.act))||B[i%B.length];p&&p.click()}""",i);g.wait_for_timeout(2300);sn()
    o.save('/tmp/zz.png')
