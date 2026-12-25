# Record any page on a clock I hold. rec(k,url) -> R with .live(ms) .go(n) .skip(n) ; clips land in tr/c/<k>_<name>.mp4
import subprocess,os,time,json,base64
from playwright.sync_api import sync_playwright
B='http://localhost:8201/'
CLK=r"""(()=>{if(window.__clk)return;const RD=Date,rp=performance.now.bind(performance),raf=window.requestAnimationFrame.bind(window),t0=RD.now(),p0=rp();let T=p0,id=1,Q=new Map(),A=new Map(),man=0,last=rp();
const D=class extends RD{constructor(...a){a.length?super(...a):super(t0+T-p0)}static now(){return t0+T-p0}};window.Date=D;performance.now=()=>T;
window.setTimeout=(f,d=0,...a)=>{const k=id++;Q.set(k,{t:T+Math.max(0,+d||0),f,a});return k};window.setInterval=(f,d=0,...a)=>{const k=id++;d=Math.max(4,+d||4);Q.set(k,{t:T+d,f,a,d});return k};
window.clearTimeout=window.clearInterval=k=>{Q.delete(k)};window.requestAnimationFrame=f=>{const k=id++;A.set(k,f);return k};window.cancelAnimationFrame=k=>{A.delete(k)};
const run=f=>{try{typeof f==='function'?f():(0,eval)(f)}catch(e){console.error(e)}};
const tick=dt=>{const end=T+dt;for(let n=0;n<4000;n++){let b=null,bk;for(const[k,q]of Q)if(q.t<=end&&(!b||q.t<b.t)){b=q;bk=k}if(!b)break;T=Math.max(T,b.t);if(b.d)b.t+=b.d;else Q.delete(bk);run(()=>typeof b.f==='function'?b.f(...b.a):(0,eval)(b.f))}T=end;const L=[...A.values()];A.clear();for(const f of L)run(()=>f(T))};
const anim=dt=>{for(const a of document.getAnimations({subtree:true})){try{if(!a.__m){a.__m=1;a.pause()}const e=a.effect.getComputedTiming().endTime,c=(+a.currentTime||0)+dt;if(c>=e)a.finish();else a.currentTime=c}catch(e){}}};
const live=()=>{const n=rp();if(!man)tick(Math.min(60,n-last));last=n;raf(live)};raf(live);
window.__clk={hold(v=1){man=v},step(dt,k=1){man=1;for(let i=0;i<k;i++){anim(dt/k);tick(dt/k)}}}})()"""
def pipe(o,fps=60): return subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',str(fps),'-i','-','-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2','-c:v','libx264','-preset','ultrafast','-crf','12','-pix_fmt','yuv420p',o],stdin=subprocess.PIPE)
class R:
    def __init__(s,k,url,w=1280,h=800,init='',gl=False,dsf=0,touch=False):
        dsf=max(dsf,1920/w)
        s.k=k;s.pw=sync_playwright().start();s.b=s.pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--mute-audio']+(['--use-angle=swiftshader','--enable-unsafe-swiftshader'] if gl else []))
        s.c=s.b.new_context(viewport={'width':w,'height':h},service_workers='block',device_scale_factor=dsf,has_touch=touch);s.c.add_init_script(CLK);s.c.add_init_script('window.FNQUIET=1');s.c.add_init_script("try{for(const k of %s)sessionStorage['fn.intro.'+k]=localStorage['fn.intro.'+k]=1}catch(e){}"%json.dumps([k]))
        if init:s.c.add_init_script(init)
        s.g=s.c.new_page();s.g.set_default_timeout(120000);s.g.on('pageerror',lambda e:print('  ERR',k,str(e)[:160]));s.g.goto(B+url);s.g.wait_for_timeout(1800);s.css('#fn-logo,.fnm,.fnp,#fnm,#fnp,.fn-player,[data-fn]{visibility:hidden!important}');s.F=None;s.fps=24;s.out=60;s.cd=s.c.new_cdp_session(s.g)
    def js(s,c,a=None):
        try:return s.g.evaluate(c,a)
        except Exception as e:print('  js',s.k,str(e)[:160])
    def css(s,c): s.g.add_style_tag(content=c)
    def click(s,t,sel='button,a,[role=button]'): return s.js("([t,s])=>{const b=[...document.querySelectorAll(s)].filter(e=>e.offsetParent&&!e.disabled).find(e=>new RegExp(t,'i').test(e.textContent.trim()));if(b)b.click();return !!b}",[t,sel])
    def live(s,ms): s.js("__clk.hold(0)");s.g.wait_for_timeout(ms);s.js("__clk.hold(1)")
    def skip(s,n,k=1):
        s.js("([n,k,d])=>{for(let i=0;i<n;i++)__clk.step(d,k)}",[n,k,1000/s.fps])
    def open(s,name):
        # the scripts still count in 24ths of a second. what gets filmed is 60 a second
        os.makedirs('/fnw/tr/c60',exist_ok=True);s.n=0;s.t=0.;s.nm=name;s.t0=time.time();s.F=pipe(f'/fnw/tr/c60/{s.k}_{name}.mp4')
    def shot(s): s.F.stdin.write(base64.b64decode(s.cd.send('Page.captureScreenshot',{'format':'jpeg','quality':94,'optimizeForSpeed':True})['data']));s.n+=1
    def go(s,n,sp=1,each=None,k=1,smooth=False):
        for i in range(n):
            if each and not smooth: each(i)
            s.t+=1/s.fps
            while (s.n+1)/s.out<=s.t+1e-6:
                if each and smooth: each(i+1-(s.t-(s.n+1)/s.out)*s.fps)
                s.js("([d,k])=>__clk.step(d,k)",[1000/s.out*sp,k]);s.shot()
    def close(s): s.F.stdin.close();s.F.wait();print(s.k,s.nm,round(s.n/s.out,1),'s, took',round(time.time()-s.t0),flush=True)
    def end(s): s.b.close();s.pw.stop()
