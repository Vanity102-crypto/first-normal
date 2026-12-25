import sys;sys.path.insert(0,'/fnw/tr');from rec import R
r=R('spiral','spiral/',w=1280,h=800,dsf=2);r.open('dial');r.go(150,3);r.close();r.end()
r=R('waterlogged','waterlogged/',w=1280,h=800,dsf=1.5);r.open('demo');r.go(10)
for i in range(7): r.click('^Send a prompt');r.go(26)
r.close();r.end()
