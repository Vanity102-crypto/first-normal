"""films Over Here, with the same bot that tests it playing. python3 tr/r_oh.py [clips]"""
import sys;sys.path.insert(0,'/fnw/tr');from rec import R
r=R('over-here','over-here/play/',w=1280,h=800);r.js(open('/fnw/oh/test/bot.js').read()+';1')
# night, seconds to skip, seconds to film
C={'first':(0,9,4.4),'ferry':(4,30,3.8),'fish':(3,24,4),'fog':(5,16,3),'moon':(7,8,4),'dawn':(1,0,2.8)}
for k in sys.argv[1:] or C:
    n,a,d=C[k];r.js(f"window.B=makeBot({n},{{hand:1100}});document.querySelector('#say').style.display='none';1")
    if k=='dawn':
        for _ in range(400):
            if r.js("B(30);__oh.S.over>0"):break
        step="B(1);if(__oh.mode!=='play')__oh.S.dawn=Math.min(1,__oh.S.dawn+.01);__oh.draw()"
    else: r.js(f"B({a*60})");step="B(1);__oh.draw()"
    if k=='first':step="{const b=__oh.S.boats.find(b=>!b.gone)||__oh.S.boats[0];if(b)__oh.aim(b.x-26,b.y+14);__oh.step(1/60);__oh.draw()}"
    r.open(k)
    for _ in range(int(d*60)): r.js(step+';1');r.shot()
    r.close()
r.end()
