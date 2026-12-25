import io,sys;from playwright.sync_api import sync_playwright as S;from PIL import Image
K=sys.argv[1].split(',');m='m' in sys.argv[2:]
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);o=[]
    for k in K:
        g=b.new_page(viewport={'width':390 if m else 1440,'height':844 if m else 900},is_mobile=m,has_touch=m);er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));g.goto('http://localhost:8201/'+k,wait_until='load');g.wait_for_timeout(700)
        h=g.evaluate('document.documentElement.scrollHeight')
        for y in range(0,min(h,20000),700): g.evaluate(f'scrollTo(0,{y})');g.wait_for_timeout(70)
        g.evaluate('scrollTo(0,0)');g.wait_for_timeout(300);i=Image.open(io.BytesIO(g.screenshot(full_page=True))).convert('RGB');w=190 if m else 470;o.append(i.resize((w,round(i.height*w/i.width))));print(k,h,er);g.close()
    W=sum(x.width+6 for x in o);H=min(2600,max(x.height for x in o));z=Image.new('RGB',(W,H),'#777');x=0
    for i in o: z.paste(i,(x,0));x+=i.width+6
    z.save('/tmp/full.png')
