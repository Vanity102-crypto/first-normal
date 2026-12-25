import json,base64,os
FS='/fnw/node_modules/@fontsource/'
f=lambda n,p,w:f"@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(f'{FS}{p}/files/{p}-latin-{w}-normal.woff2','rb').read()).decode()}) format('woff2')}}"
g=json.load(open('/fnw/pc/gl.json'))
SEAL='<rect x="0" y="0" width="64" height="108" fill="#fdf6e6"/>'+''.join(f'<path transform="translate(8 {47+i*49}) scale(.048 -.048)" d="{g[c]}" fill="#c8321f"/>' for i,c in enumerate('礼花') if c in g)
s=open('/fnw/pc/game.html').read().replace('/*FONTS*/',f('Dot','dotgothic16',400)+f('Jo','jost',400)+f('Jo','jost',600)).replace('/*SEAL*/',SEAL)
os.makedirs('/fnw/fn/proper-conduct/play',exist_ok=True);open('/fnw/fn/proper-conduct/play/index.html','w').write(s);print(len(s)//1024,'KB')
