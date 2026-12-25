import sys;sys.path.insert(0,'/fnw/tr');from rec import R
r=R('kemetropolis','kemetropolis/play/',w=960,h=600,dsf=3);N="n=>{window.KEMET_NOPAUSE=1;const G=KEMET.G;G.go(n);G.chap=null;G.cut=null;KEMET.step(8,1/30);for(let i=0;i<14&&G.scene.dialogue;i++){dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));KEMET.step(3);dispatchEvent(new KeyboardEvent('keyup',{code:'Space'}));KEMET.step(3)}G.chap=null;G.cut=null}"
T="KEMET.G.toasts.length=0,KEMET.G.chap=null,KEMET.G.toast=()=>{},KEMET.G.ach=()=>{},0"
def sc(n,fr,keys,pre=20,click=None):
    r.js(N,n);r.js(T);r.skip(pre);r.js(T);r.open(n);cur=None
    def e(i):
        nonlocal cur
        k=keys[min(len(keys)-1,i*len(keys)//fr)]
        if k!=cur:
            if cur:[r.g.keyboard.up(c) for c in cur.split('+')]
            if k:[r.g.keyboard.down(c) for c in k.split('+')]
            cur=k
        if click and i%click==0: r.g.mouse.move(300+(i*37)%420,150+(i*23)%200);r.g.mouse.down();r.g.mouse.up()
        r.js("KEMET.G.toasts.length=0;if(KEMET.G.scene.dialogue)KEMET.G.scene.dialogue=null")
    r.go(fr,1,e,1)
    if cur:[r.g.keyboard.up(c) for c in cur.split('+')]
    r.close()
sc('Walk',70,['d','d+w','d','d+Space','d'],pre=30)
sc('Boss',70,['a','d','a+Space','d'],pre=50,click=6)
sc('Condor',56,['d','a','d+w','a'],30)
sc('Glitch',70,['w','w+d','w','w+a+Space','w'],20)
sc('Raymi',60,['a','w','s','d','a','s','w','d'],80)
sc('Ammit',60,['a','d','w','s'],30,8)
sc('Fleet',56,['w+Space','d+Space','s+Space'],20,4)
sc('NileDrift',56,['w+d','w+a'],40)
sc('Stealth',50,['d','w','d'],20)
sc('Intihuatana',56,['a','d'],40,7)
sc('Title',40,[None],60)
r.end()
