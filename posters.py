import os,re,sys,html
from keyart import *
exec(open('/fnw/storedata.py').read())
import base64,json
from opts import arch,beast,star,pere
import keyart as KA
svg=KA.svg;P=KA.P;G=KA.G
uri=lambda f:'data:image/png;base64,'+base64.b64encode(open('/fnw/'+f,'rb').read()).decode()
LH=json.load(open('/fnw/pc/lihua.json'));IMG=lambda f,x,y,w,h,q='':f'<image href="{uri(f)}" x="{x}" y="{y}" width="{w}" height="{h}" preserveAspectRatio="xMidYMid slice" {q}/>'
ARROW=lambda x,y,s,c='#e0a93a':f'<path transform="translate({x} {y}) scale({s})" d="M5 3 49 27 29 31 21 50Z" fill="{c}" stroke="#1d1a1a" stroke-width="4" stroke-linejoin="round"/>'
BG.update({'proper-conduct':'#c8321f','paradollia':'#ffffff','novares':'#c99a62'})
def gate(cx,top,h): return KA.R(cx-330,top,660,h,'#f0ab2a')+''.join(KA.R(cx-330+i*110*1.2,top-54,66,56,'#f0ab2a') for i in range(6))[:0]+''.join(KA.R(cx-330+i*148.5,top-54,66,56,'#f0ab2a') for i in range(5))
def beasts(xs,y,s): return ''.join(arch(x,y,200*s,330*s,'#f0ab2a')+arch(x+14*s,y+14*s,172*s,316*s,'#1f9a93')+beast(i,x+-4*s,y+44*s,3.4*s,'#fff6e0','#14211d') for i,x in enumerate(xs))
def rich(k,W,H):
    t=H>W
    if k=='kemetropolis': return (KA.R(0,1400,W,400,'#e0a858')+IMG('ka/p/bg-kem-tall.png',0,-280,W,H,'style="image-rendering:pixelated"')) if t else IMG('ka/p/bg-kem-wide.png',0,0,W,H,'style="image-rendering:pixelated"')
    if k=='stillfall': return IMG('ka/p/bg-still-%s.png'%('tall' if t else 'wide'),0,0,W,H)
    if k=='flop-trot': return IMG('in/ride.png',-560,-500,2560,1920)+KA.R(0,1300,W,500,'#25202e') if t else IMG('in/ride.png',60,-520,2560,1920)
    if k=='proper-conduct':
        st=''.join(P(f'M{x} 0h{60}v{H}h-60z','#b82a19') for x in range(0,W,120))+P(f'M0 0H{W}V70'+''.join(f'Q{W-60-i*120} 150 {W-120-i*120} 70' for i in range(W//120))+'Z','#e0a93a')
        return st+(f'<g transform="translate(230 170) scale(2.75)">{LH["bow"]}</g>'+ARROW(870,480,4.2) if t else f'<g transform="translate(1010 130) scale(2.7)">{LH["bow"]}</g>'+ARROW(1640,430,4.2))
    if k=='old-blood':
        bk=''.join(KA.R(0,y,W,6,'#17397c')+''.join(KA.R(x*200+(100 if (y//100)%2 else 0),y,6,100,'#17397c') for x in range(W//200+1)) for y in range(0,H,100))
        fz=KA.R(0,0,W,130,'#132f6e')+''.join(star(75+i*150,65,56) for i in range(W//150+1))
        return bk+fz+(beasts([84,468,852],330,1.32)+KA.R(0,790,W,20,'#f0ab2a') if t else beasts([880,1220,1560],300,1.4)+KA.R(0,790,W,20,'#f0ab2a'))
    if k=='novares':
        rg=''.join(f'<path d="M78 {60+i*96}q-70-20-70 10t70 18" fill="none" stroke="#efe9dc" stroke-width="13" stroke-linecap="round"/><circle cx="90" cy="{78+i*96}" r="13" fill="#17110c"/>' for i in range(H//96+1))
        return KA.R(0,0,130,H,'#b98850')+(KA.R(190,110,900,1080,'#fffaf0')+pere(300,130,6.6,w=2.7)+P('M340 815H930V860H340ZM410 860H470L440 1080H380ZM800 860H860L890 1080H830Z','#8a6a1e') if t else KA.R(1010,90,800,900,'#fffaf0')+pere(1130,90,5.6,w=2.7)+P('M1130 675H1690V715H1130ZM1190 715H1245L1220 900H1165ZM1575 715H1630L1655 900H1600Z','#8a6a1e'))+rg
    if k=='paradollia': return IMG('para/lion.png',(60 if t else 960),(40 if t else 20),(1080 if t else 900),(1250 if t else 1040),'style="object-fit:contain"').replace('slice','meet')
    return None
from playwright.sync_api import sync_playwright as P_;from PIL import Image
TAG={'model-citizen':'Act like nobody.','stillfall':'Hold on by letting go.','proper-conduct':'Bow three times. Not four.','paradollia':'There are no wrong answers.','fractal':'Everything you hold, you have to feed.','dept-of-buttons':'Both of them are bad.','old-blood':'When they die, they stay dead.','extinction-run':'Due tomorrow. So is the asteroid.','flyting':'Say it to my face. Make it rhyme.','flop-trot':'He was having such a nice walk.','kemetropolis':'Somebody has to push it.','terminus':'The post is theirs now.','school':'Every law has a way around it.','the-draw':'You were always going to be born somewhere.','cartographers-table':"Draw it first. Then it's yours.",'novares':'The long way is the way.','one-line-world':'It never lifts.','spiral':'Fifteen dots, one minute.','waterlogged':'It adds up.','slightly-off':'It knows where you are.'}
DARK={'fractal','old-blood','proper-conduct','flop-trot','kemetropolis','the-draw','waterlogged'}
INKS={'proper-conduct':'#fff7e8','paradollia':'#14121c','fractal':'#c6ff3d','old-blood':'#fff6e0','kemetropolis':'#2a1138','the-draw':'#fffaf0','waterlogged':'#edebe2','flop-trot':'#fffaf0','stillfall':'#fbebd0','cartographers-table':'#fff6dc','novares':'#2b1a12','slightly-off':'#8a8a8a','flyting':'#1a120c'}
FN=''.join(f'@font-face{{font-family:"{k}";src:url(http://localhost:8201/games/f/{k}.woff2)}}' for k in['fractal','terminus','old-blood','proper-conduct','cartographers-table','the-draw','novares','model-citizen'])+'@font-face{font-family:"flyting";src:url(http://localhost:8201/flyting/fonts/gotisch-900.woff2)}@font-face{font-family:"extinction-run";src:url(http://localhost:8201/extinction-run/fonts/display.woff2)}'+''.join(f'@font-face{{font-family:Jost;font-weight:{w};src:url(http://localhost:8201/games/f/jost-{w}.woff2)}}' for w in(400,600))+'@font-face{font-family:BSD;src:url(http://localhost:8201/the-draw/fonts/display.woff2)}@font-face{font-family:Averia;src:url(http://localhost:8201/posters/averia.woff2)}'
NAME2=dict(NAME,**{'paradollia':'Paradollia','one-line-world':'One Line World','slightly-off':'Slightly Off'})
def ttl(k,fs):
    if k=='paradollia': return f'<span style="font:600 {fs:.0f}px/.9 Jost;letter-spacing:-.045em">Paradollia</span>'
    if k=='flop-trot': fs*=1.1
    if k in('one-line-world','slightly-off'): return f'<span style="font:400 {fs*.95:.0f}px/.9 {"Jost" if k[0]=="o" else "Averia"};letter-spacing:-.04em">{NAME2[k]}</span>'
    m=mark(k)
    if k=='extinction-run':
        for a,b in zip(CR,['#d8342c','#c96a00','#a87f00','#2c8a3e','#117d82','#2379c4','#7a4fc4','#c94a8c']): m=m.replace(a,b)
    big={'dept-of-buttons':1.9,'school':1.5,'spiral':1.3,'waterlogged':1.35,'stillfall':1.3}.get(k,1.25);flt='filter:brightness(0) invert(.95);' if k=='stillfall' and fs>10 else ''
    if '<img' in m: return re.sub(r'<img[^>]*src="([^"]*)"[^>]*>',lambda q:f'<img src="http://localhost:8201/{q.group(1)}" style="{flt}height:{fs*big:.0f}px;max-width:100%;object-fit:contain;object-position:left;display:block">',m)
    x={'the-draw':'text-transform:uppercase;','terminus':'letter-spacing:-.05em;','novares':'line-height:.75;'}.get(k,'');return f'<div style="font-size:{fs}px;line-height:.92;{x}">{m}</div>'
FS={'model-citizen':235,'fractal':200,'extinction-run':190,'terminus':225,'old-blood':250,'proper-conduct':210,'cartographers-table':200,'the-draw':250,'flyting':270,'novares':190}
def ink(k): return INKS.get(k,'#1b1a17')
def poster(k):
    W,H=1200,1800;rr=rich(k,W,H);a=rr or G(art(k),'translate(60 90) scale(1.08)')
    return f'''<div class="p" style="width:{W}px;height:{H}px;background:{BG[k]};color:{ink(k)}">{svg(under(k,W,H)+a,W,H)}<div class="t" style="left:{180 if k=="novares" else 84}px;right:84px;bottom:84px"><div>{ttl(k,FS.get(k,190))}</div><p style="font:400 46px/1.15 Jost;margin:{60 if k=="model-citizen" else 34}px 0 0">{html.escape(TAG[k],quote=False)}</p><p style="font:600 25px/1 Jost;margin:44px 0 0;opacity:.85">{"Being made by hand, by Callum" if k=="paradollia" else "A first normal "+("picture" if k=="one-line-world" else "app" if k in("spiral","waterlogged","novares") else "game")+" by Callum"}</p></div></div>'''
def wide(k):
    W,H=1920,1080;s=.94;fs=FS.get(k,190)*.82
    return f'''<div class="p" style="width:{W}px;height:{H}px;background:{BG[k]};color:{ink(k)}">{svg(under(k,W,H)+(rich(k,W,H) or G(art(k),f'translate(900 70) scale({s})')),W,H)}<div class="t" style="left:{180 if k=="novares" else 96}px;width:790px;top:0;bottom:{560 if k=="kemetropolis" else 0}px;{"color:#ffe9b0;" if k=="kemetropolis" else ""}display:grid;align-content:center"><div>{ttl(k,fs)}</div><p style="font:400 42px/1.2 Jost;margin:{60 if k=="model-citizen" else 34}px 0 0">{html.escape(TAG[k],quote=False)}</p></div></div>'''
ORDER=['paradollia','kemetropolis','model-citizen','stillfall','proper-conduct','fractal','dept-of-buttons','old-blood','extinction-run','flyting','flop-trot','terminus','school','the-draw','cartographers-table','novares','spiral','waterlogged','one-line-world','slightly-off']
if __name__=='__main__':
    os.makedirs('ka/p',exist_ok=True)
    with P_() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-web-security']);g=b.new_page(viewport={'width':1200,'height':1800});g.goto('http://localhost:8201/')
        for k in sys.argv[1:] or ORDER:
            for f,n,w,h in((poster,'poster',1200,1800),(wide,'wide',1920,1080)):
                g.set_viewport_size({'width':w,'height':h});g.set_content(f'<style>{FN}*{{margin:0;box-sizing:border-box}}.p{{position:relative;overflow:hidden}}.t{{position:absolute}}svg{{position:absolute;inset:0}}.t svg{{position:static}}</style>'+f(k));g.evaluate('document.fonts.ready');g.wait_for_timeout(260);g.screenshot(path=f'ka/p/{k}-{n}.png')
    im=Image.new('RGB',(1900,1400),'#777')
    for i,k in enumerate(ORDER): im.paste(Image.open(f'ka/p/{k}-poster.png').convert('RGB').resize((184,276),1) if 0 else Image.open(f'ka/p/{k}-poster.png').convert('RGB').resize((266,399),1),(i%7*271,i//7*404)) if i<21 else 0
    im=im.crop((0,0,1900,1212));im.save('/tmp/x.png')
    im=Image.new('RGB',(1920,1100),'#777')
    for i,k in enumerate(ORDER): im.paste(Image.open(f'ka/p/{k}-wide.png').convert('RGB').resize((380,214),1),(i%5*384,i//5*218))
    im.save('/tmp/y.png')
