from playwright.sync_api import sync_playwright as P;from PIL import Image
im=Image.new('RGB',(1800,1080),'#888')
def route(r):
    u=r.request.url
    if 'three@' in u: r.fulfill(path='/fnw/node_modules/three/build/'+u.split('/build/')[1],content_type='text/javascript')
    else: r.abort()
with P() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--mute-audio','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    g=b.new_page(viewport={'width':900,'height':540});g.route('**/*jsdelivr*/**',route);g.route('**/*googleapis*/**',route);g.on('pageerror',lambda e:print('so',e));g.goto('file:///fnw/so/index.html');g.wait_for_timeout(9000);g.screenshot(path='/tmp/a.png');im.paste(Image.open('/tmp/a.png').convert('RGB'),(0,0))
    g.keyboard.down('w');g.wait_for_timeout(5000);g.keyboard.up('w');g.wait_for_timeout(200);g.mouse.move(400,200);g.wait_for_timeout(5000);g.screenshot(path='/fnw/so/s2.png');im.paste(Image.open('/fnw/so/s2.png').convert('RGB'),(0,540))
    c=b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True);k=c.new_page();k.goto('http://localhost:8201/kemetropolis/play/');k.wait_for_timeout(2500);k.screenshot(path='/tmp/a.png');im.paste(Image.open('/tmp/a.png').convert('RGB').resize((580,268)),(910,0))
    c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);k=c.new_page();k.goto('http://localhost:8201/kemetropolis/play/');k.wait_for_timeout(2500);k.screenshot(path='/tmp/a.png');im.paste(Image.open('/tmp/a.png').convert('RGB').resize((250,541)),(1500,0))
    k=b.new_page(viewport={'width':1200,'height':750});k.goto('http://localhost:8201/fractal/play/');k.wait_for_timeout(2500);k.screenshot(path='/tmp/a.png');im.paste(Image.open('/tmp/a.png').convert('RGB').resize((580,362)),(910,290))
    k.goto('http://localhost:8201/flop-trot/play/');k.wait_for_timeout(2500);k.screenshot(path='/tmp/a.png');im.paste(Image.open('/tmp/a.png').convert('RGB').resize((580,362)),(910,660))
im.save('/tmp/x.png')
