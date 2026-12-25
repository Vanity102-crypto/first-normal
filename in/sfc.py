import sys,time;sys.path.insert(0,'/fnw/in');from sfl import *;from playwright.sync_api import sync_playwright as S
A=[float(a) for a in sys.argv[1].split(',')]
with S() as p:
    g=page(p,300,450);o=Image.new('RGB',(6*304,len(A)*454))
    for w in range(6):
        for j,at in enumerate(A):
            t=time.time();o.paste(im(g.evaluate("([w,a])=>{__sf.launch(w,{at:a,auto:true});return G(30)}",[w,at])).resize((300,450)),(w*304,j*454));print(w,at,round(time.time()-t,1),flush=True)
    o.save('/tmp/sf.png')
