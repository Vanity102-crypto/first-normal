"""measures every picture on every page. shown shape against real shape, unless it is cropped on purpose"""
import sys;from playwright.sync_api import sync_playwright as S
P=sys.argv[1].split(',');m='m' in sys.argv[2:]
JS='''()=>{const o=[];for(const i of document.querySelectorAll('img,video')){const w=i.naturalWidth||i.videoWidth,h=i.naturalHeight||i.videoHeight,r=[i.offsetWidth,i.offsetHeight];if(!w||!r[0]||!r[1])continue;const f=getComputedStyle(i).objectFit;if(f==='fill'){const a=w/h,b=r[0]/r[1];if(Math.abs(a/b-1)>.03&&r[0]>8)o.push('STRETCH '+(i.currentSrc||i.src).split('/').slice(-3).join('/')+' '+w+'x'+h+' -> '+r)}
if(!/svg/.test(i.currentSrc)&&r[0]>300&&w/(r[0]*Math.min(2,devicePixelRatio))<.62)o.push('SOFT '+(i.currentSrc||i.src).split('/').slice(-3).join('/')+' '+w+' shown '+r[0]);const q=i.getBoundingClientRect();let s=0,e=i;while(e=e.parentElement){const c=getComputedStyle(e);if(/auto|scroll|hidden|clip/.test(c.overflowX)&&e!==document.body){s=1;break}}if(!s&&(q.right>innerWidth+3||q.left<-3)&&getComputedStyle(i).position!=='fixed')o.push('OUT '+(i.currentSrc||i.src).split('/').slice(-3).join('/')+' '+Math.round(q.left)+' '+Math.round(q.right))}
if(document.documentElement.scrollWidth>innerWidth+1)o.push('WIDE '+document.documentElement.scrollWidth);return o}'''
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking'])
    for k in P:
        g=b.new_page(viewport={'width':390,'height':844} if m else {'width':1440,'height':900},is_mobile=m,has_touch=m);er=[];g.on('pageerror',lambda e:er.append(str(e)[:160]));g.on('response',lambda r:r.status>=400 and er.append(f'{r.status} {r.url[-70:]}'))
        g.goto('http://localhost:8201/'+k,wait_until='load');h=g.evaluate('document.documentElement.scrollHeight')
        for y in range(0,min(h,16000),800): g.evaluate(f'scrollTo(0,{y})');g.wait_for_timeout(60)
        g.wait_for_timeout(300);print(k or 'HOME',g.evaluate(JS),er,flush=True);g.close()
