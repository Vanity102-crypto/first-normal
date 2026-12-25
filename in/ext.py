from playwright.sync_api import sync_playwright as S
import json
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    g=b.new_page(viewport={'width':1280,'height':900});g.goto('http://localhost:8201/old-blood/play/');g.wait_for_timeout(800)
    print(g.evaluate("[...document.querySelectorAll('button')].map(b=>b.textContent.slice(0,30))"))
    g.evaluate("[...document.querySelectorAll('button')].find(b=>/Begin the camp/.test(b.textContent))?.click()");g.wait_for_timeout(400)
    sv=g.evaluate("[...document.querySelectorAll('svg')].map(s=>s.outerHTML)");print(len(sv));open('in/ob.json','w').write(json.dumps(sv));print([s[:400] for s in sv[:4]])
    g.goto('http://localhost:8201/novares/play/');g.wait_for_timeout(1200);sv=g.evaluate("[...document.querySelectorAll('svg')].map(s=>s.outerHTML)");open('in/nv.json','w').write(json.dumps(sv));print(len(sv),[s[:200] for s in sv[:8]])
