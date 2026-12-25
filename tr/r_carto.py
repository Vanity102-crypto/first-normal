import sys;sys.path.insert(0,'/fnw/tr');from rec import R
r=R('cartographers-table','cartographers-table/play/',w=960,h=600,dsf=2);
r.open('make');r.go(10);r.click('^Make me a world');r.go(60);r.close()
r.open('war')
for i in range(5): r.click('^Simulate Era');r.go(20)
r.close();r.click('^Make me a world');r.click('^OK|^Yes');r.skip(30);r.open('make2');r.go(20);r.click('^Simulate Era');r.go(26);r.close();r.end()
