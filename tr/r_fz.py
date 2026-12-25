import sys;sys.path.insert(0,'/fnw/tr');from rec import R
r=R('from-zero','from-zero/play/',w=960,h=600);r.js("location.reload()");r.g.wait_for_timeout(400);r.js("__clk.hold(1)");r.open('title');r.go(46);r.close()
r.js("()=>{__fz.start('b');return 1}");r.live(300);r.open('run')
for i in range(8): r.go(5);r.js("()=>{__fz.ans(__fz.right())}");r.go(14);r.js("()=>{__fz.next()}")
r.close();r.go2=0
r.open('miss')
for i in range(3): r.go(5);r.js("()=>{__fz.ans((__fz.right()+1)%4)}");r.go(20);r.js("()=>{__fz.next()}")
r.close();r.end()
