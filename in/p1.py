s=open('/fnw/po/W.py').read()
def r(a,b):
    global s
    assert a in s,a[:50];s=s.replace(a,b)
r("dict(la=78,lb=-60,ra=-40,rb=64,h=-6,b=2)","dict(la=86,lb=-8,ra=-40,rb=64,h=-6,b=2)")
r("puppet(1010,455,1.5,640)","puppet(905,560,1.5,790)")
r("M{cx+(px-50)*s*0+hx} {ty}L","M{cx+hx*.12} {ty}L")
r("""separators=(',',':'))+\"\"\"g.fillStyle='#0b4f4c'""","""separators=(',',':'))+\"\"\";g.fillStyle='#0b4f4c'""")
r("left:300px;top:-420px;width:1640px","left:300px;top:-420px;width:1800px")
r("right:60px;top:-90px;width:1000px","right:90px;top:14px;width:940px")
r('g.translate(60,560);g.scale(.84,.84)")','g.translate(-60,430);g.scale(1,1)").replace("1392+sin","1130+sin").replace("1376+cos","1114+cos")')
r("""_er=_er[_er.index('const cr='):_er.index("</script>")-len("})()")]""","""_er=_er[_er.index('const cr='):_er.index("</script>")-len("})()")];_er=re.sub(r"cr\\(\\[\\[170,1370\\].*?\\n",'\\n',_er,count=1)""")
open('/fnw/po/W.py','w').write(s+"\nexec(open('/fnw/po/B2.py').read())\n")
p=open('/fnw/po/rasw.py').read();p=p.replace('beast(0,900,190,26','beast(0,615,-86,20.6');open('/fnw/po/rasw.py','w').write(p)
q=open('/fnw/po/R.py').read();q=q.replace("bg,h=P.D[k];","bg,h=P.fix(k,*P.D[k]);");open('/fnw/po/R.py','w').write(q)
t=open('/fnw/po/P.py').read()
def u(a,b):
    global t
    assert a in t,a[:60];t=t.replace(a,b)
u('position:absolute;right:44px;top:44px;','position:absolute;right:21px;bottom:13px;')
u("for(let i=1;i<18;i++){const y=46+i*96;for(const x of[46,1154])","for(let i=1;i<18;i++){const y=46+i*96;for(const x of i>16?[46]:[46,1154])")
u("${1200-x} 1754) rotate(180)","${i?1200-x:-90} 1754) rotate(180)")
u("right:70px;bottom:70px;font:400 44px/1.15 J","right:48px;bottom:130px;font:400 44px/1.15 J");u("right:60px;bottom:58px;width:250px","right:48px;bottom:126px;width:250px")
a=t.index('<div style="position:relative;width:70px;height:72px">');b=t.index('</div>',a)+6;c=t.index('</div></div></div>',b)
t=t[:a]+'<div style="font:400 38px/1.1 smy;color:#1b120d;text-align:center">Every night until<br>somebody cries</div><div style="width:120px">'+t[c:]
t+='''
import re as _re
def fix(k,bg,h):# the mark goes in one place, bottom right, one size
    pat=r'<svg style="position:absolute;left:[-\\d.]+px;top:[-\\d.]+px" width="[\\d.]+" height="[\\d.]+" viewBox="0 0 37 38" shape-rendering="crispEdges"><path fill="([^"]+)" d="[^"]+"/></svg>'
    m=_re.findall(pat,h);h=_re.sub(pat,'',h);c={'flyting':'#a3271f','one-line-world':'#f4efe2','cartographers-table':'#fff6dc','fractal':'#c6ff3d'}.get(k) or (m[0] if m else '#fff')
    return bg,h+'<div style="position:absolute;z-index:9;inset:0">'+mark(*((1040,1664) if k=='flyting' else (1096,1698)),56,c)+'</div>'
'''
open('/fnw/po/P.py','w').write(t)
v=open('/fnw/po/RW.py').read();v=v.replace("bg,x=D[k];","bg,x=D[k]\n        if o=='out2': x+='<div style=\"position:absolute;z-index:9;inset:0\">'+P.mark(1096,1698,56,M.MC[k])+'</div>'\n        ");open('/fnw/po/RW.py','w').write(v)
c=open('/fnw/po/ras.py').read().replace('X,Y=1010,1600','X,Y=1010,1500');open('/fnw/po/ras.py','w').write(c)
