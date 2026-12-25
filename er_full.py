from playwright.sync_api import sync_playwright as P
import random;random.seed(11)
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1280,'height':800});er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]))
    g.goto('http://localhost:8201/extinction-run/play/');g.wait_for_timeout(800);st={};br=0
    for i in range(900):
        A=g.evaluate("[...document.querySelectorAll('[data-act]')].filter(e=>e.offsetParent&&!e.disabled).map(e=>e.dataset.act)")
        if 'again' in A: print('END',i,A);g.wait_for_timeout(2500);g.screenshot(path='/fnw/er/end.png');break
        if g.evaluate("!document.getElementById('cine').hidden"):
            g.evaluate("(document.querySelector('#cAfter button')||document.getElementById('cSkip')||{click(){}}).click()");g.wait_for_timeout(500);n=st.get('c',0)+1;st['c']=n;continue
        if 'brace' in A: a='brace';print(i,'disaster')
        else:
            B=[a for a in A if a not in('mute','menu','index','supplies','board','abandon','back','home','toplan') and not a.startswith(('inspect','narr','mfreeze'))]
            if not B: g.wait_for_timeout(300);continue
            if i%40==0: print(i,B[:6])
            a=next(x for x in B if x.startswith('pick')) if any(x.startswith('pick') for x in B) and not st.get('p') else 'newgame' if 'newgame' in B else 'plan:quiz' if 0 else 'tostarter' if 'tostarter' in B else 'begin' if 'begin' in B else 'pick' if 0 else random.choice([x for x in B if not x.startswith(('plan','chap'))] or B)
        if a.startswith('pick'): st['p']=1
        g.evaluate("a=>{const e=[...document.querySelectorAll('[data-act]')].find(e=>e.dataset.act===a&&e.offsetParent);e&&e.click()}",a);g.wait_for_timeout(120)
    print(er,'cutscene steps',st.get('c'),g.evaluate("document.body.innerText.slice(0,300)"))
