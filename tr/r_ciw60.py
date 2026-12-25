import sys,math,json;sys.path[:0]=['/fnw/tr','/fnw/po'];from rec import R
src=open('/fnw/ciw/pics.py').read();exec(src[src.index('def slip'):src.index('HDL=None')]);HD_=[l for l in open('/fnw/po/CI.py') if l.startswith('HD_=')][0].split("'")[1]
r=R('copy-it-wrong','copy-it-wrong/play/',w=960,h=600);mode=lambda:r.js('__ciw.s.mode');A={}
r.js("__clk.hold(1)");r.js("Math.random=()=>.5");r.js("__ciw.set(1)")
for _ in range(60):
    r.js("(()=>{let a=%d;Math.random=()=>{a=(a*16807+11)%%2147483647;return a/2147483647}})()"%(_*7919+5));r.click('^(Show|Again|Start)','#go')
    r.skip(1)
    if r.js('__ciw.s.what')=='sheep':break
    r.g.reload();r.g.wait_for_timeout(500);r.js("__clk.hold(1)")
print('what',r.js('__ciw.s.what'),_);HDL=r.js('d=>__ciw.samp(d)',HD_)
for c in range(5):
    r.open(f'r{c}');n=0
    while mode()!='draw' and n<140: r.go(1);n+=1
    a=r.n/60;d=slip(r.js('__ciw.s.src'),[1.5,1.3,1.6,.7,1.2][c],c*1.3+.6)+(HDL if c==3 else [])
    T_=sum(map(len,d));fr=130 if c<2 else 100;done=[];st=T_/fr
    for l in d:
        q=0
        while q<len(l):
            q=min(len(l),q+st);r.js('d=>__ciw.put(d)',done+[l[:max(1,round(q))]]);r.js("()=>__clk.step(1000/60,1)");r.shot();r.t=r.n/60
        done.append(l)
    r.js('d=>__ciw.put(d)',done);r.go(4);b=r.n/60;r.js("document.querySelector('#bt .go').click()");r.go(50);A[c]=(round(a,2),round(b,2),round(r.n/60,2));r.close();r.js("document.querySelector('#bt .go')?.click()");r.skip(1)
r.open('end');r.go(12);r.js("(()=>{const e=document.querySelector('#nm');if(e){e.value='two sheep';e.dispatchEvent(new Event('input',{bubbles:true}))}})()");r.go(60);r.close();json.dump(A,open('/fnw/tr/ciw.json','w'));print(A);r.end()
