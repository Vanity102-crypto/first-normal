import json
s=open('/fnw/con/intro.js').read().replace('/*LOGO*/[]',json.dumps(json.load(open('/fnw/logo.json')),separators=(',',':')))
open('/fnw/fn/games/intro.js','w').write(s);print(len(s)//1024,'KB intro')
