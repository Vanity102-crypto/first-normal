"""Over Here. one page, fonts folded in. art/ is drawn by the game itself, node oh/test/art.mjs"""
import base64,os,shutil,json
from PIL import Image
S='/fnw/oh/';D='/fnw/fn/over-here/'
for d in('play','img','download'):os.makedirs(D+d,exist_ok=True)
h=open(S+'index.html',encoding='utf8').read()
for w in('900','400'):h=h.replace(f'fonts/cut-{w}.woff2','data:font/woff2;base64,'+base64.b64encode(open(S+f'fonts/cut-{w}.woff2','rb').read()).decode())
h=h.replace('<script src="game.js"></script>','<script>'+open(S+'game.js',encoding='utf8').read()+'</script>')
h=h.replace('</head>','<link rel="manifest" href="../manifest.webmanifest"><link rel="apple-touch-icon" href="../img/icon.png">\n</head>',1)
open(D+'play/index.html','w',encoding='utf8').write(h);shutil.copy(S+'fonts/cut-900.woff2','/fnw/fn/games/f/over-here.woff2');shutil.copy(S+'fonts/LICENSE.txt','/fnw/fn/games/f/over-here-LICENSE.txt')
Image.open(S+'art/icon.png').convert('RGB').save(D+'img/icon.png',optimize=True)
for f in('night','day'):Image.open(S+f'art/{f}.png').convert('RGB').save(D+f'img/{f}.webp',quality=84,method=5)
if not os.path.exists(D+'sw.js'):
    s=open('/fnw/fn/terminus/sw.js').read();open(D+'sw.js','w').write(s.replace('terminus','over-here'));shutil.copy('/fnw/fn/terminus/manifest.webmanifest',D)
print(len(h)//1024,'KB')
