import base64,os,json
FS='/fnw/node_modules/@fontsource/';D='/fnw/owl/'
f=lambda n,p,w:f"@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(f'{FS}{p}/files/{p}-latin-{w}-normal.woff2','rb').read()).decode()}) format('woff2')}}"
s=open(D+'game.html').read()
for a,b in (('/*FONTS*/',f('Alf','alfa-slab-one',400)+f('Al','alegreya',500)+f('Al','alegreya',700)),('/*ART*/',open(D+'art.js').read()),('/*GAME*/',open(D+'game.js').read()),("/*MARKD*/''",json.dumps(json.load(open('/fnw/mark.json'))['d']))): assert a in s,a;s=s.replace(a,b)
os.makedirs('/fnw/fn/terminus/play',exist_ok=True);open('/fnw/fn/terminus/play/index.html','w').write(s);print(len(s)//1024,'KB')
