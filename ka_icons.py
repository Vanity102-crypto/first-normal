from keyart import *
from playwright.sync_api import sync_playwright as P_;from PIL import Image
K=[k for k in BG if icon(k)[1]]
with P_() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':512,'height':512})
    im=Image.new('RGB',(1840,700),'#777')
    for i,k in enumerate(K):
        c,s=icon(k);t=svg(R(0,0,240,240,c)+s,240,240,'0 0 240 240');open(f'ka/{k}.svg','w').write(t);g.set_content('<style>*{margin:0}svg{width:512px;height:512px}</style>'+t);g.screenshot(path=f'ka/{k}.png');a=Image.open(f'ka/{k}.png').convert('RGB')
        x,y=i%7*262+6,i//7*345+6;im.paste(a.resize((230,230),1),(x,y));im.paste(a.resize((64,64),1),(x,y+240));im.paste(a.resize((32,32),1),(x+76,y+240));im.paste(a.resize((16,16),1),(x+120,y+240))
    im.save('/tmp/x.png')
