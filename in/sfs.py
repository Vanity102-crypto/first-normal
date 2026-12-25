import sys;sys.path.insert(0,'/fnw/in');from sfl import *;from playwright.sync_api import sync_playwright as S;from PIL import ImageChops,ImageFilter
C=open('/fnw/in/sfb.py').read().split('C="')[1].split('"\n')[0]
J="([w,a,n])=>{__sf.V.scale=1;__sf.V.resize();__sf.launch(w,{at:a,auto:true});return G(n)}"
with S() as p:
    g=page(p,1200,1800,2);g.evaluate(C)
    g.evaluate(J,[0,2600,44]);a=im(g.evaluate("AG(false)"));b=im(g.evaluate("AG(true)"));a.save('sf/w0s.png');b.save('sf/w0h.png')
d=ImageChops.difference(a,b).convert('L').point(lambda v:min(255,max(0,(v-7)*14)));d.save('sf/mask0.png')
o=Image.new('RGB',(1810,900));o.paste(a.resize((600,900)),(0,0));o.paste(b.resize((600,900)),(604,0));o.paste(d.resize((600,900)),(1208,0));o.save('/tmp/sf.png')
