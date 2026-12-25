import base64,json,os
A='/fnw/node_modules/@fontsource/';b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
f=f"@font-face{{font-family:Hand;src:url(data:font/woff2;base64,{b(A+'patrick-hand/files/patrick-hand-latin-400-normal.woff2')})}}@font-face{{font-family:Big;src:url(data:font/woff2;base64,{b(A+'reenie-beanie/files/reenie-beanie-latin-400-normal.woff2')})}}"
j=open('/fnw/ciw/game.js').read().replace('/*LOGO*/[]',json.dumps(json.load(open('/fnw/logo.json'))))
h=open('/fnw/ciw/game.html').read().replace('/*FONTS*/',f).replace('/*GAME*/',j);open('/fnw/fn/copy-it-wrong/play/index.html','w').write(h);print(len(h)//1024,'KB')
