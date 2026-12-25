import sys;sys.path.insert(0,'/fnw/tr');from rec import R
r=R('flop-trot','flop-trot/play/#debug',w=960,h=600,init="localStorage.setItem('flop-trot-dolls',JSON.stringify({bt:9999,own:{},dares:{},look:'calico',walked:0,total:9999,taught:1}))")
r.click('^Play');r.live(500);r.js("()=>{__ft.SHOP.forEach(w=>__ft.save.own[w.key]=1);__ft.setTool('stretch')}");r.css('#hint,.hint,.toast{display:none!important}')
HIDE="(()=>{const w=document.getElementById('world');let e=w;while(e&&e!==document.body){for(const s of e.parentElement.children)if(s!==e&&!/SCRIPT|STYLE/.test(s.tagName))s.style.visibility='hidden';e=e.parentElement}})()"
r.js(HIDE)
hx=lambda:r.js("(()=>{const h=__ft.hero(),p=h.pos();return[__ft.sxOf(p.x),__ft.syOf(p.y)]})()")
N=[0]
def clip(n,place,walk,fn,pre=26,look='calico',off=3):
    if len(sys.argv)>1 and n not in sys.argv[1:]: return
    N[0]+=1;r.js("([p,w,l,x,o])=>{__ft.clearAll&&__ft.clearAll();__ft.save.look=l;const X=__ft.buildSet(__ft.hero().pos().x+30,p);__ft.go(X+o);__ft.setWalk(w);const L=__ft.SHOP.filter(w=>w.cat==='look').findIndex(w=>w.id===l);__ft.hero().look=L}",[place,walk,look,0,off]);r.g.mouse.move(4,4);r.skip(pre);r.open(n);fn();r.close();r.js("__ft.resetHero()")
def drag(pts,per=8):
    r.g.mouse.move(*pts[0]);r.g.mouse.down();r.go(2)
    for a,b in zip(pts,pts[1:]):
        for i in range(1,per+1): r.go(1,1,lambda q,i=i:r.g.mouse.move(a[0]+(b[0]-a[0])*(i-1+q)/per,a[1]+(b[1]-a[1])*(i-1+q)/per),smooth=True)
    r.g.mouse.up();r.g.mouse.move(4,4)
sp=lambda k:r.js("k=>{__ft.spawnNear(k)}",k)
def stretch():
    r.go(10);x,y=hx();drag([(x+16,y-20),(x+230,y-190),(x+360,y-60)],16);r.go(34)
clip('stretch','street','stroll',stretch)
clip('piano','farm','moonwalk',lambda:(r.go(8),sp('anvil'),r.go(20),sp('piano'),r.go(34)))
clip('cow','farm','kicks',lambda:(sp('cow'),r.go(14),sp('goose'),r.go(16),sp('shark'),r.go(34)),look='gold')
clip('roof','roofs','ninja',lambda:r.go(90),10,'denim',2)
clip('ocean','ocean','crab',lambda:(sp('shark'),r.go(60)),40,'mint',8)
clip('moon','moon','handstand',lambda:(r.go(16),sp('trampoline'),r.go(54)),30,'sock')
clip('boom','site','zombie',lambda:(sp('dynamite'),r.go(12),r.js("(()=>{const p=__ft.hero().pos();__ft.explode(p.x+.7,p.y-.6,3.4,14)})()"),r.go(52)),look='zombie')
clip('ice','ice','stroll',lambda:r.go(60),20,'berry')
clip('trolley','roofs','stroll',lambda:(r.js("__ft.mountRide&&__ft.mountRide(__ft.hero(),__ft.createProp('trolley',__ft.hero().pos().x,__ft.hero().pos().y,0,0))"),r.go(60)),6)
r.end()
