"""opens every page at three widths. script errors, missing files, sideways scroll, pictures and buttons with no words.
python3 check/pages.py        ends with 1 if anything is wrong, so it can run by itself"""
import os,sys,asyncio;from playwright.async_api import async_playwright as S
R='/fnw/fn/';L=sorted(os.path.relpath(d,R).replace('.','',1) if d==R.rstrip('/') else os.path.relpath(d,R)+'/' for d,_,f in os.walk(R.rstrip('/')) if 'index.html' in f and '/.git' not in d)
T=[(u,w,h) for u in L for w,h in((1280,800),(390,844),(340,700))];bad=[]
JS="""()=>({w:document.documentElement.scrollWidth-innerWidth,t:!!document.title,a:[...document.images].filter(i=>!i.hasAttribute('alt')).length,n:[...document.querySelectorAll('button,a[href]')].filter(x=>x.offsetParent&&!(x.textContent||'').trim()&&!x.getAttribute('aria-label')&&!x.title&&!x.querySelector('img[alt]:not([alt=""]),svg[aria-label],[aria-label]')).length})"""
async def main():
    async with S() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);c=await b.new_context();await c.route('**/*.mp4',lambda r:r.abort())
        async def go():
            while T:
                u,w,h=T.pop(0);e=[];g=await c.new_page();g.on('pageerror',lambda x:e.append(str(x)[:160]));g.on('response',lambda r:r.status>399 and 'localhost' in r.url and e.append(f'{r.status} {r.url}'))
                try:
                    await g.set_viewport_size({'width':w,'height':h});await g.goto('http://localhost:8201/'+u,wait_until='domcontentloaded');await g.wait_for_timeout(700);o=await g.evaluate(JS)
                    if o['w']>1:e.append(f"{o['w']} px too wide")
                    if not o['t']:e.append('no title')
                    if o['a'] and '/play' not in u:e.append(f"{o['a']} pictures with no alt")
                    if o['n'] and '/play' not in u:e.append(f"{o['n']} buttons or links with no name")
                except Exception as x:
                    if 'navigat' not in str(x):e.append(str(x)[:100])
                if e:bad.append(u);print(w,'/'+u,sorted(set(e)),flush=True)
                await g.close()
        await asyncio.gather(*[go() for _ in range(4)]);await b.close()
asyncio.run(main());print(len(L),'pages at 3 widths,',len(bad),'problems');sys.exit(bool(bad))
