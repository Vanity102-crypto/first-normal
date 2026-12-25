import sys;sys.path.insert(0,'/fnw/tr');from rec import R
from PIL import Image
r=R('blot','blot/play/',w=1280,h=720,gl=True);O='/fnw/fn/blot/img/'
r.js("()=>{Math.random=RNG(41);__bl.start('');return 1}")
AI="()=>{const b=__bl,c=b.cur;if(!c)return;let best=null;for(const q of b.B)if(q.s===c.s&&(!best||q.y<best.y))best=q;window.TX=best?best.x:40+(window.NN=(window.NN||0)+1)*97%330}"
MV="()=>{mx+=(TX-mx)*.4}"
def play(n,rec=1,f=15):
    for i in range(n):
        r.js(AI)
        for k in range(f):
            if rec: r.go(1,1,lambda q:r.js("()=>{mx+=(TX-mx)*.185}"),smooth=True)
            else: r.js(MV);r.skip(1)
        r.js("()=>{__bl.at(TX);__bl.drop()}")
r.open('start');play(7,1,13);r.go(10);r.close()
play(24,0,12);r.g.screenshot(path='/tmp/a.png');0
r.open('mid');play(12,1,13);r.go(10);r.close()
play(34,0,12);r.g.screenshot(path='/tmp/a.png');0
r.open('full');play(8,1,12);r.close()
# a chain set up on purpose, close up
r.js("""()=>{__bl.start('');const G=(o)=>Object.assign({},o);__bl.add(7,318,400,{horn:2,eyes:1,lid:0});__bl.add(6,190,425,{hair:4,lid:0});__bl.add(5,70,430,{horn:4});__bl.add(4,90,330,{eyes:1,hair:6});__bl.add(3,170,320,{mouth:3});__bl.add(2,215,290);__bl.setcur(2);__bl.at(215);return 1}""");r.skip(8)
r.open('chain');r.go(8);r.js("()=>__bl.drop()");r.go(76);r.close()
r.js("()=>{__bl.finish()}");r.go2=0;r.skip(30);r.g.wait_for_timeout(300);r.g.screenshot(path='/tmp/a.png');0;r.end()
