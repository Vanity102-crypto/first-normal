from playwright.sync_api import sync_playwright as S
from PIL import Image
import re
src=open('/fnw/fn/dept-of-buttons/play/index.html').read()
D=open('/fnw/dil.txt').read();arts=[(l.split('|')[0][2:].strip(),l.split('|')[3].strip()) for l in D.split('\n') if l.startswith('> ')]
print(len(arts),re.findall(r'const COL=\{[^}]*\}',src)[0][:400]);print(re.findall(r'PLACE=\{[^=]*?(\w+)\(t\)|(\w+):t=>',src)[:20])
i=src.rindex('}',0,src.rindex('</script>',0,src.rindex('serviceWorker')) if 'serviceWorker' in src else len(src))
p2=src.replace('function scene(str,t){','window.__s=scene;window.__AC=typeof AC!="undefined"?AC:null;function scene(str,t){',1)
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':800,'height':600});er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.route('**/dept-of-buttons/play/',lambda r:r.fulfill(body=p2,content_type='text/html'));g.goto('http://localhost:8201/dept-of-buttons/play/');g.wait_for_timeout(900)
    print(g.evaluate("typeof __s"),er)
    bad=g.evaluate("""A=>{const o=[];for(const[n,a]of A){try{__s(a,1)}catch(e){o.push([n,String(e).slice(0,100)])}for(const x of a.split(';').slice(1)){const w=x.trim().split(' ')[0];if(!/^["#]/.test(w)&&window.__AC&&!(w in __AC))o.push([n,'no '+w])}}return o}""",arts);print(bad,g.evaluate('window.__AC?Object.keys(__AC).length:0'))
    g.evaluate("for(let i=0;i<0;i++);window.__go=(a)=>{const c=document.querySelector('canvas');const f=()=>{__s(a,performance.now()/1000)};f();return c.toDataURL('image/jpeg',.8)};0")
    import base64,io
    c=Image.new('RGB',(1920,1300))
    for n,(t,a) in enumerate(arts[:48]):
        d=g.evaluate('a=>__go(a)',a);im=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1])));im=im.resize((236,int(im.height*236/im.width)));c.paste(im,((n%8)*240,(n//8)*(im.height+4)))
    print(im.size);c.save('/tmp/z.png')
