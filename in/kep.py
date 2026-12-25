from playwright.sync_api import sync_playwright as S
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-background-networking']);g=b.new_page(viewport={'width':1500,'height':420});g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:8201/privacy/')
    s=open('/fnw/fn/kemetropolis/play/index.html').read();i=s.index("Art.kep = function (");j=s.index("Art.sunBall = function (")
    g.set_content('<body style="margin:0"><canvas id=c width=300 height=84 style="width:1500px;image-rendering:pixelated"></canvas>')
    g.evaluate("""src=>{const C={OUT:'#120b1c',GREEN:'#7ddc4a',GREEN2:'#3f9a35',WHITE:'#fff',CYAN:'#5fe0ff'},Art={},x=c.getContext('2d');eval(src);x.fillStyle='#d9854a';x.fillRect(0,0,300,84);const cv={rect(c,X,Y,w,h,q){x.fillStyle=q;x.fillRect(Math.floor(X),Math.floor(Y),w,h)},circle(c,X,Y,r,q){x.fillStyle=q;for(let y=-r;y<=r;y++){const w=Math.floor(Math.sqrt(r*r-y*y+r*.8));x.fillRect(X-w,Y+y,w*2+1,1)}}};
     [.2,.6,3.72,6.6,6.75,8.4,2.2].forEach((t,i)=>Art.kep(cv,20+i*40,32,t,i%2?-1:1,false));[.05,.16,.3,.5,.62,.8,.9].forEach((t,i)=>Art.kep(cv,20+i*40,70,t,i%2?-1:1,true))}""",s[i:j]);g.screenshot(path='/tmp/kp.png')
