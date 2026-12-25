import sys
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':int(sys.argv[3]) if len(sys.argv)>3 else 1280,'height':int(sys.argv[4]) if len(sys.argv)>4 else 860})
    g.goto(sys.argv[1]);g.wait_for_timeout(2500);g.screenshot(path=sys.argv[2])
