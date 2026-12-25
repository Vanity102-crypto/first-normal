import sys;sys.path.insert(0,'/fnw/tr');from rec import R
r=R('dept-of-buttons','dept-of-buttons/play/',w=960,h=600);r.click('Start my shift');r.live(700)
for i in range(14):
    if not r.click('^(Next|Go on|OK|Skip|Continue)'): r.g.mouse.click(800,560)
    r.live(260)
for c in range(6):
    r.open(f'p{c}');r.go(22);r.g.keyboard.press(['ArrowLeft','ArrowRight'][c%2]);r.go(56);r.close();r.click('^(Next|Go on|OK|Continue)');r.live(500)
    for i in range(3):
        if r.js("!!document.querySelector('button.red,.big')"):pass
        r.click('^(Next|Go on|OK|Continue)');r.live(300)
r.end()
