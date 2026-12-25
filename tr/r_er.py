import sys;sys.path.insert(0,'/fnw/tr');from rec import R
r=R('extinction-run','extinction-run/play/',w=960,h=600);r.live(200);r.js("location.reload()");r.g.wait_for_timeout(900);r.js("__clk.hold(1)");r.open('title');r.go(110);r.close()
f=lambda p,i=0:r.js("([p,i])=>{const e=[...document.querySelectorAll('[data-act]')].filter(e=>e.dataset.act.startsWith(p)&&e.offsetParent&&!e.disabled)[i];e&&e.click();return e&&e.dataset.act}",[p,i])
f('newgame');r.live(500);f('plan',1);f('tostarter');r.live(200);r.open('starter');r.go(56);f('pick');r.go(14);r.close();f('begin');r.live(800)
for k in range(9):
    print(r.js("[...document.querySelectorAll('[data-act]')].filter(e=>e.offsetParent&&!e.disabled).map(e=>e.dataset.act).join()"));r.open(f's{k}')
    r.go(12);r.js("""i=>{const B=[...document.querySelectorAll('[data-act]')].filter(b=>b.offsetParent&&!b.disabled&&!/snd|mute|home|quit|back|abandon|tip|frz|freeze|sell|menu|inspect/.test(b.dataset.act));const p=B.find(b=>/^(next|door|go|test|start|fight|buy|quizgo|take)/.test(b.dataset.act))||B[i%B.length];p&&p.click()}""",k);r.go(44);r.close()
r.end()
