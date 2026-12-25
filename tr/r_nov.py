import sys;sys.path.insert(0,'/fnw/tr');from rec import R
r=R('novares','novares/play/',w=960,h=600,dsf=1.5);r.open('open');r.go(20);r.js("document.querySelectorAll('input').forEach(i=>{i.value='Kep';i.dispatchEvent(new Event('input',{bubbles:true}))});document.querySelector('.ob-open').click()");r.go(70);r.close();r.live(3500)
r.open('day');r.js("document.querySelector('.task').scrollIntoView({block:'center'})");r.go(12)
for i in range(4): r.js("i=>document.querySelectorAll('.task')[i]?.click()",i);r.go(12)
r.js("document.querySelector('.settle')?.click()");r.go(44)
r.close();r.open('scroll')
def e(i): r.js("scrollBy({top:8.8,behavior:'instant'})")
r.go(80,1,e,smooth=True);r.close();r.end()
