"""the crayon name, and the icon"""
import sys;sys.path.insert(0,'/fnw/po');from P import KIDJS
from playwright.sync_api import sync_playwright as S;from PIL import Image;import base64,io
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);g=b.new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:8201/privacy/')
    def go(w,h,k,body):
        d=g.evaluate("([w,h,k,src])=>{const c=document.createElement('canvas');c.width=w*k;c.height=h*k;const x=c.getContext('2d');x.scale(k,k);new Function('g','W','H','const {sin,cos,PI,abs,min,max,hypot,floor,sqrt}=Math;'+src)(x,w,h);return c.toDataURL()}",[w,h,k,KIDJS+body]);return Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGBA')
    a=go(1200,560,1,"Kid.init(g,W,H);Kid.seed(12);Kid.word('EXTINCTION',40,250,190,C.red,26,{sq:i=>SQ[i],twice:1,sp:.17});Kid.word('RUN',44,500,190,C.blu,29,{twice:1,sp:.22});");a=a.crop(a.getchannel('A').getbbox());print(a.size);a.thumbnail((900,900));a.save('/fnw/fn/extinction-run/img/logo.webp',quality=90);L=a
    i=go(1024,1024,1,"g.fillStyle='#fffdf4';g.fillRect(0,0,W,H);g.strokeStyle='#a9cdea';g.lineWidth=5;for(let y=96;y<H;y+=116){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}Kid.init(g,W,H,1.5);Kid.seed(9);rex(400,1010,1.42,{up:1});rock(838,196,122,-.72,2.4)").convert('RGB');i.save('/fnw/ic2/er.png');i.resize((512,512),1).save('/fnw/fn/extinction-run/img/icon.png')
o=Image.new('RGB',(1500,600),'#ddd');o.paste(L,(0,0),L);o.paste(i.resize((500,500)),(920,0));o.paste(i.resize((64,64)),(920,520));o.save('/tmp/zz.png')
