import sys;sys.path.insert(0,'/fnw/tr');from rec import R
r=R('proper-conduct','proper-conduct/play/',w=960,h=600);r.live(900);r.open('title');r.go(40);r.close()
r.g.fill('#nm0','Sam');r.click('Start the job');r.live(500);r.js("__pc.T.slow=0,0");r.click('Let her drive');r.skip(10);r.open('drive');r.go(150)
r.close();r.live(6000);r.open('cut');r.go(16);r.js("document.querySelector('#cut').click()");r.go(50);r.close()
for n in (0,2,4):
    r.js("n=>{document.querySelectorAll('#night,#ntop').forEach(e=>e.remove());document.getElementById('full').hidden=true;__pc.S().name='Sam';__pc.night(n);return 1}",n);r.live(1200);r.open(f'night{n}');import math
    def e(i): r.g.mouse.move(480+330*math.sin(i/15+n),300+90*math.sin(i/9))
    r.go(84,1,e,smooth=True);r.close()
r.end()
