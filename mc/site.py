import re,os,zipfile,base64,json,shutil,sys
sys.path.insert(0,'/fnw');from playwright.sync_api import sync_playwright as P;from PIL import Image
R='/fnw/fn/model-citizen/';U='https://vanity102-crypto.github.io/first-normal/model-citizen/'
for d in('img','download','fonts'):os.makedirs(R+d,exist_ok=True)
shutil.copy(R+'play/fonts/bagel.woff2',R+'fonts/display.woff2');shutil.copy(R+'play/fonts/rubik-500.woff2',R+'fonts/body.woff2')
b=lambda f:'data:font/woff2;base64,'+base64.b64encode(open(R+'play/fonts/'+f,'rb').read()).decode()
s=open(R+'play/index.html',encoding='utf8').read()
off=re.sub(r'url\(fonts/([\w-]+\.woff2)\)',lambda m:'url('+b(m.group(1))+')',s);off=re.sub(r'<link rel="(icon|apple-touch-icon|manifest)"[^>]*>','',off).replace('<a class="ln" href="../">About</a>','')
with P() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=br.new_page(viewport={'width':1280,'height':800})
    g.goto('http://localhost:8201/model-citizen/play/');g.wait_for_timeout(700)
    d=g.evaluate("""()=>{const c=document.createElement('canvas');c.width=c.height=512;const k=c.getContext('2d');k.fillStyle='#f7a6be';k.fillRect(0,0,512,512);thumb(k,70,560,{sc:4.6,f:1});thumb(k,442,560,{sc:4.6,f:-1});k.fillStyle='#f7a6be';thumb(k,256,625,{sc:6.7,f:1});return c.toDataURL()}""");open(R+'img/icon.png','wb').write(base64.b64decode(d.split(',')[1]))
z=zipfile.ZipFile(R+'download/model-citizen-offline.zip','w',zipfile.ZIP_DEFLATED);z.writestr('Model Citizen/Model Citizen.html',off);z.writestr('Model Citizen/READ ME.txt','Open Model Citizen.html in any browser. It works with no internet, except for playing with friends.\n\nMade by Callum, first normal\nhttps://vanity102-crypto.github.io/first-normal/\n');z.close()
desc="Everyone in this crowd is run by a tiny AI except you. It learns from how you walk, so whatever you do today is normal tomorrow."
t=open('/fnw/er/page.html',encoding='utf8').read()
t=re.sub(r'<h1 .*?</h1>','<h1>Model Citizen</h1>',t,flags=re.S).replace('extinction-run','model-citizen').replace('Extinction Run','Model Citizen')
t=re.sub(r'(<meta (?:name|property)="(?:og:)?description" content=")[^"]*',lambda m:m.group(1)+desc,t).replace('content="#fffdf6"','content="#f7a6be"').replace('<link rel="manifest" href="manifest.webmanifest">','')
t=re.sub(r':root\{[^}]*\}',':root{--bg:#f7a6be;--ink:#2a1630;--btn:#e8402f;--on:#fff;--paper:#fff4df;--pi:#2a1630;--acc:#e8402f;--band:#2b3fd6;--bi:#fff;--dw:400;color-scheme:only light}',t,count=1)
t=re.sub(r'<div class="say"><p>[^<]*',"<div class=\"say\"><p>Everyone in this room is run by one little brain. You're not. Don't let it notice.",t)
t=re.sub(r'<p class="lead">[^<]*',"<p class=\"lead\">The crowd is a real neural network. It's tiny, it runs in your browser, and after every shift it trains on how you walked. So walk in circles on Monday, and by Tuesday everybody's doing it.",t)
F=[('Act like it expects','When the light finds you, arrows show what the brain thinks you should do next. The further you are from that, the more it stares.'),('Teach it to be weird','After every shift you pick the next card. What it already knows is safe and pays less. What it has never seen pays more.'),('Find the people','Somebody in there is not run by the brain. Get close, look for the odd one, and point.')]
t=re.sub(r'<div class="facts">.*?</div></div>','<div class="facts">'+''.join(f'<div><h3>{a}</h3><p>{c}</p></div>' for a,c in F)+'</div>',t,flags=re.S)
C=['The lobby. Everyone in the light is getting judged, including its own thumbs.','What it learned, and nine thumbs doing it back to you.']
t=re.sub(r'<div class="pics.*?(?=<div class="how">)','<div class="pics n2">'+''.join(f'<figure><img src="img/{i+1}.jpg" width="1280" height="800" loading="lazy" alt=""><figcaption>{c}</figcaption></figure>' for i,c in enumerate(C))+'</div>',t,flags=re.S)
t=re.sub(r'<ul>.*?</ul>','<ul><li>Walk with the arrow keys, WASD, the mouse or your thumb</li><li>Stand still on a blue pad to leave a print</li><li>Do the card in the corner. Do it in the light and it pays, if you get out</li><li>Space, or tap, to point at somebody</li></ul>',t,count=1,flags=re.S)
t=t.replace('Phone, tablet or computer</dd>','Phone, tablet or computer, alone or with up to 5 friends by link</dd>').replace('In your own browser. Nothing is sent anywhere.','In your own browser. Friend rooms connect your devices to each other.')
kb=os.path.getsize(R+'download/model-citizen-offline.zip')//1024;t=re.sub(r'Download, \d+ KB',f'Download, {kb} KB',t);open('/fnw/mc/site.html','w',encoding='utf8').write(t);print(kb,'KB')
