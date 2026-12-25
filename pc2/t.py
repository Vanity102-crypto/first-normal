from playwright.sync_api import sync_playwright as S
with S() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1500,'height':900})
    g.set_content('<body style="margin:0;background:#efe6d2"></body>');g.add_script_tag(path='/fnw/pc2/doll.js')
    g.evaluate("document.body.innerHTML='<svg width=1500 height=900><g transform=\"translate(330 400) scale(1.85)\">'+Doll.figure()+'</g><g transform=\"translate(960 300) scale(1)\">'+Doll.figure({la:60,lb:50,ra:-120,rb:-30,h:-8,b:6,ll:10,rl:-14})+'</g><rect x=1150 width=350 height=900 fill=\"#33524c\"/><g transform=\"translate(1330 300) scale(.8)\">'+Doll.figure({},'#c4271b','#f4ead6')+'</g><g transform=\"translate(1330 700) scale(.35)\">'+Doll.figure({},'#c4271b','#f4ead6')+'</g></svg>'")
    g.screenshot(path='/tmp/d.png')
