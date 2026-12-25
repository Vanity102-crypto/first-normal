"""rebuild one game's play page with the intro, music, achievements. python3 con/one.py model-citizen"""
import sys;sys.path.insert(0,'/fnw/con');import re
src=open('/fnw/con/pack.py').read().split("if not os.path.exists(R+'copy-it-wrong/sw.js')")[0];exec(src)
for k in sys.argv[1:]:
    p=R+f'{k}/play/index.html';h=open(p,encoding='utf8').read();open(p,'w',encoding='utf8').write(ident(k,h));print(k,len(h)//1024,'KB')
