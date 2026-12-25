import sys;sys.path.insert(0,'/fnw/tr');from rec import R
r=R('the-draw','the-draw/play/',w=1280,h=800,dsf=1.5);r.open('draw');r.go(10)
for i in range(4): r.click('^Draw a birth');r.go(34)
r.close();r.open('pct')
for v in ('10th','25th','50th','75th','90th'): r.click('^'+v);r.go(16)
r.close();r.end()
