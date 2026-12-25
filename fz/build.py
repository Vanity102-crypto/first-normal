import base64,json,os,shutil
D='/fnw/fn/from-zero/';os.makedirs(D+'play',exist_ok=True);os.makedirs(D+'img',exist_ok=True)
N='/fnw/fz/node_modules/@fontsource/';f=lambda n,p,w:f"@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(N+p,'rb').read()).decode()}) format('woff2')}}"
F=''.join(f('C',f'ibm-plex-sans-condensed/files/ibm-plex-sans-condensed-latin-{w}-normal.woff2',w) for w in(500,700))+f('S','ibm-plex-serif/files/ibm-plex-serif-latin-500-normal.woff2',500)
h=open('/fnw/fz/game.html').read().replace('/*FONTS*/',F).replace('/*DATA*/',json.dumps((lambda d:{**d,'Q':d['Q']+__import__('runpy').run_path('/fnw/fz/more.py')['OUT']})(json.load(open('/fnw/fz/q.json'))),ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
open(D+'play/index.html','w').write(h);shutil.copy(N+'ibm-plex-sans-condensed/files/ibm-plex-sans-condensed-latin-700-normal.woff2','/fnw/fn/games/f/from-zero.woff2');print(len(h)//1024,'KB')
