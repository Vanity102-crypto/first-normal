import io;from playwright.sync_api import sync_playwright as S;from PIL import Image
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);g=b.new_page(viewport={'width':760,'height':620});g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.add_init_script("localStorage['fn.intro.fractal']=1");g.route('**/game.js*',lambda r:r.fulfill(content_type='text/javascript',body=open('/fnw/fn/fractal/play/game.js').read().replace("function gen(seed,","window.X=s=>eval(s);function gen(seed,",1)));g.goto('http://localhost:8201/fractal/play/');g.wait_for_timeout(2000);L=[]
    for bi in ('arid','temperate','boreal','amethyst','volcanic','fungal'):
        g.evaluate("""b=>X(`closeMenu();force='${b}';gen('seed'+force,{st:6,md:'run'});if(!map.T)throw Error(Object.keys(map)+' '+(force));t0=performance.now();raid.gone=true;for(let k=0;k<9;k++){const c=map.T.map((t,i)=>i).find(claimable);if(c!=null)owned.add(c)}redraw();strain=0;trT=performance.now()+100`)""",bi);g.wait_for_timeout(700);a=g.evaluate("X('[trPh,soon.size,shut.size]')");
        if bi in('boreal','fungal'):pass
        else:g.wait_for_timeout(1500)
        print(bi,a,g.evaluate("X('[trPh,soon.size,shut.size,cleared,document.querySelector(\"#menu\").hidden]')"));L.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((507,413)))
    o=Image.new('RGB',(1530,830))
    for i,m in enumerate(L):o.paste(m,(i%3*510,i//3*415))
    o.save('/tmp/fr.png')
