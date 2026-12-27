# real keys: a held swing stops an attack, an early dodge holds, an old save still opens
from playwright.sync_api import sync_playwright as S
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':900,'height':600});g.on('pageerror',lambda e:print('ERR',e))
    g.add_init_script("window.requestAnimationFrame=()=>0;localStorage['fn.intro.visiting-hours']=1;localStorage['visiting.v1']=JSON.stringify({v:2,i:2,tools:['oil','bell'],won:{cold:1,hiccups:1},slow:1,show:1,falls:6})")
    g.goto('http://localhost:8201/visiting-hours/play/');g.wait_for_timeout(500);g.keyboard.press('Shift');g.mouse.click(5,5);g.wait_for_timeout(1500)
    print('old save',g.evaluate("[__vh.SV.v,__vh.SV.df,__vh.SV.i,__vh.SV.tools,document.querySelector('#card').innerText]"))
    J="n=>{for(let i=0;i<n;i++)__vh.tick(1/60)}"
    g.evaluate("__vh.fight('gout')")
    U="()=>{for(let i=0;i<900;i++){__vh.tick(1/60);const a=__vh.F.a;if(a&&a.real&&a.ph==='tell'&&a.t<.05)return a.real}}"
    k=g.evaluate(U);h=g.evaluate("__vh.F.hp");g.keyboard.down(' ');g.evaluate(J,33);g.keyboard.up(' ');print('held swing',k,h,'->',g.evaluate("[__vh.F.hp,__vh.F.a&&__vh.F.a.cx]"));l=g.evaluate("__vh.F.lights");g.evaluate(J,20);print('lights',l,g.evaluate("__vh.F.lights"))
    g.evaluate("__vh.SV.tools=[];__vh.fight('gout')")
    k=g.evaluate(U);l=g.evaluate("__vh.F.lights");g.keyboard.press({'L':'ArrowRight','R':'ArrowLeft','H':'ArrowDown','D':'ArrowLeft'}[k]);g.evaluate("()=>{for(let i=0;i<300;i++){__vh.tick(1/60);if(__vh.F.a&&__vh.F.a.hit)break}}");print('early dodge',k,l,g.evaluate("[__vh.F.lights,__vh.F.dodged]"))
    b.close()
