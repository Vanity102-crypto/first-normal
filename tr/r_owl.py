import sys,re;sys.path.insert(0,'/fnw/tr');from rec import R
PL=re.search('PL="""(.*?)"""',open('/fnw/owl/shot.py').read(),16).group(1)
r=R('terminus','terminus/play/',w=960,h=600);r.live(1500);r.open('title');r.go(44);r.close()
def lv(nm,n,g=1.5,skip=110,fr=80,play=True):
    r.js("([n,g])=>__owl.start({...__owl.N[n],g,v:.3},n)",[n,g])
    for i in range(skip):
        r.skip(1)
        if play and i%2==0:r.js(PL)
    r.open(nm);r.go(fr,1,(lambda i:r.js(PL)) if play else None);r.close()
lv('l1',2);lv('l6',6,1.1,150,96);lv('angry',5,.9,120,90,False);r.js("__owl.ticket()");r.open('ticket');r.go(50);r.close();r.end()
