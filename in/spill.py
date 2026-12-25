import sys
from playwright.sync_api import sync_playwright as S
P=['','terminus/','proper-conduct/','kemetropolis/','model-citizen/','stillfall/','old-blood/','extinction-run/','flop-trot/','dept-of-buttons/','cartographers-table/','the-draw/','novares/','flyting/','fractal/','school/','spiral/','waterlogged/','copy-it-wrong/','visiting-hours/','slips/','player/?g=copy-it-wrong','player/?g=visiting-hours','posters/','jars/','poems/','one-line-world/','archive/','world.html','privacy/']
J="""()=>{const o=[],vw=document.documentElement.clientWidth;const clip=e=>{for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(s.overflowX!=='visible')return p}return null};
for(const e of document.body.querySelectorAll('*')){if(e.closest('svg')&&e.tagName!=='svg')continue;const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||s.position==='fixed')continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;if(s.clipPath.includes('inset(50%'))continue;const c=clip(e);
 if((r.right>vw+1.5||r.left<-1.5)&&!c&&e.tagName!=='CANVAS')o.push('OFF '+e.tagName+'.'+(e.className.baseVal??e.className).toString().slice(0,18)+' '+Math.round(r.left)+'-'+Math.round(r.right));
 if([...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&s.display!=='inline'){const g=document.createRange();g.selectNodeContents(e);const t=g.getBoundingClientRect();if(t.right>r.right+3||t.left<r.left-3)o.push('TEXT '+e.tagName+'.'+(e.className||'').toString().slice(0,18)+' "'+e.textContent.trim().slice(0,24)+'" +'+Math.round(Math.max(t.right-r.right,r.left-t.left)))}
 if(e.tagName==='IMG'&&e.complete&&!e.naturalWidth&&e.loading!=='lazy')o.push('BROKEN '+e.src)}
 return [document.documentElement.scrollWidth-vw,[...new Set(o)].slice(0,6)]}"""
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for w,h in((360,740),(820,1100),(1366,768),(1920,1080)):
        c=b.new_context(viewport={'width':w,'height':h},service_workers='block')
        for u in P:
            g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:90]));g.on('response',lambda r:er.append(f'{r.status} {r.url[-50:]}') if r.status>=400 and 'localhost' in r.url and 'ollama' not in r.url else None);g.goto('http://localhost:8201/'+u,wait_until='load');g.wait_for_timeout(250);v=g.evaluate(J)
            if v[0]>0 or v[1] or er: print(w,u or 'home',v,er)
            g.close()
        c.close()
print('done')
