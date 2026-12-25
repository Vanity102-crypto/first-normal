from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page();g.on('pageerror',lambda e:print(str(e),(e.stack or '')[:400]));g.goto('http://localhost:8201/model-citizen/play/');g.wait_for_timeout(800);g.click('#st');g.wait_for_timeout(2500);print(g.evaluate('S.t'))
