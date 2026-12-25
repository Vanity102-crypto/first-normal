import base64,os
FS='/fnw/node_modules/@fontsource/';D='/fnw/pc2/'
f=lambda n,p,w:f"@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(f'{FS}{p}/files/{p}-latin-{w}-normal.woff2','rb').read()).decode()}) format('woff2')}}"
s=open(D+'game.html').read()
for a,b in (('/*FONTS*/',f('Dot','dotgothic16',400)+f('Jo','jost',400)+f('Jo','jost',600)),('/*DOLL*/',open(D+'doll.js').read()),('/*DATA*/',open(D+'data.js').read()),('/*GAME*/',open(D+'game.js').read().replace('/*NIGHT*/',open(D+'night.js').read()).replace('/*BOSS*/',open(D+'boss.js').read()).replace('/*HANDS*/',open(D+'hands.js').read()))): s=s.replace(a,b)
os.makedirs('/fnw/fn/proper-conduct/play',exist_ok=True);open('/fnw/fn/proper-conduct/play/index.html','w').write(s);print(len(s)//1024,'KB')
