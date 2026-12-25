import sys,re;sys.path.insert(0,'/fnw/tr');from rec import R
J=re.search(r'def model.*?evaluate\("""(.*?)"""',open('/fnw/film.py').read(),16).group(1)
r=R('model-citizen','model-citizen/play/',w=960,h=600);r.js(J);r.live(1500);r.open('a');r.go(130);r.close()
for i in range(1,4):
    r.js("i=>{S.score=600;begin(i)}",i);r.js("()=>{for(let i=0;i<24;i++)step()}");r.live(900);r.open(f'room{i}');r.go(64);r.close()
r.end()
