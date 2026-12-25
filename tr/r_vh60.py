import sys,time,base64;sys.path.insert(0,'/fnw/tr');from rec import pipe
from playwright.sync_api import sync_playwright as S
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':960,'height':600},device_scale_factor=2)
    g.add_init_script("try{sessionStorage['fn.intro.visiting-hours']=localStorage['fn.intro.visiting-hours']=1}catch(e){}")
    g.add_init_script("window.requestAnimationFrame=()=>0;window.__q=[];window.setTimeout=(f,m)=>{__q.push([f,(window.__n||0)+(m||0)]);return __q.length};window.clearTimeout=i=>{if(__q[i-1])__q[i-1][0]=null};window.__run=(n)=>{for(let i=0;i<n;i++){const z=window.__z||1;__n=(window.__n||0)+1000/60*z;__vh.tick(z/60);for(const e of __q)if(e[0]&&e[1]<=__n){const f=e[0];e[0]=null;f()}}}")
    g.goto('http://localhost:8201/visiting-hours/play/');g.add_style_tag(content='#fn-logo,.fnm,.fnp,#fnm,#fnp,[data-fn]{visibility:hidden!important}',) if 0 else g.add_style_tag(content='*{transition:none!important}');g.evaluate("""()=>{__vh.mute();window.__auto=()=>{const V=__vh,f=V.F;if(f&&f.fin===1&&f.finT>.6)V.act('S');if(!f||f.over)return;if(f.fuel>=f.need&&!f.a)V.act('B');const a=f.a;if(a&&!a.fake&&!a.slip&&!a.wait){if(a.n0==null)a.n0=Math.random();if(a.n0<.35&&f.gl>0&&f.gl<.06){V.act('S')}else if(a.n0>=.35&&(a.ph==='tell'||a.ph==='hang')&&f.gl>0&&f.gl<.09){V.act({L:'R',R:'L',H:'D',D:'L'}[a.real])}}if(f.open>0&&f.od-f.open>.35||f.vul>.1&&f.st>2&&(!f.a||f.a.ph==='rest'))V.act('S')}}""")
    print(g.evaluate("()=>{const r=[];for(const e of [...document.body.children]){const c=getComputedStyle(e);if(c.position==='fixed'&&+c.zIndex>99999){r.push(e.outerHTML.slice(0,80));e.remove()}}return r}"))
    C=g.context.new_cdp_session(g);P=pipe('/fnw/tr/c60/visiting-hours_all.mp4');T=time.time();g.set_default_timeout(120000)
    def roll(sec,key=None):
        g.evaluate("window.__z=1.2")
        for i in range(round(sec*50)):
            g.evaluate("()=>{__auto();__run(1);__vh.draw()}");P.stdin.write(base64.b64decode(C.send('Page.captureScreenshot',{'format':'jpeg','quality':94,'optimizeForSpeed':True})['data']))
        g.evaluate("window.__z=1");print('visiting-hours',sec,round(time.time()-T),flush=True)
    g.evaluate("__vh.walk(0)");roll(1.4)
    def cold(skip,until='1',sec=3,setup=''):
        g.evaluate("k=>{__vh.fight('cold');__vh.F.first=false;"+setup+"document.getElementById('hint').hidden=true}",'');g.evaluate("([s,u])=>{const c=new Function('f','return '+u);let i=0;for(;i<s*60||(i<2400&&!c(__vh.F));i++){__auto();__run(1)}}",[skip,until]);roll(sec)
    cold(2.2,"f.a&&f.a.ph==='tell'&&f.a.t<.05",4.2)
    cold(3,"f.po>.62&&f.a&&f.a.ph==='tell'",3.4,"__vh.F.po=.55;")
    g.evaluate("__vh.walk(4)");g.evaluate("document.getElementById('sub').classList.remove('on');for(const q of __q)q[0]=q[0]");roll(1.6)
    cold(2,"f.p2&&f.a&&f.a.ph==='tell'",3.6,"__vh.F.hp=7;")
    cold(2,"f.fuel>=f.need-1",3.0,"__vh.F.hp=9;")
    P.stdin.close();P.wait();b.close()
