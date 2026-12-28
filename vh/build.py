import base64,os
A='/fnw/node_modules/@fontsource/';b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
f=f"@font-face{{font-family:Fell;src:url(data:font/woff2;base64,{b(A+'im-fell-dw-pica/files/im-fell-dw-pica-latin-400-normal.woff2')})}}@font-face{{font-family:FellSC;src:url(data:font/woff2;base64,{b(A+'im-fell-double-pica-sc/files/im-fell-double-pica-sc-latin-400-normal.woff2')})}}"
j='\n'.join(open('/fnw/vh/'+x).read() for x in('eng.js','boss.js','feel.js','game.js'));h=open('/fnw/vh/game.html').read().replace('/*FONTS*/',f).replace('/*GAME*/',j)
os.makedirs('/fnw/fn/visiting-hours/play',exist_ok=True);os.makedirs('/fnw/fn/visiting-hours/img',exist_ok=True);open('/fnw/fn/visiting-hours/play/index.html','w').write(h);print(len(h)//1024,'KB')
