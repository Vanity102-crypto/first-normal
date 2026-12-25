import base64,os,shutil
D='/fnw/fn/blot/';os.makedirs(D+'play',exist_ok=True);N='/fnw/bl/node_modules/@fontsource/';f=lambda n,p,w:f"@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(N+p,'rb').read()).decode()}) format('woff2')}}"
F=f('M','modak/files/modak-latin-400-normal.woff2',400)+''.join(f('F',f'familjen-grotesk/files/familjen-grotesk-latin-{w}-normal.woff2',w) for w in(600,700))
h=open('/fnw/bl/game.html').read().replace('/*FONTS*/',F).replace('/*CREATURE*/',open('/fnw/bl/creature.js').read())
open(D+'play/index.html','w').write(h);shutil.copy(N+'modak/files/modak-latin-400-normal.woff2','/fnw/fn/games/f/blot.woff2');shutil.copy('/fnw/bl/creature.js',D+'creature.js');print(len(h)//1024,'KB')
