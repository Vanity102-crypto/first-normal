from playwright.sync_api import sync_playwright as S
import time
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':900,'height':560});er=[];g.on('pageerror',lambda e:er.append(str(e.stack)[:500]));g.on('console',lambda m:er.append(m.text) if m.type=='error' else 0)
    src=open('/fnw/fn/stillfall/play/js/main.js').read()+"\nwindow.__t={get daily(){return daily},get p(){return p},get mode(){return mode},tick,end(){p.s=s0+LEN+5;p.score=daily.par;portal()},launch,par};\n"
    g.route('**/js/main.js',lambda r:r.fulfill(body=src,content_type='text/javascript'));g.goto('http://localhost:8201/stillfall/play/');g.wait_for_timeout(6000);g.screenshot(path='/tmp/a1.png')
    g.evaluate("window.__test=1;document.getElementById('bDay').click()");g.wait_for_timeout(9000);print(g.evaluate("[__t.mode,__t.daily,__t.p.s]"));g.screenshot(path='/tmp/a2.png')
    print(g.evaluate("(()=>{const o=[];for(let w=0;w<6;w++){const t=performance.now();__t.launch(w,{daily:true});o.push([w,Math.round(__t.daily.par),Math.round(performance.now()-t)])}return o})()"))
    g.evaluate("__t.end()");g.wait_for_timeout(1500);g.screenshot(path='/tmp/a3.png');print(er[:5])
    from PIL import Image
    c=Image.new('RGB',(1800,374))
    for i in(1,2,3): c.paste(Image.open(f'/tmp/a{i}.png').convert('RGB').resize((600,373)),((i-1)*600,0))
    c.save('/tmp/z.png')
